import React from "react";

type NoDataProps = {
  message?: string;
  action?: React.ReactNode;
};

const NoData: React.FC<NoDataProps> = ({ message = "No data available yet.", action }) => {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
      <div className="flex items-center justify-center w-16 h-16 rounded-full bg-surface-200 text-surface-500 mb-4">
        <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M9 6h6" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M3.36 12c0 4.24 3.76 7.64 8 7.64s8-3.4 8-7.64C19 7.76 15.24 4 12 4S5 7.76 5 12z" />
        </svg>
      </div>
      <p className="text-surface-600 text-sm">{message}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
};

export default NoData;
