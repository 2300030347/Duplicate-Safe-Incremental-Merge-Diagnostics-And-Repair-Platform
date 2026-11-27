import csv
import io
from app.services.validation_service import validate_records
from app.services.incremental_service import select_changed_records
from app.services.duplicate_service import find_duplicates
from app.services.entity_matching_service import calculate_similarity
from app.services.diagnosis_service import diagnose_record
from app.services.repair_service import decide_action, repair_record, quarantine_record
from app.services.reconciliation_service import reconcile_records
from app.services.dataset_schema_service import infer_dataset_schema
from app.services.inconsistency_service import detect_inconsistencies

# Read the CSV files with normalization (same as read_csv_file)
def read_csv_file_normalized(filepath):
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        text = f.read()
    
    reader = csv.DictReader(io.StringIO(text))
    
    if not reader.fieldnames:
        raise ValueError("CSV has no header")
    
    normalized_fieldnames = [field.strip().lower() for field in reader.fieldnames]
    if len(normalized_fieldnames) != len(set(normalized_fieldnames)):
        raise ValueError("CSV contains duplicate column names after normalization")
    
    reader.fieldnames = normalized_fieldnames
    records = list(reader)
    
    if len(records) == 0:
        raise ValueError("CSV contains no records")
    
    return records

old_records = read_csv_file_normalized(r'C:\Users\ushakiran\OneDrive\Desktop\Duplicate-Safe-Incremental-Merge-Platform\datasets\kaggle\amazon_old.csv')
new_records = read_csv_file_normalized(r'C:\Users\ushakiran\OneDrive\Desktop\Duplicate-Safe-Incremental-Merge-Platform\datasets\kaggle\amazon_new.csv')

print(f'Old records: {len(old_records)}')
print(f'New records: {len(new_records)}')
print(f'Old columns: {list(old_records[0].keys())}')
print(f'New columns: {list(new_records[0].keys())}')

# Test schema inference
schema = infer_dataset_schema(old_records[0].keys(), new_records[0].keys())
print(f'Schema: {schema}')

key_field = schema['key_field']
matching_fields = schema['matching_fields']
required_fields = [key_field]

# Test validation
validation_result = validate_records(new_records, required_fields=required_fields)
print(f'Valid: {validation_result["valid_count"]}, Invalid: {validation_result["invalid_count"]}')

# Test incremental
changed_records = select_changed_records(old_records, validation_result['valid_records'], key=key_field)
print(f'Changed records: {len(changed_records)}')

# Test duplicates
duplicates = find_duplicates(changed_records, key_fields=[key_field])
print(f'Duplicates: {len(duplicates)}')

# Test entity matching
similar_records = []
groups = {}
for record in changed_records:
    group_key = tuple(str(record.get(field, '')).strip().lower() for field in matching_fields[:2])
    groups.setdefault(group_key, []).append(record)

for group_records in groups.values():
    if len(group_records) < 2:
        continue
    for i in range(len(group_records)):
        for j in range(i + 1, len(group_records)):
            similarity = calculate_similarity(group_records[i], group_records[j], matching_fields)
            if similarity >= 0.8:
                similar_records.append({
                    'record': group_records[i],
                    'matched_record': group_records[j],
                    'similarity': similarity
                })

print(f'Similar records: {len(similar_records)}')

# Test inconsistency detection
inconsistencies = detect_inconsistencies(old_records, new_records, key_field, matching_fields)
print(f'Inconsistencies: {len(inconsistencies)}')

# Show some inconsistencies
for inc in inconsistencies[:10]:
    print(f'  {inc[key_field]}: {inc["field"]} - old={inc["old_value"]} new={inc["new_value"]} type={inc["type"]} severity={inc["severity"]}')

# Test reconciliation
duplicate_ids = {d.get(key_field) for d in duplicates}
final_records = [r for r in validation_result['valid_records'] if r.get(key_field) not in duplicate_ids]
reconciliation = reconcile_records(final_records, key=key_field)
print(f'Reconciliation: {reconciliation}')