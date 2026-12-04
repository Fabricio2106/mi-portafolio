// vs-button-async.d.ts — TypeScript types for <vs-button-async>. Generated from vs-button-async.js.
// Keep it next to vs-button-async.js: `import './vs-button-async.js'` picks it up, and
// document.querySelector('vs-button-async') comes back as a typed VsButtonAsyncElement.

/** Attributes of <vs-button-async> (write them on the tag, kebab-case). */
export interface VsButtonAsyncAttributes {
  /** Label · default "Save changes" */
  label?: string;
  /** Loading label · default "Saving" */
  "loading-label"?: string;
  /** Success label · default "Saved" */
  "success-label"?: string;
  /** Error label · default "Retry" */
  "error-label"?: string;
  /** State · default "idle" */
  state?: "idle" | "loading" | "success" | "error";
  /** Simulated result · default "success" */
  simulate?: "success" | "error" | "alternate";
  /** Success hold (ms) · default 1800 */
  duration?: number | string;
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
  block?: boolean | "true" | "false" | "";
  /** Disabled */
  disabled?: boolean | "true" | "false" | "";
  /** Demo loop */
  demo?: boolean | "true" | "false" | "";
}

/** Events <vs-button-async> dispatches (they bubble and cross shadow roots). */
export interface VsButtonAsyncEventMap {
  action: CustomEvent<any>;
  success: CustomEvent<any>;
  error: CustomEvent<any>;
}

export interface VsButtonAsyncElement extends HTMLElement {
  addEventListener<K extends keyof VsButtonAsyncEventMap>(type: K, listener: (this: VsButtonAsyncElement, ev: VsButtonAsyncEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsButtonAsyncElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof VsButtonAsyncEventMap>(type: K, listener: (this: VsButtonAsyncElement, ev: VsButtonAsyncEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsButtonAsyncElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "vs-button-async": VsButtonAsyncElement;
  }
}
