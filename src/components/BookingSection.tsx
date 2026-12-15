"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import {
  formatUzPhone,
  isValidUzPhone,
  type ServiceItem,
  type SiteContent,
} from "@/lib/default-content";
import type { TelegramClientUser } from "@/lib/telegram-webapp";

interface BookingSectionProps {
  content: SiteContent;
  services: ServiceItem[];
  selectedService: string;
  onChangeService: (serviceTitle: string) => void;
  isTelegram?: boolean;
  telegramUser?: TelegramClientUser | null;
  telegramInitData?: string;
  onTelegramSuccess?: () => void;
}

interface FormErrors {
  customerName?: string;
  phone?: string;
  carModel?: string;
  preferredDate?: string;
}

const inputClass =
  "mt-1.5 h-11 w-full rounded-[2px] border border-[#C9C1B2] bg-[#EDE6DC] px-3.5 text-[16px] text-[#373026] placeholder:text-[#877E6F] focus:border-[#3E1012] focus:outline-none sm:text-[13px]";

const labelClass =
  "block text-[10px] font-medium uppercase tracking-[0.14em] text-[#6E6659]";

export function BookingSection({
  content,
  services,
  selectedService,
  onChangeService,
  isTelegram = false,
  telegramUser = null,
  telegramInitData = "",
  onTelegramSuccess,
}: BookingSectionProps) {
  const [customerName, setCustomerName] = useState("");
  const [nameTouched, setNameTouched] = useState(false);
  const [phone, setPhone] = useState("+998 ");
  const [carModel, setCarModel] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [comment, setComment] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<{
    id: number;
    name: string;
    phone: string;
    service: string;
    telegramSent: boolean;
  } | null>(null);

  const effectiveCustomerName =
    customerName ||
    (!nameTouched && isTelegram && telegramUser?.fullName
      ? telegramUser.fullName
      : "");

  function handlePhoneChange(nextValue: string) {
    setPhone(formatUzPhone(nextValue));
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: undefined }));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    const nextErrors: FormErrors = {};
    if (effectiveCustomerName.trim().length < 2) {
      nextErrors.customerName = "Укажите ваше имя (минимум 2 символа)";
    }
    if (!isValidUzPhone(phone)) {
      nextErrors.phone =
        "Введите номер в формате Узбекистана: +998 90 123-45-67";
    }
    if (carModel.trim().length < 2) {
      nextErrors.carModel = "Укажите марку и модель автомобиля";
    }
    if (!preferredDate) {
      nextErrors.preferredDate = "Выберите желаемую дату визита";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const chosenService =
      selectedService || services[0]?.title || "Диагностика автомобиля";

    setErrors({});
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: effectiveCustomerName.trim(),
          phone,
          carModel: carModel.trim(),
          serviceTitle: chosenService,
          preferredDate,
          comment: comment.trim(),
          source: isTelegram ? "telegram" : "web",
          telegramUserId: telegramUser ? String(telegramUser.id) : "",
          telegramInitData,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        booking?: {
          id: number;
          customerName: string;
          phone: string;
          serviceTitle: string;
          telegramSent?: boolean;
        };
      };

      if (!response.ok || !payload.booking) {
        setSubmitError(
          payload.error || "Не удалось отправить заявку. Попробуйте ещё раз."
        );
        return;
      }

      onTelegramSuccess?.();
      setSubmittedSummary({
        id: payload.booking.id,
        name: payload.booking.customerName,
        phone: payload.booking.phone,
        service: payload.booking.serviceTitle,
        telegramSent: Boolean(payload.booking.telegramSent),
      });
      setCustomerName("");
      setNameTouched(false);
      setPhone("+998 ");
      setCarModel("");
      setPreferredDate("");
      setComment("");
    } catch {
      setSubmitError("Ошибка соединения с сервером. Повторите попытку.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      id="booking"
      className="bg-[#EEE7DD] py-12 text-[#373026] sm:py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-3.5 sm:px-4 md:px-8 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#877E6F] sm:text-[11px] sm:tracking-[0.2em]">
            Обратная связь
          </p>
          <h2 className="mt-2 break-words font-serif text-[clamp(22px,6vw,36px)] leading-[1.12] font-normal uppercase tracking-[0.04em] text-[#373026] sm:tracking-[0.07em]">
            Запись в техцентр
          </h2>
          <div className="my-5 h-px w-8 bg-[#877E6F]" />
          <p className="text-[13px] leading-[1.65] text-[#6E6659]">
            Оставьте контакты и описание задачи. Заявка сразу поступает
            мастеру-приёмщику и дублируется в Telegram-бот сервиса.
          </p>

          <dl className="mt-8 space-y-4 border-t border-[#D9D3C5] pt-6">
            <div className="flex items-start gap-3">
              <MapPin
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3E1012]"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#877E6F]">
                  Адрес
                </dt>
                <dd className="mt-0.5 text-[13px] font-medium text-[#373026]">
                  {content.address}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3E1012]"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#877E6F]">
                  Режим работы
                </dt>
                <dd className="mt-0.5 text-[13px] font-medium text-[#373026]">
                  {content.workingHours}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3E1012]"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#877E6F]">
                  Приёмка и консультация
                </dt>
                <dd className="mt-0.5 font-mono text-[14px] font-medium text-[#373026] tabular-nums">
                  <a
                    href={`tel:${content.phone.replace(/[^\d+]/g, "")}`}
                    className="underline decoration-[#D9D3C5] underline-offset-4 hover:decoration-[#3E1012]"
                  >
                    {content.phone}
                  </a>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail
                className="mt-0.5 h-4 w-4 shrink-0 text-[#3E1012]"
                strokeWidth={1.5}
              />
              <div>
                <dt className="text-[10px] uppercase tracking-[0.14em] text-[#877E6F]">
                  Электронная почта
                </dt>
                <dd className="mt-0.5 text-[13px] font-medium text-[#373026]">
                  {content.email}
                </dd>
              </div>
            </div>
          </dl>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-[2px] border border-[#D9D3C5] bg-[#EDE6DC]/65 p-4 sm:p-6 md:p-8">
            <form onSubmit={handleSubmit} noValidate>
              {submitError && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-[2px] border border-[#991B1B]/40 bg-[#991B1B]/10 p-4 text-[13px] text-[#7F1D1D]"
                >
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    strokeWidth={1.5}
                  />
                  <span>{submitError}</span>
                </div>
              )}

              {submittedSummary && (
                <div
                  role="status"
                  className="mb-6 flex items-start gap-3 rounded-[2px] border border-[#14532D]/35 bg-[#14532D]/10 p-4 text-[13px] text-[#14532D]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0"
                    strokeWidth={1.5}
                  />
                  <div>
                    <div className="font-semibold">
                      Заявка #{submittedSummary.id} принята,{" "}
                      {submittedSummary.name}
                    </div>
                    <p className="mt-1">
                      Услуга: {submittedSummary.service}. Перезвоним на{" "}
                      <span className="font-mono tabular-nums">
                        {submittedSummary.phone}
                      </span>{" "}
                      в течение 15 минут в рабочее время.
                      {submittedSummary.telegramSent &&
                        " Уведомление передано в Telegram-бот техцентра."}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="booking-name" className={labelClass}>
                    Ваше имя
                  </label>
                  <input
                    id="booking-name"
                    name="customerName"
                    type="text"
                    value={effectiveCustomerName}
                    onChange={(e) => {
                      setNameTouched(true);
                      setCustomerName(e.target.value);
                      if (errors.customerName) {
                        setErrors((prev) => ({
                          ...prev,
                          customerName: undefined,
                        }));
                      }
                    }}
                    placeholder="Тимур Каримов"
                    className={inputClass}
                  />
                  {errors.customerName && (
                    <p className="mt-1.5 text-[12px] text-[#991B1B]">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-phone" className={labelClass}>
                    Телефон (+998)
                  </label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    value={phone}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="+998 90 123-45-67"
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-[12px] text-[#991B1B]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-car" className={labelClass}>
                    Марка и модель автомобиля
                  </label>
                  <input
                    id="booking-car"
                    name="carModel"
                    type="text"
                    value={carModel}
                    onChange={(e) => {
                      setCarModel(e.target.value);
                      if (errors.carModel) {
                        setErrors((prev) => ({ ...prev, carModel: undefined }));
                      }
                    }}
                    placeholder="Chevrolet Malibu 2 / Kia K5"
                    className={inputClass}
                  />
                  {errors.carModel && (
                    <p className="mt-1.5 text-[12px] text-[#991B1B]">
                      {errors.carModel}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="booking-date" className={labelClass}>
                    Желаемая дата визита
                  </label>
                  <input
                    id="booking-date"
                    name="preferredDate"
                    type="date"
                    value={preferredDate}
                    onChange={(e) => {
                      setPreferredDate(e.target.value);
                      if (errors.preferredDate) {
                        setErrors((prev) => ({
                          ...prev,
                          preferredDate: undefined,
                        }));
                      }
                    }}
                    className={`${inputClass} font-mono tabular-nums`}
                  />
                  {errors.preferredDate && (
                    <p className="mt-1.5 text-[12px] text-[#991B1B]">
                      {errors.preferredDate}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="booking-service" className={labelClass}>
                  Интересующая услуга
                </label>
                <select
                  id="booking-service"
                  name="serviceTitle"
                  value={selectedService}
                  onChange={(e) => onChangeService(e.target.value)}
                  className={inputClass}
                >
                  {services.map((service) => (
                    <option key={service.id} value={service.title}>
                      {service.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-4">
                <label htmlFor="booking-comment" className={labelClass}>
                  Комментарий или симптомы неисправности
                </label>
                <textarea
                  id="booking-comment"
                  name="comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Опишите шум, ошибку на панели приборов или нужные работы"
                  className="mt-1.5 w-full rounded-[2px] border border-[#C9C1B2] bg-[#EDE6DC] p-3.5 text-[16px] text-[#373026] placeholder:text-[#877E6F] focus:border-[#3E1012] focus:outline-none sm:text-[13px]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-[2px] bg-[#3E1012] px-6 text-[11px] font-medium uppercase tracking-[0.16em] text-[#F7FCF6] transition-colors duration-150 hover:bg-[#4D1D1F] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3E1012] sm:w-auto"
              >
                <CalendarCheck className="h-3.5 w-3.5" strokeWidth={1.5} />
                <span>
                  {isSubmitting
                    ? "Отправка заявки..."
                    : "Отправить заявку на запись"}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
