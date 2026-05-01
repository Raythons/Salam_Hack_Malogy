"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Receipt,
  Wallet,
  Tag,
  AlignRight,
  Smile,
  Meh,
  Frown,
  ShoppingBag,
  Car,
  Utensils,
  Gamepad2,
  Home,
  Heart,
  Briefcase,
  GraduationCap,
  Plane,
  MoreHorizontal,
  TrendingUp,
  TrendingDown,
  Check,
  Coffee,
  Zap,
  Users,
  AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { mockCategories } from "@/lib/mock-data";
import { MOOD_TAG_CONFIG } from "@/lib/types";
import type {
  MoodTag,
  PaymentMethod,
  CreateTransactionInput,
} from "@/lib/types";
import { transactionsApi } from "@/lib/api";
import { getUserId } from "@/lib/auth";

const transactionTypes = [
  {
    id: "expense",
    label: "مصروف",
    icon: TrendingDown,
    color: "text-destructive",
    bgColor: "bg-destructive/10",
    borderColor: "border-destructive",
  },
  {
    id: "income",
    label: "دخل",
    icon: TrendingUp,
    color: "text-primary",
    bgColor: "bg-primary/10",
    borderColor: "border-primary",
  },
];

// Map icon names to actual icons
const categoryIcons: Record<string, React.ElementType> = {
  Utensils: Utensils,
  UtensilsCrossed: Utensils,
  Coffee: Coffee,
  ShoppingBag: ShoppingBag,
  ShoppingBasket: ShoppingBag,
  Car: Car,
  Briefcase: Briefcase,
  Heart: Heart,
  Gamepad2: Gamepad2,
  Receipt: Home,
  TrendingUp: TrendingUp,
  Laptop: Briefcase,
  Home: Home,
  GraduationCap: GraduationCap,
  Plane: Plane,
};

// Mood options based on schema
const moodOptions: {
  id: MoodTag;
  label: string;
  icon: React.ElementType;
  color: string;
}[] = [
  { id: "necessity", label: "ضرورة", icon: Check, color: "#22c55e" },
  { id: "habit", label: "عادة", icon: Coffee, color: "#64748b" },
  { id: "reward", label: "مكافأة", icon: Heart, color: "#ec4899" },
  { id: "social", label: "اجتماعي", icon: Users, color: "#3b82f6" },
  { id: "stress", label: "توتر", icon: AlertCircle, color: "#ef4444" },
  { id: "impulse", label: "اندفاع", icon: Zap, color: "#f59e0b" },
  { id: "boredom", label: "ملل", icon: Meh, color: "#94a3b8" },
  { id: "fatigue", label: "إرهاق", icon: Frown, color: "#f97316" },
  { id: "celebration", label: "احتفال", icon: Smile, color: "#a855f7" },
  { id: "anxiety", label: "قلق", icon: AlertCircle, color: "#dc2626" },
];

