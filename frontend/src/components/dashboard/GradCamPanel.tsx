import { Flame } from "lucide-react";

interface GradCamPanelProps {
  gradcamImage: string | null | undefined;
  prediction: string | null;
}

export function GradCamPanel({ gradcamImage, prediction }: GradCamPanelProps) {
  if (!gradcamImage) return null;

  return (
    <div className="card">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <Flame className="h-5 w-5 text-orange-500" />
        Grad-CAM — Model Attention Map
      </h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">
            Activation Heatmap
          </p>
          <div className="overflow-hidden rounded-xl border border-border dark:border-slate-700">
            <img
              src={gradcamImage}
              alt="Grad-CAM heatmap"
              className="w-full object-contain"
            />
          </div>
        </div>

        <div className="flex flex-col justify-center gap-4 rounded-xl border border-orange-200 bg-orange-50/60 p-5 dark:border-orange-900/40 dark:bg-orange-950/20">
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 rounded-full bg-blue-600" />
            <span className="text-sm text-slate-600 dark:text-slate-300">Düşük aktivasyon</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 rounded-full bg-green-500" />
            <span className="text-sm text-slate-600 dark:text-slate-300">Orta aktivasyon</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 rounded-full bg-yellow-400" />
            <span className="text-sm text-slate-600 dark:text-slate-300">Yüksek aktivasyon</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="h-4 w-4 rounded-full bg-red-600" />
            <span className="text-sm text-slate-600 dark:text-slate-300">En yüksek aktivasyon</span>
          </div>
          <div className="mt-2 rounded-lg border border-orange-300 bg-white p-3 dark:border-orange-800 dark:bg-slate-900">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Kırmızı bölgeler modelin{" "}
              <span className="font-semibold text-primary">
                {prediction ?? "tahmin"}
              </span>{" "}
              kararını verirken en çok dikkat ettiği alanları gösterir.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
