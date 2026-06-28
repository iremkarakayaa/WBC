import { useCallback, useEffect, useState } from "react";
import { fetchHistory } from "@/services/api";
import type { PredictionHistoryItem } from "@/types/prediction";

export function useHistory(refreshKey = 0) {
  const [items, setItems] = useState<PredictionHistoryItem[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const pageSize = 10;

  const load = useCallback(async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHistory(pageSize, p * pageSize);
      setItems(data.items);
      setTotal(data.total);
    } catch (err: any) {
      const msg = err?.response?.data?.detail ?? err?.message ?? "Geçmiş yüklenemedi.";
      setError(msg);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [load, page, refreshKey]);

  return { items, total, loading, error, page, setPage, pageSize };
}
