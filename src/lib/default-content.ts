export interface SiteContent {
  brandName: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  heroSecondaryCta: string;
  phone: string;
  address: string;
  workingHours: string;
  email: string;
  aboutTitle: string;
  aboutText: string;
  promoTitle: string;
  promoText: string;
  warrantyMonths: string;
  yearsExperience: string;
  carsServiced: string;
}

export interface ServiceItem {
  id: number;
  title: string;
  category: string;
  description: string;
  priceFrom: number;
  duration: string;
  isFeatured: boolean;
  sortOrder: number;
}

export interface QaItem {
  id: number;
  question: string;
  answer: string;
  keywords: string;
  source: "admin" | "ai";
  isActive: boolean;
  hits: number;
}

export interface ChatMessageItem {
  id: number;
  sessionId: string;
  role: "user" | "assistant";
  content: string;
  source: "user" | "database" | "ai";
  qaEntryId: number | null;
  createdAt: string;
}

export interface WorkshopStage {
  index: string;
  title: string;
  description: string;
  metric: string;
}

export function formatUzs(amount: number): string {
  const formatted = new Intl.NumberFormat("ru-RU").format(Math.round(amount));
  return `${formatted.replace(/\u00a0/g, " ")} сум`;
}

export function formatUzPhone(raw: string): string {
  const digitsOnly = raw.replace(/\D/g, "");
  let subscriber = digitsOnly;

  if (subscriber.startsWith("998")) {
    subscriber = subscriber.slice(3);
  } else if (subscriber.startsWith("8") && subscriber.length > 9) {
    subscriber = subscriber.slice(1);
  }

  subscriber = subscriber.slice(0, 9);

  if (subscriber.length === 0) {
    return "+998 ";
  }

  const p1 = subscriber.slice(0, 2);
  const p2 = subscriber.slice(2, 5);
  const p3 = subscriber.slice(5, 7);
  const p4 = subscriber.slice(7, 9);

  let result = `+998 ${p1}`;
  if (p2) result += ` ${p2}`;
  if (p3) result += `-${p3}`;
  if (p4) result += `-${p4}`;
  return result;
}

export function isValidUzPhone(phone: string): boolean {
  const digitsOnly = phone.replace(/\D/g, "");
  return digitsOnly.startsWith("998") && digitsOnly.length === 12;
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: "Апекс Сервис",
  heroEyebrow: "Техцентр в Ташкенте · Юнусабадский район",
  heroTitle: "Автосервис и точная диагностика в Ташкенте",
  heroSubtitle:
    "Обслуживаем европейские, японские, корейские и местные автомобили на дилерском оборудовании. Согласовываем смету в сумах до начала работ.",
  heroCta: "Записаться на сервис",
  heroSecondaryCta: "Смотреть прайс",
  phone: "+998 71 200-42-18",
  address: "ул. Амира Темура, Юнусабадский район, Ташкент",
  workingHours: "Ежедневно с 09:00 до 21:00",
  email: "service@apeks-auto.example",
  aboutTitle: "Инженерный регламент вместо замены деталей наугад",
  aboutText:
    "Шесть подъёмников, стенд 3D-развал-схождения и собственная лаборатория компьютерной диагностики позволяют находить первопричину неисправности за один визит.",
  promoTitle: "Комплексный осмотр ходовой и электроники перед сезоном",
  promoText:
    "При записи на плановое ТО проводим проверку 42 узлов на подъёмнике и считывание ошибок блоков управления без доплаты.",
  warrantyMonths: "24",
  yearsExperience: "11",
  carsServiced: "14800",
};

export const SERVICE_CATEGORIES = [
  "Все",
  "Диагностика",
  "ТО и масла",
  "Ходовая и тормоза",
  "Двигатель и КПП",
  "Электрика",
] as const;

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 1,
    title: "Компьютерная диагностика всех блоков",
    category: "Диагностика",
    description:
      "Чтение и расшифровка кодов неисправностей ЭБУ, АКПП, ABS и систем безопасности, проверка топливных коррекций и датчиков под нагрузкой.",
    priceFrom: 180000,
    duration: "40 мин",
    isFeatured: true,
    sortOrder: 1,
  },
  {
    id: 2,
    title: "Плановое ТО: замена масла и фильтров",
    category: "ТО и масла",
    description:
      "Замена моторного масла, масляного, воздушного и салонного фильтров, обнуление межсервисного интервала и проверка уровней техжидкостей.",
    priceFrom: 260000,
    duration: "1 ч",
    isFeatured: true,
    sortOrder: 2,
  },
  {
    id: 3,
    title: "Обслуживание тормозной системы",
    category: "Ходовая и тормоза",
    description:
      "Замена передних и задних колодок, проточка или замена дисков, чистка и смазка направляющих суппортов, проверка тормозной жидкости.",
    priceFrom: 320000,
    duration: "1.5 ч",
    isFeatured: true,
    sortOrder: 3,
  },
  {
    id: 4,
    title: "3D-регулировка развал-схождения",
    category: "Ходовая и тормоза",
    description:
      "Калибровка углов установки колёс на оптическом стенде с распечаткой геометрии подвески до и после регулировки.",
    priceFrom: 350000,
    duration: "1 ч",
    isFeatured: false,
    sortOrder: 4,
  },
  {
    id: 5,
    title: "Обслуживание и ремонт ДВС и ГРМ",
    category: "Двигатель и КПП",
    description:
      "Замена комплекта цепи или ремня ГРМ, устранение течей прокладок, эндоскопия цилиндров и инструментальный замер компрессии.",
    priceFrom: 950000,
    duration: "от 4 ч",
    isFeatured: true,
    sortOrder: 5,
  },
  {
    id: 6,
    title: "Аппаратная замена масла в АКПП",
    category: "Двигатель и КПП",
    description:
      "Полная замена трансмиссионной жидкости с заменой фильтра-поддона и точным выставлением уровня по температуре.",
    priceFrom: 620000,
    duration: "2 ч",
    isFeatured: false,
    sortOrder: 6,
  },
  {
    id: 7,
    title: "Поиск утечек тока и ремонт автоэлектрики",
    category: "Электрика",
    description:
      "Проверка генератора, стартера, цепей CAN-шины, восстановление жгутов проводки и адаптация электронных блоков.",
    priceFrom: 290000,
    duration: "1.5 ч",
    isFeatured: false,
    sortOrder: 7,
  },
  {
    id: 8,
    title: "Заправка и диагностика кондиционера",
    category: "ТО и масла",
    description:
      "Проверка герметичности системы вакуумированием, заправка хладагентом и антибактериальная обработка испарителя.",
    priceFrom: 310000,
    duration: "50 мин",
    isFeatured: false,
    sortOrder: 8,
  },
];

