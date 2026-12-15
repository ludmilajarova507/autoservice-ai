import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";

function buildSignedInitData(
  userObj: {
    id: number;
    first_name: string;
    last_name: string;
    username: string;
  },
  token: string
): string {
  const authDate = String(Math.floor(Date.now() / 1000));
  const params = new URLSearchParams();
  params.set("auth_date", authDate);
  params.set("query_id", "AAHdF6IQAAAAAN0XohDhrOrc");
  params.set("user", JSON.stringify(userObj));

  const dataCheckString = Array.from(params.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");

  const secretKey = createHmac("sha256", "WebAppData").update(token).digest();
  const hash = createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest("hex");

  params.set("hash", hash);
  return params.toString();
}

test.describe.serial("Апекс Сервис — сквозные E2E-тесты", () => {
  test("1. Главная страница: видео, дизайн-система, цены в сумах, отсутствие /admin и адаптивность", async ({
    page,
  }) => {
    const appErrors: string[] = [];
    page.on("pageerror", (error) => {
      appErrors.push(error.message);
    });
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        const text = msg.text();
        const url = msg.location()?.url || "";
        if (!url.includes("telegram.org") && !text.includes("telegram.org")) {
          appErrors.push(`${text}${url ? ` (${url})` : ""}`);
        }
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "domcontentloaded" });

    const heroVideo = page.locator('video[src="/videos/hero-bg.mp4"]');
    await expect(heroVideo).toBeVisible();

    const videoToggle = page.getByTestId("hero-video-toggle");
    await expect(videoToggle).toBeVisible();
    await videoToggle.click();

    await expect(page.locator("body")).toContainText("Апекс Сервис");
    await expect(page.locator("body")).toContainText("сум");
    await expect(page.locator("body")).toContainText("+998");

    const adminLinks = page.locator('a[href*="/admin"]');
    await expect(adminLinks).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText("Админка");

    await page.getByRole("tab", { name: "Диагностика" }).click();
    await expect(
      page.getByRole("heading", { name: "Компьютерная диагностика всех блоков" })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Аппаратная замена масла в АКПП" })
    ).toHaveCount(0);

    await page.getByRole("tab", { name: "Все" }).click();
    await expect(
      page.getByRole("heading", { name: "Аппаратная замена масла в АКПП" })
    ).toBeVisible();

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 2
    );
    expect(desktopOverflow).toBe(true);

    await page.setViewportSize({ width: 320, height: 568 });
    const miniWidthOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 2
    );
    expect(miniWidthOverflow).toBe(true);

    const h1Box = await page.locator("h1").boundingBox();
    expect(h1Box).not.toBeNull();
    expect(h1Box!.x).toBeGreaterThanOrEqual(0);
    expect(h1Box!.x + h1Box!.width).toBeLessThanOrEqual(321);

    await page.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth + 2
    );
    expect(mobileOverflow).toBe(true);

    expect(appErrors).toEqual([]);
  });

  test("2. Форма записи: валидация +998 и отправка заявки в БД и Telegram-бот", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const bookingSection = page.locator("#booking");
    await bookingSection.scrollIntoViewIfNeeded();

    await page.locator("#booking-name").fill("Фаррух Алимов");
    await page.locator("#booking-phone").fill("9012");
    await page.locator("#booking-car").fill("Chevrolet Malibu 2");
    await page.locator("#booking-date").fill("2026-12-22");
    await bookingSection
      .getByRole("button", { name: "Отправить заявку на запись" })
      .click();

    await expect(bookingSection).toContainText(
      "Введите номер в формате Узбекистана: +998 90 123-45-67"
    );

    await page.locator("#booking-phone").fill("901234567");
    await expect(page.locator("#booking-phone")).toHaveValue(
      "+998 90 123-45-67"
    );
    await page.locator("#booking-comment").fill("Нужна проверка ходовой");
    await bookingSection
      .getByRole("button", { name: "Отправить заявку на запись" })
      .click();

    const statusBanner = bookingSection.getByRole("status");
    await expect(statusBanner).toBeVisible();
    await expect(statusBanner).toContainText("Заявка #");
    await expect(statusBanner).toContainText("Фаррух Алимов");
    await expect(statusBanner).toContainText(
      "Уведомление передано в Telegram-бот техцентра."
    );
  });

  test("3. ИИ-ассистент: БД -> ИИ + автосохранение -> повторный ответ из БД, без edit/delete у клиента", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    await page.getByTestId("assistant-toggle").click();
    const input = page.getByTestId("assistant-input");
    const sendBtn = page.getByTestId("assistant-send");

    // 1. Известный вопрос из базы знаний
    await input.fill("Сколько стоит компьютерная диагностика?");
    await sendBtn.click();

    const chatMessages = page.locator('[data-testid^="chat-message-"]');
    await expect(chatMessages).toHaveCount(2);
    await expect(chatMessages.nth(1)).toContainText("База знаний");
    await expect(chatMessages.nth(1)).toContainText("180 000 сум");

    // У пользователя не должно быть кнопок редактирования и удаления
    await expect(page.getByTestId("edit-message-btn")).toHaveCount(0);
    await expect(page.getByTestId("delete-message-btn")).toHaveCount(0);

    // 2. Новый вопрос -> ответ от ИИ (MOCK_AI) и автозапись в БД
    const newQuestion = "Делаете ли вы полировку фар и замену линз?";
    await input.fill(newQuestion);
    await sendBtn.click();

    await expect(chatMessages).toHaveCount(4);
    await expect(chatMessages.nth(3)).toContainText("ИИ · сохранено в базу");

    // 3. Перезагрузка страницы -> история сохранена, повторный вопрос берётся уже из БД
    await page.reload();
    await page.getByTestId("assistant-toggle").click();
    await expect(chatMessages).toHaveCount(4);

    await page.getByTestId("assistant-input").fill(newQuestion);
    await page.getByTestId("assistant-send").click();

    await expect(chatMessages).toHaveCount(6);
    await expect(chatMessages.nth(5)).toContainText("База знаний");
  });

  test("4. Админ-панель /admin: авторизация, контент, услуги, Q&A, сообщения и заявки", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/admin");

    await expect(page.getByTestId("admin-login-form")).toBeVisible();
    await page.getByTestId("admin-password-input").fill("wrong-password");
    await page.getByTestId("admin-login-submit").click();
    await expect(page.getByTestId("admin-login-error")).toBeVisible();

    await page.getByTestId("admin-password-input").fill("e2e-admin-password");
    await page.getByTestId("admin-login-submit").click();
    await expect(page.getByTestId("admin-tab-content")).toBeVisible();

    // Контент сайта
    const heroTitleInput = page.getByTestId("admin-content-hero-title");
    await heroTitleInput.fill("Апекс Сервис — E2E Проверка");
    await page.getByTestId("admin-content-save").click();
    await expect(page.getByTestId("admin-toast")).toContainText(
      "Контент сайта обновлён"
    );

    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Апекс Сервис — E2E Проверка");

    await page.goto("/admin");
    await expect(page.getByTestId("admin-tab-services")).toBeVisible();

    // Услуги в сумах (создание и удаление)
    await page.getByTestId("admin-tab-services").click();
    await page
      .getByTestId("admin-service-title-input")
      .fill("Промывка форсунок E2E");
    await page.getByTestId("admin-service-price-input").fill("240000");
    await page
      .getByTestId("admin-service-desc-input")
      .fill("Ультразвуковая очистка форсунок на стенде.");
    await page.getByTestId("admin-service-create-btn").click();

    const createdServiceCard = page
      .locator('[data-testid^="admin-service-item-"]')
      .filter({ hasText: "Промывка форсунок E2E" });
    await expect(createdServiceCard).toBeVisible();
    await expect(createdServiceCard).toContainText("240 000 сум");
    await createdServiceCard
      .getByRole("button", { name: "Удалить услугу" })
      .click();
    await expect(createdServiceCard).toHaveCount(0);

    // База Q&A (проверка записи от ИИ + ручное создание/удаление)
    await page.getByTestId("admin-tab-qa").click();
    const aiQaCard = page
      .locator('[data-testid^="admin-qa-item-"]')
      .filter({ hasText: "Делаете ли вы полировку фар и замену линз?" });
    await expect(aiQaCard).toBeVisible();
    await expect(aiQaCard).toContainText("Сохранено ИИ");

    await page
      .getByTestId("admin-qa-question-input")
      .fill("Сколько стоит сход-развал E2E?");
    await page
      .getByTestId("admin-qa-answer-input")
      .fill("3D развал-схождение стоит от 350 000 сум.");
    await page.getByTestId("admin-qa-create-btn").click();

    const createdQaCard = page
      .locator('[data-testid^="admin-qa-item-"]')
      .filter({ hasText: "Сколько стоит сход-развал E2E?" });
    await expect(createdQaCard).toBeVisible();
    await createdQaCard
      .getByRole("button", { name: "Удалить запись Q&A" })
      .click();
    await expect(createdQaCard).toHaveCount(0);

    // Сообщения (редактирование и удаление администратором)
    await page.getByTestId("admin-tab-messages").click();
    const firstMsgCard = page
      .locator('[data-testid^="admin-message-item-"]')
      .first();
    await expect(firstMsgCard).toBeVisible();
    await firstMsgCard
      .getByRole("button", { name: "Редактировать сообщение" })
      .click();
    await firstMsgCard
      .locator("textarea")
      .fill("Отредактировано администратором E2E");
    await firstMsgCard.getByRole("button", { name: "Сохранить" }).click();
    await expect(firstMsgCard).toContainText(
      "Отредактировано администратором E2E"
    );

    const editedCard = page
      .locator('[data-testid^="admin-message-item-"]')
      .filter({ hasText: "Отредактировано администратором E2E" });
    await editedCard
      .getByRole("button", { name: "Удалить сообщение" })
      .click();
    await expect(editedCard).toHaveCount(0);

    // Заявки (статус Telegram-бота, смена статуса и удаление)
    await page.getByTestId("admin-tab-bookings").click();
    await expect(page.getByTestId("admin-telegram-status")).toContainText(
      "Telegram-бот подключён"
    );

    const bookingCard = page
      .locator('[data-testid^="admin-booking-item-"]')
      .filter({ hasText: "Фаррух Алимов" });
    await expect(bookingCard).toBeVisible();
    await expect(bookingCard).toContainText("Отправлено в бот");
    await bookingCard
      .getByLabel("Статус заявки")
      .selectOption("in_progress");
    await expect(page.getByTestId("admin-toast")).toContainText(
      "Статус заявки обновлён."
    );
    await bookingCard
      .getByRole("button", { name: "Удалить заявку" })
      .click();
    await expect(bookingCard).toHaveCount(0);

    await page.getByTestId("admin-logout-btn").click();
    await expect(page.getByTestId("admin-login-form")).toBeVisible();
  });

  test("5. Telegram Mini App: HMAC-валидация initData, webhook /start и адаптация формы", async ({
    page,
    request,
  }) => {
    const tgUser = {
      id: 515151,
      first_name: "Дильшод",
      last_name: "Рахимов",
      username: "dilshod_uz",
    };
    const signedInitData = buildSignedInitData(tgUser, "123456:e2e-bot-token");

    const validRes = await request.post("/api/telegram/validate", {
      data: { initData: signedInitData },
    });
    expect(validRes.status()).toBe(200);
    const validBody = (await validRes.json()) as {
      valid: boolean;
      user: { id: number };
    };
    expect(validBody.valid).toBe(true);
    expect(validBody.user.id).toBe(515151);

    const badRes = await request.post("/api/telegram/validate", {
      data: { initData: signedInitData.replace("515151", "999999") },
    });
    expect(badRes.status()).toBe(401);

    const badWebhook = await request.post("/api/telegram/webhook", {
      data: { message: { text: "/start", chat: { id: 515151 } } },
    });
    expect(badWebhook.status()).toBe(401);

    const okWebhook = await request.post("/api/telegram/webhook", {
      headers: { "x-telegram-bot-api-secret-token": "e2e-webhook-secret" },
      data: { message: { text: "/start", chat: { id: 515151 } } },
    });
    expect(okWebhook.status()).toBe(200);
    const webhookBody = (await okWebhook.json()) as {
      ok: boolean;
      handled: string;
    };
    expect(webhookBody.ok).toBe(true);
    expect(webhookBody.handled).toBe("start");

    await page.addInitScript(
      ({ initData, user }) => {
        Object.defineProperty(window, "Telegram", {
          configurable: true,
          value: {
            WebApp: {
              initData,
              platform: "tdesktop",
              initDataUnsafe: { user },
              ready: () => {},
              expand: () => {},
              setHeaderColor: () => {},
              setBackgroundColor: () => {},
            },
          },
        });
      },
      { initData: signedInitData, user: tgUser }
    );

    await page.setViewportSize({ width: 340, height: 640 });
    await page.goto("/");
    const miniAppBanner = page.getByTestId("telegram-miniapp-banner");
    await expect(miniAppBanner).toBeVisible();
    await expect(miniAppBanner).toContainText("@dilshod_uz");
    await expect(page.locator("#booking-name")).toHaveValue("Дильшод Рахимов");

    const miniAppDock = page.getByTestId("telegram-miniapp-dock");
    await expect(miniAppDock).toBeVisible();
    await miniAppDock.getByTestId("assistant-toggle").click();
    await expect(page.getByTestId("assistant-input")).toBeVisible();
  });
});
