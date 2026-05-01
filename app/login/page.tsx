"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Mail, Lock, Loader2, AlertCircle } from "lucide-react";
import { authApi } from "@/lib/api";
import { saveUser } from "@/lib/auth";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      let res;
      try {
        res = await authApi.login(email, password);
      } catch (err) {
        res = { success: false, message: "Invalid credentials" };
      }

      // Auto-register for demo purposes if login fails
      if (!res.success) {
        const firstName = email.split("@")[0];
        try {
          const registerRes = await authApi.register({
            firstName,
            lastName: "Demo",
            email,
            password,
          });
          if (registerRes.success || registerRes.user) {
            // Attempt login again
            res = await authApi.login(email, password);
          } else {
            setError(registerRes.message || "بيانات غير صحيحة");
            setLoading(false);
            return;
          }
        } catch (err) {
          setError("بيانات غير صحيحة أو مسجلة مسبقاً بكلمة مرور مختلفة.");
          setLoading(false);
          return;
        }
      }

      if (res.success && res.user) {
        saveUser({
          userId: res.user.userId,
          firstName: res.user.firstName,
          lastName: res.user.lastName,
          email: res.user.email,
          preferredCurrency: res.user.preferredCurrency,
          timezone: res.user.timezone ?? null,
          createdAt: res.user.createdAt,
        });
        router.push("/dashboard");
      } else {
        setError(res?.message || "بيانات غير صحيحة");
      }
    } catch (err) {
      setError("تعذر الاتصال بالخادم. تأكد من تشغيل API.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen flex flex-row-reverse">
      {/* Form side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 mb-12">
            <Image
              src="/images/logo.png"
              alt="مالوجي"
              width={150}
              height={150}
              className="h-[150px] w-[150px] object-contain"
              priority
            />
          </Link>

          <h1 className="text-3xl font-bold text-foreground mb-2">
            مرحباً بعودتك
          </h1>
          <p className="text-muted-foreground mb-8">
            سجّل دخولك لمتابعة رحلتك نحو الوعي المالي
          </p>

          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 text-sm">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-sm font-medium text-foreground"
              >
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="أدخل بريدك الإلكتروني"
                  className="w-full pr-12 pl-4 py-4 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-foreground"
              >
                كلمة المرور
              </label>
              <div className="relative">
                <Lock className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  className="w-full pr-12 pl-12 py-4 rounded-xl border border-input bg-background text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  required
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-input text-primary focus:ring-primary"
                />
                <span className="text-sm text-muted-foreground">تذكرني</span>
              </label>
              <Link href="#" className="text-sm text-primary hover:underline">
                نسيت كلمة المرور؟
              </Link>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري تسجيل الدخول...
                </>
              ) : (
                "تسجيل الدخول"
              )}
            </button>
          </form>

          {/* Sign Up Link */}
          <p className="text-center mt-8 text-muted-foreground">
            ليس لديك حساب؟{" "}
            <Link
              href="/signup"
              className="text-primary font-medium hover:underline"
            >
              إنشاء حساب جديد
            </Link>
          </p>
        </div>
      </div>

      {/* Illustration side */}
      <div className="hidden lg:flex w-1/2 bg-secondary/30 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center opacity-30">
          <Image
            src="/images/blob.svg"
            alt=""
            width={800}
            height={800}
            className="object-contain"
          />
        </div>
        <div className="relative z-10 text-center">
          <Image
            src="/login.png"
            alt="إدارة المال الذكية"
            width={600}
            height={600}
            className="mx-auto mb-8"
          />
          <h2 className="text-2xl font-bold text-foreground mb-4">
            ابدأ رحلة التغيير
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            سجّل دخولك واستمر في رحلتك نحو فهم أعمق لعلاقتك بالمال
          </p>
        </div>
      </div>
    </main>
  );
}
