"use client";

import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { createSkyGradientMaterial } from "@/components/three/shaders/skyGradient";
import { createYamunaWaterMaterial } from "@/components/three/shaders/yamunaWater";
import { createFpsMonitor, type TierConfig } from "@/components/three/performanceTier";

const MODEL_PATH = "/models/signature-bridge.glb";

export interface BridgeHeroSceneProps {
  /** Shared ref updated by GSAP ScrollTrigger (0 = Arrival, 0.5 = Golden, 1 = Night) */
  progressRef: React.MutableRefObject<number>;
  /** Hardware tier config from performanceTier.ts */
  tier: TierConfig;
  /** Respects OS reduced-motion + footer toggle */
  motionEnabled: boolean;
  /** False when scrolled off-screen or document.hidden */
  isActive: boolean;
  /** Called once the first WebGL frame finishes rendering */
  onReady?: () => void;
  /** Called if runtime FPS stays <28 for >2s or WebGL context is lost */
  onFallback?: (reason: string) => void;
}

class ModelErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { fallback: React.ReactNode; children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch() {
    // Gracefully swap to procedural fallback mesh — never crash the hero
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Sky dome rendered with the adapted ShaderGradient 3-stop GLSL shader.
 */
function SkyDome({
  progressRef,
  motionEnabled,
}: {
  progressRef: React.MutableRefObject<number>;
  motionEnabled: boolean;
}) {
  const material = useMemo(() => createSkyGradientMaterial(0.08), []);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    material.uniforms.uProgress.value = THREE.MathUtils.lerp(
      material.uniforms.uProgress.value,
      progressRef.current,
      0.16
    );
    material.uniforms.uTime.value += motionEnabled ? dt : 0;
    material.uniforms.uMotion.value = motionEnabled ? 1 : 0;
  });

  return (
    <mesh name="SkyDome" material={material} scale={[1, 1, 1]} frustumCulled={false}>
      <sphereGeometry args={[260, 32, 20]} />
    </mesh>
  );
}

/**
 * Animated Yamuna River plane positioned slightly above the static GLB river
 * mesh to prevent z-fighting while rendering gold & blue reflection streaks.
 */
function YamunaWaterPlane({
  progressRef,
  motionEnabled,
  segments,
}: {
  progressRef: React.MutableRefObject<number>;
  motionEnabled: boolean;
  segments: [number, number];
}) {
  const material = useMemo(() => createYamunaWaterMaterial(0.08), []);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    material.uniforms.uProgress.value = THREE.MathUtils.lerp(
      material.uniforms.uProgress.value,
      progressRef.current,
      0.16
    );
    material.uniforms.uTime.value += motionEnabled ? dt : 0;
    material.uniforms.uMotion.value = motionEnabled ? 1 : 0;
  });

  return (
    <mesh
      name="YamunaWaterShader"
      position={[0, 0.14, 46]}
      rotation={[-Math.PI / 2, 0, 0]}
      material={material}
    >
      <planeGeometry args={[260, 128, segments[0], segments[1]]} />
    </mesh>
  );
}

/**
 * Blender-authored Signature Bridge GLB model.
 * Mirrored on X (`scale={[-1, 1, 1]}`) so the inclined bow pylon leans boldly
 * right-of-centre and the foreground marble cafe table anchors the lower-left,
 * matching `/images/hero-poster.png` and Master Plan Part 4.1.
 */
