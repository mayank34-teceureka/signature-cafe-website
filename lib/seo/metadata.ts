import type { Metadata } from "next";
import { SITE } from "../../content/site";

export const PAGE_TITLES = {
  home: "Signature Cafe Delhi — Rooftop Cafe in Majnu Ka Tilla | Yamuna & Signature Bridge View",
  menu: "Menu — Signature Cafe Delhi",
  visit: "Visit & Reserve — Signature Cafe Delhi",
  gallery: "Gallery — Signature Cafe Delhi",
  qr: "Table QR Menu Sheet — Signature Cafe Delhi",
} as const;

export const DEFAULT_OG_IMAGE = "/images/hero-poster.png";
export const DEFAULT_SITE_DESCRIPTION =
  "A rooftop cafe over the Yamuna in Majnu Ka Tilla, facing the Signature Bridge — Tibetan breakfast at dawn, fairy lights by dark. Open daily 8:00 AM – 10:00 PM.";

export interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
}

function getBaseUrl(): string {
  const envUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "") ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    SITE.domain;

  const withProtocol = /^https?:\/\//i.test(envUrl)
    ? envUrl
    : `https://${envUrl}`;

  try {
    return new URL(withProtocol).origin;
  } catch {
    return SITE.domain.replace(/\/+$/, "");
  }
}

function normalizePath(path: string): string {
  if (!path || path === "/") return "/";
  return path.startsWith("/") ? path : `/${path}`;
}

export function createSiteMetadata(): Metadata {
  const baseUrl = getBaseUrl();
  const ogImage = `${baseUrl}${DEFAULT_OG_IMAGE}`;

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: PAGE_TITLES.home,
      template: "%s",
    },
    description: DEFAULT_SITE_DESCRIPTION,
    applicationName: SITE.name,
    alternates: {
      canonical: "/",
    },
    openGraph: {
      type: "website",
      locale: SITE.locale,
      siteName: SITE.name,
      title: PAGE_TITLES.home,
      description: DEFAULT_SITE_DESCRIPTION,
      url: baseUrl,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: "Signature Cafe Delhi rooftop view overlooking the Yamuna and Signature Bridge",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: PAGE_TITLES.home,
      description: DEFAULT_SITE_DESCRIPTION,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
      },
    },
  };
}

export function createPageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  noIndex = false,
}: PageMetadataInput): Metadata {
  const baseUrl = getBaseUrl();
  const normalizedPath = normalizePath(path);
  const canonicalUrl = normalizedPath === "/" ? `${baseUrl}/` : `${baseUrl}${normalizedPath}`;
  const ogImage =
    image.startsWith("http://") || image.startsWith("https://")
      ? image
      : `${baseUrl}${image.startsWith("/") ? image : `/${image}`}`;

  return {
    title: {
      absolute: title,
    },
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      locale: SITE.locale,
      siteName: SITE.name,
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
            googleBot: {
              index: false,
              follow: false,
            },
          },
        }
      : {}),
  };
}
