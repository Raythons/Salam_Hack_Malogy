"use client";

import {
  Brain,
  BarChart3,
  MessageSquareHeart,
  Target,
  Sparkles,
  Shield,
} from "lucide-react";

const services = [
  {
    icon: Brain,
    title: "تحليل السلوك المالي",
    description: "نحلل علاقتك النفسية بالمال ونكتشف الأنماط الخفية في إنفاقك",
  },
  {
    icon: BarChart3,
    title: "تقارير ذكية",
    description:
      "تقارير عميقة مدعومة بالذكاء الاصطناعي توضح أسباب سلوكك المالي",
  },
  {
    icon: MessageSquareHeart,
    title: "جلسات تفاعلية",
    description: "جلسات مخصصة مع خبراء لمساعدتك على فهم وتغيير عاداتك المالية",
  },
  {
    icon: Target,
    title: "أهداف مخصصة",
    description: "خطط مالية مصممة خصيصاً لك بناءً على احتياجاتك وأهدافك",
  },
  {
    icon: Sparkles,
    title: "ذكاء اصطناعي متقدم",
    description: "تقنيات متطورة لتحليل البيانات وتقديم توصيات دقيقة",
  },
  {
    icon: Shield,
    title: "خصوصية تامة",
    description: "بياناتك محمية بأعلى معايير الأمان والخصوصية",
  },
];

export function ServicesSection() {
  return (
    <section id="services" className="bg-white py-10 dark:bg-background">
      <div
        className="relative py-10 bg-cover bg-center bg-no-repeat bg-fixed shadow-[inset_0_0_40px_rgba(0,0,0,0.05)]"
        style={{ backgroundImage: "url('/services-bg.png')" }}
      >
      <div className="absolute inset-0 bg-foreground/5" />
      <div className="container relative z-10 mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16 relative">
          <span className="inline-block bg-background/80 backdrop-blur-sm px-3 py-1 rounded-full text-primary font-semibold text-sm uppercase tracking-wider shadow-sm mb-4">
            خدماتنا
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-4 drop-shadow-md">
            كيف نساعدك في رحلتك المالية؟
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto drop-shadow-md font-medium">
            مجموعة متكاملة من الأدوات والخدمات المصممة لمساعدتك على فهم وتحسين
            علاقتك بالمال
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {services.map((service, index) => (
            <div
              key={index}
              className="group p-8 rounded-2xl bg-background/95 backdrop-blur-sm border border-border shadow-md hover:border-primary/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                <service.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-3">
                {service.title}
              </h3>
              <p className="text-muted-foreground leading-relaxed">
                {service.description}
              </p>
            </div>
          ))}
        </div>
      </div>
      </div>
    </section>
  );
}
