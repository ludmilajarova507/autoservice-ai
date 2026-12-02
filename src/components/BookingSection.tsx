"use client";

import { useState, type FormEvent } from "react";
import { CalendarCheck, CheckCircle2, Clock, MapPin, Phone } from "lucide-react";
import {
  formatUzPhone,
  isValidUzPhone,
  type ServiceItem,
  type SiteContent,
} from "@/lib/default-content";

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
  const [submittedSummary, setSubmittedSummary] = useState<{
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

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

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
    setSubmittedSummary({
      name: customerName.trim(),
      phone,
      service: chosenService,
    });
    setCustomerName("");
    setPhone("+998 ");
    setCarModel("");
    setPreferredDate("");
    setComment("");
  }

  return (
    <section
      id="booking"
      className="border-b border-[#1F1B16]/10 bg-[#F7F4EE] py-16 md:py-24"
    >
      <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-10 px-6 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="font-mono text-[13px] text-[#7B7266]">
            [04] Обратная связь и запись
          </p>
          <h2 className="mt-2 text-[28px] leading-[1.15] font-medium tracking-[-0.015em] text-[#1F1B16] md:text-[36px]">
            Запись в техцентр и обратная связь
          </h2>
          <p className="mt-3 max-w-[36rem] text-[15px] leading-[1.6] text-[#5E554A]">
            Оставьте контакты и описание задачи. Заявка поступит мастеру-приёмщику
            в панель управления и в Telegram-бота сервиса.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-8 rounded-2xl border border-[#1F1B16]/10 bg-[#FDFBF7] p-6 md:p-8"
          >
            {submittedSummary && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-xl border border-[#16A34A]/25 bg-[#16A34A]/8 p-4 text-[14px] text-[#1F1B16]"
              >
                <CheckCircle2
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]"
                  strokeWidth={1.5}
                />
                <div>
                  <div className="font-medium">
                    Заявка принята, {submittedSummary.name}
                  </div>
                  <p className="mt-1 text-[#5E554A]">
                    Услуга: {submittedSummary.service}. Перезвоним на{" "}
                    <span className="font-mono tabular-nums">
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
                  className="block text-[13px] font-medium text-[#1F1B16]"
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
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#1F1B16]/15 bg-[#F7F4EE] px-3.5 text-[14px] text-[#1F1B16] placeholder:text-[#7B7266]/70 focus:border-[#C2410C] focus:outline-none"
                />
                {errors.customerName && (
                  <p className="mt-1.5 text-[12px] text-[#DC2626]">
                    {errors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-phone"
                  className="block text-[13px] font-medium text-[#1F1B16]"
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
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#1F1B16]/15 bg-[#F7F4EE] px-3.5 font-mono text-[14px] text-[#1F1B16] tabular-nums placeholder:text-[#7B7266]/70 focus:border-[#C2410C] focus:outline-none"
                />
                {errors.phone && (
                  <p className="mt-1.5 text-[12px] text-[#DC2626]">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-car"
                  className="block text-[13px] font-medium text-[#1F1B16]"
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
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#1F1B16]/15 bg-[#F7F4EE] px-3.5 text-[14px] text-[#1F1B16] placeholder:text-[#7B7266]/70 focus:border-[#C2410C] focus:outline-none"
                />
                {errors.carModel && (
                  <p className="mt-1.5 text-[12px] text-[#DC2626]">
                    {errors.carModel}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-date"
                  className="block text-[13px] font-medium text-[#1F1B16]"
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
                  className="mt-1.5 h-11 w-full rounded-lg border border-[#1F1B16]/15 bg-[#F7F4EE] px-3.5 font-mono text-[14px] text-[#1F1B16] tabular-nums focus:border-[#C2410C] focus:outline-none"
                />
                {errors.preferredDate && (
                  <p className="mt-1.5 text-[12px] text-[#DC2626]">
                    {errors.preferredDate}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label
                htmlFor="booking-service"
                className="block text-[13px] font-medium text-[#1F1B16]"
              >
                Интересующая услуга
              </label>
              <select
                id="booking-service"
                name="serviceTitle"
                value={selectedService}
                onChange={(e) => onChangeService(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-lg border border-[#1F1B16]/15 bg-[#F7F4EE] px-3.5 text-[14px] text-[#1F1B16] focus:border-[#C2410C] focus:outline-none"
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
                className="block text-[13px] font-medium text-[#1F1B16]"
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
                className="mt-1.5 w-full rounded-lg border border-[#1F1B16]/15 bg-[#F7F4EE] p-3.5 text-[14px] text-[#1F1B16] placeholder:text-[#7B7266]/70 focus:border-[#C2410C] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#C2410C] px-6 text-[15px] font-medium text-[#FDFBF7] transition-[background-color,transform] duration-150 hover:bg-[#9A3412] active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C2410C] sm:w-auto"
            >
              <CalendarCheck className="h-4 w-4" strokeWidth={1.5} />
              <span>Отправить заявку на запись</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-5 lg:pt-20">
          <div className="rounded-2xl border border-[#1F1B16]/10 bg-[#FDFBF7] p-6 md:p-8">
            <h3 className="text-[19px] font-medium text-[#1F1B16]">
              Контакты техцентра
            </h3>

            <dl className="mt-6 space-y-5">
              <div className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C]"
                  strokeWidth={1.5}
                />
                <div>
                  <dt className="text-[13px] text-[#7B7266]">Адрес</dt>
                  <dd className="mt-0.5 text-[15px] font-medium text-[#1F1B16]">
                    {content.address}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C]"
                  strokeWidth={1.5}
                />
                <div>
                  <dt className="text-[13px] text-[#7B7266]">Режим работы</dt>
                  <dd className="mt-0.5 text-[15px] font-medium text-[#1F1B16]">
                    {content.workingHours}
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C]"
                  strokeWidth={1.5}
                />
                <div>
                  <dt className="text-[13px] text-[#7B7266]">
                    Приёмка и консультация
                  </dt>
                  <dd className="mt-0.5 font-mono text-[15px] font-medium text-[#1F1B16] tabular-nums">
                    <a
                      href={`tel:${content.phone.replace(/[^\d+]/g, "")}`}
                      className="underline decoration-[#1F1B16]/20 underline-offset-4 hover:decoration-[#C2410C]"
                    >
                      {content.phone}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>

            <div className="mt-8 border-t border-[#1F1B16]/8 pt-5 text-[13px] leading-[1.6] text-[#5E554A]">
              Оплата принимается в узбекских сумах наличными, картами Uzcard,
              Humo, Visa, Mastercard и перечислением для корпоративных автопарков.
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
