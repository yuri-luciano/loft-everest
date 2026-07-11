import { Suspense, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import heroAsset from "@/assets/everest-hero.png.asset.json";
import basecampAsset from "@/assets/everest-basecamp.jpg.asset.json";
import twilightAsset from "@/assets/everest-twilight.jpg.asset.json";
import dawnAsset from "@/assets/everest-dawn.jpg.asset.json";

const scenes: Record<string, { url: string; tint: [string, string]; position: string; scale?: number }> = {
  hero: { url: heroAsset.url, tint: ["rgba(253,126,73,0.22)", "rgba(29,177,145,0.16)"], position: "center 50%", scale: 1.0 },
  basecamp: { url: basecampAsset.url, tint: ["rgba(29,177,145,0.22)", "rgba(80,140,220,0.18)"], position: "center 40%", scale: 1.0 },
  twilight: { url: twilightAsset.url, tint: ["rgba(140,90,220,0.22)", "rgba(253,126,73,0.16)"], position: "center 45%", scale: 1.0 },
  dawn: { url: dawnAsset.url, tint: ["rgba(253,126,73,0.28)", "rgba(29,177,145,0.14)"], position: "center 45%", scale: 1.0 },
};

export type EverestSceneKey = keyof typeof scenes;

function SnowParticles({ count = 1400 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 30;
      arr[i * 3 + 1] = Math.random() * 16 - 3;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return arr;
  }, [count]);
  useFrame(() => {
    if (!ref.current) return;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= 0.028;
      arr[i * 3] += Math.sin((arr[i * 3 + 1] + i) * 0.5) * 0.004;
      if (arr[i * 3 + 1] < -7) arr[i * 3 + 1] = 13;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} />
      </bufferGeometry>
      <pointsMaterial size={0.08} color="#ffffff" transparent opacity={0.9} sizeAttenuation />
    </points>
  );
}

export function EverestBackdrop({
  scene = "hero",
  overlay = "dark",
  fixed = false,
}: {
  scene?: EverestSceneKey;
  overlay?: "dark" | "light";
  fixed?: boolean;
}) {
  const bgRef = useRef<HTMLDivElement>(null);
  const mistRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const snowRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  const { url, tint, position, scale = 1.0 } = scenes[scene];
  const isHeroScene = scene === "hero";

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      target.current.x = e.clientX / window.innerWidth - 0.5;
      target.current.y = e.clientY / window.innerHeight - 0.5;
    };
    const bgScale = scale;
    const bgTx = Math.min(180, scale * 140);
    const bgTy = Math.min(110, scale * 85);
    const applyTransforms = (x: number, y: number) => {
      if (bgRef.current)
        bgRef.current.style.transform = `scale(${bgScale}) translate3d(${x * -bgTx}px, ${y * -bgTy}px, 0)`;
      if (mistRef.current)
        mistRef.current.style.transform = `scale(1.4) translate3d(${x * -240}px, ${y * -150}px, 0)`;
      if (glowRef.current)
        glowRef.current.style.transform = `scale(1.3) translate3d(${x * 200}px, ${y * 130}px, 0)`;
      if (snowRef.current)
        snowRef.current.style.transform = `translate3d(${x * 260}px, ${y * 170}px, 0)`;
    };
    const tick = () => {
      current.current.x += (target.current.x - current.current.x) * 0.12;
      current.current.y += (target.current.y - current.current.y) * 0.12;
      applyTransforms(current.current.x, current.current.y);
      rafRef.current = requestAnimationFrame(tick);
    };
    // Apply immediately at rest so the panoramic look is visible before the first mouse move
    applyTransforms(0, 0);
    window.addEventListener("mousemove", onMove);
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [scale]);

  const overlayDark =
    "linear-gradient(to bottom, rgba(11,23,40,0.75) 0%, rgba(11,23,40,0.55) 40%, rgba(11,23,40,0.9) 100%)";
  const overlayLight =
    "linear-gradient(to bottom, rgba(255,255,255,0.35) 0%, rgba(11,23,40,0.55) 100%)";

  const positionClass = fixed ? "fixed" : "absolute";

  return (
    <div className={`pointer-events-none ${positionClass} inset-0 z-0 overflow-hidden bg-[#0b1728]`}>
      {/* Deep parallax photo — pre-scaled and oversized so panoramic movement never reveals edges */}
      <div ref={bgRef} className="absolute -inset-[15%] will-change-transform">
        {isHeroScene ? (
          <div
            className="h-full w-full"
            style={{
              backgroundImage: `url(${url})`,
              backgroundSize: "cover",
              backgroundPosition: position,
            }}
          />
        ) : (
          <img
            src={url}
            alt=""
            aria-hidden
            draggable={false}
            decoding="async"
            className="h-full w-full object-cover"
            style={{ objectPosition: position }}
          />
        )}
      </div>
      {/* Chromatic mist layer */}
      <div
        ref={mistRef}
        className="absolute -inset-[20%] will-change-transform"
        style={{
          background: `radial-gradient(1400px 800px at 18% 25%, ${tint[0]}, transparent 60%), radial-gradient(1200px 700px at 82% 78%, ${tint[1]}, transparent 60%)`,
          transform: "scale(1.4)",
        }}
      />
      {/* Glow highlight */}
      <div
        ref={glowRef}
        className="absolute -inset-[20%] will-change-transform mix-blend-screen"
        style={{
          background:
            "radial-gradient(700px 500px at 50% 30%, rgba(255,255,255,0.16), transparent 60%)",
          transform: "scale(1.3)",
        }}
      />
      {/* 3D snow overlay — also oversized so it fills after translation */}
      <div ref={snowRef} className="absolute -inset-[20%] will-change-transform">
        <Canvas camera={{ position: [0, 0, 8], fov: 55 }} gl={{ antialias: true, alpha: true }}>
          <Suspense fallback={null}>
            <SnowParticles />
          </Suspense>
        </Canvas>
      </div>

      {/* Readability overlay — OUTSIDE parallax so it always covers the full viewport */}
      <div
        className="absolute inset-0"
        style={{ background: overlay === "dark" ? overlayDark : overlayLight }}
      />
      {/* Vignette — also fixed */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)",
        }}
      />
    </div>
  );
}