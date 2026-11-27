export type DataRecord = Record<string, string>;

export type ProcessingResult = {
  status: string;
  run_id: string | null;
  persistence: {
    saved: boolean;
    status: "saved" | "unavailable" | "failed" | "pending";
    message: string;
  };
  dataset_schema: {
    record_id_field: string;
    matching_fields: string[];
  };
  input_summary: {
    old_records: number;
    new_records: number;
    old_columns: string[];
    new_columns: string[];
    old_column_count: number;
    new_column_count: number;
    column_compatibility: {
      compatible: boolean;
      same_columns: boolean;
      shared_columns: string[];
      old_only_columns: string[];
      new_only_columns: string[];
      required_columns: string[];
      missing_required_columns: string[];
    };
  };
  validation: {
    total_records: number;
    valid_records: number;
    invalid_records: number;
    success_percentage: number;
    required_fields: string[];
    invalid_data: Array<{
      record: DataRecord;
      row_number: number;
      reason: string;
      reasons: string[];
      missing_fields: string[];
      invalid_fields: string[];
    }>;
  };
  incremental_processing: {
    old_records: number;
    new_records: number;
    new_records_count: number;
    changed_records_count: number;
    unchanged_records: number;
    unique_valid_incoming_records: number;
    duplicate_excess_records: number;
    records_selected_for_processing: number;
    records_avoided: number;
    records_avoided_percentage: number;
    reduction_denominator: number;
  };
  quality_analysis: {
    duplicates_detected: number;
    duplicate_records: number;
    duplicate_groups: number;
    duplicate_asins: number;
    duplicate_ids: string[];
    candidate_comparisons: number;
    similar_records_detected: number;
    diagnosis_count: number;
    diagnosed_records_count: number;
    inconsistencies_detected: number;
    inconsistency_records_affected: number;
  };
  repair_analysis: {
    confidence_threshold: number;
    repair_eligible: number;
    repaired_records: number;
    failed_repairs: number;
    quarantined_records: number;
    repair_rule: string;
  };
  reconciliation: {
    total_records: number;
    expected_record_count: number;
    duplicate_ids: string[];
    duplicate_key_count: number;
    missing_ids: number;
    validation_issue_count: number;
    checks: Array<{
      name: string;
      passed: boolean;
      expected?: number;
      actual?: number;
    }>;
    passed_checks: number;
    total_checks: number;
    checks_passed: boolean;
    status: "Pass" | "Fail";
  };
  final_dataset: {
    total_records: number;
    total_columns: number;
    expected_record_count: number;
    count_rule: string;
    excluded_invalid_incoming_records: number;
    quarantined_incoming_records: number;
  };
  data: {
    changed_data: DataRecord[];
    duplicate_data: Array<{
      record: DataRecord;
      source: string;
      duplicate_group_size: number;
    }>;
    similar_data: Array<{
      record: DataRecord;
      matched_record: DataRecord;
      similarity: number;
      matched_fields: string[];
    }>;
    inconsistency_data: Array<{
      [key: string]: string | number | null;
      field: string;
      old_value: string | number | null;
      new_value: string | number | null;
      type: string;
      severity: string;
      review_status: string;
      source: string;
    }>;
    diagnosis_data: Array<{
      record: DataRecord;
      record_id: string | null;
      row_number?: number;
      issue_type: string;
      issue_description: string;
      field: string | null;
      related_record_ids: Array<string | null>;
      details: Record<string, string | number | null>;
      sources: string[];
      issue_count: number;
    }>;
    repaired_data: Array<{
      record: DataRecord;
      confidence: number;
      reason: string;
      status: string;
      operation: string;
    }>;
    quarantined_data: Array<{
      record: DataRecord;
      confidence: number;
      reason: string;
      status: string;
    }>;
    final_data: DataRecord[];
    final_columns: string[];
  };
};

export type NavigationItem = {
  id: string;
  label: string;
  icon: string;
};
