// ===========================================
// Database Schema Types for Behavioral Finance AI
// ===========================================

// ===========================================
// 1. USERS
// ===========================================
export interface User {
  user_id: string
  first_name: string
  last_name: string
  email: string
  preferred_currency: string
  timezone: string
  created_at: string
  updated_at: string
}

// ===========================================
// 2. INCOME_PROFILES
// ===========================================
export interface IncomeProfile {
  income_profile_id: string
  user_id: string
  default_amount: number
  frequency: 'daily' | 'weekly' | 'bi-weekly' | 'monthly' | 'yearly'
  payday_day: number | null
  source_name: string
  is_active: boolean
  created_at: string
  updated_at: string
}

// ===========================================
// 3. CATEGORIES
// ===========================================
export type CategoryType = 'expense' | 'income'

export interface Category {
  category_id: string
  name: string
  type: CategoryType
  parent_id: string | null
  icon_name: string | null
  color: string | null
  created_at: string
}

// ===========================================
// 4. TRANSACTIONS
// ===========================================
export type PaymentMethod = 'cash' | 'card' | 'apple_pay' | 'bank_transfer' | 'other'
export type SourceType = 'manual' | 'imported' | 'recurring' | 'bank_sync'
export type MoodTag = 
  | 'stress' 
  | 'reward' 
  | 'impulse' 
  | 'boredom' 
  | 'social' 
  | 'necessity' 
  | 'habit' 
  | 'fatigue' 
  | 'celebration' 
  | 'anxiety' 
  | 'unknown'

export interface Transaction {
  transaction_id: string
  user_id: string
  category_id: string | null
  amount: number
  currency: string
  merchant: string | null
  description: string | null
  transaction_time: string
  payment_method: PaymentMethod | null
  user_mood_tag: MoodTag | null
  source_type: SourceType
  location: string | null
  notes: string | null
  created_at: string
  updated_at: string
  // Joined fields (optional - when joining with categories)
  category?: Category
}

// ===========================================
// 5. GOALS
// ===========================================
export type GoalType = 'save' | 'spend_limit' | 'debt_reduction' | 'category_limit'
export type GoalStatus = 'active' | 'paused' | 'completed' | 'cancelled'
export type GoalPeriod = 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom'
export type GoalCreationSource = 'user' | 'ai' | 'system'

export interface Goal {
  goal_id: string
  user_id: string
  type: GoalType
  target_amount: number
  period: GoalPeriod
  start_date: string
  end_date: string | null
  status: GoalStatus
  is_achieved: boolean
  achieved_at: string | null
  progress_amount: number
  creation_source: GoalCreationSource
  description: string | null
  created_at: string
  updated_at: string
}

// ===========================================
// 6. FINANCIAL_SNAPSHOTS
// ===========================================
export type SnapshotPeriodType = 'weekly' | 'monthly' | 'yearly'

export interface CategoryBreakdown {
  [category: string]: {
    amount: number
    percentage_of_total_spent: number
    transaction_count: number
    avg_transaction?: number
  }
}

export interface HourlySpending {
  [hour: string]: number
}

export interface ComparisonLastPeriod {
  total_spent_change_pct: number
  income_change_pct: number
  savings_change_pct: number
  [category_key: string]: number // e.g. "food_change_pct": 18
}

export interface SpendingVelocity {
  week1: number
  week2: number
  week3: number
  week4: number
}

export interface GoalProgressSnapshot {
  goal_id: string
  target_amount: number
  current_progress: number
  progress_pct: number
  on_track: boolean
}

export interface FinancialSnapshot {
  snapshot_id: string
  user_id: string
  period_type: SnapshotPeriodType
  period_start: string
  period_end: string
  total_spent: number
  total_income: number
  savings: number
  category_breakdown: CategoryBreakdown
  hourly_spending: HourlySpending
  comparison_last_period: ComparisonLastPeriod
  spending_velocity: SpendingVelocity
  goal_progress: GoalProgressSnapshot[]
  created_at: string
}

// ===========================================
// 7. BEHAVIOR_PATTERNS
// ===========================================
export type BehaviorPatternType = 
  | 'late_night_spending'
  | 'stress_spending'
  | 'impulse_buying'
  | 'small_leakage'
  | 'payday_spike'
  | 'weekend_overspend'
  | 'goal_blocking_pattern'

