import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import DataTable, { type Column } from "../components/ui/DataTable";
import NoData from "../components/ui/NoData";
import type { ProcessingResult } from "../types";

const RepairQuarantine: React.FC = () => {
  const { result } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Repair & Quarantine</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const { repair_analysis, data } = result;
  const { repaired_records, quarantined_records } = repair_analysis;
  const repairedData = data.repaired_data;
  const quarantinedData = data.quarantined_data;
  const recordIdField = result.dataset_schema.record_id_field;
  type RepairedItem = ProcessingResult["data"]["repaired_data"][number];
  type QuarantinedItem = ProcessingResult["data"]["quarantined_data"][number];

  const repairedColumns: Column<RepairedItem>[] = [
    ...Object.keys(repairedData[0]?.record || {})
      .map((field) => ({
        header: field.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
        accessor: "record",
        render: (row: RepairedItem) => row.record?.[field] || "—",
      })),
    {
      header: "Confidence",
      accessor: "confidence",
      render: (row) => `${(row.confidence * 100).toFixed(1)}%`,
    },
    {
      header: "Applied Operation",
      accessor: "operation",
    },
    {
      header: "Reason",
      accessor: "reason",
    },
  ];

  const quarantinedColumns: Column<QuarantinedItem>[] = [
    ...Object.keys(quarantinedData[0]?.record || {}).map((field) => ({
      header: field.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
      accessor: "record",
      render: (row: QuarantinedItem) => row.record?.[field] || "—",
    })),
    {
      header: "Confidence",
      accessor: "confidence",
      render: (row) => `${(row.confidence * 100).toFixed(1)}%`,
    },
    {
      header: "Reason",
      accessor: "reason",
      render: (row) => (
        <span className="text-sm text-warning-700">{row.reason || "—"}</span>
      ),
    },
    {
      header: "Status",
      accessor: "status",
      render: (row) => (
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-warning-500"></span>
          <span className="text-warning-700 font-medium">{row.status || "Quarantined"}</span>
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Repair & Quarantine</h1>
      <p className="text-surface-600">
        The threshold is {repair_analysis.confidence_threshold.toFixed(1)}. An excess
        duplicate row is only repaired when confidence meets the threshold and all
        product fields match the retained row; changed products are never silently
        overwritten by this repair rule.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-primary-50 border border-primary-200 rounded-xl p-5 text-center card-shadow">
          <p className="text-sm text-primary-700">Repair Eligible</p>
          <p className="text-3xl font-bold text-primary-600 mt-1">
            {repair_analysis.repair_eligible.toLocaleString()}
          </p>
        </div>
        <div className="bg-success-50 border border-success-200 rounded-xl p-5 text-center card-shadow">
          <p className="text-sm text-success-700">Actually Repaired</p>
          <p className="text-3xl font-bold text-success-600 mt-1">
            {repaired_records.toLocaleString()}
          </p>
        </div>
        <div className="bg-danger-50 border border-danger-200 rounded-xl p-5 text-center card-shadow">
          <p className="text-sm text-danger-700">Failed Repair Attempts</p>
          <p className="text-3xl font-bold text-danger-600 mt-1">
            {repair_analysis.failed_repairs.toLocaleString()}
          </p>
        </div>
        <div className="bg-warning-50 border border-warning-200 rounded-xl p-5 text-center card-shadow">
          <p className="text-sm text-warning-700">Quarantined Records</p>
          <p className="text-3xl font-bold text-warning-600 mt-1">
            {quarantined_records.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
          <h3 className="text-lg font-semibold text-navy-900 mb-2 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-success-500"></span>
            Repaired Records
          </h3>
          <p className="text-sm text-surface-600 mb-4">
            {repaired_records.toLocaleString()} records repaired
          </p>
          {repairedData.length === 0 ? (
            <div className="text-center py-6 text-surface-500">
              No records required repair.
            </div>
          ) : (
            <DataTable
              data={repairedData}
              columns={repairedColumns}
              searchable
              searchableKeys={[`record.${recordIdField}`, "reason", "operation"]}
              pagination
              pageSize={10}
              rowKey={(row, idx) => `repaired-${row.record[recordIdField] || idx}`}
            />
          )}
        </div>

        <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
          <h3 className="text-lg font-semibold text-navy-900 mb-2 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-warning-500"></span>
            Quarantined Records
          </h3>
          <p className="text-sm text-surface-600 mb-4">
            {quarantined_records.toLocaleString()} records quarantined
          </p>
          {quarantinedData.length === 0 ? (
            <div className="text-center py-6 text-surface-500">
              No records were quarantined.
            </div>
          ) : (
            <DataTable
              data={quarantinedData}
              columns={quarantinedColumns}
              searchable
              searchableKeys={[`record.${recordIdField}`, "reason"]}
              pagination
              pageSize={10}
              rowKey={(row, idx) => `quarantined-${row.record?.[recordIdField] || idx}`}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default RepairQuarantine;
