// vs-card-tilt3-d.d.ts — TypeScript types for <vs-card-tilt3-d>. Generated from vs-card-tilt3-d.js.
// Keep it next to vs-card-tilt3-d.js: `import './vs-card-tilt3-d.js'` picks it up, and
// document.querySelector('vs-card-tilt3-d') comes back as a typed VsCardTilt3DElement.

/** Attributes of <vs-card-tilt3-d> (write them on the tag, kebab-case). */
export interface VsCardTilt3DAttributes {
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
  "primary-action"?: string;
  /** Secondary action · default "Details" */
  "secondary-action"?: string;
  /** Interactive · on by default — pass `false` to turn it off */
  interactive?: boolean | "true" | "false" | "";
  /** 3D tilt · on by default — pass `false` to turn it off */
  glow?: boolean | "true" | "false" | "";
  /** Disabled */
  disabled?: boolean | "true" | "false" | "";
  /** Color */
  color?: string;
}

/** Events <vs-card-tilt3-d> dispatches (they bubble and cross shadow roots). */
export interface VsCardTilt3DEventMap {
}

export interface VsCardTilt3DElement extends HTMLElement {
  addEventListener<K extends keyof VsCardTilt3DEventMap>(type: K, listener: (this: VsCardTilt3DElement, ev: VsCardTilt3DEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsCardTilt3DElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof VsCardTilt3DEventMap>(type: K, listener: (this: VsCardTilt3DElement, ev: VsCardTilt3DEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsCardTilt3DElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "vs-card-tilt3-d": VsCardTilt3DElement;
  }
}
