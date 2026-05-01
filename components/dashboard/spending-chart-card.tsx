"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BarChart3, ArrowLeft, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { snapshotsApi, type ApiSnapshot } from "@/lib/api";
import { getUserId } from "@/lib/auth";

const COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ef4444", "#06b6d4"];

const CATEGORY_NAMES: Record<string, string> = {
  food: "طعام",
  transport: "مواصلات",
  shopping: "تسوق",
  entertainment: "ترفيه",
  bills: "فواتير",
  coffee: "مقاهي",
  health: "صحة",
};

function buildPieData(breakdown: ApiSnapshot["categoryBreakdown"]) {
  if (!breakdown) return [];
  return Object.entries(breakdown)
    .map(([key, val], i) => ({
      name: CATEGORY_NAMES[key] ?? key,
      value: (val as any).amount ?? 0,
      color: COLORS[i % COLORS.length],
    }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value);
}

function buildVelocityData(velocity: ApiSnapshot["spendingVelocity"]) {
  if (!velocity) return [];
  return [
    { label: "الأسبوع ١", value: velocity.week1 ?? 0 },
    { label: "الأسبوع ٢", value: velocity.week2 ?? 0 },
    { label: "الأسبوع ٣", value: velocity.week3 ?? 0 },
    { label: "الأسبوع ٤", value: velocity.week4 ?? 0 },
  ];
}

export function SpendingChartCard() {
  const [snapshot, setSnapshot] = useState<ApiSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [noData, setNoData] = useState(false);

  useEffect(() => {
    const userId = getUserId();
    if (!userId) { setLoading(false); setNoData(true); return; }

    snapshotsApi
      .getByUser(userId, "monthly")
      .then((data) => {
        if (data && data.length > 0) {
          setSnapshot(data[0]);
        } else {
          setNoData(true);
        }
      })
      .catch(() => setNoData(true))
      .finally(() => setLoading(false));
  }, []);

  const pieData = buildPieData(snapshot?.categoryBreakdown ?? null);
  const velocityData = buildVelocityData(snapshot?.spendingVelocity ?? null);
  const maxVelocity = Math.max(...velocityData.map((d) => d.value), 1);

  const totalSpent = snapshot?.totalSpent ?? 0;
  const totalIncome = snapshot?.totalIncome ?? 0;
  const savingRate = totalIncome > 0 ? Math.round(((totalIncome - totalSpent) / totalIncome) * 100) : 0;

  return (
    <div className="rounded-2xl bg-card border border-border p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-base font-bold text-foreground">تحليل الإنفاق الشهري</h2>
            <p className="text-xs text-muted-foreground">
              {noData ? "لا توجد بيانات بعد" : `نسبة التوفير: ${savingRate}%`}
            </p>
          </div>
        </div>
        <Link
          href="/dashboard/analytics"
          className="flex items-center gap-1 text-xs text-primary hover:underline"
        >
          تفاصيل
          <ArrowLeft className="h-3 w-3" />
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        </div>
      ) : noData ? (
        <div className="flex flex-col items-center justify-center h-40 gap-2 text-muted-foreground">
          <BarChart3 className="h-10 w-10 opacity-20" />
          <p className="text-sm">أضف معاملاتك لرؤية التحليلات</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Velocity bars */}
          {velocityData.length > 0 && (
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-3">الإنفاق الأسبوعي</p>
              <div className="space-y-2.5">
                {velocityData.map((item, i) => {
                  const pct = (item.value / maxVelocity) * 100;
                  return (
                    <div key={i} className="flex items-center gap-3">
                      <span className="text-xs text-muted-foreground w-16 shrink-0 text-left">{item.label}</span>
                      <div className="flex-1 h-7 bg-secondary/50 rounded-lg overflow-hidden relative group">
                        <div
                          className="h-full rounded-lg transition-all duration-500"
                          style={{
                            width: `${pct}%`,
                            background: `linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary)/0.7))`,
                          }}
                        />
                        <span className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-foreground">
                          {item.value > 0 ? `${item.value.toLocaleString()} ر.س` : "—"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pie chart */}
          <div>
            <p className="text-xs font-semibold text-muted-foreground mb-3">التوزيع حسب الفئة</p>
            {pieData.length > 0 ? (
              <div className="flex items-center gap-4">
                <div className="w-[110px] h-[110px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={28}
                        outerRadius={48}
                        paddingAngle={2}
                        dataKey="value"
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                          fontSize: "12px",
                        }}
                        formatter={(v: number) => [`${v.toLocaleString()} ر.س`, ""]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-col gap-1.5 flex-1 min-w-0">
                  {pieData.slice(0, 5).map((cat, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="text-xs text-muted-foreground flex-1 truncate">{cat.name}</span>
                      <span className="text-xs font-semibold tabular-nums">
                        {cat.value.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center h-28 text-sm text-muted-foreground">
                لا توجد بيانات بعد
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
