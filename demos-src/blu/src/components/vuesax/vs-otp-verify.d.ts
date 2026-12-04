// vs-otp-verify.d.ts — TypeScript types for <vs-otp-verify>. Generated from vs-otp-verify.js.
// Keep it next to vs-otp-verify.js: `import './vs-otp-verify.js'` picks it up, and
// document.querySelector('vs-otp-verify') comes back as a typed VsOtpVerifyElement.

/** Attributes of <vs-otp-verify> (write them on the tag, kebab-case). */
export interface VsOtpVerifyAttributes {
  /** Length · default 6 */
  length?: number | string;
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
  disabled?: boolean | "true" | "false" | "";
  /** Autofocus */
  autofocus?: boolean | "true" | "false" | "";
  /** Idle demo */
  demo?: boolean | "true" | "false" | "";
  /** Status · default "idle" */
  status?: "idle" | "verifying" | "success" | "error";
  /** Expected code (client check) · default "482913" */
  expected?: string;
  /** Check delay (ms) · default 900 */
  delay?: number | string;
  /** Stiffness · default 260 */
  stiffness?: number | string;
  /** Damping · default 17 */
  damping?: number | string;
}

/** Events <vs-otp-verify> dispatches (they bubble and cross shadow roots). */
export interface VsOtpVerifyEventMap {
  status: CustomEvent<{ status: any; value: any }>;
}

export interface VsOtpVerifyElement extends HTMLElement {
  addEventListener<K extends keyof VsOtpVerifyEventMap>(type: K, listener: (this: VsOtpVerifyElement, ev: VsOtpVerifyEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsOtpVerifyElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof VsOtpVerifyEventMap>(type: K, listener: (this: VsOtpVerifyElement, ev: VsOtpVerifyEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsOtpVerifyElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "vs-otp-verify": VsOtpVerifyElement;
  }
}
