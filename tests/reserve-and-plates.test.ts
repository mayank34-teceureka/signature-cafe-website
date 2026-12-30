import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { SITE } from "../content/site";

const PROJECT_ROOT = process.cwd();
const RESERVATION_MODULE_FILE = path.resolve(PROJECT_ROOT, "lib/integrations/reservation.ts");
const MOVING_PLATES_FILE = path.resolve(
  PROJECT_ROOT,
  "components/home/MovingPlatesSection.tsx",
);
const RESERVE_SHEET_FILE = path.resolve(
  PROJECT_ROOT,
  "components/integrations/ReserveSheet.tsx",
);

interface NormalizedSlot {
  label: string;
  period?: string;
}

function parseTimeToMinutes(raw: string): number {
  const value = raw.trim();

  const match12 = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(value);
  if (match12) {
    let hours = Number(match12[1]);
    const minutes = Number(match12[2]);
    const meridiem = match12[3].toUpperCase();
    assert.ok(hours >= 1 && hours <= 12, `Invalid 12-hour value in time slot: "${raw}"`);
    assert.ok(minutes >= 0 && minutes < 60, `Invalid minute value in time slot: "${raw}"`);
    if (meridiem === "AM") {
      hours = hours === 12 ? 0 : hours;
    } else {
      hours = hours === 12 ? 12 : hours + 12;
    }
    return hours * 60 + minutes;
  }

  const match24 = /^(\d{1,2}):(\d{2})$/.exec(value);
  if (match24) {
    const hours = Number(match24[1]);
    const minutes = Number(match24[2]);
    assert.ok(hours >= 0 && hours <= 23, `Invalid 24-hour value in time slot: "${raw}"`);
    assert.ok(minutes >= 0 && minutes < 60, `Invalid minute value in time slot: "${raw}"`);
    return hours * 60 + minutes;
  }

  throw new Error(`Unrecognized time slot format: "${raw}"`);
}

function extractSlotLabel(entry: unknown): string {
  if (typeof entry === "string") {
    return entry;
  }
  if (entry && typeof entry === "object") {
    const record = entry as Record<string, unknown>;
    const candidate = record.label ?? record.time ?? record.value ?? record.display;
    if (typeof candidate === "string") {
      return candidate;
    }
  }
  throw new Error(`Unable to extract time label from slot entry: ${JSON.stringify(entry)}`);
}

function extractSlotPeriod(entry: unknown): string | undefined {
  if (entry && typeof entry === "object") {
    const record = entry as Record<string, unknown>;
    const candidate = record.period ?? record.group ?? record.bucket ?? record.section;
    if (typeof candidate === "string") {
      return candidate.toLowerCase();
    }
  }
  return undefined;
}

function normalizeTimeSlots(raw: unknown): NormalizedSlot[] {
  if (Array.isArray(raw)) {
    const results: NormalizedSlot[] = [];
    for (const item of raw) {
      if (
        item &&
        typeof item === "object" &&
        Array.isArray((item as Record<string, unknown>).slots)
      ) {
        const group = item as Record<string, unknown>;
        const periodCandidate = group.period ?? group.label ?? group.name ?? group.id;
        const period =
          typeof periodCandidate === "string" ? periodCandidate.toLowerCase() : undefined;
        for (const nested of group.slots as unknown[]) {
          results.push({
            label: extractSlotLabel(nested),
            period: period ?? extractSlotPeriod(nested),
          });
        }
      } else {
        results.push({
          label: extractSlotLabel(item),
          period: extractSlotPeriod(item),
        });
      }
    }
    return results;
  }

  if (raw && typeof raw === "object") {
    const results: NormalizedSlot[] = [];
    for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
      if (Array.isArray(value)) {
        for (const entry of value) {
          results.push({
            label: extractSlotLabel(entry),
            period: key.toLowerCase(),
          });
        }
      }
    }
    return results;
  }

  throw new Error("TIME_SLOTS must be an array or period-grouped object");
}

async function loadReservationModule(): Promise<Record<string, unknown>> {
  assert.equal(
    fs.existsSync(RESERVATION_MODULE_FILE),
    true,
    "Expected lib/integrations/reservation.ts to exist",
  );
  const modulePath = "../lib/integrations/reservation";
  return (await import(modulePath)) as Record<string, unknown>;
}

