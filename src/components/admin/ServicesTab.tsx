"use client";

import { useState, type FormEvent } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  formatUzs,
  SERVICE_CATEGORIES,
  type ServiceItem,
} from "@/lib/default-content";

interface ServicesTabProps {
  services: ServiceItem[];
  onChange: (nextServices: ServiceItem[]) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

const editableCategories = SERVICE_CATEGORIES.filter((c) => c !== "Все");

const inputClass =
  "h-10 w-full rounded-lg border border-white/10 bg-[#18181B] px-3 text-[14px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none";

interface ServiceDraft {
  title: string;
  category: string;
  description: string;
  priceFrom: string;
  duration: string;
  isFeatured: boolean;
  sortOrder: string;
}

const emptyDraft: ServiceDraft = {
  title: "",
  category: editableCategories[0] || "Диагностика",
  description: "",
  priceFrom: "250000",
  duration: "1 ч",
  isFeatured: false,
  sortOrder: "10",
};

export function ServicesTab({
  services,
  onChange,
  onNotify,
}: ServicesTabProps) {
  const [newDraft, setNewDraft] = useState<ServiceDraft>(emptyDraft);
  const [creating, setCreating] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDraft, setEditDraft] = useState<ServiceDraft>(emptyDraft);
  const [busyId, setBusyId] = useState<number | null>(null);

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setCreating(true);
    try {
      const response = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newDraft.title,
          category: newDraft.category,
          description: newDraft.description,
          priceFrom: Number(newDraft.priceFrom),
          duration: newDraft.duration,
          isFeatured: newDraft.isFeatured,
          sortOrder: Number(newDraft.sortOrder || 0),
        }),
      });
      const data = (await response.json()) as {
        service?: ServiceItem;
        error?: string;
      };
      if (!response.ok || !data.service) {
        onNotify("error", data.error || "Не удалось добавить услугу.");
        return;
      }

      const next = [...services, data.service].sort(
        (a, b) => a.sortOrder - b.sortOrder || a.id - b.id
      );
      onChange(next);
      setNewDraft(emptyDraft);
      onNotify("success", "Услуга добавлена в прайс-лист.");
    } catch {
      onNotify("error", "Ошибка сети при добавлении услуги.");
    } finally {
      setCreating(false);
    }
  }

  function startEdit(item: ServiceItem) {
    setEditingId(item.id);
    setEditDraft({
      title: item.title,
      category: item.category,
      description: item.description,
      priceFrom: String(item.priceFrom),
      duration: item.duration,
      isFeatured: item.isFeatured,
      sortOrder: String(item.sortOrder),
    });
  }

  async function handleSaveEdit(id: number) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/services/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editDraft.title,
          category: editDraft.category,
          description: editDraft.description,
          priceFrom: Number(editDraft.priceFrom),
          duration: editDraft.duration,
          isFeatured: editDraft.isFeatured,
          sortOrder: Number(editDraft.sortOrder || 0),
        }),
      });
      const data = (await response.json()) as {
        service?: ServiceItem;
        error?: string;
      };
      if (!response.ok || !data.service) {
        onNotify("error", data.error || "Не удалось обновить услугу.");
        return;
      }

      const next = services
        .map((s) => (s.id === id ? data.service! : s))
        .sort((a, b) => a.sortOrder - b.sortOrder || a.id - b.id);
      onChange(next);
      setEditingId(null);
      onNotify("success", "Услуга обновлена.");
    } catch {
      onNotify("error", "Ошибка сети при обновлении услуги.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/services/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        onNotify("error", data.error || "Не удалось удалить услугу.");
        return;
      }
      onChange(services.filter((s) => s.id !== id));
      onNotify("success", "Услуга удалена.");
    } catch {
      onNotify("error", "Ошибка сети при удалении услуги.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        data-testid="admin-service-create-form"
        className="rounded-xl border border-white/10 bg-[#111113] p-6"
      >
        <h2 className="text-[16px] font-semibold text-[#FAFAFA]">
          Добавить услугу в прайс (UZS)
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Название услуги
            </label>
            <input
              data-testid="admin-service-title-input"
              value={newDraft.title}
              onChange={(e) =>
                setNewDraft((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="Например: Промывка инжектора"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Категория
            </label>
            <select
              value={newDraft.category}
              onChange={(e) =>
                setNewDraft((p) => ({ ...p, category: e.target.value }))
              }
              className={inputClass}
            >
              {editableCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Цена от (сум)
            </label>
            <input
              data-testid="admin-service-price-input"
              type="number"
              min={0}
              step={1000}
              value={newDraft.priceFrom}
              onChange={(e) =>
                setNewDraft((p) => ({ ...p, priceFrom: e.target.value }))
              }
              className={`${inputClass} tabular-nums`}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Длительность
            </label>
            <input
              value={newDraft.duration}
              onChange={(e) =>
                setNewDraft((p) => ({ ...p, duration: e.target.value }))
              }
              placeholder="1.5 ч"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Порядок сортировки
            </label>
            <input
              type="number"
              min={0}
              value={newDraft.sortOrder}
              onChange={(e) =>
                setNewDraft((p) => ({ ...p, sortOrder: e.target.value }))
              }
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div className="flex items-end pb-2">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#E4E4E7]">
              <input
                type="checkbox"
                checked={newDraft.isFeatured}
                onChange={(e) =>
                  setNewDraft((p) => ({ ...p, isFeatured: e.target.checked }))
                }
                className="h-4 w-4 accent-[#EA580C]"
              />
              <span>Популярная позиция</span>
            </label>
          </div>
          <div className="md:col-span-4">
            <label className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]">
              Описание работ
            </label>
            <textarea
              data-testid="admin-service-desc-input"
              rows={2}
              value={newDraft.description}
              onChange={(e) =>
                setNewDraft((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Краткое описание регламента и результата"
              className="w-full rounded-lg border border-white/10 bg-[#18181B] px-3 py-2 text-[14px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none"
              required
            />
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <button
            type="submit"
            disabled={creating}
            data-testid="admin-service-create-btn"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#FAFAFA] px-4 text-[13px] font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7] disabled:opacity-50"
          >
            <Plus className="h-4 w-4" strokeWidth={1.5} />
            <span>{creating ? "Добавляем..." : "Добавить услугу"}</span>
          </button>
        </div>
      </form>

      <div className="space-y-3">
        {services.map((item) => {
          const isEditing = editingId === item.id;
          const isBusy = busyId === item.id;

          return (
            <div
              key={item.id}
              data-testid={`admin-service-item-${item.id}`}
              className="rounded-xl border border-white/10 bg-[#111113] p-5"
            >
              {isEditing ? (
                <div className="grid gap-3 md:grid-cols-4">
                  <div className="md:col-span-2">
                    <input
                      value={editDraft.title}
                      onChange={(e) =>
                        setEditDraft((p) => ({ ...p, title: e.target.value }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <select
                      value={editDraft.category}
                      onChange={(e) =>
                        setEditDraft((p) => ({
                          ...p,
                          category: e.target.value,
                        }))
                      }
                      className={inputClass}
                    >
                      {editableCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <input
                      type="number"
                      min={0}
                      step={1000}
                      value={editDraft.priceFrom}
                      onChange={(e) =>
                        setEditDraft((p) => ({
                          ...p,
                          priceFrom: e.target.value,
                        }))
                      }
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                  <div>
                    <input
                      value={editDraft.duration}
                      onChange={(e) =>
                        setEditDraft((p) => ({
                          ...p,
                          duration: e.target.value,
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <input
                      type="number"
                      min={0}
                      value={editDraft.sortOrder}
                      onChange={(e) =>
                        setEditDraft((p) => ({
                          ...p,
                          sortOrder: e.target.value,
                        }))
                      }
                      className={`${inputClass} tabular-nums`}
                    />
                  </div>
                  <div className="flex items-center">
                    <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-[#E4E4E7]">
                      <input
                        type="checkbox"
                        checked={editDraft.isFeatured}
                        onChange={(e) =>
                          setEditDraft((p) => ({
                            ...p,
                            isFeatured: e.target.checked,
                          }))
                        }
                        className="h-4 w-4 accent-[#EA580C]"
                      />
                      <span>Популярная</span>
                    </label>
                  </div>
                  <div className="md:col-span-4">
                    <textarea
                      rows={2}
                      value={editDraft.description}
                      onChange={(e) =>
                        setEditDraft((p) => ({
                          ...p,
                          description: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-white/10 bg-[#18181B] px-3 py-2 text-[14px] text-[#FAFAFA] focus:border-[#EA580C] focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2 md:col-span-4 md:justify-end">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => setEditingId(null)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 px-3 text-[13px] text-[#A1A1AA] hover:text-[#FAFAFA]"
                    >
                      <X className="h-4 w-4" strokeWidth={1.5} />
                      <span>Отмена</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleSaveEdit(item.id)}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#EA580C] px-3.5 text-[13px] font-medium text-white hover:bg-[#DC4E07]"
                    >
                      <Check className="h-4 w-4" strokeWidth={1.5} />
                      <span>Сохранить</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-white/10 bg-[#18181B] px-2 py-0.5 text-[11px] font-medium text-[#A1A1AA]">
                        {item.category}
                      </span>
                      {item.isFeatured && (
                        <span className="rounded-md bg-[#EA580C]/15 px-2 py-0.5 text-[11px] font-medium text-[#FB923C]">
                          Топ
                        </span>
                      )}
                      <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                        #{item.sortOrder} · {item.duration}
                      </span>
                    </div>
                    <h3 className="text-[15px] font-medium text-[#FAFAFA]">
                      {item.title}
                    </h3>
                    <p className="text-[13px] leading-relaxed text-[#A1A1AA]">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end">
                    <p className="font-mono text-[15px] font-semibold text-[#FAFAFA] tabular-nums">
                      от {formatUzs(item.priceFrom)}
                    </p>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label="Редактировать услугу"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] transition-colors hover:border-white/20 hover:text-[#FAFAFA]"
                      >
                        <Pencil className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(item.id)}
                        aria-label="Удалить услугу"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
