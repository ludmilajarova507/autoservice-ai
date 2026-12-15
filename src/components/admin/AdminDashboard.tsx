"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowUpRight,
  Lock,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import type { AdminOverviewData, BookingItem } from "@/lib/admin-types";
import type {
  ChatMessageItem,
  QaItem,
  ServiceItem,
  SiteContent,
} from "@/lib/default-content";
import { BookingsTab } from "./BookingsTab";
import { ContentTab } from "./ContentTab";
import { MessagesTab } from "./MessagesTab";
import { QaTab } from "./QaTab";
import { ServicesTab } from "./ServicesTab";

interface AdminDashboardProps {
  initialAuthenticated: boolean;
  initialData: AdminOverviewData | null;
}

type AdminTabId = "content" | "services" | "qa" | "messages" | "bookings";

const ADMIN_TABS: Array<{ id: AdminTabId; label: string }> = [
  { id: "content", label: "Контент сайта" },
  { id: "services", label: "Услуги (сум)" },
  { id: "qa", label: "База Q&A" },
  { id: "messages", label: "Сообщения" },
  { id: "bookings", label: "Заявки" },
];

export function AdminDashboard({
  initialAuthenticated,
  initialData,
}: AdminDashboardProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [data, setData] = useState<AdminOverviewData | null>(initialData);
  const [activeTab, setActiveTab] = useState<AdminTabId>("content");

  const [password, setPassword] = useState("");
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [toast, setToast] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  function notify(type: "success" | "error", message: string) {
    setToast({ type, message });
  }

  async function loadOverview() {
    setRefreshing(true);
    try {
      const response = await fetch("/api/admin/overview", {
        cache: "no-store",
      });
      if (response.status === 401) {
        setAuthenticated(false);
        setData(null);
        return;
      }
      if (!response.ok) {
        notify("error", "Не удалось обновить данные панели.");
        return;
      }
      const overview = (await response.json()) as AdminOverviewData;
      setData(overview);
    } catch {
      notify("error", "Ошибка сети при загрузке данных.");
    } finally {
      setRefreshing(false);
    }
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginBusy(true);
    setLoginError(null);
    try {
      const response = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const result = (await response.json()) as {
        authenticated?: boolean;
        error?: string;
      };
      if (!response.ok || !result.authenticated) {
        setLoginError(result.error || "Неверный пароль администратора.");
        return;
      }
      setPassword("");
      setAuthenticated(true);
      await loadOverview();
    } catch {
      setLoginError("Не удалось подключиться к серверу.");
    } finally {
      setLoginBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setData(null);
    setToast(null);
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090B] px-6 py-16 text-[#FAFAFA]">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111113] p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-[#18181B] text-[#EA580C]">
              <Lock className="h-[18px] w-[18px]" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-[11px] font-medium tracking-wider text-[#71717A] uppercase">
                Служебный доступ
              </p>
              <h1 className="text-[20px] font-semibold text-[#FAFAFA]">
                Панель управления
              </h1>
            </div>
          </div>

          <p className="mt-4 text-[14px] leading-relaxed text-[#A1A1AA]">
            Введите пароль администратора для управления контентом, прайсом в
            сумах, базой знаний ассистента и заявками.
          </p>

          <form
            onSubmit={handleLogin}
            data-testid="admin-login-form"
            className="mt-6 space-y-4"
          >
            <div>
              <label
                htmlFor="admin-password"
                className="mb-1.5 block text-[12px] font-medium text-[#A1A1AA]"
              >
                Пароль администратора
              </label>
              <input
                id="admin-password"
                data-testid="admin-password-input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль"
                className="h-11 w-full rounded-lg border border-white/10 bg-[#18181B] px-3.5 text-[14px] text-[#FAFAFA] placeholder:text-[#71717A] focus:border-[#EA580C] focus:outline-none"
                required
              />
            </div>

            {loginError && (
              <div
                role="alert"
                data-testid="admin-login-error"
                className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-[13px] text-red-300"
              >
                {loginError}
              </div>
            )}

            <button
              type="submit"
              disabled={loginBusy}
              data-testid="admin-login-submit"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#FAFAFA] px-5 text-[14px] font-medium text-[#09090B] transition-colors hover:bg-[#E4E4E7] disabled:opacity-50"
            >
              {loginBusy ? "Проверяем..." : "Войти в панель"}
            </button>
          </form>

          <div className="mt-6 border-t border-white/10 pt-4 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] text-[#A1A1AA] transition-colors hover:text-[#FAFAFA]"
            >
              <span>Вернуться на главную страницу</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!data) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090B] px-6 text-[#A1A1AA]">
        Загружаем данные панели управления...
      </main>
    );
  }

  const aiQaCount = data.qaEntries.filter((q) => q.source === "ai").length;
  const newBookingsCount = data.bookings.filter(
    (b) => b.status === "new"
  ).length;

  function updateContent(nextContent: SiteContent) {
    setData((prev) => (prev ? { ...prev, content: nextContent } : prev));
  }

  function updateServices(nextServices: ServiceItem[]) {
    setData((prev) => (prev ? { ...prev, services: nextServices } : prev));
  }

  function updateQa(nextQa: QaItem[]) {
    setData((prev) => (prev ? { ...prev, qaEntries: nextQa } : prev));
  }

  function updateMessages(nextMessages: ChatMessageItem[]) {
    setData((prev) => (prev ? { ...prev, messages: nextMessages } : prev));
  }

  function updateBookings(nextBookings: BookingItem[]) {
    setData((prev) => (prev ? { ...prev, bookings: nextBookings } : prev));
  }

  return (
    <div className="min-h-screen bg-[#09090B] text-[#FAFAFA]">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#09090B]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-[#111113] text-[#EA580C]">
              <Wrench className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-[11px] font-medium tracking-wider text-[#71717A] uppercase">
                {data.content.brandName}
              </p>
              <h1 className="text-[16px] font-semibold text-[#FAFAFA]">
                Панель управления
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={refreshing}
              onClick={() => void loadOverview()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#111113] px-3 text-[13px] text-[#D4D4D8] transition-colors hover:border-white/20 hover:text-[#FAFAFA]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                strokeWidth={1.5}
              />
              <span className="hidden sm:inline">Обновить</span>
            </button>
            <Link
              href="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#111113] px-3 text-[13px] text-[#D4D4D8] transition-colors hover:border-white/20 hover:text-[#FAFAFA]"
            >
              <span>Открыть сайт</span>
              <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.5} />
            </Link>
            <button
              type="button"
              onClick={() => void handleLogout()}
              data-testid="admin-logout-btn"
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-[#111113] px-3 text-[13px] text-[#A1A1AA] transition-colors hover:border-red-500/40 hover:text-red-300"
            >
              <LogOut className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span className="hidden sm:inline">Выйти</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#111113] p-4">
            <p className="text-[12px] text-[#A1A1AA]">База знаний Q&A</p>
            <p className="mt-1 font-mono text-[24px] font-semibold text-[#FAFAFA] tabular-nums">
              {data.qaEntries.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#71717A] tabular-nums">
              Сохранено ИИ: {aiQaCount}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111113] p-4">
            <p className="text-[12px] text-[#A1A1AA]">Сообщения чата</p>
            <p className="mt-1 font-mono text-[24px] font-semibold text-[#FAFAFA] tabular-nums">
              {data.messages.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#71717A]">
              История диалогов
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111113] p-4">
            <p className="text-[12px] text-[#A1A1AA]">Услуги в прайсе</p>
            <p className="mt-1 font-mono text-[24px] font-semibold text-[#FAFAFA] tabular-nums">
              {data.services.length}
            </p>
            <p className="mt-0.5 text-[11px] text-[#71717A]">
              Цены в сумах (UZS)
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111113] p-4">
            <p className="text-[12px] text-[#A1A1AA]">Новые заявки</p>
            <p className="mt-1 font-mono text-[24px] font-semibold text-[#FB923C] tabular-nums">
              {newBookingsCount}
            </p>
            <p className="mt-0.5 text-[11px] text-[#71717A] tabular-nums">
              Всего заявок: {data.bookings.length}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="tablist"
            aria-label="Разделы панели управления"
            className="inline-flex flex-wrap gap-1.5 rounded-xl border border-white/10 bg-[#111113] p-1.5"
          >
            {ADMIN_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-testid={`admin-tab-${tab.id}`}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex h-9 items-center rounded-lg px-3.5 text-[13px] font-medium transition-colors duration-150 ${
                    isActive
                      ? "text-[#09090B]"
                      : "text-[#A1A1AA] hover:text-[#FAFAFA]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="adminTabIndicator"
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-lg bg-[#FAFAFA]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {toast && (
            <div
              role="status"
              data-testid="admin-toast"
              className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-[13px] ${
                toast.type === "success"
                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                  : "border-red-500/30 bg-red-500/10 text-red-300"
              }`}
            >
              <ShieldCheck className="h-4 w-4" strokeWidth={1.5} />
              <span>{toast.message}</span>
            </div>
          )}
        </div>

        <section>
          {activeTab === "content" && (
            <ContentTab
              content={data.content}
              onUpdated={updateContent}
              onNotify={notify}
            />
          )}
          {activeTab === "services" && (
            <ServicesTab
              services={data.services}
              onChange={updateServices}
              onNotify={notify}
            />
          )}
          {activeTab === "qa" && (
            <QaTab
              entries={data.qaEntries}
              onChange={updateQa}
              onNotify={notify}
            />
          )}
          {activeTab === "messages" && (
            <MessagesTab
              messages={data.messages}
              onChange={updateMessages}
              onNotify={notify}
            />
          )}
          {activeTab === "bookings" && (
            <BookingsTab
              bookings={data.bookings}
              telegramConfigured={data.telegramConfigured}
              onChange={updateBookings}
              onNotify={notify}
            />
          )}
        </section>
      </main>
    </div>
  );
}