function BlenderBridgeModel({
  progressRef,
}: {
  progressRef: React.MutableRefObject<number>;
}) {
  const gltf = useGLTF(MODEL_PATH);
  const goldEdgeMats = useRef<THREE.MeshStandardMaterial[]>([]);
  const goldGlowMats = useRef<THREE.MeshStandardMaterial[]>([]);

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    const edges: THREE.MeshStandardMaterial[] = [];
    const glows: THREE.MeshStandardMaterial[] = [];

    clone.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return;
      child.castShadow = false;
      child.receiveShadow = false;

      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material];

      materials.forEach((mat) => {
        if (!(mat instanceof THREE.MeshStandardMaterial)) return;
        const name = mat.name || "";
        if (name.includes("SignatureGoldEdge")) {
          mat.emissive = new THREE.Color("#C9A24B");
          mat.emissiveIntensity = 0.25;
          edges.push(mat);
        } else if (name.includes("SignatureGoldGlow")) {
          mat.emissive = new THREE.Color("#F5C469");
          mat.emissiveIntensity = 0.9;
          glows.push(mat);
        }
      });
    });

    goldEdgeMats.current = edges;
    goldGlowMats.current = glows;
    return clone;
  }, [gltf.scene]);

  useFrame(() => {
    const p = progressRef.current;
    const edgeGain = 0.22 + smoothstep(0.22, 0.92, p) * 1.45;
    const glowGain = 0.55 + smoothstep(0.18, 0.85, p) * 2.85;

    for (let i = 0; i < goldEdgeMats.current.length; i++) {
      goldEdgeMats.current[i].emissiveIntensity = edgeGain;
    }
    for (let i = 0; i < goldGlowMats.current.length; i++) {
      goldGlowMats.current[i].emissiveIntensity = glowGain;
    }
  });

  return (
    <group name="SignatureBridgeGLB" scale={[-1, 1, 1]}>
      <primitive object={clonedScene} />
    </group>
  );
}

/**
 * Lightweight procedural fallback if `/models/signature-bridge.glb` fails or is missing.
 * Preserves the exact inclined Signature Bridge pylon silhouette right-of-centre.
 */
function ProceduralBridgeFallback({
  progressRef,
}: {
  progressRef: React.MutableRefObject<number>;
}) {
  const glowMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const cables = useMemo(() => {
    const items: Array<{ start: THREE.Vector3; end: THREE.Vector3 }> = [];
    for (let i = 0; i < 12; i++) {
      const f = i / 11;
      const t = 0.45 + 0.52 * f;
      const px = -(9.0 + 21.5 * Math.sin(t * 1.15) - 4.2 * Math.pow(t, 3));
      const py = -0.5 + 37.5 * t - 2.0 * Math.pow(t, 2);
      const dx = 36.0 - 42.0 * f;
      items.push({
        start: new THREE.Vector3(px, py, 48.0),
        end: new THREE.Vector3(dx, 6.6, 48.0),
      });
    }
    return items;
  }, []);

  useFrame(() => {
    if (glowMatRef.current) {
      glowMatRef.current.emissiveIntensity =
        0.4 + smoothstep(0.2, 0.9, progressRef.current) * 1.6;
    }
  });

  return (
    <group name="ProceduralBridgeFallback">
      {/* Main road deck */}
      <mesh position={[0, 6.2, 48]}>
        <boxGeometry args={[136, 0.95, 5.2]} />
        <meshStandardMaterial color="#1B2838" metalness={0.5} roughness={0.45} />
      </mesh>
      {/* Illuminated gold deck trim */}
      <mesh position={[0, 5.75, 45.2]}>
        <boxGeometry args={[136, 0.18, 0.2]} />
        <meshStandardMaterial
          ref={glowMatRef}
          color="#C9A24B"
          emissive="#C9A24B"
          emissiveIntensity={0.8}
          roughness={0.25}
          metalness={0.8}
        />
      </mesh>
      {/* Inclined right-of-centre pylon */}
      <mesh position={[-17.2, 18.2, 48]} rotation={[0, 0, -0.34]}>
        <cylinderGeometry args={[0.9, 1.55, 39, 10]} />
        <meshStandardMaterial color="#E6DFD1" metalness={0.25} roughness={0.4} />
      </mesh>
      {/* Stay cables */}
      {cables.map((c, idx) => {
        const diff = c.end.clone().sub(c.start);
        const mid = c.start.clone().add(c.end).multiplyScalar(0.5);
        const len = diff.length();
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          diff.normalize()
        );
        return (
          <mesh key={idx} position={mid} quaternion={quat}>
            <cylinderGeometry args={[0.05, 0.05, len, 4]} />
            <meshBasicMaterial color="#D8CFB8" transparent opacity={0.62} />
          </mesh>
        );
      })}
      {/* Foreground terrace parapet */}
      <mesh position={[0, 9.6, 2.6]}>
        <boxGeometry args={[18, 0.14, 0.22]} />
        <meshStandardMaterial color="#3A281A" roughness={0.7} />
      </mesh>
    </group>
  );
}

