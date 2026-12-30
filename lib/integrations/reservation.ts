/**
 * Reservation domain model, validation, formatting, and submission seam
 * for Signature Cafe Delhi.
 *
 * Rules:
 * - Zero invented availability claims — never reports a table as "booked".
 * - API-swappable seam: `submitReservationRequest()` currently prepares a
 *   WhatsApp request (when `SITE.isPhoneConfirmed` is true) or returns a
 *   pending-phone-config result so guests can copy/DM without friction.
 *   A future live booking API (`POST /api/reservations`) can replace the
 *   branch inside `submitReservationRequest()` without changing ReserveSheet UI.
 */

import { SITE } from "@/content/site";
import { buildWhatsAppUrl } from "@/lib/integrations/whatsapp";

export type SeatingPreference = "rooftop" | "indoor" | "any";

export type TimePeriod = "morning" | "afternoon" | "evening";

export interface TimeSlot {
  /** 24-hour canonical value, e.g. "08:00" or "21:30" */
  value: string;
  /** Human-readable 12-hour label, e.g. "8:00 AM" or "9:30 PM" */
  label: string;
  period: TimePeriod;
}

export interface ReservationConfig {
  opens: string;
  lastSeating: string;
  closes: string;
  intervalMinutes: number;
  standardMaxGuests: number;
  extendedMaxGuests: number;
}

export const RESERVATION_CONFIG: ReservationConfig = {
  opens: "08:00",
  lastSeating: "21:30",
  closes: "22:00",
  intervalMinutes: 30,
  standardMaxGuests: 12,
  extendedMaxGuests: 20,
};

export interface ReservationDraft {
  guests: number | null;
  isLargeGroup: boolean;
  /** Local ISO calendar date "YYYY-MM-DD" */
  date: string | null;
  /** 24-hour slot "HH:MM" */
  time: string | null;
  seating: SeatingPreference;
  name: string;
  phone: string;
  note: string;
}

export interface ReservationSummary {
  guestsLabel: string;
  dateLabel: string;
  timeLabel: string;
  seatingLabel: string;
  name: string;
  phone: string;
  note: string;
}

export type ReservationSubmitMode = "whatsapp-opened" | "pending-phone-config";

export interface ReservationSubmitResult {
  mode: ReservationSubmitMode;
  message: string;
  whatsappUrl: string | null;
  summary: ReservationSummary;
}

export interface SubmitReservationOptions {
  /** Set false in tests or SSR to prevent opening a browser window. */
  openWindow?: boolean;
  source?: string;
}

export const SEATING_OPTIONS: readonly {
  value: SeatingPreference;
  label: string;
  messageLine: string;
}[] = [
  { value: "rooftop", label: "Rooftop", messageLine: "Rooftop seating preferred" },
  { value: "indoor", label: "Indoor", messageLine: "Indoor seating preferred" },
  { value: "any", label: "No preference", messageLine: "No seating preference" },
] as const;

export const INITIAL_RESERVATION_DRAFT: ReservationDraft = {
  guests: null,
  isLargeGroup: false,
  date: null,
  time: null,
  seating: "rooftop",
  name: "",
  phone: "",
  note: "",
};

