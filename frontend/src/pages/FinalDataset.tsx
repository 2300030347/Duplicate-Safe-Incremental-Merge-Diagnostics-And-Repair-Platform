import React from "react";
import { useProcessing } from "../context/ProcessingContext";
import DataTable, { type Column } from "../components/ui/DataTable";
import NoData from "../components/ui/NoData";
import { exportFinalDataset } from "../config/api";

const FinalDataset: React.FC = () => {
  const { result } = useProcessing();
  const [isExporting, setIsExporting] = React.useState(false);
  const [exportError, setExportError] = React.useState<string | null>(null);

  if (!result) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-navy-900">Final Merged Dataset</h1>
        <NoData message="No processing run available. Upload datasets to begin." />
      </div>
    );
  }

  const finalData = result.data.final_data;
  const totalRecords = result.final_dataset.total_records;
  const recordIdField = result.dataset_schema.record_id_field;
  const columnNames = result.data.final_columns;

  const columns = React.useMemo<Column<any>[]>(() => {
    if (columnNames.length === 0) return [];
    return columnNames.map((key) => ({
      header: key
        .replace(/_/g, " ")
        .replace(/\b\w/g, (l) => l.toUpperCase()),
      accessor: key,
      render: (row: any) => {
        const val = row[key];
        if (val === undefined || val === null || val === "") {
          return <span className="text-surface-400">—</span>;
        }
        const str = String(val);
        return str.length > 50 ? `${str.substring(0, 50)}...` : str;
      },
    }));
  }, [columnNames]);

  const handleExport = async () => {
    if (!result.run_id) return;
    setIsExporting(true);
    setExportError(null);
    try {
      const blob = await exportFinalDataset(result.run_id);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
      a.download = `final_dataset_run_${result.run_id}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (error) {
      setExportError(
        error instanceof Error ? error.message : "Failed to export the final dataset."
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-navy-900">Final Merged Dataset</h1>
        <button
          onClick={() => void handleExport()}
          disabled={totalRecords === 0 || !result.run_id || isExporting}
          className="flex items-center gap-2 px-4 py-2 bg-navy-900 text-white rounded-lg font-medium hover:bg-navy-800 transition-smooth disabled:opacity-50"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 16.5v2.25A2.25 2.25 0 055.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M12 3v13.5m0 0l-4.5-4.5m4.5 4.5l4.5-4.5"
            />
          </svg>
          {isExporting ? "Preparing CSV..." : "Export Full CSV"}
        </button>
      </div>

      {exportError && <div className="rounded-lg border border-danger-200 bg-danger-50 px-4 py-3 text-sm text-danger-800">{exportError}</div>}

      <div className="flex items-center justify-between text-sm text-surface-600">
        <span>
          Total: <strong className="text-navy-900">{totalRecords.toLocaleString()}</strong> records
        </span>
        {columnNames.length > 0 && (
          <span>
            Columns: <strong className="text-navy-900">{result.final_dataset.total_columns}</strong>
          </span>
        )}
      </div>
      <p className="text-sm text-surface-600">
        Showing {finalData.length.toLocaleString()} sample records from the actual merged
        dataset. The export endpoint streams every final record from this processing run.
      </p>
      <p className="text-xs text-surface-500">
        Reconciliation: {result.reconciliation.status}. {result.final_dataset.count_rule}
      </p>

      <div className="bg-surface-50 rounded-xl border border-surface-300 p-6 card-shadow">
        {totalRecords === 0 ? (
          <div className="text-center py-8 text-surface-500">
            No records in the final dataset.
          </div>
        ) : (
          <DataTable
            data={finalData}
            columns={columns}
            searchable
            searchableKeys={columns.map((c) => String(c.accessor))}
            pagination
            pageSize={20}
            rowKey={(row, idx) => `final-${row[recordIdField] || idx}`}
          />
        )}
      </div>
    </div>
  );
};

export default FinalDataset;
