'use client';
// VsInputStrength.tsx — React wrapper for <vs-input-strength>. Generated from vs-input-strength.js.
//
//   import { VsInputStrength } from './VsInputStrength';
//   <VsInputStrength size="sm" />
//
// React 18 and 19, Next.js (App Router and Pages Router), Remix, Vite. Keep it
// next to vs-input-strength.js and vs-input-strength.d.ts. Props are written to the element
// directly, so booleans, numbers, arrays and objects arrive with their real
// types in every React version; events arrive as `on…` props; the server
// renders the tag with its attributes and the browser upgrades it.
import { createElement, forwardRef, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import './vs-input-strength.js';
import type { VsInputStrengthElement } from './vs-input-strength.js';

export interface VsInputStrengthProps extends Omit<HTMLAttributes<HTMLElement>, "value" | "label" | "placeholder" | "minLength" | "rules" | "name" | "size" | "radius" | "tone" | "color" | "disabled" | "block" | "glow" | "demo"> {
  /** Value */
  value?: string;
  /** Label · default "Password" */
  label?: string;
  /** Placeholder · default "Create a password" */
  placeholder?: string;
  /** Min length · default 8 */
  minLength?: number;
  /** Rules checklist · on by default — pass `false` to turn it off */
  rules?: boolean;
  name?: string;
  /** Size · default "md" */
  size?: "sm" | "md" | "lg";
  /** Radius · default "squircle" */
  radius?: "none" | "subtle" | "rounded" | "pill" | "squircle";
  /** Tone · default "default" */
  tone?: "default" | "danger" | "warn" | "success";
  /** Color */
  color?: string;
  /** Disabled */
  disabled?: boolean;
  /** Block (100%) */
  block?: boolean;
  /** Glow · on by default — pass `false` to turn it off */
  glow?: boolean;
  /** Demo loop */
  demo?: boolean;
  children?: ReactNode;
}

const OWN = ["value","label","placeholder","minLength","rules","name","size","radius","tone","color","disabled","block","glow","demo"] as const;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const str = (v: unknown) => (v == null ? undefined : String(v));

/** Attribute values as the element reads them (undefined = attribute absent). */
function toAttributes(p: VsInputStrengthProps): Record<string, string | undefined> {
  return {
    "value": str(p["value"]),
    "label": str(p["label"]),
    "placeholder": str(p["placeholder"]),
    "min-length": str(p["minLength"]),
    "rules": p["rules"] === false ? undefined : '',
    "name": str(p["name"]),
    "size": str(p["size"]),
    "radius": str(p["radius"]),
    "tone": str(p["tone"]),
    "color": str(p["color"]),
    "disabled": p["disabled"] ? '' : undefined,
    "block": p["block"] ? '' : undefined,
    "glow": p["glow"] === false ? undefined : '',
    "demo": p["demo"] ? '' : undefined,
  };
}

export const VsInputStrength = forwardRef<VsInputStrengthElement, VsInputStrengthProps>(function VsInputStrength(props, ref) {
  const inner = useRef<VsInputStrengthElement | null>(null);
  const setRef = useCallback((node: VsInputStrengthElement | null) => {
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
    "vs-input-strength",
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

export default VsInputStrength;
