"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  ChevronRight,
  ClipboardList,
  Copy,
  Flame,
  Instagram,
  MapPin,
  Minus,
  Phone,
  Plus,
  QrCode,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useReserve } from "@/components/integrations/ReserveProvider";
import { formatINR, formatItemPrice } from "@/lib/format-price";
import {
  filterMenuItems,
  isHotMenuItem,
  type MenuDietaryFilter,
} from "@/lib/menu/filters";
import type {
  DietaryType,
  MenuCategory,
  MenuItem,
  MenuTag,
  MenuVariant,
} from "@/lib/menu/schema";

export interface MenuClientProps {
  categories: MenuCategory[];
  items: MenuItem[];
  tableNumber?: number | null;
  initialQuery?: string;
  initialDietary?: MenuDietaryFilter;
  initialBestsellers?: boolean;
  initialBreakfast?: boolean;
  scopedCategorySlug?: string | null;
  initialFocusCategorySlug?: string | null;
}

interface ShortlistEntry {
  key: string;
  itemId: string;
  name: string;
  variantId?: string;
  variantLabel?: string;
  unitPriceInPaise: number;
  dietaryType: DietaryType;
  quantity: number;
  note?: string;
}

const DIETARY_META: Record<
  DietaryType,
  {
    label: string;
    borderClass: string;
    dotClass: string;
    textClass: string;
    isTriangle?: boolean;
  }
> = {
  vegetarian: {
    label: "VEG",
    borderClass: "border-emerald-800",
    dotClass: "bg-emerald-800",
    textClass: "text-emerald-900",
  },
  vegan: {
    label: "VEGAN",
    borderClass: "border-lime-800",
    dotClass: "bg-lime-800",
    textClass: "text-lime-900",
  },
  egg: {
    label: "EGG",
    borderClass: "border-amber-800",
    dotClass: "bg-amber-800",
    textClass: "text-amber-900",
  },
  "non-vegetarian": {
    label: "NON-VEG",
    borderClass: "border-rose-900",
    dotClass: "bg-rose-900",
    textClass: "text-rose-900",
    isTriangle: true,
  },
  unknown: {
    label: "CONFIRM",
    borderClass: "border-[#14202E]/40",
    dotClass: "bg-[#14202E]/40",
    textClass: "text-[#14202E]/65",
  },
};

const TAG_LABELS: Record<MenuTag, string> = {
  bestseller: "BESTSELLER",
  signature: "SIGNATURE",
  "must-try": "MUST-TRY",
  "chef-special": "CHEF SPECIAL",
  new: "NEW",
  "kids-favourite": "KIDS",
};

const SPICE_LABELS: Record<0 | 1 | 2 | 3, string> = {
  0: "Mild / Not spicy",
  1: "Gentle warmth",
  2: "Medium spice",
  3: "Hot & fiery",
};

const AVAILABILITY_BADGE: Record<string, string | null> = {
  available: null,
  "sold-out": "SOLD OUT",
  "temporarily-unavailable": "UNAVAILABLE",
  seasonal: "SEASONAL",
  "coming-soon": "COMING SOON",
};

