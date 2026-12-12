"use client";

import { useState } from "react";
import { Check, Pencil, Search, Trash2, X } from "lucide-react";
import type { ChatMessageItem } from "@/lib/default-content";

interface MessagesTabProps {
  messages: ChatMessageItem[];
  onChange: (nextMessages: ChatMessageItem[]) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getSourceLabel(item: ChatMessageItem): string {
  if (item.role === "user") return "Клиент";
  if (item.source === "database") return "База знаний";
  if (item.source === "ai") return "ИИ-ассистент";
  return "Ассистент";
}

export function MessagesTab({
  messages,
  onChange,
  onNotify,
}: MessagesTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "user" | "assistant">(
    "all"
  );
  const [editingId, setEditingId] = useState<number | null>(null);
  const [draftText, setDraftText] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const filtered = messages.filter((msg) => {
    if (roleFilter !== "all" && msg.role !== roleFilter) return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      msg.content.toLowerCase().includes(q) ||
      msg.sessionId.toLowerCase().includes(q)
    );
  });

  function startEdit(msg: ChatMessageItem) {
    setEditingId(msg.id);
    setDraftText(msg.content);
  }

  async function handleSaveEdit(id: number) {
    const trimmed = draftText.trim();
    if (!trimmed) return;
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/messages/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: trimmed }),
      });
      const data = (await response.json()) as {
        message?: ChatMessageItem;
        error?: string;
      };
      if (!response.ok || !data.message) {
        onNotify("error", data.error || "Не удалось обновить сообщение.");
        return;
      }
      onChange(messages.map((m) => (m.id === id ? data.message! : m)));
      setEditingId(null);
      onNotify("success", "Сообщение диалога обновлено.");
    } catch {
      onNotify("error", "Ошибка сети при обновлении сообщения.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/messages/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        onNotify("error", data.error || "Не удалось удалить сообщение.");
        return;
      }
      onChange(messages.filter((m) => m.id !== id));
      onNotify("success", "Сообщение удалено из истории.");
    } catch {
      onNotify("error", "Ошибка сети при удалении сообщения.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#71717A]"
            strokeWidth={1.5}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по тексту или ID сессии"
            className="h-10 w-full rounded-lg border border-white/10 bg-[#111113] pr-3 pl-9 text-[13px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none"
          />
        </div>
        <div className="inline-flex rounded-lg border border-white/10 bg-[#111113] p-1">
          {(
            [
              { id: "all", label: "Все" },
              { id: "user", label: "Клиенты" },
              { id: "assistant", label: "Ассистент" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRoleFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                roleFilter === tab.id
                  ? "bg-[#FAFAFA] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#FAFAFA]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-white/10 bg-[#111113] p-8 text-center text-[14px] text-[#A1A1AA]">
            Сообщений пока нет.
          </div>
        ) : (
          filtered.map((msg) => {
            const isEditing = editingId === msg.id;
            const isBusy = busyId === msg.id;

            return (
              <div
                key={msg.id}
                data-testid={`admin-message-item-${msg.id}`}
                className="rounded-xl border border-white/10 bg-[#111113] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                        msg.role === "user"
                          ? "bg-white/10 text-[#FAFAFA]"
                          : msg.source === "database"
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-[#EA580C]/15 text-[#FB923C]"
                      }`}
                    >
                      {getSourceLabel(msg)}
                    </span>
                    <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                      Сессия: {msg.sessionId.slice(0, 14)}
                    </span>
                    <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                      {formatDateTime(msg.createdAt)}
                    </span>
                  </div>
                  {!isEditing && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(msg)}
                        aria-label="Редактировать сообщение"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] transition-colors hover:border-white/20 hover:text-[#FAFAFA]"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(msg.id)}
                        aria-label="Удалить сообщение"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  )}
                </div>

                {isEditing ? (
                  <div className="mt-3 space-y-2.5">
                    <textarea
                      rows={3}
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#18181B] px-3 py-2 text-[14px] text-[#FAFAFA] focus:border-[#EA580C] focus:outline-none"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-[13px] text-[#A1A1AA] hover:text-[#FAFAFA]"
                      >
                        <X className="h-4 w-4" strokeWidth={1.5} />
                        <span>Отмена</span>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleSaveEdit(msg.id)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#EA580C] px-3.5 text-[13px] font-medium text-white hover:bg-[#DC4E07]"
                      >
                        <Check className="h-4 w-4" strokeWidth={1.5} />
                        <span>Сохранить</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2.5 whitespace-pre-wrap text-[14px] leading-relaxed text-[#E4E4E7]">
                    {msg.content}
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