export type BehaviorPatternStatus = 'active' | 'improving' | 'resolved'

export interface PatternExplanationData {
  trigger_rule: string
  evidence: {
    transaction_count: number
    total_amount: number
    avg_amount: number
  }
  timing?: {
    peak_hours: number[]
  }
  moods?: MoodTag[]
  impact?: {
    monthly_cost_estimate: number
    goal_delay_days?: number
  }
}

export interface BehaviorPattern {
  pattern_id: string
  user_id: string
  type: BehaviorPatternType
  confidence_score: number
  intensity_score: number
  status: BehaviorPatternStatus
  period_start: string
  period_end: string
  explanation_data: PatternExplanationData
  created_at: string
}

// ===========================================
// 8. INSIGHTS
// ===========================================
export type InsightType = 
  | 'weekly_report'
  | 'warning'
  | 'achievement'
  | 'coaching_tip'
  | 'milestone'

export interface RelatedPatterns {
  patterns: BehaviorPatternType[]
}

export interface ActionPlan {
  steps: string[]
  difficulty: 'easy' | 'medium' | 'hard'
  estimated_monthly_savings?: number
}

export interface Insight {
  insight_id: string
  user_id: string
  type: InsightType
  title: string
  summary_text: string
  ai_reasoning: string | null
  related_patterns: RelatedPatterns | null
  action_plan: ActionPlan | null
  period_start: string
  period_end: string
  created_at: string
}

// ===========================================
// 9. CHAT_MESSAGES
// ===========================================
export type ChatRole = 'user' | 'assistant' | 'system'

export interface ChatMessage {
  chat_message_id: string
  user_id: string
  role: ChatRole
  message: string
  session_id: string
  created_at: string
}

// ===========================================
// 10. AI_CONTEXT_SNAPSHOTS
// ===========================================
export interface KeyPatterns {
  high_risk: BehaviorPatternType[]
  improving: BehaviorPatternType[]
  resolved: BehaviorPatternType[]
}

export interface AIFinancialSummary {
  weekly_spent: number
  weekly_income: number
  savings: number
  goal_progress_pct: number
  top_category: string
}

export interface EmotionalSummary {
  most_common_mood_before_spend: MoodTag
  stress_tagged_transactions: number
  highest_risk_day: string
}

export interface AIContextSnapshot {
  context_id: string
  user_id: string
  period_start: string
  period_end: string
  summary_text: string
  key_patterns: KeyPatterns
  financial_summary: AIFinancialSummary
  emotional_summary: EmotionalSummary
  created_at: string
}

// ===========================================
// API Response Types
// ===========================================
export interface ApiResponse<T> {
  data: T
  error: string | null
  success: boolean
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  has_more: boolean
}

// ===========================================
// Dashboard Summary Types
// ===========================================
export interface DashboardSummary {
  total_spent: number
  total_income: number
  savings: number
  remaining_debt: number
  change_percentages: {
    spent: number
    income: number
    savings: number
    debt: number
  }
}

export interface WeeklySpendingData {
  day: string
  amount: number
}

export interface CategorySpendingData {
  name: string
  value: number
  color: string
  icon_name: string
}

// ===========================================
// Form Input Types
// ===========================================
export interface CreateTransactionInput {
  category_id: string | null
  amount: number
  currency?: string
  merchant?: string
  description?: string
  transaction_time?: string
  payment_method?: PaymentMethod
  user_mood_tag?: MoodTag
  source_type?: SourceType
  location?: string
  notes?: string
}

export interface CreateGoalInput {
  type: GoalType
  target_amount: number
  period: GoalPeriod
  start_date: string
  end_date?: string
  description?: string
  creation_source?: GoalCreationSource
}

export interface UpdateGoalInput {
  status?: GoalStatus
  progress_amount?: number
  is_achieved?: boolean
  achieved_at?: string
  description?: string
}

