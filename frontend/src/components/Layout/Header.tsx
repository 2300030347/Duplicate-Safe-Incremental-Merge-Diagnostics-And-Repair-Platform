import { useLocation } from "react-router-dom";
import { useProcessing } from "../../context/ProcessingContext";

const pageTitles: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/upload": "Upload & Process",
  "/incremental": "Incremental Processing",
  "/validation": "Data Validation",
  "/entity-matching": "Entity Matching",
  "/duplicates": "Duplicate Detection",
  "/diagnosis": "Diagnosis",
  "/repair": "Repair & Quarantine",
  "/reconciliation": "Reconciliation",
  "/final-dataset": "Final Dataset",
};

const getPageSubtitle = (pathname: string): string => {
  const subs: Record<string, string> = {
    "/dashboard": "Incremental Data Processing and Data Quality Management",
    "/upload": "Upload old and new CSV datasets to process the merge pipeline.",
    "/incremental": "Review which records were selected for processing.",
    "/validation": "View pre-merge validation results for incoming data.",
    "/entity-matching": "Review similarity scores between candidate records.",
    "/duplicates": "Identify and inspect duplicate record IDs.",
    "/diagnosis": "Root cause analysis of data quality issues.",
    "/repair": "Review repaired and quarantined records.",
    "/reconciliation": "Final reconciliation status of the merged dataset.",
    "/final-dataset": "The final merged and reconciled dataset.",
  };
  return subs[pathname] || "";
};

const Header = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const location = useLocation();
  const { result, runId } = useProcessing();
  const title = pageTitles[location.pathname] || "DSIM";
  const subtitle = getPageSubtitle(location.pathname);

  return (
    <header className="sticky top-0 z-20 border-b border-surface-300 bg-surface-50/95 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open navigation"
            className="rounded-lg border border-surface-300 p-2 text-surface-600 hover:bg-surface-100 lg:hidden"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="min-w-0">
          <h1 className="truncate text-lg font-bold text-navy-900 sm:text-xl">{title}</h1>
          {subtitle && (
            <p className="mt-0.5 hidden truncate text-sm text-surface-600 sm:block">
              {subtitle}
            </p>
          )}
          </div>
        </div>

        <div className="ml-2 flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 rounded-lg border border-surface-300 bg-surface-100 px-3 py-1.5 sm:flex">
            <span className={`h-2 w-2 rounded-full ${result ? "bg-success-500" : "bg-surface-400"}`} />
            <span className="text-xs text-surface-500">Status:</span>
            <span
              className={`text-xs font-medium ${
                result ? "text-success-600" : "text-surface-500"
              }`}
            >
              {result ? "Processing Complete" : "Idle"}
            </span>
          </div>

          <div className="hidden items-center gap-2 rounded-lg border border-surface-300 bg-surface-100 px-3 py-1.5 md:flex">
            <span className="text-xs text-surface-500">Run ID:</span>
            <span className="text-xs font-mono font-medium text-navy-700">
              {runId || "—"}
            </span>
          </div>

          <button
            type="button"
              className="relative rounded-lg p-2 text-surface-600 transition-smooth hover:bg-surface-100 hover:text-navy-900"
            title="Notifications"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M14.857 17.082a19.84 19.84 0 01-3.287 0M12 19.5v-1.5m0 0a3 3 0 01-3-3v-1.5a3 3 0 116 0v1.5a3 3 0 01-3 3z"
              />
            </svg>
          </button>

          <button
            type="button"
              className="hidden rounded-lg p-2 text-surface-600 transition-smooth hover:bg-surface-100 hover:text-navy-900 sm:block"
            title="Settings"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M9.594 3.94c.107-.058.219-.116.332-.174.114-.058.226-.116.332-.174l-1.897-1.916a.118.118 0 00-.156.075v2.539a4.7 4.7 0 00-.922 0l-.029-.002a.108.108 0 00-.075.075v2.539c.02.057.044.114.072.17l-1.896 1.916c.058.114.116.226.174.332.058.107.116.219.174.332l1.916-1.897c.042.01.082.024.124.036a5.92 5.92 0 010 2.284c-.042.012-.082.028-.124.036l1.896 1.916c-.058.114-.116.226-.174.332-.058.107-.116.219-.174.332l1.897 1.916a.118.118 0 00.156-.075v-2.539a4.7 4.7 0 00.922 0v-.032a.118.118 0 00-.014-.088z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 15.5A3.5 3.5 0 018.5 12V8a3.5 3.5 0 117 0v4A3.5 3.5 0 0112 15.5z"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
