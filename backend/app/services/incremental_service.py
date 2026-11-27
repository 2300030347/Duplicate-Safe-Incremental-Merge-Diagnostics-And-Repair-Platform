from app.services.entity_matching_service import normalize_value


def select_changed_records(old_records, new_records, key="record_id"):
    """Return one new or changed row per non-empty key, ignoring excess copies."""
    old_data = {}
    fields = set()
    for record in old_records:
        record_id = normalize_value(record.get(key))
        if record_id:
            old_data[record_id] = record
        fields.update(record)
    for record in new_records:
        fields.update(record)
    fields.discard(key)

    selected = []
    seen = set()

    for record in new_records:
        record_id = normalize_value(record.get(key))
        if not record_id or record_id in seen:
            continue
        seen.add(record_id)
        old_record = old_data.get(record_id)
        if old_record is None or any(
            normalize_value(record.get(field)) != normalize_value(old_record.get(field))
            for field in fields
        ):
            selected.append(record)
    return selected