// ===========================================
// UI Helper Types
// ===========================================
export const MOOD_TAG_CONFIG: Record<MoodTag, { label: string; labelAr: string; color: string }> = {
  stress: { label: 'Stress', labelAr: 'توتر', color: 'bg-destructive/10 text-destructive' },
  reward: { label: 'Reward', labelAr: 'مكافأة', color: 'bg-chart-4/10 text-chart-4' },
  impulse: { label: 'Impulse', labelAr: 'اندفاع', color: 'bg-chart-1/10 text-chart-1' },
  boredom: { label: 'Boredom', labelAr: 'ملل', color: 'bg-amber-500/10 text-amber-600' },
  social: { label: 'Social', labelAr: 'اجتماعي', color: 'bg-blue-500/10 text-blue-600' },
  necessity: { label: 'Necessity', labelAr: 'ضرورة', color: 'bg-chart-2/10 text-chart-2' },
  habit: { label: 'Habit', labelAr: 'عادة', color: 'bg-primary/10 text-primary' },
  fatigue: { label: 'Fatigue', labelAr: 'إرهاق', color: 'bg-orange-500/10 text-orange-600' },
  celebration: { label: 'Celebration', labelAr: 'احتفال', color: 'bg-pink-500/10 text-pink-600' },
  anxiety: { label: 'Anxiety', labelAr: 'قلق', color: 'bg-purple-500/10 text-purple-600' },
  unknown: { label: 'Unknown', labelAr: 'غير محدد', color: 'bg-secondary text-muted-foreground' },
}

export const GOAL_TYPE_CONFIG: Record<GoalType, { label: string; labelAr: string; color: string }> = {
  save: { label: 'Save', labelAr: 'توفير', color: 'text-chart-2 bg-chart-2/10' },
  spend_limit: { label: 'Spend Limit', labelAr: 'حد إنفاق', color: 'text-chart-1 bg-chart-1/10' },
  debt_reduction: { label: 'Debt Reduction', labelAr: 'سداد دين', color: 'text-chart-4 bg-chart-4/10' },
  category_limit: { label: 'Category Limit', labelAr: 'حد فئة', color: 'text-amber-600 bg-amber-500/10' },
}

export const GOAL_STATUS_CONFIG: Record<GoalStatus, { label: string; labelAr: string; color: string }> = {
  active: { label: 'Active', labelAr: 'نشط', color: 'text-primary bg-primary/10' },
  paused: { label: 'Paused', labelAr: 'متوقف', color: 'text-amber-600 bg-amber-500/10' },
  completed: { label: 'Completed', labelAr: 'مكتمل', color: 'text-chart-2 bg-chart-2/10' },
  cancelled: { label: 'Cancelled', labelAr: 'ملغي', color: 'text-muted-foreground bg-secondary' },
}

export const BEHAVIOR_PATTERN_CONFIG: Record<BehaviorPatternType, { label: string; labelAr: string; severity: 'high' | 'medium' | 'low' }> = {
  late_night_spending: { label: 'Late Night Spending', labelAr: 'إنفاق ليلي متأخر', severity: 'high' },
  stress_spending: { label: 'Stress Spending', labelAr: 'إنفاق عند التوتر', severity: 'high' },
  impulse_buying: { label: 'Impulse Buying', labelAr: 'شراء اندفاعي', severity: 'medium' },
  small_leakage: { label: 'Small Leakage', labelAr: 'تسريب مالي صغير', severity: 'low' },
  payday_spike: { label: 'Payday Spike', labelAr: 'ارتفاع يوم الراتب', severity: 'medium' },
  weekend_overspend: { label: 'Weekend Overspend', labelAr: 'إنفاق زائد نهاية الأسبوع', severity: 'medium' },
  goal_blocking_pattern: { label: 'Goal Blocking', labelAr: 'نمط يعيق الأهداف', severity: 'high' },
}

export const INSIGHT_TYPE_CONFIG: Record<InsightType, { label: string; labelAr: string; icon: string; color: string }> = {
  weekly_report: { label: 'Weekly Report', labelAr: 'تقرير أسبوعي', icon: 'BarChart3', color: 'text-primary bg-primary/10' },
  warning: { label: 'Warning', labelAr: 'تنبيه', icon: 'AlertTriangle', color: 'text-amber-500 bg-amber-500/10' },
  achievement: { label: 'Achievement', labelAr: 'إنجاز', icon: 'Trophy', color: 'text-chart-2 bg-chart-2/10' },
  coaching_tip: { label: 'Coaching Tip', labelAr: 'نصيحة', icon: 'Lightbulb', color: 'text-blue-500 bg-blue-500/10' },
  milestone: { label: 'Milestone', labelAr: 'معلم', icon: 'Flag', color: 'text-chart-4 bg-chart-4/10' },
}
