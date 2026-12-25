"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useSpring, useTransform } from "framer-motion";

/**
 * Top hairline scroll progress bar in AgentMail signal orange (#FF6600).
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX, transformOrigin: "0% 50%" }}
      className="no-print fixed top-0 right-0 left-0 z-50 h-[2px] bg-[#FF6600]"
    />
  );
}

/**
 * Signature AgentMail-inspired scroll word reveal:
 * each word sweeps in with 55ms stagger, transitioning from #FF6600 -> final ink color.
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
  const words = text.split(" ");
  const finalColor = tone === "light" ? "#FFFFFF" : "#111010";
  const Tag = as;

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <span key={`${word}-${index}`} className="inline-block overflow-hidden align-bottom">
          <motion.span
            initial={{ opacity: 0, y: 16, color: "#FF6600" }}
            whileInView={{ opacity: 1, y: 0, color: finalColor }}
            viewport={{ once: true, amount: 0.45 }}
            transition={{
              opacity: {
                duration: 0.62,
                delay: delay + index * 0.052,
                ease: [0.61, 1, 0.88, 1],
              },
              y: {
                duration: 0.62,
                delay: delay + index * 0.052,
                ease: [0.22, 1, 0.36, 1],
              },
              color: {
                duration: 0.85,
                delay: delay + index * 0.052 + 0.24,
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
 * Smooth GPU-accelerated scroll reveal wrapper for cards and bands.
 */
export function ScrollFadeIn({
  children,
  className = "",
  delay = 0,
  yOffset = 24,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{
        duration: 0.68,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-driven vertical parallax shift tied smoothly to viewport scroll progress.
 */
export function ScrollParallax({
  children,
  offset = 36,
  className = "",
}: {
  children: ReactNode;
  offset?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const rawY = useTransform(scrollYProgress, [0, 1], [offset, -offset]);
  const y = useSpring(rawY, { stiffness: 120, damping: 24 });

  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  );
}

/**
 * AgentMail-style concentric wireframe orbital ring with coordinate tags.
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
        className="h-full w-full opacity-55"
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
        <ellipse
          cx="450"
          cy="360"
          rx="315"
          ry="160"
          stroke="#443F3D"
          strokeWidth="1"
        />
        <ellipse
          cx="450"
          cy="360"
          rx="215"
          ry="110"
          stroke="#FF6600"
          strokeOpacity="0.35"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
        <path
          d="M90 360 Q 450 90 810 360"
          stroke="#443F3D"
          strokeWidth="1"
        />
        <circle cx="232" cy="242" r="4" fill="#FF6600" />
        <circle cx="668" cy="236" r="4" fill="#383DD9" />
        <circle cx="450" cy="198" r="3.5" fill="#66F646" />
        <text
          x="164"
          y="232"
          fill="#A1A1A1"
          fontSize="10"
          fontFamily="monospace"
        >
          {"{-0.7, 0.3}"}
        </text>
        <text
          x="678"
          y="228"
          fill="#A1A1A1"
          fontSize="10"
          fontFamily="monospace"
        >
          {"{0.4, 0.1}"}
        </text>
      </svg>
    </div>
  );
}
