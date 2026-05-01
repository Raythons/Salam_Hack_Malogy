"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag, Coffee, Car, Utensils, Smartphone,
  MoreHorizontal, Briefcase, Heart, Gamepad2, Receipt,
  TrendingUp, Laptop, Bike, Loader2, ArrowLeft,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { transactionsApi, type ApiTransaction } from "@/lib/api";
import { MOOD_TAG_CONFIG, type MoodTag } from "@/lib/types";
import { getUserId } from "@/lib/auth";

const iconMap: Record<string, React.ElementType> = {
  Utensils, UtensilsCrossed: Utensils, Coffee, ShoppingBag,
  ShoppingBasket: ShoppingBag, Car, Smartphone, Briefcase,
  Heart, Gamepad2, Receipt, TrendingUp, Laptop, Bike,
};

function categoryIcon(name: string | null): React.ElementType {
  if (!name) return ShoppingBag;
  const key = Object.keys(iconMap).find((k) =>
    name.toLowerCase().includes(k.toLowerCase())
  );
  return key ? iconMap[key] : ShoppingBag;
}

function timeAgo(dateStr: string) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const h = Math.floor(diff / 3_600_000);
  const d = Math.floor(diff / 86_400_000);
  if (h < 1) return "الآن";
  if (h < 24) return `منذ ${h} ساعة`;
  if (d === 1) return "أمس";
  return `منذ ${d} أيام`;
}

interface DisplayTx {
  id: string;
  label: string;
  category: string;
  amount: number;
  time: string;
  mood: MoodTag | null;
  isIncome: boolean;
}

function adaptApi(t: ApiTransaction): DisplayTx {
  return {
    id: t.transactionId,
    label: t.merchant || t.description || "معاملة",
    category: t.categoryName || "غير مصنف",
    amount: t.amount,
    time: t.transactionTime,
    mood: (t.userMoodTag as MoodTag) || null,
    isIncome: t.amount > 0,
  };
}

export function RecentActivityCard() {
  const [items, setItems] = useState<DisplayTx[]>([]);
  const [loading, setLoading] = useState(true);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    const userId = getUserId();
    if (!userId) { setLoading(false); setEmpty(true); return; }

    transactionsApi
      .getByUser(userId, 1, 5)
      .then((data) => {
        if (data && data.length > 0) {
          setItems(data.map(adaptApi));
        } else {
          setEmpty(true);
        }
      })
      .catch(() => setEmpty(true))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="rounded-2xl bg-card border border-border p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-bold text-foreground">آخر المعاملات</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {items.length > 0 ? "بيانات حقيقية" : ""}
          </p>
        </div>
        <Link
          href="/dashboard/transactions"
          className="flex items-center gap-1 text-xs text-primary hover:underline"
        >
          عرض الكل
          <ArrowLeft className="h-3 w-3" />
        </Link>
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center justify-center h-32">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : empty || items.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-32 gap-2 text-muted-foreground">
          <Receipt className="h-8 w-8 opacity-30" />
          <p className="text-sm">لا توجد معاملات بعد</p>
          <Link
            href="/dashboard/transactions"
            className="text-xs text-primary hover:underline"
          >
            أضف أول معاملة
          </Link>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-border">
          {items.map((tx) => {
            const Icon = categoryIcon(tx.category);
            const moodCfg = tx.mood ? MOOD_TAG_CONFIG[tx.mood] : null;

            return (
              <div
                key={tx.id}
                className="flex items-center gap-3 py-3 first:pt-0 last:pb-0 hover:bg-secondary/30 rounded-xl px-2 -mx-2 transition-colors"
              >
                {/* Icon */}
                <div
                  className={cn(
                    "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                    tx.isIncome ? "bg-emerald-500/10" : "bg-secondary"
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4",
                      tx.isIncome ? "text-emerald-500" : "text-muted-foreground"
                    )}
                  />
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-medium text-foreground truncate">{tx.label}</span>
                    {moodCfg && (
                      <span
                        className={cn(
                          "text-[10px] font-medium px-1.5 py-0.5 rounded-full shrink-0",
                          moodCfg.color
                        )}
                      >
                        {moodCfg.labelAr}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {tx.category} · {timeAgo(tx.time)}
                  </p>
                </div>

                {/* Amount */}
                <span
                  className={cn(
                    "text-sm font-bold tabular-nums shrink-0",
                    tx.isIncome ? "text-emerald-500" : "text-red-500"
                  )}
                >
                  {tx.isIncome ? "+" : "−"}
                  {Math.abs(tx.amount).toLocaleString("ar-SA")} ر.س
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}
      {!loading && !empty && items.length > 0 && (
        <Link
          href="/dashboard/transactions"
          className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border border-dashed border-border text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        >
          <MoreHorizontal className="h-4 w-4" />
          عرض المزيد
        </Link>
      )}
    </div>
  );
}