function DietaryBadge({ type }: { type: DietaryType }) {
  const meta = DIETARY_META[type];
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-mono text-[10px] tracking-[0.14em] uppercase ${meta.textClass}`}
      aria-label={`Dietary type: ${meta.label}`}
    >
      <span
        className={`inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center border ${meta.borderClass}`}
        aria-hidden="true"
      >
        {meta.isTriangle ? (
          <span
            className="h-0 w-0 border-b-[6px] border-l-[3.5px] border-r-[3.5px] border-b-rose-400 border-l-transparent border-r-transparent"
          />
        ) : (
          <span className={`h-1.5 w-1.5 ${meta.dotClass}`} />
        )}
      </span>
      <span>{meta.label}</span>
    </span>
  );
}

function FeaturedTiltCard({
  enabled,
  children,
  className,
}: {
  enabled: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (!enabled || e.pointerType !== "mouse" || !cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      // Subtle desktop-only tilt capped at <= 5 degrees
      const rotateX = (-y * 5).toFixed(2);
      const rotateY = (x * 5).toFixed(2);
      cardRef.current.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(0)`;
    },
    [enabled]
  );

  const handleLeave = useCallback(() => {
    if (!cardRef.current) return;
    cardRef.current.style.transform = "";
  }, []);

  return (
    <div
      ref={cardRef}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`transition-transform duration-200 ease-out will-change-transform ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

function useDesktopTiltAllowed(): boolean {
  const [allowed, setAllowed] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hoverQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      setAllowed(hoverQuery.matches && !motionQuery.matches);
    };

    update();
    hoverQuery.addEventListener("change", update);
    motionQuery.addEventListener("change", update);
    return () => {
      hoverQuery.removeEventListener("change", update);
      motionQuery.removeEventListener("change", update);
    };
  }, []);

  return allowed;
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const selector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled])",
    "textarea:not([disabled])",
    "select:not([disabled])",
    '[tabindex]:not([tabindex="-1"])',
  ].join(",");

  return Array.from(container.querySelectorAll<HTMLElement>(selector)).filter(
    (el) => el.offsetParent !== null || el === document.activeElement
  );
}

export default function MenuClient({
  categories,
  items,
  tableNumber = null,
  initialQuery = "",
  initialDietary = "all",
  initialBestsellers = false,
  initialBreakfast = false,
  scopedCategorySlug = null,
  initialFocusCategorySlug = null,
}: MenuClientProps) {
  const { openReserve } = useReserve();
  const tiltAllowed = useDesktopTiltAllowed();

  const scopedCategory = useMemo(
    () =>
      scopedCategorySlug
        ? categories.find((c) => c.slug === scopedCategorySlug) ?? null
        : null,
    [categories, scopedCategorySlug]
  );

  const [query, setQuery] = useState(initialQuery);
  const [dietary, setDietary] = useState<MenuDietaryFilter>(initialDietary);
  const [bestsellersOnly, setBestsellersOnly] = useState(initialBestsellers);
  const [breakfastOnly, setBreakfastOnly] = useState(initialBreakfast);

  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    scopedCategory?.id ??
      categories.find((c) => c.slug === initialFocusCategorySlug)?.id ??
      categories[0]?.id ??
      ""
  );

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    null
  );
  const [itemNote, setItemNote] = useState("");
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  const [shortlistOpen, setShortlistOpen] = useState(false);
  const [shortlist, setShortlist] = useState<ShortlistEntry[]>([]);
  const [shortlistHydrated, setShortlistHydrated] = useState(false);
  const [copiedState, setCopiedState] = useState<"idle" | "copied" | "error">(
    "idle"
  );

  const mobileRailRef = useRef<HTMLDivElement>(null);
  const chipRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const modalRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const lastFocusedRef = useRef<HTMLElement | null>(null);
  const isManualScrollRef = useRef(false);
  const hasMountedRef = useRef(false);

  const storageKey = tableNumber
    ? `signature-cafe-my-list-table-${tableNumber}`
    : "signature-cafe-my-list-v1";

  // Hydrate shortlist from localStorage
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          setShortlist(parsed as ShortlistEntry[]);
        }
      }
    } catch {
      // Ignore storage errors (private browsing, etc.)
    } finally {
      setShortlistHydrated(true);
    }
  }, [storageKey]);

  // Persist shortlist changes
  useEffect(() => {
    if (!shortlistHydrated) return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(shortlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [shortlist, shortlistHydrated, storageKey]);

  // Sync filter state to URL query params without triggering full route navigation
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    const url = new URL(window.location.href);
    const trimmed = query.trim();

    if (trimmed) url.searchParams.set("q", trimmed);
    else url.searchParams.delete("q");

    if (dietary !== "all") url.searchParams.set("diet", dietary);
    else url.searchParams.delete("diet");

    if (bestsellersOnly) url.searchParams.set("bestsellers", "1");
    else url.searchParams.delete("bestsellers");

    if (breakfastOnly) url.searchParams.set("breakfast", "1");
    else url.searchParams.delete("breakfast");

    const next = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, "", next);
  }, [query, dietary, bestsellersOnly, breakfastOnly]);

  // Optionally jump to focused category on mount
  useEffect(() => {
    if (!initialFocusCategorySlug || scopedCategory) return;
    const cat = categories.find((c) => c.slug === initialFocusCategorySlug);
    if (!cat) return;
    const target = sectionRefs.current[cat.id];
    if (target) {
      target.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }, [initialFocusCategorySlug, scopedCategory, categories]);

  const filteredItems = useMemo(
    () =>
      filterMenuItems(items, {
        query,
        dietary,
        bestsellersOnly,
        breakfastOnly,
        categoryId: scopedCategory?.id ?? null,
      }),
    [items, query, dietary, bestsellersOnly, breakfastOnly, scopedCategory]
  );

  const groupedCategories = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    for (const item of filteredItems) {
      const list = map.get(item.categoryId);
      if (list) list.push(item);
      else map.set(item.categoryId, [item]);
    }
    return categories
      .filter((c) => (scopedCategory ? c.id === scopedCategory.id : true))
      .map((category) => ({
        category,
        items: map.get(category.id) ?? [],
      }))
      .filter((group) => group.items.length > 0);
  }, [categories, filteredItems, scopedCategory]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const item of filteredItems) {
      counts[item.categoryId] = (counts[item.categoryId] ?? 0) + 1;
    }
    return counts;
  }, [filteredItems]);

  const hasActiveFilters =
    query.trim().length > 0 ||
    dietary !== "all" ||
    bestsellersOnly ||
    breakfastOnly;

  const clearFilters = useCallback(() => {
    setQuery("");
    setDietary("all");
    setBestsellersOnly(false);
    setBreakfastOnly(false);
  }, []);

  // Scroll-spy via IntersectionObserver for multi-category view
  useEffect(() => {
    if (scopedCategory || groupedCategories.length === 0) return;

    const elements = groupedCategories
      .map((g) => sectionRefs.current[g.category.id])
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isManualScrollRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visible[0]) {
          const catId = visible[0].target.getAttribute("data-category-id");
          if (catId) setActiveCategoryId(catId);
        }
      },
      {
        rootMargin: "-140px 0px -55% 0px",
        threshold: [0, 0.25],
      }
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [groupedCategories, scopedCategory]);

  // Auto-center active category chip inside horizontal mobile rail
  useEffect(() => {
    const container = mobileRailRef.current;
    const activeChip = chipRefs.current[activeCategoryId];
    if (!container || !activeChip) return;

    const targetLeft =
      activeChip.offsetLeft -
      container.clientWidth / 2 +
      activeChip.clientWidth / 2;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    container.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: prefersReduced ? "auto" : "smooth",
    });
  }, [activeCategoryId]);

  const scrollToCategory = useCallback((categoryId: string) => {
    setActiveCategoryId(categoryId);
    const el = sectionRefs.current[categoryId];
    if (!el) return;

    isManualScrollRef.current = true;
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    el.scrollIntoView({
      behavior: prefersReduced ? "auto" : "smooth",
      block: "start",
    });

    window.setTimeout(() => {
      isManualScrollRef.current = false;
    }, 650);
  }, []);

  // Open dish detail modal
  const openItemModal = useCallback((item: MenuItem) => {
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setSelectedItem(item);
    const firstAvailableVariant =
      item.variants?.find((v) => v.isAvailable) ?? item.variants?.[0] ?? null;
    setSelectedVariantId(firstAvailableVariant?.id ?? null);
    setItemNote("");
  }, []);

  const closeItemModal = useCallback(() => {
    setSelectedItem(null);
    setItemNote("");
    window.setTimeout(() => {
      lastFocusedRef.current?.focus();
    }, 0);
  }, []);

  const openDrawer = useCallback(() => {
    lastFocusedRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setShortlistOpen(true);
  }, []);

  const closeDrawer = useCallback(() => {
    setShortlistOpen(false);
    setCopiedState("idle");
    window.setTimeout(() => {
      lastFocusedRef.current?.focus();
    }, 0);
  }, []);

  // Shared focus trap + Escape + body scroll lock for modal & drawer
  useEffect(() => {
    const activeContainer = selectedItem
      ? modalRef.current
      : shortlistOpen
        ? drawerRef.current
        : null;

    if (!activeContainer) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusables = getFocusableElements(activeContainer);
    focusables[0]?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (selectedItem) closeItemModal();
        else if (shortlistOpen) closeDrawer();
        return;
      }

      if (e.key === "Tab") {
        const list = getFocusableElements(activeContainer);
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === first) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedItem, shortlistOpen, closeItemModal, closeDrawer]);

  const addToShortlist = useCallback(
    (item: MenuItem, variant?: MenuVariant | null, note?: string) => {
      if (item.availability !== "available") return;
      const cleanNote = note?.trim() || undefined;
      const variantId = variant?.id;
      const unitPriceInPaise = variant ? variant.priceInPaise : item.priceInPaise;
      const key = `${item.id}::${variantId ?? "base"}::${cleanNote ?? ""}`;

      setShortlist((prev) => {
        const idx = prev.findIndex((entry) => entry.key === key);
        if (idx >= 0) {
          const updated = prev.slice();
          updated[idx] = {
            ...updated[idx],
            quantity: updated[idx].quantity + 1,
          };
          return updated;
        }
        return [
          ...prev,
          {
            key,
            itemId: item.id,
            name: item.name,
            variantId,
            variantLabel: variant?.label,
            unitPriceInPaise,
            dietaryType: item.dietaryType,
            quantity: 1,
            note: cleanNote,
          },
        ];
      });

      setAddedFeedbackId(item.id);
      window.setTimeout(() => {
        setAddedFeedbackId((curr) => (curr === item.id ? null : curr));
      }, 1200);
    },
    []
  );

  const updateEntryQty = useCallback((key: string, delta: number) => {
    setShortlist((prev) =>
      prev
        .map((entry) =>
          entry.key === key
            ? { ...entry, quantity: entry.quantity + delta }
            : entry
        )
        .filter((entry) => entry.quantity > 0)
    );
  }, []);

  const removeEntry = useCallback((key: string) => {
    setShortlist((prev) => prev.filter((entry) => entry.key !== key));
  }, []);

  const clearShortlist = useCallback(() => {
    setShortlist([]);
  }, []);

  const shortlistCount = useMemo(
    () => shortlist.reduce((sum, entry) => sum + entry.quantity, 0),
    [shortlist]
  );

  const shortlistSubtotal = useMemo(
    () =>
      shortlist.reduce(
        (sum, entry) => sum + entry.unitPriceInPaise * entry.quantity,
        0
      ),
    [shortlist]
  );

  const copyShortlistToClipboard = useCallback(async () => {
    const header = tableNumber
      ? `Signature Cafe Delhi — Table ${tableNumber} Shortlist`
      : "Signature Cafe Delhi — My List";
    const lines = shortlist.map((entry) => {
      const variantPart = entry.variantLabel ? ` (${entry.variantLabel})` : "";
      const notePart = entry.note ? ` — "${entry.note}"` : "";
      return `${entry.quantity}× ${entry.name}${variantPart} · ${formatINR(
        entry.unitPriceInPaise * entry.quantity
      )}${notePart}`;
    });
    const text = `${header}\n${"-".repeat(32)}\n${lines.join(
      "\n"
    )}\n${"-".repeat(32)}\nEst. Total (excl. taxes): ${formatINR(
      shortlistSubtotal
    )}\n*Prices illustrative pending cafe confirmation`;

    try {
      await navigator.clipboard.writeText(text);
      setCopiedState("copied");
      window.setTimeout(() => setCopiedState("idle"), 2400);
    } catch {
      setCopiedState("error");
      window.setTimeout(() => setCopiedState("idle"), 2400);
    }
  }, [shortlist, shortlistSubtotal, tableNumber]);

  const activeVariant = useMemo(() => {
    if (!selectedItem?.variants?.length) return null;
    return (
      selectedItem.variants.find((v) => v.id === selectedVariantId) ??
      selectedItem.variants[0]
    );
  }, [selectedItem, selectedVariantId]);

  const markImageFailed = useCallback((src: string) => {
    setFailedImages((prev) => ({ ...prev, [src]: true }));
  }, []);

  const showStickyBottomBar = true;

  return (
    <div className="min-h-screen bg-[#F4EBD9] text-[#14202E] pb-24">
      {/* Local scoped CSS for subtle steam particles on hot items only (disabled under reduced motion) */}
      <style>{`
        @keyframes sigSteamRise {
          0% {
            transform: translate3d(0, 6px, 0) scaleX(1);
            opacity: 0;
          }
          28% {
            opacity: 0.42;
          }
          70% {
            transform: translate3d(5px, -22px, 0) scaleX(1.25);
            opacity: 0.22;
          }
          100% {
            transform: translate3d(-3px, -42px, 0) scaleX(1.4);
            opacity: 0;
          }
        }
        .sig-steam-wisp {
          animation: sigSteamRise 3.2s ease-in-out infinite;
        }
        .sig-steam-wisp-2 {
          animation: sigSteamRise 3.8s ease-in-out 0.9s infinite;
        }
        .sig-steam-wisp-3 {
          animation: sigSteamRise 3.5s ease-in-out 1.7s infinite;
        }
        @media (prefers-reduced-motion: reduce) {
          .sig-steam-wisp,
          .sig-steam-wisp-2,
          .sig-steam-wisp-3 {
            animation: none !important;
            display: none !important;
          }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Top Menu Strip (cleared below global fixed Header across phone/tablet/desktop) */}
      <header className="border-b border-[#F3EDE2]/12 bg-[#061222] pt-[68px] md:pt-[76px]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={scopedCategory ? "/menu" : "/"}
              className="inline-flex min-h-[44px] items-center gap-1.5 border border-[#F4EBD9]/20 px-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4EBD9]/85 transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{scopedCategory ? "All Menu" : "Home"}</span>
            </Link>

            <div className="min-w-0">
              <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#C9A24B]">
                <span
                  className="inline-block h-1.5 w-1.5 bg-emerald-400"
                  aria-hidden="true"
                />
                {tableNumber ? (
                  <span className="truncate">
                    Table {tableNumber} · Signature Cafe — open till 10 PM
                  </span>
                ) : (
                  <span className="truncate">
                    Open till 10 PM · Majnu Ka Tilla
                  </span>
                )}
              </div>
              <h1 className="truncate font-serif text-2xl font-normal tracking-wide text-[#F4EBD9] sm:text-3xl">
                {scopedCategory ? scopedCategory.name : "Digital Menu"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/qr"
              className="hidden min-h-[44px] items-center gap-1.5 border border-[#F4EBD9]/15 px-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4EBD9]/75 transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] sm:inline-flex"
            >
              <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
              <span>QR Sheet</span>
            </Link>
            <button
              type="button"
              onClick={openDrawer}
              className="inline-flex min-h-[44px] items-center gap-2 border border-[#C9A24B]/60 bg-[#C9A24B]/10 px-3.5 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4EBD9] transition-colors hover:bg-[#C9A24B] hover:text-[#061222] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
              aria-label={`Open My List (${shortlistCount} items)`}
            >
              <ClipboardList className="h-4 w-4" aria-hidden="true" />
              <span>My List</span>
              <span className="bg-[#C9A24B] px-1.5 py-0.5 text-[10px] font-semibold text-[#061222]">
                {shortlistCount}
              </span>
            </button>
          </div>
        </div>

        {/* Non-intrusive seed data verification banner */}
        <div className="border-t border-[#C9A24B]/25 bg-[#14202E] px-4 py-1.5 sm:px-6 lg:px-8">
          <p className="mx-auto flex max-w-7xl items-center gap-2 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#F4EBD9]/75">
            <AlertCircle
              className="h-3 w-3 shrink-0 text-[#C9A24B]"
              aria-hidden="true"
            />
            <span>
              <strong className="font-medium text-[#C9A24B]">
                VERIFY-BEFORE-LAUNCH
              </strong>{" "}
              — Illustrative seed prices &amp; dietary labels compiled from
              public references; please confirm dishes, pricing, and allergens
              with your server before ordering.
            </span>
          </p>
        </div>
      </header>

      {/* Sticky Search + Filter + Mobile Category Strip (Noren cream paper discipline) */}
      <div className="sticky top-0 z-30 border-b border-[#14202E]/15 bg-[#F4EBD9]/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
            {/* Search input — minimal hairline bottom rule */}
            <div className="relative flex-1 lg:max-w-md">
              <Search
                className="pointer-events-none absolute left-1 top-1/2 h-4 w-4 -translate-y-1/2 text-[#14202E]/50"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search momos, fondue, pizza, tea…"
                aria-label="Search menu dishes by name or description"
                className="min-h-[44px] w-full rounded-none border-0 border-b border-[#14202E]/25 bg-transparent pl-8 pr-10 text-sm text-[#14202E] placeholder:text-[#14202E]/45 focus:border-[#C9A24B] focus:outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search query"
                  className="absolute right-0 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center text-[#14202E]/60 hover:text-[#14202E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Filter chips — calm editorial cream/ink toggles */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: "all", label: "All" },
                  { id: "veg", label: "Veg" },
                  { id: "non-veg", label: "Non-Veg" },
                ] as const
              ).map((opt) => {
                const active = dietary === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setDietary(opt.id)}
                    className={`min-h-[44px] shrink-0 border px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                      active
                        ? "border-[#0B1D33] bg-[#0B1D33] text-[#F4EBD9] font-medium"
                        : "border-[#14202E]/20 bg-transparent text-[#14202E]/80 hover:border-[#14202E]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}

              <button
                type="button"
                aria-pressed={bestsellersOnly}
                onClick={() => setBestsellersOnly((v) => !v)}
                className={`inline-flex min-h-[44px] shrink-0 items-center gap-1.5 border px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                  bestsellersOnly
                    ? "border-[#C9A24B] bg-[#C9A24B] text-[#061222] font-medium"
                    : "border-[#14202E]/20 bg-transparent text-[#14202E]/80 hover:border-[#14202E]"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Bestsellers</span>
              </button>

              <button
                type="button"
                aria-pressed={breakfastOnly}
                onClick={() => setBreakfastOnly((v) => !v)}
                className={`min-h-[44px] shrink-0 border px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                  breakfastOnly
                    ? "border-[#C9A24B] bg-[#C9A24B] text-[#061222] font-medium"
                    : "border-[#14202E]/20 bg-transparent text-[#14202E]/80 hover:border-[#14202E]"
                }`}
              >
                Breakfast
              </button>
            </div>
          </div>

          {/* Mobile / Tablet horizontal swipe category rail with auto-centering active chip */}
          {!scopedCategory && (
            <nav
              ref={mobileRailRef}
              aria-label="Menu categories"
              className="mt-2.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar border-t border-[#14202E]/12 pt-2.5 lg:hidden"
            >
              {categories.map((cat) => {
                const count = categoryCounts[cat.id] ?? 0;
                const isActive = activeCategoryId === cat.id;
                const isDimmed = count === 0;
                return (
                  <button
                    key={cat.id}
                    ref={(el) => {
                      chipRefs.current[cat.id] = el;
                    }}
                    type="button"
                    onClick={() => scrollToCategory(cat.id)}
                    disabled={isDimmed}
                    className={`min-h-[44px] shrink-0 whitespace-nowrap border-b-2 px-3 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                      isActive
                        ? "border-[#C9A24B] text-[#0B1D33] font-medium"
                        : isDimmed
                          ? "border-transparent text-[#14202E]/25 cursor-not-allowed"
                          : "border-transparent text-[#14202E]/65 hover:text-[#14202E]"
                    }`}
                  >
                    {cat.name}
                    <span className="ml-1.5 text-[10px] opacity-60">
                      {count}
                    </span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-10 lg:flex-row lg:gap-14">
          {/* Desktop Sticky Category Index — borderless Noren editorial list */}
          <aside className="hidden lg:block lg:w-60 lg:shrink-0">
            <div className="sticky top-[104px]">
              <div className="border-b border-[#14202E]/15 pb-3 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A24B]">
                {scopedCategory ? "// Browse Categories" : "// 9 Categories"}
              </div>
              <nav aria-label="Menu categories">
                <ul className="divide-y divide-[#14202E]/10">
                  {scopedCategory && (
                    <li>
                      <Link
                        href="/menu"
                        className="flex min-h-[44px] items-center justify-between py-2.5 text-sm text-[#14202E]/80 transition-colors hover:text-[#C9A24B]"
                      >
                        <span>All Categories</span>
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </li>
                  )}
                  {categories.map((cat) => {
                    const count = categoryCounts[cat.id] ?? 0;
                    const isActive = scopedCategory
                      ? cat.id === scopedCategory.id
                      : activeCategoryId === cat.id;

                    if (scopedCategory) {
                      return (
                        <li key={cat.id}>
                          <Link
                            href={`/menu/${cat.slug}`}
                            className={`flex min-h-[44px] items-center justify-between py-2.5 text-sm transition-colors ${
                              isActive
                                ? "text-[#0B1D33] font-medium border-l-2 border-[#C9A24B] pl-3"
                                : "text-[#14202E]/70 hover:text-[#14202E]"
                            }`}
                          >
                            <span className="truncate">{cat.name}</span>
                            <ChevronRight
                              className="h-3.5 w-3.5 shrink-0 opacity-60"
                              aria-hidden="true"
                            />
                          </Link>
                        </li>
                      );
                    }

                    return (
                      <li key={cat.id}>
                        <button
                          type="button"
                          onClick={() => scrollToCategory(cat.id)}
                          disabled={count === 0}
                          className={`flex min-h-[44px] w-full items-center justify-between py-2.5 text-left text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C9A24B] ${
                            isActive
                              ? "border-l-2 border-[#C9A24B] pl-3 text-[#0B1D33] font-medium"
                              : count === 0
                                ? "cursor-not-allowed text-[#14202E]/30"
                                : "text-[#14202E]/70 hover:text-[#14202E]"
                          }`}
                        >
                          <span className="truncate">{cat.name}</span>
                          <span className="font-mono text-[11px] opacity-60">
                            {count}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </aside>

          {/* Menu Items Column */}
          <div className="min-w-0 flex-1">
            {/* Live result count + active filter reset */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-[#14202E]/15 pb-3">
              <p
                aria-live="polite"
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#14202E]/70"
              >
                Showing{" "}
                <span className="text-[#0B1D33] font-medium">{filteredItems.length}</span>{" "}
                {filteredItems.length === 1 ? "dish" : "dishes"}
                {scopedCategory ? ` in ${scopedCategory.name}` : ""}
              </p>

              <div className="flex items-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="min-h-[36px] border border-[#0B1D33]/40 px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-[#0B1D33] transition-colors hover:bg-[#0B1D33] hover:text-[#F4EBD9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
                  >
                    Clear Filters
                  </button>
                )}
                {scopedCategory && (
                  <Link
                    href="/menu"
                    className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/70 underline-offset-4 hover:text-[#C9A24B] hover:underline"
                  >
                    View all 9 categories
                  </Link>
                )}
              </div>
            </div>

            {/* Empty State */}
            {groupedCategories.length === 0 ? (
              <div className="border-y border-[#14202E]/15 px-6 py-16 text-center">
                <p className="font-serif text-3xl font-light text-[#14202E]">
                  No dishes match those filters
                </p>
                <p className="mx-auto mt-2 max-w-md text-sm text-[#14202E]/70">
                  Try clearing your search or switching back to &ldquo;All&rdquo;
                  to browse the full Signature Cafe menu. Note: dishes marked{" "}
                  <span className="font-mono text-xs text-[#14202E]">
                    CONFIRM
                  </span>{" "}
                  are excluded from Veg / Non-Veg filters until confirmed by the
                  cafe.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 min-h-[44px] border border-[#0B1D33] bg-[#0B1D33] px-6 font-mono text-xs font-medium uppercase tracking-[0.18em] text-[#F4EBD9] transition-colors hover:bg-[#C9A24B] hover:border-[#C9A24B] hover:text-[#061222] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              <div className="space-y-16">
                {groupedCategories.map(({ category, items: catItems }) => {
                  const featuredItems = catItems.filter(
                    (i) => i.isFeatured && i.image && !failedImages[i.image.src]
                  );
                  const regularItems = catItems.filter(
                    (i) =>
                      !(i.isFeatured && i.image && !failedImages[i.image.src])
                  );

                  return (
                    <section
                      key={category.id}
                      id={`cat-${category.slug}`}
                      data-category-id={category.id}
                      ref={(el) => {
                        sectionRefs.current[category.id] = el;
                      }}
                      className="scroll-mt-44 lg:scroll-mt-28"
                    >
                      <div className="mb-6 flex flex-wrap items-end justify-between gap-2 border-b border-[#14202E]/20 pb-3">
                        <div>
                          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#C9A24B]">
                            <span>
                              {"// 0"}{category.sortOrder} ·{" "}
                              {catItems.length.toString().padStart(2, "0")} ITEMS
                            </span>
                          </div>
                          <h2 className="mt-1 font-display text-3xl font-light text-[#14202E] sm:text-4xl">
                            {category.name}
                          </h2>
                          {category.description && (
                            <p className="mt-1 text-sm text-[#14202E]/68">
                              {category.description}
                            </p>
                          )}
                        </div>
                        {!scopedCategory && (
                          <Link
                            href={`/menu/${category.slug}`}
                            className="inline-flex min-h-[36px] items-center gap-1 font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/65 hover:text-[#C9A24B]"
                          >
                            <span>Share category</span>
                            <ChevronRight
                              className="h-3 w-3"
                              aria-hidden="true"
                            />
                          </Link>
                        )}
                      </div>

                      {/* Featured Photo Cards (square-cornered, borderless editorial cream) */}
                      {featuredItems.length > 0 && (
                        <div className="mb-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
                          {featuredItems.map((item) => {
                            const availabilityLabel =
                              AVAILABILITY_BADGE[item.availability];
                            const isSoldOut = item.availability !== "available";
                            const priceText = formatItemPrice(
                              item.priceInPaise,
                              item.variants
                            );
                            const img = item.image!;
                            const isJustAdded = addedFeedbackId === item.id;

                            return (
                              <FeaturedTiltCard
                                key={item.id}
                                enabled={tiltAllowed}
                                className="h-full"
                              >
                                <article
                                  className={`group flex h-full flex-col border-b border-[#14202E]/20 bg-transparent transition-colors hover:border-[#C9A24B] ${
                                    isSoldOut ? "opacity-65" : ""
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => openItemModal(item)}
                                    className="flex flex-1 flex-col text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C9A24B]"
                                  >
                                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0B1D33]">
                                      <Image
                                        src={img.src}
                                        alt={img.alt}
                                        fill
                                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px"
                                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                                        onError={() => markImageFailed(img.src)}
                                      />
                                      <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
                                        {item.tags?.slice(0, 2).map((tag) => (
                                          <span
                                            key={tag}
                                            className="bg-[#061222]/85 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A24B]"
                                          >
                                            {TAG_LABELS[tag]}
                                          </span>
                                        ))}
                                      </div>
                                      {availabilityLabel && (
                                        <span className="absolute right-3 top-3 bg-[#061222]/90 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#F4EBD9]">
                                          {availabilityLabel}
                                        </span>
                                      )}
                                    </div>

                                    <div className="flex flex-1 flex-col py-4">
                                      <div className="mb-2 flex items-center justify-between gap-2">
                                        <DietaryBadge type={item.dietaryType} />
                                        <span className="font-mono text-[16px] font-medium tabular-nums leading-snug text-[#14202E]">
                                          {priceText}
                                        </span>
                                      </div>
                                      <h3 className="font-display text-2xl font-light text-[#14202E] group-hover:text-[#C9A24B] transition-colors">
                                        {item.name}
                                      </h3>
                                      {item.description && (
                                        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-[#14202E]/72">
                                          {item.description}
                                        </p>
                                      )}
                                    </div>
                                  </button>

                                  <div className="flex items-center justify-between border-t border-[#14202E]/12 py-2.5">
                                    <button
                                      type="button"
                                      onClick={() => openItemModal(item)}
                                      className="min-h-[36px] font-mono text-[10px] uppercase tracking-[0.16em] text-[#14202E]/65 hover:text-[#C9A24B]"
                                    >
                                      [ Details ]
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isSoldOut}
                                      onClick={() => {
                                        if (item.variants?.length) {
                                          openItemModal(item);
                                        } else {
                                          addToShortlist(item);
                                        }
                                      }}
                                      aria-label={
                                        item.variants?.length
                                          ? `Choose options for ${item.name}`
                                          : `Add ${item.name} to My List`
                                      }
                                      className={`inline-flex min-h-[40px] items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                                        isSoldOut
                                          ? "cursor-not-allowed text-[#14202E]/30"
                                          : isJustAdded
                                            ? "text-emerald-800 font-medium"
                                            : "text-[#0B1D33] hover:text-[#C9A24B]"
                                      }`}
                                    >
                                      {isJustAdded ? (
                                        <>
                                          <Check
                                            className="h-3.5 w-3.5"
                                            aria-hidden="true"
                                          />
                                          <span>Added</span>
                                        </>
                                      ) : (
                                        <>
                                          <span>
                                            {item.variants?.length
                                              ? "[ Options ]"
                                              : "[ + Add ]"}
                                          </span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </article>
                              </FeaturedTiltCard>
                            );
                          })}
                        </div>
                      )}

                      {/* Clean Noren Hairline Editorial Dish Rows */}
                      {regularItems.length > 0 && (
                        <div className="divide-y divide-[#14202E]/12 border-b border-[#14202E]/12">
                          {regularItems.map((item) => {
                            const availabilityLabel =
                              AVAILABILITY_BADGE[item.availability];
                            const isSoldOut = item.availability !== "available";
                            const priceText = formatItemPrice(
                              item.priceInPaise,
                              item.variants
                            );
                            const isJustAdded = addedFeedbackId === item.id;
                            const hasWorkingPhoto =
                              Boolean(item.image) &&
                              !failedImages[item.image!.src];

                            return (
                              <article
                                key={item.id}
                                className={`flex items-stretch justify-between gap-4 py-5 transition-colors hover:bg-[#14202E]/[0.03] ${
                                  isSoldOut ? "opacity-55" : ""
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => openItemModal(item)}
                                  className="flex min-w-0 flex-1 items-start gap-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B]"
                                >
                                  {hasWorkingPhoto && item.image && (
                                    <div className="relative h-20 w-20 shrink-0 overflow-hidden bg-[#0B1D33]">
                                      <Image
                                        src={item.image.src}
                                        alt={item.image.alt}
                                        fill
                                        sizes="80px"
                                        className="object-cover"
                                        onError={() =>
                                          markImageFailed(item.image!.src)
                                        }
                                      />
                                    </div>
                                  )}

                                  <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                                      <DietaryBadge type={item.dietaryType} />
                                      {item.tags?.map((tag) => (
                                        <span
                                          key={tag}
                                          className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#C9A24B]"
                                        >
                                          {TAG_LABELS[tag]}
                                        </span>
                                      ))}
                                      {availabilityLabel && (
                                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-rose-800">
                                          {availabilityLabel}
                                        </span>
                                      )}
                                    </div>

                                    <h3 className="mt-1 font-display text-[22px] font-light leading-snug text-[#14202E] sm:text-[24px]">
                                      {item.name}
                                    </h3>

                                    {item.description && (
                                      <p className="mt-0.5 line-clamp-2 max-w-[56ch] text-[14px] leading-relaxed text-[#14202E]/70">
                                        {item.description}
                                      </p>
                                    )}

                                    {item.variants &&
                                      item.variants.length > 0 && (
                                        <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-[#14202E]/55">
                                          {item.variants
                                            .map((v) => v.label)
                                            .join(" / ")}
                                        </p>
                                      )}
                                  </div>
                                </button>

                                <div className="flex shrink-0 flex-col items-end justify-between gap-2 pl-2">
                                  <span className="whitespace-nowrap font-mono text-[16px] font-medium tabular-nums leading-snug text-[#14202E]">
                                    {priceText}
                                  </span>

                                  <button
                                    type="button"
                                    disabled={isSoldOut}
                                    onClick={() => {
                                      if (item.variants?.length) {
                                        openItemModal(item);
                                      } else {
                                        addToShortlist(item);
                                      }
                                    }}
                                    aria-label={
                                      item.variants?.length
                                        ? `Choose options for ${item.name}`
                                        : `Add ${item.name} to My List`
                                    }
                                    className={`inline-flex min-h-[40px] items-center justify-center font-mono text-[10px] uppercase tracking-[0.16em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                                      isSoldOut
                                        ? "cursor-not-allowed text-[#14202E]/30"
                                        : isJustAdded
                                          ? "text-emerald-800 font-medium"
                                          : "text-[#0B1D33] hover:text-[#C9A24B]"
                                    }`}
                                  >
                                    {isSoldOut ? (
                                      <span>[ Out ]</span>
                                    ) : isJustAdded ? (
                                      <Check
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                      />
                                    ) : (
                                      <span>
                                        {item.variants?.length
                                          ? "[ Options ]"
                                          : "[ + Add ]"}
                                      </span>
                                    )}
                                  </button>
                                </div>
                              </article>
                            );
                          })}
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            )}

            {/* Footer: Allergen, Taxes & Instagram */}
            <footer className="mt-16 border-t border-[#14202E]/20 pt-8">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <h2 className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#C9A24B]">
                    {"// Allergens & Taxes [CONFIRM]"}
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#14202E]/72">
                    All prices are listed in INR and are exclusive of applicable
                    GST / service charges{" "}
                    <span className="font-mono text-[#0B1D33]">[CONFIRM]</span>.
                    Our kitchen handles gluten, dairy, sesame, soy, eggs,
                    peanuts, tree nuts, and shellfish. Please inform your server
                    of any allergies before ordering.
                  </p>
                  <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#14202E]/55">
                    Strictly non-alcoholic menu · Shortlist only (no online
                    checkout)
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-4 sm:items-end sm:text-right">
                  <div>
                    <p className="font-serif text-xl text-[#14202E]">
                      Signature Cafe Delhi
                    </p>
                    <p className="text-xs text-[#14202E]/68">
                      Majnu Ka Tilla, New Delhi · Open daily till 10 PM{" "}
                      <span className="font-mono text-[#0B1D33]">[CONFIRM]</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <a
                      href="https://www.instagram.com/signaturecafedelhi/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 border border-[#14202E]/25 px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#14202E] transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B]"
                    >
                      <Instagram className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Instagram</span>
                    </a>
                    <Link
                      href="/visit"
                      className="inline-flex min-h-[44px] items-center gap-2 border border-[#14202E]/25 px-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#14202E] transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B]"
                    >
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Visit Info</span>
                    </Link>
                  </div>
                </div>
              </div>
            </footer>
          </div>
        </div>
      </main>

      {/* Sticky Table-Mode Bottom Bar */}
      {showStickyBottomBar && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#C9A24B]/35 bg-[#061222]/96 backdrop-blur-md">
          <div className="mx-auto grid max-w-3xl grid-cols-3 divide-x divide-[#F4EBD9]/15">
            <button
              type="button"
              onClick={openDrawer}
              className="flex min-h-[56px] items-center justify-center gap-2 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4EBD9] transition-colors hover:bg-[#14202E] hover:text-[#C9A24B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C9A24B]"
            >
              <ClipboardList
                className="h-4 w-4 text-[#C9A24B]"
                aria-hidden="true"
              />
              <span>
                My List{" "}
                <span className="text-[#C9A24B]">({shortlistCount})</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => openReserve("menu-table-bar")}
              className="flex min-h-[56px] items-center justify-center gap-1.5 whitespace-nowrap px-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4EBD9] transition-colors hover:bg-[#14202E] hover:text-[#C9A24B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C9A24B] sm:text-[11px]"
            >
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#C9A24B]" aria-hidden="true" />
              <span className="sm:hidden">Reserve</span>
              <span className="hidden sm:inline">Call / WhatsApp</span>
            </button>

            <Link
              href="/visit"
              className="flex min-h-[56px] items-center justify-center gap-2 px-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F4EBD9] transition-colors hover:bg-[#14202E] hover:text-[#C9A24B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#C9A24B]"
            >
              <MapPin className="h-4 w-4 text-[#C9A24B]" aria-hidden="true" />
              <span>Visit Info</span>
            </Link>
          </div>
        </div>
      )}

      {/* Dish Detail Modal (Desktop) / Bottom Sheet (Mobile) */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#061222]/80 backdrop-blur-sm sm:items-center sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="dish-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeItemModal();
          }}
        >
          <div
            ref={modalRef}
            className="relative flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden border border-[#C9A24B]/45 bg-[#0B1D33] text-[#F4EBD9]"
          >
            {/* Close button */}
            <button
              type="button"
              onClick={closeItemModal}
              aria-label="Close dish details"
              className="absolute right-3 top-3 z-20 flex h-11 w-11 items-center justify-center border border-[#F4EBD9]/25 bg-[#061222]/90 text-[#F4EBD9] transition-colors hover:border-[#C9A24B] hover:text-[#C9A24B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="overflow-y-auto">
              {/* Photo header with subtle CSS steam on hot items only */}
              {selectedItem.image && !failedImages[selectedItem.image.src] ? (
                <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#F4EBD9]/15 bg-[#14202E]">
                  <Image
                    src={selectedItem.image.src}
                    alt={selectedItem.image.alt}
                    fill
                    sizes="(max-width: 640px) 100vw, 576px"
                    className="object-cover"
                    onError={() => markImageFailed(selectedItem.image!.src)}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#0B1D33] to-transparent" />
                  {isHotMenuItem(selectedItem) && (
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center gap-6"
                      aria-hidden="true"
                    >
                      <span className="sig-steam-wisp h-12 w-2.5 rounded-full bg-[#F4EBD9]/25 blur-[5px]" />
                      <span className="sig-steam-wisp-2 h-14 w-3 rounded-full bg-[#F4EBD9]/20 blur-[6px]" />
                      <span className="sig-steam-wisp-3 h-10 w-2 rounded-full bg-[#F4EBD9]/25 blur-[5px]" />
                    </div>
                  )}
                </div>
              ) : (
                isHotMenuItem(selectedItem) && (
                  <div
                    className="relative flex h-14 items-end justify-center gap-5 border-b border-[#F4EBD9]/10 bg-[#14202E] pb-2"
                    aria-hidden="true"
                  >
                    <span className="sig-steam-wisp h-7 w-2 rounded-full bg-[#F4EBD9]/20 blur-[4px]" />
                    <span className="sig-steam-wisp-2 h-9 w-2.5 rounded-full bg-[#F4EBD9]/18 blur-[4px]" />
                    <span className="sig-steam-wisp-3 h-6 w-2 rounded-full bg-[#F4EBD9]/20 blur-[4px]" />
                  </div>
                )
              )}

              <div className="space-y-5 p-5 sm:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <DietaryBadge type={selectedItem.dietaryType} />
                    {selectedItem.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="border border-[#C9A24B]/40 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#C9A24B]"
                      >
                        {TAG_LABELS[tag]}
                      </span>
                    ))}
                    {selectedItem.availability !== "available" && (
                      <span className="border border-rose-400/40 bg-rose-400/10 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-rose-300">
                        {AVAILABILITY_BADGE[selectedItem.availability] ??
                          "UNAVAILABLE"}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-start justify-between gap-4">
                    <h2
                      id="dish-modal-title"
                      className="font-serif text-2xl font-normal text-[#F4EBD9] sm:text-3xl"
                    >
                      {selectedItem.name}
                    </h2>
                    <span className="shrink-0 font-mono text-xl font-medium text-[#C9A24B]">
                      {formatINR(
                        activeVariant
                          ? activeVariant.priceInPaise
                          : selectedItem.priceInPaise
                      )}
                    </span>
                  </div>

                  {selectedItem.description && (
                    <p className="mt-2 text-sm leading-relaxed text-[#F4EBD9]/80">
                      {selectedItem.description}
                    </p>
                  )}
                </div>

                {/* Variant Picker */}
                {selectedItem.variants && selectedItem.variants.length > 0 && (
                  <fieldset>
                    <legend className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#C9A24B]">
                      Choose Option
                    </legend>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {selectedItem.variants.map((variant) => {
                        const isSelected = activeVariant?.id === variant.id;
                        return (
                          <button
                            key={variant.id}
                            type="button"
                            disabled={!variant.isAvailable}
                            aria-pressed={isSelected}
                            onClick={() => setSelectedVariantId(variant.id)}
                            className={`flex min-h-[44px] items-center justify-between border px-3.5 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                              isSelected
                                ? "border-[#C9A24B] bg-[#C9A24B]/15 text-[#F4EBD9]"
                                : !variant.isAvailable
                                  ? "cursor-not-allowed border-[#F4EBD9]/12 text-[#F4EBD9]/35"
                                  : "border-[#F4EBD9]/20 bg-[#14202E] text-[#F4EBD9]/80 hover:border-[#C9A24B]/60"
                            }`}
                          >
                            <span>{variant.label}</span>
                            <span className="font-mono text-xs text-[#C9A24B]">
                              {formatINR(variant.priceInPaise)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                )}

                {/* Spice & Allergens */}
                <div className="grid grid-cols-1 gap-3 border border-[#F4EBD9]/15 bg-[#14202E] p-4 sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A24B]">
                      Spice Level
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-xs text-[#F4EBD9]/85">
                      {typeof selectedItem.spiceLevel === "number" ? (
                        <>
                          <span className="flex items-center gap-0.5">
                            {[1, 2, 3].map((lvl) => (
                              <Flame
                                key={lvl}
                                className={`h-3.5 w-3.5 ${
                                  lvl <= (selectedItem.spiceLevel ?? 0)
                                    ? "text-amber-400"
                                    : "text-[#F4EBD9]/20"
                                }`}
                                aria-hidden="true"
                              />
                            ))}
                          </span>
                          <span>{SPICE_LABELS[selectedItem.spiceLevel]}</span>
                        </>
                      ) : (
                        <span className="text-[#F4EBD9]/65">
                          Ask server to confirm
                        </span>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#C9A24B]">
                      Allergens [CONFIRM]
                    </p>
                    <p className="mt-1.5 text-xs capitalize text-[#F4EBD9]/85">
                      {selectedItem.allergens &&
                      selectedItem.allergens.length > 0
                        ? selectedItem.allergens.join(", ")
                        : "Ask staff to confirm allergens"}
                    </p>
                  </div>
                </div>

                {/* Guest Note */}
                <div>
                  <label
                    htmlFor="dish-note-input"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.16em] text-[#F4EBD9]/75"
                  >
                    Optional table note (for your server)
                  </label>
                  <input
                    id="dish-note-input"
                    type="text"
                    maxLength={80}
                    value={itemNote}
                    onChange={(e) => setItemNote(e.target.value)}
                    placeholder="e.g. less spicy, extra chutney, no onions"
                    className="min-h-[44px] w-full border border-[#F4EBD9]/20 bg-[#061222] px-3 text-sm text-[#F4EBD9] placeholder:text-[#F4EBD9]/40 focus:border-[#C9A24B] focus:outline-none"
                  />
                </div>

                {/* Verification micro-note */}
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#F4EBD9]/55">
                  Status: {selectedItem.verificationStatus} · Price &amp;
                  ingredients awaiting cafe confirmation.
                </p>
              </div>
            </div>

            {/* Modal Footer CTA */}
            <div className="border-t border-[#F4EBD9]/15 bg-[#061222] p-4">
              <button
                type="button"
                disabled={selectedItem.availability !== "available"}
                onClick={() => {
                  addToShortlist(selectedItem, activeVariant, itemNote);
                  closeItemModal();
                }}
                className={`flex min-h-[48px] w-full items-center justify-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.18em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A24B] ${
                  selectedItem.availability !== "available"
                    ? "cursor-not-allowed border border-[#F4EBD9]/20 bg-[#14202E] text-[#F4EBD9]/40"
                    : "bg-[#C9A24B] text-[#061222] hover:bg-[#d8b460]"
                }`}
              >
                {selectedItem.availability !== "available" ? (
                  <span>Currently Unavailable</span>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Add to My List ·{" "}
                      {formatINR(
                        activeVariant
                          ? activeVariant.priceInPaise
                          : selectedItem.priceInPaise
                      )}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* "My List" Client-Side Shortlist Drawer */}
      {shortlistOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#061222]/80 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="shortlist-drawer-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeDrawer();
          }}
        >
          <div
            ref={drawerRef}
            className="flex h-full w-full max-w-md flex-col border-l border-[#C9A24B]/40 bg-[#0B1D33] text-[#F4EBD9]"
          >
            <div className="flex items-center justify-between border-b border-[#F4EBD9]/15 px-5 py-4">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C9A24B]">
                  {tableNumber ? `Table ${tableNumber} Shortlist` : "Table List"}
                </p>
                <h2
                  id="shortlist-drawer-title"
                  className="font-serif text-2xl font-normal text-[#F4EBD9]"
                >
                  My List ({shortlistCount})
                </h2>
              </div>

              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close My List drawer"
                className="flex h-11 w-11 items-center justify-center border border-[#F4EBD9]/20 text-[#F4EBD9] hover:border-[#C9A24B] hover:text-[#C9A24B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C9A24B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="border-b border-[#C9A24B]/20 bg-[#14202E] px-5 py-2.5">
              <p className="font-mono text-[10px] leading-relaxed tracking-[0.06em] text-[#F4EBD9]/75">
                Shortlist only — no online checkout or payment. Build one order
                together and read or show it to your server.
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4">
              {shortlist.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                  <ClipboardList
                    className="h-8 w-8 text-[#C9A24B]/60"
                    aria-hidden="true"
                  />
                  <p className="mt-3 font-serif text-xl text-[#F4EBD9]">
                    Your list is empty
                  </p>
                  <p className="mt-1 max-w-xs text-sm text-[#F4EBD9]/65">
                    Tap <span className="text-[#C9A24B]">+ Add</span> on any
                    dish to build a shared shortlist for your table.
                  </p>
                </div>
              ) : (
                <ul className="divide-y divide-[#F4EBD9]/12">
                  {shortlist.map((entry) => (
                    <li key={entry.key} className="py-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <DietaryBadge type={entry.dietaryType} />
                          <p className="mt-1 text-sm font-medium text-[#F4EBD9]">
                            {entry.name}
                          </p>
                          {entry.variantLabel && (
                            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#C9A24B]">
                              {entry.variantLabel}
                            </p>
                          )}
                          {entry.note && (
                            <p className="mt-0.5 text-xs italic text-[#F4EBD9]/65">
                              &ldquo;{entry.note}&rdquo;
                            </p>
                          )}
                        </div>
                        <span className="shrink-0 font-mono text-sm text-[#F4EBD9]">
                          {formatINR(entry.unitPriceInPaise * entry.quantity)}
                        </span>
                      </div>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#F4EBD9]/20 bg-[#061222]">
                          <button
                            type="button"
                            onClick={() => updateEntryQty(entry.key, -1)}
                            aria-label={`Decrease quantity of ${entry.name}`}
                            className="flex h-10 w-10 items-center justify-center text-[#F4EBD9] hover:text-[#C9A24B]"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                          <span className="min-w-[2.25rem] text-center font-mono text-sm">
                            {entry.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateEntryQty(entry.key, 1)}
                            aria-label={`Increase quantity of ${entry.name}`}
                            className="flex h-10 w-10 items-center justify-center text-[#F4EBD9] hover:text-[#C9A24B]"
                          >
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeEntry(entry.key)}
                          aria-label={`Remove ${entry.name} from My List`}
                          className="inline-flex min-h-[40px] items-center gap-1 px-2 font-mono text-[10px] uppercase tracking-[0.12em] text-[#F4EBD9]/55 hover:text-rose-300"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {shortlist.length > 0 && (
              <div className="space-y-3 border-t border-[#F4EBD9]/15 bg-[#061222] p-5">
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#F4EBD9]/75">
                    Estimated Subtotal (excl. taxes)
                  </span>
                  <span className="font-mono text-xl font-medium text-[#C9A24B]">
                    {formatINR(shortlistSubtotal)}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={copyShortlistToClipboard}
                    className="flex min-h-[44px] items-center justify-center gap-1.5 border border-[#C9A24B] bg-[#C9A24B] px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#061222] transition-colors hover:bg-[#d8b460]"
                  >
                    {copiedState === "copied" ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copy List</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={clearShortlist}
                    className="flex min-h-[44px] items-center justify-center border border-[#F4EBD9]/25 px-3 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F4EBD9]/80 hover:border-rose-400 hover:text-rose-300"
                  >
                    Clear All
                  </button>
                </div>

                {copiedState === "error" && (
                  <p className="text-center font-mono text-[10px] text-rose-300">
                    Clipboard unavailable — simply read this screen to your
                    server.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
