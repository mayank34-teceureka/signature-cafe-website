"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const STORAGE_KEY = "signature-cafe-motion-pref";
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

export interface MotionContextValue {
  motionEnabled: boolean;
  reducedBySystem: boolean;
  toggleMotion: () => void;
  setLenisEnabled: (enabled: boolean) => void;
}

const DEFAULT_CONTEXT: MotionContextValue = {
  motionEnabled: true,
  reducedBySystem: false,
  toggleMotion: () => {},
  setLenisEnabled: () => {},
};

const MotionContext = createContext<MotionContextValue>(DEFAULT_CONTEXT);

export function useMotion(): MotionContextValue {
  return useContext(MotionContext);
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [reducedBySystem, setReducedBySystem] = useState(false);
  const [userOverride, setUserOverride] = useState<"on" | "reduced" | null>(null);
  const [lenisEnabled, setLenisEnabledState] = useState(true);
  const lenisRef = useRef<Lenis | null>(null);

  // Sync OS prefers-reduced-motion + stored user preference
  useEffect(() => {
    if (typeof window === "undefined") return;

    const mq = window.matchMedia(REDUCED_QUERY);
    const applySystem = () => setReducedBySystem(mq.matches);
    applySystem();

    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "on" || saved === "reduced") {
        setUserOverride(saved);
      }
    } catch {
      // Ignore storage access errors in private browsing modes
    }

    if (mq.addEventListener) {
      mq.addEventListener("change", applySystem);
      return () => mq.removeEventListener("change", applySystem);
    }
    mq.addListener(applySystem);
    return () => mq.removeListener(applySystem);
  }, []);

  const motionEnabled = useMemo(() => {
    if (userOverride === "reduced") return false;
    if (userOverride === "on") return true;
    return !reducedBySystem;
  }, [reducedBySystem, userOverride]);

  // Mirror state to <html data-motion="..."> for global CSS gating
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.dataset.motion = motionEnabled ? "on" : "reduced";
    document.documentElement.classList.toggle("reduced-motion", !motionEnabled);
  }, [motionEnabled]);

  const toggleMotion = useCallback(() => {
    setUserOverride((prev) => {
      const current = prev === "reduced" ? false : prev === "on" ? true : !reducedBySystem;
      const next: "on" | "reduced" = current ? "reduced" : "on";
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, [reducedBySystem]);

  const setLenisEnabled = useCallback((enabled: boolean) => {
    setLenisEnabledState(enabled);
  }, []);

  // Run Lenis smooth scroll ONLY on capable desktops, NEVER on /menu, synced to ScrollTrigger
  useEffect(() => {
    if (typeof window === "undefined") return;

    const isMenuRoute = pathname?.startsWith("/menu") ?? false;
    const isDesktopFinePointer =
      window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 1024;
    const shouldRunLenis =
      motionEnabled && lenisEnabled && !isMenuRoute && isDesktopFinePointer;

    if (!shouldRunLenis) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      return;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.0,
      autoRaf: false,
    });
    lenisRef.current = lenis;

    lenis.on("scroll", ScrollTrigger.update);

    const raf = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Ensure ScrollTrigger recalculates smoothly after route mount
    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 120);

    return () => {
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(raf);
      lenis.off("scroll", ScrollTrigger.update);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [motionEnabled, lenisEnabled, pathname]);

  // Expose light ScrollTrigger refresh on route changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 100);
    return () => window.clearTimeout(id);
  }, [pathname]);

  const value = useMemo<MotionContextValue>(
    () => ({
      motionEnabled,
      reducedBySystem,
      toggleMotion,
      setLenisEnabled,
    }),
    [motionEnabled, reducedBySystem, toggleMotion, setLenisEnabled]
  );

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>;
}
