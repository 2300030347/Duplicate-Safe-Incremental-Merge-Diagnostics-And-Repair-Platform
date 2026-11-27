KEY_FIELD_CANDIDATES = (
    "record_id",
    "asin",
    "product_id",
    "sku",
    "upc",
    "ean",
    "id",
)

MATCH_FIELD_PREFERENCES = (
    "title",
    "product_name",
    "name",
    "category_name",
    "category",
    "category_id",
    "brand",
    "manufacturer",
    "description",
    "email",
    "city",
)


def infer_dataset_schema(old_fields, new_fields):
    old_by_name = {field.strip().casefold(): field for field in old_fields}
    new_by_name = {field.strip().casefold(): field for field in new_fields}
    shared_names = old_by_name.keys() & new_by_name.keys()

    key_name = next(
        (candidate for candidate in KEY_FIELD_CANDIDATES if candidate in shared_names),
        None,
    )
    if key_name is None:
        raise ValueError(
            "The CSV files need a shared stable ID column such as record_id, ASIN, "
            "product_id, SKU, UPC, EAN, or id."
        )

    matching_fields = [
        new_by_name[name]
        for name in MATCH_FIELD_PREFERENCES
        if name in shared_names and name != key_name
    ][:4]

    old_names = set(old_by_name)
    new_names = set(new_by_name)
    return {
        "key_field": new_by_name[key_name],
        "old_key_field": old_by_name[key_name],
        "matching_fields": matching_fields,
        "shared_fields": [
            new_by_name[name] for name in new_by_name if name in old_names
        ],
        "old_only_fields": [
            old_by_name[name] for name in old_by_name if name not in new_names
        ],
        "new_only_fields": [
            new_by_name[name] for name in new_by_name if name not in old_names
        ],
    }