export const DEFAULT_QA_ENTRIES: QaItem[] = [
  {
    id: 1,
    question: "Сколько стоит компьютерная диагностика?",
    answer:
      "Компьютерная диагностика всех электронных блоков стоит от 180 000 сум и занимает около 40 минут. Мастер выдаёт отчёт по ошибкам и план ремонта.",
    keywords: "компьютерная диагностика, цена диагностики, сколько стоит диагностика, ошибки, сканер",
    source: "admin",
    isActive: true,
    hits: 14,
  },
  {
    id: 2,
    question: "Какая гарантия предоставляется на работы и запчасти?",
    answer:
      "Мы оформляем официальную гарантию по заказ-наряду сроком до 24 месяцев или 30 000 км пробега на выполненные работы и установленные запчасти.",
    keywords: "гарантия, срок гарантии, заказ наряд, договор",
    source: "admin",
    isActive: true,
    hits: 9,
  },
  {
    id: 3,
    question: "Какой у вас график работы и где вы находитесь?",
    answer:
      "Техцентр работает ежедневно с 09:00 до 21:00 без выходных. Наш адрес: ул. Амира Темура, Юнусабадский район, Ташкент. Телефон: +998 71 200-42-18.",
    keywords: "график работы, часы работы, время работы, адрес, где находитесь, ташкент, режим",
    source: "admin",
    isActive: true,
    hits: 18,
  },
  {
    id: 4,
    question: "Можно ли приехать со своими запчастями?",
    answer:
      "Да, вы можете привезти свои запчасти. Гарантия в этом случае распространяется на выполненные работы, а при подборе деталей через наш склад мы дополнительно гарантируем точную совместимость по VIN.",
    keywords: "свои запчасти, запчасти клиента, подбор по vin, детали",
    source: "admin",
    isActive: true,
    hits: 6,
  },
  {
    id: 5,
    question: "Сколько времени и сколько стоит замена масла и фильтров?",
    answer:
      "Плановое ТО с заменой моторного масла и фильтров занимает около 1 часа, стоимость работы начинается от 260 000 сум.",
    keywords: "замена масла, то, фильтры, сколько времени, масло",
    source: "admin",
    isActive: true,
    hits: 12,
  },
  {
    id: 6,
    question: "Как узнать точную стоимость ремонта до визита?",
    answer:
      "Оставьте заявку в форме на сайте или в нашем Telegram Mini App с указанием марки авто и симптомов. Мастер свяжется с вами по номеру +998 и согласует смету в сумах до начала работ.",
    keywords: "точная стоимость, смета, оценка ремонта, как записаться, цена",
    source: "admin",
    isActive: true,
    hits: 7,
  },
];

export const WORKSHOP_STAGES: WorkshopStage[] = [
  {
    index: "01",
    title: "Приёмка и инструментальная проверка",
    description:
      "Фиксируем жалобы, подключаем дилерский сканер и осматриваем узел на подъёмнике в присутствии владельца.",
    metric: "15–40 мин",
  },
  {
    index: "02",
    title: "Согласование сметы в сумах до начала работ",
    description:
      "Называем точную стоимость работ и запчастей в узбекских сумах заранее. Никаких скрытых позиций при выдаче авто.",
    metric: "0 скрытых доплат",
  },
  {
    index: "03",
    title: "Ремонт по заводским моментам затяжки",
    description:
      "Работаем динамометрическим инструментом и присылаем фотоотчёт скрытых дефектов в Telegram.",
    metric: "Фотоотчёт в бот",
  },
  {
    index: "04",
    title: "Контрольный тест и гарантия по договору",
    description:
      "Проверяем автомобиль после сборки, выдаём старые детали для осмотра и оформляем гарантию до 24 месяцев.",
    metric: "До 24 месяцев",
  },
];