/**
 * Instanced warm fairy-light bulbs strung across the rooftop pergola poles
 * with gentle ambient brightness drift as Golden Hour & Night arrive.
 */
function FairyLights({
  progressRef,
  motionEnabled,
  count,
}: {
  progressRef: React.MutableRefObject<number>;
  motionEnabled: boolean;
  count: number;
}) {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const matRef = useRef<THREE.MeshBasicMaterial | null>(null);

  const bulbData = useMemo(() => {
    const poles = [6.2, 1.8, -3.4, -7.0]; // Mirrored pole X coords
    const totalPerSpan = Math.max(3, Math.floor(count / (poles.length - 1)));
    const pts: Array<{ pos: THREE.Vector3; phase: number; baseScale: number }> = [];

    for (let s = 0; s < poles.length - 1; s++) {
      const x1 = poles[s];
      const x2 = poles[s + 1];
      for (let i = 1; i <= totalPerSpan; i++) {
        const t = i / (totalPerSpan + 1);
        const x = x1 + (x2 - x1) * t;
        const sag = 0.48 * 4.0 * t * (1.0 - t);
        const y = 12.42 - sag;
        pts.push({
          pos: new THREE.Vector3(x, y, 2.55),
          phase: s * 2.1 + i * 0.9,
          baseScale: 0.9 + ((i + s) % 3) * 0.12,
        });
      }
    }
    return pts;
  }, [count]);

  const baseColor = useMemo(() => new THREE.Color("#FFE2A8"), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = motionEnabled ? state.clock.elapsedTime : 0;
    const wake = 0.35 + smoothstep(0.18, 0.72, progressRef.current) * 0.95;

    for (let i = 0; i < bulbData.length; i++) {
      const b = bulbData[i];
      const drift = motionEnabled ? 0.88 + 0.12 * Math.sin(t * 1.45 + b.phase) : 1.0;
      const s = b.baseScale * (0.85 + wake * 0.28);
      dummy.position.copy(b.pos);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);

      tempColor.copy(baseColor).multiplyScalar(Math.min(1.4, wake * drift));
      mesh.setColorAt(i, tempColor);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    if (matRef.current) {
      matRef.current.opacity = 0.45 + smoothstep(0.15, 0.65, progressRef.current) * 0.55;
    }
  });

  if (count <= 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, bulbData.length]}
      name="FairyLightBulbs"
      frustumCulled={false}
    >
      <sphereGeometry args={[0.068, 8, 6]} />
      <meshBasicMaterial
        ref={matRef}
        color="#FFE2A8"
        transparent
        opacity={0.85}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

/**
 * Tiny warm vehicle headlight & amber tail-light points gliding softly across
 * the Signature Bridge deck. Intensify after sunset.
 */
