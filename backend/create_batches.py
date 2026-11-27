import numpy as np
import pandas as pd
from pathlib import Path

INPUT_FILE = Path("datasets/incremental_merge_10000_records.csv")
OUTPUT_DIR = Path("datasets/batches")

BATCHES = {
    "B1": (1000, 120),
    "B2": (2000, 180),
    "B3": (3000, 250),
    "B4": (4000, 320),
    "B5": (5000, 410),
    "B6": (6000, 500),
}

REQUIRED_FIELDS = [
    "record_id",
    "gender",
    "race/ethnicity",
    "parental level of education",
    "lunch",
    "test preparation course",
    "math score",
    "reading score",
    "writing score",
    "update_date",
]


def build_new_batch(old_df, changed_count, duplicate_count=10, invalid_count=8):
    """Create a realistic new batch containing updated records, duplicates, and invalid rows."""
    rows = []

    for idx, row in old_df.iterrows():
        new_row = row.to_dict()

        if idx < changed_count:
            for score_field in ["math score", "reading score", "writing score"]:
                value = pd.to_numeric(new_row.get(score_field), errors="coerce")
                if pd.notna(value):
                    new_val = int(value) + 2
                    if new_val > 100:
                        new_val = int(value) - 2
                    new_row[score_field] = new_val

        rows.append(new_row)

    for i in range(duplicate_count):
        source = old_df.iloc[i % len(old_df)].copy()
        duplicate_row = source.to_dict()
        duplicate_row["record_id"] = source["record_id"]
        duplicate_row["math score"] = int(duplicate_row["math score"]) + 5
        duplicate_row["update_date"] = source["update_date"]
        rows.append(duplicate_row)

    for i in range(invalid_count):
        source = old_df.iloc[(i + 3) % len(old_df)].copy()
        invalid_row = source.to_dict()
        invalid_row["record_id"] = f"INVALID_{i:04d}"
        invalid_row["gender"] = ""
        invalid_row["race/ethnicity"] = ""
        invalid_row["lunch"] = ""
        invalid_row["math score"] = np.nan
        invalid_row["reading score"] = np.nan
        invalid_row["update_date"] = ""
        rows.append(invalid_row)

    new_df = pd.DataFrame(rows, columns=REQUIRED_FIELDS)
    return new_df


df = pd.read_csv(INPUT_FILE)

print("Total records:", len(df))
print("Columns:", list(df.columns))

if len(df) < 6000:
    raise ValueError("CSV must contain at least 6000 records.")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

results = []

for batch, (full_size, changed_count) in BATCHES.items():
    old_df = df.iloc[:full_size].copy()
    new_df = build_new_batch(old_df, changed_count)

    old_file = OUTPUT_DIR / f"{batch}_old.csv"
    new_file = OUTPUT_DIR / f"{batch}_new.csv"

    old_df.to_csv(old_file, index=False)
    new_df.to_csv(new_file, index=False)

    duplicate_ids = new_df["record_id"].duplicated().sum()
    missing_values = int((new_df == "").sum().sum() + new_df.isna().sum().sum())

    avoided = ((full_size - changed_count) / full_size) * 100

    results.append({
        "Batch": batch,
        "Full dataset": full_size,
        "Changed records": changed_count,
        "Duplicate IDs": duplicate_ids,
        "Missing/invalid cells": missing_values,
        "Records avoided (%)": round(avoided, 1),
    })

result_df = pd.DataFrame(results)
result_df.to_csv(OUTPUT_DIR / "table_4_results.csv", index=False)

print("\nBATCHES CREATED SUCCESSFULLY\n")
print(result_df.to_string(index=False))