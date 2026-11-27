import csv
import io
import logging
import time
from collections import OrderedDict, defaultdict
from decimal import Decimal, InvalidOperation
from uuid import uuid4

from fastapi import APIRouter, File, HTTPException, UploadFile
from fastapi.responses import StreamingResponse
from starlette.concurrency import run_in_threadpool

from app.database import Error
from app.services.database_service import (
    load_processing_run,
    save_processing_run,
)
from app.services.dataset_schema_service import infer_dataset_schema
from app.services.duplicate_service import find_duplicates
from app.services.entity_matching_service import (
    calculate_similarity,
    normalize_value,
)
from app.services.inconsistency_service import detect_inconsistencies
from app.services.incremental_service import select_changed_records
from app.services.reconciliation_service import reconcile_records
from app.services.validation_service import validate_records
from app.services.repair_service import decide_action


logger = logging.getLogger(__name__)
router = APIRouter()
FINAL_DATASETS = {}
NUMERIC_FIELDS = {
    "stars", "rating", "reviews", "price", "listprice",
    "category_id", "boughtinlastmonth",
}
BOOLEAN_FIELDS = {"isbestseller", "is_bestseller"}


@router.get("/merge/status")
def merge_status():
    return {
        "status": "Merge pipeline ready",
        "stages": [
            "Pre-Merge Validation",
            "Incremental Selection",
            "Duplicate Detection",
            "Entity Matching",
            "Data Inconsistency Detection",
            "Diagnosis",
            "Repair / Quarantine",
            "Reconciliation",
        ],
    }


async def read_csv_file(file: UploadFile):
    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail=f"{file.filename} is empty.")

    try:
        text = content.decode("utf-8-sig")
    except UnicodeDecodeError as error:
        raise HTTPException(
            status_code=400,
            detail=f"{file.filename} is not a valid UTF-8 CSV file.",
        ) from error

    try:
        reader = csv.DictReader(io.StringIO(text, newline=""), strict=True)
        if not reader.fieldnames:
            raise HTTPException(
                status_code=400,
                detail=f"{file.filename} has no CSV header.",
            )

        fieldnames = [field.strip().casefold() for field in reader.fieldnames]
        if any(not field for field in fieldnames):
            raise HTTPException(
                status_code=400,
                detail=f"{file.filename} contains an empty column name.",
            )
        if len(fieldnames) != len(set(fieldnames)):
            raise HTTPException(
                status_code=400,
                detail=(
                    f"{file.filename} contains duplicate column names after "
                    "case and whitespace normalization."
                ),
            )

        reader.fieldnames = fieldnames
        records = []
        for row_number, row in enumerate(reader, start=2):
            if None in row:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"{file.filename} has more values than columns on CSV "
                        f"row {row_number}."
                    ),
                )
            records.append({
                field: "" if value is None else value
                for field, value in row.items()
            })
    except csv.Error as error:
        raise HTTPException(
            status_code=400,
            detail=f"{file.filename} is not a valid CSV: {error}.",
        ) from error

    if not records:
        raise HTTPException(
            status_code=400,
            detail=f"{file.filename} contains a header but no data rows.",
        )
    return records, fieldnames


def _value_equal(field, left, right):
    left_text = "" if left is None else str(left).strip()
    right_text = "" if right is None else str(right).strip()
    if not left_text or not right_text:
        return left_text == right_text

    normalized_field = field.casefold()
    if normalized_field in NUMERIC_FIELDS:
        try:
            return Decimal(left_text) == Decimal(right_text)
        except InvalidOperation:
            return left_text == right_text
    if normalized_field in BOOLEAN_FIELDS:
        return left_text.casefold() == right_text.casefold()
    return left_text.casefold() == right_text.casefold()


def _records_equal(left, right, key_field):
    fields = (set(left) | set(right)) - {key_field}
    return all(_value_equal(field, left.get(field), right.get(field)) for field in fields)


def _group_by_key(records, key_field):
    groups = defaultdict(list)
    for record in records:
        key = normalize_value(record.get(key_field))
        if key:
            groups[key].append(record)
    return groups


