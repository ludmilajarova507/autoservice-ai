import {
  DEFAULT_SITE_CONTENT,
  type SiteContent,
} from "@/lib/default-content";

export const SETTINGS_DB_KEY_MAP: Record<keyof SiteContent, string> = {
  brandName: "brand_name",
  heroEyebrow: "hero_eyebrow",
  heroTitle: "hero_title",
  heroSubtitle: "hero_subtitle",
  heroCta: "hero_cta",
  heroSecondaryCta: "hero_secondary_cta",
  phone: "phone",
  address: "address",
  workingHours: "working_hours",
  email: "email",
  aboutTitle: "about_title",
  aboutText: "about_text",
  promoTitle: "promo_title",
  promoText: "promo_text",
  warrantyMonths: "warranty_months",
  yearsExperience: "years_experience",
  carsServiced: "cars_serviced",
};

export const SETTINGS_ENTRIES = (
  Object.keys(SETTINGS_DB_KEY_MAP) as Array<keyof SiteContent>
).map((field) => ({
  field,
  dbKey: SETTINGS_DB_KEY_MAP[field],
  defaultValue: DEFAULT_SITE_CONTENT[field],
}));
