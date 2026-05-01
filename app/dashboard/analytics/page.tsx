"use client"

import { useState, useEffect } from "react"
import { 
  BarChart3, 
  Calendar,
  TrendingUp,
  TrendingDown,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  ShoppingBag,
  Car,
  Utensils,
  Gamepad2,
  Coffee,
  Receipt,
  CalendarDays,
  Loader2
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
} from "recharts"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar as CalendarComponent } from "@/components/ui/calendar"
import { format } from "date-fns"
import { ar } from "date-fns/locale"
import { snapshotsApi, type ApiSnapshot } from "@/lib/api"
import { getUserId } from "@/lib/auth"

// Category icons mapping
const categoryIcons: Record<string, React.ElementType> = {
  food: Utensils,
  transport: Car,
  shopping: ShoppingBag,
  entertainment: Gamepad2,
  bills: Receipt,
  coffee: Coffee,
}

// Generate monthly data from snapshots (simulated historical data for the chart)
function generateMonthlyData(snapshot: ApiSnapshot) {
  const months = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو"]
  const baseIncome = snapshot.totalIncome || 0
  const baseExpenses = snapshot.totalSpent || 0
  
  return months.map((month) => ({
    month,
    income: Math.round(baseIncome * (0.9 + Math.random() * 0.2)),
    expenses: Math.round(baseExpenses * (0.8 + Math.random() * 0.4)),
  }))
}

// Transform category breakdown to chart data
function getCategoryChartData(breakdown: Record<string, { amount?: number; percentage_of_total_spent?: number }> | null) {
  if (!breakdown) return []
  
  const colors = ["#16a34a", "#22c55e", "#4ade80", "#86efac", "#bbf7d0", "#dcfce7"]
  
  return Object.entries(breakdown).map(([key, data], index) => {
    const nameMap: Record<string, string> = {
      food: "طعام",
      transport: "مواصلات",
      shopping: "تسوق",
      entertainment: "ترفيه",
      bills: "فواتير",
      coffee: "مقاهي",
    }
    
    return {
      name: nameMap[key] || key,
      value: data.amount || 0,
      color: colors[index % colors.length],
      icon: categoryIcons[key] || ShoppingBag,
    }
  })
}

// Generate daily trend data from spending velocity or simulate it
function generateTrendData(snapshot: ApiSnapshot) {
  const days = [1, 5, 10, 15, 20, 25, 30]
  const baseExpenses = snapshot.totalSpent || 1000
  const dailyAvg = baseExpenses / 30
  
  return days.map(day => ({
    day: day.toString(),
    amount: Math.round(dailyAvg * (0.5 + Math.random())),
  }))
}

