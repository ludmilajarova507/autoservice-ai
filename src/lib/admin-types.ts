import type {
  ChatMessageItem,
  QaItem,
  ServiceItem,
  SiteContent,
} from "./default-content";

export type BookingStatus = "new" | "in_progress" | "done";

export interface BookingItem {
  id: number;
  customerName: string;
  phone: string;
  carModel: string;
  serviceTitle: string;
  preferredDate: string;
  comment: string;
  source: "web" | "telegram";
  telegramUserId: string;
  telegramSent: boolean;
  status: BookingStatus;
  createdAt: string;
}

export interface AdminStats {
  totalQa: number;
  aiQa: number;
  totalMessages: number;
  totalServices: number;
  newBookings: number;
  totalBookings: number;
}

export interface AdminOverviewData {
  content: SiteContent;
  services: ServiceItem[];
  qaEntries: QaItem[];
  messages: ChatMessageItem[];
  bookings: BookingItem[];
  stats: AdminStats;
  telegramConfigured: boolean;
}
