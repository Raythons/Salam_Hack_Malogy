"use client"

import { Check } from "lucide-react"

const tiers = [
  {
    name: "المراقب",
    id: "tier-observer",
    href: "#",
    priceMonthly: "مجاناً",
    description: "بداية رحلتك نحو الوعي المالي السلوكي.",
    features: [
      "تتبع يدوي غير محدود للعمليات",
      "تحليل مزاجي أساسي (Mood Tags)",
      "لوحة بيانات مالية بسيطة",
      "مستشار ذكاء اصطناعي (محدود)",
    ],
    mostPopular: false,
  },
  {
    name: "الأخصائي",
    id: "tier-specialist",
    href: "#",
    priceMonthly: "$19",
    description: "تحليل عميق لأنماطك السلوكية مع تدريب شخصي.",
    features: [
      "كل مميزات باقة المراقب",
      "كشف تلقائي للأنماط (Patterns)",
      "تنبيهات ذكية عند الإنفاق العاطفي",
      "مستشار ذكاء اصطناعي متقدم 24/7",
      "تقارير نفسية مالية شهرية",
    ],
    mostPopular: true,
  },
  {
    name: "المعماري",
    id: "tier-architect",
    href: "#",
    priceMonthly: "$49",
    description: "السيطرة الكاملة على مستقبلك المالي والمهني.",
    features: [
      "كل مميزات باقة الأخصائي",
      "إدارة أهداف متعددة ومعقدة",
      "توقعات مالية قائمة على السلوك",
      "دعم فني ذو أولوية",
      "جلسة استشارية بشرية (ربع سنوية)",
    ],
    mostPopular: false,
  },
]

export function PricingSection() {
  return (
    <section className="relative py-24 overflow-hidden bg-background" id="pricing">
      {/* Background Orbs for Premium Look */}
      <div className="absolute top-0 right-0 -translate-y-1/2 translate-x-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl opacity-50" />
      <div className="absolute bottom-0 left-0 translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-accent/10 rounded-full blur-3xl opacity-50" />

      <div className="container relative px-4 mx-auto">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground mb-4">
            استثمر في وعيك المالي
          </h2>
          <p className="text-lg leading-8 text-muted-foreground">
            اختر الباقة التي تناسب تطلعاتك، وابدأ رحلة التغيير الحقيقي من الداخل قبل الأرقام.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 mt-12 sm:mt-16 lg:grid-cols-3 items-stretch">
          {tiers.map((tier) => (
            <div
              key={tier.id}
              className={`relative flex flex-col p-8 rounded-3xl transition-all duration-500 group ${
                tier.mostPopular 
                  ? "bg-card border-2 border-primary/50 shadow-2xl scale-105 z-10" 
                  : "bg-card/40 border border-border backdrop-blur-md hover:border-primary/40 hover:bg-card/60"
              }`}
            >
              {tier.mostPopular && (
                <div className="absolute top-0 px-4 py-1 text-xs font-semibold tracking-wide text-white transform -translate-x-1/2 -translate-y-1/2 bg-primary rounded-full left-1/2">
                  الأكثر طلباً
                </div>
              )}
              <div className="mb-8">
                <h3 className="text-xl font-bold text-foreground group-hover:text-primary transition-colors">{tier.name}</h3>
                <p className="mt-4 text-sm text-muted-foreground min-h-[40px]">{tier.description}</p>
                <div className="flex items-baseline mt-6 gap-x-1">
                  <span className="text-4xl font-bold tracking-tight text-foreground">{tier.priceMonthly}</span>
                  {tier.priceMonthly !== "مجاناً" && (
                    <span className="text-sm font-semibold text-muted-foreground">/شهرياً</span>
                  )}
                </div>
              </div>
              <ul className="flex-1 space-y-4 mb-8 text-sm leading-6 text-muted-foreground">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex gap-x-3">
                    <Check className="flex-none w-5 h-5 text-primary" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
              <a
                href={tier.href}
                className={`block px-6 py-4 text-sm font-semibold text-center rounded-xl transition-all duration-300 ${
                  tier.mostPopular
                    ? "bg-primary text-white shadow-lg shadow-primary/20 hover:bg-primary/90 hover:scale-[1.02]"
                    : "bg-secondary text-secondary-foreground hover:bg-secondary/80 border border-border hover:scale-[1.02]"
                }`}
              >
                ابدأ الآن
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
