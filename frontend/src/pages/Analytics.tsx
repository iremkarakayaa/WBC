import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import { fetchAnalytics } from "@/services/api";
import type { AnalyticsData } from "@/types/prediction";
import { useTheme } from "@/context/ThemeContext";
import { Skeleton } from "@/components/ui/Skeleton";

ChartJS.register(
  CategoryScale, LinearScale, BarElement, LineElement,
  PointElement, ArcElement, Tooltip, Legend,
);

const CLASS_COLORS = [
  "rgba(37,99,235,0.85)",
  "rgba(16,185,129,0.85)",
  "rgba(249,115,22,0.85)",
  "rgba(139,92,246,0.85)",
  "rgba(239,68,68,0.85)",
];

export function Analytics() {
  const { isDark } = useTheme();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const textColor = isDark ? "#94a3b8" : "#64748b";
  const gridColor = isDark ? "rgba(148,163,184,0.15)" : "rgba(226,232,240,0.8)";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <TrendingUp className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Analytics</h1>
          <p className="text-sm text-slate-500">Tahmin istatistikleri ve trendler</p>
        </div>
        {data && (
          <div className="ml-auto rounded-xl border border-border bg-card px-4 py-2 dark:border-slate-700 dark:bg-slate-900">
            <p className="text-xs text-slate-500">Bu Hafta Ort. Güven</p>
            <p className="text-xl font-bold text-success">
              {data.weekly_avg_confidence.toFixed(2)}%
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Günlük tahmin */}
        <div className="card">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Son 7 Gün — Tahmin Sayısı</h2>
          {loading ? <Skeleton className="h-56 w-full" /> : data && (
            <div className="h-56">
              <Bar
                data={{
                  labels: data.daily_counts.map((d) => d.date.slice(5)),
                  datasets: [{
                    label: "Tahmin",
                    data: data.daily_counts.map((d) => d.count),
                    backgroundColor: "rgba(37,99,235,0.8)",
                    borderRadius: 6,
                    borderSkipped: false,
                  }],
                }}
                options={{
                  responsive: true, maintainAspectRatio: false,
                  plugins: { legend: { display: false } },
                  scales: {
                    x: { grid: { display: false }, ticks: { color: textColor } },
                    y: { grid: { color: gridColor }, ticks: { color: textColor, stepSize: 1 } },
                  },
                }}
              />
            </div>
          )}
        </div>

        {/* Sınıf dağılımı */}
        <div className="card">
          <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Sınıf Dağılımı</h2>
          {loading ? <Skeleton className="h-56 w-full" /> : data && Object.keys(data.class_distribution).length > 0 ? (
            <div className="flex items-center gap-6">
              <div className="h-48 w-48 shrink-0">
                <Doughnut
                  data={{
                    labels: Object.keys(data.class_distribution),
                    datasets: [{
                      data: Object.values(data.class_distribution),
                      backgroundColor: CLASS_COLORS,
                      borderWidth: 2,
                      borderColor: isDark ? "#1e293b" : "#fff",
                    }],
                  }}
                  options={{
                    responsive: true, maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                  }}
                />
              </div>
              <div className="flex flex-col gap-2">
                {Object.entries(data.class_distribution).map(([cls, cnt], i) => (
                  <div key={cls} className="flex items-center gap-2 text-sm">
                    <div className="h-3 w-3 rounded-full" style={{ background: CLASS_COLORS[i % CLASS_COLORS.length] }} />
                    <span className="text-slate-600 dark:text-slate-300">{cls}</span>
                    <span className="ml-auto font-semibold text-slate-900 dark:text-white">{cnt}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex h-56 items-center justify-center text-sm text-slate-400">Henüz veri yok</div>
          )}
        </div>
      </div>

      {/* Güven trendi */}
      <div className="card">
        <h2 className="mb-4 font-semibold text-slate-900 dark:text-white">Güven Skoru Trendi (Son 20 Tahmin)</h2>
        {loading ? <Skeleton className="h-64 w-full" /> : data && data.confidence_trend.length > 0 ? (
          <div className="h-64">
            <Line
              data={{
                labels: data.confidence_trend.map((d) => `#${d.id}`),
                datasets: [{
                  label: "Confidence (%)",
                  data: data.confidence_trend.map((d) => d.confidence),
                  borderColor: "rgba(37,99,235,0.9)",
                  backgroundColor: "rgba(37,99,235,0.08)",
                  fill: true,
                  tension: 0.4,
                  pointBackgroundColor: data.confidence_trend.map((d) =>
                    d.confidence >= 80 ? "#10b981" : d.confidence >= 60 ? "#f59e0b" : "#ef4444"
                  ),
                  pointRadius: 5,
                }],
              }}
              options={{
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { grid: { display: false }, ticks: { color: textColor } },
                  y: {
                    min: 0, max: 100,
                    grid: { color: gridColor },
                    ticks: { color: textColor, callback: (v) => `${v}%` },
                  },
                },
              }}
            />
          </div>
        ) : (
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">Henüz veri yok</div>
        )}
      </div>
    </div>
  );
}
