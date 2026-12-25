"use client";

import { useRef, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Top hairline scroll progress bar in signal orange (#FF6600).
 */
export function ScrollProgressBar() {
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  if (prefersReduced) return null;

  return (
    <motion.div
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="no-print fixed top-0 right-0 left-0 z-50 h-[2px] bg-[#FF6600]"
    />
  );
}

/**
 * AgentMail-inspired scroll word reveal tuned to taste-skill motion curves:
 * respects prefers-reduced-motion and settles cleanly without bounce.
 */
export function WordReveal({
  text,
  className = "",
  as = "h2",
  tone = "light",
  delay = 0,
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2" | "h3" | "p";
  tone?: "light" | "dark";
  delay?: number;
}) {
  const prefersReduced = useReducedMotion();
  const words = text.split(" ");
  const finalColor = tone === "light" ? "#FFFFFF" : "#111010";
  const Tag = as;

  if (prefersReduced) {
    return <Tag className={className}>{text}</Tag>;
  }

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            initial={{ opacity: 0, y: 14, color: "#FF6600" }}
            whileInView={{ opacity: 1, y: 0, color: finalColor }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{
              opacity: {
                duration: 0.6,
                delay: delay + index * 0.048,
                ease: [0.16, 1, 0.3, 1],
              },
              y: {
                duration: 0.6,
                delay: delay + index * 0.048,
                ease: [0.16, 1, 0.3, 1],
              },
              color: {
                duration: 0.75,
                delay: delay + index * 0.048 + 0.18,
                ease: [0.37, 0, 0.63, 1],
              },
            }}
            className="inline-block"
          >
            {word}
            {index < words.length - 1 ? "\u00A0" : ""}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/**
 * Quiet 14px rise reveal for key page beats; goes straight to result on reduced motion.
 */
export function ScrollFadeIn({
  children,
  className = "",
  delay = 0,
  yOffset = 14,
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
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 0.65,
        delay,
        ease: [0.16, 1, 0.3, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-driven vertical parallax shift for the signature stage.
 */
export function ScrollParallax({
  children,
  offset = 24,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const y = useSpring(rawY, { stiffness: 120, damping: 24 });

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/**
 * Quiet orbital wireframe backdrop behind the hero diff stage.
 */
export function OrbitalBackdrop({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 900 420"
        fill="none"
        className="h-full w-full opacity-40"
        preserveAspectRatio="xMidYMid slice"
      >
        <ellipse
          cx="450"
          cy="360"
          rx="410"
          ry="210"
          stroke="#443F3D"
          strokeWidth="1"
          strokeDasharray="4 6"
        />
        <ellipse cx="450" cy="360" rx="315" ry="160" stroke="#443F3D" strokeWidth="1" />
        <ellipse
          cx="450"
          cy="360"
          rx="215"
          ry="110"
          stroke="#FF6600"
          strokeOpacity="0.32"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <path d="M90 360 Q 450 90 810 360" stroke="#443F3D" strokeWidth="1" />
        <circle cx="232" cy="242" r="3.5" fill="#FF6600" />
        <circle cx="668" cy="236" r="3.5" fill="#4B55E8" />
        <circle cx="450" cy="198" r="3" fill="#34B37E" />
      </svg>
    </div>
  );
}
