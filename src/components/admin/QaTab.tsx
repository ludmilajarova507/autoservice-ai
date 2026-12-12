"use client";

import { useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import type { QaItem } from "@/lib/default-content";

interface QaTabProps {
  entries: QaItem[];
  onChange: (nextEntries: QaItem[]) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

const inputClass =
  "h-10 w-full rounded-lg border border-white/10 bg-[#18181B] px-3 text-[14px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none";

export function QaTab({ entries, onChange, onNotify }: QaTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"all" | "admin" | "ai">(
    "all"
  );

  const [newQuestion, setNewQuestion] = useState("");
  const [newKeywords, setNewKeywords] = useState("");
  const [newAnswer, setNewAnswer] = useState("");
  const [newActive, setNewActive] = useState(true);
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editQuestion, setEditQuestion] = useState("");
  const [editKeywords, setEditKeywords] = useState("");
  const [editAnswer, setEditAnswer] = useState("");
  const [editActive, setEditActive] = useState(true);
  const [editPromoteToAdmin, setEditPromoteToAdmin] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const filtered = entries.filter((item) => {
    if (sourceFilter !== "all" && item.source !== sourceFilter) {
      return false;
    }
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.question.toLowerCase().includes(q) ||
      item.answer.toLowerCase().includes(q) ||
      item.keywords.toLowerCase().includes(q)
    );
  });

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    try {
      const response = await fetch("/api/admin/qa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: newQuestion,
          keywords: newKeywords,
          answer: newAnswer,
          isActive: newActive,
        }),
      });
      const data = (await response.json()) as {
        entry?: QaItem;
        error?: string;
      };
      if (!response.ok || !data.entry) {
        onNotify("error", data.error || "Не удалось добавить запись Q&A.");
        return;
      }

      onChange([data.entry, ...entries]);
      setNewQuestion("");
      setNewKeywords("");
      setNewAnswer("");
      setNewActive(true);
      onNotify("success", "Вопрос и ответ сохранены в базе знаний.");
    } catch {
      onNotify("error", "Ошибка сети при добавлении записи.");
    } finally {
      setCreating(false);
    }
  }

  function startEdit(item: QaItem) {
    setEditingId(item.id);
    setEditQuestion(item.question);
    setEditKeywords(item.keywords);
    setEditAnswer(item.answer);
    setEditActive(item.isActive);
    setEditPromoteToAdmin(true);
  }

  async function handleSaveEdit(item: QaItem) {
    setBusyId(item.id);
    try {
      const response = await fetch(`/api/admin/qa/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: editQuestion,
          keywords: editKeywords,
          answer: editAnswer,
          isActive: editActive,
          source: editPromoteToAdmin ? "admin" : item.source,
        }),
      });
      const data = (await response.json()) as {
        entry?: QaItem;
        error?: string;
      };
      if (!response.ok || !data.entry) {
        onNotify("error", data.error || "Не удалось обновить запись.");
        return;
      }

      onChange(entries.map((e) => (e.id === item.id ? data.entry! : e)));
      setEditingId(null);
      onNotify("success", "Запись Q&A обновлена.");
    } catch {
      onNotify("error", "Ошибка сети при сохранении записи.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleActive(item: QaItem) {
    setBusyId(item.id);
    try {
      const response = await fetch(`/api/admin/qa/${item.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !item.isActive }),
      });
      const data = (await response.json()) as {
        entry?: QaItem;
        error?: string;
      };
      if (!response.ok || !data.entry) {
        onNotify("error", data.error || "Не удалось изменить статус.");
        return;
      }
      onChange(entries.map((e) => (e.id === item.id ? data.entry! : e)));
    } catch {
      onNotify("error", "Ошибка сети при обновлении статуса.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/qa/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        onNotify("error", data.error || "Не удалось удалить запись.");
        return;
      }
      onChange(entries.filter((e) => e.id !== id));
      onNotify("success", "Запись удалена из базы знаний.");
    } catch {
      onNotify("error", "Ошибка сети при удалении записи.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        data-testid="admin-qa-create-form"
        className="rounded-xl border border-white/10 bg-[#111113] p-6"
      >
        <h2 className="text-[16px] font-semibold text-[#FAFAFA]">
          Добавить ответ в базу знаний
        </h2>
        <p className="mt-1 text-[13px] text-[#A1A1AA]">
          При совпадении вопроса клиента ассистент сначала использует ответ из
          этой базы без обращения к внешнему ИИ.
        </p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Вопрос клиента
            </label>
            <input
              data-testid="admin-qa-question-input"
              value={newQuestion}
              onChange={(e) => setNewQuestion(e.target.value)}
              placeholder="Например: Делаете ли вы балансировку кардана?"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Ключевые слова (через запятую)
            </label>
            <input
              data-testid="admin-qa-keywords-input"
              value={newKeywords}
              onChange={(e) => setNewKeywords(e.target.value)}
              placeholder="кардан, балансировка, вибрация"
              className={inputClass}
            />
          </div>
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Ответ ассистента (в сумах / условиях сервиса)
            </label>
            <textarea
              data-testid="admin-qa-answer-input"
              rows={3}
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="Чёткий ответ с ценой в сумах и сроками"
              className="w-full rounded-lg border border-white/10 bg-[#18181B] px-3 py-2 text-[14px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none"
              required
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#E4E4E7]">
            <input
              type="checkbox"
              checked={newActive}
              onChange={(e) => setNewActive(e.target.checked)}
              className="h-4 w-4 accent-[#EA580C]"
            />
            <span>Активна сразу после создания</span>
          </label>
          <button
            type="submit"
            disabled={creating}
            data-testid="admin-qa-create-btn"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-[13px] font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>{creating ? "Сохраняем..." : "Добавить Q&A"}</span>
          </button>
        </div>
      </form>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#71717A]"
            strokeWidth={1.5}
          />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Поиск по вопросу, ответу или ключевым словам"
            className="h-10 w-full rounded-lg border border-white/10 bg-[#111113] pr-3 pl-9 text-[13px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none"
          />
        </div>
        <div className="inline-flex rounded-lg border border-white/10 bg-[#111113] p-1">
          {(
            [
              { id: "all", label: "Все" },
              { id: "admin", label: "Админка" },
              { id: "ai", label: "От ИИ" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSourceFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                sourceFilter === tab.id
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
            По выбранным параметрам записи не найдены.
          </div>
        ) : (
          filtered.map((item) => {
            const isEditing = editingId === item.id;
            const isBusy = busyId === item.id;

            return (
              <div
                key={item.id}
                data-testid={`admin-qa-item-${item.id}`}
                className="rounded-xl border border-white/10 bg-[#111113] p-5"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      value={editQuestion}
                      onChange={(e) => setEditQuestion(e.target.value)}
                      className={inputClass}
                      placeholder="Вопрос"
                    />
                    <input
                      value={editKeywords}
                      onChange={(e) => setEditKeywords(e.target.value)}
                      className={inputClass}
                      placeholder="Ключевые слова"
                    />
                    <textarea
                      rows={3}
                      value={editAnswer}
                      onChange={(e) => setEditAnswer(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#18181B] px-3 py-2 text-[14px] text-[#FAFAFA] focus:border-[#EA580C] focus:outline-none"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap gap-4">
                        <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#E4E4E7]">
                          <input
                            type="checkbox"
                            checked={editActive}
                            onChange={(e) => setEditActive(e.target.checked)}
                            className="h-4 w-4 accent-[#EA580C]"
                          />
                          <span>Активна</span>
                        </label>
                        {item.source === "ai" && (
                          <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#E4E4E7]">
                            <input
                              type="checkbox"
                              checked={editPromoteToAdmin}
                              onChange={(e) =>
                                setEditPromoteToAdmin(e.target.checked)
                              }
                              className="h-4 w-4 accent-[#EA580C]"
                            />
                            <span>Закрепить как ответ админки</span>
                          </label>
                        )}
                      </div>
                      <div className="flex gap-2">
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
                          onClick={() => void handleSaveEdit(item)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#EA580C] px-3.5 text-[13px] font-medium text-white hover:bg-[#DC4E07]"
                        >
                          <Check className="h-4 w-4" strokeWidth={1.5} />
                          <span>Сохранить</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                            item.source === "admin"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-[#EA580C]/15 text-[#FB923C]"
                          }`}
                        >
                          {item.source === "admin" ? "Админка" : "Сохранено ИИ"}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleToggleActive(item)}
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                            item.isActive
                              ? "border-white/15 bg-[#18181B] text-[#FAFAFA]"
                              : "border-white/5 bg-[#09090B] text-[#71717A]"
                          }`}
                        >
                          {item.isActive ? "Активен" : "Скрыт"}
                        </button>
                        <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                          Обращений: {item.hits}
                        </span>
                      </div>
                      <h3 className="text-[15px] font-medium text-[#FAFAFA]">
                        {item.question}
                      </h3>
                      <p className="text-[13px] leading-relaxed text-[#D4D4D8]">
                        {item.answer}
                      </p>
                      {item.keywords && (
                        <p className="font-mono text-[11px] text-[#71717A]">
                          Ключи: {item.keywords}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label="Редактировать запись Q&A"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] transition-colors hover:border-white/20 hover:text-[#FAFAFA]"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(item.id)}
                        aria-label="Удалить запись Q&A"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
