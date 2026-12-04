// vs-input-strength.d.ts — TypeScript types for <vs-input-strength>. Generated from vs-input-strength.js.
// Keep it next to vs-input-strength.js: `import './vs-input-strength.js'` picks it up, and
// document.querySelector('vs-input-strength') comes back as a typed VsInputStrengthElement.

/** Attributes of <vs-input-strength> (write them on the tag, kebab-case). */
export interface VsInputStrengthAttributes {
  /** Value */
  value?: string;
  /** Label · default "Password" */
  label?: string;
  /** Placeholder · default "Create a password" */
  placeholder?: string;
  /** Min length · default 8 */
  "min-length"?: number | string;
  /** Rules checklist · on by default — pass `false` to turn it off */
  rules?: boolean | "true" | "false" | "";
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
  disabled?: boolean | "true" | "false" | "";
  /** Block (100%) */
  block?: boolean | "true" | "false" | "";
  /** Glow · on by default — pass `false` to turn it off */
  glow?: boolean | "true" | "false" | "";
  /** Demo loop */
  demo?: boolean | "true" | "false" | "";
}

/** Events <vs-input-strength> dispatches (they bubble and cross shadow roots). */
export interface VsInputStrengthEventMap {
}

export interface VsInputStrengthElement extends HTMLElement {
  addEventListener<K extends keyof VsInputStrengthEventMap>(type: K, listener: (this: VsInputStrengthElement, ev: VsInputStrengthEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsInputStrengthElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof VsInputStrengthEventMap>(type: K, listener: (this: VsInputStrengthElement, ev: VsInputStrengthEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsInputStrengthElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "vs-input-strength": VsInputStrengthElement;
  }
}
