import Link from "next/link";
import { ArrowLeft, Wrench } from "lucide-react";

export default function AdminPlaceholderPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F4EE] px-6 py-16 text-[#1F1B16]">
      <div className="w-full max-w-lg rounded-2xl border border-[#1F1B16]/10 bg-[#FDFBF7] p-8">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#1F1B16] text-[#F7F4EE]">
          <Wrench className="h-[18px] w-[18px]" strokeWidth={1.5} />
        </div>
        <h1 className="mt-5 text-[24px] font-medium">
          Панель администратора готовится
        </h1>
        <p className="mt-2 text-[15px] leading-[1.6] text-[#5E554A]">
          Сейчас завершён Шаг 2 (визуальная часть сайта в узбекских сумах).
          Подключение базы данных Neon через Neon CLI и полная админ-панель
          будут реализованы на Шагах 3–5 по плану TASKS.md.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-lg bg-[#1F1B16] px-5 text-[14px] font-medium text-[#F7F4EE] transition-colors duration-150 hover:bg-[#332D25]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.5} />
          <span>Вернуться на сайт</span>
        </Link>
      </div>
    </main>
  );
}