function BridgeTraffic({
  progressRef,
  motionEnabled,
  count,
}: {
  progressRef: React.MutableRefObject<number>;
  motionEnabled: boolean;
  count: number;
}) {
  const pointsRef = useRef<THREE.Points | null>(null);
  const matRef = useRef<THREE.PointsMaterial | null>(null);

  const { geometry, speeds, dirs } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    const dr = new Float32Array(count);

    const headCol = new THREE.Color("#FFF2CC");
    const tailCol = new THREE.Color("#D96B43");

    for (let i = 0; i < count; i++) {
      const forward = i % 2 === 0;
      dr[i] = forward ? 1 : -1;
      spd[i] = 2.6 + ((i * 37) % 100) / 36;

      positions[i * 3] = -60 + ((i * 53) % 120);
      positions[i * 3 + 1] = 6.95 + (i % 3) * 0.04;
      positions[i * 3 + 2] = forward ? 46.6 : 49.1;

      const c = forward ? headCol : tailCol;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry: geo, speeds: spd, dirs: dr };
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const dt = motionEnabled ? Math.min(delta, 0.05) : 0;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      let x = arr[i * 3] + dirs[i] * speeds[i] * dt;
      if (x > 64) x = -64;
      if (x < -64) x = 64;
      arr[i * 3] = x;
    }
    attr.needsUpdate = true;

    if (matRef.current) {
      matRef.current.opacity = 0.16 + smoothstep(0.24, 0.85, progressRef.current) * 0.78;
    }
  });

  if (count <= 0) return null;

  return (
    <points ref={pointsRef} geometry={geometry} name="BridgeTraffic">
      <pointsMaterial
        ref={matRef}
        size={0.58}
        sizeAttenuation
        vertexColors
        transparent
        opacity={0.4}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/**
 * Rising warm coffee-cup steam particles above the hero foreground marble table.
 * Mirrored cup top sits around (1.28, 9.94, 1.42).
 */
function CoffeeSteam({
  motionEnabled,
  count,
}: {
  motionEnabled: boolean;
  count: number;
}) {
  const matRef = useRef<THREE.PointsMaterial | null>(null);

  const { geometry, phases, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const ph = new Float32Array(count);
    const sp = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const life = i / Math.max(1, count);
      ph[i] = i * 1.37;
      sp[i] = 0.14 + (i % 5) * 0.025;
      positions[i * 3] = 1.28;
      positions[i * 3 + 1] = 9.95 + life * 0.55;
      positions[i * 3 + 2] = 1.42;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { geometry: geo, phases: ph, speeds: sp };
  }, [count]);

  useEffect(() => {
    return () => geometry.dispose();
  }, [geometry]);

  useFrame((state, delta) => {
    if (!motionEnabled) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const attr = geometry.getAttribute("position") as THREE.BufferAttribute;
    const arr = attr.array as Float32Array;

    for (let i = 0; i < count; i++) {
      let y = arr[i * 3 + 1] + speeds[i] * dt;
      if (y > 10.65) {
        y = 9.94;
      }
      const h = (y - 9.94) / 0.71;
      arr[i * 3] = 1.28 + Math.sin(t * 1.3 + phases[i] + h * 3.0) * (0.025 + h * 0.055);
      arr[i * 3 + 1] = y;
      arr[i * 3 + 2] = 1.42 + Math.cos(t * 1.0 + phases[i] + h * 2.2) * (0.015 + h * 0.03);
    }
    attr.needsUpdate = true;

    if (matRef.current) {
      matRef.current.opacity = 0.22;
    }
  });

  if (!motionEnabled || count <= 0) return null;

  return (
    <points geometry={geometry} name="CoffeeSteam">
      <pointsMaterial
        ref={matRef}
        color="#F4EBDA"
        size={0.11}
        sizeAttenuation
        transparent
        opacity={0.22}
        depthWrite={false}
      />
    </points>
  );
}

/**
 * Dynamic lighting rig smoothly blending Arrival daylight -> Golden Hour -> Night blue.
 */
