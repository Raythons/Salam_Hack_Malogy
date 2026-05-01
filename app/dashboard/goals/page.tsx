"use client"

import { useState, useEffect } from "react"
import { Target, Sparkles, Plus, Filter, TrendingUp, Calendar, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { GOAL_TYPE_CONFIG, GOAL_STATUS_CONFIG } from "@/lib/types"
import type { GoalStatus, GoalCreationSource } from "@/lib/types"
import { goalsApi, type ApiGoal } from "@/lib/api"
import { getUserId } from "@/lib/auth"

// Map status to icon
const statusIcons: Record<GoalStatus, React.ElementType> = {
  active: Target,
  paused: Target,
  completed: TrendingUp,
  cancelled: Target,
}

export default function GoalsPage() {
  const [filter, setFilter] = useState<"all" | "user" | "ai">("all")
  const [statusFilter, setStatusFilter] = useState<"all" | GoalStatus>("all")

  const [allGoals, setAllGoals] = useState<ApiGoal[]>([])
  const [loading, setLoading] = useState(true)

  // Add Goal Form State
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [description, setDescription] = useState("")
  const [type, setType] = useState("save")
  const [targetAmount, setTargetAmount] = useState("")
  const [period, setPeriod] = useState("monthly")
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")

  const handleCreateGoal = async () => {
    const userId = getUserId()
    if (!userId || !targetAmount) return

    setIsSubmitting(true)
    try {
      const newGoal = await goalsApi.create({
        userId,
        type,
        targetAmount: Number(targetAmount),
        period,
        startDate: period === "custom" && startDate ? new Date(startDate).toISOString() : undefined,
        endDate: period === "custom" && endDate ? new Date(endDate).toISOString() : undefined,
        description: description || undefined,
        creationSource: "user"
      })
      setAllGoals([newGoal, ...allGoals])
      setIsDialogOpen(false)
      // Reset form
      setDescription("")
      setType("save")
      setTargetAmount("")
      setPeriod("monthly")
      setStartDate("")
      setEndDate("")
    } catch (err) {
      console.error("Failed to create goal", err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const fetchGoals = () => {
    const userId = getUserId()
    if (!userId) {
      setLoading(false)
      return
    }

    goalsApi.getByUser(userId)
      .then(data => {
        setAllGoals(data || [])
      })
      .catch(err => console.error("Failed to load goals", err))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchGoals()
  }, [])

  const filteredGoals = allGoals.filter((goal) => {
    const matchesType = filter === "all" || 
      (filter === "ai" ? goal.creationSource === 'ai' : goal.creationSource === 'user')
    const matchesStatus = statusFilter === "all" || goal.status === statusFilter
    return matchesType && matchesStatus
  })

  const userGoals = allGoals.filter((g) => g.creationSource === 'user')
  const aiGoals = allGoals.filter((g) => g.creationSource === 'ai')
  const activeGoals = allGoals.filter((g) => g.status === 'active')
  const completedGoals = allGoals.filter((g) => g.status === 'completed')

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-1">أهدافي المالية</h1>
          <p className="text-muted-foreground">
            تتبع وإدارة أهدافك الشخصية والمقترحة من الذكاء الاصطناعي
          </p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 cursor-pointer">
              <Plus className="h-4 w-4" />
              هدف جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] bg-white dark:bg-card">
            <DialogHeader>
              <DialogTitle>إنشاء هدف جديد</DialogTitle>
              <DialogDescription>
                حدد هدفك المالي وابدأ بتتبع تقدمك
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-4 py-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="description">وصف الهدف</Label>
                <Input 
                  id="description" 
                  placeholder="مثال: توفير للسفر" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="type">نوع الهدف</Label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر نوع الهدف" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="save">{GOAL_TYPE_CONFIG.save.labelAr}</SelectItem>
                    <SelectItem value="spend_limit">{GOAL_TYPE_CONFIG.spend_limit.labelAr}</SelectItem>
                    <SelectItem value="debt_reduction">{GOAL_TYPE_CONFIG.debt_reduction.labelAr}</SelectItem>
                    <SelectItem value="category_limit">{GOAL_TYPE_CONFIG.category_limit.labelAr}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="targetAmount">المبلغ المستهدف</Label>
                <Input 
                  id="targetAmount" 
                  type="number" 
                  placeholder="5000" 
                  value={targetAmount}
                  onChange={(e) => setTargetAmount(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="period">الفترة</Label>
                <Select value={period} onValueChange={setPeriod}>
                  <SelectTrigger>
                    <SelectValue placeholder="اختر الفترة" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">يومي</SelectItem>
                    <SelectItem value="weekly">أسبوعي</SelectItem>
                    <SelectItem value="monthly">شهري</SelectItem>
                    <SelectItem value="yearly">سنوي</SelectItem>
                    <SelectItem value="custom">مخصص</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {period === "custom" && (
                <div className="flex gap-4">
                  <div className="flex flex-col gap-2 flex-1">
                    <Label htmlFor="startDate">تاريخ البدء</Label>
                    <Input
                      id="startDate"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2 flex-1">
                    <Label htmlFor="endDate">تاريخ الانتهاء</Label>
                    <Input
                      id="endDate"
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
              )}
              <Button 
                className="w-full mt-2" 
                onClick={handleCreateGoal}
                disabled={isSubmitting || !targetAmount}
              >
                {isSubmitting ? "جاري الإنشاء..." : "إنشاء الهدف"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-card border border-border p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Target className="h-5 w-5 text-primary" />
            </div>
            <span className="text-sm text-muted-foreground">إجمالي الأهداف</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{allGoals.length}</p>
        </div>
        <div className="rounded-2xl bg-card border border-border p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-chart-2/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-chart-2" />
            </div>
            <span className="text-sm text-muted-foreground">مكتملة</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{completedGoals.length}</p>
        </div>
        <div className="rounded-2xl bg-card border border-border p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-chart-1/10 flex items-center justify-center">
              <Target className="h-5 w-5 text-chart-1" />
            </div>
            <span className="text-sm text-muted-foreground">نشطة</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{activeGoals.length}</p>
        </div>
        <div className="rounded-2xl bg-card border border-border p-5 shadow-sm">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-accent" />
            </div>
            <span className="text-sm text-muted-foreground">مقترحة بالذكاء الاصطناعي</span>
          </div>
          <p className="text-2xl font-bold text-foreground">{aiGoals.length}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm text-muted-foreground">تصفية:</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFilter("all")}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
              filter === "all"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            الكل
          </button>
          <button
            onClick={() => setFilter("user")}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2",
              filter === "user"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            <Target className="h-4 w-4" />
            أهدافي
          </button>
          <button
            onClick={() => setFilter("ai")}
            className={cn(
              "px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2",
              filter === "ai"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            )}
          >
            <Sparkles className="h-4 w-4" />
            مقترحة
          </button>
        </div>
        <div className="h-6 w-px bg-border" />
        <div className="flex gap-2">
          {(["all", "active", "completed", "paused", "cancelled"] as const).map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-colors",
                statusFilter === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-muted-foreground hover:text-foreground"
              )}
            >
              {status === "all" 
                ? "كل الحالات" 
                : GOAL_STATUS_CONFIG[status as GoalStatus].labelAr}
            </button>
          ))}
        </div>
      </div>

      {/* Goals Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredGoals.map((goal) => (
            <GoalCard key={goal.goalId} goal={goal} onUpdate={fetchGoals} />
          ))}
        </div>
      )}

      {!loading && filteredGoals.length === 0 && (
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">لا توجد أهداف</h3>
          <p className="text-muted-foreground">لم يتم العثور على أهداف تطابق معايير البحث</p>
        </div>
      )}
    </div>
  )
}

function GoalCard({ goal, onUpdate }: { goal: ApiGoal, onUpdate: () => void }) {
  const [isProgressDialogOpen, setIsProgressDialogOpen] = useState(false)
  const [progressToAdd, setProgressToAdd] = useState("")
  const [isSubmittingProgress, setIsSubmittingProgress] = useState(false)

  const handleAddProgress = async () => {
    if (!progressToAdd) return
    setIsSubmittingProgress(true)
    try {
      await goalsApi.update(goal.goalId, {
        progressAmount: goal.progressAmount + Number(progressToAdd)
      })
      setIsProgressDialogOpen(false)
      setProgressToAdd("")
      onUpdate()
    } catch (err) {
      console.error("Failed to add progress", err)
    } finally {
      setIsSubmittingProgress(false)
    }
  }

  const targetAmount = goal.targetAmount || 1;
  const progress = goal.type === "spend_limit" || goal.type === "category_limit"
    ? Math.min((goal.progressAmount / targetAmount) * 100, 100)
    : (goal.progressAmount / targetAmount) * 100
  
  const StatusIcon = statusIcons[goal.status as GoalStatus] || Target
  const statusConfig = GOAL_STATUS_CONFIG[goal.status as GoalStatus]
  const typeConfig = GOAL_TYPE_CONFIG[goal.type as keyof typeof GOAL_TYPE_CONFIG]
  const isOverBudget = (goal.type === "spend_limit" || goal.type === "category_limit") && goal.progressAmount > targetAmount
  const isAiSuggested = goal.creationSource === 'ai'

  // Get period label
  const periodLabels: Record<string, string> = {
    daily: 'يومي',
    weekly: 'أسبوعي',
    monthly: 'شهري',
    yearly: 'سنوي',
    custom: 'مخصص',
  }

  return (
    <div className={cn(
      "rounded-2xl border p-6 transition-all duration-200 hover:shadow-lg",
      isAiSuggested ? "border-primary/30 bg-primary/5" : "border-border bg-card"
    )}>
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {isAiSuggested ? (
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <Target className="h-6 w-6 text-primary" />
            </div>
          )}
          <div>
            <h3 className="font-bold text-foreground">
              {goal.description?.split('.')[0] || 'هدف مالي'}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              <span className={cn("text-xs font-medium px-2 py-0.5 rounded-full", typeConfig?.color)}>
                {typeConfig?.labelAr || 'هدف'}
              </span>
              <span className={cn(
                "text-xs font-medium px-2 py-0.5 rounded-full flex items-center gap-1",
                statusConfig?.color
              )}>
                <StatusIcon className="h-3 w-3" />
                {statusConfig?.labelAr || 'غير معروف'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {goal.description && (
        <p className="text-sm text-muted-foreground mb-4">{goal.description}</p>
      )}

      <div className="mb-4">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="text-muted-foreground">التقدم</span>
          <span className={cn(
            "font-bold",
            isOverBudget ? "text-destructive" : "text-foreground"
          )}>
            {goal.progressAmount.toLocaleString("ar-SA")} / {goal.targetAmount?.toLocaleString("ar-SA") || 0} ر.س
          </span>
        </div>
        <Progress 
          value={Math.min(progress, 100)} 
          className={cn(
            "h-3",
            isOverBudget && "[&>div]:bg-destructive"
          )}
        />
        <div className="flex items-center justify-between mt-1">
          <p className="text-xs text-muted-foreground text-left">
            {Math.round(progress)}%
          </p>
          {!goal.isAchieved && (
            <Dialog open={isProgressDialogOpen} onOpenChange={setIsProgressDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="h-6 px-2 text-xs text-primary cursor-pointer">
                  <Plus className="h-3 w-3 ml-1" />
                  إضافة تقدم
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[325px] bg-white dark:bg-card">
                <DialogHeader>
                  <DialogTitle>إضافة تقدم جديد</DialogTitle>
                </DialogHeader>
                <div className="flex flex-col gap-4 py-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="progressAmount">المبلغ (ر.س)</Label>
                    <Input 
                      id="progressAmount" 
                      type="number" 
                      placeholder="مثال: 500" 
                      value={progressToAdd}
                      onChange={(e) => setProgressToAdd(e.target.value)}
                    />
                  </div>
                  <Button 
                    className="w-full mt-2" 
                    onClick={handleAddProgress}
                    disabled={isSubmittingProgress || !progressToAdd}
                  >
                    {isSubmittingProgress ? "جاري الحفظ..." : "إضافة التقدم"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t border-border">
        <div className="flex items-center gap-1">
          <Calendar className="h-3 w-3" />
          <span>{periodLabels[goal.period] || goal.period}</span>
        </div>
        <div className="flex items-center gap-1">
          {goal.isAchieved ? (
            <>
              <TrendingUp className="h-3 w-3 text-chart-2" />
              <span className="text-chart-2">تم الإنجاز!</span>
            </>
          ) : goal.endDate ? (
            <span>ينتهي: {new Date(goal.endDate).toLocaleDateString("ar-SA")}</span>
          ) : null}
        </div>
      </div>
    </div>
  )
}

