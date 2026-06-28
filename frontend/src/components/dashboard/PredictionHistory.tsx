import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  History,
} from "lucide-react";
import { getExportUrl, getSinglePdfUrl } from "@/services/api";
import type { PredictionHistoryItem } from "@/types/prediction";
import { Skeleton } from "@/components/ui/Skeleton";

const CLASS_COLORS: Record<string, string> = {
  Neutrophil: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Eosinophil: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
  Basophil: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
  Lymphocyte: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  Monocyte: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
};

interface PredictionHistoryProps {
  items: PredictionHistoryItem[];
  total: number;
  loading: boolean;
  error?: string | null;
  page: number;
  pageSize: number;
  onPageChange: (p: number) => void;
}

export function PredictionHistory({
  items,
  total,
  loading,
  error,
  page,
  pageSize,
  onPageChange,
}: PredictionHistoryProps) {
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="card">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
          <History className="h-5 w-5 text-primary" />
          Prediction History
          {total > 0 && (
            <span className="ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {total}
            </span>
          )}
        </h2>

        <div className="flex items-center gap-2">
          <a
            href={getExportUrl("csv")}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Download className="h-4 w-4 text-success" />
            CSV
          </a>
          <a
            href={getExportUrl("pdf")}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <FileText className="h-4 w-4 text-red-500" />
            PDF
          </a>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800/50 dark:bg-red-900/20 dark:text-red-400">
          Hata: {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="flex min-h-[160px] flex-col items-center justify-center text-center text-slate-400">
          <History className="mb-2 h-10 w-10 opacity-30" />
          <p className="text-sm">Henüz tahmin yapılmadı</p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left dark:border-slate-700">
                  {["#", "Prediction", "Confidence", "Inf. Time", "File", "Date", "PDF"].map(
                    (h) => (
                      <th
                        key={h}
                        className="pb-3 pr-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        {h}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-border dark:divide-slate-700">
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  >
                    <td className="py-3 pr-4 text-slate-400">{item.id}</td>
                    <td className="py-3 pr-4">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          CLASS_COLORS[item.prediction] ??
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.prediction}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-semibold text-success">
                      {item.confidence.toFixed(2)}%
                    </td>
                    <td className="py-3 pr-4 text-slate-500">
                      {item.inference_time.toFixed(3)}s
                    </td>
                    <td className="max-w-[140px] truncate py-3 pr-4 text-slate-500">
                      {item.filename ?? "—"}
                    </td>
                    <td className="py-3 pr-4 text-slate-500">
                      {new Date(item.created_at).toLocaleString("tr-TR", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </td>
                    <td className="py-3">
                      <a
                        href={getSinglePdfUrl(item.id)}
                        download
                        title="PDF indir"
                        className="inline-flex items-center gap-1 rounded-md p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950/30"
                      >
                        <FileText className="h-4 w-4" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs text-slate-500">
                {page * pageSize + 1}–{Math.min((page + 1) * pageSize, total)} / {total} kayıt
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onPageChange(page - 1)}
                  disabled={page === 0}
                  className="rounded-lg border border-border p-1.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:hover:bg-slate-800"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm text-slate-600 dark:text-slate-400">
                  {page + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  onClick={() => onPageChange(page + 1)}
                  disabled={page >= totalPages - 1}
                  className="rounded-lg border border-border p-1.5 text-slate-500 transition hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:hover:bg-slate-800"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
