"use client";

import Link from "next/link";
import { useState } from "react";
import { CursorButton } from "./cursor-button";
import { Menu, X } from "lucide-react";
import Image from "next/image";

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 right-0 left-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/images/logo.png"
              alt="سلام هك"
              width={150}
              height={150}
              className="h-[150px] w-[150px] object-contain"
              priority
            />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="#services"
              className="text-foreground/80 hover:text-primary transition-colors font-medium"
            >
              خدماتنا
            </Link>
            <Link
              href="#how-it-works"
              className="text-foreground/80 hover:text-primary transition-colors font-medium"
            >
              كيف نعمل
            </Link>
            <Link
              href="#about"
              className="text-foreground/80 hover:text-primary transition-colors font-medium"
            >
              من نحن
            </Link>
          </nav>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <Link href="/login">
              <CursorButton variant="outline" className="px-6 py-2 text-base">
                تسجيل الدخول
              </CursorButton>
            </Link>
            <Link href="/signup">
              <CursorButton variant="primary" className="px-6 py-2 text-base">
                إنشاء حساب
              </CursorButton>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-foreground"
          >
            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border">
            <nav className="flex flex-col gap-4">
              <Link
                href="#services"
                className="text-foreground/80 hover:text-primary transition-colors font-medium py-2"
              >
                خدماتنا
              </Link>
              <Link
                href="#how-it-works"
                className="text-foreground/80 hover:text-primary transition-colors font-medium py-2"
              >
                كيف نعمل
              </Link>
              <Link
                href="#about"
                className="text-foreground/80 hover:text-primary transition-colors font-medium py-2"
              >
                من نحن
              </Link>
              <div className="flex flex-col gap-2 pt-4">
                <Link href="/login">
                  <CursorButton
                    variant="outline"
                    className="w-full py-3 text-base"
                  >
                    تسجيل الدخول
                  </CursorButton>
                </Link>
                <Link href="/signup">
                  <CursorButton
                    variant="primary"
                    className="w-full py-3 text-base"
                  >
                    إنشاء حساب
                  </CursorButton>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
