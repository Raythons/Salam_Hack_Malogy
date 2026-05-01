import type {
  User,
  Category,
  Transaction,
  Goal,
  FinancialSnapshot,
  BehaviorPattern,
  Insight,
  ChatMessage,
  IncomeProfile,
  DashboardSummary,
} from "./types";

// ===========================================
// Mock User
// ===========================================
export const mockUser: User = {
  user_id: "usr_01HXK8GFPQ3VYZWRBME4JKSD92",
  first_name: "رشيد",
  last_name: "محمد",
  email: "ahmed@example.com",
  preferred_currency: "SAR",
  timezone: "Asia/Riyadh",
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-04-20T10:30:00Z",
};

// ===========================================
// Mock Income Profiles
// ===========================================
export const mockIncomeProfiles: IncomeProfile[] = [
  {
    income_profile_id: "inc_01HXK8GFPQ3VYZWRBME4JKSD93",
    user_id: mockUser.user_id,
    default_amount: 12000,
    frequency: "monthly",
    payday_day: 28,
    source_name: "راتب شهري",
    is_active: true,
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-01-01T00:00:00Z",
  },
  {
    income_profile_id: "inc_01HXK8GFPQ3VYZWRBME4JKSD94",
    user_id: mockUser.user_id,
    default_amount: 2000,
    frequency: "monthly",
    payday_day: null,
    source_name: "عمل إضافي",
    is_active: true,
    created_at: "2024-02-15T00:00:00Z",
    updated_at: "2024-02-15T00:00:00Z",
  },
];

// ===========================================
// Mock Categories
// ===========================================
export const mockCategories: Category[] = [
  {
    category_id: "11111111-0000-0000-0000-000000000001",
    name: "طعام",
    type: "expense",
    parent_id: null,
    icon_name: "Utensils",
    color: "#F97316",
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    category_id: "11111111-0000-0000-0000-000000000007",
    name: "توصيل طعام",
    type: "expense",
    parent_id: "11111111-0000-0000-0000-000000000001",
    icon_name: "Bike",
    color: "#FB923C",
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    category_id: "11111111-0000-0000-0000-000000000002",
    name: "مواصلات",
    type: "expense",
    parent_id: null,
    icon_name: "Car",
    color: "#3B82F6",
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    category_id: "11111111-0000-0000-0000-000000000003",
    name: "تسوق",
    type: "expense",
    parent_id: null,
    icon_name: "ShoppingBag",
    color: "#A855F7",
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    category_id: "11111111-0000-0000-0000-000000000005",
    name: "ترفيه",
    type: "expense",
    parent_id: null,
    icon_name: "Gamepad2",
    color: "#EC4899",
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    category_id: "11111111-0000-0000-0000-000000000006",
    name: "صحة",
    type: "expense",
    parent_id: null,
    icon_name: "Heart",
    color: "#22C55E",
    created_at: "2024-01-01T00:00:00Z",
  },
  {
    category_id: "11111111-0000-0000-0000-000000000004",
    name: "راتب",
    type: "income",
    parent_id: null,
    icon_name: "Briefcase",
    color: "#10B981",
    created_at: "2024-01-01T00:00:00Z",
  }
];

