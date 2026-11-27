import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import DataTable, { type Column } from "../components/ui/DataTable";
import NoData from "../components/ui/NoData";

const Diagnosis: React.FC = () => {
  const { result } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Root Cause Diagnosis</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const { quality_analysis, data } = result;
  const { diagnosis_count } = quality_analysis;
  const diagnosisData = data.diagnosis_data;
  const recordIdField = result.dataset_schema.record_id_field;

  const columns: Column<any>[] = [
    {
      header: "Record",
      accessor: "record",
      render: (row) => (
        <span className="font-mono text-xs text-navy-700">
          {row.record?.[recordIdField] || "—"}
        </span>
      ),
    },
    {
      header: "Issue",
      accessor: "issue_description",
      render: (row) => (
        <div>
          <span className="font-medium text-navy-900">{row.issue_type}</span>
          <p className="text-sm text-surface-700">{row.issue_description}</p>
          {row.field && <p className="mt-1 text-xs text-surface-500">Field: {row.field}</p>}
        </div>
      ),
    },
    {
      header: "Issue Count",
      accessor: "issue_count",
      render: (row) => (
        <span className="font-semibold text-danger-600">{row.issue_count}</span>
      ),
    },
    {
      header: "Related IDs",
      accessor: "related_record_ids",
      render: (row) => row.related_record_ids?.filter(Boolean).join(", ") || "—",
    },
    {
      header: "Source",
      accessor: "sources",
      render: (row) => row.sources?.join(", ") || "—",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Root Cause Diagnosis</h1>
      <p className="text-surface-600">
        Identify the possible cause of detected data-quality issues.
      </p>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow max-w-md">
        <p className="text-sm text-surface-500">Diagnosis Count</p>
        <p className="text-3xl font-bold text-danger-600 mt-1">
          {diagnosis_count.toLocaleString()}
        </p>
        <p className="text-xs text-surface-500 mt-1">
          {quality_analysis.diagnosed_records_count.toLocaleString()} unique records affected
        </p>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Diagnosis Results
        </h3>
        {diagnosisData.length === 0 ? (
          <div className="text-center py-8 text-surface-500">
            No records require diagnosis.
          </div>
        ) : (
          <DataTable
            data={diagnosisData}
            columns={columns}
            searchable
            searchableKeys={["record_id", "issue_type", "issue_description", "field", "sources"]}
            pagination
            pageSize={15}
            rowKey={(row, idx) => `diag-${row.record?.[recordIdField] || idx}`}
          />
        )}
      </div>
    </div>
  );
};

export default Diagnosis;
