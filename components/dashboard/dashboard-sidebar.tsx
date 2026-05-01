"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import { cn } from "@/lib/utils";
import { clearUser } from "@/lib/auth";
import {
  LayoutDashboard,
  Target,
  MessageSquare,
  BarChart3,
  Brain,
  Settings,
  LogOut,
  Wallet,
  Plus,
  Users,
} from "lucide-react";

const navLinks = [
  { title: "لوحة التحكم", href: "/dashboard", icon: LayoutDashboard },
  { title: "المعاملات", href: "/dashboard/transactions", icon: Wallet },
  { title: "أهدافي", href: "/dashboard/goals", icon: Target },
  { title: "المحادثة الذكية", href: "/dashboard/chat", icon: MessageSquare },
  { title: "التحليلات", href: "/dashboard/analytics", icon: BarChart3 },
  { title: "الرؤى السلوكية", href: "/dashboard/insights", icon: Brain },
  { title: "الاستشاريين", href: "/dashboard/consultants", icon: Users },
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    clearUser();
    router.push("/login");
  };

  return (
    <aside className="fixed right-0 top-0 z-40 h-screen w-64 border-l border-border bg-card flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-3 h-16 px-5 border-b border-border shrink-0">
        <Image
          src="/images/logo.png"
          alt="سلام هك"
          width={150}
          height={150}
          className="h-[150px] w-[150px] object-contain"
          priority
        />
      </div>

      {/* Add Transaction */}
      <div className="px-4 pt-4 shrink-0">
        <Link
          href="/dashboard/transactions/add"
          className="flex items-center justify-center gap-2 w-full rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold hover:bg-primary/90 transition-colors shadow-sm"
        >
          <Plus className="h-4 w-4" />
          إضافة معاملة
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto">
        <p className="text-[10px] font-semibold text-muted-foreground px-3 mb-2 uppercase tracking-widest">
          القائمة
        </p>
        <ul className="flex flex-col gap-0.5">
          {navLinks.map((link) => {
            const isActive =
              link.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(link.href);

            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  )}
                >
                  <link.icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      isActive ? "text-primary-foreground" : ""
                    )}
                  />
                  {link.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom */}
      <div className="border-t border-border p-3 shrink-0 space-y-0.5">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-all"
        >
          <Settings className="h-4 w-4" />
          الإعدادات
        </Link>
        <button 
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-500/10 transition-all"
        >
          <LogOut className="h-4 w-4" />
          تسجيل الخروج
        </button>
      </div>
    </aside>
  );
}
