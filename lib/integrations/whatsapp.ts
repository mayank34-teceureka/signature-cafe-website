import { SITE } from "@/content/site";

export interface ReservationDraft {
  guests?: number;
  date?: string;
  time?: string;
  seating?: "rooftop" | "indoor" | "either";
}

export function buildReservationMessage(draft: ReservationDraft = {}): string {
  const guests = draft.guests && draft.guests > 0 ? String(draft.guests) : "2";
  const date = draft.date?.trim() || "[date]";
  const time = draft.time?.trim() || "[time]";
  const seatingLine =
    draft.seating === "indoor"
      ? "Indoor seating preferred."
      : draft.seating === "either"
        ? "Rooftop or indoor works."
        : "Rooftop preferred.";

  return `Hi Signature Cafe, I'd like to reserve a table for [${guests}] on ${date} at ${time}. ${seatingLine}`;
}

export function buildWhatsAppUrl(message?: string): string | null {
  if (!SITE.isPhoneConfirmed || !SITE.whatsappHref) {
    return null;
  }
  const text = encodeURIComponent(message || buildReservationMessage());
  const sep = SITE.whatsappHref.includes("?") ? "&" : "?";
  return `${SITE.whatsappHref}${sep}text=${text}`;
}

export const DEFAULT_RESERVATION_MESSAGE = buildReservationMessage();
