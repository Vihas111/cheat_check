// Theme-aware wrappers around the React Bits components in src/reactbits (see its README for credits).
// Screens use these instead of the raw components, so colours follow light and dark mode in one place.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { View } from "react-native";

import BlurText from "../reactbits/BlurText";
import ClickSpark from "../reactbits/ClickSpark";
import CountUp from "../reactbits/CountUp";
import DotGrid from "../reactbits/DotGrid";
import ShinyText from "../reactbits/ShinyText";
import SpotlightCard from "../reactbits/SpotlightCard";
import { elevationByScheme, radii, typography, useColors, useTheme, type TypographyVariant } from "../theme";
import "./fx.css";

/** True when the system asks for less motion. Follows the setting live. */
export function useReducedMotion() {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduce, setReduce] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.(query).matches);
  useEffect(() => {
    const m = window.matchMedia?.(query);
    if (!m) return;
    const on = () => setReduce(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, []);
  return reduce;
}

/** A small burst of sparks in the accent colour wherever the page is clicked. Off with reduced motion. */
export function Sparks({ children }: { children: ReactNode }) {
  const c = useColors();
  const reduce = useReducedMotion();
  return (
    <ClickSpark sparkColor={[c.accent, c.anchor]} sparkSize={9} sparkRadius={18} sparkCount={7} duration={420} disabled={reduce}
      style={{ display: "flex", flexDirection: "column", minHeight: "100vh", height: "auto" }}>
      {children}
    </ClickSpark>
  );
}

/** A number that counts to its value, and rolls on to the new one when it changes. */
export function Count({ value }: { value: number }) {
  return <CountUp to={value} duration={0.9} trigger="load" easing="easeOut" separator="," />;
}

/** A card whose edge and surface light up softly around the pointer. Same look as Card at rest. */
export function SpotlightPanel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  const c = useColors();
  const { scheme } = useTheme();
  return (
    <SpotlightCard
      theme={scheme} spotlightColor={c.anchor} intensity={scheme === "light" ? 0.55 : 0.16} borderGlow={0.7} spotlightSize={280} proximity={60}
      style={{
        padding: 0, borderRadius: radii.md,
        "--spotlight-card-surface": c.surface, "--spotlight-card-border": c.hairline, "--spotlight-card-shadow": elevationByScheme[scheme].sm,
        ...style,
      } as CSSProperties}
    >
      {children}
    </SpotlightCard>
  );
}

/** Large text that arrives word by word out of a soft blur. */
export function BlurHeadline({ text, v = "display" }: { text: string; v?: TypographyVariant }) {
  const c = useColors();
  const t = typography[v];
  return (
    <div role="heading" aria-level={1} style={{ fontFamily: t.fontFamily, fontSize: t.fontSize, lineHeight: `${t.lineHeight}px`, fontWeight: t.fontWeight as CSSProperties["fontWeight"], letterSpacing: t.letterSpacing }}>
      <BlurText text={text} className="fx-blur-headline" animateBy="words" direction="top" delay={70} stepDuration={0.3} trigger="load" color={c.ink} />
    </div>
  );
}

/** Text with a slow light sweep, to draw the eye to something that is waiting. */
export function Shine({ text, color }: { text: string; color: string }) {
  const c = useColors();
  return <ShinyText text={text} color={color} shineColor={c.surface} speed={3.2} delay={1.4} />;
}

const DOTS = {
  light: { base: "#D8D2C2", active: "#16305C" },
  dark: { base: "#232A38", active: "#5A8EE6" },
} as const;

/** A faint dot grid that leans toward the pointer, laid behind its children. Still with reduced motion. */
export function DotBackdrop({ children }: { children: ReactNode }) {
  const { scheme } = useTheme();
  const reduce = useReducedMotion();
  return (
    <View style={{ position: "relative" }}>
      <div aria-hidden="true" className="fx-dot-backdrop">
        <DotGrid key={scheme} dotSize={3} gap={22} baseColor={DOTS[scheme].base} activeColor={DOTS[scheme].active}
          proximity={110} glow={0.3} fade={0.6} opacity={0.9} intro={!reduce} mouseInteraction={!reduce} clickShock={!reduce} />
      </div>
      <View style={{ position: "relative" }}>{children}</View>
    </View>
  );
}
