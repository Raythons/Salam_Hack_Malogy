"use client"

import { UserPlus, ClipboardList, LineChart, Lightbulb } from "lucide-react"
import Image from "next/image"


export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="my-10 py-10 bg-background">
      <div className="container mx-auto px-4 max-w-7xl">
        <div className="text-center mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">كيف نعمل</span>
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mt-2 mb-4">
            رحلتك نحو الوعي المالي
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          ثلاث خطوات بسيطة تأخذك من الفوضى المالية إلى الاستقرار والوعي
          </p>
        </div>

        <div className="relative mb-16">
          <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
            <Image
              src="/images/how_it_work.png"
              alt="كيف يعمل مالوجي"
              width={683}
              height={1024}
              className="h-auto w-full"
              priority
            />
          </div>
        </div>

      </div>
    </section>
  )
}
