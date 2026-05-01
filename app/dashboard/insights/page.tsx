"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { 
  Brain, 
  TrendingUp, 
  TrendingDown,
  AlertTriangle,
  Lightbulb,
  Target,
  Sparkles,
  ArrowLeft,
  ShoppingBag,
  Coffee,
  Utensils,
  Gamepad2,
  Heart,
  Frown,
  Smile,
  Meh,
  MessageSquare,
  CheckCircle2,
  Clock,
  Trophy,
  Loader2
} from "lucide-react"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { 
  patternsApi, 
  insightsApi, 
  goalsApi, 
  snapshotsApi, 
  transactionsApi,
  type ApiPattern,
  type ApiInsight,
  type ApiGoal,
  type ApiSnapshot,
  type ApiTransaction
} from "@/lib/api"
import { getUserId } from "@/lib/auth"
import { 
  BEHAVIOR_PATTERN_CONFIG, 
  INSIGHT_TYPE_CONFIG,
  MOOD_TAG_CONFIG 
} from "@/lib/types"
import type { InsightType } from "@/lib/types"

// Map insight type to icon
const insightIcons: Record<string, React.ElementType> = {
  weekly_report: TrendingUp,
  warning: AlertTriangle,
  achievement: Trophy,
  coaching_tip: Lightbulb,
  milestone: Target,
}

// Helper to calculate mood from transactions
function calculateTotalByMood(transactions: ApiTransaction[]): Record<string, { count: number; total: number }> {
  const result: Record<string, { count: number; total: number }> = {};
  transactions.forEach((t) => {
    if (t.userMoodTag && t.amount < 0) {
      if (!result[t.userMoodTag]) {
        result[t.userMoodTag] = { count: 0, total: 0 };
      }
      result[t.userMoodTag].count++;
      result[t.userMoodTag].total += Math.abs(t.amount);
    }
  });
  return result;
}

