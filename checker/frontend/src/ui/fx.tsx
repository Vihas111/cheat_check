// Theme-aware wrappers around the React Bits components in src/reactbits (see its README for credits).
import { useState } from "react";

import CountUp from "../reactbits/CountUp";

/**
 * A number that shows its value at once, then rolls briefly to the new value whenever it changes,
 * for example while PDFs are being read. Changes appear without motion when reduced motion is on.
 */
export function Count({ value }: { value: number }) {
  const [first] = useState(value);
  return <CountUp from={first} to={value} duration={0.45} trigger="load" easing="easeOut" separator="," />;
}
