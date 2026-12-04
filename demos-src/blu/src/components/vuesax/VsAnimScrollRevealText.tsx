'use client';
// VsAnimScrollRevealText.tsx — React wrapper for <vs-anim-scroll-reveal-text>. Generated from vs-anim-scroll-reveal-text.js.
//
//   import { VsAnimScrollRevealText } from './VsAnimScrollRevealText';
//   <VsAnimScrollRevealText theme="auto" />
//
// React 18 and 19, Next.js (App Router and Pages Router), Remix, Vite. Keep it
// next to vs-anim-scroll-reveal-text.js and vs-anim-scroll-reveal-text.d.ts. Props are written to the element
// directly, so booleans, numbers, arrays and objects arrive with their real
// types in every React version; events arrive as `on…` props; the server
// renders the tag with its attributes and the browser upgrades it.
import { createElement, forwardRef, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import './vs-anim-scroll-reveal-text.js';
import type { VsAnimScrollRevealTextElement } from './vs-anim-scroll-reveal-text.js';

export interface VsAnimScrollRevealTextProps extends Omit<HTMLAttributes<HTMLElement>, "text" | "fontSize" | "fontWeight" | "activeColor" | "dimColor" | "dimOpacity" | "blur" | "stagger" | "bgColor" | "borderRadius" | "theme"> {
  /** Text · default "We design and build digital products that feel effortless, move with intention and reveal themselves exactly when you need them." */
  text?: string;
  /** Font size · default 34 */
  fontSize?: number;
  /** Font weight · default 600 */
  fontWeight?: number;
  /** Revealed color · default "#f4f2ff" */
  activeColor?: string;
  /** Dim color · default "#f4f2ff" */
  dimColor?: string;
  /** Dim opacity · default 0.16 */
  dimOpacity?: number;
  /** Dim blur (px) · default 6 */
  blur?: number;
  /** Window per word · default 2.2 */
  stagger?: number;
  /** Background color · default "#0b0a1a" */
  bgColor?: string;
  /** Border radius · default 20 */
  borderRadius?: number;
  /** Theme · default "auto" */
  theme?: "auto" | "light" | "dark";
  children?: ReactNode;
}

const OWN = ["text","fontSize","fontWeight","activeColor","dimColor","dimOpacity","blur","stagger","bgColor","borderRadius","theme"] as const;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const str = (v: unknown) => (v == null ? undefined : String(v));

/** Attribute values as the element reads them (undefined = attribute absent). */
function toAttributes(p: VsAnimScrollRevealTextProps): Record<string, string | undefined> {
  return {
    "text": str(p["text"]),
    "font-size": str(p["fontSize"]),
    "font-weight": str(p["fontWeight"]),
    "active-color": str(p["activeColor"]),
    "dim-color": str(p["dimColor"]),
    "dim-opacity": str(p["dimOpacity"]),
    "blur": str(p["blur"]),
    "stagger": str(p["stagger"]),
    "bg-color": str(p["bgColor"]),
    "border-radius": str(p["borderRadius"]),
    "theme": str(p["theme"]),
  };
}

export const VsAnimScrollRevealText = forwardRef<VsAnimScrollRevealTextElement, VsAnimScrollRevealTextProps>(function VsAnimScrollRevealText(props, ref) {
  const inner = useRef<VsAnimScrollRevealTextElement | null>(null);
  const setRef = useCallback((node: VsAnimScrollRevealTextElement | null) => {
    inner.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }, [ref]);

  const attrs = toAttributes(props);
  const attrsKey = JSON.stringify(attrs);
  useIsoLayoutEffect(() => {
    const el = inner.current;
    if (!el) return;
    for (const [name, value] of Object.entries(attrs)) {
      if (value === undefined) el.removeAttribute(name);
      else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attrsKey]);

  const rest: Record<string, unknown> = { ...props };
  for (const k of OWN) delete rest[k];
  delete rest.children;
  return createElement(
    "vs-anim-scroll-reveal-text",
    {
      ...rest,
      // server HTML carries the attributes; in the browser the effect above owns them
      ...(typeof window === 'undefined' ? attrs : null),
      ref: setRef,
      suppressHydrationWarning: true,
    },
    props.children,
  );
});

export default VsAnimScrollRevealText;
