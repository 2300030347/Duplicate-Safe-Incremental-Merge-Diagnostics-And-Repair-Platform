import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import MetricCard from "../components/ui/MetricCard";
import IncrementFlowChart from "../components/charts/IncrementFlowChart";
import NoData from "../components/ui/NoData";

const IncrementalProcessing: React.FC = () => {
  const { result } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Incremental Processing</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const { input_summary, incremental_processing } = result;
  const oldRecords = input_summary.old_records;
  const newRecords = input_summary.new_records;
  const newRecordsCount = incremental_processing.new_records_count;
  const changedRecordsCount = incremental_processing.changed_records_count;
  const unchangedRecords = incremental_processing.unchanged_records;
  const recordsProcessed = incremental_processing.records_selected_for_processing;
  const recordsAvoided = incremental_processing.records_avoided;
  const avoidedPct = incremental_processing.records_avoided_percentage;
  const keyField = result.dataset_schema.record_id_field;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Incremental Processing</h1>
      <p className="text-surface-600">
        Only new or changed records are processed, while unchanged records are avoided.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-3xl">
        <MetricCard label="Old Records" value={oldRecords} icon="records" color="primary" />
        <MetricCard label="New Records" value={newRecords} icon="records" color="navy" subtitle="Incoming" />
        <MetricCard label="New Records" value={newRecordsCount} icon="changes" color="success" subtitle="Actually new" />
        <MetricCard label="Changed Records" value={changedRecordsCount} icon="changes" color="primary" subtitle="Modified" />
        <MetricCard label="Unchanged Records" value={unchangedRecords} icon="avoided" color="surface" subtitle="Identical" />
        <MetricCard label="Records Processed" value={recordsProcessed} icon="records" color="navy" subtitle="Selected for processing" />
        <MetricCard label="Records Avoided" value={recordsAvoided} icon="avoided" color="success" subtitle="Skipped" />
        <MetricCard label="Processing Reduction %" value={`${avoidedPct}%`} icon="percentage" color="success" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
          <h3 className="text-lg font-semibold text-navy-900 mb-4">
            Processing Flow
          </h3>
          <div className="h-[260px] w-full">
            <IncrementFlowChart
              incomingRecords={newRecords}
              newRecords={newRecordsCount}
              changedRecords={changedRecordsCount}
              recordsAvoided={recordsAvoided}
            />
          </div>
        </div>

        <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
          <h3 className="text-lg font-semibold text-navy-900 mb-4">
            Summary
          </h3>
          <div className="space-y-4 text-sm">
            <div className="flex items-center justify-between py-2 border-b border-surface-200">
              <span className="text-surface-600">Incoming CSV Rows</span>
              <span className="font-semibold text-navy-900">{newRecords.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-surface-200">
              <span className="text-surface-600">New ASINs</span>
              <span className="font-semibold text-success-600">{newRecordsCount.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-surface-200">
              <span className="text-surface-600">Changed Records</span>
              <span className="font-semibold text-primary-600">{changedRecordsCount.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-surface-200">
              <span className="text-surface-600">Unchanged Records</span>
              <span className="font-semibold text-surface-700">{unchangedRecords.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-surface-200">
              <span className="text-surface-600">Unique Records Selected</span>
              <span className="font-semibold text-navy-900">{recordsProcessed.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-surface-200">
              <span className="text-surface-600">Records Avoided</span>
              <span className="font-semibold text-success-700">{recordsAvoided.toLocaleString()}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-surface-600">Processing Reduction</span>
              <span className="font-semibold text-primary-600">{avoidedPct}%</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl">
        <div className="border-2 border-dashed border-surface-300 rounded-xl p-5 text-center">
          <div className="text-sm text-surface-500 mb-1">Old Dataset ({keyField.toUpperCase()})</div>
          <div className="text-2xl font-bold text-navy-900">{oldRecords.toLocaleString()} records</div>
        </div>
        <div className="border-2 border-dashed border-surface-300 rounded-xl p-5 text-center bg-primary-50/30">
          <div className="text-sm text-surface-500 mb-1">Unique New or Changed ASINs</div>
          <div className="text-2xl font-bold text-primary-700">{recordsProcessed.toLocaleString()} records</div>
        </div>
        <div className="border-2 border-dashed border-surface-300 rounded-xl p-5 text-center">
          <div className="text-sm text-surface-500 mb-1">Selected for Processing</div>
          <div className="text-2xl font-bold text-navy-900">{recordsProcessed.toLocaleString()} records</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl">
        <div className="border-2 border-dashed border-surface-300 rounded-xl p-5 text-center">
          <div className="text-sm text-surface-500 mb-1">Unchanged Records</div>
          <div className="text-2xl font-bold text-navy-900">{unchangedRecords.toLocaleString()} records</div>
        </div>
        <div className="border-2 border-dashed border-surface-300 rounded-xl p-5 text-center bg-success-100/30">
          <div className="text-sm text-surface-500 mb-1">Identical ASINs Avoided</div>
          <div className="text-2xl font-bold text-success-700">{recordsAvoided.toLocaleString()} records</div>
        </div>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow max-w-3xl">
        <h3 className="text-lg font-semibold text-navy-900 mb-2">How It Works</h3>
        <p className="text-sm text-surface-700 leading-relaxed">
          The incremental processing module compares the incoming dataset against the base
          dataset using the <code className="px-1.5 py-0.5 bg-surface-200 rounded text-xs">{keyField}</code> key.
          Classification is by distinct non-empty key: excess duplicate rows are counted
          separately from unique new, changed, and unchanged records. Only unique records
          that are <strong>new</strong> or <strong>changed</strong> are selected.
          Unchanged records are <strong>avoided</strong>; reduction uses avoided unique
          records divided by all incoming CSV rows, including invalid and duplicate rows, giving{" "}
          <strong className="text-primary-600">{avoidedPct}%</strong>.
        </p>
      </div>
    </div>
  );
};

export default IncrementalProcessing;