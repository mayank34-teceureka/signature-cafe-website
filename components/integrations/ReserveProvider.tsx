"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { trackEvent } from "@/lib/analytics";
import { ReserveSheet } from "@/components/integrations/ReserveSheet";
import { BracketLink } from "@/components/ui/BracketLink";
import { GoldButton } from "@/components/ui/GoldButton";

export interface ReserveContextValue {
  isOpen: boolean;
  triggerSource: string;
  openReserve: (source?: string) => void;
  closeReserve: () => void;
}

const ReserveContext = createContext<ReserveContextValue | null>(null);

export function ReserveProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [triggerSource, setTriggerSource] = useState("direct");
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const openReserve = useCallback((source = "direct") => {
    if (typeof document !== "undefined") {
      lastFocusedRef.current = document.activeElement as HTMLElement | null;
    }
    setTriggerSource(source);
    setIsOpen(true);
    trackEvent("reservation_start", { source });
  }, []);

  const closeReserve = useCallback(() => {
    setIsOpen(false);
    const el = lastFocusedRef.current;
    if (el && typeof el.focus === "function") {
      requestAnimationFrame(() => el.focus());
    }
  }, []);

  const value = useMemo<ReserveContextValue>(
    () => ({ isOpen, triggerSource, openReserve, closeReserve }),
    [isOpen, triggerSource, openReserve, closeReserve],
  );

  return (
    <ReserveContext.Provider value={value}>
      {children}
      <ReserveSheet
        isOpen={isOpen}
        triggerSource={triggerSource}
        onClose={closeReserve}
      />
    </ReserveContext.Provider>
  );
}

export function useReserve(): ReserveContextValue {
  const ctx = useContext(ReserveContext);
  if (!ctx) {
    throw new Error("useReserve must be used within a ReserveProvider");
  }
  return ctx;
}

export function ReserveBracketLink({
  children,
  source = "cta",
  className = "",
}: {
  children: ReactNode;
  source?: string;
  className?: string;
}) {
  const { openReserve } = useReserve();
  return (
    <BracketLink type="button" onClick={() => openReserve(source)} className={className}>
      {children}
    </BracketLink>
  );
}

export function ReserveGoldButton({
  children,
  source = "cta",
  className = "",
}: {
  children: ReactNode;
  source?: string;
  className?: string;
}) {
  const { openReserve } = useReserve();
  return (
    <GoldButton type="button" onClick={() => openReserve(source)} className={className}>
      {children}
    </GoldButton>
  );
}