function SceneLighting({
  progressRef,
}: {
  progressRef: React.MutableRefObject<number>;
}) {
  const hemiRef = useRef<THREE.HemisphereLight | null>(null);
  const sunRef = useRef<THREE.DirectionalLight | null>(null);
  const tableRef = useRef<THREE.PointLight | null>(null);
  const bridgeRimRef = useRef<THREE.PointLight | null>(null);

  const daySky = useMemo(() => new THREE.Color("#BFD2E8"), []);
  const goldSky = useMemo(() => new THREE.Color("#9E776B"), []);
  const nightSky = useMemo(() => new THREE.Color("#1E3659"), []);

  const dayGround = useMemo(() => new THREE.Color("#52483C"), []);
  const nightGround = useMemo(() => new THREE.Color("#0D1827"), []);

  const daySun = useMemo(() => new THREE.Color("#FFF2DC"), []);
  const goldSun = useMemo(() => new THREE.Color("#FFA454"), []);
  const nightSun = useMemo(() => new THREE.Color("#5274A8"), []);

  const tempColor = useMemo(() => new THREE.Color(), []);

  useFrame(() => {
    const p = progressRef.current;
    const t1 = smoothstep(0.0, 0.5, p);
    const t2 = smoothstep(0.45, 0.96, p);

    if (hemiRef.current) {
      tempColor.copy(daySky).lerp(goldSky, t1).lerp(nightSky, t2);
      hemiRef.current.color.copy(tempColor);
      tempColor.copy(dayGround).lerp(nightGround, t2);
      hemiRef.current.groundColor.copy(tempColor);
      hemiRef.current.intensity = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(1.1, 0.85, t1),
        0.52,
        t2
      );
    }

    if (sunRef.current) {
      tempColor.copy(daySun).lerp(goldSun, t1).lerp(nightSun, t2);
      sunRef.current.color.copy(tempColor);
      sunRef.current.intensity = THREE.MathUtils.lerp(
        THREE.MathUtils.lerp(2.1, 1.85, t1),
        0.78,
        t2
      );
      sunRef.current.position.set(
        THREE.MathUtils.lerp(-24, -40, p),
        THREE.MathUtils.lerp(36, 12, p),
        28
      );
    }

    if (tableRef.current) {
      tableRef.current.intensity = 1.6 + smoothstep(0.25, 0.9, p) * 6.5;
    }

    if (bridgeRimRef.current) {
      bridgeRimRef.current.intensity = 18 + smoothstep(0.28, 0.95, p) * 68;
    }
  });

  return (
    <>
      <hemisphereLight ref={hemiRef} args={["#BFD2E8", "#52483C", 1.1]} />
      <directionalLight ref={sunRef} position={[-24, 36, 28]} intensity={2.1} color="#FFF2DC" />
      {/* Warm brass candle glow over hero marble table */}
      <pointLight
        ref={tableRef}
        position={[1.55, 10.65, 1.55]}
        color="#FFBE6B"
        intensity={2.2}
        distance={10}
        decay={2}
      />
      {/* Architectural rim light washing the Signature Bridge inclined pylon */}
      <pointLight
        ref={bridgeRimRef}
        position={[-14, 21, 34]}
        color="#E5B662"
        intensity={28}
        distance={85}
        decay={1.4}
      />
    </>
  );
}

/**
 * Camera controller:
 * - Desktop: frames inclined pylon right-of-centre + foreground marble table lower-left,
 *   with subtle lerped mouse parallax clamped to max 2.5°.
 * - Mobile: portrait-tuned scroll-only framing keeping pylon bold lower-centre (NO gyro/touch-drag).
 */
