import { useCallback, useEffect, useState } from "react";
import { fetchStats } from "@/services/api";
import type { StatsResponse } from "@/types/prediction";

const defaultStats: StatsResponse = {
  total_predictions: 0,
  average_confidence: 0,
  most_predicted_cell_type: "—",
  system_status: "Checking...",
};

export function useStats(refreshKey = 0) {
  const [stats, setStats] = useState<StatsResponse>(defaultStats);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchStats();
      setStats(data);
    } catch {
      setStats((s) => ({ ...s, system_status: "Offline" }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh, refreshKey]);

  return { stats, loading, refresh };
}
