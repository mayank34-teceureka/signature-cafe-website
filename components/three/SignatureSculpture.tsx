"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer } from "@react-three/drei";
import { useMotion } from "@/components/motion/MotionProvider";
import { HairlineBridge } from "@/components/ui/HairlineBridge";

/**
 * High-resolution photorealistic brushed-gold 3D architectural sculpture:
 * minimalist sweeping bow inspired by Delhi's Signature Bridge pylon +
 * delicate taut tension arc. Rendered with studio PBR softbox reflections
 * on a transparent canvas — zero cartoonish landscape/houses/props.
 */
function BrushedGoldRibbon() {
  const groupRef = useRef<THREE.Group | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointerRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerRef.current.y = Math.max(-1, Math.min(1, ny));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const { mainArc, counterArc, cableGeoms, goldMat, darkSteelMat } = useMemo(() => {
    // Smooth architectural bow curve echoing the Signature Bridge silhouette
    const curve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.3, -1.75, 0.25),
      new THREE.Vector3(-0.7, -0.75, 0.14),
      new THREE.Vector3(0.1, 0.45, 0.0),
      new THREE.Vector3(0.85, 1.55, -0.1),
      new THREE.Vector3(1.15, 2.0, -0.12),
    ]);

    const curve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.05, -1.75, -0.35),
      new THREE.Vector3(-0.48, -0.75, -0.22),
      new THREE.Vector3(0.24, 0.45, -0.06),
      new THREE.Vector3(0.92, 1.55, 0.02),
      new THREE.Vector3(1.15, 2.0, -0.12),
    ]);

    const arc1 = new THREE.TubeGeometry(curve1, 128, 0.105, 32, false);
    const arc2 = new THREE.TubeGeometry(curve2, 128, 0.075, 28, false);

    // Fine taut brushed-steel harp wires
    const wires: THREE.TubeGeometry[] = [];
    for (let i = 0; i < 9; i++) {
      const t = 0.28 + (i / 8) * 0.66;
      const top = curve1.getPoint(t);
      const bottom = new THREE.Vector3(-2.35 + i * 0.48, -1.62, 0.15 - i * 0.03);
      const line = new THREE.LineCurve3(top, bottom);
      wires.push(new THREE.TubeGeometry(line, 12, 0.0085, 12, false));
    }

    const gold = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#C9A24B"),
      metalness: 0.96,
      roughness: 0.18,
      clearcoat: 0.6,
      clearcoatRoughness: 0.12,
      reflectivity: 0.95,
    });

    const steel = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color("#E5DAC2"),
      metalness: 0.92,
      roughness: 0.24,
      transparent: true,
      opacity: 0.82,
    });

    return {
      mainArc: arc1,
      counterArc: arc2,
      cableGeoms: wires,
      goldMat: gold,
      darkSteelMat: steel,
    };
  }, []);

  useEffect(() => {
    return () => {
      mainArc.dispose();
      counterArc.dispose();
      cableGeoms.forEach((g) => g.dispose());
      goldMat.dispose();
      darkSteelMat.dispose();
    };
  }, [mainArc, counterArc, cableGeoms, goldMat, darkSteelMat]);

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.getElapsedTime();
    const targetRotY = -0.35 + Math.sin(t * 0.28) * 0.16 + pointerRef.current.x * 0.28;
    const targetRotX = 0.08 + Math.cos(t * 0.22) * 0.05 + pointerRef.current.y * 0.12;
    g.rotation.y = THREE.MathUtils.lerp(g.rotation.y, targetRotY, Math.min(1, delta * 3.5));
    g.rotation.x = THREE.MathUtils.lerp(g.rotation.x, targetRotX, Math.min(1, delta * 3.5));
  });

  return (
    <Float speed={1.15} rotationIntensity={0.08} floatIntensity={0.22}>
      <group ref={groupRef} scale={0.92} position={[0.15, -0.08, 0]}>
        <mesh geometry={mainArc} material={goldMat} />
        <mesh geometry={counterArc} material={goldMat} />
        {cableGeoms.map((geom, i) => (
          <mesh key={i} geometry={geom} material={darkSteelMat} />
        ))}
        {/* Minimal brushed brass base plinth line */}
        <mesh position={[-0.25, -1.68, -0.04]} rotation={[0, 0, 0]} material={goldMat}>
          <boxGeometry args={[4.4, 0.04, 0.62]} />
        </mesh>
        {/* Subtle floating specular ring framing the apex */}
        <mesh position={[1.15, 2.0, -0.12]} rotation={[Math.PI * 0.35, 0.2, 0]} material={goldMat}>
          <torusGeometry args={[0.24, 0.014, 24, 96]} />
        </mesh>
      </group>
    </Float>
  );
}

export interface SignatureSculptureProps {
  className?: string;
}

export function SignatureSculpture({ className = "" }: SignatureSculptureProps) {
  const { motionEnabled } = useMotion();
  const [visible, setVisible] = useState(false);
  const [webglOk, setWebglOk] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setVisible(entries.some((e) => e.isIntersecting)),
      { rootMargin: "120px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) setWebglOk(false);
    } catch {
      setWebglOk(false);
    }
  }, []);

  if (!webglOk || !motionEnabled) {
    return (
      <div
        ref={wrapRef}
        aria-hidden="true"
        className={`relative flex items-center justify-center px-4 ${className}`}
      >
        <HairlineBridge
          drawProgress={1}
          strokeColor="#F3EDE2"
          accentColor="#E8A54B"
          showAnnotations
          className="w-full max-w-[380px] opacity-80"
        />
      </div>
    );
  }

  return (
    <div ref={wrapRef} aria-hidden="true" className={`relative ${className}`}>
      {visible && (
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 2]}
          camera={{ position: [0, 0.2, isMobile ? 6.6 : 5.8], fov: 36 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: isMobile ? "default" : "high-performance",
          }}
          className="pointer-events-none h-full w-full"
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.15;
            gl.domElement.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
              setWebglOk(false);
            });
          }}
        >
          <ambientLight intensity={0.22} />
          <directionalLight position={[4, 6, 5]} intensity={2.2} color="#FFF0D4" />
          <directionalLight position={[-5, -2, -3]} intensity={0.9} color="#7CA1CC" />
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.5}
              color="#FFF1D6"
              position={[4, 4, 4]}
              scale={[8, 4, 1]}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="ring"
              intensity={2.2}
              color="#C9A24B"
              position={[-4, 2, 2]}
              scale={6}
              target={[0, 0, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.8}
              color="#3C618E"
              position={[0, -5, -2]}
              scale={[14, 6, 1]}
              target={[0, 0, 0]}
            />
          </Environment>
          <BrushedGoldRibbon />
        </Canvas>
      )}
    </div>
  );
}

export default SignatureSculpture;
