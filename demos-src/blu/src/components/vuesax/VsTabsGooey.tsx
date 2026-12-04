'use client';
// VsTabsGooey.tsx — React wrapper for <vs-tabs-gooey>. Generated from vs-tabs-gooey.js.
//
//   import { VsTabsGooey } from './VsTabsGooey';
//   <VsTabsGooey size="sm" tabs={tabs} onChange={(e) => console.log(e.detail)} />
//
// React 18 and 19, Next.js (App Router and Pages Router), Remix, Vite. Keep it
// next to vs-tabs-gooey.js and vs-tabs-gooey.d.ts. Props are written to the element
// directly, so booleans, numbers, arrays and objects arrive with their real
// types in every React version; events arrive as `on…` props; the server
// renders the tag with its attributes and the browser upgrades it.
import { createElement, forwardRef, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import './vs-tabs-gooey.js';
import type { VsTabsGooeyElement, VsTabsGooeyEventMap } from './vs-tabs-gooey.js';

export interface VsTabsGooeyProps extends Omit<HTMLAttributes<HTMLElement>, "active" | "value" | "size" | "radius" | "tone" | "block" | "disabled" | "color" | "tabs" | "items" | "onChange"> {
  active?: string;
  /** Active value · default "overview" */
  value?: string;
  /** Size · default "md" */
  size?: "sm" | "md" | "lg";
  /** Radius · default "pill" */
  radius?: "subtle" | "rounded" | "pill" | "squircle";
  /** Tone · default "default" */
  tone?: "default" | "danger" | "warn" | "success";
  /** Block (100%) */
  block?: boolean;
  /** Disabled */
  disabled?: boolean;
  /** Color */
  color?: string;
  /** Set as a DOM property, or as a JSON attribute (tabs='[…]'); the property wins. */
  tabs?: VsTabsGooeyElement["tabs"];
  /** Set as a DOM property (arrays/objects have no attribute form). */
  items?: VsTabsGooeyElement["items"];
  onChange?: (event: VsTabsGooeyEventMap["change"]) => void;
  children?: ReactNode;
}

const OWN = ["active","value","size","radius","tone","block","disabled","color","tabs","items","onChange"] as const;
const EVENTS = [["change","onChange"]] as const;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const str = (v: unknown) => (v == null ? undefined : String(v));

/** Attribute values as the element reads them (undefined = attribute absent). */
function toAttributes(p: VsTabsGooeyProps): Record<string, string | undefined> {
  return {
    "active": str(p["active"]),
    "value": str(p["value"]),
    "size": str(p["size"]),
    "radius": str(p["radius"]),
    "tone": str(p["tone"]),
    "block": p["block"] ? '' : undefined,
    "disabled": p["disabled"] ? '' : undefined,
    "color": str(p["color"]),
  };
}

export const VsTabsGooey = forwardRef<VsTabsGooeyElement, VsTabsGooeyProps>(function VsTabsGooey(props, ref) {
  const inner = useRef<VsTabsGooeyElement | null>(null);
  const setRef = useCallback((node: VsTabsGooeyElement | null) => {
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
  useIsoLayoutEffect(() => {
    if (inner.current && props["tabs"] !== undefined) inner.current["tabs"] = props["tabs"];
  }, [props["tabs"]]);
  useIsoLayoutEffect(() => {
    if (inner.current && props["items"] !== undefined) inner.current["items"] = props["items"];
  }, [props["items"]]);

  // listeners bound once; they always call the latest handler
  const latest = useRef(props);
  latest.current = props;
  useEffect(() => {
    const el = inner.current;
    if (!el) return;
    const off = EVENTS.map(([type, prop]) => {
      const fn = (e: Event) => (latest.current[prop] as unknown as ((e: Event) => void) | undefined)?.(e);
      el.addEventListener(type, fn);
      return () => el.removeEventListener(type, fn);
    });
    return () => off.forEach((f) => f());
  }, []);

  const rest: Record<string, unknown> = { ...props };
  for (const k of OWN) delete rest[k];
  delete rest.children;
  return createElement(
    "vs-tabs-gooey",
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

export default VsTabsGooey;