function CameraRig({
  progressRef,
  parallaxEnabled,
  motionEnabled,
  onReady,
  onLowFps,
}: {
  progressRef: React.MutableRefObject<number>;
  parallaxEnabled: boolean;
  motionEnabled: boolean;
  onReady?: () => void;
  onLowFps?: () => void;
}) {
  const { camera, size } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const currentLook = useRef(new THREE.Vector3(-4.2, 16.5, 48.0));
  const readyFired = useRef(false);
  const fpsMonitorRef = useRef<ReturnType<typeof createFpsMonitor> | null>(null);

  useEffect(() => {
    if (!onLowFps) return;
    fpsMonitorRef.current = createFpsMonitor(onLowFps, {
      minFps: 28,
      sustainedMs: 2000,
    });
  }, [onLowFps]);

  useEffect(() => {
    if (!parallaxEnabled || !motionEnabled || typeof window === "undefined") {
      pointer.current.x = 0;
      pointer.current.y = 0;
      return;
    }

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointer.current.x = Math.max(-1, Math.min(1, nx));
      pointer.current.y = Math.max(-1, Math.min(1, ny));
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallaxEnabled, motionEnabled]);

  useFrame(() => {
    if (!readyFired.current) {
      readyFired.current = true;
      onReady?.();
    }

    fpsMonitorRef.current?.tick(performance.now());

    const isMobile = size.width < 768;
    const p = progressRef.current;

    if (camera instanceof THREE.PerspectiveCamera) {
      const targetFov = isMobile ? 58 : 52;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov = targetFov;
        camera.updateProjectionMatrix();
      }
    }

    // Gentle scroll dolly forward toward the Signature Bridge
    const baseZ = isMobile ? -4.8 : -2.35;
    const dollyZ = baseZ + p * (isMobile ? 2.4 : 2.1);

    // Subtle desktop parallax clamped to max 2.5° (~0.0436 rad)
    const maxOffsetRad = THREE.MathUtils.degToRad(2.5);
    const px = parallaxEnabled && motionEnabled && !isMobile ? pointer.current.x : 0;
    const py = parallaxEnabled && motionEnabled && !isMobile ? pointer.current.y : 0;

    const baseX = isMobile ? -1.8 : 0.1;
    const baseY = isMobile ? 11.4 : 10.68;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, baseX + px * 0.45, 0.08);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, baseY - py * 0.22, 0.08);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, dollyZ, 0.12);

    const lookDist = 50.35 - p * 2.1;
    const targetLookX = (isMobile ? -10.8 : -4.2) + Math.sin(px * maxOffsetRad) * lookDist;
    const targetLookY = (isMobile ? 15.2 : 16.4) - Math.sin(py * maxOffsetRad) * lookDist + p * 0.9;
    const targetLookZ = 48.0;

    currentLook.current.x = THREE.MathUtils.lerp(currentLook.current.x, targetLookX, 0.08);
    currentLook.current.y = THREE.MathUtils.lerp(currentLook.current.y, targetLookY, 0.08);
    currentLook.current.z = targetLookZ;

    camera.lookAt(currentLook.current);
  });

  return null;
}

export function BridgeHeroScene({
  progressRef,
  tier,
  motionEnabled,
  isActive,
  onReady,
  onFallback,
}: BridgeHeroSceneProps) {
  const [contextLost, setContextLost] = useState(false);

  if (contextLost || !tier.useWebGL) return null;

  return (
    <div
      className="pointer-events-none absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <Canvas
        frameloop={isActive ? "always" : "never"}
        dpr={tier.dpr}
        camera={{ position: [0.1, 10.68, -2.35], fov: 52, near: 0.2, far: 420 }}
        gl={{
          antialias: tier.antialias,
          alpha: false,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
            onFallback?.("webgl-context-lost");
          };
          canvas.addEventListener("webglcontextlost", handleLost, false);
        }}
      >
        <color attach="background" args={["#0B1D33"]} />
        <fog attach="fog" args={["#102033", 72, 165]} />

        <SkyDome progressRef={progressRef} motionEnabled={motionEnabled} />
        <SceneLighting progressRef={progressRef} />

        <ModelErrorBoundary fallback={<ProceduralBridgeFallback progressRef={progressRef} />}>
          <Suspense fallback={<ProceduralBridgeFallback progressRef={progressRef} />}>
            <BlenderBridgeModel progressRef={progressRef} />
          </Suspense>
        </ModelErrorBoundary>

        <YamunaWaterPlane
          progressRef={progressRef}
          motionEnabled={motionEnabled}
          segments={tier.waterSegments}
        />

        <FairyLights
          progressRef={progressRef}
          motionEnabled={motionEnabled}
          count={tier.fairyBulbCount}
        />

        <BridgeTraffic
          progressRef={progressRef}
          motionEnabled={motionEnabled}
          count={tier.vehicleCount}
        />

        <CoffeeSteam motionEnabled={motionEnabled} count={tier.steamCount} />

        <CameraRig
          progressRef={progressRef}
          parallaxEnabled={tier.parallaxEnabled}
          motionEnabled={motionEnabled}
          onReady={onReady}
          onLowFps={() => onFallback?.("runtime-low-fps")}
        />
      </Canvas>
    </div>
  );
}

export default BridgeHeroScene;
