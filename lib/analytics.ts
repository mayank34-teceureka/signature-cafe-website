/**
 * Privacy-first, zero-PII client analytics helper for Signature Cafe Delhi.
 *
 * Rules:
 * - Never sends or stores personal data (no names, phone numbers, emails, raw reservation notes, or IP-derived identifiers).
 * - Safe to invoke in SSR, tests, and browsers with ad-blockers (never throws).
 * - Dispatches to `window.gtag` (GA4) or `window.plausible` when configured,
 *   and logs cleanly in development when neither provider is attached.
 */

export type AnalyticsEvent =
  | "menu_view"
  | "qr_menu_scan"
  | "menu_category_click"
  | "menu_search"
  | "menu_item_view"
  | "call_click"
  | "whatsapp_click"
  | "directions_click"
  | "instagram_click"
  | "zomato_click"
  | "reservation_start"
  | "reservation_submit"
  | "reservation_error"
  | "featured_item_click";

export type AnalyticsPropValue = string | number | boolean | null | undefined;
export type AnalyticsProps = Record<string, AnalyticsPropValue>;

const FORBIDDEN_PII_KEYS = new Set([
  "name",
  "fullName",
  "full_name",
  "guestName",
  "guest_name",
  "phone",
  "telephone",
  "mobile",
  "whatsapp",
  "email",
  "address",
  "note",
  "notes",
  "message",
  "ip",
]);

function sanitizeProps(props?: AnalyticsProps): Record<string, string | number | boolean> {
  if (!props) return {};
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(props)) {
    if (value === undefined || value === null) continue;
    if (FORBIDDEN_PII_KEYS.has(key)) continue;
    if (typeof value === "string") {
      // Bound string length and strip obvious email/phone patterns defensively.
      const trimmed = value.trim().slice(0, 80);
      if (/\S+@\S+\.\S+/.test(trimmed)) continue;
      if (/(?:\+?\d[\d\s-]{8,}\d)/.test(trimmed)) continue;
      clean[key] = trimmed;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      clean[key] = value;
    } else if (typeof value === "boolean") {
      clean[key] = value;
    }
  }
  return clean;
}

declare global {
  interface Window {
    gtag?: (command: "event", eventName: string, params?: Record<string, unknown>) => void;
    plausible?: (
      eventName: string,
      options?: { props?: Record<string, string | number | boolean> },
    ) => void;
  }
}

export function trackEvent(event: AnalyticsEvent, props?: AnalyticsProps): void {
  try {
    if (typeof window === "undefined") return;
    const safeProps = sanitizeProps(props);

    let dispatched = false;

    if (typeof window.plausible === "function") {
      window.plausible(event, Object.keys(safeProps).length > 0 ? { props: safeProps } : undefined);
      dispatched = true;
    }

    if (typeof window.gtag === "function") {
      window.gtag("event", event, safeProps);
      dispatched = true;
    }

    if (!dispatched && process.env.NODE_ENV === "development") {
      console.info("[analytics]", event, safeProps);
    }
  } catch {
    // Analytics must never interrupt user navigation, menu browsing, or booking actions.
  }
}
