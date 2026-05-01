"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Send, Bot, User, Loader2, RefreshCw, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { chatApi, type ApiChatMessage } from "@/lib/api";
import { getUserId } from "@/lib/auth";

// Stable session for this browser tab
const SESSION_ID =
  typeof window !== "undefined"
    ? (sessionStorage.getItem("chat_session") ??
      (() => {
        const id = crypto.randomUUID();
        sessionStorage.setItem("chat_session", id);
        return id;
      })())
    : "static-session";

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  time: string;
}

function apiToMsg(m: ApiChatMessage): Msg {
  const diff = Date.now() - new Date(m.createdAt).getTime();
  const mins = Math.floor(diff / 60000);
  const timeLabel =
    mins < 1 ? "الآن" : mins < 60 ? `قبل ${mins} دقيقة` : `قبل ${Math.floor(mins / 60)} ساعة`;
  return { id: m.chatMessageId, role: m.role as Msg["role"], content: m.message, time: timeLabel };
}

const CANNED_RESPONSES = [
  "شكراً لمشاركتك! سأحلل سلوكك المالي وأعود إليك بنصائح مخصصة.",
  "هذا ملاحظة مهمة. بناءً على بيانات إنفاقك، يمكنني مساعدتك في وضع خطة أفضل.",
  "لاحظت نمطاً مثيراً للاهتمام في معاملاتك. هل تريد أن نتحدث عنه بالتفصيل؟",
  "نصيحتي: حاول تتبع مشاعرك قبل كل عملية شراء. هذا يساعد كثيراً في الوعي المالي.",
];
let cannedIdx = 0;

export function AiChatCard() {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [apiAvailable, setApiAvailable] = useState<boolean | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load chat history on mount
  useEffect(() => {
    const userId = getUserId();
    if (!userId) { setApiAvailable(false); return; }

    chatApi
      .getHistory(userId, SESSION_ID, 30)
      .then((data) => {
        setApiAvailable(true);
        if (data.length > 0) {
          setMessages(data.filter((m) => m.role !== "system").map(apiToMsg));
        }
      })
      .catch(() => {
        setApiAvailable(false);
      });
  }, []);

  // Auto-scroll
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  const handleSend = useCallback(async () => {
    if (!input.trim() || sending) return;
    const text = input.trim();
    const userId = getUserId();
    setInput("");
    setSending(true);

    const userMsg: Msg = {
      id: `tmp-${Date.now()}`,
      role: "user",
      content: text,
      time: "الآن",
    };
    setMessages((prev) => [...prev, userMsg]);

    try {
      if (apiAvailable && userId) {
        const saved = await chatApi.post({
          userId,
          role: "user",
          message: text,
          sessionId: SESSION_ID,
        });
        setMessages((prev) =>
          prev.map((m) => (m.id === userMsg.id ? apiToMsg(saved) : m))
        );

        const reply = CANNED_RESPONSES[cannedIdx++ % CANNED_RESPONSES.length];
        const savedReply = await chatApi.post({
          userId,
          role: "assistant",
          message: reply,
          sessionId: SESSION_ID,
        });
        setMessages((prev) => [...prev, apiToMsg(savedReply)]);
      } else {
        await new Promise((r) => setTimeout(r, 900));
        const reply = CANNED_RESPONSES[cannedIdx++ % CANNED_RESPONSES.length];
        setMessages((prev) => [
          ...prev,
          { id: `ai-${Date.now()}`, role: "assistant", content: reply, time: "الآن" },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: `err-${Date.now()}`, role: "assistant", content: "عذراً، حدث خطأ. حاول مرة أخرى.", time: "الآن" },
      ]);
    } finally {
      setSending(false);
    }
  }, [input, sending, apiAvailable]);

  const handleClear = async () => {
    const userId = getUserId();
    if (apiAvailable && userId) {
      await chatApi.clearSession(userId, SESSION_ID).catch(() => {});
    }
    setMessages([]);
  };

  return (
    <div className="rounded-2xl bg-card border border-border shadow-sm flex flex-col h-[640px]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-card" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-foreground">المساعد المالي الذكي</h2>
            <p className="text-[11px] text-emerald-500 font-medium">
              {apiAvailable === null ? "جاري الاتصال..." : apiAvailable ? "متصل" : "وضع تجريبي"}
            </p>
          </div>
        </div>
        <button
          onClick={handleClear}
          title="مسح المحادثة"
          className="p-1.5 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
        >
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {messages.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center py-8">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Bot className="h-6 w-6 text-primary" />
            </div>
            <p className="text-sm font-medium text-foreground">مرحباً! كيف يمكنني مساعدتك؟</p>
            <p className="text-xs text-muted-foreground max-w-[200px]">اسألني عن إنفاقك، أهدافك، أو أي نصيحة مالية</p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn("flex gap-2", msg.role === "user" ? "flex-row-reverse" : "flex-row")}
          >
            <div
              className={cn(
                "w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5",
                msg.role === "user"
                  ? "bg-primary/20"
                  : "bg-gradient-to-br from-primary to-primary/60"
              )}
            >
              {msg.role === "user" ? (
                <User className="h-3.5 w-3.5 text-primary" />
              ) : (
                <Bot className="h-3.5 w-3.5 text-white" />
              )}
            </div>

            <div
              className={cn(
                "max-w-[78%] rounded-2xl px-3.5 py-2.5",
                msg.role === "user"
                  ? "bg-primary text-primary-foreground rounded-tr-sm"
                  : "bg-secondary text-foreground rounded-tl-sm"
              )}
            >
              <p className="text-sm leading-relaxed">{msg.content}</p>
              <p
                className={cn(
                  "text-[10px] mt-1",
                  msg.role === "user" ? "text-primary-foreground/60" : "text-muted-foreground"
                )}
              >
                {msg.time}
              </p>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {sending && (
          <div className="flex gap-2">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shrink-0">
              <Bot className="h-3.5 w-3.5 text-white" />
            </div>
            <div className="bg-secondary rounded-2xl rounded-tl-sm px-4 py-3">
              <div className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-3 border-t border-border">
        <div className="flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder="اكتب رسالتك..."
            disabled={sending}
            className="flex-1 bg-secondary/60 rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground border border-transparent focus:outline-none focus:border-primary/40 focus:ring-0 disabled:opacity-50"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || sending}
            className="w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          >
            {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}
