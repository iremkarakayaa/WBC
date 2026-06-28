import { CloudUpload, FileImage, X } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Spinner } from "@/components/ui/Spinner";

interface ImageUploadCardProps {
  onFileSelect: (file: File) => void;
  isLoading: boolean;
  uploadProgress: number;
  disabled?: boolean;
}

export function ImageUploadCard({
  onFileSelect,
  isLoading,
  uploadProgress,
  disabled,
}: ImageUploadCardProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [selectedName, setSelectedName] = useState<string | null>(null);

  const handleFile = useCallback(
    (file: File | undefined) => {
      if (!file || disabled || isLoading) return;
      setSelectedName(file.name);
      onFileSelect(file);
    },
    [disabled, isLoading, onFileSelect],
  );

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div className="card h-full">
      <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white">
        <CloudUpload className="h-5 w-5 text-primary" />
        Image Upload
      </h2>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`relative flex min-h-[220px] flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition ${
          dragOver
            ? "border-primary bg-primary/5"
            : "border-border bg-slate-50/50 dark:border-slate-600 dark:bg-slate-800/30"
        } ${disabled || isLoading ? "pointer-events-none opacity-70" : "cursor-pointer hover:border-primary/50"}`}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".jpg,.jpeg,.png,image/jpeg,image/png"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />

        {isLoading ? (
          <div className="flex w-full max-w-xs flex-col items-center gap-4">
            <Spinner label="Analyzing cell image..." />
            <ProgressBar
              value={uploadProgress}
              label={
                uploadProgress < 100
                  ? `Uploading... ${uploadProgress}%`
                  : "Running inference..."
              }
            />
          </div>
        ) : (
          <>
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <FileImage className="h-7 w-7" />
            </div>
            <p className="text-center font-medium text-slate-700 dark:text-slate-200">
              Drag &amp; drop your image here
            </p>
            <p className="mt-1 text-center text-sm text-slate-500">or</p>
            <button
              type="button"
              className="btn-primary mt-4"
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
            >
              Select File
            </button>
            <p className="mt-4 text-xs text-slate-400">
              Supported: JPG, JPEG, PNG (max 10 MB)
            </p>
          </>
        )}
      </div>

      {selectedName && !isLoading && (
        <div className="mt-3 flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-sm dark:bg-slate-800">
          <span className="truncate text-slate-600 dark:text-slate-300">
            {selectedName}
          </span>
          <button
            type="button"
            onClick={() => setSelectedName(null)}
            className="text-slate-400 hover:text-slate-600"
            aria-label="Clear"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
