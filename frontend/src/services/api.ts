import axios, { AxiosError } from "axios";
import type {
  AnalyticsData,
  BatchPredictItem,
  HealthResponse,
  PredictResponse,
  PredictionHistoryItem,
  StatsResponse,
} from "@/types/prediction";

const baseURL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000/api/v1";

export const apiClient = axios.create({
  baseURL,
  timeout: 120_000,
  headers: {
    Accept: "application/json",
  },
});

export async function predictImage(
  file: File,
  gradcam = false,
): Promise<PredictResponse> {
  const formData = new FormData();
  formData.append("file", file);

  const { data } = await apiClient.post<PredictResponse>(
    `/predict?gradcam=${gradcam}`,
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (event) => {
        if (event.total) {
          const percent = Math.round((event.loaded * 100) / event.total);
          window.dispatchEvent(
            new CustomEvent("upload-progress", { detail: percent }),
          );
        }
      },
    },
  );
  return data;
}

export async function predictBatch(
  files: File[],
): Promise<{ total: number; results: BatchPredictItem[] }> {
  const formData = new FormData();
  files.forEach((f) => formData.append("files", f));
  const { data } = await apiClient.post("/predict/batch", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function fetchAnalytics(): Promise<AnalyticsData> {
  const { data } = await apiClient.get("/analytics");
  return data;
}

export async function fetchStats(): Promise<StatsResponse> {
  const { data } = await apiClient.get<StatsResponse>("/stats");
  return data;
}

export async function fetchHealth(): Promise<HealthResponse> {
  const { data } = await apiClient.get<HealthResponse>("/health");
  return data;
}

export async function fetchHistory(
  limit = 50,
  offset = 0,
): Promise<{ total: number; items: PredictionHistoryItem[] }> {
  const { data } = await apiClient.get("/history", {
    params: { limit, offset },
  });
  return data;
}

export function getExportUrl(type: "csv" | "pdf"): string {
  const base = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";
  return `${base}/history/export/${type}`;
}

export function getSinglePdfUrl(id: number): string {
  const base = import.meta.env.VITE_API_BASE_URL ?? "/api/v1";
  return `${base}/history/${id}/pdf`;
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail)) return detail.map((d) => d.msg).join(", ");
    return error.message;
  }
  if (error instanceof Error) return error.message;
  return "Beklenmeyen bir hata oluştu.";
}
