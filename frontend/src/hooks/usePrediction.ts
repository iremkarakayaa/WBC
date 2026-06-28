import { useCallback, useState } from "react";
import toast from "react-hot-toast";
import { getErrorMessage, predictImage } from "@/services/api";
import type { PredictResponse, PredictionState } from "@/types/prediction";

const ACCEPTED = ["image/jpeg", "image/jpg", "image/png"];

export function usePrediction(onSuccess?: () => void, gradcam = false) {
  const [state, setState] = useState<PredictionState>("idle");
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  const validateFile = (file: File): boolean => {
    const ext = file.name.split(".").pop()?.toLowerCase();
    const okExt = ext && ["jpg", "jpeg", "png"].includes(ext);
    const okMime = ACCEPTED.includes(file.type) || okExt;
    if (!okMime) {
      toast.error("Sadece JPG, JPEG ve PNG desteklenir.");
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Dosya boyutu en fazla 10 MB olabilir.");
      return false;
    }
    return true;
  };

  const setFilePreview = (file: File) => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const runPrediction = useCallback(
    async (file: File) => {
      if (!validateFile(file)) return;

      setFilePreview(file);
      setResult(null);
      setState("uploading");
      setUploadProgress(0);

      const onProgress = (e: Event) => {
        const detail = (e as CustomEvent<number>).detail;
        setUploadProgress(detail);
        if (detail >= 100) setState("predicting");
      };
      window.addEventListener("upload-progress", onProgress);

      try {
        const data = await predictImage(file, gradcam);
        setResult(data);
        setState("success");
        toast.success(`Tahmin: ${data.prediction}`);
        onSuccess?.();
      } catch (err) {
        setState("error");
        toast.error(getErrorMessage(err));
      } finally {
        window.removeEventListener("upload-progress", onProgress);
      }
    },
    [onSuccess, previewUrl],
  );

  const reset = useCallback(() => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setResult(null);
    setState("idle");
    setUploadProgress(0);
  }, [previewUrl]);

  const isLoading = state === "uploading" || state === "predicting";

  return {
    state,
    result,
    previewUrl,
    uploadProgress,
    isLoading,
    runPrediction,
    reset,
  };
}
