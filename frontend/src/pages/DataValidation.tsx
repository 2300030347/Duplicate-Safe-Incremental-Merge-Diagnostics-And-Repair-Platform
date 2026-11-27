import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import DataTable, { type Column } from "../components/ui/DataTable";
import NoData from "../components/ui/NoData";

const DataValidation: React.FC = () => {
  const { result } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Pre-Merge Data Validation</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const { validation } = result;
  const recordIdField = result.dataset_schema.record_id_field;
  const { valid_records, invalid_records, invalid_data } = validation;
  const total = validation.total_records;
  const validPct = validation.success_percentage.toFixed(1);
  const invalidPct = (total > 0 ? (invalid_records / total) * 100 : 0).toFixed(1);

  const columns: Column<any>[] = [
    {
      header: "Record",
      accessor: "record",
      render: (row) => (
        <div className="font-mono text-xs text-navy-700">
          {row.record?.[recordIdField] || `CSV row ${row.row_number}`}
        </div>
      ),
    },
    {
      header: "CSV Row",
      accessor: "row_number",
    },
    {
      header: "Reason",
      accessor: "reason",
      render: (row) => (
        <span className="text-danger-700">{row.reason || "—"}</span>
      ),
    },
    {
      header: "Missing Fields",
      accessor: "missing_fields",
      render: (row) => {
        const fields = row.missing_fields || [];
        if (fields.length === 0) return "—";
        return (
          <div className="flex flex-wrap gap-1">
            {fields.map((f: string, i: number) => (
              <span
                key={i}
                className="px-2 py-0.5 text-xs bg-danger-100 text-danger-700 rounded"
              >
                {f}
              </span>
            ))}
          </div>
        );
      },
    },
    {
      header: "Invalid Fields",
      accessor: "invalid_fields",
      render: (row) => row.invalid_fields?.join(", ") || "—",
    },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Pre-Merge Data Validation</h1>
      <p className="text-surface-600">
        {total.toLocaleString()} incoming rows are validated once each. Invalid row
        totals count records, not individual validation errors.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-2xl">
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">Valid Records</p>
          <p className="text-3xl font-bold text-success-600 mt-1">{valid_records.toLocaleString()}</p>
          <p className="text-xs text-surface-500 mt-1">{validPct}% of total</p>
        </div>
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">Invalid Records</p>
          <p className="text-3xl font-bold text-danger-600 mt-1">{invalid_records.toLocaleString()}</p>
          <p className="text-xs text-surface-500 mt-1">{invalidPct}% of total</p>
        </div>
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">Incoming Records</p>
          <p className="text-3xl font-bold text-navy-900 mt-1">{total.toLocaleString()}</p>
        </div>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Invalid Records
        </h3>
        {invalid_data.length === 0 ? (
          <div className="text-center py-8 text-surface-500">
            No invalid records detected.
          </div>
        ) : (
          <DataTable
            data={invalid_data}
            columns={columns}
            searchable
            searchableKeys={[`record.${recordIdField}`, "reason", "missing_fields", "invalid_fields"]}
            pagination
            pageSize={15}
            rowKey={(row, idx) => `${row.record?.[recordIdField] || "row"}-${idx}`}
          />
        )}
      </div>
    </div>
  );
};

export default DataValidation;
