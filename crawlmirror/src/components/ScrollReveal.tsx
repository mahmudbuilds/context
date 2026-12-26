"use client";

import { useMemo, useRef, type ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

/** SpaceX/xAI settle curve — crisp, confident deceleration */
export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Notion quart curve — tactile structural transitions */
export const EASE_QUART: [number, number, number, number] = [0.76, 0, 0.24, 1];

/** Architectural draw curve — hairline and SVG uncover */
export const EASE_DRAW: [number, number, number, number] = [0.83, 0, 0.17, 1];

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 440,
  damping: 36,
  mass: 0.78,
};

/**
 * Razor-thin cobalt scroll progress bar along the top edge.
 */
export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 34,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="no-print fixed top-0 right-0 left-0 z-50 h-[2px] bg-[#0055FF]"
    />
  );
}

/**
 * Architectural hairline divider with a top-left signal tick (inspired by spacexsi.com).
 * Sweeps horizontally into view with the draw curve.
 */
export function HairlineDivider({
  className = "",
  withTick = true,
}: {
  className?: string;
  withTick?: boolean;
}) {
  const prefersReduced = useReducedMotion();

  return (
    <div className={`relative w-full ${className}`} aria-hidden="true">
      {prefersReduced ? (
        <div className="h-px w-full bg-[#E0E1E2]" />
      ) : (
        <motion.div
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.9, ease: EASE_DRAW }}
          style={{ transformOrigin: "0% 50%" }}
          className="h-px w-full bg-[#E0E1E2]"
        />
      )}
      {withTick && (
        <motion.span
          initial={prefersReduced ? { opacity: 1 } : { scaleX: 0, opacity: 0 }}
          whileInView={{ scaleX: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.45, delay: 0.12, ease: EASE_OUT_EXPO }}
          style={{ transformOrigin: "0% 50%" }}
          className="absolute top-0 left-0 h-[2px] w-4 bg-[#E5391D]"
        />
      )}
    </div>
  );
}

/**
 * Scroll-driven stage that scales and lifts smoothly in direct lockstep with vertical scroll.
 * Content remains visible even before scroll completes so failed hydration never hides UI.
 */
export function ScrollScaleStage({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    mass: 0.5,
  });

  const scale = useTransform(smoothProgress, [0, 1], [0.965, 1]);
  const y = useTransform(smoothProgress, [0, 1], [28, 0]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ scale, y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Scroll-linked vertical parallax wrapper for subtle layered depth.
 */
export function ScrollParallaxLayer({
  children,
  offset = 24,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y }} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Lightweight, scroll-reactive architectural dot-matrix horizon wave (spacexsi.com homage for light mode).
 * Zero continuous rAF overhead — shifts strictly in response to scroll progress.
 */
export function DotMatrixHorizon({
  variant = "signal",
  className = "",
}: {
  variant?: "signal" | "mono";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const shiftX = useTransform(scrollYProgress, [0, 1], [-18, 18]);

  const dots = useMemo(() => {
    const items: Array<{
      x: number;
      y: number;
      r: number;
      color: string;
      opacity: number;
    }> = [];
    const cols = 44;
    const rows = 7;

    for (let c = 0; c < cols; c++) {
      const nx = c / (cols - 1);
      const arch = Math.sin(nx * Math.PI);
      const wave = Math.sin(nx * Math.PI * 2.4) * 9;

      for (let r = 0; r < rows; r++) {
        const ny = r / (rows - 1);
        const x = 20 + nx * 1160;
        const baseY = 128 - arch * 68 + wave * (1 - ny * 0.45) + ny * 46;
        const distanceFromCrest = Math.abs(ny - 0.28);
        const radius = Math.max(1.1, 2.5 - distanceFromCrest * 1.9) * (0.65 + arch * 0.45);
        const opacity = Math.max(0.08, (0.58 - distanceFromCrest * 0.5) * (0.3 + arch * 0.85));

        let color = "#8E939B";
        if (variant === "signal") {
          if (nx < 0.56) {
            color = ny < 0.4 ? "#0055FF" : "#5E86D8";
          } else if (nx > 0.64 && ny < 0.55) {
            color = "#E5391D";
          } else {
            color = "#9A9893";
          }
        }

        items.push({
          x: Number(x.toFixed(1)),
          y: Number(baseY.toFixed(1)),
          r: Number(radius.toFixed(2)),
          color,
          opacity: Number(opacity.toFixed(2)),
        });
      }
    }
    return items;
  }, [variant]);

  return (
    <div ref={ref} aria-hidden="true" className={`pointer-events-none overflow-hidden ${className}`}>
      <motion.svg
        viewBox="0 0 1200 176"
        preserveAspectRatio="xMidYMid slice"
        style={prefersReduced ? undefined : { x: shiftX }}
        className="h-full w-full"
      >
        {dots.map((dot, idx) => (
          <circle
            key={idx}
            cx={dot.x}
            cy={dot.y}
            r={dot.r}
            fill={dot.color}
            fillOpacity={dot.opacity}
          />
        ))}
      </motion.svg>
    </div>
  );
}

/**
 * Immediate, crisp mount entrance for above-the-fold hero elements.
 */
export function HeroFadeIn({
  children,
  className = "",
  delay = 0,
  yOffset = 14,
  blur = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
  blur?: boolean;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: yOffset,
        filter: blur ? "blur(5px)" : "blur(0px)",
      }}
      animate={{
        opacity: 1,
        y: 0,
        filter: "blur(0px)",
      }}
      transition={{
        duration: 0.6,
        delay,
        ease: EASE_OUT_EXPO,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-triggered reveal for below-the-fold editorial blocks.
 */
export function ScrollFadeIn({
  children,
  className = "",
  delay = 0,
  yOffset = 18,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{
        duration: 0.56,
        delay,
        ease: EASE_OUT_EXPO,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Staggered list container for crisp sibling entrances.
 */
export function StaggerGroup({
  children,
  className = "",
  stagger = 0.06,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 12 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.44, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
