// vs-anim-scroll-reveal-text.d.ts — TypeScript types for <vs-anim-scroll-reveal-text>. Generated from vs-anim-scroll-reveal-text.js.
// Keep it next to vs-anim-scroll-reveal-text.js: `import './vs-anim-scroll-reveal-text.js'` picks it up, and
// document.querySelector('vs-anim-scroll-reveal-text') comes back as a typed VsAnimScrollRevealTextElement.

/** Attributes of <vs-anim-scroll-reveal-text> (write them on the tag, kebab-case). */
export interface VsAnimScrollRevealTextAttributes {
  /** Text · default "We design and build digital products that feel effortless, move with intention and reveal themselves exactly when you need them." */
  text?: string;
  /** Font size · default 34 */
  "font-size"?: number | string;
  /** Font weight · default 600 */
  "font-weight"?: number | string;
  /** Revealed color · default "#f4f2ff" */
  "active-color"?: string;
  /** Dim color · default "#f4f2ff" */
  "dim-color"?: string;
  /** Dim opacity · default 0.16 */
  "dim-opacity"?: number | string;
  /** Dim blur (px) · default 6 */
  blur?: number | string;
  /** Window per word · default 2.2 */
  stagger?: number | string;
  /** Background color · default "#0b0a1a" */
  "bg-color"?: string;
  /** Border radius · default 20 */
  "border-radius"?: number | string;
  /** Theme · default "auto" */
  theme?: "auto" | "light" | "dark";
}

/** Events <vs-anim-scroll-reveal-text> dispatches (they bubble and cross shadow roots). */
export interface VsAnimScrollRevealTextEventMap {
}

export interface VsAnimScrollRevealTextElement extends HTMLElement {
  addEventListener<K extends keyof VsAnimScrollRevealTextEventMap>(type: K, listener: (this: VsAnimScrollRevealTextElement, ev: VsAnimScrollRevealTextEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsAnimScrollRevealTextElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof VsAnimScrollRevealTextEventMap>(type: K, listener: (this: VsAnimScrollRevealTextElement, ev: VsAnimScrollRevealTextEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsAnimScrollRevealTextElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "vs-anim-scroll-reveal-text": VsAnimScrollRevealTextElement;
  }
}
