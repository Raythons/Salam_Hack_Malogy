"use client";

import { useEffect, useState } from "react";
import { Brain, Clock, Zap, AlertTriangle, TrendingUp, Loader2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Progress } from "@/components/ui/progress";
import { patternsApi, insightsApi, type ApiPattern, type ApiInsight } from "@/lib/api";
import { getUserId } from "@/lib/auth";

const patternIconMap: Record<string, React.ElementType> = {
  late_night_spending: Clock,
  impulse_buying:      Zap,
  stress_spending:     AlertTriangle,
  emotional_spending:  AlertTriangle,
  positive_savings:    TrendingUp,
};

const patternColorMap: Record<string, string> = {
  late_night_spending: "text-amber-500",
  impulse_buying:      "text-orange-500",
  stress_spending:     "text-destructive",
  emotional_spending:  "text-destructive",
  positive_savings:    "text-emerald-500",
};

function patternTitle(type: string): string {
  const map: Record<string, string> = {
    late_night_spending: "الإنفاق في وقت متأخر",
    impulse_buying:      "الشراء الاندفاعي",
    stress_spending:     "الإنفاق تحت الضغط",
    emotional_spending:  "الإنفاق العاطفي",
    positive_savings:    "عادة توفير جيدة",
  };
  return map[type] ?? type;
}

export function BehaviorInsightsCard() {
  const [patterns, setPatterns]   = useState<ApiPattern[]>([]);
  const [insights, setInsights]   = useState<ApiInsight[]>([]);
  const [loading, setLoading]     = useState(true);
  const [noData, setNoData]       = useState(false);

  useEffect(() => {
    const userId = getUserId();
    if (!userId) { setLoading(false); setNoData(true); return; }

    Promise.allSettled([
      patternsApi.getByUser(userId),
      insightsApi.getByUser(userId),
    ]).then(([pRes, iRes]) => {
      const p = pRes.status === "fulfilled" ? pRes.value : [];
      const i = iRes.status === "fulfilled" ? iRes.value : [];
      setPatterns(p ?? []);
      setInsights(i ?? []);
      if ((p ?? []).length === 0 && (i ?? []).length === 0) setNoData(true);
    }).finally(() => setLoading(false));
  }, []);

  // Build mood tag counts from pattern evidence
  const moodCounts: Record<string, number> = {};
  patterns.forEach((p) => {
    (p.explanationData?.moods ?? []).forEach((m) => {
      moodCounts[m] = (moodCounts[m] ?? 0) + 1;
    });
  });

  const moodConfig: Record<string, { label: string; color: string }> = {
    stress:     { label: "توتر",   color: "bg-destructive/10 text-destructive" },
    impulse:    { label: "اندفاع", color: "bg-orange-500/10 text-orange-600" },
    necessity:  { label: "ضرورة",  color: "bg-emerald-500/10 text-emerald-600" },
    reward:     { label: "مكافأة", color: "bg-amber-500/10 text-amber-600" },
    habit:      { label: "عادة",   color: "bg-primary/10 text-primary" },
  };

  return (
    <div className="rounded-2xl bg-card border border-border p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-accent/20 flex items-center justify-center">
            <Brain className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">الرؤى السلوكية</h2>
            <p className="text-sm text-muted-foreground">تحليل أنماط إنفاقك</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : noData ? (
        <div className="flex flex-col items-center justify-center h-32 gap-2 text-muted-foreground">
          <Brain className="h-10 w-10 opacity-20" />
          <p className="text-sm text-center">
            أضف معاملاتك لنبدأ تحليل سلوكك المالي
          </p>
        </div>
      ) : (
        <>
          {/* Mood Summary — only show if any moods exist */}
          {Object.keys(moodCounts).length > 0 && (
            <div className="mb-6 p-4 rounded-xl bg-secondary/50">
              <p className="text-sm font-medium text-foreground mb-3">مشاعرك أثناء الإنفاق هذا الشهر:</p>
              <div className="flex flex-wrap gap-2">
                {Object.entries(moodCounts).map(([mood, count]) => {
                  const cfg = moodConfig[mood];
                  if (!cfg) return null;
                  return (
                    <span
                      key={mood}
                      className={cn("text-xs font-medium px-3 py-1.5 rounded-full flex items-center gap-1", cfg.color)}
                    >
                      {cfg.label}
                      <span className="bg-foreground/10 px-1.5 rounded-full text-[10px]">{count}</span>
                    </span>
                  );
                })}
              </div>
            </div>
          )}

          {/* AI Insights */}
          {insights.length > 0 && (
            <div className="mb-6 flex flex-col gap-3">
              <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                رؤى الذكاء الاصطناعي
              </p>
              {insights.slice(0, 2).map((ins) => (
                <div
                  key={ins.insightId}
                  className="rounded-xl border border-primary/20 bg-primary/5 p-4"
                >
                  <h4 className="font-semibold text-foreground mb-1">{ins.title}</h4>
                  <p className="text-sm text-muted-foreground">{ins.summaryText}</p>
                  {ins.actionPlan?.steps?.[0] && (
                    <p className="mt-2 text-xs text-primary font-medium">
                      ✦ {ins.actionPlan.steps[0]}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Behavior Patterns */}
          {patterns.length > 0 && (
            <div className="flex flex-col gap-4">
              {patterns.slice(0, 4).map((pattern) => {
                const Icon  = patternIconMap[pattern.type] ?? Brain;
                const color = patternColorMap[pattern.type] ?? "text-muted-foreground";
                return (
                  <div
                    key={pattern.patternId}
                    className="rounded-xl border border-border p-4 hover:shadow-md transition-shadow bg-background"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-secondary">
                        <Icon className={cn("h-5 w-5", color)} />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-semibold text-foreground">{patternTitle(pattern.type)}</h4>
                          <span className="text-xs text-muted-foreground">
                            ثقة: {Math.round(pattern.confidenceScore * 100)}%
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {pattern.explanationData?.trigger_rule ?? "نمط سلوكي مكتشف"}
                        </p>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">الشدة:</span>
                          <Progress value={pattern.intensityScore * 100} className="h-1.5 flex-1" />
                          <span className="text-xs font-medium text-foreground">
                            {Math.round(pattern.intensityScore * 100)}%
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
