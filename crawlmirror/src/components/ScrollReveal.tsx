"use client";

/** Crisp deceleration curve for UI state transitions (tabs, panels, accordions). */
export const EASE_OUT_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SPRING_SNAPPY = {
  type: "spring" as const,
  stiffness: 480,
  damping: 38,
  mass: 0.72,
};
