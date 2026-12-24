import type { CSSProperties } from "react";
import { frameAt, type ResolvedMotionFrame, type ResolvedThemeBackgroundLayer } from "@/entities/docs";
import type { BackgroundParticle } from "./particles";

const KEYFRAME_SEGMENTS = 128;

export function particleStyle(particle: BackgroundParticle, layer: ResolvedThemeBackgroundLayer): CSSProperties {
  const { size, color } = particle;
  const shapes: Record<ResolvedThemeBackgroundLayer["kind"], CSSProperties> = {
    stars: { backgroundColor: color, borderRadius: "50%" },
    streaks: {
      height: layer.length, borderRadius: size,
      backgroundImage: `linear-gradient(0deg, ${color}, transparent)`,
    },
    matrix: { height: "auto", fontSize: size, lineHeight: 1.2, whiteSpace: "pre", fontFamily: "monospace" },
    orbs: { borderRadius: "50%", backgroundImage: `radial-gradient(circle, ${color}, transparent 70%)` },
    grid: {
      width: "200vw", height: "200vh", marginLeft: "-100vw", marginTop: "-100vh",
      backgroundImage: `linear-gradient(${color} 1px, transparent 1px), linear-gradient(90deg, ${color} 1px, transparent 1px)`,
      backgroundSize: `${size}px ${size}px`,
    },
    waves: { height: size / 2, borderRadius: "50%", border: `2px solid ${color}` },
  };
  return {
    left: `${particle.x}%`, top: `${particle.y}%`, width: size, height: size, color,
    filter: `blur(${layer.blur}px) drop-shadow(0 0 ${layer.glow}px ${color})`,
    ...shapes[layer.kind],
    ...particleFrame(particle.phase, layer),
  };
}

interface ParticleFrame {
  transform: string;
  opacity: number;
}

/** A frame written by hand, over the turn and the strength of its layer. */
function ownFrame({ x, y, rotate, scale, opacity }: Omit<ResolvedMotionFrame, "at">, layer: ResolvedThemeBackgroundLayer): ParticleFrame {
  return { transform: `translate(${x}vw, ${y}vh) rotate(${layer.rotation + rotate}deg) scale(${scale})`, opacity: layer.opacity * opacity };
}

/** The frames written by hand from one end of the movement to the other: the first and the last hold until their moments. */
function ownKeyframes(layer: ResolvedThemeBackgroundLayer): Keyframe[] {
  const [first] = layer.frames;
  const last = layer.frames.at(-1) ?? first;
  const whole = [...(first.at > 0 ? [{ ...first, at: 0 }] : []), ...layer.frames, ...(last.at < 1 ? [{ ...last, at: 1 }] : [])];
  return whole.map((frame) => ({ offset: frame.at, ...ownFrame(frame, layer) }));
}

function particleFrame(progress: number, layer: ResolvedThemeBackgroundLayer): ParticleFrame {
  if (layer.frames.length > 0) return ownFrame(frameAt(layer.frames, progress), layer);
  const oscillating = layer.kind === "orbs" || layer.kind === "grid" || layer.kind === "waves";
  const travel = oscillating ? Math.sin(progress * Math.PI * 2) / 2 : progress - 0.5;
  return {
    transform: `translate(${travel * layer.travel.x}vw, ${travel * layer.travel.y}vh) rotate(${layer.rotation}deg)`,
    opacity: layer.opacity * Math.sin(progress * Math.PI) ** 2,
  };
}

export function particleKeyframes(layer: ResolvedThemeBackgroundLayer): Keyframe[] {
  if (layer.frames.length > 0) return ownKeyframes(layer);
  return Array.from({ length: KEYFRAME_SEGMENTS + 1 }, (_, index) => {
    const offset = index / KEYFRAME_SEGMENTS;
    return { offset, ...particleFrame(offset, layer) };
  });
}
