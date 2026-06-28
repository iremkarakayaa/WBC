import type { ReactNode } from "react";
import { AlertTriangle, Brain, CheckCircle, Clock, Gauge } from "lucide-react";
import type { PredictResponse, PredictionState } from "@/types/prediction";
import { Skeleton } from "@/components/ui/Skeleton";

const CONFIDENCE_THRESHOLD = 60;

interface PredictionResultCardProps {
  result: PredictResponse | null;
  state: PredictionState;
}

export function PredictionResultCard({
  result,
  state,
}: PredictionResultCardProps) {
  const loading = state === "uploading" || state === "predicting";
  const empty = !result && !loading;

  return (
    <div className="card h-full">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <Brain className="h-5 w-5 text-primary" />
        Prediction Result
      </h2>

      {loading && (
        <div className="space-y-4">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-6 w-1/2" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-6 w-1/3" />
        </div>
      )}

      {empty && (
        <div className="flex min-h-[200px] flex-col items-center justify-center text-center text-slate-400">
          <Gauge className="mb-3 h-12 w-12 opacity-40" />
          <p className="text-sm">Upload an image to see prediction results</p>
        </div>
      )}

      {result && !loading && (
        <div className="space-y-4">
          {/* Güven eşiği uyarısı */}
          {result.confidence < CONFIDENCE_THRESHOLD ? (
            <div className="flex items-start gap-3 rounded-xl border border-yellow-300 bg-yellow-50 p-4 dark:border-yellow-700/60 dark:bg-yellow-900/20">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-yellow-500" />
              <div>
                <p className="text-sm font-semibold text-yellow-800 dark:text-yellow-300">
                  Düşük Güven Skoru
                </p>
                <p className="mt-0.5 text-xs text-yellow-700 dark:text-yellow-400">
                  Model güven skoru %{CONFIDENCE_THRESHOLD}'in altında (%{result.confidence.toFixed(1)}).
                  Sonucun doğruluğu için <span className="font-semibold">manuel inceleme önerilir</span>.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-2.5 dark:border-green-800/50 dark:bg-green-900/20">
              <CheckCircle className="h-4 w-4 shrink-0 text-success" />
              <p className="text-xs font-medium text-green-700 dark:text-green-400">
                Yüksek güven skoru — sonuç güvenilir
              </p>
            </div>
          )}

          <div className="rounded-xl border border-primary/20 bg-primary/5 p-4 dark:border-primary/30 dark:bg-primary/10">
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">
              Prediction
            </p>
            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
              {result.prediction}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Metric
              label="Confidence"
              value={`${result.confidence.toFixed(2)}%`}
              confidence={result.confidence}
            />
            <Metric
              label="Inference Time"
              value={`${result.inference_time.toFixed(2)} sec`}
              icon={<Clock className="h-4 w-4 text-slate-400" />}
            />
          </div>

          <Metric label="Model" value={result.model_name} />
        </div>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  confidence,
  icon,
}: {
  label: string;
  value: string;
  confidence?: number;
  icon?: ReactNode;
}) {
  const confidenceColor =
    confidence !== undefined
      ? confidence >= CONFIDENCE_THRESHOLD
        ? "text-success"
        : "text-yellow-500"
      : "text-slate-800 dark:text-slate-100";

  return (
    <div className="rounded-lg border border-border bg-slate-50/80 p-3 dark:border-slate-700 dark:bg-slate-800/50">
      <p className="flex items-center gap-1 text-xs font-medium text-slate-500">
        {icon}
        {label}
      </p>
      <p className={`mt-1 text-lg font-semibold ${confidenceColor}`}>
        {value}
      </p>
    </div>
  );
}
