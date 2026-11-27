import json
import logging

from app.database import Error, get_db_connection


logger = logging.getLogger(__name__)


def _executemany_in_batches(cursor, query, rows, batch_size=1000):
    batch = []
    for row in rows:
        batch.append(row)
        if len(batch) == batch_size:
            cursor.executemany(query, batch)
            batch.clear()
    if batch:
        cursor.executemany(query, batch)


def _record_key(record, key_field):
    value = record.get(key_field)
    return str(value).strip() if value is not None else ""


def save_processing_run(result, final_records, columns):
    """Persist the run summary, complete result, and existing detail-table rows."""
    connection = get_db_connection()
    if connection is None:
        return None

    cursor = connection.cursor()
    run_id = None
    try:
        validation = result["validation"]
        incremental = result["incremental_processing"]
        quality = result["quality_analysis"]
        repair = result["repair_analysis"]
        reconciliation = result["reconciliation"]
        cursor.execute(
            """
            INSERT INTO processing_runs (
                old_record_count, new_record_count, changed_record_count,
                duplicate_count, similar_record_count, diagnosis_count,
                repaired_count, quarantined_count, inconsistency_count,
                reconciliation_status
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """,
            (
                result["input_summary"]["old_records"],
                validation["total_records"],
                incremental["changed_records_count"],
                quality["duplicates_detected"],
                quality["similar_records_detected"],
                quality["diagnosis_count"],
                repair["repaired_records"],
                repair["quarantined_records"],
                quality["inconsistencies_detected"],
                reconciliation["status"],
            ),
        )
        run_id = cursor.lastrowid
        stored_result = dict(result)
        stored_result["run_id"] = str(run_id)
        stored_result["persistence"] = {
            "saved": True,
            "status": "saved",
            "message": "Processing results were saved to MySQL.",
        }
        stored_result["data"] = dict(result["data"])
        stored_result["data"]["final_data"] = final_records
        stored_result["data"]["final_columns"] = columns
        cursor.execute(
            """
            INSERT INTO processing_run_details (run_id, results_json)
            VALUES (%s, %s)
            """,
            (run_id, json.dumps(stored_result, ensure_ascii=False)),
        )

        key_field = result["dataset_schema"]["record_id_field"]
        _executemany_in_batches(
            cursor,
            """
            INSERT INTO duplicate_records (run_id, record_id, issue)
            VALUES (%s, %s, %s)
            """,
            (
                (
                    run_id,
                    _record_key(duplicate["record"], key_field),
                    f"Duplicate key in {duplicate['source']} dataset",
                )
                for duplicate in result["data"]["duplicate_data"]
            ),
        )
        _executemany_in_batches(
            cursor,
            """
            INSERT INTO repaired_records (run_id, record_id, repair_status)
            VALUES (%s, %s, %s)
            """,
            (
                (run_id, _record_key(item["record"], key_field), item["status"])
                for item in result["data"]["repaired_data"]
            ),
        )
        _executemany_in_batches(
            cursor,
            """
            INSERT INTO quarantined_records (run_id, record_id, reason, status)
            VALUES (%s, %s, %s, %s)
            """,
            (
                (
                    run_id,
                    _record_key(item["record"], key_field),
                    item["reason"],
                    item["status"],
                )
                for item in result["data"]["quarantined_data"]
            ),
        )
        _executemany_in_batches(
            cursor,
            """
            INSERT INTO inconsistency_records (
                run_id, record_id, field_name, old_value, new_value,
                inconsistency_type, severity
            )
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (
                (
                    run_id,
                    str(item.get(key_field) or ""),
                    item["field"],
                    None if item["old_value"] is None else str(item["old_value"]),
                    None if item["new_value"] is None else str(item["new_value"]),
                    item["type"],
                    item["severity"],
                )
                for item in result["data"]["inconsistency_data"]
            ),
        )
        cursor.execute(
            """
            INSERT INTO reconciliation_results (
                run_id, total_records, duplicate_ids_count, missing_ids_count,
                checks_passed, status
            )
            VALUES (%s, %s, %s, %s, %s, %s)
            """,
            (
                run_id,
                reconciliation["total_records"],
                reconciliation["duplicate_key_count"],
                reconciliation["missing_ids"],
                reconciliation["checks_passed"],
                reconciliation["status"],
            ),
        )
        connection.commit()
        return run_id
    except Error:
        connection.rollback()
        logger.exception("MySQL write failed while saving a processing run.")
        raise
    finally:
        cursor.close()
        connection.close()


def load_processing_run(run_id):
    connection = get_db_connection()
    if connection is None:
        return None
    cursor = connection.cursor()
    try:
        cursor.execute(
            "SELECT results_json FROM processing_run_details WHERE run_id = %s",
            (run_id,),
        )
        row = cursor.fetchone()
        return json.loads(row[0]) if row else None
    except Error:
        logger.exception("MySQL read failed while loading a processing run.")
        raise
    finally:
        cursor.close()
        connection.close()
