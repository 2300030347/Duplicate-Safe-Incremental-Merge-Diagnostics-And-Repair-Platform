from decimal import Decimal, InvalidOperation

from app.services.entity_matching_service import normalize_value


IMPORTANT_FIELDS = (
    "title",
    "price",
    "stars",
    "reviews",
    "category_id",
)
LEGITIMATE_UPDATE_TYPES = {
    "price_change",
    "review_count_change",
    "bestseller_change",
    "sales_change",
    "image_url_change",
}


def detect_inconsistencies(
    old_records,
    new_records,
    key_field,
    matching_fields,
    invalid_records=None,
):
    """Return unique ASIN/field cases; missing values are not cross-file conflicts."""
    old_by_key = {}
    for record in old_records:
        key = normalize_value(record.get(key_field))
        if key:
            old_by_key.setdefault(key, record)

    invalid_by_row = {
        item["row_number"]: item
        for item in (invalid_records or [])
    }
    field_names = set(matching_fields) | {
        field
        for record in new_records
        for field in record
    }
    important_fields = [
        field
        for field in field_names
        if field.casefold() in IMPORTANT_FIELDS
    ]
    check_fields = [
        field for field in field_names if field != key_field
    ]
    seen_keys = set()
    inconsistencies = []

    def values_equal(field, left, right):
        left_text = "" if left is None else str(left).strip()
        right_text = "" if right is None else str(right).strip()
        if not left_text or not right_text:
            return left_text == right_text
        if field.casefold() in {
            "stars", "rating", "reviews", "price", "listprice",
            "category_id", "boughtinlastmonth",
        }:
            try:
                return Decimal(left_text) == Decimal(right_text)
            except InvalidOperation:
                return left_text == right_text
        return left_text.casefold() == right_text.casefold()

    def add_case(key, row_number, field, old_value, new_value, issue_type, severity, source):
        inconsistencies.append({
            key_field: key or None,
            "row_number": row_number,
            "field": field,
            "old_value": old_value,
            "new_value": new_value,
            "type": issue_type,
            "severity": severity,
            "review_status": (
                "legitimate_update"
                if issue_type in LEGITIMATE_UPDATE_TYPES
                else "review_required"
            ),
            "source": source,
        })

    for row_number, new_record in enumerate(new_records, start=1):
        key_value = new_record.get(key_field)
        normalized_key = normalize_value(key_value)
        if normalized_key and normalized_key in seen_keys:
            continue
        if normalized_key:
            seen_keys.add(normalized_key)
        old_record = old_by_key.get(normalized_key)

        invalid = invalid_by_row.get(row_number)
        invalid_fields = set(invalid.get("invalid_fields", [])) if invalid else set()
        for field in invalid_fields:
            add_case(
                key_value,
                row_number,
                field,
                old_record.get(field) if old_record else None,
                new_record.get(field),
                "invalid_value",
                "high",
                "incoming_dataset",
            )

        for field in important_fields:
            new_value = new_record.get(field)
            old_value = old_record.get(field) if old_record else None
            if normalize_value(new_value) == "":
                add_case(
                    key_value,
                    row_number,
                    field,
                    old_value,
                    new_value,
                    "missing_value",
                    "high" if field.casefold() == "title" else "medium",
                    "incoming_dataset",
                )
                continue
            if field in invalid_fields or old_record is None:
                continue
            if not values_equal(field, old_value, new_value):
                issue_type, severity = classify_inconsistency(
                    field, old_value, new_value
                )
                add_case(
                    key_value,
                    row_number,
                    field,
                    old_value,
                    new_value,
                    issue_type,
                    severity,
                    "old_vs_incoming",
                )

        for field in check_fields:
            if field in important_fields or field in invalid_fields or old_record is None:
                continue
            old_value = old_record.get(field)
            new_value = new_record.get(field)
            if not values_equal(field, old_value, new_value):
                issue_type, severity = classify_inconsistency(
                    field, old_value, new_value
                )
                add_case(
                    key_value,
                    row_number,
                    field,
                    old_value,
                    new_value,
                    issue_type,
                    severity,
                    "old_vs_incoming",
                )

    return inconsistencies


def classify_inconsistency(field, old_value, new_value):
    field_lower = field.casefold()

    if "price" in field_lower:
        try:
            old_price = Decimal(str(old_value))
            new_price = Decimal(str(new_value))
            if old_price > 0 and abs(new_price - old_price) / old_price > Decimal("0.5"):
                return "significant_price_change", "medium"
            return "price_change", "low"
        except (InvalidOperation, TypeError, ValueError):
            return "price_format_change", "medium"
    if "title" in field_lower or "name" in field_lower:
        if str(old_value).strip().casefold() == str(new_value).strip().casefold():
            return "title_case_change", "low"
        return "title_change", "medium"
    if "star" in field_lower or "rating" in field_lower:
        return "rating_change", "medium"
    if "review" in field_lower:
        return "review_count_change", "low"
    if "category" in field_lower:
        return "category_change", "medium"
    if "bestseller" in field_lower or "best_seller" in field_lower:
        return "bestseller_change", "low"
    if "bought" in field_lower or "sales" in field_lower:
        return "sales_change", "low"
    if "img" in field_lower or "image" in field_lower or "url" in field_lower:
        return "image_url_change", "low"
    return "field_value_change", "medium"
