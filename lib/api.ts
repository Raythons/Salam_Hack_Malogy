// =============================================
// API Client — connects to ASP.NET backend
// =============================================

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5067";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) throw new Error(`API error ${res.status}: ${path}`);
  return res.json();
}

// ── Transactions ──────────────────────────────────────────────────────────────

export interface ApiTransaction {
  transactionId: string;
  userId: string;
  categoryId: string | null;
  categoryName: string | null;
  amount: number;
  currency: string;
  merchant: string | null;
  description: string | null;
  transactionTime: string;
  paymentMethod: string | null;
  userMoodTag: string | null;
  sourceType: string;
  location: string | null;
  notes: string | null;
  createdAt: string;
}

export interface CreateTransactionRequest {
  userId: string;
  categoryId?: string | null;
  amount: number;
  currency?: string;
  merchant?: string;
  description?: string;
  transactionTime: string;
  paymentMethod?: string;
  userMoodTag?: string;
  sourceType?: string;
  location?: string;
  notes?: string;
}

export interface UpdateTransactionRequest {
  categoryId?: string | null;
  amount?: number;
  merchant?: string;
  description?: string;
  transactionTime?: string;
  paymentMethod?: string;
  userMoodTag?: string;
  notes?: string;
}

export const transactionsApi = {
  getByUser: (userId: string, page = 1, pageSize = 20) =>
    apiFetch<ApiTransaction[]>(
      `/api/transactions/user/${userId}?page=${page}&pageSize=${pageSize}`,
    ),
  create: (data: CreateTransactionRequest) =>
    apiFetch<ApiTransaction>("/api/transactions", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (id: string, data: UpdateTransactionRequest) =>
    apiFetch<ApiTransaction>(`/api/transactions/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  delete: (id: string) =>
    fetch(`${API_BASE}/api/transactions/${id}`, { method: "DELETE" }),
};

// ── Snapshots ─────────────────────────────────────────────────────────────────

export interface ApiSnapshot {
  snapshotId: string;
  userId: string;
  periodType: string;
  periodStart: string;
  periodEnd: string;
  totalSpent: number;
  totalIncome: number;
  savings: number;
  categoryBreakdown: Record<
    string,
    { amount?: number; percentage_of_total_spent?: number }
  > | null;
  comparisonLastPeriod: {
    total_spent_change_pct?: number;
    income_change_pct?: number;
    savings_change_pct?: number;
  } | null;
  spendingVelocity: {
    week1?: number;
    week2?: number;
    week3?: number;
    week4?: number;
  } | null;
  createdAt: string;
}

export const snapshotsApi = {
  getByUser: (userId: string, periodType = "monthly") =>
    apiFetch<ApiSnapshot[]>(
      `/api/snapshots/user/${userId}?periodType=${periodType}`,
    ),
};

// ── Goals ─────────────────────────────────────────────────────────────────────

export interface ApiGoal {
  goalId: string;
  userId: string;
  type: string;
  targetAmount: number | null;
  period: string;
  startDate: string;
  endDate: string | null;
  status: string;
  isAchieved: boolean;
  achievedAt: string | null;
  progressAmount: number;
  progressPercentage: number | null;
  creationSource: string;
  description: string | null;
  createdAt: string;
}

export const goalsApi = {
  getByUser: (userId: string, status?: string) =>
    apiFetch<ApiGoal[]>(
      `/api/goals/user/${userId}${status ? `?status=${status}` : ""}`,
    ),
  create: (data: {
    userId: string;
    type: string;
    targetAmount: number;
    period: string;
    startDate?: string;
    endDate?: string;
    description?: string;
    creationSource?: string;
  }) =>
    apiFetch<ApiGoal>("/api/goals", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  update: (
    id: string,
    data: { progressAmount?: number; status?: string; description?: string },
  ) =>
    apiFetch<ApiGoal>(`/api/goals/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};

// ── Chat ─────────────────────────────────────────────────────────────────────

export interface ApiChatMessage {
  chatMessageId: string;
  userId: string;
  role: "user" | "assistant" | "system";
  message: string;
  sessionId: string;
  createdAt: string;
}

export const chatApi = {
  getHistory: (userId: string, sessionId?: string, limit = 50) =>
    apiFetch<ApiChatMessage[]>(
      `/api/chat/user/${userId}${sessionId ? `?sessionId=${sessionId}&limit=${limit}` : `?limit=${limit}`}`,
    ),
  post: (data: {
    userId: string;
    role: string;
    message: string;
    sessionId?: string;
  }) =>
    apiFetch<ApiChatMessage>("/api/chat", {
      method: "POST",
      body: JSON.stringify(data),
    }),
  clearSession: (userId: string, sessionId: string) =>
    fetch(`${API_BASE}/api/chat/user/${userId}/session/${sessionId}`, {
      method: "DELETE",
    }),
};

// ── Behavior Patterns ─────────────────────────────────────────────────────────

export interface ApiPattern {
  patternId: string;
  userId: string;
  type: string;
  confidenceScore: number;
  intensityScore: number;
  status: string;
  periodStart: string;
  periodEnd: string;
  explanationData: {
    trigger_rule?: string;
    evidence?: {
      transaction_count: number;
      total_amount: number;
      avg_amount: number;
    };
    moods?: string[];
    impact?: { monthly_cost_estimate: number; goal_delay_days?: number };
  } | null;
  createdAt: string;
}

export const patternsApi = {
  getByUser: (userId: string) =>
    apiFetch<ApiPattern[]>(`/api/patterns/user/${userId}`),
};

// ── Insights ─────────────────────────────────────────────────────────────────

export interface ApiInsight {
  insightId: string;
  userId: string;
  type: string;
  title: string;
  summaryText: string;
  aiReasoning: string | null;
  actionPlan: {
    steps: string[];
    difficulty: string;
    estimated_monthly_savings?: number;
  } | null;
  periodStart: string;
  periodEnd: string;
  createdAt: string;
}

export const insightsApi = {
  getByUser: (userId: string) =>
    apiFetch<ApiInsight[]>(`/api/insights/user/${userId}`),
};

// ── Auth ──────────────────────────────────────────────────────────────────────

export interface AuthResponse {
  success: boolean;
  message: string;
  user?: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
    preferredCurrency: string;
    timezone: string;
    createdAt: string;
  };
}

export const authApi = {
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    preferredCurrency?: string;
    timezone?: string;
  }) =>
    apiFetch<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ── Analysis ──────────────────────────────────────────────────────────────────

export const analyzeApi = {
  analyzeUser: (userId: string) =>
    apiFetch<any>(`/api/analyze/user/${userId}`, {
      method: "POST",
    }),
};
