"use client"

import { useState, useRef, useEffect } from "react"
import { Send, Sparkles, User, Bot, Brain, Target, TrendingUp, Lightbulb, RotateCcw } from "lucide-react"
import { cn } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { chatApi } from "@/lib/api"
import { getUserId } from "@/lib/auth"
import type { ChatRole } from "@/lib/types"

// Extended message type for UI with suggestions (suggestions might be extracted or static)
interface UIMessage {
  id: string
  role: ChatRole
  message: string
  created_at: string
  suggestions?: string[]
}

const quickActions = [
  {
    icon: Brain,
    label: "تحليل سلوكي",
    prompt: "حلل سلوكي المالي وأخبرني بالأنماط التي تلاحظها",
  },
  {
    icon: Target,
    label: "اقتراح أهداف",
    prompt: "اقترح لي أهدافاً مالية بناءً على وضعي الحالي",
  },
  {
    icon: TrendingUp,
    label: "نصائح توفير",
    prompt: "كيف يمكنني توفير المزيد من المال هذا الشهر؟",
  },
  {
    icon: Lightbulb,
    label: "رؤى مالية",
    prompt: "ما هي أهم الرؤى المالية التي يمكنك مشاركتها معي؟",
  },
]

export default function ChatPage() {
  const [messages, setMessages] = useState<UIMessage[]>([])
  const [inputValue, setInputValue] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [sessionId, setSessionId] = useState("11111111-1111-1111-1111-111111111111") // Using a default valid GUID for now
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    const userId = getUserId()
    if (!userId) return

    setIsTyping(true)
    chatApi.getHistory(userId, sessionId)
      .then(data => {
        if (data && data.length > 0) {
          const formatted = data.map(msg => ({
            id: msg.chatMessageId,
            role: msg.role as ChatRole,
            message: msg.message,
            created_at: msg.createdAt,
          }))
          setMessages(formatted)
        } else {
          // Add initial welcome message if no history
          setMessages([{
            id: Date.now().toString(),
            role: "assistant",
            message: `مرحباً! أنا مساعدك المالي الذكي. يمكنني مساعدتك في فهم سلوكك المالي وتقديم نصائح مخصصة لتحسين وضعك المالي. كيف يمكنني مساعدتك اليوم؟`,
            created_at: new Date().toISOString(),
          }])
        }
      })
      .catch(err => console.error("Failed to fetch chat history", err))
      .finally(() => setIsTyping(false))
  }, [sessionId])

  const handleSend = async (text?: string) => {
    const messageText = text || inputValue.trim()
    if (!messageText) return

    const userId = getUserId()
    if (!userId) return

    // Create user message
    const newMessage: UIMessage = {
      id: Date.now().toString(),
      role: "user",
      message: messageText,
      created_at: new Date().toISOString(),
    }

    setMessages((prev) => [...prev, newMessage])
    setInputValue("")
    setIsTyping(true)

    try {
      // Send to backend
      const response = await chatApi.post({
        userId,
        role: "user",
        message: messageText,
        sessionId,
      })

      // The backend returns the new message(s). Typically it returns the assistant's reply.
      if (response) {
        const aiResponse: UIMessage = {
          id: response.chatMessageId || (Date.now() + 1).toString(),
          role: "assistant",
          message: response.message,
          created_at: response.createdAt || new Date().toISOString(),
        }
        setMessages((prev) => [...prev, aiResponse])
      }
    } catch (error) {
      console.error("Failed to send message", error)
      // Optional: Add error message to chat
    } finally {
      setIsTyping(false)
    }
  }

  const handleReset = async () => {
    const userId = getUserId()
    if (!userId) return
    
    setIsTyping(true)
    try {
      await chatApi.clearSession(userId, sessionId)
      setMessages([{
        id: Date.now().toString(),
        role: "assistant",
        message: `مرحباً! أنا مساعدك المالي الذكي. يمكنني مساعدتك في فهم سلوكك المالي وتقديم نصائح مخصصة لتحسين وضعك المالي. كيف يمكنني مساعدتك اليوم؟`,
        created_at: new Date().toISOString(),
      }])
    } catch (error) {
      console.error("Failed to clear session", error)
    } finally {
      setIsTyping(false)
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <span className="absolute -bottom-1 -left-1 w-4 h-4 bg-chart-2 rounded-full border-2 border-background" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">المساعد المالي الذكي</h1>
            <p className="text-sm text-chart-2">متصل الآن - يحلل بياناتك</p>
          </div>
        </div>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" />
          محادثة جديدة
        </button>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 mb-4">
        {quickActions.map((action, index) => (
          <button
            key={index}
            onClick={() => handleSend(action.prompt)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/80 text-sm font-medium text-foreground transition-colors cursor-pointer"
          >
            <action.icon className="h-4 w-4 text-primary" />
            {action.label}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="flex-1 rounded-2xl bg-card border border-border shadow-sm flex flex-col overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {messages.map((msg) => (
            <div key={msg.id}>
              <div
                className={cn(
                  "flex gap-4",
                  msg.role === "user" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div
                  className={cn(
                    "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                    msg.role === "user"
                      ? "bg-primary/20"
                      : "bg-gradient-to-br from-primary to-accent"
                  )}
                >
                  {msg.role === "user" ? (
                    <User className="h-5 w-5 text-primary" />
                  ) : (
                    <Bot className="h-5 w-5 text-white" />
                  )}
                </div>
                <div
                  className={cn(
                    "max-w-[75%] rounded-2xl px-5 py-4",
                    msg.role === "user"
                      ? "bg-primary text-primary-foreground rounded-tr-none"
                      : "bg-secondary text-foreground rounded-tl-none"
                  )}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-line">{msg.message}</p>
                  <p
                    className={cn(
                      "text-[10px] mt-2",
                      msg.role === "user"
                        ? "text-primary-foreground/70"
                        : "text-muted-foreground"
                    )}
                  >
                    {new Date(msg.created_at).toLocaleTimeString("ar-SA", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              {/* Suggestions */}
              {msg.suggestions && msg.role === "assistant" && (
                <div className="flex flex-wrap gap-2 mt-3 mr-14">
                  {msg.suggestions.map((suggestion, index) => (
                    <button
                      key={index}
                      onClick={() => handleSend(suggestion)}
                      className="px-4 py-2 rounded-xl bg-primary/10 text-primary text-sm font-medium hover:bg-primary/20 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                <Bot className="h-5 w-5 text-white" />
              </div>
              <div className="bg-secondary rounded-2xl rounded-tl-none px-5 py-4">
                <div className="flex gap-1.5">
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-border bg-background/50">
          <div className="flex gap-3">
            <Input
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              placeholder="اكتب رسالتك هنا... أو اختر من الاقتراحات أعلاه"
              className="flex-1 h-12 bg-secondary/50 border-0 focus-visible:ring-primary text-base"
            />
            <button
              onClick={() => handleSend()}
              disabled={!inputValue.trim()}
              className="w-12 h-12 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
          <p className="text-[10px] text-muted-foreground text-center mt-2">
            المساعد الذكي يحلل بياناتك المالية لتقديم نصائح مخصصة. جميع المحادثات سرية ومحمية.
          </p>
        </div>
      </div>
    </div>
  )
}
