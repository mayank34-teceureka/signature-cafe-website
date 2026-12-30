"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import {
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react";
import { SITE } from "@/content/site";
import { trackEvent } from "@/lib/analytics";
import { useMotion } from "@/components/motion/MotionProvider";
import {
  INITIAL_RESERVATION_DRAFT,
  RESERVATION_CONFIG,
  SEATING_OPTIONS,
  TIME_SLOTS,
  formatDateLabel,
  formatTimeLabel,
  getGuestsLabel,
  getSeatingLabel,
  isPastDate,
  isTodayDate,
  isValidIndianPhone,
  normalizeIndianPhone,
  submitReservationRequest,
  toISODateLocal,
  type ReservationDraft,
  type ReservationSubmitResult,
  type SeatingPreference,
  type TimePeriod,
} from "@/lib/integrations/reservation";

interface ReserveSheetProps {
  isOpen: boolean;
  triggerSource: string;
  onClose: () => void;
}

type StepNumber = 1 | 2 | 3 | 4;

const STEPS: readonly { number: StepNumber; label: string }[] = [
  { number: 1, label: "People" },
  { number: 2, label: "Date" },
  { number: 3, label: "Time" },
  { number: 4, label: "Submit" },
] as const;

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"] as const;

const PERIOD_GROUPS: readonly { key: TimePeriod; label: string }[] = [
  { key: "morning", label: "Morning" },
  { key: "afternoon", label: "Afternoon" },
  { key: "evening", label: "Evening" },
] as const;

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

const SEATING_LABELS: Record<SeatingPreference, string> = {
  rooftop: "Rooftop",
  indoor: "Indoor",
  any: "No preference",
};

const PILL_RADIUS = { borderRadius: "9999px" } as const;

