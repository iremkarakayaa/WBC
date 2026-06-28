import { CheckCircle, CloudUpload, Loader2, XCircle } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import toast from "react-hot-toast";
import { predictBatch } from "@/services/api";
import type { BatchPredictItem } from "@/types/prediction";

const CLASS_COLORS: Record<string, string> = {
  Neutrophil: "text-blue-600 bg-blue-50 dark:bg-blue-900/30",
  Eosinophil: "text-purple-600 bg-purple-50 dark:bg-purple-900/30",
  Basophil: "text-red-600 bg-red-50 dark:bg-red-900/30",
  Lymphocyte: "text-green-600 bg-green-50 dark:bg-green-900/30",
  Monocyte: "text-orange-600 bg-orange-50 dark:bg-orange-900/30",
};

interface BatchUploadCardProps {
  onComplete?: () => void;
}

export function BatchUploadCard({ onComplete }: BatchUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<BatchPredictItem[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const run = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      if (files.length > 20) {
        toast.error("En fazla 20 dosya seçilebilir.");
        return;
      }
      setLoading(true);
      setResults([]);
      try {
        const res = await predictBatch(files);
        setResults(res.results);
        const ok = res.results.filter((r) => !r.error).length;
        toast.success(`${ok}/${res.total} tahmin tamamlandı.`);
        onComplete?.();
      } catch {
        toast.error("Toplu tahmin başarısız.");
      } finally {
        setLoading(false);
      }
    },
    [onComplete],
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    run(Array.from(e.dataTransfer.files));
  };

  return (
    <div className="card">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <CloudUpload className="h-5 w-5 text-primary" />
        Batch Prediction
        <span className="ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
          max 20
        </span>
      </h2>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        onClick={() => !loading && inputRef.current?.click()}
        className={`flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition ${
          dragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 dark:border-slate-600"
        } ${loading ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png"
          multiple
          className="hidden"
          onChange={(e) => run(Array.from(e.target.files ?? []))}
        />
        {loading ? (
          <div className="flex items-center gap-3 text-primary">
            <Loader2 className="h-6 w-6 animate-spin" />
            <span className="text-sm font-medium">Tahmin yapılıyor...</span>
          </div>
        ) : (
          <>
            <CloudUpload className="mb-2 h-8 w-8 text-slate-400" />
            <p className="text-sm text-slate-500">
              Birden fazla görüntü seç veya sürükle bırak
            </p>
            <p className="mt-1 text-xs text-slate-400">JPG, JPEG, PNG</p>
          </>
        )}
      </div>

      {results.length > 0 && (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border text-left dark:border-slate-700">
                {["Dosya", "Tahmin", "Güven", "Süre", "Durum"].map((h) => (
                  <th key={h} className="pb-2 pr-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border dark:divide-slate-700">
              {results.map((r, i) => (
                <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="max-w-[140px] truncate py-2 pr-3 text-slate-600 dark:text-slate-300">
                    {r.filename}
                  </td>
                  <td className="py-2 pr-3">
                    {r.prediction ? (
                      <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${CLASS_COLORS[r.prediction] ?? "bg-slate-100 text-slate-600"}`}>
                        {r.prediction}
                      </span>
                    ) : "—"}
                  </td>
                  <td className="py-2 pr-3 font-semibold text-success">
                    {r.confidence != null ? `${r.confidence.toFixed(2)}%` : "—"}
                  </td>
                  <td className="py-2 pr-3 text-slate-500">
                    {r.inference_time != null ? `${r.inference_time.toFixed(3)}s` : "—"}
                  </td>
                  <td className="py-2">
                    {r.error ? (
                      <span className="flex items-center gap-1 text-red-500">
                        <XCircle className="h-4 w-4" />
                        <span className="text-xs">{r.error}</span>
                      </span>
                    ) : (
                      <CheckCircle className="h-4 w-4 text-success" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