export default function AnalyticsPage() {
  const [startDate, setStartDate] = useState<Date | undefined>(new Date(2024, 0, 1))
  const [endDate, setEndDate] = useState<Date | undefined>(new Date(2024, 5, 30))

  const [snapshot, setSnapshot] = useState<ApiSnapshot | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userId = getUserId()
    if (!userId) {
      setLoading(false)
      return
    }

    snapshotsApi.getByUser(userId)
      .then(data => {
        if (data && data.length > 0) {
          setSnapshot(data[0]) // Get the most recent snapshot
        }
      })
      .catch(err => console.error("Failed to load snapshot", err))
      .finally(() => setLoading(false))
  }, [])

  const formatDate = (date: Date | undefined) => {
    if (!date) return "اختر تاريخ"
    return format(date, "d MMMM yyyy", { locale: ar })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!snapshot) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-4">
        <BarChart3 className="h-12 w-12 text-muted-foreground" />
        <h3 className="text-xl font-semibold">لا توجد بيانات متاحة</h3>
        <p className="text-muted-foreground">لم يتم العثور على تحليلات مالية لهذا الحساب.</p>
      </div>
    )
  }

  const monthlyData = generateMonthlyData(snapshot)
  const categoryData = getCategoryChartData(snapshot.categoryBreakdown)
  const trendData = generateTrendData(snapshot)
  
  const totalExpenses = categoryData.reduce((acc, cat) => acc + cat.value, 0) || snapshot.totalSpent || 1

  // Calculate totals for the period (multiply by 6 months for simulation)
  const periodIncome = snapshot.totalIncome * 6
  const periodExpenses = snapshot.totalSpent * 6
  const periodSavings = periodIncome - periodExpenses
  const avgMonthlyExpense = Math.round(periodExpenses / 6)

  const comparison = snapshot.comparisonLastPeriod || {
    income_change_pct: 0,
    total_spent_change_pct: 0,
    savings_change_pct: 0
  }

  return (
    <div className="flex flex-col gap-6">
      {/* Header with Date Range */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">التحليلات المالية</h1>
          <p className="text-muted-foreground">تتبع وتحليل إنفاقك ودخلك</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-card rounded-xl p-4 border border-border">
          <div className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5 text-primary shrink-0" />
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
              {/* Start Date Picker */}
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground mb-1">من تاريخ</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-background hover:bg-secondary/50 transition-colors cursor-pointer text-sm min-w-[160px]">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{formatDate(startDate)}</span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={startDate}
                      onSelect={setStartDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <span className="text-muted-foreground hidden sm:block">-</span>
              
              {/* End Date Picker */}
              <div className="flex flex-col">
                <span className="text-xs text-muted-foreground mb-1">إلى تاريخ</span>
                <Popover>
                  <PopoverTrigger asChild>
                    <button className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-background hover:bg-secondary/50 transition-colors cursor-pointer text-sm min-w-[160px]">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="text-foreground">{formatDate(endDate)}</span>
                    </button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={endDate}
                      onSelect={setEndDate}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
          <Button size="sm" className="bg-primary hover:bg-primary/90 cursor-pointer">
            تطبيق الفلتر
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-card border border-border p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <span className="flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-1 rounded-full">
              <ArrowUpRight className="h-3 w-3" />
              {comparison.income_change_pct || 0}%
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-foreground">{(periodIncome / 1000).toFixed(0)},000</p>
          <p className="text-xs md:text-sm text-muted-foreground">إجمالي الدخل (ر.س)</p>
        </div>

        <div className="rounded-2xl bg-card border border-border p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <TrendingDown className="h-5 w-5 text-destructive" />
            </div>
            <span className="flex items-center gap-1 text-xs text-destructive bg-destructive/10 px-2 py-1 rounded-full">
              <ArrowDownRight className="h-3 w-3" />
              {comparison.total_spent_change_pct || 0}%
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-foreground">{(periodExpenses / 1000).toFixed(0)},000</p>
          <p className="text-xs md:text-sm text-muted-foreground">إجمالي المصروفات (ر.س)</p>
        </div>

        <div className="rounded-2xl bg-card border border-border p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center">
              <Wallet className="h-5 w-5 text-accent-foreground" />
            </div>
            <span className="flex items-center gap-1 text-xs text-primary bg-primary/10 px-2 py-1 rounded-full">
              <ArrowUpRight className="h-3 w-3" />
              {Math.abs(comparison.savings_change_pct || 0)}%
            </span>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-foreground">{(periodSavings / 1000).toFixed(0)},000</p>
          <p className="text-xs md:text-sm text-muted-foreground">صافي التوفير (ر.س)</p>
        </div>

        <div className="rounded-2xl bg-card border border-border p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-chart-3/10 flex items-center justify-center">
              <BarChart3 className="h-5 w-5 text-chart-3" />
            </div>
          </div>
          <p className="text-2xl md:text-3xl font-bold text-foreground">{avgMonthlyExpense.toLocaleString()}</p>
          <p className="text-xs md:text-sm text-muted-foreground">متوسط الإنفاق الشهري (ر.س)</p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Income vs Expenses Chart */}
        <div className="xl:col-span-2 rounded-2xl bg-card border border-border p-4 md:p-6">
          <h2 className="text-lg font-bold text-foreground mb-4">الدخل مقابل المصروفات</h2>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="month" 
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis 
                  tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(value) => `${value / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    direction: "rtl",
                  }}
                  formatter={(value: number, name: string) => [
                    `${value.toLocaleString()} ر.س`,
                    name === "income" ? "الدخل" : "المصروفات"
                  ]}
                />
                <Bar dataKey="income" fill="#16a34a" radius={[4, 4, 0, 0]} maxBarSize={30} name="income" />
                <Bar dataKey="expenses" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={30} name="expenses" />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="flex items-center justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-primary" />
              <span className="text-sm text-muted-foreground">الدخل</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-destructive" />
              <span className="text-sm text-muted-foreground">المصروفات</span>
            </div>
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
          <h2 className="text-lg font-bold text-foreground mb-4">توزيع المصروفات</h2>
          <div className="h-[180px] mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "8px",
                    direction: "rtl",
                  }}
                  formatter={(value: number) => [`${value.toLocaleString()} ر.س`, ""]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-col gap-3">
            {categoryData.map((category, index) => {
              const percentage = ((category.value / totalExpenses) * 100).toFixed(0)
              const Icon = category.icon
              return (
                <div key={index} className="flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${category.color}20` }}
                  >
                    <Icon className="h-4 w-4" style={{ color: category.color }} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-foreground">{category.name}</span>
                      <span className="text-sm text-muted-foreground">{percentage}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500"
                        style={{ 
                          width: `${percentage}%`,
                          backgroundColor: category.color 
                        }}
                      />
                    </div>
                  </div>
                  <span className="text-sm font-semibold text-foreground tabular-nums w-20 text-left">
                    {category.value.toLocaleString()} ر.س
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Spending Trend */}
      <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
        <h2 className="text-lg font-bold text-foreground mb-4">اتجاه الإنفاق اليومي</h2>
        <div className="h-[250px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 10 }}>
              <defs>
                <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="day" 
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "8px",
                  direction: "rtl",
                }}
                formatter={(value: number) => [`${value} ر.س`, "الإنفاق"]}
                labelFormatter={(label) => `يوم ${label}`}
              />
              <Area 
                type="monotone" 
                dataKey="amount" 
                stroke="#16a34a" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorAmount)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
