"use client"

import { useState } from "react"
import { 
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  CreditCard,
  HelpCircle,
  ChevronLeft,
  Wallet
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { mockUser, mockIncomeProfiles } from "@/lib/mock-data"
import type { User as UserType, IncomeProfile } from "@/lib/types"

const settingsSections = [
  { id: "profile", title: "الملف الشخصي", icon: User },
  { id: "income", title: "مصادر الدخل", icon: Wallet },
  { id: "notifications", title: "الإشعارات", icon: Bell },
  { id: "privacy", title: "الخصوصية والأمان", icon: Shield },
  { id: "appearance", title: "المظهر", icon: Palette },
  { id: "language", title: "اللغة والمنطقة", icon: Globe },
  { id: "billing", title: "الفواتير والاشتراك", icon: CreditCard },
  { id: "help", title: "المساعدة والدعم", icon: HelpCircle },
]

// Frequency labels
const frequencyLabels: Record<string, string> = {
  daily: 'يومي',
  weekly: 'أسبوعي',
  'bi-weekly': 'نصف شهري',
  monthly: 'شهري',
  yearly: 'سنوي',
}

export default function SettingsPage() {
  const [activeSection, setActiveSection] = useState("profile")
  
  // In a real app, this would come from an API call
  const user = mockUser
  const incomeProfiles = mockIncomeProfiles
  
  const [formData, setFormData] = useState({
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    preferred_currency: user.preferred_currency,
    timezone: user.timezone,
  })

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    weeklyReport: true,
    goalReminders: true,
    spendingAlerts: true,
    behaviorInsights: true,
  })

  return (
    <div className="flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">الإعدادات</h1>
        <p className="text-muted-foreground">إدارة حسابك وتفضيلاتك</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <div className="rounded-2xl bg-card border border-border p-2">
            <nav className="flex flex-col gap-1">
              {settingsSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                    activeSection === section.id
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <section.icon className="h-5 w-5" />
                    {section.title}
                  </div>
                  <ChevronLeft className="h-4 w-4" />
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeSection === "profile" && (
            <div className="rounded-2xl bg-card border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-6">الملف الشخصي</h2>
              
              <div className="flex items-center gap-6 mb-8">
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary">
                    {formData.first_name.charAt(0)}
                  </span>
                </div>
                <div>
                  <Button variant="outline" size="sm">تغيير الصورة</Button>
                  <p className="text-xs text-muted-foreground mt-2">JPG, PNG بحد أقصى 2MB</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="first_name">الاسم الأول</Label>
                  <Input 
                    id="first_name" 
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="last_name">الاسم الأخير</Label>
                  <Input 
                    id="last_name" 
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="email">البريد الإلكتروني</Label>
                  <Input 
                    id="email" 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="preferred_currency">العملة المفضلة</Label>
                  <Select 
                    value={formData.preferred_currency}
                    onValueChange={(value) => setFormData({ ...formData, preferred_currency: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SAR">ريال سعودي (SAR)</SelectItem>
                      <SelectItem value="USD">دولار أمريكي (USD)</SelectItem>
                      <SelectItem value="EUR">يورو (EUR)</SelectItem>
                      <SelectItem value="AED">درهم إماراتي (AED)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end mt-6">
                <Button>حفظ التغييرات</Button>
              </div>
            </div>
          )}

          {activeSection === "income" && (
            <div className="rounded-2xl bg-card border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-foreground">مصادر الدخل</h2>
                <Button size="sm">إضافة مصدر دخل</Button>
              </div>
              
              <div className="flex flex-col gap-4">
                {incomeProfiles.map((profile) => (
                  <div 
                    key={profile.income_profile_id}
                    className="flex items-center justify-between p-4 rounded-xl bg-secondary/50 border border-border"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Wallet className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{profile.source_name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {profile.default_amount.toLocaleString()} ر.س - {frequencyLabels[profile.frequency]}
                          {profile.payday_day && ` (يوم ${profile.payday_day})`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        profile.is_active 
                          ? "bg-primary/10 text-primary" 
                          : "bg-secondary text-muted-foreground"
                      }`}>
                        {profile.is_active ? "نشط" : "غير نشط"}
                      </span>
                      <Button variant="outline" size="sm">تعديل</Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeSection === "notifications" && (
            <div className="rounded-2xl bg-card border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-6">إعدادات الإشعارات</h2>
              
              <div className="flex flex-col gap-6">
                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50">
                  <div>
                    <h3 className="font-medium text-foreground">إشعارات البريد الإلكتروني</h3>
                    <p className="text-sm text-muted-foreground">استلام التحديثات عبر البريد</p>
                  </div>
                  <Switch 
                    checked={notifications.email}
                    onCheckedChange={(checked) => setNotifications({...notifications, email: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50">
                  <div>
                    <h3 className="font-medium text-foreground">الإشعارات الفورية</h3>
                    <p className="text-sm text-muted-foreground">إشعارات على جهازك</p>
                  </div>
                  <Switch 
                    checked={notifications.push}
                    onCheckedChange={(checked) => setNotifications({...notifications, push: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50">
                  <div>
                    <h3 className="font-medium text-foreground">التقرير الأسبوعي</h3>
                    <p className="text-sm text-muted-foreground">ملخص إنفاقك كل أسبوع (من financial_snapshots)</p>
                  </div>
                  <Switch 
                    checked={notifications.weeklyReport}
                    onCheckedChange={(checked) => setNotifications({...notifications, weeklyReport: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50">
                  <div>
                    <h3 className="font-medium text-foreground">تذكيرات الأهداف</h3>
                    <p className="text-sm text-muted-foreground">تذكير بأهدافك المالية من goals</p>
                  </div>
                  <Switch 
                    checked={notifications.goalReminders}
                    onCheckedChange={(checked) => setNotifications({...notifications, goalReminders: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50">
                  <div>
                    <h3 className="font-medium text-foreground">تنبيهات الإنفاق</h3>
                    <p className="text-sm text-muted-foreground">عند تجاوز حد معين أو اكتشاف نمط سلوكي</p>
                  </div>
                  <Switch 
                    checked={notifications.spendingAlerts}
                    onCheckedChange={(checked) => setNotifications({...notifications, spendingAlerts: checked})}
                  />
                </div>

                <div className="flex items-center justify-between p-4 rounded-xl bg-secondary/50">
                  <div>
                    <h3 className="font-medium text-foreground">الرؤى السلوكية</h3>
                    <p className="text-sm text-muted-foreground">إشعارات من behavior_patterns و insights</p>
                  </div>
                  <Switch 
                    checked={notifications.behaviorInsights}
                    onCheckedChange={(checked) => setNotifications({...notifications, behaviorInsights: checked})}
                  />
                </div>
              </div>
            </div>
          )}

          {activeSection === "appearance" && (
            <div className="rounded-2xl bg-card border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-6">المظهر</h2>
              
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label>السمة</Label>
                  <Select defaultValue="light">
                    <SelectTrigger className="w-full md:w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="light">فاتح</SelectItem>
                      <SelectItem value="dark">داكن</SelectItem>
                      <SelectItem value="system">حسب النظام</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label>حجم الخط</Label>
                  <Select defaultValue="medium">
                    <SelectTrigger className="w-full md:w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">صغير</SelectItem>
                      <SelectItem value="medium">متوسط</SelectItem>
                      <SelectItem value="large">كبير</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {activeSection === "language" && (
            <div className="rounded-2xl bg-card border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-6">اللغة والمنطقة</h2>
              
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label>اللغة</Label>
                  <Select defaultValue="ar">
                    <SelectTrigger className="w-full md:w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ar">العربية</SelectItem>
                      <SelectItem value="en">English</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label>العملة</Label>
                  <Select 
                    value={formData.preferred_currency}
                    onValueChange={(value) => setFormData({ ...formData, preferred_currency: value })}
                  >
                    <SelectTrigger className="w-full md:w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SAR">ريال سعودي (ر.س)</SelectItem>
                      <SelectItem value="USD">دولار أمريكي ($)</SelectItem>
                      <SelectItem value="EUR">يورو (&euro;)</SelectItem>
                      <SelectItem value="AED">درهم إماراتي (د.إ)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label>المنطقة الزمنية</Label>
                  <Select 
                    value={formData.timezone}
                    onValueChange={(value) => setFormData({ ...formData, timezone: value })}
                  >
                    <SelectTrigger className="w-full md:w-[250px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Asia/Riyadh">الرياض (GMT+3)</SelectItem>
                      <SelectItem value="Asia/Dubai">دبي (GMT+4)</SelectItem>
                      <SelectItem value="Africa/Cairo">القاهرة (GMT+2)</SelectItem>
                      <SelectItem value="Europe/London">لندن (GMT+0)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {(activeSection === "privacy" || activeSection === "billing" || activeSection === "help") && (
            <div className="rounded-2xl bg-card border border-border p-6">
              <h2 className="text-xl font-bold text-foreground mb-6">
                {settingsSections.find(s => s.id === activeSection)?.title}
              </h2>
              <p className="text-muted-foreground">هذا القسم قيد التطوير...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
