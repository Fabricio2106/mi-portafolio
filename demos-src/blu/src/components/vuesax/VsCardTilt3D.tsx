'use client';
// VsCardTilt3D.tsx — React wrapper for <vs-card-tilt3-d>. Generated from vs-card-tilt3-d.js.
//
//   import { VsCardTilt3D } from './VsCardTilt3D';
//   <VsCardTilt3D variant="elevated" />
//
// React 18 and 19, Next.js (App Router and Pages Router), Remix, Vite. Keep it
// next to vs-card-tilt3-d.js and vs-card-tilt3-d.d.ts. Props are written to the element
// directly, so booleans, numbers, arrays and objects arrive with their real
// types in every React version; events arrive as `on…` props; the server
// renders the tag with its attributes and the browser upgrades it.
import { createElement, forwardRef, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import './vs-card-tilt3-d.js';
import type { VsCardTilt3DElement } from './vs-card-tilt3-d.js';

export interface VsCardTilt3DProps extends Omit<HTMLAttributes<HTMLElement>, "variant" | "size" | "radius" | "image" | "media" | "subtitle" | "text" | "primaryAction" | "secondaryAction" | "interactive" | "glow" | "disabled" | "color"> {
  /** Variant · default "elevated" */
  variant?: "elevated" | "outlined" | "soft";
  /** Size · default "md" */
  size?: "sm" | "md" | "lg";
  /** Radius · default "squircle" */
  radius?: "none" | "subtle" | "rounded" | "pill" | "squircle";
  /** Image URL · default "https://vuesax.com/bg/202.webp" */
  image?: string;
  /** Media ratio · default "2/1" */
  media?: string;
  /** Subtitle · default "Motorsport · 3 min read" */
  subtitle?: string;
  /** Text · default "One long curve, taken at the very edge of grip." */
  text?: string;
  /** Primary action · default "Book now" */
  primaryAction?: string;
  /** Secondary action · default "Details" */
  secondaryAction?: string;
  /** Interactive · on by default — pass `false` to turn it off */
  interactive?: boolean;
  /** 3D tilt · on by default — pass `false` to turn it off */
  glow?: boolean;
  /** Disabled */
  disabled?: boolean;
  /** Color */
  color?: string;
  children?: ReactNode;
}

const OWN = ["variant","size","radius","image","media","subtitle","text","primaryAction","secondaryAction","interactive","glow","disabled","color"] as const;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const str = (v: unknown) => (v == null ? undefined : String(v));

/** Attribute values as the element reads them (undefined = attribute absent). */
function toAttributes(p: VsCardTilt3DProps): Record<string, string | undefined> {
  return {
    "variant": str(p["variant"]),
    "size": str(p["size"]),
    "radius": str(p["radius"]),
    "image": str(p["image"]),
    "media": str(p["media"]),
    "subtitle": str(p["subtitle"]),
    "text": str(p["text"]),
    "primary-action": str(p["primaryAction"]),
    "secondary-action": str(p["secondaryAction"]),
    "interactive": p["interactive"] === false ? undefined : '',
    "glow": p["glow"] === false ? undefined : '',
    "disabled": p["disabled"] ? '' : undefined,
    "color": str(p["color"]),
  };
}

export const VsCardTilt3D = forwardRef<VsCardTilt3DElement, VsCardTilt3DProps>(function VsCardTilt3D(props, ref) {
  const inner = useRef<VsCardTilt3DElement | null>(null);
  const setRef = useCallback((node: VsCardTilt3DElement | null) => {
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
    "vs-card-tilt3-d",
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

export default VsCardTilt3D;