def _find_similar_records(records, fields, key_field, threshold=0.8):
    if not fields:
        return [], 0

    groups = defaultdict(list)
    for record in records:
        group_key = tuple(normalize_value(record.get(field)) for field in fields[:2])
        groups[group_key].append(record)

    pairs = []
    candidate_comparisons = 0
    seen_pairs = set()
    for group in groups.values():
        for index, first in enumerate(group):
            for second in group[index + 1:]:
                first_id = normalize_value(first.get(key_field))
                second_id = normalize_value(second.get(key_field))
                if not first_id or not second_id or first_id == second_id:
                    continue
                pair_key = tuple(sorted((first_id, second_id)))
                if pair_key in seen_pairs:
                    continue
                seen_pairs.add(pair_key)
                candidate_comparisons += 1
                score = calculate_similarity(first, second, fields)
                if score >= threshold:
                    matched_fields = [
                        field
                        for field in fields
                        if normalize_value(first.get(field))
                        and normalize_value(first.get(field))
                        == normalize_value(second.get(field))
                    ]
                    pairs.append({
                        "record": first,
                        "matched_record": second,
                        "similarity": score,
                        "matched_fields": matched_fields,
                    })
    return pairs, candidate_comparisons


def _build_diagnoses(
    key_field,
    invalid_data,
    duplicate_groups,
    similar_data,
    inconsistency_data,
):
    diagnoses = OrderedDict()

    def add(record, issue_type, description, field=None, row_number=None,
            related_record_ids=None, details=None, source=None):
        record_id = record.get(key_field)
        identity = normalize_value(record_id) or f"row:{row_number}"
        pair = tuple(sorted(normalize_value(value) for value in (related_record_ids or [])))
        issue_key = (identity, issue_type, field or "", pair)
        if issue_key not in diagnoses:
            diagnoses[issue_key] = {
                "record": record,
                "record_id": record_id,
                "row_number": row_number,
                "issue_type": issue_type,
                "issue_description": description,
                "field": field,
                "related_record_ids": related_record_ids or [],
                "details": details or {},
                "sources": [],
                "issue_count": 1,
            }
        if source and source not in diagnoses[issue_key]["sources"]:
            diagnoses[issue_key]["sources"].append(source)

    for invalid in invalid_data:
        record = invalid["record"]
        row_number = invalid["row_number"]
        for field in invalid.get("invalid_fields", []):
            reason = next(
                (item for item in invalid["reasons"] if item.startswith(field + " ")),
                invalid["reason"],
            )
            add(
                record, "invalid_value", reason, field, row_number,
                details={"reason": reason}, source="validation",
            )
        for field in invalid.get("missing_fields", []):
            add(
                record, "missing_identifier", f"Required field {field} is missing.",
                field, row_number, source="validation",
            )

    for key, records in duplicate_groups.items():
        add(
            records[0], "duplicate_key",
            f"{len(records)} incoming rows share the same {key_field}; "
            f"{len(records) - 1} excess row(s).",
            key_field, related_record_ids=[records[0].get(key_field)],
            details={"group_size": len(records), "excess_records": len(records) - 1},
            source="duplicate_detection",
        )

    for pair in similar_data:
        first = pair["record"]
        second = pair["matched_record"]
        first_id = first.get(key_field)
        second_id = second.get(key_field)
        add(
            first,
            "potential_entity_match",
            f"Potential match to {second_id} at {pair['similarity']:.3f} similarity.",
            related_record_ids=[first_id, second_id],
            details={
                "similarity": pair["similarity"],
                "matched_fields": pair["matched_fields"],
            },
            source="entity_matching",
        )

    for item in inconsistency_data:
        key = item.get(key_field)
        row_number = item.get("row_number")
        record = item.get("_record", {key_field: key})
        add(
            record, item["type"],
            f"{item['field']}: {item['type'].replace('_', ' ')}.",
            item["field"], row_number,
            details={
                "old_value": item.get("old_value"),
                "new_value": item.get("new_value"),
                "severity": item.get("severity"),
                "review_status": item.get("review_status"),
            },
            source="inconsistency_detection",
        )

    return list(diagnoses.values())


@router.post("/merge/process")
async def process_merge(
    old_file: UploadFile = File(...),
    new_file: UploadFile = File(...),
):
    logger.info(
        "Received /merge/process request for %s and %s.",
        old_file.filename,
        new_file.filename,
    )
    read_started = time.perf_counter()
    logger.info("Reading and parsing the old CSV upload.")
    old_records, old_columns = await read_csv_file(old_file)
    logger.info(
        "Parsed old CSV upload: %s rows in %.2f seconds.",
        len(old_records),
        time.perf_counter() - read_started,
    )
    new_read_started = time.perf_counter()
    logger.info("Reading and parsing the incoming CSV upload.")
    new_records, new_columns = await read_csv_file(new_file)
    logger.info(
        "Parsed incoming CSV upload: %s rows in %.2f seconds.",
        len(new_records),
        time.perf_counter() - new_read_started,
    )
    return await run_in_threadpool(
        _process_merge_records,
        old_records,
        old_columns,
        new_records,
        new_columns,
    )


