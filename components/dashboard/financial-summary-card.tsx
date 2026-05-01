"use client";

import { useEffect, useState } from "react";
import { TrendingUp, TrendingDown, Wallet, PiggyBank, ArrowDownRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { snapshotsApi, type ApiSnapshot } from "@/lib/api";
import { getUserId } from "@/lib/auth";

interface StatItem {
  title: string;
  amount: number;
  change: number | null;
  icon: React.ElementType;
  iconColor: string;
  iconBg: string;
}

function buildStats(snapshot: ApiSnapshot | null): StatItem[] {
  const comp = snapshot?.comparisonLastPeriod ?? {};
  return [
    {
      title: "إجمالي الدخل",
      amount: snapshot?.totalIncome ?? 0,
      change: comp.income_change_pct ?? null,
      icon: ArrowDownRight,
      iconColor: "text-emerald-500",
      iconBg: "bg-emerald-500/10",
    },
    {
      title: "إجمالي الإنفاق",
      amount: snapshot?.totalSpent ?? 0,
      change: comp.total_spent_change_pct ?? null,
      icon: Wallet,
      iconColor: "text-orange-500",
      iconBg: "bg-orange-500/10",
    },
    {
      title: "المدخرات",
      amount: snapshot?.savings ?? 0,
      change: comp.savings_change_pct ?? null,
      icon: PiggyBank,
      iconColor: "text-primary",
      iconBg: "bg-primary/10",
    },
  ];
}

export function FinancialSummaryCard() {
  const [snapshot, setSnapshot] = useState<ApiSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const userId = getUserId();
    if (!userId) {
      setLoading(false);
      setError(true);
      return;
    }
    snapshotsApi
      .getByUser(userId, "monthly")
      .then((data) => setSnapshot(data[0] ?? null))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const stats = buildStats(snapshot);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {stats.map((item, i) => (
        <div
          key={i}
          className="rounded-2xl bg-card border border-border p-5 shadow-sm hover:shadow-md hover:border-primary/20 transition-all duration-200"
        >
          <div className="flex items-start justify-between mb-4">
            <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center", item.iconBg)}>
              <item.icon className={cn("h-5 w-5", item.iconColor)} />
            </div>
            {item.change !== null && (
              <div
                className={cn(
                  "flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
                  item.change >= 0
                    ? "text-emerald-600 bg-emerald-500/10"
                    : "text-red-500 bg-red-500/10"
                )}
              >
                {item.change >= 0 ? (
                  <TrendingUp className="h-3 w-3" />
                ) : (
                  <TrendingDown className="h-3 w-3" />
                )}
                {Math.abs(item.change)}%
              </div>
            )}
          </div>

          <p className="text-xs text-muted-foreground mb-1">{item.title}</p>

          {loading ? (
            <div className="flex items-center gap-2 h-8">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">جاري التحميل...</span>
            </div>
          ) : error && !snapshot ? (
            <p className="text-sm text-muted-foreground">لا توجد بيانات</p>
          ) : (
            <p className="text-2xl font-bold text-foreground tabular-nums">
              {item.amount.toLocaleString("ar-SA")}
              <span className="text-xs font-normal text-muted-foreground mr-1">ر.س</span>
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
