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
    <div className="fixed right-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 md:right-6 md:bottom-[max(1.5rem,env(safe-area-inset-bottom))]">
      <AnimatePresence>
        {isOpen && (
          <motion.section
            aria-label="Чат с ИИ-ассистентом автосервиса"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[500px] w-[calc(100vw-2rem)] max-w-[400px] flex-col overflow-hidden rounded-[4px] border border-[#877E6F]/60 bg-[#EEE7DD] text-[#373026] shadow-[0_20px_54px_rgba(17,27,19,0.45)]"
          >
            <div className="flex items-center justify-between border-b border-[#F7FCF6]/10 bg-[#111B13] px-4 py-3.5 text-[#F7FCF6]">
              <div>
                <div className="font-serif text-[16px] tracking-[0.06em] uppercase">
                  Ассистент техцентра
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-[#C8C4BA]">
                  База знаний · Gemini 3.1 Flash Lite / Groq
                </div>
              </div>
              <button
                type="button"
                onClick={() => onToggle(false)}
                aria-label="Свернуть окно ассистента"
                className="inline-flex h-8 w-8 items-center justify-center rounded-[2px] text-[#C8C4BA] transition-colors duration-150 hover:bg-[#1C281F] hover:text-[#F7FCF6]"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5 border-b border-[#D9D3C5] bg-[#EDE6DC] px-3 py-2.5">
              {starterQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isSending}
                  onClick={() => void submitQuestion(q)}
                  className="rounded-[2px] border border-[#D9D3C5] bg-[#F4EFE7] px-2.5 py-1 text-left text-[11px] text-[#373026] transition-colors duration-150 hover:border-[#3E1012] disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <div
              ref={scrollContainerRef}
              className="flex-1 space-y-3 overflow-y-auto bg-[#EEE7DD] p-4"
            >
              <div className="flex flex-col items-start">
                <div className="max-w-[88%] rounded-[2px] border border-[#D9D3C5] bg-[#F4EFE7] px-3.5 py-2.5 text-[13px] leading-[1.55] text-[#373026]">
                  <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#877E6F]">
                    <Database
                      className="h-3 w-3 text-[#3E1012]"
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
                      className={`max-w-[88%] rounded-[2px] px-3.5 py-2.5 text-[13px] leading-[1.55] ${
                        isUser
                          ? "bg-[#3E1012] text-[#F7FCF6]"
                          : "border border-[#D9D3C5] bg-[#F4EFE7] text-[#373026]"
                      }`}
                    >
                      {!isUser && (
                        <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#877E6F]">
                          {message.source === "database" ? (
                            <Database
                              className="h-3 w-3 text-[#3E1012]"
                              strokeWidth={1.5}
                            />
                          ) : (
                            <Sparkles
                              className="h-3 w-3 text-[#3E1012]"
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
                            className="w-full rounded-[2px] border border-[#877E6F] bg-[#EEE7DD] p-2 text-[13px] text-[#373026] focus:border-[#3E1012] focus:outline-none"
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => void saveEdit(message.id)}
                              className="inline-flex h-7 items-center gap-1 rounded-[2px] bg-[#3E1012] px-2.5 text-[11px] font-medium text-[#F7FCF6] disabled:opacity-60"
                            >
                              <Check className="h-3 w-3" strokeWidth={1.5} />
                              <span>Сохранить</span>
                            </button>
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() => setEditingId(null)}
                              className="inline-flex h-7 items-center rounded-[2px] border border-[#C9C1B2] bg-[#EDE6DC] px-2 text-[11px] text-[#373026]"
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
                          className="inline-flex items-center gap-1 text-[11px] text-[#6E6659] transition-colors duration-150 hover:text-[#373026] disabled:opacity-50"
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
                          className="inline-flex items-center gap-1 text-[11px] text-[#6E6659] transition-colors duration-150 hover:text-[#991B1B] disabled:opacity-50"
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
                <div className="flex items-center gap-2 rounded-[2px] border border-[#D9D3C5] bg-[#F4EFE7] px-3.5 py-2.5 text-[12px] text-[#6E6659]">
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin text-[#3E1012]"
                    strokeWidth={1.5}
                  />
                  <span>Проверяю базу знаний и подбираю ответ...</span>
                </div>
              )}

              {errorText && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[2px] border border-[#991B1B]/35 bg-[#991B1B]/10 px-3 py-2.5 text-[12px] text-[#7F1D1D]"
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
              className="flex items-center gap-2 border-t border-[#D9D3C5] bg-[#EDE6DC] p-3"
            >
              <input
                data-testid="assistant-input"
                type="text"
                value={inputValue}
                disabled={isSending}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Задайте вопрос по ремонту или ценам"
                aria-label="Вопрос ассистенту"
                className="h-10 flex-1 rounded-[2px] border border-[#C9C1B2] bg-[#F4EFE7] px-3 text-[13px] text-[#373026] placeholder:text-[#877E6F] focus:border-[#3E1012] focus:outline-none disabled:opacity-60"
              />
              <button
                data-testid="assistant-send"
                type="submit"
                disabled={isSending}
                aria-label="Отправить вопрос"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[2px] bg-[#3E1012] text-[#F7FCF6] transition-colors duration-150 hover:bg-[#4D1D1F] disabled:opacity-60"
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
          className="inline-flex h-11 items-center gap-2.5 rounded-[2px] border border-[#B08C8C] bg-[#3E1012] px-4 text-[11px] font-medium uppercase tracking-[0.14em] text-[#F7FCF6] shadow-[0_10px_28px_rgba(17,27,19,0.38)] transition-colors duration-150 hover:bg-[#4D1D1F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B08C8C]"
        >
          <MessageSquare className="h-4 w-4 text-[#C8C4BA]" strokeWidth={1.5} />
          <span>{isOpen ? "Скрыть ассистента" : "ИИ-мастер"}</span>
        </button>
      </div>
    </div>
  );
}
