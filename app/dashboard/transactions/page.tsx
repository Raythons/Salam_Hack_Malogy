"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Search,
  Download,
  Plus,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
  Calendar,
  ShoppingBag,
  Coffee,
  Car,
  Utensils,
  Gamepad2,
  Briefcase,
  Heart,
  Receipt,
  Laptop,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { transactionsApi, type ApiTransaction } from "@/lib/api";
import { getUserId } from "@/lib/auth";
import { MOOD_TAG_CONFIG, type MoodTag } from "@/lib/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { mockCategories } from "@/lib/mock-data";

// Map icon names from database to actual icons
const iconMap: Record<string, React.ElementType> = {
  Utensils: Utensils,
  UtensilsCrossed: Utensils,
  Coffee: Coffee,
  ShoppingBag: ShoppingBag,
  ShoppingBasket: ShoppingBag,
  Car: Car,
  Briefcase: Briefcase,
  Heart: Heart,
  Gamepad2: Gamepad2,
  Receipt: Receipt,
  TrendingUp: TrendingUp,
  Laptop: Laptop,
  Bike: Car,
};

function getIconForCategoryName(name: string | undefined): React.ElementType {
  if (!name) return ShoppingBag;
  const key = Object.keys(iconMap).find((k) =>
    name.toLowerCase().includes(k.toLowerCase()),
  );
  return key ? iconMap[key] : ShoppingBag;
}

function formatDateTime(dateString: string): { date: string; time: string } {
  const date = new Date(dateString);
  return {
    date: date.toLocaleDateString("ar-SA", { month: "short", day: "numeric" }),
    time: date.toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };
}