function parseHHMM(value: string): number {
  const trimmed = value.trim();
  const twelveHourMatch = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(trimmed);
  if (twelveHourMatch) {
    let h = Number.parseInt(twelveHourMatch[1], 10);
    const m = Number.parseInt(twelveHourMatch[2], 10);
    const period = twelveHourMatch[3].toUpperCase();
    if (period === "PM" && h < 12) h += 12;
    if (period === "AM" && h === 12) h = 0;
    return h * 60 + m;
  }

  const [h, m] = trimmed.split(":").map((part) => Number.parseInt(part, 10));
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

export function formatTimeLabel(value: string): string {
  const totalMinutes = parseHHMM(value);
  const h24 = Math.floor(totalMinutes / 60) % 24;
  const mins = totalMinutes % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(mins).padStart(2, "0")} ${suffix}`;
}

export function getTimePeriod(value: string): TimePeriod {
  const totalMinutes = parseHHMM(value);
  if (totalMinutes < 12 * 60) return "morning";
  if (totalMinutes < 17 * 60) return "afternoon";
  return "evening";
}

export function generateTimeSlots(
  config: Pick<ReservationConfig, "opens" | "lastSeating" | "intervalMinutes"> = RESERVATION_CONFIG,
): TimeSlot[] {
  const start = parseHHMM(config.opens);
  const end = parseHHMM(config.lastSeating);
  const step = Math.max(5, config.intervalMinutes);

  const slots: TimeSlot[] = [];
  for (let mins = start; mins <= end; mins += step) {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    const value = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    slots.push({
      value,
      label: formatTimeLabel(value),
      period: getTimePeriod(value),
    });
  }
  return slots;
}

export const TIME_SLOTS: readonly TimeSlot[] = generateTimeSlots();

export function toISODateLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseISODateLocal(iso: string | null): Date | null {
  if (!iso) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number.parseInt(match[1], 10);
  const month = Number.parseInt(match[2], 10) - 1;
  const day = Number.parseInt(match[3], 10);
  const date = new Date(year, month, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

export function formatDateLabel(iso: string | null): string {
  const date = parseISODateLocal(iso);
  if (!date) return "Not selected";
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function isPastDate(iso: string, today = new Date()): boolean {
  const target = parseISODateLocal(iso);
  if (!target) return true;
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return target.getTime() < todayMidnight.getTime();
}

export function isTodayDate(iso: string, today = new Date()): boolean {
  return iso === toISODateLocal(today);
}

/**
 * Normalizes an Indian mobile number string by stripping whitespace, hyphens,
 * dots, and parentheses. Returns canonical `+91 XXXXX XXXXX` when valid.
 */
export function normalizeIndianPhone(raw: string): string {
  const stripped = raw.replace(/[\s().-]/g, "");
  let digits = stripped;
  if (digits.startsWith("+91")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }

  if (/^[6-9]\d{9}$/.test(digits)) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return raw.trim();
}

/**
 * Validates standard Indian 10-digit mobile numbers starting with 6–9.
 * Accepts optional `+91`, `91`, or leading `0` prefix, with spaces/hyphens.
 */
export function isValidIndianPhone(raw: string): boolean {
  const stripped = raw.replace(/[\s().-]/g, "");
  let digits = stripped;
  if (digits.startsWith("+91")) {
    digits = digits.slice(3);
  } else if (digits.startsWith("91") && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }
  return /^[6-9]\d{9}$/.test(digits);
}

export function getGuestsLabel(draft: Pick<ReservationDraft, "guests" | "isLargeGroup">): string {
  if (draft.isLargeGroup) return "Large group / event";
  if (draft.guests && draft.guests > 0) {
    return draft.guests === 1 ? "1 guest" : `${draft.guests} guests`;
  }
  return "Not selected";
}

export function getSeatingLabel(seating: SeatingPreference): string {
  const normalized = String(seating ?? "rooftop").toLowerCase();
  const option = SEATING_OPTIONS.find(
    (item) => item.value === normalized || item.label.toLowerCase() === normalized,
  );
  return option ? option.label : "Rooftop";
}

export function getSeatingMessageLine(seating: SeatingPreference): string {
  const normalized = String(seating ?? "rooftop").toLowerCase();
  const option = SEATING_OPTIONS.find(
    (item) => item.value === normalized || item.label.toLowerCase() === normalized,
  );
  return option ? option.messageLine : "Rooftop seating preferred";
}

export function formatReservationSummary(draft: ReservationDraft): ReservationSummary {
  const timeLabel = draft.time ? formatTimeLabel(draft.time) : "Not selected";
  const name = (draft.name ?? "").trim();
  const rawPhone = draft.phone ?? "";
  const phone = isValidIndianPhone(rawPhone)
    ? normalizeIndianPhone(rawPhone)
    : rawPhone.trim();
  const note = (draft.note ?? "").trim();

  return {
    guestsLabel: getGuestsLabel(draft),
    dateLabel: formatDateLabel(draft.date),
    timeLabel,
    seatingLabel: getSeatingLabel(draft.seating),
    name,
    phone,
    note,
  };
}

export function buildReservationWhatsAppMessage(draft: ReservationDraft): string {
  const summary = formatReservationSummary(draft);
  const lines = [
    "Hi Signature Cafe, I'd like to request a table:",
    `• Party: ${summary.guestsLabel}`,
    `• Date: ${summary.dateLabel}`,
    `• Time: ${summary.timeLabel}`,
    `• Seating: ${getSeatingMessageLine(draft.seating)}`,
  ];

  if (summary.name) {
    lines.push(`• Name: ${summary.name}`);
  }
  if (summary.phone) {
    lines.push(`• Phone: ${summary.phone}`);
  }
  if (summary.note) {
    lines.push(`• Note: ${summary.note}`);
  }

  lines.push("Please let me know if this slot is available. Thank you!");
  return lines.join("\n");
}

/**
 * API-swappable reservation submission seam.
 *
 * Future upgrade path:
 * Replace the WhatsApp fallback block below with a `fetch("/api/reservations", ...)`
 * call once a live booking backend is enabled, keeping the returned
 * `ReservationSubmitResult` contract intact for `ReserveSheet`.
 */
export async function submitReservationRequest(
  draft: ReservationDraft,
  options: SubmitReservationOptions = {},
): Promise<ReservationSubmitResult> {
  const summary = formatReservationSummary(draft);
  const message = buildReservationWhatsAppMessage(draft);
  const whatsappUrl = buildWhatsAppUrl(message);

  if (SITE.isPhoneConfirmed && whatsappUrl) {
    if (options.openWindow !== false && typeof window !== "undefined") {
      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    }
    return {
      mode: "whatsapp-opened",
      message,
      whatsappUrl,
      summary,
    };
  }

  return {
    mode: "pending-phone-config",
    message,
    whatsappUrl: null,
    summary,
  };
}