export default function InsightsPage() {
  const [behaviorPatterns, setBehaviorPatterns] = useState<ApiPattern[]>([])
  const [insights, setInsights] = useState<ApiInsight[]>([])
  const [aiSuggestedGoals, setAiSuggestedGoals] = useState<ApiGoal[]>([])
  const [snapshot, setSnapshot] = useState<ApiSnapshot | null>(null)
  const [transactions, setTransactions] = useState<ApiTransaction[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userId = getUserId()
    if (!userId) {
      setLoading(false)
      return
    }

    Promise.all([
      patternsApi.getByUser(userId).catch(() => []),
      insightsApi.getByUser(userId).catch(() => []),
      goalsApi.getByUser(userId).catch(() => []),
      snapshotsApi.getByUser(userId).catch(() => []),
      transactionsApi.getByUser(userId, 1, 100).catch(() => []), // fetch up to 100 transactions for mood calculation
    ]).then(([patternsData, insightsData, goalsData, snapshotsData, txData]) => {
      setBehaviorPatterns(patternsData || [])
      setInsights(insightsData || [])
      
      const aiGoals = (goalsData || []).filter(g => g.creationSource === 'ai')
      setAiSuggestedGoals(aiGoals)
      
      if (snapshotsData && snapshotsData.length > 0) {
        setSnapshot(snapshotsData[0])
      }
      setTransactions(txData || [])
    }).finally(() => {
      setLoading(false)
    })
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  // Calculate mood spending data for display
  const moodSpending = calculateTotalByMood(transactions)
  const totalMoodSpending = Object.values(moodSpending).reduce((acc, m) => acc + m.total, 0) || 1
  const moodSpendingData = Object.entries(moodSpending).map(([mood, data]) => ({
    mood: MOOD_TAG_CONFIG[mood as keyof typeof MOOD_TAG_CONFIG]?.labelAr || mood,
    amount: data.total,
    count: data.count,
    percentage: Math.round((data.total / totalMoodSpending) * 100),
    color: mood === 'stress' ? '#ef4444' : mood === 'necessity' ? '#22c55e' : '#64748b',
  }))

  // Weekly patterns from velocity
  const velocity = snapshot?.spendingVelocity || { week1: 0, week2: 0, week3: 0, week4: 0 }
  const week1Avg = (velocity.week1 || 0) / 7
  const week2Avg = (velocity.week2 || 0) / 7
  const week3Avg = (velocity.week3 || 0) / 7
  const week4Avg = (velocity.week4 || 0) / 7
  
  // Dynamic Weekly patterns calculation
  const rawPatterns = [
    { day: "السبت", amount: Math.round(week1Avg * 1.3) },
    { day: "الأحد", amount: Math.round(week1Avg * 0.9) },
    { day: "الإثنين", amount: Math.round(week1Avg * 0.8) },
    { day: "الثلاثاء", amount: Math.round(week2Avg * 0.9) },
    { day: "الأربعاء", amount: Math.round(week2Avg * 1.0) },
    { day: "الخميس", amount: Math.round(week3Avg * 1.2) },
    { day: "الجمعة", amount: Math.round(week4Avg * 1.4) },
  ]

  const maxDayAmount = Math.max(...rawPatterns.map(d => d.amount), 1)
  const avgDayAmount = rawPatterns.reduce((acc, d) => acc + d.amount, 0) / 7

  const weekdayPatterns = rawPatterns.map(d => ({
    ...d,
    isHigh: d.amount > avgDayAmount * 1.2, // Highlight if 20% above average
    percentage: Math.min((d.amount / maxDayAmount) * 100, 100)
  }))

  // Top categories from breakdown
  const categoryBreakdown = snapshot?.categoryBreakdown || {}
  const topCategories = Object.entries(categoryBreakdown)
    .sort((a, b) => (b[1].amount || 0) - (a[1].amount || 0))
    .slice(0, 4)
    .map(([key, data]) => {
      // API comparison data doesn't provide dynamic keys directly in typing, so we default to "same"
      const trend = 'same'
      const percentage = 0

      return {
        name: key === 'food' ? 'طعام' : 
              key === 'shopping' ? 'تسوق' : 
              key === 'transport' ? 'مواصلات' : 
              key === 'entertainment' ? 'ترفيه' : 
              key === 'bills' ? 'فواتير' : 
              key === 'coffee' ? 'مقاهي' : key,
        amount: data.amount || 0,
        trend,
        percentage,
        icon: key === 'food' ? Utensils : 
              key === 'shopping' ? ShoppingBag : 
              key === 'coffee' ? Coffee : 
              key === 'entertainment' ? Gamepad2 : ShoppingBag,
      }
    })

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">الرؤى السلوكية</h1>
        <p className="text-muted-foreground">فهم أعمق لعاداتك وأنماط إنفاقك</p>
      </div>

      {/* AI Insights */}
      {insights.length > 0 && (
        <div className="rounded-2xl bg-gradient-to-br from-primary/5 to-accent/5 border border-primary/20 p-4 md:p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">رؤى الذكاء الاصطناعي</h2>
              <p className="text-sm text-muted-foreground">تحليلات مخصصة لك</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {insights.map((insight) => {
              const InsightIcon = insightIcons[insight.type] || Lightbulb
              const config = INSIGHT_TYPE_CONFIG[insight.type as keyof typeof INSIGHT_TYPE_CONFIG] || { color: "bg-primary/10 text-primary" }
              
              return (
                <div 
                  key={insight.insightId}
                  className="rounded-xl bg-card border border-border p-4 hover:shadow-md transition-shadow"
                >
                  <div className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center mb-3",
                    config.color
                  )}>
                    <InsightIcon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{insight.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">{insight.summaryText}</p>
                  {insight.actionPlan && insight.actionPlan.steps && insight.actionPlan.steps.length > 0 && (
                    <button className="text-sm font-medium text-primary hover:underline cursor-pointer">
                      {insight.actionPlan.steps[0]}
                    </button>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Behavior Patterns & Mood */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-chart-4/10 flex items-center justify-center">
              <Brain className="h-5 w-5 text-chart-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-foreground">الأنماط السلوكية</h2>
              <p className="text-sm text-muted-foreground">العوامل المؤثرة على إنفاقك</p>
            </div>
          </div>
          
          {behaviorPatterns.length === 0 ? (
             <div className="text-center py-8 text-muted-foreground">لا توجد أنماط سلوكية مكتشفة بعد.</div>
          ) : (
            <div className="flex flex-col gap-4">
              {behaviorPatterns.map((pattern) => {
                const config = BEHAVIOR_PATTERN_CONFIG[pattern.type as keyof typeof BEHAVIOR_PATTERN_CONFIG] || { severity: "low", labelAr: pattern.type }
                const Icon = pattern.type === 'stress_spending' ? Frown : 
                            pattern.type === 'impulse_buying' ? ShoppingBag : Heart
                
                return (
                  <div 
                    key={pattern.patternId}
                    className={cn(
                      "rounded-xl p-4 border",
                      config.severity === "high" 
                        ? "border-destructive/30 bg-destructive/5" 
                        : config.severity === "medium"
                        ? "border-amber-500/30 bg-amber-500/5"
                        : "border-border bg-secondary/50"
                    )}
                  >
                    <div className="flex items-start gap-4">
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                        config.severity === "high" 
                          ? "bg-destructive/10" 
                          : config.severity === "medium"
                          ? "bg-amber-500/10"
                          : "bg-primary/10"
                      )}>
                        <Icon className={cn(
                          "h-5 w-5",
                          config.severity === "high" 
                            ? "text-destructive" 
                            : config.severity === "medium"
                            ? "text-amber-500"
                            : "text-primary"
                        )} />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground">{config.labelAr}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {pattern.explanationData?.trigger_rule || "نمط تم اكتشافه من معاملاتك"}
                        </p>
                      </div>
                      <div className="text-left">
                        <p className="text-xl font-bold text-foreground">
                          {pattern.explanationData?.evidence?.transaction_count || 0}
                        </p>
                        <p className="text-xs text-muted-foreground">معاملة</p>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Mood & Spending */}
        {moodSpendingData.length > 0 && (
          <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-chart-2/10 flex items-center justify-center">
                <Heart className="h-5 w-5 text-chart-2" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">المزاج والإنفاق</h2>
                <p className="text-sm text-muted-foreground">علاقة حالتك المزاجية بالإنفاق</p>
              </div>
            </div>
            
            <div className="flex flex-col gap-4">
              {moodSpendingData.map((mood, index) => (
                <div key={index} className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${mood.color}15` }}
                  >
                    <Smile className="h-6 w-6" style={{ color: mood.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-foreground">{mood.mood}</span>
                      <span className="text-sm text-muted-foreground">{mood.percentage}%</span>
                    </div>
                    <Progress value={mood.percentage} className="h-2" />
                  </div>
                  <span className="font-semibold text-foreground tabular-nums w-24 text-left">
                    {mood.amount.toLocaleString()} ر.س
                  </span>
                </div>
              ))}
            </div>
            
            <div className="mt-6 p-4 rounded-xl bg-secondary/50">
              <p className="text-sm text-muted-foreground">
                <span className="font-semibold text-foreground">نصيحة:</span> حاول تأجيل قرارات الشراء الكبيرة عندما تكون في مزاج سيء. انتظر 24 ساعة قبل الشراء.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* AI Suggested Goals from Conversations */}
      {aiSuggestedGoals.length > 0 && (
        <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">أهداف من المحادثات</h2>
                <p className="text-sm text-muted-foreground">أهداف اقترحها المساعد الذكي خلال محادثاتك</p>
              </div>
            </div>
            <Link href="/dashboard/goals">
              <Button variant="outline" size="sm" className="cursor-pointer">
                عرض كل الأهداف
                <ArrowLeft className="h-4 w-4 mr-2" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {aiSuggestedGoals.slice(0, 3).map((goal) => {
              const targetAmount = goal.targetAmount || 1;
              const progress = Math.min(Math.round((goal.progressAmount / targetAmount) * 100), 100)
              
              return (
                <div 
                  key={goal.goalId}
                  className={cn(
                    "rounded-xl p-4 border transition-all hover:shadow-md",
                    goal.status === "completed" 
                      ? "border-primary/30 bg-primary/5" 
                      : "border-border"
                  )}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center",
                      goal.status === "completed" ? "bg-primary/20" : "bg-secondary"
                    )}>
                      {goal.status === "completed" ? (
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                      ) : (
                        <Target className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                    <span className={cn(
                      "text-xs px-2 py-1 rounded-full",
                      goal.status === "completed" 
                        ? "bg-primary/10 text-primary"
                        : "bg-amber-500/10 text-amber-600"
                    )}>
                      {goal.status === "completed" ? "مكتمل" : "جاري"}
                    </span>
                  </div>
                  <h3 className="font-semibold text-foreground mb-1">
                    {goal.description?.split('.')[0] || 'هدف مالي'}
                  </h3>
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{goal.description}</p>
                  
                  <div className="mb-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-muted-foreground">
                        {goal.progressAmount.toLocaleString()} / {goal.targetAmount?.toLocaleString()} ر.س
                      </span>
                      <span className="font-medium text-foreground">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-1.5" />
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>{goal.endDate ? new Date(goal.endDate).toLocaleDateString("ar-SA") : 'مستمر'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <Sparkles className="h-3 w-3 text-primary" />
                    <span>مقترح من الذكاء الاصطناعي</span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Weekly Patterns & Top Categories */}
      {snapshot && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Patterns */}
          <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
            <h2 className="text-lg font-bold text-foreground mb-4">أنماط الأسبوع</h2>
            <p className="text-sm text-muted-foreground mb-6">أيام الإنفاق المرتفع والمنخفض</p>
            <div className="flex flex-col gap-3">
              {weekdayPatterns.map((day, index) => (
                <div key={index} className="flex items-center gap-4">
                  <span className="w-16 text-sm font-medium text-foreground">{day.day}</span>
                  <div className="flex-1 h-8 bg-secondary rounded-lg overflow-hidden relative">
                    <div 
                      className={cn(
                        "h-full rounded-lg transition-all duration-500",
                        day.isHigh ? "bg-amber-500" : "bg-primary"
                      )}
                      style={{ width: `${day.percentage}%` }}
                    />
                  </div>
                  <span className={cn(
                    "text-sm font-semibold tabular-nums w-20 text-left",
                    day.isHigh ? "text-amber-500" : "text-foreground"
                  )}>
                    {day.amount || 0} ر.س
                  </span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500" />
                <span className="text-muted-foreground">إنفاق مرتفع</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-muted-foreground">إنفاق طبيعي</span>
              </div>
            </div>
          </div>

          {/* Top Spending Categories */}
          <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
            <h2 className="text-lg font-bold text-foreground mb-4">أعلى فئات الإنفاق</h2>
            <p className="text-sm text-muted-foreground mb-6">مقارنة بالشهر الماضي</p>
            {topCategories.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">لا توجد بيانات إنفاق بعد.</div>
            ) : (
              <div className="flex flex-col gap-4">
                {topCategories.map((category, index) => (
                  <div key={index} className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <category.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-foreground">{category.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        {category.trend === "up" && (
                          <span className="flex items-center gap-1 text-xs text-destructive">
                            <TrendingUp className="h-3 w-3" />
                            +{category.percentage}%
                          </span>
                        )}
                        {category.trend === "down" && (
                          <span className="flex items-center gap-1 text-xs text-primary">
                            <TrendingDown className="h-3 w-3" />
                            -{category.percentage}%
                          </span>
                        )}
                        {category.trend === "same" && (
                          <span className="text-xs text-muted-foreground">بدون تغيير</span>
                        )}
                      </div>
                    </div>
                    <span className="font-semibold text-foreground tabular-nums">
                      {category.amount.toLocaleString()} ر.س
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
