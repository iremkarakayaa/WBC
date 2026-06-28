import { useState } from "react";
import { BatchUploadCard } from "@/components/dashboard/BatchUploadCard";
import { GradCamPanel } from "@/components/dashboard/GradCamPanel";
import { ImagePreview } from "@/components/dashboard/ImagePreview";
import { ImageUploadCard } from "@/components/dashboard/ImageUploadCard";
import { PredictionHistory } from "@/components/dashboard/PredictionHistory";
import { PredictionResultCard } from "@/components/dashboard/PredictionResultCard";
import { ProbabilityChart } from "@/components/dashboard/ProbabilityChart";
import { StatsCards } from "@/components/dashboard/StatsCards";
import { useHistory } from "@/hooks/useHistory";
import { usePrediction } from "@/hooks/usePrediction";
import { useStats } from "@/hooks/useStats";

export function Dashboard() {
  const [refreshKey, setRefreshKey] = useState(0);
  const bump = () => setRefreshKey((k) => k + 1);

  const [gradcamEnabled, setGradcamEnabled] = useState(false);

  const { stats, loading: statsLoading } = useStats(refreshKey);
  const { items, total, loading: histLoading, error: histError, page, pageSize, setPage } = useHistory(refreshKey);
  const { state, result, previewUrl, uploadProgress, isLoading, runPrediction } =
    usePrediction(bump, gradcamEnabled);

  return (
    <div className="space-y-6">
      <section>
        <StatsCards stats={stats} loading={statsLoading} />
      </section>

      {/* Grad-CAM toggle */}
      <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 dark:border-slate-700 dark:bg-slate-900">
        <label className="relative inline-flex cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            className="peer sr-only"
            checked={gradcamEnabled}
            onChange={(e) => setGradcamEnabled(e.target.checked)}
          />
          <div className="h-6 w-11 rounded-full bg-slate-200 transition peer-checked:bg-primary dark:bg-slate-700" />
          <div className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
          <span className="ml-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            Grad-CAM Aktif
          </span>
        </label>
        <span className="text-xs text-slate-400">
          Açıkken model dikkat haritası üretilir (tahmin biraz yavaşlar)
        </span>
      </div>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ImageUploadCard
          onFileSelect={runPrediction}
          isLoading={isLoading}
          uploadProgress={uploadProgress}
        />
        <PredictionResultCard result={result} state={state} />
      </section>

      <section>
        <ImagePreview result={result} localPreview={previewUrl} loading={isLoading} />
      </section>

      {result?.gradcam_image && (
        <section>
          <GradCamPanel gradcamImage={result.gradcam_image} prediction={result.prediction} />
        </section>
      )}

      <section>
        <ProbabilityChart result={result} />
      </section>

      <section>
        <BatchUploadCard onComplete={bump} />
      </section>

      <section>
        <PredictionHistory
          items={items}
          total={total}
          loading={histLoading}
          error={histError}
          page={page}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </section>
    </div>
  );
}
