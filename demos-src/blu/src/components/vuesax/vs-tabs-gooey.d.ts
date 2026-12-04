// vs-tabs-gooey.d.ts — TypeScript types for <vs-tabs-gooey>. Generated from vs-tabs-gooey.js.
// Keep it next to vs-tabs-gooey.js: `import './vs-tabs-gooey.js'` picks it up, and
// document.querySelector('vs-tabs-gooey') comes back as a typed VsTabsGooeyElement.

/** Attributes of <vs-tabs-gooey> (write them on the tag, kebab-case). */
export interface VsTabsGooeyAttributes {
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
  block?: boolean | "true" | "false" | "";
  /** Disabled */
  disabled?: boolean | "true" | "false" | "";
  /** Color */
  color?: string;
}

/** Events <vs-tabs-gooey> dispatches (they bubble and cross shadow roots). */
export interface VsTabsGooeyEventMap {
  change: CustomEvent<{ index: any; value: any }>;
}

export interface VsTabsGooeyElement extends HTMLElement {
  /** Set as a DOM property, or as a JSON attribute (tabs='[…]'); the property wins. */
  tabs: Array<{ label?: any; value?: any; disabled?: any; [key: string]: any }>;
  /** Set as a DOM property (arrays/objects have no attribute form). */
  items: any[];
  addEventListener<K extends keyof VsTabsGooeyEventMap>(type: K, listener: (this: VsTabsGooeyElement, ev: VsTabsGooeyEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsTabsGooeyElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | AddEventListenerOptions): void;
  addEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions): void;
  removeEventListener<K extends keyof VsTabsGooeyEventMap>(type: K, listener: (this: VsTabsGooeyElement, ev: VsTabsGooeyEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener<K extends keyof HTMLElementEventMap>(type: K, listener: (this: VsTabsGooeyElement, ev: HTMLElementEventMap[K]) => any, options?: boolean | EventListenerOptions): void;
  removeEventListener(type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions): void;
}

declare global {
  interface HTMLElementTagNameMap {
    "vs-tabs-gooey": VsTabsGooeyElement;
  }
}
