import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import NoData from "../components/ui/NoData";

const Reconciliation: React.FC = () => {
  const { result } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Final Reconciliation</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const { reconciliation } = result;
  const isPass = reconciliation.status === "Pass";

  const summaryItems = [
    { label: "Actual Final Records", value: reconciliation.total_records.toLocaleString() },
    { label: "Expected Final Records", value: reconciliation.expected_record_count.toLocaleString() },
    { label: "Duplicate Keys", value: reconciliation.duplicate_key_count.toLocaleString() },
    { label: "Missing IDs", value: reconciliation.missing_ids.toLocaleString() },
    { label: "Final Validation Issues", value: reconciliation.validation_issue_count.toLocaleString() },
    { label: "Checks Passed", value: `${reconciliation.passed_checks}/${reconciliation.total_checks}` },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Final Reconciliation</h1>
      <p className="text-surface-600">
        The final dataset is checked for duplicate record IDs and missing identifiers.
      </p>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-8 card-shadow text-center">
        <div
          className={`inline-flex items-center justify-center w-36 h-36 rounded-full text-3xl font-bold mb-6 ${
            isPass
              ? "bg-success-500 text-white"
              : "bg-danger-500 text-white"
          }`}
        >
          {isPass ? "PASS" : "FAIL"}
        </div>

        <div className="max-w-2xl mx-auto">
          <p className="text-lg font-medium text-navy-900 mb-2">
            {isPass
                ? "Reconciliation checks passed for the actual final merged dataset."
                : "Reconciliation failed. One or more required integrity checks need attention."}
          </p>
          <p className="text-sm text-surface-600">
            Run ID:{" "}
            <span className="font-mono font-medium text-navy-700">
              {result.run_id || "—"}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-6">
        <h4 className="text-sm font-medium text-surface-700 mb-2">Required Checks</h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {reconciliation.checks.map((check) => (
            <div key={check.name} className="flex items-center justify-between rounded border border-surface-200 px-3 py-2 text-sm">
              <span>{check.name.replace(/_/g, " ")}</span>
              <span className={check.passed ? "font-medium text-success-700" : "font-medium text-danger-700"}>
                {check.passed ? "PASS" : "FAIL"}
                {check.expected !== undefined && check.actual !== undefined
                  ? ` (${check.actual.toLocaleString()} / ${check.expected.toLocaleString()})`
                  : ""}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Reconciliation Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryItems.map((item) => (
            <div
              key={item.label}
              className="bg-surface-100 border border-surface-300 rounded-lg p-4 text-center"
            >
              <p className="text-xs text-surface-500 uppercase tracking-wider">
                {item.label}
              </p>
              <p className="text-2xl font-bold text-navy-900 mt-1">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        {reconciliation.duplicate_ids.length > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium text-surface-600 mb-2">Duplicate IDs</h4>
            <div className="flex flex-wrap gap-1.5">
              {reconciliation.duplicate_ids.map((id: string, i: number) => (
                <span
                  key={i}
                  className="px-2.5 py-1 text-xs font-mono bg-danger-100 text-danger-700 rounded"
                >
                  {id}
                </span>
              ))}
            </div>
          </div>
        )}

        {reconciliation.missing_ids > 0 && (
          <div className="mt-4">
            <h4 className="text-sm font-medium text-warning-700 mb-2">
              Missing IDs Found
            </h4>
            <p className="text-sm text-warning-700">
              {reconciliation.missing_ids.toLocaleString()} record(s) have missing or
              blank {result.dataset_schema.record_id_field} values in the final dataset.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reconciliation;