// ===========================================
// Mock Transactions
// ===========================================
export const mockTransactions: Transaction[] = [
  {
    transaction_id: "txn_001",
    user_id: mockUser.user_id,
    category_id: "cat_restaurants",
    amount: -85,
    currency: "SAR",
    merchant: "مطعم الشرق",
    description: "غداء مع الأصدقاء",
    transaction_time: new Date(Date.now() - 3600000).toISOString(),
    payment_method: "card",
    user_mood_tag: "stress",
    source_type: "manual",
    location: "الرياض",
    notes: null,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
    category: mockCategories.find((c) => c.category_id === "cat_restaurants"),
  },
  {
    transaction_id: "txn_002",
    user_id: mockUser.user_id,
    category_id: "cat_coffee",
    amount: -32,
    currency: "SAR",
    merchant: "ستاربكس",
    description: "قهوة صباحية",
    transaction_time: new Date(Date.now() - 7200000).toISOString(),
    payment_method: "apple_pay",
    user_mood_tag: "habit",
    source_type: "manual",
    location: "الرياض",
    notes: null,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    updated_at: new Date(Date.now() - 7200000).toISOString(),
    category: mockCategories.find((c) => c.category_id === "cat_coffee"),
  },
  {
    transaction_id: "txn_003",
    user_id: mockUser.user_id,
    category_id: "cat_shopping",
    amount: -450,
    currency: "SAR",
    merchant: "أمازون",
    description: "مشتريات إلكترونية",
    transaction_time: new Date(Date.now() - 86400000).toISOString(),
    payment_method: "card",
    user_mood_tag: "impulse",
    source_type: "manual",
    location: null,
    notes: "شراء ليلي",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
    category: mockCategories.find((c) => c.category_id === "cat_shopping"),
  },
  {
    transaction_id: "txn_004",
    user_id: mockUser.user_id,
    category_id: "cat_transport",
    amount: -120,
    currency: "SAR",
    merchant: "محطة وقود",
    description: "تعبئة وقود",
    transaction_time: new Date(Date.now() - 172800000).toISOString(),
    payment_method: "card",
    user_mood_tag: "necessity",
    source_type: "manual",
    location: "الرياض",
    notes: null,
    created_at: new Date(Date.now() - 172800000).toISOString(),
    updated_at: new Date(Date.now() - 172800000).toISOString(),
    category: mockCategories.find((c) => c.category_id === "cat_transport"),
  },
  {
    transaction_id: "txn_005",
    user_id: mockUser.user_id,
    category_id: "cat_shopping",
    amount: -280,
    currency: "SAR",
    merchant: "متجر الإلكترونيات",
    description: "شراء سماعات",
    transaction_time: new Date(Date.now() - 259200000).toISOString(),
    payment_method: "card",
    user_mood_tag: "reward",
    source_type: "manual",
    location: "الرياض",
    notes: null,
    created_at: new Date(Date.now() - 259200000).toISOString(),
    updated_at: new Date(Date.now() - 259200000).toISOString(),
    category: mockCategories.find((c) => c.category_id === "cat_shopping"),
  },
  {
    transaction_id: "txn_006",
    user_id: mockUser.user_id,
    category_id: "cat_salary",
    amount: 12000,
    currency: "SAR",
    merchant: "الشركة",
    description: "راتب شهر أبريل",
    transaction_time: new Date(Date.now() - 86400000 * 3).toISOString(),
    payment_method: "bank_transfer",
    user_mood_tag: null,
    source_type: "recurring",
    location: null,
    notes: null,
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    category: mockCategories.find((c) => c.category_id === "cat_salary"),
  },
  {
    transaction_id: "txn_007",
    user_id: mockUser.user_id,
    category_id: "cat_freelance",
    amount: 2000,
    currency: "SAR",
    merchant: "عميل",
    description: "عمل إضافي",
    transaction_time: new Date(Date.now() - 86400000 * 5).toISOString(),
    payment_method: "bank_transfer",
    user_mood_tag: "celebration",
    source_type: "manual",
    location: null,
    notes: null,
    created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    category: mockCategories.find((c) => c.category_id === "cat_freelance"),
  },
  {
    transaction_id: "txn_008",
    user_id: mockUser.user_id,
    category_id: "cat_groceries",
    amount: -320,
    currency: "SAR",
    merchant: "بنده",
    description: "مشتريات أسبوعية",
    transaction_time: new Date(Date.now() - 86400000 * 2).toISOString(),
    payment_method: "card",
    user_mood_tag: "necessity",
    source_type: "manual",
    location: "الرياض",
    notes: null,
    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    category: mockCategories.find((c) => c.category_id === "cat_groceries"),
  },
];

