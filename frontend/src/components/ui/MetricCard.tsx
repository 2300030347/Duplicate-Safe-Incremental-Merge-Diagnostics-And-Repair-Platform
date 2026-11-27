import React from "react";

type MetricCardProps = {
  label: string;
  value: string | number;
  icon?: string;
  color?: "primary" | "success" | "danger" | "warning" | "navy" | "surface";
  subtitle?: string;
};

const colorClasses = {
  primary: "bg-primary-500/10 text-primary-600 border-primary-200",
  success: "bg-success-500/10 text-success-600 border-success-200",
  danger: "bg-danger-500/10 text-danger-600 border-danger-200",
  warning: "bg-warning-500/10 text-warning-600 border-warning-200",
  navy: "bg-navy-900/5 text-navy-700 border-navy-200",
  surface: "bg-surface-100 text-surface-600 border-surface-200",
};

const iconPaths: Record<string, React.ReactElement> = {
  records: (
    <path
      fill="currentColor"
      d="M9 5h6v2H9zM9 9h6v2H9zM9 13h6v2H9zM9 17h6v2H9z"
    />
  ),
  changes: (
    <path
      fill="currentColor"
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"
    />
  ),
  avoided: (
    <path
      fill="currentColor"
      d="M12 1L3 5v6c0 5.55 3.84 9.74 9 11 5.16-1.26 9-5.45 9-11V5l-9-4z"
    />
  ),
  duplicates: (
    <path
      fill="currentColor"
      d="M19 3a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1v6a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2V7H6V5a2 2 0 0 1 2-2h1V2h2v1h2V5h1zm-6 4H9v8h2V7zm4 0h-2v8h2V7zm-8 0H7v8h2V7z"
    />
  ),
  similar: (
    <path
      fill="currentColor"
      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13S15.87 2 12 2z"
    />
  ),
  repaired: (
    <path
      fill="currentColor"
      d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"
    />
  ),
  quarantined: (
    <path
      fill="currentColor"
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"
    />
  ),
  percentage: (
    <path
      fill="currentColor"
      d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"
    />
  ),
};

const MetricCard: React.FC<MetricCardProps> = ({
  label,
  value,
  icon,
  color = "surface",
  subtitle,
}) => {
  const colorClass = colorClasses[color];
  const IconSvg = icon ? iconPaths[icon] : iconPaths.records;

  return (
    <div className="bg-surface-50 rounded-xl border border-surface-300 p-4 card-shadow transition-smooth hover:card-shadow-hover">
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-surface-500 uppercase tracking-wider mb-1">
            {label}
          </p>
          <p className="text-2xl font-bold text-navy-900 mb-0.5 break-words">
            {typeof value === "number" ? value.toLocaleString() : value}
          </p>
          {subtitle && (
            <p className="text-xs text-surface-600 mt-1">{subtitle}</p>
          )}
        </div>
        <div
          className={`flex items-center justify-center w-10 h-10 rounded-lg border ${colorClass} flex-shrink-0 ml-3`}
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            {IconSvg}
          </svg>
        </div>
      </div>
    </div>
  );
};

export default MetricCard;
