import React from "react";
import { Link } from "react-router-dom";
import { useProcessing } from "../context/ProcessingContext";
import MetricCard from "../components/ui/MetricCard";
import IncrementChart from "../components/charts/IncrementalChart";
import DataQualityChart from "../components/charts/DataQualityChart";

const Dashboard: React.FC = () => {
  const { result, runId } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-7">
        <section className="border-b border-surface-300 pb-6">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-primary-700">Data engineering workspace</p>
              <h2 className="max-w-3xl text-3xl font-bold leading-tight text-navy-900 sm:text-4xl">
                Duplicate-Safe Incremental Merge Platform
              </h2>
              <p className="mt-2 text-base text-surface-600">
                Incremental data processing and data quality management
              </p>
            </div>
            <Link
              to="/upload"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-smooth hover:bg-primary-700"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7 9m5-5 5 5M4 16v4h16v-4" />
              </svg>
              Upload datasets
            </Link>
          </div>
        </section>

        <section aria-label="Merge pipeline" className="overflow-hidden rounded-xl border border-surface-300 bg-surface-50 shadow-sm">
          <div className="flex flex-col gap-3 border-b border-surface-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-semibold text-navy-900">Merge pipeline</h3>
              <p className="mt-1 text-sm text-surface-600">One run, eight quality and processing stages</p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-surface-300 bg-surface-100 px-3 py-1 text-xs font-medium text-surface-600">
              <span className="h-1.5 w-1.5 rounded-full bg-surface-400" />
              Awaiting datasets
            </span>
          </div>
          <div className="grid grid-cols-1 divide-y divide-surface-200 sm:grid-cols-2 sm:divide-y-0 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {[
              { number: "01", name: "Pre-merge validation", detail: "Check required fields" },
              { number: "02", name: "Incremental selection", detail: "Select changed records" },
              { number: "03", name: "Duplicate detection", detail: "Flag duplicate IDs" },
              { number: "04", name: "Entity matching", detail: "Score similar records" },
              { number: "05", name: "Inconsistency detection", detail: "Find cross-dataset conflicts" },
              { number: "06", name: "Root cause diagnosis", detail: "Classify data issues" },
              { number: "07", name: "Repair / quarantine", detail: "Route records safely" },
              { number: "08", name: "Reconciliation", detail: "Verify final dataset" },
            ].map((stage) => (
              <div key={stage.number} className="flex min-h-20 items-start gap-3 px-5 py-4">
                <span className="font-mono text-xs font-semibold text-primary-700">{stage.number}</span>
                <div>
                  <p className="text-sm font-medium text-navy-900">{stage.name}</p>
                  <p className="mt-1 text-xs text-surface-500">{stage.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-surface-300 bg-surface-50 px-5 py-8 shadow-sm sm:px-8 sm:py-10">
          <div className="mx-auto max-w-lg text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
            <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2zM14 3.75v4h4M8.5 12h7M8.5 15.5h7" />
            </svg>
          </div>
          <h3 className="text-xl font-semibold text-navy-900">
            No processing run available. Upload datasets to begin.
          </h3>
          <p className="mt-2 text-sm text-surface-600">
            Results and quality metrics will appear here after the backend completes a merge run.
          </p>
          <Link
            to="/upload"
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-surface-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy-800 transition-smooth hover:border-primary-300 hover:bg-primary-50"
          >
            Prepare a merge run
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6 6 6-6 6" />
            </svg>
          </Link>
          </div>
        </section>
      </div>
    );
  }

  const { input_summary, incremental_processing, quality_analysis, repair_analysis, validation, reconciliation } = result;

  const oldRecords = input_summary.old_records;
  const newRecords = input_summary.new_records;
  const changedRecords = incremental_processing.changed_records_count;
  const recordsAvoided = incremental_processing.records_avoided;
  const reductionPct = incremental_processing.records_avoided_percentage;
  const validRecords = validation.valid_records;
  const invalidRecords = validation.invalid_records;
  const duplicates = quality_analysis.duplicates_detected;
  const similar = quality_analysis.similar_records_detected;
  const inconsistencies = quality_analysis.inconsistencies_detected;
  const repaired = repair_analysis.repaired_records;
  const quarantined = repair_analysis.quarantined_records;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy-900">
            Duplicate Safe Incremental Merge Platform
          </h1>
          <p className="text-surface-600 mt-1">
            {result.status} — Run ID:{" "}
            <span className="font-mono font-medium text-navy-700">{runId}</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <MetricCard label="Old Records" value={oldRecords} icon="records" color="primary" />
        <MetricCard label="New Records" value={newRecords} icon="records" color="navy" />
        <MetricCard label="New Records" value={incremental_processing.new_records_count} icon="changes" color="success" subtitle="Actually new" />
        <MetricCard label="Changed Records" value={incremental_processing.changed_records_count} icon="changes" color="primary" subtitle="Modified" />
        <MetricCard label="Unchanged Records" value={incremental_processing.unchanged_records} icon="avoided" color="surface" />
        <MetricCard label="Records Processed" value={incremental_processing.records_selected_for_processing} icon="records" color="navy" />
        <MetricCard label="Records Avoided" value={recordsAvoided} icon="avoided" color="success" />
        <MetricCard label="Processing Reduction %" value={`${reductionPct}%`} icon="percentage" color="success" />
        <MetricCard label="Duplicates Detected" value={duplicates} icon="duplicates" color="danger" />
        <MetricCard label="Duplicate Groups" value={quality_analysis.duplicate_groups} icon="duplicates" color="danger" subtitle="Unique IDs" />
        <MetricCard label="Similar Records" value={similar} icon="similar" color="primary" subtitle="Entity matches" />
        <MetricCard label="Inconsistencies" value={inconsistencies} icon="inconsistencies" color="warning" />
        <MetricCard label="Repaired Records" value={repaired} icon="repaired" color="success" />
        <MetricCard label="Quarantined Records" value={quarantined} icon="quarantined" color="warning" />
        <MetricCard label="Diagnosis Issues" value={quality_analysis.diagnosis_count} icon="inconsistencies" color="warning" subtitle={`${quality_analysis.diagnosed_records_count.toLocaleString()} unique records`} />
        <MetricCard label="Final Dataset Records" value={result.final_dataset.total_records} icon="records" color="navy" subtitle={`${result.final_dataset.total_columns} columns`} />
      </div>

      {!result.persistence.saved && (
        <div className="rounded-lg border border-warning-300 bg-warning-50 px-4 py-3 text-sm text-warning-800">
          <strong>Results not persisted:</strong> {result.persistence.message}
        </div>
      )}

      <section className="rounded-xl border border-surface-300 bg-surface-50 p-5 card-shadow">
        <h2 className="font-semibold text-navy-900">CSV Data Summary</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <p>Old snapshot: <strong>{input_summary.old_records.toLocaleString()}</strong> data rows / <strong>{input_summary.old_column_count}</strong> columns</p>
          <p>Incoming snapshot: <strong>{input_summary.new_records.toLocaleString()}</strong> data rows / <strong>{input_summary.new_column_count}</strong> columns</p>
          <p>Required key: <strong>{result.dataset_schema.record_id_field}</strong></p>
          <p>Required columns: <strong>{input_summary.column_compatibility.compatible ? "Compatible" : "Incompatible"}</strong></p>
        </div>
        <p className="mt-3 text-sm text-surface-600">
          {input_summary.column_compatibility.same_columns
            ? "Both datasets have the same column set."
            : `Column sets differ. Old-only: ${input_summary.column_compatibility.old_only_columns.join(", ") || "none"}; incoming-only: ${input_summary.column_compatibility.new_only_columns.join(", ") || "none"}.`}
          {" "}Shared key validation: {input_summary.column_compatibility.missing_required_columns.length === 0 ? "passed" : `missing ${input_summary.column_compatibility.missing_required_columns.join(", ")}`}.
        </p>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
          <h3 className="text-lg font-semibold text-navy-900 mb-4">
            Incremental Processing Overview
          </h3>
          <div className="h-[280px] w-full">
            <IncrementChart
              incomingRecords={newRecords}
              newRecords={incremental_processing.new_records_count}
              changedRecords={changedRecords}
              recordsAvoided={recordsAvoided}
            />
          </div>
        </div>

        <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
          <h3 className="text-lg font-semibold text-navy-900 mb-4">
            Data Quality Overview
          </h3>
          <div className="h-[280px] w-full">
            <DataQualityChart
              valid={validRecords}
              invalid={invalidRecords}
              duplicates={duplicates}
              similar={similar}
              repaired={repaired}
              quarantined={quarantined}
            />
          </div>
        </div>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Reconciliation Status
        </h3>
        <div className="flex items-center gap-6">
          <div
            className={`flex items-center justify-center w-24 h-24 rounded-full text-3xl font-bold ${
              reconciliation.status === "Pass"
                ? "bg-success-500 text-white"
                : "bg-danger-500 text-white"
            }`}
          >
            {reconciliation.status === "Pass" ? "PASS" : "FAIL"}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
            <div>
              <p className="text-xs text-surface-500 uppercase">Total Records</p>
              <p className="text-xl font-bold text-navy-900">{reconciliation.total_records.toLocaleString()}</p>
            </div>
            <div>
              <p className="text-xs text-surface-500 uppercase">Duplicate IDs</p>
              <p className="text-xl font-bold text-navy-900">{reconciliation.duplicate_ids.length}</p>
            </div>
            <div>
              <p className="text-xs text-surface-500 uppercase">Missing IDs</p>
              <p className="text-xl font-bold text-navy-900">{reconciliation.missing_ids}</p>
            </div>
            <div>
              <p className="text-xs text-surface-500 uppercase">Checks Passed</p>
              <p className="text-xl font-bold text-navy-900">
                {reconciliation.checks_passed ? "Yes" : "No"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;