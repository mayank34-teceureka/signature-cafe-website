export type PerformanceTier = "A" | "B" | "C" | "D";

export interface TierConfig {
  tier: PerformanceTier;
  useWebGL: boolean;
  dpr: [number, number];
  waterSegments: [number, number];
  fairyBulbCount: number;
  vehicleCount: number;
  steamCount: number;
  antialias: boolean;
  parallaxEnabled: boolean;
  reason: string;
}

export const TIER_CONFIGS: Record<PerformanceTier, TierConfig> = {
  A: {
    tier: "A",
    useWebGL: true,
    dpr: [1, 1.75],
    waterSegments: [48, 28],
    fairyBulbCount: 28,
    vehicleCount: 26,
    steamCount: 34,
    antialias: true,
    parallaxEnabled: true,
    reason: "High-capability desktop GPU",
  },
  B: {
    tier: "B",
    useWebGL: true,
    dpr: [1, 1.25],
    waterSegments: [28, 16],
    fairyBulbCount: 18,
    vehicleCount: 14,
    steamCount: 18,
    antialias: false,
    parallaxEnabled: false,
    reason: "Mid-range or mobile device",
  },
  C: {
    tier: "C",
    useWebGL: false,
    dpr: [1, 1],
    waterSegments: [1, 1],
    fairyBulbCount: 0,
    vehicleCount: 0,
    steamCount: 0,
    antialias: false,
    parallaxEnabled: false,
    reason: "Low-power device or Save-Data enabled",
  },
  D: {
    tier: "D",
    useWebGL: false,
    dpr: [1, 1],
    waterSegments: [1, 1],
    fairyBulbCount: 0,
    vehicleCount: 0,
    steamCount: 0,
    antialias: false,
    parallaxEnabled: false,
    reason: "WebGL unavailable",
  },
};

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

interface ExtendedNavigator extends Navigator {
  connection?: NetworkInformation;
  deviceMemory?: number;
}

function probeWebGL(): { supported: boolean; isSoftware: boolean } {
  if (typeof document === "undefined") return { supported: false, isSoftware: false };
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftware: false };

    let renderer = "";
    const dbg = gl.getExtension("WEBGL_debug_renderer_info");
    if (dbg) {
      renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || "");
    }
    const isSoftware = /swiftshader|llvmpipe|software|mesa offscreen/i.test(renderer);

    const loseExt = gl.getExtension("WEBGL_lose_context");
    if (loseExt) loseExt.loseContext();

    return { supported: true, isSoftware };
  } catch {
    return { supported: false, isSoftware: false };
  }
}

export function detectPerformanceTier(): TierConfig {
  if (typeof window === "undefined") return TIER_CONFIGS.D;

  const { supported, isSoftware } = probeWebGL();
  if (!supported) return TIER_CONFIGS.D;

  const nav = navigator as ExtendedNavigator;
  const saveData = Boolean(nav.connection?.saveData);
  const slowNet =
    nav.connection?.effectiveType === "slow-2g" ||
    nav.connection?.effectiveType === "2g";
  const memory = nav.deviceMemory;
  const cores = nav.hardwareConcurrency;
  const isMobile =
    /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent) ||
    window.innerWidth < 768;

  if (saveData || slowNet || isSoftware) {
    return TIER_CONFIGS.C;
  }

  if ((memory !== undefined && memory <= 2) || (cores !== undefined && cores <= 2)) {
    return TIER_CONFIGS.C;
  }

  if (
    isMobile ||
    (memory !== undefined && memory <= 4) ||
    (cores !== undefined && cores <= 4)
  ) {
    return TIER_CONFIGS.B;
  }

  return TIER_CONFIGS.A;
}

export interface FpsMonitor {
  tick: (nowMs: number) => void;
  reset: () => void;
}

/**
 * Runtime FPS watchdog: downgrades from A/B -> C if average FPS stays < 28
 * continuously for > 2000ms while visible and active.
 */
export function createFpsMonitor(
  onDowngrade: () => void,
  opts?: { minFps?: number; sustainedMs?: number }
): FpsMonitor {
  const minFps = opts?.minFps ?? 28;
  const sustainedMs = opts?.sustainedMs ?? 2000;

  let lastTime = 0;
  let lowFpsAccumMs = 0;
  let smoothFps = 60;
  let triggered = false;

  return {
    tick(nowMs: number) {
      if (triggered) return;
      if (typeof document !== "undefined" && document.hidden) {
        lastTime = nowMs;
        lowFpsAccumMs = 0;
        return;
      }

      if (lastTime === 0) {
        lastTime = nowMs;
        return;
      }

      const delta = nowMs - lastTime;
      lastTime = nowMs;

      // Ignore tab switches or huge garbage-collection pauses
      if (delta <= 0 || delta > 250) {
        lowFpsAccumMs = 0;
        return;
      }

      const instFps = 1000 / delta;
      smoothFps = smoothFps * 0.85 + instFps * 0.15;

      if (smoothFps < minFps) {
        lowFpsAccumMs += delta;
        if (lowFpsAccumMs >= sustainedMs) {
          triggered = true;
          onDowngrade();
        }
      } else {
        lowFpsAccumMs = Math.max(0, lowFpsAccumMs - delta * 0.5);
      }
    },
    reset() {
      lastTime = 0;
      lowFpsAccumMs = 0;
      smoothFps = 60;
      triggered = false;
    },
  };
}
