"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Target, Sparkles, TrendingUp, TrendingDown, Clock, Loader2, PlusCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { goalsApi, type ApiGoal } from "@/lib/api";
import { getUserId } from "@/lib/auth";

const periodLabels: Record<string, string> = {
  daily: "يومي",
  weekly: "أسبوعي",
  monthly: "شهري",
  yearly: "سنوي",
  custom: "مخصص",
};

const typeLabels: Record<string, { label: string; color: string }> = {
  spend_limit:    { label: "حد إنفاق", color: "bg-orange-500/10 text-orange-600" },
  category_limit: { label: "حد فئة",   color: "bg-amber-500/10 text-amber-600" },
  savings_target: { label: "هدف توفير", color: "bg-emerald-500/10 text-emerald-600" },
  income_target:  { label: "هدف دخل",  color: "bg-blue-500/10 text-blue-600" },
};

const statusLabels: Record<string, { label: string; color: string }> = {
  active:    { label: "نشط",      color: "bg-primary/10 text-primary" },
  paused:    { label: "متوقف",    color: "bg-muted text-muted-foreground" },
  completed: { label: "مكتمل",   color: "bg-emerald-500/10 text-emerald-600" },
  cancelled: { label: "ملغى",    color: "bg-red-500/10 text-red-500" },
};

export function GoalsCard() {
  const [goals, setGoals] = useState<ApiGoal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const userId = getUserId();
    if (!userId) { setLoading(false); setError(true); return; }

    goalsApi
      .getByUser(userId, "active")
      .then((data) => setGoals(data ?? []))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, []);

  const userGoals = goals.filter((g) => g.creationSource === "user").slice(0, 2);
  const aiGoals   = goals.filter((g) => g.creationSource === "ai").slice(0, 2);

  return (
    <div className="rounded-2xl bg-card border border-border p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
            <Target className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">أهدافي المالية</h2>
            <p className="text-sm text-muted-foreground">تتبع تقدمك نحو أهدافك</p>
          </div>
        </div>
        <Link href="/dashboard/goals" className="text-sm font-medium text-primary hover:underline">
          عرض الكل
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : error || goals.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-32 gap-3 text-muted-foreground">
          <Target className="h-10 w-10 opacity-20" />
          <p className="text-sm">لا توجد أهداف بعد</p>
          <Link
            href="/dashboard/goals"
            className="flex items-center gap-1 text-xs text-primary hover:underline"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            أضف هدفاً مالياً
          </Link>
        </div>
      ) : (
        <>
          {/* User Goals */}
          {userGoals.length > 0 && (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2">
                <Target className="h-4 w-4" />
                أهدافي الشخصية
              </h3>
              <div className="flex flex-col gap-4">
                {userGoals.map((goal) => (
                  <GoalItem key={goal.goalId} goal={goal} />
                ))}
              </div>
            </div>
          )}

          {/* AI Goals */}
          {aiGoals.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-muted-foreground mb-4 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-primary" />
                أهداف مقترحة من الذكاء الاصطناعي
              </h3>
              <div className="flex flex-col gap-4">
                {aiGoals.map((goal) => (
                  <GoalItem key={goal.goalId} goal={goal} />
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function GoalItem({ goal }: { goal: ApiGoal }) {
  const target = goal.targetAmount ?? 1;
  const progress = Math.min((goal.progressAmount / target) * 100, 100);
  const isOverBudget =
    (goal.type === "spend_limit" || goal.type === "category_limit") &&
    goal.progressAmount > target;
  const isAiSuggested = goal.creationSource === "ai";

  const typeConfig   = typeLabels[goal.type]   ?? { label: goal.type,   color: "bg-muted text-muted-foreground" };
  const statusConfig = statusLabels[goal.status] ?? { label: goal.status, color: "bg-muted text-muted-foreground" };

  const StatusIcon = goal.status === "completed" ? TrendingUp : goal.status === "cancelled" ? TrendingDown : Clock;

  return (
    <div
      className={cn(
        "rounded-xl border p-4 transition-all duration-200 hover:shadow-md",
        isAiSuggested ? "border-primary/30 bg-primary/5" : "border-border bg-background"
      )}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          {isAiSuggested && <Sparkles className="h-4 w-4 text-primary" />}
          <h4 className="font-semibold text-foreground">
            {goal.description?.split(".")[0] || "هدف مالي"}
          </h4>
        </div>
        <span className={cn("text-xs font-medium px-2 py-1 rounded-full flex items-center gap-1", statusConfig.color)}>
          <StatusIcon className="h-3 w-3" />
          {statusConfig.label}
        </span>
      </div>

      <div className="flex items-center gap-2 mb-3">
        <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", typeConfig.color)}>
          {typeConfig.label}
        </span>
        <span className="text-xs text-muted-foreground">•</span>
        <span className="text-xs text-muted-foreground">{periodLabels[goal.period] ?? goal.period}</span>
      </div>

      <div className="mb-2">
        <div className="flex items-center justify-between text-sm mb-1">
          <span className="text-muted-foreground">التقدم</span>
          <span className={cn("font-semibold", isOverBudget ? "text-destructive" : "text-foreground")}>
            {goal.progressAmount.toLocaleString("ar-SA")} / {target.toLocaleString("ar-SA")} ر.س
          </span>
        </div>
        <Progress
          value={Math.min(progress, 100)}
          className={cn("h-2", isOverBudget && "[&>div]:bg-destructive")}
        />
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          {goal.isAchieved ? (
            <><TrendingUp className="h-3 w-3 text-emerald-500" /><span className="text-emerald-500">تم الإنجاز!</span></>
          ) : progress >= 80 ? (
            <><TrendingUp className="h-3 w-3 text-emerald-500" /><span>قاربت على الهدف</span></>
          ) : isOverBudget ? (
            <><TrendingDown className="h-3 w-3 text-destructive" /><span className="text-destructive">تجاوزت الحد</span></>
          ) : (
            <><Clock className="h-3 w-3" /><span>في التقدم</span></>
          )}
        </span>
        {goal.endDate && (
          <span>ينتهي: {new Date(goal.endDate).toLocaleDateString("ar-SA")}</span>
        )}
      </div>
    </div>
  );
}
