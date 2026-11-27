import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { ProcessingResult } from "../types";

type ProcessingContextType = {
  result: ProcessingResult | null;
  setResult: (result: ProcessingResult | null) => void;
  runId: string | null;
  setRunId: (id: string | null) => void;
  isProcessing: boolean;
  setIsProcessing: (val: boolean) => void;
  processingError: string | null;
  setProcessingError: (msg: string | null) => void;
  clearResults: () => void;
};

const ProcessingContext = createContext<ProcessingContextType | undefined>(
  undefined
);

export const useProcessing = () => {
  const context = useContext(ProcessingContext);
  if (!context) {
    throw new Error("useProcessing must be used within ProcessingProvider");
  }
  return context;
};

export const ProcessingProvider = ({ children }: { children: ReactNode }) => {
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [runId, setRunId] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingError, setProcessingError] = useState<string | null>(null);

  const clearResults = () => {
    setResult(null);
    setRunId(null);
    setProcessingError(null);
  };

  return (
    <ProcessingContext.Provider
      value={{
        result,
        setResult,
        runId,
        setRunId,
        isProcessing,
        setIsProcessing,
        processingError,
        setProcessingError,
        clearResults,
      }}
    >
      {children}
    </ProcessingContext.Provider>
  );
};
