import { NavLink, useLocation } from "react-router-dom";
import { useProcessing } from "../../context/ProcessingContext";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard", path: "/dashboard" },
  { id: "upload", label: "Upload & Process", icon: "upload", path: "/upload" },
  { id: "incremental", label: "Incremental Processing", icon: "incremental", path: "/incremental" },
  { id: "validation", label: "Data Validation", icon: "validation", path: "/validation" },
  { id: "entity-matching", label: "Entity Matching", icon: "matching", path: "/entity-matching" },
  { id: "duplicates", label: "Duplicate Detection", icon: "duplicates", path: "/duplicates" },
  { id: "inconsistencies", label: "Inconsistency Detection", icon: "inconsistencies", path: "/inconsistencies" },
  { id: "diagnosis", label: "Diagnosis", icon: "diagnosis", path: "/diagnosis" },
  { id: "repair", label: "Repair & Quarantine", icon: "repair", path: "/repair" },
  { id: "reconciliation", label: "Reconciliation", icon: "reconciliation", path: "/reconciliation" },
  { id: "final-dataset", label: "Final Dataset", icon: "dataset", path: "/final-dataset" },
];

const getIcon = (iconKey: string): React.ReactElement => {
  const icons: Record<string, React.ReactElement> = {
    dashboard: (
      <path d="M3 9.5L12 4l9 5.5v5c0 .55-.22 1.06-.57 1.44L12 19l-8.43-4.56c-.35-.38-.57-.89-.57-1.44V9.5z" />
    ),
    upload: (
      <path d="M19 13h-6v6h-2v-6H5l7-7 7 7z" />
    ),
    incremental: (
      <path d="M3 7v2h2v2c0 1.66 1.34 3 3 3h2v2h2v-2h2c1.66 0 3-1.34 3-3v-2h2V7H3zm12-2v2H9V5c0-1.1.9-2 2-2h2c1.1 0 2 .9 2 2z" />
    ),
    validation: (
      <path d="M9 16.17L3.83 11l-1.42 1.41L9 18.99l11.59-11.59L22 9l-1.41-1.41z" />
    ),
    matching: (
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13S15.87 2 12 2zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
    ),
    duplicates: (
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z" />
    ),
    diagnosis: (
      <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-9 14.5l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8.5l-9 9z" />
    ),
    inconsistencies: (
      <path d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
    ),
    repair: (
      <path d="M17.63 10.5L7.76 5.14 7.76 5.13L7.76 5.13L7.5 5L7.5 5L4 7L4 12L4 17L7.5 19L7.5 19L7.76 18.86L17.63 13.5L17.5 13.5L21 11.5L21 7L17.63 6.5L17.63 10.5Z" />
    ),
    reconciliation: (
      <path d="M9 16.17L3.83 11l-1.42 1.41L9 18.99l11.59-11.59L22 9l-1.41-1.41z" />
    ),
    dataset: (
      <path d="M4 6h16v2H4zm0 4h16v8H4zm0 10h16v2H4z" />
    ),
  };

  return icons[iconKey] || icons.dashboard;
};

const Sidebar = ({ isOpen, onClose }: SidebarProps) => {
  const location = useLocation();
  const { result } = useProcessing();
  const isActive = (path: string) => location.pathname === path;

  const isDisabled = (id: string) => !result && id !== "dashboard" && id !== "upload";

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-navy-900/40 lg:hidden"
          onClick={onClose}
        />
      )}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto border-r border-navy-800 bg-navy-900 text-surface-100 transition-transform duration-200 lg:z-30 lg:w-64 lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
      <div className="flex items-center gap-3 border-b border-navy-800 px-6 py-5">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary-500/20 text-primary-400">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2L2 7v10c0 5.55 3.84 9.65 9 10.94 5.16-1.29 9-5.39 9-10.94V7l-10-5z" />
          </svg>
        </div>
        <div>
          <span className="block text-xl font-bold tracking-wide">DSIM</span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.16em] text-surface-500">Data operations</span>
        </div>
      </div>

      <nav className="flex-1 py-4">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const disabled = isDisabled(item.id);
            return (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth ${
                    disabled
                      ? "text-surface-500 cursor-not-allowed"
                      : isActive(item.path)
                      ? "bg-primary-600/20 text-primary-400 border border-primary-500/30"
                      : "text-surface-300 hover:bg-navy-800 hover:text-surface-100"
                  }`}
                  style={{ pointerEvents: disabled ? "none" : "auto" }}
                >
                  <svg
                    className="w-5 h-5 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                  >
                    {getIcon(item.icon)}
                  </svg>
                  <span>{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="border-t border-navy-800 p-4">
        <div className="text-xs text-surface-500">
          <p>Duplicate-Safe Incremental Merge</p>
          <p className="mt-0.5">Data Engineering Pipeline v1.0</p>
        </div>
      </div>
      </aside>
    </>
  );
};

export default Sidebar;
