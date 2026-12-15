"use client";

import { useState } from "react";
import { Send, Trash2 } from "lucide-react";
import type { BookingItem, BookingStatus } from "@/lib/admin-types";

interface BookingsTabProps {
  bookings: BookingItem[];
  telegramConfigured: boolean;
  onChange: (nextBookings: BookingItem[]) => void;
  onNotify: (type: "success" | "error", message: string) => void;
}

const STATUS_OPTIONS: Array<{ value: BookingStatus; label: string }> = [
  { value: "new", label: "Новая" },
  { value: "in_progress", label: "В работе" },
  { value: "done", label: "Завершена" },
];

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function BookingsTab({
  bookings,
  telegramConfigured,
  onChange,
  onNotify,
}: BookingsTabProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | BookingStatus>(
    "all"
  );
  const [busyId, setBusyId] = useState<number | null>(null);

  const filtered = bookings.filter((item) =>
    statusFilter === "all" ? true : item.status === statusFilter
  );

  async function handleStatusChange(id: number, nextStatus: BookingStatus) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const data = (await response.json()) as {
        booking?: BookingItem;
        error?: string;
      };
      if (!response.ok || !data.booking) {
        onNotify("error", data.error || "Не удалось обновить статус заявки.");
        return;
      }
      onChange(bookings.map((b) => (b.id === id ? data.booking! : b)));
      onNotify("success", "Статус заявки обновлён.");
    } catch {
      onNotify("error", "Ошибка сети при обновлении статуса.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleResendTelegram(id: number) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/bookings/${id}/resend`, {
        method: "POST",
      });
      const data = (await response.json()) as {
        booking?: BookingItem;
        error?: string;
      };
      if (!response.ok || !data.booking) {
        onNotify(
          "error",
          data.error || "Не удалось отправить заявку в Telegram-бот."
        );
        return;
      }
      onChange(bookings.map((b) => (b.id === id ? data.booking! : b)));
      onNotify("success", "Заявка отправлена в Telegram-бот.");
    } catch {
      onNotify("error", "Ошибка сети при отправке в Telegram.");
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: number) {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/bookings/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        onNotify("error", data.error || "Не удалось удалить заявку.");
        return;
      }
      onChange(bookings.filter((b) => b.id !== id));
      onNotify("success", "Заявка удалена.");
    } catch {
      onNotify("error", "Ошибка сети при удалении заявки.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <span
            data-testid="admin-telegram-status"
            className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1 text-[12px] font-medium ${
              telegramConfigured
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                : "border-amber-500/30 bg-amber-500/10 text-amber-200"
            }`}
          >
            {telegramConfigured
              ? "Telegram-бот подключён"
              : "Telegram-бот ожидает токен и Chat ID в .env.local"}
          </span>
          <p className="text-[13px] text-[#A1A1AA]">
            Заявки с сайта и Telegram Mini App дублируются в бота.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-white/10 bg-[#111113] p-1">
          {(
            [
              { id: "all", label: "Все" },
              { id: "new", label: "Новые" },
              { id: "in_progress", label: "В работе" },
              { id: "done", label: "Завершённые" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
                statusFilter === tab.id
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
            Заявок по выбранному фильтру пока нет.
          </div>
        ) : (
          filtered.map((booking) => {
            const isBusy = busyId === booking.id;
            return (
              <div
                key={booking.id}
                data-testid={`admin-booking-item-${booking.id}`}
                className="rounded-xl border border-white/10 bg-[#111113] p-5"
              >
                <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md border border-white/10 bg-[#18181B] px-2 py-0.5 text-[11px] font-medium text-[#FAFAFA]">
                        {booking.source === "telegram"
                          ? "Telegram Mini App"
                          : "Сайт"}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${
                          booking.telegramSent
                            ? "bg-emerald-500/15 text-emerald-300"
                            : "bg-white/5 text-[#A1A1AA]"
                        }`}
                      >
                        {booking.telegramSent
                          ? "Отправлено в бот"
                          : "Не отправлено в бот"}
                      </span>
                      {booking.telegramUserId && (
                        <span className="rounded-md border border-white/10 bg-[#18181B] px-2 py-0.5 font-mono text-[11px] text-[#A1A1AA] tabular-nums">
                          TG ID: {booking.telegramUserId}
                        </span>
                      )}
                      <span className="font-mono text-[11px] text-[#71717A] tabular-nums">
                        {formatDateTime(booking.createdAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                      <h3 className="text-[15px] font-medium text-[#FAFAFA]">
                        {booking.customerName}
                      </h3>
                      <span className="font-mono text-[14px] text-[#FB923C] tabular-nums">
                        {booking.phone}
                      </span>
                    </div>

                    <p className="text-[13px] text-[#D4D4D8]">
                      <span className="text-[#71717A]">Автомобиль:</span>{" "}
                      {booking.carModel} ·{" "}
                      <span className="text-[#71717A]">Услуга:</span>{" "}
                      {booking.serviceTitle} ·{" "}
                      <span className="text-[#71717A]">Дата:</span>{" "}
                      {booking.preferredDate}
                    </p>

                    {booking.comment && (
                      <p className="rounded-lg border border-white/5 bg-[#18181B] px-3 py-2 text-[13px] text-[#A1A1AA]">
                        {booking.comment}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {!booking.telegramSent && (
                      <button
                        type="button"
                        disabled={isBusy}
                        data-testid={`admin-booking-resend-${booking.id}`}
                        onClick={() => void handleResendTelegram(booking.id)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#18181B] px-3 text-[12px] font-medium text-[#FAFAFA] transition-colors hover:border-[#EA580C]/60"
                      >
                        <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
                        <span>В бот</span>
                      </button>
                    )}
                    <select
                      aria-label="Статус заявки"
                      disabled={isBusy}
                      value={booking.status}
                      onChange={(e) =>
                        void handleStatusChange(
                          booking.id,
                          e.target.value as BookingStatus
                        )
                      }
                      className="h-9 rounded-lg border border-white/10 bg-[#18181B] px-3 text-[13px] text-[#FAFAFA] focus:border-[#EA580C] focus:outline-none"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => void handleDelete(booking.id)}
                      aria-label="Удалить заявку"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
