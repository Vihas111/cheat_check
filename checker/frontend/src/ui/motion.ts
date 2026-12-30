import { useEffect, useState } from "react";
import { Easing } from "react-native";
import { flushSync } from "react-dom";

// Motion helpers shared by the screens: one easing curve, a reduced-motion switch, and the theme wipe.

/** Starts fast and settles gently, the standard curve for things that arrive on screen. */
export const easeOut = Easing.bezier(0.2, 0, 0, 1);

const REDUCE = "(prefers-reduced-motion: reduce)";

export const prefersReducedMotion = () => typeof window !== "undefined" && !!window.matchMedia?.(REDUCE).matches;

/** True when the system asks for less motion. Follows the setting live. */
export function useReducedMotion() {
  const [reduce, setReduce] = useState(prefersReducedMotion);
  useEffect(() => {
    const m = window.matchMedia?.(REDUCE);
    if (!m) return;
    const on = () => setReduce(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return reduce;
}

type ViewTransition = { ready: Promise<void>; finished: Promise<void> };
type WithViewTransitions = Document & { startViewTransition?: (update: () => void) => ViewTransition };

// The browser cross-fades the whole page by default; the wipe replaces that with a growing circle.
const style = document.createElement("style");
style.textContent =
  "html.theme-wipe::view-transition-old(root),html.theme-wipe::view-transition-new(root){animation:none;mix-blend-mode:normal}";
document.head.appendChild(style);

/**
 * Applies a theme change as a circle that grows from (x, y) until it covers the window, the new theme
 * inside it. Browsers without view transitions, and reduced motion, switch at once.
 */
export function themeWipe(update: () => void, x: number, y: number) {
  const doc = document as WithViewTransitions;
  if (!doc.startViewTransition || prefersReducedMotion()) {
    update();
    return;
  }
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  const root = document.documentElement;
  root.classList.add("theme-wipe");
  const t = doc.startViewTransition(() => flushSync(update));
  t.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 520, easing: "cubic-bezier(0.2, 0, 0, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    })
    .catch(() => {});
  t.finished.finally(() => root.classList.remove("theme-wipe"));
}
