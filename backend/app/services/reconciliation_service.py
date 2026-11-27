from app.services.entity_matching_service import normalize_value


def reconcile_records(
    records,
    key="record_id",
    expected_record_count=None,
    validation_issue_count=0,
    accounting_checks=None,
):
    """Check the actual merged rows against key, count, and validation invariants."""
    seen_ids = set()
    duplicate_key_set = set()
    duplicate_ids = []
    missing_ids = 0

    for record in records:
        original_id = record.get(key)
        record_id = normalize_value(original_id)
        if not record_id:
            missing_ids += 1
        elif record_id in seen_ids:
            if record_id not in duplicate_key_set:
                duplicate_key_set.add(record_id)
                duplicate_ids.append(original_id)
        else:
            seen_ids.add(record_id)

    checks = [
        {"name": "unique_record_keys", "passed": len(duplicate_ids) == 0},
        {"name": "no_missing_identifiers", "passed": missing_ids == 0},
        {"name": "final_data_valid", "passed": validation_issue_count == 0},
    ]
    if expected_record_count is not None:
        checks.append({
            "name": "expected_final_count",
            "passed": len(records) == expected_record_count,
            "expected": expected_record_count,
            "actual": len(records),
        })
    checks.extend(accounting_checks or [])
    passed_checks = sum(check["passed"] for check in checks)

    return {
        "total_records": len(records),
        "expected_record_count": expected_record_count,
        "duplicate_ids": duplicate_ids,
        "duplicate_key_count": len(duplicate_ids),
        "missing_ids": missing_ids,
        "validation_issue_count": validation_issue_count,
        "checks": checks,
        "passed_checks": passed_checks,
        "total_checks": len(checks),
        "checks_passed": passed_checks == len(checks),
        "status": "Pass" if passed_checks == len(checks) else "Fail",
    }