export default function TransactionsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">(
    "all",
  );
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [transactions, setTransactions] = useState<ApiTransaction[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit State
  const [editingTransaction, setEditingTransaction] =
    useState<ApiTransaction | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editAmount, setEditAmount] = useState("");
  const [editMerchant, setEditMerchant] = useState("");
  const [editDate, setEditDate] = useState("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editMood, setEditMood] = useState<MoodTag | "">("");
  const [isUpdating, setIsUpdating] = useState(false);

  const openEditDialog = (t: ApiTransaction) => {
    setEditingTransaction(t);
    setEditAmount(Math.abs(t.amount).toString());
    setEditMerchant(t.merchant || "");
    // Format for datetime-local
    const d = new Date(t.transactionTime);
    const offset = d.getTimezoneOffset() * 60000;
    setEditDate(new Date(d.getTime() - offset).toISOString().slice(0, 16));
    setEditCategoryId(t.categoryId || "");
    setEditMood((t.userMoodTag as MoodTag) || "");
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!editingTransaction) return;
    setIsUpdating(true);
    try {
      const isExpense = editingTransaction.amount < 0;
      const updated = await transactionsApi.update(
        editingTransaction.transactionId,
        {
          amount: isExpense ? -Number(editAmount) : Number(editAmount),
          merchant: editMerchant,
          transactionTime: new Date(editDate).toISOString(),
          categoryId: editCategoryId || null,
          userMoodTag: editMood && editMood !== "none" ? editMood : undefined,
        },
      );

      setTransactions(
        transactions.map((t) =>
          t.transactionId === updated.transactionId ? updated : t,
        ),
      );
      setIsEditDialogOpen(false);
    } catch (err) {
      console.error("Failed to update transaction", err);
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    const userId = getUserId();
    if (!userId) {
      setLoading(false);
      return;
    }

    transactionsApi
      .getByUser(userId)
      .then((data) => {
        setTransactions(data || []);
      })
      .catch((err) => console.error("Failed to load transactions", err))
      .finally(() => setLoading(false));
  }, []);

  // Extract unique categories from the transactions
  const categories = Array.from(
    new Set(transactions.map((t) => t.categoryName).filter(Boolean)),
  ) as string[];

  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      t.merchant?.includes(searchQuery) ||
      false ||
      t.description?.includes(searchQuery) ||
      false ||
      t.categoryName?.includes(searchQuery) ||
      false;

    const matchesType =
      typeFilter === "all" ||
      (typeFilter === "income" ? t.amount > 0 : t.amount < 0);

    const matchesCategory =
      categoryFilter === "all" || t.categoryName === categoryFilter;

    return matchesSearch && matchesType && matchesCategory;
  });

  const totalIncome = transactions
    .filter((t) => t.amount > 0)
    .reduce((acc, t) => acc + t.amount, 0);

  const totalExpenses = Math.abs(
    transactions
      .filter((t) => t.amount < 0)
      .reduce((acc, t) => acc + t.amount, 0),
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            المعاملات
          </h1>
          <p className="text-muted-foreground">
            جميع معاملاتك المالية في مكان واحد
          </p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="gap-2">
            <Download className="h-4 w-4" />
            تصدير
          </Button>
          <Link href="/dashboard/transactions/add">
            <Button className="gap-2 cursor-pointer">
              <Plus className="h-4 w-4" />
              إضافة معاملة
            </Button>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-card border border-border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <TrendingUp className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">إجمالي الدخل</p>
              <p className="text-xl font-bold text-primary">
                {totalIncome.toLocaleString()} ر.س
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-card border border-border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-destructive/10 flex items-center justify-center">
              <TrendingDown className="h-5 w-5 text-destructive" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">إجمالي المصروفات</p>
              <p className="text-xl font-bold text-destructive">
                {totalExpenses.toLocaleString()} ر.س
              </p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl bg-card border border-border p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-chart-3/10 flex items-center justify-center">
              <Calendar className="h-5 w-5 text-chart-3" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">عدد المعاملات</p>
              <p className="text-xl font-bold text-foreground">
                {transactions.length} معاملة
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-card border border-border p-4">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="ابحث عن معاملة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <Select
            value={typeFilter}
            onValueChange={(v) => setTypeFilter(v as typeof typeFilter)}
          >
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="النوع" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="income">دخل</SelectItem>
              <SelectItem value="expense">مصروف</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-full md:w-[150px]">
              <SelectValue placeholder="الفئة" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              {categories.map((cat, i) => (
                <SelectItem key={i} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Transactions List */}
      <div className="rounded-2xl bg-card border border-border overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-48">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <div className="divide-y divide-border">
            {filteredTransactions.map((transaction) => {
              const Icon = getIconForCategoryName(transaction.categoryName);
              const isIncome = transaction.amount > 0;
              const moodConfig = transaction.userMoodTag
                ? MOOD_TAG_CONFIG[transaction.userMoodTag as MoodTag]
                : null;
              const { date, time } = formatDateTime(
                transaction.transactionTime,
              );

              return (
                <div
                  key={transaction.transactionId}
                  className="flex items-center gap-4 p-4 hover:bg-secondary/50 transition-colors"
                >
                  <div
                    className={cn(
                      "w-12 h-12 rounded-xl flex items-center justify-center shrink-0",
                      isIncome ? "bg-primary/10" : "bg-secondary",
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5",
                        isIncome ? "text-primary" : "text-muted-foreground",
                      )}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-foreground truncate">
                        {transaction.merchant ||
                          transaction.description ||
                          "معاملة"}
                      </h3>
                      {moodConfig && (
                        <span
                          className={cn(
                            "text-xs px-2 py-0.5 rounded-full",
                            moodConfig.color,
                          )}
                        >
                          {moodConfig.labelAr}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {transaction.categoryName || "غير مصنف"}
                    </p>
                  </div>
                  <div className="text-left shrink-0">
                    <p
                      className={cn(
                        "font-semibold tabular-nums",
                        isIncome ? "text-primary" : "text-foreground",
                      )}
                    >
                      {isIncome ? "+" : ""}
                      {transaction.amount.toLocaleString()} ر.س
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {date} - {time}
                    </p>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="p-2 hover:bg-secondary rounded-lg transition-colors cursor-pointer">
                        <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="cursor-pointer"
                        onClick={() => openEditDialog(transaction)}
                      >
                        <Pencil className="h-4 w-4 ml-2" />
                        تعديل
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        className="text-destructive focus:bg-destructive/10 cursor-pointer"
                        onClick={async () => {
                          if (confirm("هل أنت متأكد من حذف هذه المعاملة؟")) {
                            try {
                              await transactionsApi.delete(transaction.transactionId);
                              setTransactions(transactions.filter(t => t.transactionId !== transaction.transactionId));
                            } catch (e) {
                              console.error("Failed to delete", e);
                            }
                          }
                        }}
                      >
                        <Trash2 className="h-4 w-4 ml-2" />
                        حذف
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {!loading && filteredTransactions.length === 0 && (
        <div className="text-center py-12">
          <ShoppingBag className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-foreground mb-2">
            لا توجد معاملات
          </h3>
          <p className="text-muted-foreground">
            لم يتم العثور على معاملات تطابق معايير البحث
          </p>
        </div>
      )}

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>تعديل المعاملة</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="amount">المبلغ (ر.س)</Label>
              <Input
                id="amount"
                type="number"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="merchant">التاجر / المصدر</Label>
              <Input
                id="merchant"
                value={editMerchant}
                onChange={(e) => setEditMerchant(e.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="date">التاريخ والوقت</Label>
              <Input
                id="date"
                type="datetime-local"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                onClick={(e) =>
                  "showPicker" in HTMLInputElement.prototype &&
                  e.currentTarget.showPicker()
                }
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="category">الفئة</Label>
              <Select value={editCategoryId} onValueChange={setEditCategoryId}>
                <SelectTrigger id="category">
                  <SelectValue placeholder="اختر الفئة" />
                </SelectTrigger>
                <SelectContent>
                  {mockCategories.map((cat) => (
                    <SelectItem key={cat.category_id} value={cat.category_id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="mood">الحالة المزاجية (Mood)</Label>
              <Select value={editMood} onValueChange={(v) => setEditMood(v as MoodTag)}>
                <SelectTrigger id="mood">
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">بدون حالة</SelectItem>
                  {Object.entries(MOOD_TAG_CONFIG).map(([id, config]) => (
                    <SelectItem key={id} value={id}>
                      {config.labelAr}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              disabled={isUpdating}
            >
              إلغاء
            </Button>
            <Button onClick={handleUpdate} disabled={isUpdating}>
              {isUpdating ? "جاري الحفظ..." : "حفظ التغييرات"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
