import React from "react";
import { useNavigate } from "react-router-dom";
import { useProcessing } from "../context/ProcessingContext";
import { uploadAndProcess } from "../config/api";

type FileUploadCardProps = {
  label: string;
  description: string;
  file: File | null;
  onFileSelect: (file: File | null) => void;
  accept?: string;
};

const FileUploadCard: React.FC<FileUploadCardProps> = ({
  label,
  description,
  file,
  onFileSelect,
  accept = ".csv,text/csv",
}) => {
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleSelect = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0] || null;
    if (selected) {
      onFileSelect(selected);
    }
    e.target.value = "";
  };

  const handleRemove = () => {
    onFileSelect(null);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div
      className={`border-2 border-dashed rounded-xl p-6 text-center transition-smooth cursor-pointer ${
        file
          ? "border-primary-500 bg-primary-50/30 cursor-default"
          : "border-surface-300 bg-surface-50 hover:border-primary-500 hover:bg-primary-50/20"
      }`}
      onClick={file ? undefined : handleSelect}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {file ? (
        <div className="space-y-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-success-100 text-success-600 mx-auto">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M12 3v13.5m0 0l-4.5-4.5m4.5 4.5 4.5-4.5" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-navy-900">{file.name}</p>
            <p className="text-sm text-surface-600 mt-1">{formatFileSize(file.size)}</p>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            className="text-xs text-danger-600 hover:text-danger-700 font-medium"
          >
            Remove file
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-surface-200 text-surface-500 mx-auto">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M12 3v13.5m0 0l-4.5-4.5m4.5 4.5 4.5-4.5" />
            </svg>
          </div>
          <div>
            <p className="font-semibold text-navy-900">Choose {label}</p>
            <p className="text-sm text-surface-600 mt-1">{description}</p>
            <p className="text-xs text-surface-500 mt-1">Click to browse or drag & drop</p>
          </div>
        </div>
      )}
    </div>
  );
};

const UploadProcess: React.FC = () => {
  const [oldFile, setOldFile] = React.useState<File | null>(null);
  const [newFile, setNewFile] = React.useState<File | null>(null);
  const [isProcessing, setIsProcessing] = React.useState(false);
  const [processingError, setProcessingError] = React.useState<string | null>(null);
  const { setResult, setRunId } = useProcessing();
  const navigate = useNavigate();

  const handleProcess = async () => {
    if (!oldFile || !newFile) {
      setProcessingError("Please select both old and new CSV files.");
      return;
    }

    setIsProcessing(true);
    setProcessingError(null);

    try {
      const response = await uploadAndProcess(oldFile, newFile);
      setResult(response);
      setRunId(response.run_id);
      navigate("/dashboard");
    } catch (error: any) {
      const msg =
        error?.response?.data?.detail ||
        error?.response?.data?.message ||
        error?.message ||
        "Failed to process. Please check the backend server.";
      setProcessingError(String(msg));
    } finally {
      setIsProcessing(false);
    }
  };

  const canProcess = oldFile && newFile && !isProcessing;

  return (
    <div className="space-y-6">
      {processingError && (
        <div className="p-4 bg-danger-50 border border-danger-200 text-danger-800 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75A9 9 0 111.5 12a9 9 0 0119.5 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 15.75h.007v.008H12z" />
            </svg>
            <span className="text-sm">{processingError}</span>
          </div>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-navy-900">Upload & Process</h1>
        <p className="text-surface-600 mt-1">
          Upload the base and incoming CSV snapshots. Both files need a shared stable ID column, such as ASIN, product_id, SKU, or id.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <FileUploadCard
          label="Old CSV"
          description="Select the base dataset snapshot."
          file={oldFile}
          onFileSelect={setOldFile}
        />
        <FileUploadCard
          label="New CSV"
          description="Select the incoming dataset snapshot."
          file={newFile}
          onFileSelect={setNewFile}
        />
      </div>

      <div className="flex items-center justify-center pt-2">
        <button
          onClick={canProcess ? handleProcess : undefined}
          disabled={!canProcess}
          className={`px-8 py-3 rounded-lg font-semibold text-white transition-smooth flex items-center gap-3 ${
            canProcess
              ? "bg-primary-600 hover:bg-primary-700 shadow-md hover:shadow-lg"
              : "bg-surface-400 cursor-not-allowed"
          }`}
        >
          {isProcessing ? (
            <>
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Processing...
            </>
          ) : (
            "PROCESS MERGE"
          )}
        </button>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-medium text-surface-600 mb-2">Pipeline Stages</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {["Pre-Merge Validation", "Incremental Selection", "Duplicate Detection", "Entity Matching", "Diagnosis", "Repair / Quarantine", "Reconciliation"].map((stage) => (
            <div key={stage} className="flex items-center gap-2 px-3 py-1.5 bg-surface-100 border border-surface-300 rounded text-surface-700">
              <span className="w-2 h-2 rounded-full bg-surface-400"></span>
              {stage}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UploadProcess;
