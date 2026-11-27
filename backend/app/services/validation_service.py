from decimal import Decimal, InvalidOperation


NUMERIC_FIELDS = {
    "stars": (Decimal("0"), Decimal("5"), False),
    "rating": (Decimal("0"), Decimal("5"), False),
    "reviews": (Decimal("0"), None, True),
    "price": (Decimal("0"), None, False),
    "listprice": (Decimal("0"), None, False),
    "category_id": (Decimal("0"), None, True),
    "boughtinlastmonth": (Decimal("0"), None, True),
}
BOOLEAN_FIELDS = {"isbestseller", "is_bestseller"}


def _validate_value(field, value):
    normalized_field = field.strip().casefold()
    text = "" if value is None else str(value).strip()
    if not text:
        return None

    if normalized_field in NUMERIC_FIELDS:
        minimum, maximum, integral = NUMERIC_FIELDS[normalized_field]
        try:
            number = Decimal(text)
        except InvalidOperation:
            return f"{field} must be a number."
        if not number.is_finite():
            return f"{field} must be a finite number."
        if minimum is not None and number < minimum:
            return f"{field} must be at least {minimum}."
        if maximum is not None and number > maximum:
            return f"{field} must be at most {maximum}."
        if integral and number != number.to_integral_value():
            return f"{field} must be a whole number."

    if normalized_field in BOOLEAN_FIELDS and text.casefold() not in {
        "true", "false", "yes", "no", "1", "0"
    }:
        return f"{field} must be true, false, yes, no, 1, or 0."
    return None


def validate_records(records, required_fields=None):
    """Validate rows once each and retain every reason for each invalid row."""
    required_fields = required_fields or ["asin"]
    valid_records = []
    invalid_records = []

    for row_number, record in enumerate(records, start=1):
        missing_fields = [
            field
            for field in required_fields
            if record.get(field) is None or str(record.get(field)).strip() == ""
        ]
        reasons = []
        invalid_fields = []
        if missing_fields:
            reasons.append(
                "Missing required fields: " + ", ".join(missing_fields)
            )

        for field, value in record.items():
            reason = _validate_value(field, value)
            if reason:
                reasons.append(reason)
                invalid_fields.append(field)

        if reasons:
            invalid_records.append({
                "record": record,
                "row_number": row_number,
                "reason": "; ".join(reasons),
                "reasons": reasons,
                "missing_fields": missing_fields,
                "invalid_fields": invalid_fields,
            })
        else:
            valid_records.append(record)

    return {
        "valid_records": valid_records,
        "invalid_records": invalid_records,
        "valid_count": len(valid_records),
        "invalid_count": len(invalid_records),
        "total_count": len(records),
    }
