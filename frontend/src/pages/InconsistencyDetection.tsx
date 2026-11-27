import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import DataTable, { type Column } from "../components/ui/DataTable";
import NoData from "../components/ui/NoData";

const InconsistencyDetection: React.FC = () => {
  const { result } = useProcessing();

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Data Inconsistency Detection</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const { quality_analysis, data } = result;
  const { inconsistencies_detected } = quality_analysis;
  const inconsistencyData = data.inconsistency_data;

  const keyField = result.dataset_schema.record_id_field;

  const columns: Column<any>[] = [
    {
      header: keyField.toUpperCase(),
      accessor: keyField,
      render: (row) => (
        <span className="font-mono text-xs text-navy-700">
          {row[keyField] || "—"}
        </span>
      ),
    },
    {
      header: "Field",
      accessor: "field",
      render: (row) => (
        <span className="font-medium text-navy-900">{row.field || "—"}</span>
      ),
    },
    {
      header: "Old Value",
      accessor: "old_value",
      render: (row) => (
        <span className="text-sm text-surface-700 font-mono max-w-xs truncate block">
          {row.old_value !== null && row.old_value !== undefined ? String(row.old_value) : "—"}
        </span>
      ),
    },
    {
      header: "New Value",
      accessor: "new_value",
      render: (row) => (
        <span className="text-sm text-primary-700 font-mono max-w-xs truncate block">
          {row.new_value !== null && row.new_value !== undefined ? String(row.new_value) : "—"}
        </span>
      ),
    },
    {
      header: "Inconsistency Type",
      accessor: "type",
      render: (row) => {
        const type = row.type || "unknown";
        return (
          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
            {type.replace(/_/g, " ")}
          </span>
        );
      },
    },
    {
      header: "Review Status",
      accessor: "review_status",
    },
    {
      header: "Source",
      accessor: "source",
    },
    {
      header: "Severity",
      accessor: "severity",
      render: (row) => {
        const severity = row.severity || "medium";
        const colorMap: Record<string, string> = {
          low: "bg-success-100 text-success-800",
          medium: "bg-warning-100 text-warning-800",
          high: "bg-danger-100 text-danger-800",
        };
        return (
          <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${colorMap[severity] || "bg-surface-100 text-surface-800"}`}>
            {severity}
          </span>
        );
      },
    },
  ];

  // Group by type for summary
  const typeSummary = React.useMemo(() => {
    const summary: Record<string, number> = {};
    inconsistencyData.forEach((inc) => {
      const type = inc.type || "unknown";
      summary[type] = (summary[type] || 0) + 1;
    });
    return summary;
  }, [inconsistencyData]);

  const severitySummary = React.useMemo(() => {
    const summary: Record<string, number> = { low: 0, medium: 0, high: 0 };
    inconsistencyData.forEach((inc) => {
      const sev = inc.severity || "medium";
      if (summary[sev] !== undefined) {
        summary[sev]++;
      }
    });
    return summary;
  }, [inconsistencyData]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-navy-900">Data Inconsistency Detection</h1>
      <p className="text-surface-600 max-w-3xl">
        Counts are unique {keyField}/field cases, not issue records. Empty values in
        important incoming fields and invalid values are reported as review cases;
        ordinary price/review-count changes are marked as legitimate updates, not errors.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-3xl">
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">Inconsistencies Detected</p>
          <p className="text-3xl font-bold text-primary-600 mt-1">{inconsistencies_detected.toLocaleString()}</p>
        </div>
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">Unique Records Affected</p>
          <p className="text-3xl font-bold text-navy-900 mt-1">{quality_analysis.inconsistency_records_affected.toLocaleString()}</p>
        </div>
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">High Severity</p>
          <p className="text-3xl font-bold text-danger-600 mt-1">{severitySummary.high}</p>
        </div>
        <div className="bg-surface-50 rounded-xl border border-surface-300 p-5 text-center card-shadow">
          <p className="text-sm text-surface-500">Fields Affected</p>
          <p className="text-3xl font-bold text-navy-900 mt-1">{new Set(inconsistencyData.map((item) => item.field)).size}</p>
        </div>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Inconsistency Type Summary
        </h3>
        <div className="flex flex-wrap gap-2">
          {Object.entries(typeSummary).map(([type, count]) => (
            <div
              key={type}
              className="px-3 py-1.5 bg-surface-100 border border-surface-300 rounded-lg text-sm text-surface-700"
            >
              {type.replace(/_/g, " ")}: <span className="font-semibold text-primary-700">{count}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Severity Distribution
        </h3>
        <div className="flex flex-wrap gap-4">
          {Object.entries(severitySummary).map(([severity, count]) => {
            const colorMap: Record<string, string> = {
              low: "bg-success-500",
              medium: "bg-warning-500",
              high: "bg-danger-500",
            };
            return (
              <div key={severity} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded-full ${colorMap[severity] || "bg-surface-400"}`}></div>
                <span className="capitalize text-sm text-surface-700">
                  {severity}: <span className="font-semibold text-navy-900">{count}</span>
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        <h3 className="text-lg font-semibold text-navy-900 mb-4">
          Inconsistency Details
        </h3>
        {inconsistencyData.length === 0 ? (
          <div className="text-center py-8 text-surface-500">
            No inconsistencies detected between old and new datasets.
          </div>
        ) : (
          <DataTable
            data={inconsistencyData}
            columns={columns}
            searchable
            searchableKeys={[keyField, "field", "type", "severity"]}
            pagination
            pageSize={15}
            rowKey={(row, idx) => `inc-${row[keyField] || idx}-${row.field || idx}`}
          />
        )}
      </div>
    </div>
  );
};

export default InconsistencyDetection;