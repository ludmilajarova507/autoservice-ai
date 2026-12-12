"use client";

import { useState, type FormEvent } from "react";
import { Save } from "lucide-react";
import type { SiteContent } from "@/lib/default-content";

interface ContentTabProps {
  content: SiteContent;
  onUpdated: (nextContent: SiteContent) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

const inputClass =
  "h-11 w-full rounded-lg border border-white/10 bg-[#18181B] px-3.5 text-[14px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none";

const textareaClass =
  "w-full rounded-lg border border-white/10 bg-[#18181B] px-3.5 py-2.5 text-[14px] leading-relaxed text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none";

const labelClass = "mb-1.5 block text-[12px] font-medium text-[#A1A1AA]";

export function ContentTab({
  content,
  onUpdated,
  onNotify,
}: ContentTabProps) {
  const [form, setForm] = useState<SiteContent>(content);
  const [saving, setSaving] = useState(false);

  function updateField<K extends keyof SiteContent>(field: K, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    try {
      const response = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as {
        content?: SiteContent;
        error?: string;
      };
      if (!response.ok || !data.content) {
        onNotify("error", data.error || "Не удалось сохранить контент сайта.");
        return;
      }
      setForm(data.content);
      onUpdated(data.content);
      onNotify("success", "Контент сайта обновлён в базе данных.");
    } catch {
      onNotify("error", "Ошибка сети при сохранении контента.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
      data-testid="admin-content-form"
    >
      <div className="rounded-xl border border-white/10 bg-[#111113] p-6">
        <h2 className="text-[16px] font-semibold text-[#FAFAFA]">
          Первый экран (Hero)
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="admin-brandName" className={labelClass}>
              Название техцентра
            </label>
            <input
              id="admin-brandName"
              value={form.brandName}
              onChange={(e) => updateField("brandName", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-heroEyebrow" className={labelClass}>
              Верхний бейдж
            </label>
            <input
              id="admin-heroEyebrow"
              value={form.heroEyebrow}
              onChange={(e) => updateField("heroEyebrow", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="admin-heroTitle" className={labelClass}>
              Главный заголовок (H1)
            </label>
            <input
              id="admin-heroTitle"
              data-testid="admin-content-hero-title"
              value={form.heroTitle}
              onChange={(e) => updateField("heroTitle", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="admin-heroSubtitle" className={labelClass}>
              Подзаголовок
            </label>
            <textarea
              id="admin-heroSubtitle"
              rows={2}
              value={form.heroSubtitle}
              onChange={(e) => updateField("heroSubtitle", e.target.value)}
              className={textareaClass}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-heroCta" className={labelClass}>
              Основная кнопка CTA
            </label>
            <input
              id="admin-heroCta"
              value={form.heroCta}
              onChange={(e) => updateField("heroCta", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-heroSecondaryCta" className={labelClass}>
              Вторая кнопка CTA
            </label>
            <input
              id="admin-heroSecondaryCta"
              value={form.heroSecondaryCta}
              onChange={(e) => updateField("heroSecondaryCta", e.target.value)}
              className={inputClass}
              required
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111113] p-6">
        <h2 className="text-[16px] font-semibold text-[#FAFAFA]">
          Контакты в Ташкенте и график работы
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="admin-phone" className={labelClass}>
              Телефон (+998)
            </label>
            <input
              id="admin-phone"
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              className={`${inputClass} tabular-nums`}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-workingHours" className={labelClass}>
              Часы работы
            </label>
            <input
              id="admin-workingHours"
              value={form.workingHours}
              onChange={(e) => updateField("workingHours", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-address" className={labelClass}>
              Адрес
            </label>
            <input
              id="admin-address"
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-email" className={labelClass}>
              Электронная почта
            </label>
            <input
              id="admin-email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              className={inputClass}
              required
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 bg-[#111113] p-6">
        <h2 className="text-[16px] font-semibold text-[#FAFAFA]">
          О техцентре, акция и показатели
        </h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <label htmlFor="admin-aboutTitle" className={labelClass}>
              Заголовок блока «О техцентре»
            </label>
            <input
              id="admin-aboutTitle"
              value={form.aboutTitle}
              onChange={(e) => updateField("aboutTitle", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="admin-aboutText" className={labelClass}>
              Описание блока «О техцентре»
            </label>
            <textarea
              id="admin-aboutText"
              rows={2}
              value={form.aboutText}
              onChange={(e) => updateField("aboutText", e.target.value)}
              className={textareaClass}
              required
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="admin-promoTitle" className={labelClass}>
              Заголовок спецпредложения
            </label>
            <input
              id="admin-promoTitle"
              value={form.promoTitle}
              onChange={(e) => updateField("promoTitle", e.target.value)}
              className={inputClass}
              required
            />
          </div>
          <div className="md:col-span-2">
            <label htmlFor="admin-promoText" className={labelClass}>
              Текст спецпредложения
            </label>
            <textarea
              id="admin-promoText"
              rows={2}
              value={form.promoText}
              onChange={(e) => updateField("promoText", e.target.value)}
              className={textareaClass}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-warrantyMonths" className={labelClass}>
              Гарантия (месяцев)
            </label>
            <input
              id="admin-warrantyMonths"
              value={form.warrantyMonths}
              onChange={(e) => updateField("warrantyMonths", e.target.value)}
              className={`${inputClass} tabular-nums`}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-yearsExperience" className={labelClass}>
              Лет опыта
            </label>
            <input
              id="admin-yearsExperience"
              value={form.yearsExperience}
              onChange={(e) => updateField("yearsExperience", e.target.value)}
              className={`${inputClass} tabular-nums`}
              required
            />
          </div>
          <div>
            <label htmlFor="admin-carsServiced" className={labelClass}>
              Обслужено автомобилей
            </label>
            <input
              id="admin-carsServiced"
              value={form.carsServiced}
              onChange={(e) => updateField("carsServiced", e.target.value)}
              className={`${inputClass} tabular-nums`}
              required
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          data-testid="admin-content-save"
          className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#FAFAFA] px-5 text-[14px] font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7] disabled:opacity-50"
        >
          <Save className="h-4 w-4" strokeWidth={1.5} />
          <span>{saving ? "Сохраняем..." : "Сохранить изменения"}</span>
        </button>
      </div>
    </form>
  );
}
