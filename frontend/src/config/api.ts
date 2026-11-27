import axios from "axios";
import type { ProcessingResult } from "../types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000,
});

export const uploadAndProcess = async (
  oldFile: File,
  newFile: File
): Promise<ProcessingResult> => {
  const formData = new FormData();
  formData.append("old_file", oldFile);
  formData.append("new_file", newFile);

  const response = await apiClient.post("/merge/process", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return response.data;
};

export const exportFinalDataset = async (runId: string): Promise<Blob> => {
  const response = await apiClient.get(
    `/merge/${encodeURIComponent(runId)}/export.csv`,
    { responseType: "blob" }
  );
  return response.data;
};

export const checkMergeStatus = async () => {
  const response = await apiClient.get("/merge/status");
  return response.data;
};

export default apiClient;
