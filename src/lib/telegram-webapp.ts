"use client";

import { useCallback, useEffect, useState } from "react";

export interface TelegramClientUser {
  id: number;
  firstName: string;
  lastName: string;
  username: string;
  fullName: string;
}

interface RawTelegramWebApp {
  initData?: string;
  platform?: string;
  initDataUnsafe?: {
    user?: {
      id?: number;
      first_name?: string;
      last_name?: string;
      username?: string;
    };
  };
  ready?: () => void;
  expand?: () => void;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  setBottomBarColor?: (color: string) => void;
  HapticFeedback?: {
    notificationOccurred?: (type: "error" | "success" | "warning") => void;
  };
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: RawTelegramWebApp;
    };
  }
}

export interface TelegramWebAppState {
  isTelegram: boolean;
  user: TelegramClientUser | null;
  initData: string;
  notifySuccess: () => void;
}

export function useTelegramWebApp(): TelegramWebAppState {
  const [isTelegram, setIsTelegram] = useState(false);
  const [user, setUser] = useState<TelegramClientUser | null>(null);
  const [initData, setInitData] = useState("");

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;

    function tryInitTelegram(): boolean {
      if (cancelled || typeof window === "undefined") return true;

      const tg = window.Telegram?.WebApp;
      if (!tg) return false;

      const hasInitData = Boolean(tg.initData && tg.initData.length > 0);
      const hasTelegramPlatform = Boolean(
        tg.platform && tg.platform !== "unknown"
      );

      if (!hasInitData && !hasTelegramPlatform) {
        return false;
      }

      tg.ready?.();
      tg.expand?.();
      tg.setHeaderColor?.("#111B13");
      tg.setBackgroundColor?.("#111B13");
      tg.setBottomBarColor?.("#111B13");

      const rawUser = tg.initDataUnsafe?.user;
      const mappedUser: TelegramClientUser | null =
        rawUser && typeof rawUser.id === "number"
          ? {
              id: rawUser.id,
              firstName: rawUser.first_name || "",
              lastName: rawUser.last_name || "",
              username: rawUser.username || "",
              fullName: [rawUser.first_name, rawUser.last_name]
                .filter(Boolean)
                .join(" ")
                .trim(),
            }
          : null;

      if (!cancelled) {
        setIsTelegram(true);
        setUser(mappedUser);
        setInitData(tg.initData || "");
      }
      return true;
    }

    let intervalId: number | null = null;

    void Promise.resolve().then(() => {
      if (cancelled) return;
      if (tryInitTelegram()) return;

      intervalId = window.setInterval(() => {
        attempts += 1;
        if (tryInitTelegram() || attempts >= 30) {
          if (intervalId !== null) {
            window.clearInterval(intervalId);
            intervalId = null;
          }
        }
      }, 150);
    });

    return () => {
      cancelled = true;
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, []);

  const notifySuccess = useCallback(() => {
    window.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.("success");
  }, []);

  return {
    isTelegram,
    user,
    initData,
    notifySuccess,
  };
}
