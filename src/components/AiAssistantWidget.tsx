"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  AlertCircle,
  Check,
  Database,
  Loader2,
  MessageSquare,
  Pencil,
  Send,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import type { ChatMessageItem, QaItem } from "@/lib/default-content";

interface AiAssistantWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  qaEntries?: QaItem[];
}

const SESSION_STORAGE_KEY = "apex_assistant_session_id";

const DEFAULT_STARTER_QUESTIONS = [
  "Сколько стоит компьютерная диагностика?",
  "Какая гарантия предоставляется на работы?",
  "Где вы находитесь?",
];

function getOrCreateSessionId(): string {
  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (existing && existing.length >= 4) {
      return existing;
    }
    const created =
      typeof window.crypto?.randomUUID === "function"
        ? window.crypto.randomUUID()
        : `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    return `sess_${Date.now()}`;
  }
}

export function AiAssistantWidget({
  isOpen,
  onToggle,
  qaEntries = [],
}: AiAssistantWidgetProps) {
  const [sessionId, setSessionId] = useState<string>("");
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");
  const [busyMessageId, setBusyMessageId] = useState<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const starterQuestions =
    qaEntries.length > 0
      ? qaEntries.slice(0, 3).map((item) => item.question)
      : DEFAULT_STARTER_QUESTIONS;

  useEffect(() => {
    let cancelled = false;

    async function loadSessionHistory() {
      const resolvedSessionId = getOrCreateSessionId();
      if (cancelled) return;
      setSessionId(resolvedSessionId);

      try {
        const res = await fetch(
          `/api/assistant/messages?sessionId=${encodeURIComponent(
            resolvedSessionId
          )}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = (await res.json()) as { messages?: ChatMessageItem[] };
        if (!cancelled && Array.isArray(data.messages)) {
          setMessages(data.messages);
        }
      } catch {
        // Игнорируем временный сбой загрузки истории при первом рендере
      }
    }

    void loadSessionHistory();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (container && isOpen) {
      container.scrollTop = container.scrollHeight;
    }
  }, [messages, isOpen, isSending]);

  async function submitQuestion(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (!trimmed || isSending) return;

    const activeSessionId = sessionId || getOrCreateSessionId();
    if (!sessionId) {
      setSessionId(activeSessionId);
    }

    setErrorText(null);
    setIsSending(true);
    setInputValue("");

    try {
      const response = await fetch("/api/assistant/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: activeSessionId,
          question: trimmed,
        }),
      });

      const payload = (await response.json()) as {
        userMessage?: ChatMessageItem;
        assistantMessage?: ChatMessageItem;
        error?: string;
      };

      if (!response.ok) {
        if (payload.userMessage) {
          const userMsg = payload.userMessage;
          setMessages((prev) => [...prev, userMsg]);
        }
        setErrorText(
          payload.error || "Не удалось получить ответ. Попробуйте ещё раз."
        );
        return;
      }

      if (payload.userMessage && payload.assistantMessage) {
        const userMsg = payload.userMessage;
        const assistantMsg = payload.assistantMessage;
        setMessages((prev) => [...prev, userMsg, assistantMsg]);
      }
    } catch {
      setErrorText("Ошибка сети при обращении к ассистенту.");
    } finally {
      setIsSending(false);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitQuestion(inputValue);
  }

  function startEdit(message: ChatMessageItem) {
    setEditingId(message.id);
    setEditDraft(message.content);
    setErrorText(null);
  }

  async function saveEdit(id: number) {
    const cleaned = editDraft.trim();
    if (!cleaned || !sessionId) return;

    setBusyMessageId(id);
    setErrorText(null);
    try {
      const response = await fetch(`/api/assistant/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId,
          content: cleaned,
        }),
      });

      const payload = (await response.json()) as {
        message?: ChatMessageItem;
        error?: string;
      };

      if (!response.ok || !payload.message) {
        setErrorText(payload.error || "Не удалось обновить сообщение.");
        return;
      }

      const updatedMsg = payload.message;
      setMessages((prev) =>
        prev.map((m) => (m.id === id ? updatedMsg : m))
      );
      setEditingId(null);
      setEditDraft("");
    } catch {
      setErrorText("Ошибка при сохранении сообщения.");
    } finally {
      setBusyMessageId(null);
    }
  }

  async function deleteMessage(id: number) {
    if (!sessionId) return;

    setBusyMessageId(id);
    setErrorText(null);
    try {
      const response = await fetch(
        `/api/assistant/messages/${id}?sessionId=${encodeURIComponent(
          sessionId
        )}`,
        {
          method: "DELETE",
        }
      );

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        setErrorText(payload.error || "Не удалось удалить сообщение.");
        return;
      }

      setMessages((prev) => prev.filter((m) => m.id !== id));
      if (editingId === id) {
        setEditingId(null);
        setEditDraft("");
      }
    } catch {
      setErrorText("Ошибка при удалении сообщения.");
    } finally {
      setBusyMessageId(null);
    }
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 md:right-6 md:bottom-6">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            aria-label="Чат с ИИ-ассистентом автосервиса"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[500px] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#111113]/95 backdrop-blur-xl shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
          >
            <div className="flex items-center justify-between border-b border-white/10 bg-[#18181B] px-4 py-3.5 text-[#FAFAFA]">
              <div>
                <div className="text-[14px] font-medium">
                  Ассистент техцентра
                </div>
                <div className="mt-0.5 font-mono text-[11px] text-[#A1A1AA]">
                  База знаний · Gemini 3.1 Flash Lite / Groq
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Свернуть окно ассистента"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#A1A1AA] transition-colors duration-150 hover:bg-white/[0.08] hover:text-[#FAFAFA]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-white/8 bg-[#09090B]/70 px-3 py-2.5">
              {starterQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isSending}
                  onClick={() => void submitQuestion(q)}
                  className="rounded-lg border border-white/10 bg-[#18181B] px-2.5 py-1 text-left text-[12px] text-[#D4D4D8] transition-colors duration-150 hover:border-[#EA580C]/50 hover:text-[#FAFAFA] disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <div
              ref={scrollContainerRef}
              className="flex-1 space-y-3 overflow-y-auto p-4"
            >
              <div className="flex flex-col items-start">
                <div className="max-w-[88%] rounded-xl border border-white/10 bg-[#18181B] px-3.5 py-2.5 text-[13px] leading-[1.55] text-[#E4E4E7]">
                  <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA]">
                    <Database
                      className="h-3 w-3 text-[#EA580C]"
                      strokeWidth={1.5}
                    />
                    <span>База знаний</span>
                  </div>
                  <p>
                    Здравствуйте. Подскажу стоимость работ в сумах, сроки
                    ремонта и условия гарантии. Сначала проверяю ответы из
                    базы мастеров, а на новые вопросы отвечаю с помощью ИИ и
                    сохраняю в базу.
                  </p>
                </div>
              </div>

              {messages.map((message) => {
                const isUser = message.role === "user";
                const isEditing = editingId === message.id;
                const isBusy = busyMessageId === message.id;

                return (
                  <motion.div
                    key={message.id}
                    data-testid={`chat-message-${message.id}`}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className={`flex flex-col ${
                      isUser ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-xl px-3.5 py-2.5 text-[13px] leading-[1.55] ${
                        isUser
                          ? "bg-[#FAFAFA] text-[#09090B]"
                          : "border border-white/10 bg-[#18181B] text-[#E4E4E7]"
                      }`}
                    >
                      {!isUser && (
                        <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[11px] text-[#A1A1AA]">
                          {message.source === "database" ? (
                            <Database
                              className="h-3 w-3 text-[#EA580C]"
                              strokeWidth={1.5}
                            />
                          ) : (
                            <Sparkles
                              className="h-3 w-3 text-[#F97316]"
                              strokeWidth={1.5}
                            />
                          )}
                          <span>
                            {message.source === "database"
                              ? "База знаний"
                              : "ИИ · сохранено в базу"}
                          </span>
                        </div>
                      )}

                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            value={editDraft}
                            onChange={(e) => setEditDraft(e.target.value)}
                            rows={3}
                            aria-label="Редактировать текст сообщения"
                            className="w-full rounded-md border border-white/20 bg-[#09090B] p-2 text-[13px] text-[#FAFAFA] focus:border-[#EA580C] focus:outline-none"
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void saveEdit(message.id)}
                              className="inline-flex h-7 items-center gap-1 rounded-md bg-[#EA580C] px-2.5 text-[12px] font-medium text-white disabled:opacity-60"
                            >
                              <Check className="h-3 w-3" strokeWidth={1.5} />
                              <span>Сохранить</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setEditingId(null)}
                              className="inline-flex h-7 items-center rounded-md border border-white/15 bg-[#18181B] px-2 text-[12px] text-[#D4D4D8]"
                            >
                              Отмена
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="mt-1 flex items-center gap-2.5 px-1">
                        <button
                          type="button"
                          disabled={isBusy}
                          data-testid="edit-message-btn"
                          onClick={() => startEdit(message)}
                          aria-label="Редактировать сообщение"
                          className="inline-flex items-center gap-1 text-[11px] text-[#71717A] transition-colors duration-150 hover:text-[#FAFAFA] disabled:opacity-50"
                        >
                          <Pencil className="h-3 w-3" strokeWidth={1.5} />
                          <span>Изменить</span>
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          data-testid="delete-message-btn"
                          onClick={() => void deleteMessage(message.id)}
                          aria-label="Удалить сообщение"
                          className="inline-flex items-center gap-1 text-[11px] text-[#71717A] transition-colors duration-150 hover:text-[#F87171] disabled:opacity-50"
                        >
                          <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                          <span>Удалить</span>
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })}

              {isSending && (
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#18181B] px-3.5 py-2.5 text-[12px] text-[#A1A1AA]">
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin text-[#EA580C]"
                    strokeWidth={1.5}
                  />
                  <span>Проверяю базу знаний и подбираю ответ...</span>
                </div>
              )}

              {errorText && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#DC2626]/35 bg-[#DC2626]/10 px-3 py-2.5 text-[12px] text-[#FCA5A5]"
                >
                  <AlertCircle
                    className="mt-0.5 h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.5}
                  />
                  <span>{errorText}</span>
                </div>
              )}
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-[#18181B] p-3"
            >
              <input
                data-testid="assistant-input"
                type="text"
                value={inputValue}
                disabled={isSending}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Задайте вопрос по ремонту или ценам"
                aria-label="Вопрос ассистенту"
                className="h-10 flex-1 rounded-lg border border-white/12 bg-[#09090B] px-3 text-[13px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none disabled:opacity-60"
              />
              <button
                data-testid="assistant-send"
                type="submit"
                disabled={isSending}
                aria-label="Отправить вопрос"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EA580C] text-white transition-[background-color,transform] duration-150 hover:bg-[#C2410C] active:scale-[0.98] disabled:opacity-60"
              >
                <Send className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <div className="flex justify-end">
        <button
          type="button"
          data-testid="assistant-toggle"
          onClick={() => onToggle(!isOpen)}
          aria-expanded={isOpen}
          className="inline-flex h-12 items-center gap-2.5 rounded-xl border border-white/15 bg-[#111113]/95 px-4 text-[14px] font-medium text-[#FAFAFA] backdrop-blur-xl shadow-[0_12px_36px_rgba(0,0,0,0.55)] transition-[border-color,background-color,transform] duration-150 hover:border-[#EA580C]/60 hover:bg-[#18181B] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C]"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EA580C]/15 text-[#EA580C]">
            <MessageSquare className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <span>{isOpen ? "Скрыть ассистента" : "ИИ-мастер"}</span>
        </button>
      </div>
    </div>
  );
}
