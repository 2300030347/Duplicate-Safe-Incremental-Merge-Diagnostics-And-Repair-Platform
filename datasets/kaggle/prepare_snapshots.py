import argparse
import csv
from decimal import Decimal, InvalidOperation
from itertools import islice
from pathlib import Path
import zipfile


BASE_RECORDS = 60_000
UNCHANGED_RECORDS = 55_000
NEW_RECORDS = 5_000
INJECTED_RECORDS = 300
SOURCE_RECORDS = BASE_RECORDS + NEW_RECORDS


def update_record(record, title_field, price_field):
    updated = dict(record)
    try:
        updated[price_field] = str(Decimal(updated[price_field]) + Decimal("1.00"))
    except (InvalidOperation, TypeError):
        updated[title_field] = f"{updated.get(title_field, '').strip()} - updated"
    return updated


def write_csv(path, fieldnames, records):
    with path.open("w", encoding="utf-8-sig", newline="") as output:
        writer = csv.DictWriter(output, fieldnames=fieldnames, extrasaction="ignore")
        writer.writeheader()
        writer.writerows(records)


def prepare_snapshots(archive_path, output_dir):
    with zipfile.ZipFile(archive_path) as archive:
        members = [name for name in archive.namelist() if name.lower().endswith("amazon_products.csv")]
        if not members:
            raise ValueError("The Kaggle archive does not contain amazon_products.csv.")
        with archive.open(members[0]) as source:
            reader = csv.DictReader((line.decode("utf-8-sig") for line in source))
            if not reader.fieldnames:
                raise ValueError("The product CSV has no header row.")
            fieldnames = reader.fieldnames
            normalized_fields = {field.strip().lower(): field for field in fieldnames}
            required = {"asin", "title", "category_id", "price"}
            missing = required - normalized_fields.keys()
            if missing:
                raise ValueError(f"The product CSV is missing required fields: {sorted(missing)}")
            source_rows = list(islice(reader, SOURCE_RECORDS))

    if len(source_rows) < SOURCE_RECORDS:
        raise ValueError(f"Expected at least {SOURCE_RECORDS:,} source rows; found {len(source_rows):,}.")

    key_field = normalized_fields["asin"]
    title_field = normalized_fields["title"]
    price_field = normalized_fields["price"]

    old_records = source_rows[:BASE_RECORDS]
    new_records = [dict(record) for record in source_rows[:UNCHANGED_RECORDS]]
    new_records.extend(
        update_record(record, title_field, price_field)
        for record in source_rows[UNCHANGED_RECORDS:BASE_RECORDS]
    )
    new_records.extend(dict(record) for record in source_rows[BASE_RECORDS:SOURCE_RECORDS])

    for index, record in enumerate(source_rows[BASE_RECORDS:BASE_RECORDS + 100]):
        duplicate = dict(record)
        if index < 50:
            duplicate[title_field] = f"{duplicate.get(title_field, '').strip()} - duplicate"
        new_records.append(duplicate)

    for record in source_rows[BASE_RECORDS + 100:BASE_RECORDS + 200]:
        similar = dict(record)
        similar[key_field] = f"ENTITY_MATCH_{record[key_field]}"
        new_records.append(similar)

    for record in source_rows[BASE_RECORDS + 200:BASE_RECORDS + INJECTED_RECORDS]:
        invalid = dict(record)
        invalid[key_field] = ""
        new_records.append(invalid)

    output_dir.mkdir(parents=True, exist_ok=True)
    write_csv(output_dir / "amazon_old.csv", fieldnames, old_records)
    write_csv(output_dir / "amazon_new.csv", fieldnames, new_records)

    return len(old_records), len(new_records)


def main():
    parser = argparse.ArgumentParser(description="Prepare old/new Amazon product snapshots for merge testing.")
    parser.add_argument(
        "--archive",
        type=Path,
        default=Path(__file__).with_name("amazon_us_source.zip"),
        help="Path to the downloaded Kaggle dataset ZIP.",
    )
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).parent)
    args = parser.parse_args()

    old_count, new_count = prepare_snapshots(args.archive, args.output_dir)
    print(f"Created amazon_old.csv: {old_count:,} records")
    print(f"Created amazon_new.csv: {new_count:,} records")


if __name__ == "__main__":
    main()