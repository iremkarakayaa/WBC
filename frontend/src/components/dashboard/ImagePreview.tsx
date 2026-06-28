import { ImageIcon } from "lucide-react";
import type { PredictResponse } from "@/types/prediction";
import { Skeleton } from "@/components/ui/Skeleton";

interface ImagePreviewProps {
  result: PredictResponse | null;
  localPreview: string | null;
  loading?: boolean;
}

export function ImagePreview({
  result,
  localPreview,
  loading,
}: ImagePreviewProps) {
  const originalSrc = result?.original_image ?? localPreview;
  const processedSrc = result?.processed_image;

  if (!originalSrc && !loading) {
    return (
      <div className="card flex min-h-[280px] items-center justify-center text-slate-400">
        <div className="text-center">
          <ImageIcon className="mx-auto mb-2 h-12 w-12 opacity-30" />
          <p className="text-sm">Görsel önizleme burada görünecek</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        Image Preview
      </h2>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <PreviewPanel
          title="Original Image"
          src={originalSrc}
          loading={loading && !originalSrc}
        />
        <PreviewPanel
          title="Processed Image (CLAHE)"
          src={processedSrc}
          loading={loading}
          placeholder="Ön işleme sonrası görüntü"
        />
      </div>
    </div>
  );
}

function PreviewPanel({
  title,
  src,
  loading,
  placeholder,
}: {
  title: string;
  src?: string | null;
  loading?: boolean;
  placeholder?: string;
}) {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">
        {title}
      </p>
      <div className="flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-border bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
        {loading && !src ? (
          <Skeleton className="h-full w-full rounded-xl" />
        ) : src ? (
          <img
            src={src}
            alt={title}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <p className="px-4 text-center text-sm text-slate-400">
            {placeholder ?? "—"}
          </p>
        )}
      </div>
    </div>
  );
}
