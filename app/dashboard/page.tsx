"use client";

import { useEffect, useState } from "react";
import { Sparkles, Target, BarChart3, Brain, TrendingUp } from "lucide-react";
import Link from "next/link";
import { FinancialSummaryCard } from "@/components/dashboard/financial-summary-card";
import { SpendingChartCard } from "@/components/dashboard/spending-chart-card";
import { RecentActivityCard } from "@/components/dashboard/recent-activity-card";
import { AiChatCard } from "@/components/dashboard/ai-chat-card";
import { getUser } from "@/lib/auth";

const quickLinks = [
  { title: "أهدافي",         href: "/dashboard/goals",        icon: Target,    color: "from-emerald-500/20 to-emerald-600/10 border-emerald-500/20 text-emerald-600" },
  { title: "التحليلات",      href: "/dashboard/analytics",    icon: BarChart3, color: "from-blue-500/20 to-blue-600/10 border-blue-500/20 text-blue-600" },
  { title: "الرؤى السلوكية", href: "/dashboard/insights",     icon: Brain,     color: "from-violet-500/20 to-violet-600/10 border-violet-500/20 text-violet-600" },
  { title: "المعاملات",      href: "/dashboard/transactions", icon: TrendingUp, color: "from-amber-500/20 to-amber-600/10 border-amber-500/20 text-amber-600" },
];

export default function DashboardPage() {
  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "صباح الخير" : hour < 18 ? "مساء الخير" : "مساء النور";

  const [firstName, setFirstName] = useState<string | null>(null);

  useEffect(() => {
    const user = getUser();
    if (user) setFirstName(user.firstName);
  }, []);

  return (
    <div className="flex flex-col gap-6 max-w-7xl">

      {/* ─── Welcome ─────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {greeting}،{" "}
            <span className="text-primary">{firstName ?? "..."}</span> 👋
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {now.toLocaleDateString("ar-SA", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>

        {/* AI tip pill */}
        <Link
          href="/dashboard/chat"
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium hover:bg-primary/20 transition-colors shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          تحدث مع المساعد الذكي
        </Link>
      </div>

      {/* ─── Financial Summary (3 stat cards) ────────────────── */}
      <FinancialSummaryCard />

      {/* ─── Quick Nav Links ─────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {quickLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`group flex flex-col items-center justify-center gap-2 rounded-2xl bg-gradient-to-br ${link.color} border p-4 hover:scale-[1.03] transition-all duration-200`}
          >
            <link.icon className="h-6 w-6" />
            <span className="text-sm font-semibold">{link.title}</span>
          </Link>
        ))}
      </div>

      {/* ─── Main 3/5 + 2/5 Grid ─────────────────────────────── */}
      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6">
        {/* Left — chart + recent activity */}
        <div className="xl:col-span-3 flex flex-col gap-6">
          <SpendingChartCard />
          <RecentActivityCard />
        </div>

        {/* Right — AI Chat (sticky so it stays in view) */}
        <div className="xl:col-span-2">
          <div className="sticky top-20">
            <AiChatCard />
          </div>
        </div>
      </div>
    </div>
  );
}
