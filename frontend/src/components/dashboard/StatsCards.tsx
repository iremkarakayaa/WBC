import { BarChart3, Cpu, Target, TrendingUp } from "lucide-react";
import type { StatsResponse } from "@/types/prediction";
import { Skeleton } from "@/components/ui/Skeleton";

interface StatsCardsProps {
  stats: StatsResponse;
  loading?: boolean;
}

const cards = [
  {
    key: "total",
    label: "Total Predictions",
    icon: BarChart3,
    color: "text-primary bg-primary/10",
    getValue: (s: StatsResponse) => s.total_predictions.toString(),
  },
  {
    key: "avg",
    label: "Average Confidence",
    icon: TrendingUp,
    color: "text-success bg-success/10",
    getValue: (s: StatsResponse) =>
      s.total_predictions > 0 ? `${s.average_confidence.toFixed(2)}%` : "—",
  },
  {
    key: "most",
    label: "Most Predicted Cell Type",
    icon: Target,
    color: "text-secondary bg-secondary/10",
    getValue: (s: StatsResponse) => s.most_predicted_cell_type,
  },
  {
    key: "status",
    label: "System Status",
    icon: Cpu,
    color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40",
    getValue: (s: StatsResponse) => s.system_status,
  },
] as const;

export function StatsCards({ stats, loading }: StatsCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map(({ key, label, icon: Icon, color, getValue }) => (
        <div key={key} className="card flex items-start gap-4">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
          >
            <Icon className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {label}
            </p>
            {loading ? (
              <Skeleton className="mt-2 h-7 w-24" />
            ) : (
              <p className="mt-1 truncate text-xl font-bold text-slate-900 dark:text-white">
                {getValue(stats)}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
