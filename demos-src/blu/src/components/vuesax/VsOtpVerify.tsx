'use client';
// VsOtpVerify.tsx — React wrapper for <vs-otp-verify>. Generated from vs-otp-verify.js.
//
//   import { VsOtpVerify } from './VsOtpVerify';
//   <VsOtpVerify type="numeric" onStatus={(e) => console.log(e.detail)} />
//
// React 18 and 19, Next.js (App Router and Pages Router), Remix, Vite. Keep it
// next to vs-otp-verify.js and vs-otp-verify.d.ts. Props are written to the element
// directly, so booleans, numbers, arrays and objects arrive with their real
// types in every React version; events arrive as `on…` props; the server
// renders the tag with its attributes and the browser upgrades it.
import { createElement, forwardRef, useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import './vs-otp-verify.js';
import type { VsOtpVerifyElement, VsOtpVerifyEventMap } from './vs-otp-verify.js';

export interface VsOtpVerifyProps extends Omit<HTMLAttributes<HTMLElement>, "length" | "value" | "type" | "size" | "tone" | "color" | "disabled" | "autofocus" | "demo" | "status" | "expected" | "delay" | "stiffness" | "damping" | "onStatus"> {
  /** Length · default 6 */
  length?: number;
  /** Value */
  value?: string;
  /** Type · default "numeric" */
  type?: "numeric" | "alphanumeric";
  /** Size · default "md" */
  size?: "sm" | "md" | "lg";
  /** Tone · default "default" */
  tone?: "default" | "danger" | "warn" | "success";
  /** Color */
  color?: string;
  /** Disabled */
  disabled?: boolean;
  /** Autofocus */
  autofocus?: boolean;
  /** Idle demo */
  demo?: boolean;
  /** Status · default "idle" */
  status?: "idle" | "verifying" | "success" | "error";
  /** Expected code (client check) · default "482913" */
  expected?: string;
  /** Check delay (ms) · default 900 */
  delay?: number;
  /** Stiffness · default 260 */
  stiffness?: number;
  /** Damping · default 17 */
  damping?: number;
  onStatus?: (event: VsOtpVerifyEventMap["status"]) => void;
  children?: ReactNode;
}

const OWN = ["length","value","type","size","tone","color","disabled","autofocus","demo","status","expected","delay","stiffness","damping","onStatus"] as const;
const EVENTS = [["status","onStatus"]] as const;
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const str = (v: unknown) => (v == null ? undefined : String(v));

/** Attribute values as the element reads them (undefined = attribute absent). */
function toAttributes(p: VsOtpVerifyProps): Record<string, string | undefined> {
  return {
    "length": str(p["length"]),
    "value": str(p["value"]),
    "type": str(p["type"]),
    "size": str(p["size"]),
    "tone": str(p["tone"]),
    "color": str(p["color"]),
    "disabled": p["disabled"] ? '' : undefined,
    "autofocus": p["autofocus"] ? '' : undefined,
    "demo": p["demo"] ? '' : undefined,
    "status": str(p["status"]),
    "expected": str(p["expected"]),
    "delay": str(p["delay"]),
    "stiffness": str(p["stiffness"]),
    "damping": str(p["damping"]),
  };
}

export const VsOtpVerify = forwardRef<VsOtpVerifyElement, VsOtpVerifyProps>(function VsOtpVerify(props, ref) {
  const inner = useRef<VsOtpVerifyElement | null>(null);
  const setRef = useCallback((node: VsOtpVerifyElement | null) => {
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
    "vs-otp-verify",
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

export default VsOtpVerify;