// ===========================================
// Mock Goals
// ===========================================
export const mockGoals: Goal[] = [
  {
    goal_id: "goal_001",
    user_id: mockUser.user_id,
    type: "save",
    target_amount: 5000,
    period: "monthly",
    start_date: "2024-04-01",
    end_date: "2024-05-30",
    status: "active",
    is_achieved: false,
    achieved_at: null,
    progress_amount: 3200,
    creation_source: "user",
    description: "توفير مبلغ للطوارئ والمصاريف غير المتوقعة",
    created_at: "2024-04-01T00:00:00Z",
    updated_at: "2024-04-20T10:30:00Z",
  },
  {
    goal_id: "goal_002",
    user_id: mockUser.user_id,
    type: "spend_limit",
    target_amount: 800,
    period: "monthly",
    start_date: "2024-04-01",
    end_date: "2024-04-30",
    status: "active",
    is_achieved: false,
    achieved_at: null,
    progress_amount: 650,
    creation_source: "ai",
    description: "بناءً على تحليل سلوكك، نقترح تقليل الإنفاق على المطاعم",
    created_at: "2024-04-01T00:00:00Z",
    updated_at: "2024-04-20T10:30:00Z",
  },
  {
    goal_id: "goal_003",
    user_id: mockUser.user_id,
    type: "debt_reduction",
    target_amount: 3000,
    period: "monthly",
    start_date: "2024-03-01",
    end_date: "2024-04-15",
    status: "completed",
    is_achieved: true,
    achieved_at: "2024-04-15T14:30:00Z",
    progress_amount: 3000,
    creation_source: "user",
    description: "سداد كامل ديون بطاقة الائتمان",
    created_at: "2024-03-01T00:00:00Z",
    updated_at: "2024-04-15T14:30:00Z",
  },
  {
    goal_id: "goal_004",
    user_id: mockUser.user_id,
    type: "category_limit",
    target_amount: 200,
    period: "weekly",
    start_date: "2024-04-21",
    end_date: "2024-04-28",
    status: "active",
    is_achieved: false,
    achieved_at: null,
    progress_amount: 180,
    creation_source: "ai",
    description: "لاحظنا نمط شراء اندفاعي في الليل، نقترح وضع حد أسبوعي",
    created_at: "2024-04-21T00:00:00Z",
    updated_at: "2024-04-25T10:30:00Z",
  },
  {
    goal_id: "goal_005",
    user_id: mockUser.user_id,
    type: "save",
    target_amount: 30000,
    period: "yearly",
    start_date: "2024-01-01",
    end_date: "2024-12-31",
    status: "active",
    is_achieved: false,
    achieved_at: null,
    progress_amount: 12500,
    creation_source: "user",
    description: "توفير دفعة أولى لشراء سيارة جديدة",
    created_at: "2024-01-01T00:00:00Z",
    updated_at: "2024-04-20T10:30:00Z",
  },
  {
    goal_id: "goal_006",
    user_id: mockUser.user_id,
    type: "spend_limit",
    target_amount: 500,
    period: "monthly",
    start_date: "2024-04-01",
    end_date: "2024-04-30",
    status: "active",
    is_achieved: false,
    achieved_at: null,
    progress_amount: 320,
    creation_source: "ai",
    description:
      "تحليل الذكاء الاصطناعي يظهر إنفاق مرتفع على الترفيه خلال التوتر",
    created_at: "2024-04-01T00:00:00Z",
    updated_at: "2024-04-20T10:30:00Z",
  },
];

// ===========================================
// Mock Financial Snapshot
// ===========================================
export const mockFinancialSnapshot: FinancialSnapshot = {
  snapshot_id: "snap_001",
  user_id: mockUser.user_id,
  period_type: "monthly",
  period_start: "2024-04-01",
  period_end: "2024-04-30",
  total_spent: 4520,
  total_income: 8500,
  savings: 3980,
  category_breakdown: {
    food: {
      amount: 1200,
      percentage_of_total_spent: 26.5,
      transaction_count: 14,
      avg_transaction: 85.7,
    },
    transport: {
      amount: 450,
      percentage_of_total_spent: 10,
      transaction_count: 8,
      avg_transaction: 56.25,
    },
    shopping: {
      amount: 850,
      percentage_of_total_spent: 18.8,
      transaction_count: 4,
      avg_transaction: 212.5,
    },
    entertainment: {
      amount: 320,
      percentage_of_total_spent: 7.1,
      transaction_count: 6,
      avg_transaction: 53.3,
    },
    bills: {
      amount: 1420,
      percentage_of_total_spent: 31.4,
      transaction_count: 5,
      avg_transaction: 284,
    },
    coffee: {
      amount: 280,
      percentage_of_total_spent: 6.2,
      transaction_count: 12,
      avg_transaction: 23.3,
    },
  },
  hourly_spending: {
    "8": 120,
    "9": 85,
    "12": 250,
    "13": 180,
    "18": 320,
    "19": 280,
    "22": 450,
    "23": 320,
  },
  comparison_last_period: {
    total_spent_change_pct: 12,
    income_change_pct: 5,
    savings_change_pct: -8,
    food_change_pct: 18,
    shopping_change_pct: 25,
  },
  spending_velocity: {
    week1: 980,
    week2: 1250,
    week3: 1420,
    week4: 870,
  },
  goal_progress: [
    {
      goal_id: "goal_001",
      target_amount: 5000,
      current_progress: 3200,
      progress_pct: 64,
      on_track: true,
    },
    {
      goal_id: "goal_002",
      target_amount: 800,
      current_progress: 650,
      progress_pct: 81.25,
      on_track: false,
    },
  ],
  created_at: "2024-04-28T00:00:00Z",
};

