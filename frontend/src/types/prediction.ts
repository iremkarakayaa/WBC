export interface PredictResponse {
  prediction: string;
  confidence: number;
  probabilities: Record<string, number>;
  inference_time: number;
  model_name: string;
  original_image: string;
  processed_image: string;
  gradcam_image?: string | null;
}

export interface StatsResponse {
  total_predictions: number;
  average_confidence: number;
  most_predicted_cell_type: string;
  system_status: string;
}

export interface HealthResponse {
  status: string;
  model_loaded: boolean;
  model_name: string;
  version: string;
}

export type PredictionState = "idle" | "uploading" | "predicting" | "success" | "error";

export interface BatchPredictItem {
  filename: string;
  prediction?: string;
  confidence?: number;
  probabilities?: Record<string, number>;
  inference_time?: number;
  gradcam_image?: string;
  error?: string;
}

export interface AnalyticsData {
  daily_counts: { date: string; count: number }[];
  class_distribution: Record<string, number>;
  confidence_trend: { id: number; confidence: number; prediction: string; date: string }[];
  weekly_avg_confidence: number;
}

export interface PredictionHistoryItem {
  id: number;
  prediction: string;
  confidence: number;
  inference_time: number;
  model_name: string;
  filename: string | null;
  created_at: string;
  probabilities: Record<string, number>;
}
