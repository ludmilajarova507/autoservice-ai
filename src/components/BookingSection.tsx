"use client";

import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
} from "lucide-react";
import {
  formatUzPhone,
  isValidUzPhone,
  type ServiceItem,
  type SiteContent,
} from "@/lib/default-content";
import { SpotlightCard } from "./ui/SpotlightCard";

interface BookingSectionProps {
  content: SiteContent;
  services: ServiceItem[];
  selectedService: string;
  onChangeService: (serviceTitle: string) => void;
}

interface FormErrors {
  customerName?: string;
  phone?: string;
  carModel?: string;
  preferredDate?: string;
}

export function BookingSection({
  content,
  services,
  selectedService,
  onChangeService,
}: BookingSectionProps) {
  const [customerName, setCustomerName] = useState("");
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
  } | null>(null);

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
    if (customerName.trim().length < 2) {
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
          customerName: customerName.trim(),
          phone,
          carModel: carModel.trim(),
          serviceTitle: chosenService,
          preferredDate,
          comment: comment.trim(),
          source: "web",
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        booking?: { id: number; customerName: string; phone: string; serviceTitle: string };
      };

      if (!response.ok || !payload.booking) {
        setSubmitError(
          payload.error || "Не удалось отправить заявку. Попробуйте ещё раз."
        );
        return;
      }

      setSubmittedSummary({
        id: payload.booking.id,
        name: payload.booking.customerName,
        phone: payload.booking.phone,
        service: payload.booking.serviceTitle,
      });
      setCustomerName("");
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
      className="border-b border-white/10 bg-[#09090B] py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-[1280px] grid-cols-1 gap-10 px-4 md:px-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-[12px] text-[#EA580C]">
            [05] Обратная связь и запись
          </p>
          <h2 className="mt-2 text-[28px] leading-[1.12] font-medium tracking-[-0.02em] text-[#FAFAFA] md:text-[38px]">
            Запись в техцентр и обратная связь
          </h2>
          <p className="mt-3 max-w-[36rem] text-[14px] leading-[1.6] text-[#A1A1AA]">
            Оставьте контакты и описание задачи. Заявка сразу поступит
            мастеру-приёмщику и в Telegram-бот техцентра.
          </p>

          <SpotlightCard className="mt-8 p-6 md:p-8">
            <form onSubmit={handleSubmit} noValidate>
              {submitError && (
                <div
                  role="alert"
                  className="mb-6 flex items-start gap-3 rounded-xl border border-[#DC2626]/40 bg-[#DC2626]/10 p-4 text-[14px] text-[#FCA5A5]"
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
                  className="mb-6 flex items-start gap-3 rounded-xl border border-[#16A34A]/35 bg-[#16A34A]/10 p-4 text-[14px] text-[#FAFAFA]"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#4ADE80]"
                    strokeWidth={1.5}
                  />
                  <div>
                    <div className="font-medium">
                      Заявка #{submittedSummary.id} принята,{" "}
                      {submittedSummary.name}
                    </div>
                    <p className="mt-1 text-[#A1A1AA]">
                      Услуга: {submittedSummary.service}. Перезвоним на{" "}
                      <span className="font-mono text-[#FAFAFA] tabular-nums">
                        {submittedSummary.phone}
                      </span>{" "}
                      в течение 15 минут в рабочее время.
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-[13px] font-medium text-[#E4E4E7]"
                  >
                    Ваше имя
                  </label>
                  <input
                    id="booking-name"
                    name="customerName"
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      if (errors.customerName) {
                        setErrors((prev) => ({
                          ...prev,
                          customerName: undefined,
                        }));
                      }
                    }}
                    placeholder="Тимур Каримов"
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#09090B] px-3.5 text-[14px] text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#EA580C] focus:outline-none"
                  />
                  {errors.customerName && (
                    <p className="mt-1.5 text-[12px] text-[#F87171]">
                      {errors.customerName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-[13px] font-medium text-[#E4E4E7]"
                  >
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
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#09090B] px-3.5 font-mono text-[14px] text-[#FAFAFA] tabular-nums placeholder:text-[#52525B] focus:border-[#EA580C] focus:outline-none"
                  />
                  {errors.phone && (
                    <p className="mt-1.5 text-[12px] text-[#F87171]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-car"
                    className="block text-[13px] font-medium text-[#E4E4E7]"
                  >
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
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#09090B] px-3.5 text-[14px] text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#EA580C] focus:outline-none"
                  />
                  {errors.carModel && (
                    <p className="mt-1.5 text-[12px] text-[#F87171]">
                      {errors.carModel}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-date"
                    className="block text-[13px] font-medium text-[#E4E4E7]"
                  >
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
                    className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#09090B] px-3.5 font-mono text-[14px] text-[#FAFAFA] tabular-nums focus:border-[#EA580C] focus:outline-none"
                  />
                  {errors.preferredDate && (
                    <p className="mt-1.5 text-[12px] text-[#F87171]">
                      {errors.preferredDate}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="booking-service"
                  className="block text-[13px] font-medium text-[#E4E4E7]"
                >
                  Интересующая услуга
                </label>
                <select
                  id="booking-service"
                  name="serviceTitle"
                  value={selectedService}
                  onChange={(e) => onChangeService(e.target.value)}
                  className="mt-1.5 h-11 w-full rounded-lg border border-white/12 bg-[#09090B] px-3.5 text-[14px] text-[#FAFAFA] focus:border-[#EA580C] focus:outline-none"
                >
                  {services.map((service) => (
                    <option key={service.id} value={service.title}>
                      {service.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="booking-comment"
                  className="block text-[13px] font-medium text-[#E4E4E7]"
                >
                  Комментарий или симптомы неисправности
                </label>
                <textarea
                  id="booking-comment"
                  name="comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Опишите шум, ошибку на панели приборов или нужные работы"
                  className="mt-1.5 w-full rounded-lg border border-white/12 bg-[#09090B] p-3.5 text-[14px] text-[#FAFAFA] placeholder:text-[#52525B] focus:border-[#EA580C] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-6 text-[14px] font-medium text-white transition-[background-color,transform,opacity] duration-150 hover:bg-[#C2410C] active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#EA580C] sm:w-auto"
              >
                <CalendarCheck className="h-4 w-4" strokeWidth={1.5} />
                <span>
                  {isSubmitting
                    ? "Отправка заявки..."
                    : "Отправить заявку на запись"}
                </span>
              </button>
            </form>
          </SpotlightCard>
        </div>

        <div className="lg:col-span-5 lg:pt-20">
          <SpotlightCard className="p-6 md:p-8">
            <h3 className="text-[19px] font-medium text-[#FAFAFA]">
              Контакты техцентра
            </h3>

            <dl className="mt-6 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]"
                  strokeWidth={1.5}
                />
                <div>
                  <dt className="text-[12px] text-[#71717A]">Адрес</dt>
                  <dd className="mt-0.5 text-[15px] font-medium text-[#FAFAFA]">
                    {content.address}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]"
                  strokeWidth={1.5}
                />
                <div>
                  <dt className="text-[12px] text-[#71717A]">Режим работы</dt>
                  <dd className="mt-0.5 text-[15px] font-medium text-[#FAFAFA]">
                    {content.workingHours}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#EA580C]"
                  strokeWidth={1.5}
                />
                <div>
                  <dt className="text-[12px] text-[#71717A]">
                    Приёмка и консультация
                  </dt>
                  <dd className="mt-0.5 font-mono text-[15px] font-medium text-[#FAFAFA] tabular-nums">
                    <a
                      href={`tel:${content.phone.replace(/[^\d+]/g, "")}`}
                      className="underline decoration-white/20 underline-offset-4 hover:decoration-[#EA580C]"
                    >
                      {content.phone}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-8 border-t border-white/10 pt-5 text-[13px] leading-[1.6] text-[#A1A1AA]">
              Оплата принимается в узбекских сумах наличными, картами Uzcard,
              Humo, Visa, Mastercard и перечислением для корпоративных
              автопарков.
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
