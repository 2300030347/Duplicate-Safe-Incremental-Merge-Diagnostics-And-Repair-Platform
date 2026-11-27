import React from "react";

export type Column<T> = {
  header: string;
  accessor: keyof T | string;
  render?: (row: T) => React.ReactNode;
  className?: string;
  headerClassName?: string;
};

type DataTableProps<T> = {
  data: T[];
  columns: Column<T>[];
  searchable?: boolean;
  searchableKeys?: (keyof T | string)[];
  pagination?: boolean;
  pageSize?: number;
  sortable?: boolean;
  emptyMessage?: string;
  className?: string;
  rowKey?: (row: T, index: number) => string;
};

function DataTable<T extends Record<string, any>>({
  data,
  columns,
  searchable = false,
  searchableKeys,
  pagination = true,
  pageSize = 15,
  sortable = true,
  emptyMessage = "No records found.",
  className = "",
  rowKey,
}: DataTableProps<T>) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const [searchTerm, setSearchTerm] = React.useState("");
  const [sortConfig, setSortConfig] = React.useState<{
    key: string;
    direction: "asc" | "desc";
  } | null>(null);
  const [visibleColumns, setVisibleColumns] = React.useState<Set<string>>(
    new Set(columns.map((c) => c.header))
  );

  void setVisibleColumns;

  const filteredData = React.useMemo(() => {
    if (!searchTerm || !searchable) return data;
    const keys = (searchableKeys as (keyof T)[]) || (columns.map((c) => c.accessor) as (keyof T)[]);

    return data.filter((row) =>
      keys.some((key) => {
        const val = row[key];
        return val !== undefined && val !== null && String(val).toLowerCase().includes(searchTerm.toLowerCase());
      })
    );
  }, [data, searchTerm, searchable, searchableKeys, columns]);

  const sortedData = React.useMemo(() => {
    if (!sortConfig) return filteredData;

    const sorted = [...filteredData].sort((a, b) => {
      const aVal = String(a[sortConfig.key] ?? "");
      const bVal = String(b[sortConfig.key] ?? "");

      if (aVal < bVal) return sortConfig.direction === "asc" ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [filteredData, sortConfig]);

  const totalPages = Math.ceil(sortedData.length / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedData = sortedData.slice(startIndex, startIndex + pageSize);

  const handleSort = (column: Column<T>) => {
    if (!sortable) return;
    const key = typeof column.accessor === "string" ? column.accessor : String(column.accessor);
    setSortConfig((prev) => {
      if (prev && prev.key === key) {
        return {
          key,
          direction: prev.direction === "asc" ? "desc" : "asc",
        };
      }
      return { key, direction: "asc" };
    });
  };

  const getSortIcon = (column: Column<T>) => {
    const key = typeof column.accessor === "string" ? column.accessor : String(column.accessor);
    if (!sortConfig || sortConfig.key !== key) return null;
    return (
      <svg
        className={`w-3 h-3 ml-1 ${sortConfig.direction === "asc" ? "rotate-180" : ""} text-surface-500`}
        fill="currentColor"
        viewBox="0 0 24 24"
      >
        <path d="M12 16l-6-6h12z" />
      </svg>
    );
  };

  const getCellValue = (row: T, column: Column<T>): any => {
    if (column.render) return column.render(row);
    const accessor = column.accessor as keyof T;
    const val = row[accessor];
    if (val === undefined || val === null) return "";
    if (typeof val === "object") return JSON.stringify(val);
    return String(val);
  };

  return (
    <div className={`overflow-x-auto ${className}`}>
      {searchable && (
        <div className="mb-3">
          <input
            type="text"
            placeholder="Search records..."
            className="w-full sm:w-64 px-3 py-2 text-sm border border-surface-300 rounded-lg bg-surface-50 text-surface-800 focus:outline-none focus:ring-2 focus:ring-primary-500/30"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>
      )}

      <div className="overflow-x-auto border border-surface-300 rounded-lg bg-surface-50">
        <table className="min-w-full divide-y divide-surface-300">
          <thead className="bg-surface-100">
            <tr>
              {columns.map((column, idx) => {
                const label = column.header;
                const isVisible = visibleColumns.has(label);
                if (!isVisible) return null;

                return (
                  <th
                    key={idx}
                    className={`px-4 py-3 text-left text-xs font-medium text-surface-600 uppercase tracking-wider whitespace-nowrap cursor-pointer select-none ${
                      sortable ? "" : "cursor-default"
                    } ${column.headerClassName || ""}`}
                    onClick={() => handleSort(column)}
                  >
                    <div className="flex items-center gap-1">
                      <span>{label}</span>
                      {sortable && getSortIcon(column)}
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-surface-300">
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-surface-500"
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIdx) => {
                const keyValue = rowKey
                  ? rowKey(row, rowIdx)
                  : String(rowIdx);
                return (
                  <tr key={keyValue} className="hover:bg-surface-100 transition-smooth">
                    {columns.map((column, colIdx) => {
                      const label = column.header;
                      const isVisible = visibleColumns.has(label);
                      if (!isVisible) return null;
                      return (
                        <td
                          key={colIdx}
                          className={`px-4 py-2.5 text-sm text-surface-800 whitespace-nowrap ${
                            column.className || ""
                          }`}
                        >
                          {getCellValue(row, column)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {pagination && totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm">
          <p className="text-surface-600">
            Showing {startIndex + 1} - {Math.min(startIndex + pageSize, sortedData.length)} of {sortedData.length} records
          </p>
          <div className="flex gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="px-3 py-1 border border-surface-300 rounded text-surface-600 hover:bg-surface-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <span className="px-3 py-1 text-surface-600">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="px-3 py-1 border border-surface-300 rounded text-surface-600 hover:bg-surface-100 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
