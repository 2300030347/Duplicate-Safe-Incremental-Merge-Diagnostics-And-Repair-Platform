def _normalize_key(value):
    if value is None:
        return ""
    return str(value).strip().casefold()


def find_duplicates(records, key_fields):
    """Return excess rows with non-empty keys; one row per group is canonical."""
    seen = set()
    duplicates = []
    for record in records:
        key = tuple(_normalize_key(record.get(field)) for field in key_fields)
        if not all(key):
            continue
        if key in seen:
            duplicates.append(record)
        else:
            seen.add(key)
    return duplicates
