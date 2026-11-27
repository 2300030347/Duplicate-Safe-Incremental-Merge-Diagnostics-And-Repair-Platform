def normalize_value(value):
    return "" if value is None else str(value).strip().casefold()


def calculate_similarity(record1, record2, fields):
    """Return exact-field similarity on the configured fields (0 through 1)."""
    if not fields:
        return 0.0

    matches = sum(
        1
        for field in fields
        if normalize_value(record1.get(field))
        and normalize_value(record1.get(field)) == normalize_value(record2.get(field))
    )
    return matches / len(fields)


def find_similar_records(records, target_record, fields, threshold=0.5):
    similar_records = []
    for record in records:
        if normalize_value(record.get("asin")) and (
            normalize_value(record.get("asin"))
            == normalize_value(target_record.get("asin"))
        ):
            continue

        similarity = calculate_similarity(record, target_record, fields)
        if similarity >= threshold:
            similar_records.append({
                "record": record,
                "similarity": similarity,
                "matched_fields": [
                    field
                    for field in fields
                    if normalize_value(record.get(field))
                    and normalize_value(record.get(field))
                    == normalize_value(target_record.get(field))
                ],
            })
    return similar_records