export default function AddTransactionPage() {
  const router = useRouter();
  const [transactionType, setTransactionType] = useState<"expense" | "income">(
    "expense",
  );
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [mood, setMood] = useState<MoodTag | "">("");
  const [description, setDescription] = useState("");
  const [merchant, setMerchant] = useState("");
  // datetime-local expects YYYY-MM-DDTHH:mm format
  const [date, setDate] = useState(() => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localISOTime = new Date(now.getTime() - offset).toISOString().slice(0, 16);
    return localISOTime;
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter categories based on transaction type
  const availableCategories = mockCategories.filter((c) =>
    transactionType === "income" ? c.type === "income" : c.type === "expense",
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const userId = getUserId();
    if (!userId) {
      setIsSubmitting(false);
      return;
    }

    try {
      await transactionsApi.create({
        userId: userId,
        categoryId: categoryId || null,
        amount:
          transactionType === "expense" ? -Number(amount) : Number(amount),
        currency: "SAR",
        merchant: merchant || undefined,
        description: description || undefined,
        transactionTime: new Date(date).toISOString(),
        paymentMethod: "card",
        userMoodTag: mood || undefined,
        sourceType: "manual",
      });

      router.push("/dashboard/transactions");
    } catch (err) {
      console.error("Failed to create transaction", err);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link
          href="/dashboard/transactions"
          className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center hover:bg-secondary/80 transition-colors cursor-pointer"
        >
          <ArrowRight className="h-5 w-5" />
        </Link>
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            إضافة معاملة جديدة
          </h1>
          <p className="text-muted-foreground">سجل مصروفاتك أو دخلك</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {/* Transaction Type */}
        <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <Receipt className="h-5 w-5 text-primary" />
            </div>
            <h2 className="text-lg font-bold text-foreground">نوع المعاملة</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {transactionTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                onClick={() => {
                  setTransactionType(type.id as "expense" | "income");
                  setCategoryId(""); // Reset category when type changes
                }}
                className={`flex items-center justify-center gap-3 p-4 rounded-xl border-2 transition-all cursor-pointer ${
                  transactionType === type.id
                    ? `${type.borderColor} ${type.bgColor}`
                    : "border-border hover:border-primary/30"
                }`}
              >
                <type.icon className={`h-5 w-5 ${type.color}`} />
                <span
                  className={`font-medium ${transactionType === type.id ? type.color : "text-foreground"}`}
                >
                  {type.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Amount & Merchant */}
        <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-chart-2/10 flex items-center justify-center">
              <Wallet className="h-5 w-5 text-chart-2" />
            </div>
            <h2 className="text-lg font-bold text-foreground">
              المبلغ والتفاصيل
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                المبلغ (ر.س) *
              </label>
              <Input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="text-lg h-12"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                التاريخ والوقت *
              </label>
              <Input
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                onClick={(e) => {
                  try {
                    if ("showPicker" in HTMLInputElement.prototype) {
                      e.currentTarget.showPicker();
                    }
                  } catch (err) {
                    // Ignore errors if browser doesn't support it or if it's already open
                  }
                }}
                className="h-12 cursor-pointer"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-foreground mb-2">
                {transactionType === "income" ? "المصدر" : "التاجر / المتجر"}
              </label>
              <Input
                type="text"
                placeholder={
                  transactionType === "income"
                    ? "مثال: الشركة"
                    : "مثال: مطعم البيك"
                }
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
                className="h-12"
              />
            </div>
          </div>
        </div>

        {/* Category */}
        <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-chart-3/10 flex items-center justify-center">
              <Tag className="h-5 w-5 text-chart-3" />
            </div>
            <h2 className="text-lg font-bold text-foreground">الفئة *</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {availableCategories.map((cat) => {
              const Icon = categoryIcons[cat.icon_name || ""] || ShoppingBag;
              return (
                <button
                  key={cat.category_id}
                  type="button"
                  onClick={() => setCategoryId(cat.category_id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                    categoryId === cat.category_id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${cat.color || "#64748b"}15` }}
                  >
                    <Icon
                      className="h-5 w-5"
                      style={{ color: cat.color || "#64748b" }}
                    />
                  </div>
                  <span
                    className={`text-xs font-medium ${categoryId === cat.category_id ? "text-primary" : "text-foreground"}`}
                  >
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mood (for expenses only) */}
        {transactionType === "expense" && (
          <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-chart-4/10 flex items-center justify-center">
                <Smile className="h-5 w-5 text-chart-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-foreground">
                  الحالة المزاجية
                </h2>
                <p className="text-xs text-muted-foreground">
                  كيف كان شعورك عند هذا الإنفاق؟ (اختياري)
                </p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {moodOptions.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMood(mood === m.id ? "" : m.id)}
                  className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all cursor-pointer ${
                    mood === m.id
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <m.icon className="h-6 w-6" style={{ color: m.color }} />
                  <span
                    className={`text-xs font-medium ${mood === m.id ? "text-primary" : "text-foreground"}`}
                  >
                    {m.label}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Description / Notes */}
        <div className="rounded-2xl bg-card border border-border p-4 md:p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-accent/30 flex items-center justify-center">
              <AlignRight className="h-5 w-5 text-foreground" />
            </div>
            <h2 className="text-lg font-bold text-foreground">
              ملاحظات (اختياري)
            </h2>
          </div>
          <Textarea
            placeholder="أضف تفاصيل إضافية عن هذه المعاملة..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-[100px] resize-none"
          />
        </div>

        {/* Submit Button */}
        <div className="flex gap-3">
          <Button
            type="submit"
            disabled={!amount || !categoryId || isSubmitting}
            className="flex-1 h-12 text-base cursor-pointer"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                جاري الحفظ...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Check className="h-5 w-5" />
                حفظ المعاملة
              </span>
            )}
          </Button>
          <Link href="/dashboard/transactions">
            <Button
              type="button"
              variant="outline"
              className="h-12 px-6 cursor-pointer"
            >
              إلغاء
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}
