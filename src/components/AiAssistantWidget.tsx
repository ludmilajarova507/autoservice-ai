"use client";

import { useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Database,
  MessageSquare,
  Pencil,
  Send,
  Trash2,
  X,
} from "lucide-react";
import {
  DEFAULT_QA_ENTRIES,
  type ChatMessageItem,
  type QaItem,
} from "@/lib/default-content";
import { normalizeQuestion } from "@/lib/normalize";

interface AiAssistantWidgetProps {
  isOpen: boolean;
  onToggle: (open: boolean) => void;
  qaEntries?: QaItem[];
}

const STARTER_QUESTIONS = [
  "Сколько стоит компьютерная диагностика?",
  "Какая гарантия предоставляется на работы?",
  "Где вы находитесь?",
];

function matchLocalQa(question: string, entries: QaItem[]): QaItem | null {
  const norm = normalizeQuestion(question);
  if (!norm) return null;

  const exact = entries.find(
    (item) => item.isActive && normalizeQuestion(item.question) === norm
  );
  if (exact) return exact;

  const tokens = norm.split(" ").filter((t) => t.length >= 3);
  if (tokens.length === 0) return null;

  let best: { item: QaItem; score: number } | null = null;
  for (const item of entries) {
    if (!item.isActive) continue;
    const haystack = normalizeQuestion(`${item.question} ${item.keywords}`);
    const hits = tokens.filter((token) => haystack.includes(token)).length;
    const score = hits / tokens.length;
    if (score >= 0.6 && (!best || score > best.score)) {
      best = { item, score };
    }
  }

  return best?.item ?? null;
}

export function AiAssistantWidget({
  isOpen,
  onToggle,
  qaEntries = DEFAULT_QA_ENTRIES,
}: AiAssistantWidgetProps) {
  const nextIdRef = useRef(2);
  const [messages, setMessages] = useState<ChatMessageItem[]>([
    {
      id: 1,
      sessionId: "preview",
      role: "assistant",
      content:
        "Здравствуйте. Подскажу стоимость работ в сумах, сроки ремонта и условия гарантии. Сначала проверяю ответы из базы мастеров, а на новые вопросы отвечаю с помощью ИИ.",
      source: "database",
      qaEntryId: null,
      createdAt: "2026-12-02T09:00:00.000Z",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState("");

  function submitQuestion(rawQuestion: string) {
    const trimmed = rawQuestion.trim();
    if (!trimmed) return;

    const userMsgId = nextIdRef.current++;
    const assistantMsgId = nextIdRef.current++;
    const timestamp = new Date().toISOString();

    const userMessage: ChatMessageItem = {
      id: userMsgId,
      sessionId: "preview",
      role: "user",
      content: trimmed,
      source: "user",
      qaEntryId: null,
      createdAt: timestamp,
    };

    const matched = matchLocalQa(trimmed, qaEntries);
    const assistantMessage: ChatMessageItem = matched
      ? {
          id: assistantMsgId,
          sessionId: "preview",
          role: "assistant",
          content: matched.answer,
          source: "database",
          qaEntryId: matched.id,
          createdAt: timestamp,
        }
      : {
          id: assistantMsgId,
          sessionId: "preview",
          role: "assistant",
          content: `По вашему вопросу «${trimmed}»: в рабочей версии после подключения Gemini 3.1 Flash Lite и Neon ответ формируется с учётом прайса в сумах и автоматически сохраняется в базу знаний. Для срочной записи звоните +998 71 200-42-18.`,
          source: "ai",
          qaEntryId: null,
          createdAt: timestamp,
        };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInputValue("");
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    submitQuestion(inputValue);
  }

  function startEdit(message: ChatMessageItem) {
    setEditingId(message.id);
    setEditDraft(message.content);
  }

  function saveEdit(id: number) {
    const cleaned = editDraft.trim();
    if (!cleaned) return;
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, content: cleaned } : m))
    );
    setEditingId(null);
    setEditDraft("");
  }

  function deleteMessage(id: number) {
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditDraft("");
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
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => submitQuestion(q)}
                  className="rounded-lg border border-white/10 bg-[#18181B] px-2.5 py-1 text-left text-[12px] text-[#D4D4D8] transition-colors duration-150 hover:border-[#EA580C]/50 hover:text-[#FAFAFA]"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {messages.map((message) => {
                const isUser = message.role === "user";
                const isEditing = editingId === message.id;

                return (
                  <motion.div
                    key={message.id}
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
                          <Database
                            className="h-3 w-3 text-[#EA580C]"
                            strokeWidth={1.5}
                          />
                          <span>
                            {message.source === "database"
                              ? "База знаний"
                              : "ИИ · будет сохранено в базу"}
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
                              onClick={() => saveEdit(message.id)}
                              className="inline-flex h-7 items-center gap-1 rounded-md bg-[#EA580C] px-2.5 text-[12px] font-medium text-white"
                            >
                              <Check className="h-3 w-3" strokeWidth={1.5} />
                              <span>Сохранить</span>
                            </button>
                            <button
                              type="button"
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
                          data-testid="edit-message-btn"
                          onClick={() => startEdit(message)}
                          aria-label="Редактировать сообщение"
                          className="inline-flex items-center gap-1 text-[11px] text-[#71717A] transition-colors duration-150 hover:text-[#FAFAFA]"
                        >
                          <Pencil className="h-3 w-3" strokeWidth={1.5} />
                          <span>Изменить</span>
                        </button>
                        <button
                          type="button"
                          data-testid="delete-message-btn"
                          onClick={() => deleteMessage(message.id)}
                          aria-label="Удалить сообщение"
                          className="inline-flex items-center gap-1 text-[11px] text-[#71717A] transition-colors duration-150 hover:text-[#F87171]"
                        >
                          <Trash2 className="h-3 w-3" strokeWidth={1.5} />
                          <span>Удалить</span>
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>

            <form
              onSubmit={handleFormSubmit}
              className="flex items-center gap-2 border-t border-white/10 bg-[#18181B] p-3"
            >
              <input
                data-testid="assistant-input"
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Задайте вопрос по ремонту или ценам"
                aria-label="Вопрос ассистенту"
                className="h-10 flex-1 rounded-lg border border-white/12 bg-[#09090B] px-3 text-[13px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none"
              />
              <button
                data-testid="assistant-send"
                type="submit"
                aria-label="Отправить вопрос"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EA580C] text-white transition-[background-color,transform] duration-150 hover:bg-[#C2410C] active:scale-[0.98]"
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
