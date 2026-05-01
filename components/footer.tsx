"use client";

import Link from "next/link";
import { Twitter, Instagram, Linkedin, Mail } from "lucide-react";
import Image from "next/image";

export function Footer() {
  return (
    <footer className="bg-foreground text-background py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <Image
                src="/images/logo.png"
                alt="مالوجي"
                width={150}
                height={150}
                className="h-[150px] w-[150px] object-contain"
              />
            </Link>
            <p className="text-background/70 leading-relaxed mb-6">
              منصة ذكية للصحة المالية والنفسية تعيد تعريف إدارة المال الشخصي
            </p>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Twitter className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Instagram className="w-5 h-5" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-background/10 flex items-center justify-center hover:bg-primary transition-colors"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-lg mb-4">روابط سريعة</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  href="#services"
                  className="text-background/70 hover:text-primary transition-colors"
                >
                  خدماتنا
                </Link>
              </li>
              <li>
                <Link
                  href="#how-it-works"
                  className="text-background/70 hover:text-primary transition-colors"
                >
                  كيف نعمل
                </Link>
              </li>
              <li>
                <Link
                  href="#about"
                  className="text-background/70 hover:text-primary transition-colors"
                >
                  من نحن
                </Link>
              </li>
              <li>
                <Link
                  href="/login"
                  className="text-background/70 hover:text-primary transition-colors"
                >
                  تسجيل الدخول
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="font-bold text-lg mb-4">الدعم</h4>
            <ul className="space-y-3">
              <li>
                <Link
                  href="#"
                  className="text-background/70 hover:text-primary transition-colors"
                >
                  الأسئلة الشائعة
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-background/70 hover:text-primary transition-colors"
                >
                  سياسة الخصوصية
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-background/70 hover:text-primary transition-colors"
                >
                  الشروط والأحكام
                </Link>
              </li>
              <li>
                <Link
                  href="#"
                  className="text-background/70 hover:text-primary transition-colors"
                >
                  تواصل معنا
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-bold text-lg mb-4">النشرة البريدية</h4>
            <p className="text-background/70 mb-4">
              اشترك لتصلك أحدث النصائح والمقالات المالية
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="بريدك الإلكتروني"
                className="flex-1 px-4 py-3 rounded-xl bg-background/10 border border-background/20 text-background placeholder:text-background/50 focus:outline-none focus:border-primary"
              />
              <button className="px-4 py-3 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors">
                <Mail className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div className="pt-8 border-t border-background/10 text-center">
          <p className="text-background/50">
            © 2026 وعي مالي. جميع الحقوق محفوظة.
          </p>
        </div>
      </div>
    </footer>
  );
}