function countDishEntries(source: string): number {
  const nameMatches = new Set<string>();
  const arrayMatch =
    /(?:PLATES|DISHES|SIGNATURES|ITEMS|CARDS)[^=]*=\s*\[([\s\S]*?)\]\s*(?:as\s+const)?;/i.exec(
      source,
    );
  const scope = arrayMatch ? arrayMatch[1] : source;

  for (const match of scope.matchAll(/\b(?:name|title|dish)\s*:\s*["'`]([^"'`]+)["'`]/g)) {
    nameMatches.add(match[1].trim());
  }
  if (nameMatches.size > 0) {
    return nameMatches.size;
  }

  const imageMatches = new Set<string>();
  for (const match of scope.matchAll(/\b(?:image|src)\s*:\s*["'`](\/images\/[^"'`]+)["'`]/g)) {
    imageMatches.add(match[1].trim());
  }
  return imageMatches.size;
}

describe("lib/integrations/reservation.ts contract", () => {
  it("defines TIME_SLOTS covering 8:00 AM through 9:30 PM in 30-min steps across Morning, Afternoon, and Evening", async () => {
    const mod = await loadReservationModule();
    assert.ok("TIME_SLOTS" in mod, "Expected TIME_SLOTS export in lib/integrations/reservation.ts");

    const normalized = normalizeTimeSlots(mod.TIME_SLOTS);
    assert.equal(
      normalized.length,
      28,
      `Expected 28 thirty-minute slots from 8:00 AM to 9:30 PM inclusive, got ${normalized.length}`,
    );

    const minutes = normalized.map((slot) => parseTimeToMinutes(slot.label));
    assert.equal(minutes[0], 8 * 60, `Expected first slot to be 8:00 AM, got "${normalized[0].label}"`);
    assert.equal(
      minutes[minutes.length - 1],
      21 * 60 + 30,
      `Expected last slot to be 9:30 PM, got "${normalized[normalized.length - 1].label}"`,
    );

    for (let i = 1; i < minutes.length; i += 1) {
      assert.equal(
        minutes[i] - minutes[i - 1],
        30,
        `Expected 30-min increment between "${normalized[i - 1].label}" and "${normalized[i].label}"`,
      );
    }

    const periods = new Set(
      normalized.map((slot) => slot.period).filter((p): p is string => Boolean(p)),
    );
    if (periods.size > 0) {
      assert.ok(
        [...periods].some((p) => p.includes("morning")),
        "TIME_SLOTS must include Morning period",
      );
      assert.ok(
        [...periods].some((p) => p.includes("afternoon")),
        "TIME_SLOTS must include Afternoon period",
      );
      assert.ok(
        [...periods].some((p) => p.includes("evening")),
        "TIME_SLOTS must include Evening period",
      );
    } else {
      const source = fs.readFileSync(RESERVATION_MODULE_FILE, "utf8");
      assert.match(source, /morning/i, "Expected Morning grouping in reservation.ts");
      assert.match(source, /afternoon/i, "Expected Afternoon grouping in reservation.ts");
      assert.match(source, /evening/i, "Expected Evening grouping in reservation.ts");
    }
  });

  it("validates Indian phone numbers strictly with isValidIndianPhone()", async () => {
    const mod = await loadReservationModule();
    const isValidIndianPhone = mod.isValidIndianPhone;
    assert.equal(
      typeof isValidIndianPhone,
      "function",
      "Expected isValidIndianPhone function export",
    );
    const validate = isValidIndianPhone as (phone: string) => boolean;

    for (const validPhone of ["9811122233", "+91 98111 22233", "919811122233"]) {
      assert.equal(
        validate(validPhone),
        true,
        `Expected isValidIndianPhone("${validPhone}") to return true`,
      );
    }

    for (const invalidPhone of ["12345", "5555555555", "abc", ""]) {
      assert.equal(
        validate(invalidPhone),
        false,
        `Expected isValidIndianPhone("${invalidPhone}") to return false`,
      );
    }
  });

  it("formats buildReservationWhatsAppMessage() with all details and never claims a confirmed booking", async () => {
    const mod = await loadReservationModule();
    const builder = mod.buildReservationWhatsAppMessage;
    assert.equal(
      typeof builder,
      "function",
      "Expected buildReservationWhatsAppMessage function export",
    );
    const buildMessage = builder as (payload: Record<string, unknown>) => string;

    const withNote = String(
      buildMessage({
        people: 4,
        guests: 4,
        partySize: 4,
        date: "2026-12-30",
        time: "7:00 PM",
        timeSlot: "7:00 PM",
        seating: "Rooftop",
        seatingPreference: "Rooftop",
        name: "Aarav Sharma",
        guestName: "Aarav Sharma",
        phone: "9811122233",
        note: "Corner table facing the bridge",
        notes: "Corner table facing the bridge",
      }),
    );

    assert.match(withNote, /\b4\b/, "Message must include guest/people count");
    assert.match(withNote, /30/, "Message must include formatted day");
    assert.match(withNote, /dec|12|2026/i, "Message must include formatted month/year");
    assert.match(withNote, /7:00\s*PM|19:00/i, "Message must include requested time");
    assert.match(withNote, /rooftop/i, "Message must include seating preference");
    assert.match(withNote, /Aarav Sharma/i, "Message must include guest name");
    assert.match(
      withNote,
      /Corner table facing the bridge/i,
      "Message must include optional guest note",
    );
    assert.doesNotMatch(
      withNote,
      /table\s+booked/i,
      'Message must never claim "table booked"',
    );
    assert.doesNotMatch(
      withNote,
      /\bconfirmed\b/i,
      'Message must never claim booking is "confirmed"',
    );

    const withoutNote = String(
      buildMessage({
        people: 2,
        guests: 2,
        partySize: 2,
        date: "2026-12-31",
        time: "8:00 AM",
        timeSlot: "8:00 AM",
        seating: "Indoor",
        seatingPreference: "Indoor",
        name: "Meera Nair",
        guestName: "Meera Nair",
        phone: "+91 98111 22233",
      }),
    );

    assert.match(withoutNote, /\b2\b/);
    assert.match(withoutNote, /Meera Nair/i);
    assert.doesNotMatch(withoutNote, /\bundefined\b|\bnull\b/i);
    assert.doesNotMatch(withoutNote, /table\s+booked|\bconfirmed\b/i);
  });

  it("returns mode 'pending-phone-config' from submitReservationRequest() while SITE.isPhoneConfirmed is false", async () => {
    assert.equal(
      SITE.isPhoneConfirmed,
      false,
      "Expected SITE.isPhoneConfirmed to remain false before phone confirmation",
    );

    const mod = await loadReservationModule();
    const submitFn = mod.submitReservationRequest;
    assert.equal(
      typeof submitFn,
      "function",
      "Expected submitReservationRequest function export",
    );
    const submit = submitFn as (
      payload: Record<string, unknown>,
    ) => Promise<Record<string, unknown>> | Record<string, unknown>;

    const result = await submit({
      people: 3,
      guests: 3,
      partySize: 3,
      date: "2026-12-30",
      time: "6:30 PM",
      timeSlot: "6:30 PM",
      seating: "No preference",
      seatingPreference: "No preference",
      name: "Kabir Verma",
      guestName: "Kabir Verma",
      phone: "9811122233",
      note: "Quiet corner if possible",
      notes: "Quiet corner if possible",
    });

    assert.equal(
      result?.mode,
      "pending-phone-config",
      'submitReservationRequest() must return mode: "pending-phone-config" while phone is unconfirmed',
    );

    const serialized = JSON.stringify(result);
    assert.doesNotMatch(
      serialized,
      /table\s+booked|booking\s+confirmed/i,
      "submitReservationRequest() must never fabricate a confirmed booking",
    );
    assert.doesNotMatch(
      serialized,
      /wa\.me\/\d+|tel:\+?\d+/i,
      "submitReservationRequest() must never fabricate a fake phone or WhatsApp number",
    );
    assert.equal(
      serialized.includes("CONFIRM_ME"),
      false,
      "submitReservationRequest() must never leak CONFIRM_ME placeholder in response payload",
    );
  });
});

describe("MovingPlatesSection.tsx source guardrails", () => {
  it("contains required design tokens, copy, accessibility/lifecycle hooks, 10 dishes, and zero Qissa references", () => {
    assert.equal(
      fs.existsSync(MOVING_PLATES_FILE),
      true,
      "Expected components/home/MovingPlatesSection.tsx to exist",
    );

    const source = fs.readFileSync(MOVING_PLATES_FILE, "utf8");

    assert.ok(source.includes("#050A1F"), "Expected #050A1F background token");
    assert.ok(source.includes("// THE SIGNATURES"), 'Expected "// THE SIGNATURES" eyebrow');
    assert.ok(
      source.includes("VIEW THE FULL GALLERY"),
      'Expected "VIEW THE FULL GALLERY" CTA label',
    );
    assert.ok(
      source.includes("IntersectionObserver"),
      "Expected IntersectionObserver usage to pause offscreen animation",
    );
    assert.ok(
      source.includes("visibilitychange"),
      "Expected visibilitychange listener to pause animation in background tabs",
    );
    assert.ok(
      source.includes("aria-hidden"),
      "Expected aria-hidden on duplicated marquee track for screen reader hygiene",
    );
    assert.doesNotMatch(
      source,
      /qissa/i,
      "MovingPlatesSection.tsx must contain zero Qissa references",
    );

    const dishCount = countDishEntries(source);
    assert.equal(
      dishCount,
      10,
      `Expected exactly 10 Signature Cafe dishes in MovingPlatesSection.tsx, detected ${dishCount}`,
    );
  });
});

describe("ReserveSheet.tsx source guardrails", () => {
  it("contains required 4-step reservation labels and Escape handling without fake confirmation copy", () => {
    assert.equal(
      fs.existsSync(RESERVE_SHEET_FILE),
      true,
      "Expected components/integrations/ReserveSheet.tsx to exist",
    );

    const source = fs.readFileSync(RESERVE_SHEET_FILE, "utf8");

    assert.ok(
      source.includes("Request Reservation"),
      'Expected "Request Reservation" label in ReserveSheet.tsx',
    );
    assert.ok(source.includes("Rooftop"), 'Expected "Rooftop" seating option');
    assert.ok(source.includes("Indoor"), 'Expected "Indoor" seating option');
    assert.ok(
      source.includes("No preference"),
      'Expected "No preference" seating option',
    );
    assert.ok(
      source.includes("Escape"),
      'Expected "Escape" keyboard dismissal handler in ReserveSheet.tsx',
    );
    assert.doesNotMatch(
      source,
      /table\s+booked/i,
      'ReserveSheet.tsx must not contain "Table booked" copy',
    );
    assert.doesNotMatch(
      source,
      /booking\s+confirmed/i,
      'ReserveSheet.tsx must not contain "Booking confirmed" copy',
    );
  });
});