// ===========================================
// Mock Behavior Patterns
// ===========================================
export const mockBehaviorPatterns: BehaviorPattern[] = [
  {
    pattern_id: "pat_001",
    user_id: mockUser.user_id,
    type: "late_night_spending",
    confidence_score: 0.85,
    intensity_score: 0.72,
    status: "active",
    period_start: "2024-04-01",
    period_end: "2024-04-28",
    explanation_data: {
      trigger_rule: "3+ purchases after 10PM in 7 days",
      evidence: {
        transaction_count: 8,
        total_amount: 1250,
        avg_amount: 156.25,
      },
      timing: {
        peak_hours: [22, 23, 0],
      },
      moods: ["stress", "fatigue", "boredom"],
      impact: {
        monthly_cost_estimate: 1250,
        goal_delay_days: 12,
      },
    },
    created_at: "2024-04-28T00:00:00Z",
  },
  {
    pattern_id: "pat_002",
    user_id: mockUser.user_id,
    type: "stress_spending",
    confidence_score: 0.78,
    intensity_score: 0.65,
    status: "active",
    period_start: "2024-04-01",
    period_end: "2024-04-28",
    explanation_data: {
      trigger_rule: "Spending increases 40%+ when mood is stress",
      evidence: {
        transaction_count: 12,
        total_amount: 1850,
        avg_amount: 154.17,
      },
      moods: ["stress", "anxiety"],
      impact: {
        monthly_cost_estimate: 1850,
        goal_delay_days: 18,
      },
    },
    created_at: "2024-04-28T00:00:00Z",
  },
  {
    pattern_id: "pat_003",
    user_id: mockUser.user_id,
    type: "impulse_buying",
    confidence_score: 0.72,
    intensity_score: 0.55,
    status: "improving",
    period_start: "2024-04-01",
    period_end: "2024-04-28",
    explanation_data: {
      trigger_rule: "Weekend purchases without prior planning",
      evidence: {
        transaction_count: 6,
        total_amount: 920,
        avg_amount: 153.33,
      },
      timing: {
        peak_hours: [14, 15, 16],
      },
      moods: ["boredom", "social"],
      impact: {
        monthly_cost_estimate: 920,
      },
    },
    created_at: "2024-04-28T00:00:00Z",
  },
];

