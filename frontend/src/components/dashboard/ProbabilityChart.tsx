import {
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from "chart.js";
import { Bar } from "react-chartjs-2";
import { useMemo } from "react";
import { useTheme } from "@/context/ThemeContext";
import type { PredictResponse } from "@/types/prediction";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const WBC_ORDER = [
  "Neutrophil",
  "Eosinophil",
  "Basophil",
  "Lymphocyte",
  "Monocyte",
];

interface ProbabilityChartProps {
  result: PredictResponse | null;
}

export function ProbabilityChart({ result }: ProbabilityChartProps) {
  const { isDark } = useTheme();

  const chartData = useMemo(() => {
    if (!result) return null;

    const labels = WBC_ORDER.filter((l) => l in result.probabilities);
    const extra = Object.keys(result.probabilities).filter(
      (k) => !WBC_ORDER.includes(k),
    );
    const allLabels = [...labels, ...extra];
    const values = allLabels.map((l) => result.probabilities[l] ?? 0);

    return {
      labels: allLabels,
      datasets: [
        {
          label: "Probability (%)",
          data: values,
          backgroundColor: [
            "rgba(37, 99, 235, 0.85)",
            "rgba(59, 130, 246, 0.75)",
            "rgba(16, 185, 129, 0.75)",
            "rgba(99, 102, 241, 0.75)",
            "rgba(14, 165, 233, 0.75)",
          ],
          borderRadius: 8,
          borderSkipped: false,
        },
      ],
    };
  }, [result]);

  if (!chartData) {
    return (
      <div className="card flex min-h-[320px] items-center justify-center text-sm text-slate-400">
        Tahmin olasılıkları grafikte görünecek
      </div>
    );
  }

  const textColor = isDark ? "#94a3b8" : "#64748b";
  const gridColor = isDark ? "rgba(148,163,184,0.15)" : "rgba(226,232,240,0.8)";

  return (
    <div className="card">
      <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">
        Class Probabilities
      </h2>
      <div className="h-[320px] w-full">
        <Bar
          data={chartData}
          options={{
            responsive: true,
            maintainAspectRatio: false,
            indexAxis: "y",
            plugins: {
              legend: { display: false },
              tooltip: {
                callbacks: {
                  label: (ctx) => `${ctx.parsed.x?.toFixed(2) ?? 0}%`,
                },
              },
            },
            scales: {
              x: {
                max: 100,
                grid: { color: gridColor },
                ticks: {
                  color: textColor,
                  callback: (v) => `${v}%`,
                },
              },
              y: {
                grid: { display: false },
                ticks: { color: textColor, font: { weight: 500 } },
              },
            },
          }}
        />
      </div>
    </div>
  );
}
