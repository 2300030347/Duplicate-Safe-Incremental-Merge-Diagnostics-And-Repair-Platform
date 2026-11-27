import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import DataTable, { type Column } from "../components/ui/DataTable";
import NoData from "../components/ui/NoData";

const EntityMatching: React.FC = () => {
  const { result } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Entity Matching</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const { quality_analysis, data } = result;
  const { similar_records_detected } = quality_analysis;
  const similarData = data.similar_data;
  const recordIdField = result.dataset_schema.record_id_field;

  const getConfidence = (similarity: number) => {
    if (similarity >= 0.9) return { label: "High", color: "success" };
    if (similarity >= 0.8) return { label: "Medium", color: "warning" };
    return { label: "Low", color: "danger" };
  };

  const columns: Column<any>[] = [
    {
      header: "Record",
      accessor: "record",
      render: (row) => {
        const rec = row.record || {};
        return (
          <div className="font-mono text-xs text-navy-700">
            {rec[recordIdField] || "—"}
          </div>
        );
      },
    },
    {
      header: "Matched Record",
      accessor: "matched_record",
      render: (row) => {
        const rec = row.matched_record || {};
        return (
          <div className="font-mono text-xs text-navy-700">
            {rec[recordIdField] || "—"}
          </div>
        );
      },
    },
    {
      header: "Similarity Score",
      accessor: "similarity",
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-16 h-2 bg-surface-300 rounded-full overflow-hidden">
            <div
              className="h-2 bg-primary-500 rounded-full"
              style={{ width: `${(row.similarity || 0) * 100}%` }}
            />
          </div>
          <span className="font-medium text-navy-900">
            {((row.similarity || 0) * 100).toFixed(1)}%
          </span>
        </div>
      ),
    },
    {
      header: "Matching Fields",
      accessor: "matched_fields",
      render: (row) => row.matched_fields?.join(", ") || "—",
    },
    {
      header: "Confidence",
      accessor: "confidence",
      render: (row) => {
        const score = row.similarity || 0;
        const conf = getConfidence(score);
        const colorMap = {
          success: "bg-success-100 text-success-800",
          warning: "bg-warning-100 text-warning-800",
          danger: "bg-danger-100 text-danger-800",
        };
        return (
          <span
            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
              colorMap[conf.color as keyof typeof colorMap]
            }`}
          >
            {conf.label}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Entity Matching</h1>
      <p className="text-surface-600 max-w-3xl">
        Candidate comparisons exclude self-pairs and identical ASINs. Each unordered
        record pair is evaluated once. Similarity scores are candidate evidence only;
        similar products are not automatically treated as duplicates.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">Candidate Comparisons</p>
          <p className="text-3xl font-bold text-navy-900 mt-1">
            {quality_analysis.candidate_comparisons.toLocaleString()}
          </p>
        </div>
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">Similar Record Pairs</p>
          <p className="text-3xl font-bold text-primary-600 mt-1">
            {similar_records_detected.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Similarity Results
        </h3>
        {similarData.length === 0 ? (
          <div className="text-center py-8 text-surface-500">
            No similar records detected.
          </div>
        ) : (
          <DataTable
            data={similarData}
            columns={columns}
            searchable
            pagination
            pageSize={15}
            rowKey={(_row, idx) => `similar-${idx}`}
          />
        )}
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow max-w-4xl">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">Matching Process</h3>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 bg-surface-100 border border-surface-300 rounded-lg text-sm">
              Record
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 bg-surface-100 border border-surface-300 rounded-lg text-sm">
              Attribute Comparison
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 bg-surface-100 border border-surface-300 rounded-lg text-sm">
              Similarity Score
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 bg-surface-100 border border-surface-300 rounded-lg text-sm">
              Confidence Evaluation
            </div>
          </div>

          <div className="px-3 py-1.5 bg-primary-100 border border-primary-200 rounded-lg text-sm text-primary-800 font-medium">
            Repair / Quarantine
          </div>
        </div>
      </div>
    </div>
  );
};

export default EntityMatching;