// ===========================================
// Mock Insights
// ===========================================
export const mockInsights: Insight[] = [
  {
    insight_id: "ins_001",
    user_id: mockUser.user_id,
    type: "warning",
    title: "تنبيه: ارتفاع في الإنفاق على الترفيه",
    summary_text:
      "زاد إنفاقك على الترفيه بنسبة 35% مقارنة بالشهر الماضي. قد يؤثر هذا على هدف التوفير الخاص بك.",
    ai_reasoning:
      "تحليل الأنماط يظهر ارتباط بين التوتر وزيادة الإنفاق على الترفيه",
    related_patterns: { patterns: ["stress_spending", "impulse_buying"] },
    action_plan: {
      steps: [
        "حدد ميزانية ثابتة للترفيه",
        "ابحث عن بدائل مجانية للتسلية",
        "تتبع مشاعرك قبل الشراء",
      ],
      difficulty: "easy",
      estimated_monthly_savings: 350,
    },
    period_start: "2024-04-01",
    period_end: "2024-04-28",
    created_at: "2024-04-28T00:00:00Z",
  },
  {
    insight_id: "ins_002",
    user_id: mockUser.user_id,
    type: "coaching_tip",
    title: "نصيحة: وقت مثالي للتوفير",
    summary_text:
      "بناءً على نمط دخلك، هذا الأسبوع مناسب لتحويل مبلغ إضافي للادخار.",
    ai_reasoning:
      "الأسبوع الأول بعد الراتب عادة يكون أفضل وقت للتوفير قبل زيادة الإنفاق",
    related_patterns: { patterns: ["payday_spike"] },
    action_plan: {
      steps: ["حول 10% من الراتب فوراً للادخار", "أنشئ حساب منفصل للتوفير"],
      difficulty: "easy",
      estimated_monthly_savings: 1200,
    },
    period_start: "2024-04-01",
    period_end: "2024-04-28",
    created_at: "2024-04-28T00:00:00Z",
  },
  {
    insight_id: "ins_003",
    user_id: mockUser.user_id,
    type: "achievement",
    title: "إنجاز: تقليل إنفاق الطعام",
    summary_text: "أحسنت! قللت إنفاقك على الطعام الخارجي بنسبة 20% هذا الشهر.",
    ai_reasoning: "استمرار في التحسن منذ 3 أسابيع",
    related_patterns: null,
    action_plan: null,
    period_start: "2024-04-01",
    period_end: "2024-04-28",
    created_at: "2024-04-28T00:00:00Z",
  },
];

// ===========================================
// Mock Chat Messages
// ===========================================
export const mockChatMessages: ChatMessage[] = [
  {
    chat_message_id: "msg_001",
    user_id: mockUser.user_id,
    role: "assistant",
    message:
      "مرحباً رشيد! أنا مساعدك المالي الذكي. يمكنني مساعدتك في فهم سلوكك المالي وتقديم نصائح مخصصة لتحسين وضعك المالي. كيف يمكنني مساعدتك اليوم؟",
    session_id: "session_001",
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
];

// ===========================================
// Mock Dashboard Summary
// ===========================================
export const mockDashboardSummary: DashboardSummary = {
  total_spent: mockFinancialSnapshot.total_spent,
  total_income: mockFinancialSnapshot.total_income,
  savings: mockFinancialSnapshot.savings,
  remaining_debt: 1200,
  change_percentages: {
    spent: mockFinancialSnapshot.comparison_last_period.total_spent_change_pct,
    income: mockFinancialSnapshot.comparison_last_period.income_change_pct,
    savings: mockFinancialSnapshot.comparison_last_period.savings_change_pct,
    debt: -15,
  },
};

// ===========================================
// Helper Functions
// ===========================================
export function getCategoryById(id: string): Category | undefined {
  return mockCategories.find((c) => c.category_id === id);
}

export function getGoalsByCreationSource(
  source: "user" | "ai" | "system",
): Goal[] {
  return mockGoals.filter((g) => g.creation_source === source);
}

export function getActiveGoals(): Goal[] {
  return mockGoals.filter((g) => g.status === "active");
}

export function getRecentTransactions(limit: number = 5): Transaction[] {
  return [...mockTransactions]
    .sort(
      (a, b) =>
        new Date(b.transaction_time).getTime() -
        new Date(a.transaction_time).getTime(),
    )
    .slice(0, limit);
}

export function getTransactionsByType(
  type: "expense" | "income",
): Transaction[] {
  if (type === "income") {
    return mockTransactions.filter((t) => t.amount > 0);
  }
  return mockTransactions.filter((t) => t.amount < 0);
}

export function calculateTotalByMood(): Record<
  string,
  { count: number; total: number }
> {
  const result: Record<string, { count: number; total: number }> = {};

  mockTransactions.forEach((t) => {
    if (t.user_mood_tag && t.amount < 0) {
      if (!result[t.user_mood_tag]) {
        result[t.user_mood_tag] = { count: 0, total: 0 };
      }
      result[t.user_mood_tag].count++;
      result[t.user_mood_tag].total += Math.abs(t.amount);
    }
  });

  return result;
}
