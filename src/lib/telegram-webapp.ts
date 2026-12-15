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

    async function initTelegram() {
      await Promise.resolve();
      if (cancelled || typeof window === "undefined") return;

      const tg = window.Telegram?.WebApp;
      if (!tg) return;

      const hasInitData = Boolean(tg.initData && tg.initData.length > 0);
      const hasTelegramPlatform = Boolean(
        tg.platform && tg.platform !== "unknown"
      );

      if (!hasInitData && !hasTelegramPlatform) {
        return;
      }

      tg.ready?.();
      tg.expand?.();
      tg.setHeaderColor?.("#111B13");
      tg.setBackgroundColor?.("#111B13");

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
    }

    void initTelegram();

    return () => {
      cancelled = true;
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
