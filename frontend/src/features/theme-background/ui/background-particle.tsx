import { useEffect, useRef, type ReactElement } from "react";
import type { ResolvedThemeBackgroundLayer } from "@/entities/docs";
import type { BackgroundParticle as Particle } from "../model/particles";
import { particleStyle } from "../model/particle-style";
import styles from "./theme-background.module.css";

interface BackgroundParticleProps {
  particle: Particle;
  layer: ResolvedThemeBackgroundLayer;
  running: boolean;
  speed: number;
  keyframes: Keyframe[];
  visible: boolean;
}

const MILLISECONDS_PER_SECOND = 1000;

export function BackgroundParticle({ particle, layer, running, speed, keyframes, visible }: Readonly<BackgroundParticleProps>): ReactElement {
  const elementRef = useRef<HTMLSpanElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const { duration: durationSeconds, phase } = particle;
  useEffect(() => () => {
    animationRef.current?.cancel();
    animationRef.current = null;
  }, [durationSeconds, phase, keyframes]);

  useEffect(() => {
    const element = elementRef.current;
    if (!element?.animate) return;
    if (!running) {
      animationRef.current?.pause();
      return;
    }
    let animation = animationRef.current;
    if (!animation) {
      const duration = durationSeconds * MILLISECONDS_PER_SECOND;
      animation = element.animate(keyframes, { duration, iterations: Infinity, easing: "linear" });
      animation.currentTime = phase * duration;
      animationRef.current = animation;
    }
    animation.updatePlaybackRate(speed);
    animation.play();
  }, [running, speed, durationSeconds, phase, keyframes]);

  return (
    <span ref={elementRef} hidden={!visible} data-background-particle={layer.kind} className={styles.particle}
      style={visible ? particleStyle(particle, layer) : undefined}>
      {visible && layer.kind === "matrix" ? particle.text : null}
    </span>
  );
}
