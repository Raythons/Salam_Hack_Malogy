"use client"

import { useRef, useEffect } from "react"
import Image from "next/image"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { CursorButton } from "./cursor-button"

gsap.registerPlugin(ScrollTrigger)

export function HeroSection() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const moneyContainerRef = useRef<HTMLDivElement>(null)
  const moneyRefs = useRef<(HTMLDivElement | null)[]>([])

  useEffect(() => {
    const section = sectionRef.current
    const moneyContainer = moneyContainerRef.current
    if (!section || !moneyContainer) return

    // Check if mobile
    const isMobile = window.innerWidth < 768

    // Set initial positions for all money icons - off-screen left
    // Starting from far left (negative value to be completely off-screen)
    moneyRefs.current.forEach((money, index) => {
      if (!money) return
      gsap.set(money, {
        x: isMobile ? -150 : -200,
        opacity: 0,
      })

      // Fade in then start wobble
      gsap.to(money, { opacity: 1, duration: 0.3, delay: index * 0.1 })

      // Continuous wobble animation for flying effect (up-down floating motion)
      gsap.to(money, {
        y: "+=25",
        rotation: 10,
        duration: 0.5 + index * 0.1,
        ease: "sine.inOut",
        yoyo: true,
        repeat: -1,
      })
    })

    // Create main timeline with PIN - screen stays pinned until animation completes
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: isMobile ? "+=150%" : "+=200%", // How long to pin (scroll distance)
        pin: true, // PIN the section
        scrub: 1, // Smooth scrubbing
        anticipatePin: 1,
      },
    })

    // Get the actual viewport width for accurate calculation
    const viewportWidth = window.innerWidth

    // Calculate end position: full viewport width + 300px buffer to go completely off-screen right
    // Since elements start at left:0, we need to move them the full viewport width + extra
    const endX = viewportWidth + 300

    // Animate each money icon from left to right with stagger
    moneyRefs.current.forEach((money, index) => {
      if (!money) return

      const startTime = index * 0.12 // Stagger start times

      tl.to(
        money,
        {
          x: endX,
          ease: "power1.inOut",
          duration: 1,
        },
        startTime
      )
    })

    // Handle resize
    const handleResize = () => {
      ScrollTrigger.refresh()
    }
    window.addEventListener("resize", handleResize)

    return () => {
      window.removeEventListener("resize", handleResize)
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill())
      gsap.killTweensOf(moneyRefs.current)
    }
  }, [])

  return (
    <section ref={sectionRef} className="relative min-h-screen flex flex-col justify-center py-10 overflow-x-clip">
      {/* Money Icons that scroll from left to right */}
      <div ref={moneyContainerRef} className="absolute inset-0 pointer-events-none z-20">
        {/* Money Icon 1 - Top */}
        <div
          ref={(el) => { moneyRefs.current[0] = el }}
          className="absolute top-[20%] left-0 w-20 h-20 md:w-28 md:h-28"
          style={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/30 to-transparent rounded-full blur-2xl scale-[3] -z-10" />
          <Image
            src="/images/money-wings.png"
            alt=""
            fill
            className="object-contain drop-shadow-lg"
          />
        </div>

        {/* Money Icon 2 - Middle */}
        <div
          ref={(el) => { moneyRefs.current[1] = el }}
          className="absolute top-[40%] left-0 w-24 h-24 md:w-32 md:h-32"
          style={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/30 to-transparent rounded-full blur-2xl scale-[3] -z-10" />
          <Image
            src="/images/money-wings.png"
            alt=""
            fill
            className="object-contain drop-shadow-lg"
          />
        </div>

        {/* Money Icon 3 - Bottom */}
        <div
          ref={(el) => { moneyRefs.current[2] = el }}
          className="absolute top-[60%] left-0 w-16 h-16 md:w-24 md:h-24"
          style={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/30 to-transparent rounded-full blur-2xl scale-[3] -z-10" />
          <Image
            src="/images/money-wings.png"
            alt=""
            fill
            className="object-contain drop-shadow-lg"
          />
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-7xl">
        <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-16">
          {/* Text Content - Right Side for RTL with Blob */}
          <div className="w-full lg:w-[52%] relative order-2 lg:order-1">
            {/* Green Blob Behind Text */}
            <div className="absolute -top-10 -right-10 w-[500px] h-[500px] opacity-30 pointer-events-none">
              <Image
                src="/images/blob.svg"
                alt=""
                fill
                className="object-contain"
              />
            </div>

            <div className="relative z-10">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6 text-balance">
                اكتشف علاقتك الحقيقية
                <span className="text-primary"> بالمال</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed mb-8 max-w-xl">
                منصة ذكية تعيد تعريف إدارة المال الشخصي من خلال فهم الإنسان قبل الأرقام. 
                نحلل العلاقة بين حالتك النفسية وسلوك إنفاقك لنقدم لك حلولاً مخصصة تعالج جذور المشكلة.
              </p>
              <div className="flex flex-wrap gap-4">
                <CursorButton variant="primary">
                  ابدأ رحلتك الآن
                </CursorButton>
                <CursorButton variant="outline">
                  تعرف على المزيد
                </CursorButton>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-8 mt-12 pt-8 border-t border-border">
                <div>
                  <p className="text-3xl font-bold text-primary tabular-nums">10K+</p>
                  <p className="text-muted-foreground text-sm">مستخدم نشط</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary tabular-nums">95%</p>
                  <p className="text-muted-foreground text-sm">نسبة الرضا</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-primary tabular-nums">500+</p>
                  <p className="text-muted-foreground text-sm">جلسة تفاعلية</p>
                </div>
              </div>
            </div>
          </div>

          {/* Illustration - Left Side for RTL */}
          <div className="w-full lg:w-[48%] flex justify-center order-1 lg:order-2">
            <div className="relative w-full max-w-[480px]">
              <Image
                src="/images/hero-illustration.png"
                alt="شخص يدير أمواله بذكاء"
                width={480}
                height={420}
                className="relative z-10 object-contain"
                style={{ width: "100%", height: "auto" }}
                priority
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
