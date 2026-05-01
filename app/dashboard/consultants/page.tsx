"use client"

import Image from "next/image"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Star, DollarSign, Clock, MessageSquare } from "lucide-react"

const consultants = [
  {
    id: 1,
    name: "سارة العمودي",
    type: "استشاري مالي",
    description: "متخصصة في التخطيط المالي الاستراتيجي وإدارة الديون. خبرة 10 سنوات في مساعدة الأفراد على تحقيق الاستقلال المالي.",
    price: 350,
    rating: 4.9,
    reviews: 124,
    image: "/ttttt.jpg",
    tags: ["ميزانية", "استثمار", "ديون"],
    color: "blue",
  },
  {
    id: 2,
    name: "د. خالد منصور",
    type: "استشاري نفسي مالي",
    description: "يساعدك على فهم علاقتك العاطفية بالمال وعلاج عادات الإنفاق الاندفاعي المرتبطة بالتوتر والضغوط النفسية.",
    price: 450,
    rating: 5.0,
    reviews: 89,
    image: "/ttttt.jpg",
    tags: ["سلوك", "عادات", "وعي"],
    color: "purple",
  },
  {
    id: 3,
    name: "ليلى القاسم",
    type: "خبير مالي وسلوكي (شامل)",
    description: "تجمع بين الأرقام وعلم النفس لتقديم خطة حياة مالية متكاملة تضمن لك الراحة النفسية والاستقرار المادي في آن واحد.",
    price: 600,
    rating: 4.8,
    reviews: 215,
    image: "/ttttt.jpg",
    tags: ["شامل", "نمط حياة", "تخطيط"],
    color: "emerald",
  },
]

export default function ConsultantsPage() {
  return (
    <div className="p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold tracking-tight">جلسات الاستشارة</h1>
        <p className="text-muted-foreground">تحدث مع خبراء متخصصين لفهم أعمق لحالتك المالية والسلوكية.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {consultants.map((c) => (
          <Card key={c.id} className="overflow-hidden flex flex-col hover:shadow-xl transition-all duration-300 border-primary/10 group">
            <CardHeader className="p-0">
              <div className="relative h-48 w-full bg-muted/50 p-4">
                <Image
                  src={c.image}
                  alt={c.name}
                  fill
                  className="object-contain p-2 group-hover:scale-110 transition-transform duration-500"
                />
              </div>
            </CardHeader>
            <CardContent className="p-6 flex-1 space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <Badge variant="outline" className="mb-2 text-primary border-primary/20 bg-primary/5">
                    {c.type}
                  </Badge>
                  <CardTitle className="text-xl font-bold">{c.name}</CardTitle>
                  <div className="flex items-center gap-1 mt-1 text-yellow-500">

                    <Star className="w-4 h-4 fill-current" />
                    <span className="text-sm font-medium text-foreground">{c.rating}</span>
                    <span className="text-xs text-muted-foreground">({c.reviews} مراجعة)</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-primary">{c.price}</div>
                  <div className="text-xs text-muted-foreground">ريال / ساعة</div>
                </div>
              </div>
              
              <CardDescription className="text-sm leading-relaxed text-foreground/80">
                {c.description}
              </CardDescription>

              <div className="flex flex-wrap gap-2 pt-2">
                {c.tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="text-[10px] font-normal uppercase tracking-wider">
                    {tag}
                  </Badge>
                ))}
              </div>
            </CardContent>
            <CardFooter className="p-6 pt-0 flex gap-3">
              <Button className="flex-1 gap-2">
                <Clock className="w-4 h-4" />
                حجز جلسة
              </Button>
              <Button variant="outline" className="px-3">
                <MessageSquare className="w-4 h-4" />
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  )
}
