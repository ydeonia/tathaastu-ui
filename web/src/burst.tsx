import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { tokens } from './tokens.js';

// The dots start on the button's own edge, all round it: from the middle, a wide button would hide them.
const DOTS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * 2 * Math.PI + 0.26;
  const reach = i % 2 ? 16 : 26;
  return {
    left: `${(50 + 50 * Math.cos(a)).toFixed(1)}%`, top: `${(50 + 50 * Math.sin(a)).toFixed(1)}%`,
    '--dx': `${(reach * Math.cos(a)).toFixed(1)}px`, '--dy': `${(reach * Math.sin(a)).toFixed(1)}px`,
  } as CSSProperties;
});

const lessMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * When to celebrate: `pop` is true for a moment after a PRESS switched `on` on. Something that loads already on stays quiet, and
 * so do switching off, a press that changes nothing, and people who asked for less motion.
 */
export function usePressBurst(on: boolean): { pop: boolean; pressed: () => void } {
  const [live, setLive] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const pressed = () => {
    clearTimeout(timer.current);
    try { navigator.vibrate?.(8); } catch { /* not supported */ }
    const party = !on && !lessMotion();
    setLive(party);
    if (party) timer.current = setTimeout(() => setLive(false), tokens.motion.burst + 50);
  };
  return { pop: live && on, pressed };
}

/** The ripple and the dots. Put it inside a positioned box the size of the button; it takes that box's colour and corners. */
export function Burst() {
  return <span className="tu-burst" aria-hidden="true">{DOTS.map((style, i) => <i key={i} style={style} />)}</span>;
}
