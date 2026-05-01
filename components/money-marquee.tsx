"use client";

import Image from "next/image";

const keywords = [
  { word: "وعي مالي", definition: "فهم واضح لعاداتك المالية اليومية وكيف تؤثر على أهدافك." },
  { word: "صحة مالية", definition: "توازن مستقر بين الدخل والمصروفات والالتزامات." },
  { word: "تحليل سلوكي", definition: "قراءة أنماط قراراتك المالية وربطها بالسياق النفسي." },
  { word: "شراء عاطفي", definition: "الشراء بدافع المشاعر وليس بدافع الحاجة الفعلية." },
  { word: "سلوك الإنفاق", definition: "الطريقة المتكررة التي تصرف بها أموالك عبر الوقت." },
  { word: "استقرار مالي", definition: "قدرة مستمرة على إدارة المال دون ضغط أو ارتباك." },
  { word: "تقارير عميقة", definition: "ملخصات دقيقة تكشف التفاصيل خلف أرقامك." },
  { word: "جلسات تفاعلية", definition: "تجربة موجهة تساعدك على الفهم والتطبيق خطوة بخطوة." },
  { word: "حلول مخصصة", definition: "اقتراحات مصممة حسب حالتك وأهدافك المالية." },
  { word: "فهم الإنسان", definition: "التركيز على سلوكك ودوافعك قبل التركيز على الأرقام." },
  { word: "تقنية مالية", definition: "استخدام أدوات ذكية لتبسيط إدارة المال الشخصي." },
  { word: "الحالة النفسية", definition: "تأثير المشاعر والضغط النفسي على قراراتك المالية." },
  { word: "إنفاق تحت الضغط", definition: "قرارات مالية سريعة تحدث أثناء التوتر أو القلق." },
  { word: "معالجة الجذور", definition: "حل المشكلة من سببها الحقيقي وليس من ظاهرها فقط." },
  { word: "تغيير حقيقي", definition: "تحسن مستدام في السلوك المالي على المدى الطويل." },
  { word: "ذكاء اصطناعي", definition: "تحليلات ذكية تقدم توصيات مالية أدق وأسرع." },
];

export function MoneyMarquee() {
  return (
    <div className="py-10 bg-muted border-y border-border overflow-x-hidden overflow-y-visible select-none" dir="ltr">
      {/* w-max + animate-marquee: moves the whole strip from 0 → -50%
          Two copies side by side = seamless infinite loop, never empty */}
      <div className="flex w-max animate-marquee">
        {[...keywords, ...keywords].map((item, i) => (
          <div
            key={i}
            className="group relative flex items-center gap-5 px-6 shrink-0 cursor-default overflow-visible"
            dir="rtl"
            tabIndex={0}
            aria-label={`${item.word}: ${item.definition}`}
          >
            <div className="flex items-center gap-5 transition-transform duration-300 group-hover:translate-x-1 group-focus-visible:translate-x-1">
              <div className="relative w-8 h-8 opacity-60 shrink-0 transition-opacity duration-300 group-hover:opacity-100">
                <Image 
                  src="/images/money.png" 
                  alt="" 
                  fill 
                  className="object-contain grayscale transition-all duration-300 group-hover:grayscale-0 group-hover:scale-110" 
                />
              </div>
              <span className="text-foreground/75 font-bold text-sm whitespace-nowrap transition-colors duration-300 group-hover:text-foreground group-focus-visible:text-foreground">
                {item.word}
              </span>
            </div>

            <div className="pointer-events-none absolute right-full top-1/2 z-50 mr-3 w-64 -translate-y-1/2 rounded-xl border border-border bg-background p-3 text-xs leading-relaxed text-foreground shadow-lg opacity-0 transition-all duration-300 group-hover:opacity-100 group-hover:mr-4 group-focus-visible:opacity-100 group-focus-visible:mr-4">
              {item.definition}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
