'use client';
// VsButtonAsync.tsx — React wrapper for <vs-button-async>. Generated from vs-button-async.js.
//
//   import { VsButtonAsync } from './VsButtonAsync';
//   <VsButtonAsync state="idle" onAction={(e) => console.log(e.detail)} />
//
// React 18 and 19, Next.js (App Router and Pages Router), Remix, Vite. Keep it
// next to vs-button-async.js and vs-button-async.d.ts. Props are written to the element
// directly, so booleans, numbers, arrays and objects arrive with their real
// types in every React version; events arrive as `on…` props; the server
// renders the tag with its attributes and the browser upgrades it.
import { createElement, forwardRef, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import './vs-button-async.js';
import type { VsButtonAsyncElement, VsButtonAsyncEventMap } from './vs-button-async.js';

export interface VsButtonAsyncProps extends Omit<HTMLAttributes<HTMLElement>, "label" | "loadingLabel" | "successLabel" | "errorLabel" | "state" | "simulate" | "duration" | "variant" | "size" | "radius" | "tone" | "color" | "block" | "disabled" | "demo" | "onAction" | "onSuccess" | "onError"> {
  /** Label · default "Save changes" */
  label?: string;
  /** Loading label · default "Saving" */
  loadingLabel?: string;
  /** Success label · default "Saved" */
  successLabel?: string;
  /** Error label · default "Retry" */
  errorLabel?: string;
  /** State · default "idle" */
  state?: "idle" | "loading" | "success" | "error";
  /** Simulated result · default "success" */
  simulate?: "success" | "error" | "alternate";
  /** Success hold (ms) · default 1800 */
  duration?: number;
  /** Variant · default "solid" */
  variant?: "solid" | "soft" | "ghost";
  /** Size · default "md" */
  size?: "sm" | "md" | "lg";
  /** Radius · default "rounded" */
  radius?: "none" | "subtle" | "rounded" | "pill" | "squircle";
  /** Tone · default "default" */
  tone?: "default" | "danger" | "warn" | "success";
  /** Color */
  color?: string;
  /** Block */
  block?: boolean;
  /** Disabled */
  disabled?: boolean;
  /** Demo loop */
  demo?: boolean;
  onAction?: (event: VsButtonAsyncEventMap["action"]) => void;
  onSuccess?: (event: VsButtonAsyncEventMap["success"]) => void;
  onError?: (event: VsButtonAsyncEventMap["error"]) => void;
  children?: ReactNode;
}

const OWN = ["label","loadingLabel","successLabel","errorLabel","state","simulate","duration","variant","size","radius","tone","color","block","disabled","demo","onAction","onSuccess","onError"] as const;
const EVENTS = [["action","onAction"],["success","onSuccess"],["error","onError"]] as const;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const str = (v: unknown) => (v == null ? undefined : String(v));

/** Attribute values as the element reads them (undefined = attribute absent). */
function toAttributes(p: VsButtonAsyncProps): Record<string, string | undefined> {
  return {
    "label": str(p["label"]),
    "loading-label": str(p["loadingLabel"]),
    "success-label": str(p["successLabel"]),
    "error-label": str(p["errorLabel"]),
    "state": str(p["state"]),
    "simulate": str(p["simulate"]),
    "duration": str(p["duration"]),
    "variant": str(p["variant"]),
    "size": str(p["size"]),
    "radius": str(p["radius"]),
    "tone": str(p["tone"]),
    "color": str(p["color"]),
    "block": p["block"] ? '' : undefined,
    "disabled": p["disabled"] ? '' : undefined,
    "demo": p["demo"] ? '' : undefined,
  };
}

export const VsButtonAsync = forwardRef<VsButtonAsyncElement, VsButtonAsyncProps>(function VsButtonAsync(props, ref) {
  const inner = useRef<VsButtonAsyncElement | null>(null);
  const setRef = useCallback((node: VsButtonAsyncElement | null) => {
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
    "vs-button-async",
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

export default VsButtonAsync;