def _process_merge_records(old_records, old_columns, new_records, new_columns):
    request_started = time.perf_counter()
    try:
        dataset_schema = infer_dataset_schema(old_columns, new_columns)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error)) from error

    stage_started = time.perf_counter()
    key_field = dataset_schema["key_field"]
    required_fields = [key_field]
    validation_result = validate_records(new_records, required_fields)
    valid_records = validation_result["valid_records"]
    invalid_data = validation_result["invalid_records"]
    logger.info(
        "Merge stage validation completed in %.2f seconds (%s valid, %s invalid rows).",
        time.perf_counter() - stage_started,
        validation_result["valid_count"],
        validation_result["invalid_count"],
    )

    stage_started = time.perf_counter()
    old_by_key = {}
    old_positions = {}
    for index, record in enumerate(old_records):
        key = normalize_value(record.get(key_field))
        if key:
            old_by_key.setdefault(key, record)
            old_positions.setdefault(key, index)

    valid_groups = _group_by_key(valid_records, key_field)
    unique_incoming = [group[0] for group in valid_groups.values()]
    selected_records = select_changed_records(old_records, unique_incoming, key_field)
    selected_ids = {normalize_value(row.get(key_field)) for row in selected_records}
    new_ids = {
        key for key in valid_groups if key not in old_by_key
    }
    changed_ids = {
        key for key in selected_ids if key in old_by_key
    }
    unchanged_count = len(valid_groups) - len(new_ids) - len(changed_ids)

    duplicate_groups = {
        key: group
        for key, group in valid_groups.items()
        if len(group) > 1
    }
    duplicate_rows = find_duplicates(valid_records, [key_field])
    duplicate_data = [
        {
            "record": record,
            "source": "incoming",
            "duplicate_group_size": len(valid_groups[normalize_value(record.get(key_field))]),
        }
        for record in duplicate_rows
    ]

    similar_data, candidate_comparisons = _find_similar_records(
        selected_records,
        dataset_schema["matching_fields"],
        key_field,
    )
    logger.info(
        "Merge stage incremental selection/entity matching completed in %.2f seconds "
        "(%s selected rows, %s candidate comparisons).",
        time.perf_counter() - stage_started,
        len(selected_records),
        candidate_comparisons,
    )

    stage_started = time.perf_counter()
    inconsistencies = detect_inconsistencies(
        old_records,
        new_records,
        key_field,
        dataset_schema["matching_fields"],
        invalid_data,
    )
    inconsistency_records = []
    incoming_first_by_key = {
        key: group[0] for key, group in _group_by_key(new_records, key_field).items()
    }
    for item in inconsistencies:
        record_key = normalize_value(item.get(key_field))
        item["_record"] = incoming_first_by_key.get(record_key, {
            key_field: item.get(key_field)
        })
        inconsistency_records.append(item)
    logger.info(
        "Merge stage inconsistency detection completed in %.2f seconds (%s findings).",
        time.perf_counter() - stage_started,
        len(inconsistency_records),
    )

    stage_started = time.perf_counter()
    repaired_records = []
    quarantined_records = []
    duplicate_decisions = {}
    for key, group in duplicate_groups.items():
        confidence = calculate_similarity(
            group[0], group[1], dataset_schema["matching_fields"]
        )
        exact_copies = all(
            _records_equal(group[0], record, key_field) for record in group[1:]
        )
        action = decide_action(confidence, threshold=0.8)
        can_repair = action == "Repair" and exact_copies
        if can_repair:
            for duplicate in group[1:]:
                repaired_records.append({
                    "record": duplicate,
                    "confidence": confidence,
                    "reason": (
                        "Exact duplicate row removed from the final merge output; "
                        "the canonical row was retained."
                    ),
                    "status": "Repaired",
                    "operation": "deduplicated_from_final_dataset",
                })
            duplicate_decisions[key] = "repaired"
        else:
            reason = (
                "Duplicate rows conflict in one or more fields and require review."
                if not exact_copies
                else f"Confidence {confidence:.3f} is below the 0.8 repair threshold."
            )
            for record in group:
                quarantined_records.append({
                    "record": record,
                    "confidence": confidence,
                    "reason": reason,
                    "status": "Quarantined",
                })
            duplicate_decisions[key] = "quarantined"

    final_records = list(old_records)
    accepted_new_ids = set()
    updated_ids = set()
    for key, group in valid_groups.items():
        if duplicate_decisions.get(key) == "quarantined":
            continue
        incoming_record = group[0]
        if key in old_positions:
            final_records[old_positions[key]] = {
                **old_by_key[key],
                **incoming_record,
            }
            updated_ids.add(key)
        else:
            final_records.append(incoming_record)
            accepted_new_ids.add(key)

    final_columns = list(dict.fromkeys(old_columns + new_columns))
    final_records = [
        {column: record.get(column, "") for column in final_columns}
        for record in final_records
    ]
    final_validation = validate_records(final_records, required_fields)

    diagnoses = _build_diagnoses(
        key_field,
        invalid_data,
        duplicate_groups,
        similar_data,
        inconsistency_records,
    )
    diagnosed_ids = {
        normalize_value(item.get("record_id")) or f"row:{item.get('row_number')}"
        for item in diagnoses
    }

    incoming_total = len(new_records)
    duplicate_excess_count = len(duplicate_data)
    accounting_checks = [
        {
            "name": "incoming_validation_balanced",
            "passed": (
                incoming_total
                == validation_result["valid_count"] + validation_result["invalid_count"]
            ),
        },
        {
            "name": "valid_rows_classified",
            "passed": (
                validation_result["valid_count"]
                == len(valid_groups) + duplicate_excess_count
            ),
        },
        {
            "name": "unique_incoming_classified",
            "passed": (
                len(valid_groups) == len(new_ids) + len(changed_ids) + unchanged_count
            ),
        },
    ]
    expected_final_count = len(old_records) + len(accepted_new_ids)
    reconciliation = reconcile_records(
        final_records,
        key_field,
        expected_record_count=expected_final_count,
        validation_issue_count=final_validation["invalid_count"],
        accounting_checks=accounting_checks,
    )
    logger.info(
        "Merge stage repair/finalization completed in %.2f seconds (%s final rows).",
        time.perf_counter() - stage_started,
        len(final_records),
    )
    reduction_pct = (
        round((unchanged_count / incoming_total) * 100, 2)
        if incoming_total
        else 0
    )
    distinct_duplicate_ids = list(dict.fromkeys(
        str(group[0].get(key_field))
        for group in duplicate_groups.values()
    ))
    result = {
        "status": "Merge processing completed",
        "run_id": None,
        "persistence": {
            "saved": False,
            "status": "pending",
            "message": "MySQL persistence has not yet been attempted.",
        },
        "dataset_schema": {
            "record_id_field": key_field,
            "matching_fields": dataset_schema["matching_fields"],
        },
        "input_summary": {
            "old_records": len(old_records),
            "new_records": incoming_total,
            "old_columns": old_columns,
            "new_columns": new_columns,
            "old_column_count": len(old_columns),
            "new_column_count": len(new_columns),
            "column_compatibility": {
                "compatible": True,
                "same_columns": set(old_columns) == set(new_columns),
                "shared_columns": dataset_schema["shared_fields"],
                "old_only_columns": dataset_schema["old_only_fields"],
                "new_only_columns": dataset_schema["new_only_fields"],
                "required_columns": required_fields,
                "missing_required_columns": [],
            },
        },
        "validation": {
            "total_records": validation_result["total_count"],
            "valid_records": validation_result["valid_count"],
            "invalid_records": validation_result["invalid_count"],
            "success_percentage": round(
                (validation_result["valid_count"] / incoming_total) * 100, 2
            ) if incoming_total else 0,
            "required_fields": required_fields,
            "invalid_data": invalid_data,
        },
        "incremental_processing": {
            "old_records": len(old_records),
            "new_records": incoming_total,
            "new_records_count": len(new_ids),
            "changed_records_count": len(changed_ids),
            "unchanged_records": unchanged_count,
            "unique_valid_incoming_records": len(valid_groups),
            "duplicate_excess_records": duplicate_excess_count,
            "records_selected_for_processing": len(new_ids) + len(changed_ids),
            "records_avoided": unchanged_count,
            "records_avoided_percentage": reduction_pct,
            "reduction_denominator": incoming_total,
        },
        "quality_analysis": {
            "duplicates_detected": duplicate_excess_count,
            "duplicate_records": duplicate_excess_count,
            "duplicate_groups": len(duplicate_groups),
            "duplicate_asins": len(distinct_duplicate_ids),
            "duplicate_ids": distinct_duplicate_ids,
            "candidate_comparisons": candidate_comparisons,
            "similar_records_detected": len(similar_data),
            "diagnosis_count": len(diagnoses),
            "diagnosed_records_count": len(diagnosed_ids),
            "inconsistencies_detected": len(inconsistency_records),
            "inconsistency_records_affected": len({
                normalize_value(item.get(key_field)) or f"row:{item.get('row_number')}"
                for item in inconsistency_records
            }),
        },
        "repair_analysis": {
            "confidence_threshold": 0.8,
            "repair_eligible": len(repaired_records),
            "repaired_records": len(repaired_records),
            "failed_repairs": 0,
            "quarantined_records": len(quarantined_records),
            "repair_rule": (
                "An excess row is repaired only when its similarity confidence is "
                "at least 0.8 and all product fields match the retained row."
            ),
        },
        "reconciliation": reconciliation,
        "final_dataset": {
            "total_records": len(final_records),
            "total_columns": len(final_columns),
            "expected_record_count": expected_final_count,
            "count_rule": (
                "old CSV rows retained + accepted new ASINs not present in old; "
                "updates replace an old row, invalid incoming rows are excluded, "
                "and conflicting duplicate groups are quarantined."
            ),
            "excluded_invalid_incoming_records": validation_result["invalid_count"],
            "quarantined_incoming_records": len(quarantined_records),
        },
        "data": {
            "changed_data": selected_records,
            "duplicate_data": duplicate_data,
            "similar_data": similar_data,
            "inconsistency_data": [
                {field: value for field, value in item.items() if field != "_record"}
                for item in inconsistency_records
            ],
            "diagnosis_data": diagnoses,
            "repaired_data": repaired_records,
            "quarantined_data": quarantined_records,
            "final_data": final_records[:100],
            "final_columns": final_columns,
        },
    }

    persistence_started = time.perf_counter()
    logger.info("Saving processing run to MySQL.")
    try:
        database_run_id = save_processing_run(result, final_records, final_columns)
    except Error:
        logger.exception("Processing completed but MySQL could not save this run.")
        result["persistence"] = {
            "saved": False,
            "status": "failed",
            "message": "MySQL write failed; check backend logs. Results are not persisted.",
        }
    else:
        if database_run_id is not None:
            result["run_id"] = str(database_run_id)
            result["persistence"] = {
                "saved": True,
                "status": "saved",
                "message": "Processing results were saved to MySQL.",
            }
        else:
            result["run_id"] = str(uuid4())
            result["persistence"] = {
                "saved": False,
                "status": "unavailable",
                "message": (
                    "MySQL is unavailable; this result exists only in the running "
                    "backend process and was not persisted."
                ),
            }
    logger.info(
        "MySQL persistence finished in %.2f seconds with status %s.",
        time.perf_counter() - persistence_started,
        result["persistence"]["status"],
    )
    logger.info(
        "Merge processing completed in %.2f seconds.",
        time.perf_counter() - request_started,
    )
    FINAL_DATASETS[result["run_id"]] = (final_records, final_columns)
    return result


@router.get("/merge/{run_id}/export.csv")
def export_final_dataset(run_id: str):
    dataset = FINAL_DATASETS.get(run_id)
    if dataset is None:
        try:
            stored_run = load_processing_run(run_id)
        except Error as error:
            logger.exception("Could not load final dataset for export.")
            raise HTTPException(
                status_code=503,
                detail="MySQL is unavailable; this run cannot be exported.",
            ) from error
        if stored_run:
            dataset = (
                stored_run["data"]["final_data"],
                stored_run["data"]["final_columns"],
            )
    if dataset is None:
        raise HTTPException(
            status_code=404,
            detail="Final dataset for this run is no longer available.",
        )

    records, columns = dataset

    def rows():
        buffer = io.StringIO(newline="")
        writer = csv.writer(buffer)
        writer.writerow(columns)
        yield buffer.getvalue()
        for record in records:
            buffer.seek(0)
            buffer.truncate(0)
            writer.writerow([record.get(column, "") for column in columns])
            yield buffer.getvalue()

    return StreamingResponse(
        rows(),
        media_type="text/csv; charset=utf-8",
        headers={
            "Content-Disposition": f'attachment; filename="final_dataset_run_{run_id}.csv"'
        },
    )
