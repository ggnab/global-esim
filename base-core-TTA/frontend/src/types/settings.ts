export type Settings = {
  siteName: string;
  logoUrl?: string;
  faviconUrl?: string;
  locales: string[];
  defaultLocale: string;
  seo: { title?: string; description?: string; keywords: string[] };
  contact: { email?: string; phone?: string; address?: string };
  socialLinks: Record<string, string>;
  features: Record<string, boolean>;
};
