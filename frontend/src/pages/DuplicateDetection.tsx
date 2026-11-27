import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import DataTable, { type Column } from "../components/ui/DataTable";
import NoData from "../components/ui/NoData";
import type { ProcessingResult } from "../types";

const DuplicateDetection: React.FC = () => {
  const { result } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Duplicate Detection</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const { quality_analysis, data } = result;
  const { duplicates_detected, duplicate_groups, duplicate_asins } = quality_analysis;
  const duplicateData = data.duplicate_data;
  type DuplicateItem = ProcessingResult["data"]["duplicate_data"][number];
  const recordIdField = result.dataset_schema.record_id_field;

  const columns: Column<DuplicateItem>[] = [
    ...Object.keys(duplicateData[0]?.record || {}).map((field) => ({
      header: field.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()),
      accessor: "record",
      render: (row: DuplicateItem) => row.record?.[field] || "—",
    })),
    {
      header: "Dataset",
      accessor: "source",
    },
    {
      header: "Rows in Group",
      accessor: "duplicate_group_size",
    },
    {
      header: "Duplicate",
      accessor: "record",
      render: () => (
        <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-danger-100 text-danger-800">
          Excess row
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Duplicate Detection</h1>
      <p className="text-surface-600">
        Duplicate rows share a non-empty <code className="px-1.5 py-0.5 bg-surface-200 rounded text-xs">{recordIdField}</code>
        within the incoming dataset. The duplicate-record count is excess rows beyond
        the first row in each key group; groups and unique duplicate ASINs are counted separately.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl">
        {[
          ["Duplicate Rows (Excess)", duplicates_detected],
          ["Duplicate Groups", duplicate_groups],
          ["Unique Duplicate ASINs", duplicate_asins],
        ].map(([label, value]) => (
          <div key={label} className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
            <p className="text-sm text-surface-500">{label}</p>
            <p className="text-3xl font-bold text-danger-600 mt-1">{Number(value).toLocaleString()}</p>
          </div>
        ))}
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Duplicate Records
        </h3>
        {duplicateData.length === 0 ? (
          <div className="text-center py-8 text-surface-500">
            No duplicate records detected.
          </div>
        ) : (
          <DataTable
            data={duplicateData}
            columns={columns}
            searchable
            searchableKeys={[`record.${recordIdField}`, "source"]}
            pagination
            pageSize={15}
            rowKey={(row, idx) => `dup-${row.record?.[recordIdField] || idx}-${idx}`}
          />
        )}
      </div>
    </div>
  );
};

export default DuplicateDetection;