function buildCalendarCells(year: number, month: number): (string | null)[] {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (string | null)[] = [];

  for (let i = 0; i < firstDay; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(toISODateLocal(new Date(year, month, day)));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

function getGuestsBucket(draft: ReservationDraft): string {
  if (draft.isLargeGroup) return "large_group";
  if (!draft.guests) return "unset";
  if (draft.guests <= 2) return "1-2";
  if (draft.guests <= 4) return "3-4";
  if (draft.guests <= 8) return "5-8";
  if (draft.guests <= 12) return "9-12";
  return "13-20";
}

export function ReserveSheet({ isOpen, triggerSource, onClose }: ReserveSheetProps) {
  const { motionEnabled } = useMotion();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const advanceTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement | null>(null);

  // Smooth open/exit animation state
  const [mounted, setMounted] = useState(isOpen);
  const [visible, setVisible] = useState(false);

  // Booking flow state
  const [step, setStep] = useState<StepNumber>(1);
  const [maxReachedStep, setMaxReachedStep] = useState<StepNumber>(1);
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const [stepAnimReady, setStepAnimReady] = useState(true);
  const [draft, setDraft] = useState<ReservationDraft>(INITIAL_RESERVATION_DRAFT);
  const [showMorePeople, setShowMorePeople] = useState(false);

  // Calendar visible month state
  const [today] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  });
  const [calYear, setCalYear] = useState(today.getFullYear());
  const [calMonth, setCalMonth] = useState(today.getMonth());

  // Validation & submit state
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<ReservationSubmitResult | null>(null);
  const [copied, setCopied] = useState(false);

  const clearAdvanceTimer = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  // Open / close curtain transition
  useEffect(() => {
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }

    if (isOpen) {
      setMounted(true);
      const raf = requestAnimationFrame(() => {
        requestAnimationFrame(() => setVisible(true));
      });
      return () => cancelAnimationFrame(raf);
    }

    clearAdvanceTimer();
    setVisible(false);
    const delay = motionEnabled ? 340 : 0;
    exitTimerRef.current = window.setTimeout(() => {
      setMounted(false);
    }, delay);

    return () => {
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
        exitTimerRef.current = null;
      }
    };
  }, [isOpen, motionEnabled, clearAdvanceTimer]);

  // Body scroll lock, Escape close, Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((el) => el.offsetParent !== null);

      if (focusables.length === 0) return;

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (active === first || !dialogRef.current.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !dialogRef.current.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    return () => {
      clearAdvanceTimer();
    };
  }, [clearAdvanceTimer]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2400);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const goToStep = useCallback(
    (target: StepNumber, dir?: "forward" | "back") => {
      clearAdvanceTimer();
      setDirection(dir ?? (target >= step ? "forward" : "back"));
      setStepAnimReady(false);
      setStep(target);
      setMaxReachedStep((prev) => (target > prev ? target : prev));
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setStepAnimReady(true));
      });
    },
    [clearAdvanceTimer, step],
  );

  const scheduleAdvance = useCallback(
    (target: StepNumber) => {
      clearAdvanceTimer();
      advanceTimerRef.current = window.setTimeout(() => {
        advanceTimerRef.current = null;
        goToStep(target, "forward");
      }, 250);
    },
    [clearAdvanceTimer, goToStep],
  );

  const handleSelectGuests = (count: number) => {
    setDraft((prev) => ({ ...prev, guests: count, isLargeGroup: false }));
    setSubmitResult(null);
    scheduleAdvance(2);
  };

  const handleSelectLargeGroup = () => {
    setDraft((prev) => ({ ...prev, guests: null, isLargeGroup: true }));
    setSubmitResult(null);
    scheduleAdvance(2);
  };

  const handleSelectDate = (iso: string) => {
    if (isPastDate(iso, today)) return;
    setDraft((prev) => ({ ...prev, date: iso }));
    setSubmitResult(null);
    scheduleAdvance(3);
  };

  const handleSelectSeating = (seating: SeatingPreference) => {
    setDraft((prev) => ({ ...prev, seating }));
    setSubmitResult(null);
  };

  const handleSelectTime = (time: string) => {
    setDraft((prev) => ({ ...prev, time }));
    setSubmitResult(null);
    scheduleAdvance(4);
  };

  const handlePrevMonth = () => {
    const isCurrentMonth =
      calYear === today.getFullYear() && calMonth === today.getMonth();
    if (isCurrentMonth) return;
    if (calMonth === 0) {
      setCalYear((y) => y - 1);
      setCalMonth(11);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calMonth === 11) {
      setCalYear((y) => y + 1);
      setCalMonth(0);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: { name?: string; phone?: string } = {};

    if (!draft.name.trim()) {
      nextErrors.name = "Please enter your name so the cafe knows who to ask for.";
    }
    if (!draft.phone.trim()) {
      nextErrors.phone = "Please enter your mobile number.";
    } else if (!isValidIndianPhone(draft.phone)) {
      nextErrors.phone =
        "Enter a valid 10-digit Indian mobile number (e.g. 98765 43210).";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      trackEvent("reservation_error", {
        source: triggerSource,
        field: nextErrors.name ? "name" : "phone",
      });
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.phone) {
        phoneInputRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const normalizedDraft: ReservationDraft = {
        ...draft,
        name: draft.name.trim(),
        phone: normalizeIndianPhone(draft.phone),
        note: draft.note.trim(),
      };
      const result = await submitReservationRequest(normalizedDraft, {
        openWindow: true,
        source: triggerSource,
      });
      setSubmitResult(result);
      trackEvent("reservation_submit", {
        source: triggerSource,
        guests_bucket: getGuestsBucket(normalizedDraft),
        seating: normalizedDraft.seating,
        mode: result.mode,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyMessage = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand("copy");
        setCopied(true);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  const handleStartNew = () => {
    setDraft(INITIAL_RESERVATION_DRAFT);
    setShowMorePeople(false);
    setErrors({});
    setSubmitResult(null);
    setCopied(false);
    setMaxReachedStep(1);
    goToStep(1, "back");
  };

  const monthLabel = useMemo(() => {
    return new Intl.DateTimeFormat("en-IN", {
      month: "long",
      year: "numeric",
    }).format(new Date(calYear, calMonth, 1));
  }, [calYear, calMonth]);

  const calendarCells = useMemo(
    () => buildCalendarCells(calYear, calMonth),
    [calYear, calMonth],
  );

  const isCurrentMonth =
    calYear === today.getFullYear() && calMonth === today.getMonth();

  const groupedSlots = useMemo(() => {
    return PERIOD_GROUPS.map((group) => ({
      ...group,
      slots: TIME_SLOTS.filter((slot) => slot.period === group.key),
    }));
  }, []);

  if (!mounted) return null;

  const peopleCompleted = draft.isLargeGroup || draft.guests !== null;
  const dateCompleted = draft.date !== null;
  const timeCompleted = draft.time !== null;
  const progressFraction = submitResult ? 1 : (step - 1) / 3;

  const stepSlideOffset = direction === "forward" ? "28px" : "-28px";
  const stepTransform =
    !motionEnabled || stepAnimReady
      ? "translate3d(0, 0, 0)"
      : `translate3d(${stepSlideOffset}, 0, 0)`;

  const isPhoneReady = Boolean(SITE.isPhoneConfirmed && SITE.phoneHref);

  return (
    <div
      className="fixed inset-0 z-[95] flex items-stretch justify-center"
      role="presentation"
      aria-hidden={!visible}
      style={{
        opacity: visible ? 1 : 0,
        transition: motionEnabled ? "opacity 320ms cubic-bezier(0.16, 1, 0.3, 1)" : "none",
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      {/* Backdrop scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[#002345]/82 backdrop-blur-[2px]"
      />

      {/* Full-screen Split Panel */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reserve-sheet-title"
        className="relative z-10 flex h-[100svh] w-full flex-col overflow-hidden bg-[#F4EBD9] text-[#14202E] md:flex-row"
        style={{
          transform:
            !motionEnabled
              ? "none"
              : visible
                ? "translate3d(0, 0, 0)"
                : "translate3d(0, 20px, 0)",
          transition: motionEnabled
            ? "transform 360ms cubic-bezier(0.16, 1, 0.3, 1)"
            : "none",
        }}
      >
        {/* Mobile Top Banner Photo (~150px) */}
        <div className="relative h-[150px] w-full shrink-0 overflow-hidden bg-[#002345] md:hidden">
          <Image
            src="/images/conversion-night.png"
            alt="Signature Cafe Delhi rooftop overlooking the lit Signature Bridge at night"
            fill
            sizes="100vw"
            className="object-cover object-center"
            priority
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,35,69,0.28) 0%, rgba(0,35,69,0.52) 100%)",
            }}
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reservation sheet"
            className="absolute right-4 top-4 inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.18em] text-[#F4EBD9] transition-colors hover:text-[#C9A24B] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
          >
            <span aria-hidden="true" className="text-[#F4EBD9]/60">
              [
            </span>
            <span>Close</span>
            <span aria-hidden="true" className="text-[#F4EBD9]/60">
              ]
            </span>
          </button>
        </div>

        {/* Left ~58% Warm Marble Cream Booking Flow */}
        <div className="flex min-h-0 flex-1 flex-col overflow-y-auto bg-[#F4EBD9] md:w-[58%] md:flex-none">
          <div className="mx-auto flex w-full max-w-[660px] flex-1 flex-col px-5 py-6 sm:px-8 md:px-10 md:py-9 lg:px-12">
            {/* Header */}
            <header className="flex items-start justify-between gap-4 border-b border-[#14202E]/12 pb-6">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#14202E]/60">
                  {"// RESERVATION REQUEST"}
                </p>
                <h2
                  id="reserve-sheet-title"
                  className="mt-2 font-display text-[clamp(1.85rem,3.1vw,2.6rem)] font-light leading-[1.06] tracking-[-0.015em] text-[#14202E]"
                >
                  Book a table at{" "}
                  <strong className="font-medium text-[#002345]">Signature Cafe</strong>
                </h2>
                <p className="mt-2 flex items-start gap-1.5 text-[13px] leading-[1.5] text-[#14202E]/68">
                  <MapPin
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C9A24B]"
                    strokeWidth={1.6}
                    aria-hidden="true"
                  />
                  <span>{SITE.address.full}</span>
                </p>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close reservation sheet"
                className="group hidden min-h-[44px] shrink-0 items-center gap-1.5 px-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#14202E]/80 transition-colors hover:text-[#002345] focus-visible:outline focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] md:inline-flex"
              >
                <span
                  aria-hidden="true"
                  className="text-[#14202E]/40 transition-transform duration-200 group-hover:translate-x-[2px] group-hover:text-[#C9A24B]"
                >
                  [
                </span>
                <span>Close</span>
                <span
                  aria-hidden="true"
                  className="text-[#14202E]/40 transition-transform duration-200 group-hover:-translate-x-[2px] group-hover:text-[#C9A24B]"
                >
                  ]
                </span>
              </button>
            </header>

            {/* 4-Step Progress Bar */}
            <nav aria-label="Booking steps" className="relative mt-7 mb-8">
              <div className="relative grid grid-cols-4">
                {/* Connecting hairline track */}
                <div
                  aria-hidden="true"
                  className="absolute left-[12.5%] right-[12.5%] top-[17px] h-[1px] bg-[#14202E]/16"
                />
                {/* Gold filled hairline progress */}
                <div
                  aria-hidden="true"
                  className="absolute left-[12.5%] right-[12.5%] top-[17px] h-[2px] origin-left bg-[#C9A24B] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{
                    transform: `scaleX(${progressFraction.toFixed(4)})`,
                  }}
                />

                {STEPS.map((item) => {
                  const isCurrent = !submitResult && step === item.number;
                  const isCompleted =
                    Boolean(submitResult) ||
                    (item.number < step &&
                      ((item.number === 1 && peopleCompleted) ||
                        (item.number === 2 && dateCompleted) ||
                        (item.number === 3 && timeCompleted)));
                  const isReachable =
                    !submitResult &&
                    (item.number < step ||
                      item.number <= maxReachedStep ||
                      (item.number === 2 && peopleCompleted) ||
                      (item.number === 3 && peopleCompleted && dateCompleted) ||
                      (item.number === 4 && peopleCompleted && dateCompleted && timeCompleted));

                  return (
                    <div
                      key={item.number}
                      className="relative z-10 flex flex-col items-center gap-2"
                    >
                      <button
                        type="button"
                        disabled={!isReachable}
                        aria-current={isCurrent ? "step" : undefined}
                        aria-label={`Step ${item.number}: ${item.label}${
                          isCompleted ? " (completed)" : ""
                        }`}
                        onClick={() => {
                          if (!isReachable || item.number === step) return;
                          goToStep(item.number, item.number < step ? "back" : "forward");
                        }}
                        style={PILL_RADIUS}
                        className={`flex h-9 w-9 items-center justify-center border font-mono text-[11px] font-medium transition-all duration-300 ${
                          isCompleted
                            ? "border-[#C9A24B] bg-[#C9A24B] text-[#050A1F] hover:brightness-95 cursor-pointer"
                            : isCurrent
                              ? "border-[#002345] bg-[#002345] text-[#F4EBD9] ring-4 ring-[#C9A24B]/28"
                              : "border-[#14202E]/22 bg-[#F4EBD9] text-[#14202E]/48"
                        } ${isReachable && !isCurrent ? "cursor-pointer" : "disabled:cursor-default"}`}
                      >
                        {isCompleted ? (
                          <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                        ) : (
                          item.number
                        )}
                      </button>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.16em] ${
                          isCurrent
                            ? "font-medium text-[#002345]"
                            : isCompleted
                              ? "text-[#14202E]/82"
                              : "text-[#14202E]/45"
                        }`}
                      >
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </nav>

            {/* Step Viewport with smooth horizontal slide (fade-only under reduced motion) */}
            <div className="relative flex-1 overflow-x-clip">
              <div
                key={submitResult ? "done" : `step-${step}`}
                style={{
                  opacity: stepAnimReady ? 1 : 0,
                  transform: stepTransform,
                  transitionProperty: motionEnabled ? "opacity, transform" : "opacity",
                  transitionDuration: motionEnabled ? "350ms" : "200ms",
                  transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                }}
              >
                {/* ================= POST-SUBMIT STATE (HONESTY RULE) ================= */}
                {submitResult ? (
                  <div
                    role="status"
                    aria-live="polite"
                    className="space-y-6 pb-6"
                  >
                    <div className="border border-[#C9A24B]/55 bg-[#EFE4CC]/75 p-6">
                      <div className="flex items-start gap-3">
                        <span
                          style={PILL_RADIUS}
                          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center bg-[#C9A24B] text-[#050A1F]"
                        >
                          <Check className="h-4 w-4" strokeWidth={2.25} aria-hidden="true" />
                        </span>
                        <div className="space-y-2">
                          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#14202E]/65">
                            Request Prepared
                          </p>
                          <h3 className="font-display text-[28px] font-light leading-[1.12] text-[#002345]">
                            {submitResult.mode === "whatsapp-opened"
                              ? "WhatsApp opened for your request."
                              : "One quick step to send your request."}
                          </h3>
                          <p className="text-[14px] leading-[1.6] text-[#14202E]/82">
                            {submitResult.mode === "whatsapp-opened"
                              ? "Reservation request prepared — we've opened WhatsApp so the cafe can confirm your table."
                              : "Reservation request prepared — Signature Cafe's direct WhatsApp line is still being confirmed. Copy your request below or reach out on Instagram."}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Summary snapshot */}
                    <div className="grid grid-cols-2 gap-x-6 gap-y-4 border border-[#14202E]/12 bg-[#FAF5EA] p-5 sm:grid-cols-4">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/50">
                          People
                        </p>
                        <p className="mt-1 text-[14px] font-medium text-[#14202E]">
                          {submitResult.summary.guestsLabel}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/50">
                          Date
                        </p>
                        <p className="mt-1 text-[14px] font-medium text-[#14202E]">
                          {submitResult.summary.dateLabel}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/50">
                          Time
                        </p>
                        <p className="mt-1 text-[14px] font-medium text-[#14202E]">
                          {submitResult.summary.timeLabel}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/50">
                          Seating
                        </p>
                        <p className="mt-1 text-[14px] font-medium text-[#14202E]">
                          {submitResult.summary.seatingLabel}
                        </p>
                      </div>
                    </div>

                    {/* Copyable Request Message */}
                    <div className="space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/60">
                        Prepared Message
                      </p>
                      <pre className="whitespace-pre-wrap border border-[#14202E]/14 bg-[#FAF5EA] p-4 font-mono text-[12px] leading-[1.65] text-[#14202E]">
                        {submitResult.message}
                      </pre>
                    </div>

                    {/* Primary & Secondary Actions */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {submitResult.mode === "whatsapp-opened" && submitResult.whatsappUrl ? (
                        <a
                          href={submitResult.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={PILL_RADIUS}
                          className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#C9A24B] px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#050A1F] transition-all hover:brightness-95 active:scale-[0.98]"
                        >
                          <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          Open WhatsApp Again
                        </a>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => handleCopyMessage(submitResult.message)}
                        style={PILL_RADIUS}
                        className={`inline-flex min-h-[48px] items-center justify-center gap-2 px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] transition-all active:scale-[0.98] ${
                          submitResult.mode === "pending-phone-config"
                            ? "bg-[#C9A24B] text-[#050A1F] hover:brightness-95"
                            : "border border-[#14202E]/24 bg-transparent text-[#14202E] hover:border-[#002345]"
                        }`}
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4" strokeWidth={2.1} aria-hidden="true" />
                            Copied Request
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                            Copy Request
                          </>
                        )}
                      </button>

                      {submitResult.mode === "whatsapp-opened" && isPhoneReady && SITE.phoneHref ? (
                        <a
                          href={SITE.phoneHref}
                          onClick={() => trackEvent("call_click", { source: "reserve_sheet" })}
                          style={PILL_RADIUS}
                          className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#14202E]/24 px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#14202E] transition-colors hover:border-[#002345] hover:text-[#002345]"
                        >
                          <Phone className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                          Call {SITE.phoneDisplay}
                        </a>
                      ) : (
                        <>
                          <a
                            href={SITE.instagramUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent("instagram_click", { source: "reserve_sheet" })
                            }
                            style={PILL_RADIUS}
                            className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#14202E]/24 px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#14202E] transition-colors hover:border-[#002345] hover:text-[#002345]"
                          >
                            <Instagram className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                            Instagram DM
                          </a>
                          <a
                            href={SITE.address.mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() =>
                              trackEvent("directions_click", { source: "reserve_sheet" })
                            }
                            style={PILL_RADIUS}
                            className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-[#14202E]/24 px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#14202E] transition-colors hover:border-[#002345] hover:text-[#002345]"
                          >
                            <MapPin className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                            Directions
                          </a>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#14202E]/12 pt-5">
                      <button
                        type="button"
                        onClick={handleStartNew}
                        className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#14202E]/65 underline underline-offset-4 transition-colors hover:text-[#002345]"
                      >
                        Start another request
                      </button>
                      <button
                        type="button"
                        onClick={onClose}
                        className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#002345] transition-colors hover:text-[#C9A24B]"
                      >
                        [ Done ]
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* ================= STEP 1: PEOPLE ================= */}
                {!submitResult && step === 1 ? (
                  <div className="space-y-6 pb-6">
                    <div>
                      <h3 className="font-display text-[32px] font-light leading-[1.08] tracking-[-0.01em] text-[#002345]">
                        How many people?
                      </h3>
                      <p className="mt-1.5 text-[14px] text-[#14202E]/65">
                        Select your party size to continue.
                      </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3.5 sm:grid-cols-4 sm:gap-4">
                      {Array.from(
                        { length: RESERVATION_CONFIG.standardMaxGuests },
                        (_, idx) => idx + 1,
                      ).map((num) => {
                        const selected = !draft.isLargeGroup && draft.guests === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => handleSelectGuests(num)}
                            style={PILL_RADIUS}
                            className={`mx-auto flex h-[60px] w-[60px] min-h-[56px] min-w-[56px] items-center justify-center border font-display text-[24px] font-normal transition-all duration-150 active:scale-[0.96] sm:h-[64px] sm:w-[64px] ${
                              selected
                                ? "border-[#C9A24B] bg-[#C9A24B] text-[#050A1F]"
                                : "border-[#14202E]/20 bg-[#FAF5EA]/70 text-[#14202E] hover:border-[#C9A24B] hover:bg-[#FAF5EA]"
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>

                    {/* More toggle for 13–20 & Large group / event */}
                    <div className="pt-1">
                      <button
                        type="button"
                        aria-expanded={showMorePeople}
                        onClick={() => setShowMorePeople((prev) => !prev)}
                        style={PILL_RADIUS}
                        className="inline-flex min-h-[44px] items-center gap-2 border border-[#14202E]/20 bg-transparent px-5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#14202E]/80 transition-colors hover:border-[#C9A24B] hover:text-[#002345]"
                      >
                        <ChevronDown
                          className={`h-3.5 w-3.5 transition-transform duration-200 ${
                            showMorePeople ? "rotate-180" : ""
                          }`}
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        More
                      </button>

                      {showMorePeople ? (
                        <div className="mt-5 space-y-4 border-t border-[#14202E]/12 pt-5">
                          <div className="grid grid-cols-3 gap-3.5 sm:grid-cols-4 sm:gap-4">
                            {Array.from(
                              {
                                length:
                                  RESERVATION_CONFIG.extendedMaxGuests -
                                  RESERVATION_CONFIG.standardMaxGuests,
                              },
                              (_, idx) => RESERVATION_CONFIG.standardMaxGuests + idx + 1,
                            ).map((num) => {
                              const selected = !draft.isLargeGroup && draft.guests === num;
                              return (
                                <button
                                  key={num}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() => handleSelectGuests(num)}
                                  style={PILL_RADIUS}
                                  className={`mx-auto flex h-[56px] w-[56px] min-h-[56px] min-w-[56px] items-center justify-center border font-display text-[22px] font-normal transition-all duration-150 active:scale-[0.96] sm:h-[60px] sm:w-[60px] ${
                                    selected
                                      ? "border-[#C9A24B] bg-[#C9A24B] text-[#050A1F]"
                                      : "border-[#14202E]/20 bg-[#FAF5EA]/70 text-[#14202E] hover:border-[#C9A24B] hover:bg-[#FAF5EA]"
                                  }`}
                                >
                                  {num}
                                </button>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            aria-pressed={draft.isLargeGroup}
                            onClick={handleSelectLargeGroup}
                            style={PILL_RADIUS}
                            className={`inline-flex min-h-[48px] w-full items-center justify-center border px-6 font-mono text-[11px] uppercase tracking-[0.16em] transition-all duration-150 active:scale-[0.98] sm:w-auto ${
                              draft.isLargeGroup
                                ? "border-[#C9A24B] bg-[#C9A24B] text-[#050A1F]"
                                : "border-[#14202E]/24 bg-[#FAF5EA]/70 text-[#14202E] hover:border-[#C9A24B] hover:bg-[#FAF5EA]"
                            }`}
                          >
                            Large group / event
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ) : null}

                {/* ================= STEP 2: DATE ================= */}
                {!submitResult && step === 2 ? (
                  <div className="space-y-6 pb-6">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <h3 className="font-display text-[32px] font-light leading-[1.08] tracking-[-0.01em] text-[#002345]">
                          Choose a date
                        </h3>
                        <p className="mt-1.5 text-[14px] text-[#14202E]/65">
                          Open daily, 8:00 AM – 10:00 PM.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(1, "back")}
                        className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/65 transition-colors hover:text-[#002345]"
                      >
                        ← {getGuestsLabel(draft)}
                      </button>
                    </div>

                    <div className="border border-[#14202E]/14 bg-[#FAF5EA]/85 p-4 sm:p-6">
                      {/* Month header */}
                      <div className="mb-5 flex items-center justify-between">
                        <button
                          type="button"
                          onClick={handlePrevMonth}
                          disabled={isCurrentMonth}
                          aria-label="Previous month"
                          style={PILL_RADIUS}
                          className="flex h-10 w-10 items-center justify-center border border-[#14202E]/18 text-[#14202E] transition-colors hover:border-[#C9A24B] disabled:cursor-not-allowed disabled:opacity-28"
                        >
                          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                        <p className="font-display text-[22px] font-medium tracking-[-0.01em] text-[#002345]">
                          {monthLabel}
                        </p>
                        <button
                          type="button"
                          onClick={handleNextMonth}
                          aria-label="Next month"
                          style={PILL_RADIUS}
                          className="flex h-10 w-10 items-center justify-center border border-[#14202E]/18 text-[#14202E] transition-colors hover:border-[#C9A24B]"
                        >
                          <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                        </button>
                      </div>

                      {/* Weekday labels */}
                      <div className="mb-2 grid grid-cols-7 gap-1 text-center">
                        {WEEKDAYS.map((day) => (
                          <span
                            key={day}
                            className="py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#14202E]/50"
                          >
                            {day}
                          </span>
                        ))}
                      </div>

                      {/* Date grid */}
                      <div className="grid grid-cols-7 gap-1.5 text-center sm:gap-2">
                        {calendarCells.map((iso, idx) => {
                          if (!iso) {
                            return <div key={`empty-${idx}`} className="h-10 sm:h-11" />;
                          }
                          const past = isPastDate(iso, today);
                          const isToday = isTodayDate(iso, today);
                          const selected = draft.date === iso;
                          const dayNum = Number.parseInt(iso.slice(-2), 10);

                          return (
                            <button
                              key={iso}
                              type="button"
                              disabled={past}
                              aria-pressed={selected}
                              aria-label={`${formatDateLabel(iso)}${isToday ? " (Today)" : ""}`}
                              onClick={() => handleSelectDate(iso)}
                              style={PILL_RADIUS}
                              className={`mx-auto flex h-10 w-10 items-center justify-center font-mono text-[12px] transition-all duration-150 active:scale-[0.94] sm:h-11 sm:w-11 ${
                                selected
                                  ? "border border-[#C9A24B] bg-[#C9A24B] font-semibold text-[#050A1F]"
                                  : isToday
                                    ? "border border-[#C9A24B] bg-transparent font-medium text-[#002345] hover:bg-[#C9A24B]/18"
                                    : past
                                      ? "cursor-not-allowed text-[#14202E]/25"
                                      : "text-[#14202E] hover:bg-[#C9A24B]/20"
                              }`}
                            >
                              {dayNum}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* ================= STEP 3: TIME & SEATING ================= */}
                {!submitResult && step === 3 ? (
                  <div className="space-y-6 pb-6">
                    <div className="flex flex-wrap items-end justify-between gap-2">
                      <div>
                        <h3 className="font-display text-[32px] font-light leading-[1.08] tracking-[-0.01em] text-[#002345]">
                          Time &amp; seating
                        </h3>
                        <p className="mt-1.5 text-[14px] text-[#14202E]/65">
                          Last seating at {formatTimeLabel(RESERVATION_CONFIG.lastSeating)}.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => goToStep(2, "back")}
                        className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/65 transition-colors hover:text-[#002345]"
                      >
                        ← {formatDateLabel(draft.date)}
                      </button>
                    </div>

                    {/* Seating Preference Pill Toggle */}
                    <div className="space-y-2.5">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/60">
                        Seating preference
                      </p>
                      <div
                        role="group"
                        aria-label="Seating preference"
                        className="flex flex-wrap gap-2.5"
                      >
                        {SEATING_OPTIONS.map((option) => {
                          const selected = draft.seating === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => handleSelectSeating(option.value)}
                              style={PILL_RADIUS}
                              className={`min-h-[44px] border px-5 font-mono text-[11px] uppercase tracking-[0.14em] transition-all duration-150 active:scale-[0.97] ${
                                selected
                                  ? "border-[#002345] bg-[#002345] text-[#F4EBD9]"
                                  : "border-[#14202E]/22 bg-[#FAF5EA]/70 text-[#14202E] hover:border-[#C9A24B]"
                              }`}
                            >
                              {SEATING_LABELS[option.value]}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Grouped Time Slot Pills */}
                    <div className="space-y-5">
                      {groupedSlots.map((group) => (
                        <div key={group.key} className="space-y-2.5">
                          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/55">
                            {group.label}
                          </p>
                          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                            {group.slots.map((slot) => {
                              const selected = draft.time === slot.value;
                              return (
                                <button
                                  key={slot.value}
                                  type="button"
                                  aria-pressed={selected}
                                  onClick={() => handleSelectTime(slot.value)}
                                  style={PILL_RADIUS}
                                  className={`min-h-[44px] border px-2 font-mono text-[11px] tracking-[0.06em] transition-all duration-150 active:scale-[0.96] ${
                                    selected
                                      ? "border-[#C9A24B] bg-[#C9A24B] font-semibold text-[#050A1F]"
                                      : "border-[#14202E]/18 bg-[#FAF5EA]/75 text-[#14202E] hover:border-[#C9A24B] hover:bg-[#FAF5EA]"
                                  }`}
                                >
                                  {slot.label}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    {draft.time ? (
                      <div className="pt-1">
                        <button
                          type="button"
                          onClick={() => goToStep(4, "forward")}
                          style={PILL_RADIUS}
                          className="inline-flex min-h-[46px] items-center justify-center bg-[#C9A24B] px-7 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#050A1F] transition-all hover:brightness-95 active:scale-[0.98]"
                        >
                          Continue to details →
                        </button>
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {/* ================= STEP 4: SUMMARY & SUBMIT ================= */}
                {!submitResult && step === 4 ? (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6 pb-8">
                    <div>
                      <h3 className="font-display text-[32px] font-light leading-[1.08] tracking-[-0.01em] text-[#002345]">
                        Your details
                      </h3>
                      <p className="mt-1.5 text-[14px] text-[#14202E]/65">
                        This prepares a reservation request — tables are confirmed directly by the
                        cafe team.
                      </p>
                    </div>

                    {/* Editable Summary Card */}
                    <div className="divide-y divide-[#14202E]/12 border border-[#14202E]/14 bg-[#FAF5EA]/90">
                      {[
                        {
                          label: "People",
                          value: getGuestsLabel(draft),
                          target: 1 as StepNumber,
                        },
                        {
                          label: "Date",
                          value: formatDateLabel(draft.date),
                          target: 2 as StepNumber,
                        },
                        {
                          label: "Time",
                          value: draft.time ? formatTimeLabel(draft.time) : "Not selected",
                          target: 3 as StepNumber,
                        },
                        {
                          label: "Seating",
                          value: getSeatingLabel(draft.seating),
                          target: 3 as StepNumber,
                        },
                      ].map((row) => (
                        <div
                          key={row.label}
                          className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/50">
                              {row.label}
                            </p>
                            <p className="mt-0.5 truncate text-[14px] font-medium text-[#14202E]">
                              {row.value}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => goToStep(row.target, "back")}
                            className="shrink-0 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#002345] underline underline-offset-4 transition-colors hover:text-[#C9A24B]"
                          >
                            Edit
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Guest Form Fields */}
                    <div className="space-y-4">
                      <label className="block space-y-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/70">
                          Full name <span className="text-[#9A3412]">*</span>
                        </span>
                        <input
                          ref={nameInputRef}
                          type="text"
                          autoComplete="name"
                          required
                          value={draft.name}
                          onChange={(e) => {
                            setDraft((prev) => ({ ...prev, name: e.target.value }));
                            if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                          }}
                          aria-invalid={Boolean(errors.name)}
                          aria-describedby={errors.name ? "reserve-name-error" : undefined}
                          placeholder="e.g. Aarav Sharma"
                          className={`min-h-[48px] w-full border bg-[#FAF5EA] px-4 text-[14px] text-[#14202E] placeholder:text-[#14202E]/35 focus:outline-none ${
                            errors.name
                              ? "border-[#9A3412] focus:border-[#9A3412]"
                              : "border-[#14202E]/20 focus:border-[#C9A24B]"
                          }`}
                        />
                        {errors.name ? (
                          <span
                            id="reserve-name-error"
                            role="alert"
                            className="block text-[12px] text-[#9A3412]"
                          >
                            {errors.name}
                          </span>
                        ) : null}
                      </label>

                      <label className="block space-y-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/70">
                          Phone number <span className="text-[#9A3412]">*</span>
                        </span>
                        <input
                          ref={phoneInputRef}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          required
                          value={draft.phone}
                          onChange={(e) => {
                            setDraft((prev) => ({ ...prev, phone: e.target.value }));
                            if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                          }}
                          aria-invalid={Boolean(errors.phone)}
                          aria-describedby={errors.phone ? "reserve-phone-error" : undefined}
                          placeholder="e.g. 98765 43210"
                          className={`min-h-[48px] w-full border bg-[#FAF5EA] px-4 text-[14px] text-[#14202E] placeholder:text-[#14202E]/35 focus:outline-none ${
                            errors.phone
                              ? "border-[#9A3412] focus:border-[#9A3412]"
                              : "border-[#14202E]/20 focus:border-[#C9A24B]"
                          }`}
                        />
                        {errors.phone ? (
                          <span
                            id="reserve-phone-error"
                            role="alert"
                            className="block text-[12px] text-[#9A3412]"
                          >
                            {errors.phone}
                          </span>
                        ) : (
                          <span className="block text-[12px] text-[#14202E]/50">
                            Indian 10-digit mobile number (optional +91).
                          </span>
                        )}
                      </label>

                      <label className="block space-y-1.5">
                        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#14202E]/70">
                          Note <span className="text-[#14202E]/40">(optional)</span>
                        </span>
                        <textarea
                          rows={3}
                          value={draft.note}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              note: e.target.value.slice(0, 320),
                            }))
                          }
                          placeholder="Corner view near the rail, birthday, high chair, etc."
                          className="w-full resize-none border border-[#14202E]/20 bg-[#FAF5EA] px-4 py-3 text-[14px] text-[#14202E] placeholder:text-[#14202E]/35 focus:border-[#C9A24B] focus:outline-none"
                        />
                      </label>
                    </div>

                    {/* Submit Gold Pill Button */}
                    <div className="space-y-3 pt-2">
                      <button
                        type="submit"
                        disabled={submitting}
                        style={PILL_RADIUS}
                        className="inline-flex min-h-[52px] w-full items-center justify-center bg-[#C9A24B] px-8 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#050A1F] transition-all duration-150 hover:brightness-95 active:scale-[0.985] disabled:cursor-wait disabled:opacity-60"
                      >
                        {submitting ? "Preparing request…" : "Request Reservation"}
                      </button>

                      <p className="text-center text-[12px] leading-[1.5] text-[#14202E]/58">
                        Walk-ins welcome daily ({SITE.hours.display}). Submitting sends a request
                        — not an instant confirmation.
                      </p>
                    </div>
                  </form>
                ) : null}
              </div>
            </div>

            {/* Subtle Footer Info */}
            <footer className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[#14202E]/12 pt-5 font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/55">
              <span>{SITE.hours.display} · Daily</span>
              <span>{SITE.costAnchor}</span>
            </footer>
          </div>
        </div>

        {/* Right ~42% Full-Height Edge-to-Edge Cafe Photo (Desktop) */}
        <div className="relative hidden overflow-hidden bg-[#002345] md:block md:w-[42%] md:shrink-0">
          <Image
            src="/images/conversion-night.png"
            alt="Signature Cafe Delhi rooftop glowing with warm fairy lights overlooking the Signature Bridge"
            fill
            sizes="42vw"
            priority
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(0,35,69,0.12) 0%, rgba(0,35,69,0.08) 55%, rgba(0,35,69,0.58) 100%)",
            }}
          />
          <div className="pointer-events-none absolute bottom-8 left-8 right-8 text-[#F4EBD9]">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A24B]">
              {"// MAJNU KA TILLA"}
            </p>
            <p className="mt-2 font-display text-[28px] font-light leading-[1.15]">
              Open from first breakfast to last fairy light.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
