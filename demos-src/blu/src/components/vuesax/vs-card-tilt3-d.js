// <vs-card-tilt3-d> — native Web Component. Port of VsCardTilt3D.vue (REWRITE,
// not a wrapper). Copy this file anywhere and use <vs-card-tilt3-d> in React,
// Svelte, Vue, or vanilla HTML. Standard customElements API — 0 deps.
//
// TILT effect: the card tilts in 3D toward the cursor (pointer-tracked via
// pointerenter/pointermove/pointerleave) with a parallax lift, then eases
// back to flat on leave. Tilt angles are written straight to the DOM as
// --rx/--ry (no reactive state on pointermove), rAF-coalesced — this is a
// bespoke pointer-tracked effect local to this component, NOT the shared
// proximity-glow engine, so this file needs no import from ./vs-fx.js.
//
// Content areas (media / header / default / footer) use native <slot> with
// fallback nodes appended inside each slot — the browser shows the fallback
// only when nothing is projected, mirroring the SFC's `<slot>...</slot>`
// default-content pattern. The shell is built ONCE in the constructor;
// attribute/slot changes only mutate classList/attributes/text in place.

const HTMLElement = globalThis.HTMLElement ?? class {}; // SSR: no DOM on the server

const MAX = 16; // deg (adaptado para BLU: antes 9)

const CSS = `
  :host { display: block; width: 100%; }
  .ctilt {
    --r: var(--ctrl-r-md, 12px);
    --pad: var(--card-pad-md, 18px);
    --gap: 8px;
    --rx: 0deg;
    --ry: 0deg;
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    width: 100%;
    /* centered island (see vs-card.js): max-width must not left-align the card */
    margin-inline: auto;
    text-align: left;
    font-family: inherit;
    color: var(--card-fg, var(--text, #ededed));
    border-radius: calc(var(--r, 12px) * var(--r-mult, 1));
    border: 1px solid var(--border, #2a2a2a);
    background: var(--bg-card, #111);
    transform-style: preserve-3d;
    transform: perspective(900px) rotateX(var(--rx)) rotateY(var(--ry)) scale(var(--zoom, 1));
    transition:
      transform 400ms cubic-bezier(0.22, 1, 0.36, 1),
      border-color 220ms cubic-bezier(0.22, 1, 0.36, 1);
  }
  .ctilt.is-active { --zoom: 1.05; transition: transform 90ms linear, border-color 220ms ease; }

  /* drop shadow lives on a pseudo-element and crossfades via opacity (cheaper
     than transitioning box-shadow: no shadow repaint every frame) */
  .ctilt::after {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    pointer-events: none;
    box-shadow: 0 24px 48px -24px rgba(0, 0, 0, 0.5);
    opacity: 0;
    transition: opacity 280ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  /* sizes — padding scale + the same max-width ladder as VsCard, so a wide
     container (the preview frame, a grid cell) caps the card instead of
     stretching it into a banner. */
  .ctilt--sm { --pad: var(--card-pad-sm, 14px); --r: var(--ctrl-r-sm, 10px); max-width: 320px; }
  .ctilt--md { --pad: var(--card-pad-md, 18px); --r: var(--ctrl-r-md, 12px); max-width: 380px; }
  .ctilt--lg { --pad: var(--card-pad-lg, 24px); --r: var(--ctrl-r-lg, 14px); max-width: 440px; }

  .ctilt--r-none { --r: 0px; }
  .ctilt--r-subtle { --r: 8px; }
  .ctilt--r-pill { --r: 28px; }
  @supports (corner-shape: squircle) {
    .ctilt--r-squircle { corner-shape: squircle; --r-mult: 1.7; }
  }

  .ctilt--elevated { background: var(--bg-card, #111); border-color: var(--border, #232323); }
  .ctilt--outlined { background: transparent; border-color: var(--border, #2a2a2a); }
  .ctilt--soft { background: var(--bg-elevated, rgba(255, 255, 255, 0.035)); border-color: transparent; }

  .ctilt--tilt.is-active {
    border-color: color-mix(in srgb, var(--ui-accent, #ededed) 40%, var(--border, #2a2a2a));
  }
  .ctilt--tilt.is-active::after { opacity: 1; }

  .ctilt--interactive {
    cursor: pointer;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }
  .ctilt--interactive:focus-visible { outline: 2px solid var(--ui-accent, #ededed); outline-offset: 2px; }

  .is-disabled { opacity: 0.5; pointer-events: none; }

  .ctilt__inner {
    position: relative;
    z-index: 0;
    display: flex;
    flex-direction: column;
    border-radius: inherit;
    overflow: clip;
    transform: translateZ(0.01px);
  }
  @supports (corner-shape: squircle) {
    .ctilt--r-squircle .ctilt__inner { corner-shape: squircle; }
  }

  .ctilt__media { position: relative; width: 100%; background: #0d0d0d; overflow: hidden; }
  .ctilt__media[hidden] { display: none; }
  .ctilt__img { width: 100%; height: 100%; object-fit: cover; display: block; }

  .ctilt__body { display: flex; flex-direction: column; gap: var(--gap); padding: var(--pad); }
  .ctilt__title { margin: 0; font-size: 16px; font-weight: 600; line-height: 1.3; color: var(--text, #ededed); }
  .ctilt__title[hidden] { display: none; }
  .ctilt__subtitle { margin: 0; font-size: 13px; color: var(--text-muted, #8a8a8a); }
  .ctilt__subtitle[hidden] { display: none; }
  .ctilt__text { font-size: 14px; line-height: 1.55; color: var(--text-secondary, #a8a8a8); }
  .ctilt__text[hidden] { display: none; }
  .ctilt__footer { display: flex; align-items: center; gap: 8px; margin-top: 4px; }
  .ctilt__footer[hidden] { display: none; }

  .ctilt__btn {
    height: 32px;
    padding: 0 12px;
    border-radius: var(--ctrl-r-sm, 10px);
    border: 1px solid transparent;
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
  }
  .ctilt__btn[hidden] { display: none; }
  .ctilt__btn--primary { background: var(--ui-accent, #ededed); color: var(--ui-accent-fg, #0b0b0b); }
  .ctilt__btn--ghost { background: transparent; color: var(--text, #ededed); border-color: var(--border, #2a2a2a); }
  .ctilt__btn:disabled { opacity: 0.5; cursor: not-allowed; }

  @media (prefers-reduced-motion: reduce) {
    .ctilt, .ctilt.is-active { transform: none; transition: border-color 200ms ease; }
    .ctilt::after { transition: none; }
  }
`;

// `color` — repaints the component's BASE color (white ink on dark, black on
// light) with any CSS color, by overriding the design tokens it reads on the
// host. Semantic tones are untouched: a tone class declares --accent on the
// element itself, which beats these inherited host tokens.
let vsBrandProbe;
function vsBrandRgb(value) {
  vsBrandProbe ||= document.createElement('canvas').getContext('2d');
  if (!vsBrandProbe) return null;
  vsBrandProbe.fillStyle = '#000';
  vsBrandProbe.fillStyle = value; // any CSS color → normalized #rrggbb / rgba()
  const s = vsBrandProbe.fillStyle;
  if (s.charAt(0) === '#') return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const m = s.match(/[\d.]+/g);
  return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : null;
}
const VS_BRAND_TOKENS = ['--ui-accent', '--inp-accent', '--btn-primary-bg', '--card-ink', '--ui-ring', '--inp-ring', '--fx-tint', '--ring', '--rip', '--ui-accent-fg', '--badge-solid-fg', '--btn-primary-fg', '--accent-fg', '--btn-primary-rip', '--btn-primary-glow', '--btn-primary-bg-hover', '--vs-color', '--vs-color-rgb', '--vs-color-fg'];
function vsApplyColor(host, value) {
  const rgb = value ? vsBrandRgb(String(value).trim()) : null;
  if (!rgb) { for (const t of VS_BRAND_TOKENS) host.style.removeProperty(t); return; }
  // relative luminance → the ink that stays legible ON the new fill
  const lin = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const lum = 0.2126 * lin(rgb[0]) + 0.7152 * lin(rgb[1]) + 0.0722 * lin(rgb[2]);
  const light = lum > 0.45;
  const fill = `rgb(${rgb[0]} ${rgb[1]} ${rgb[2]})`;
  const hover = rgb.map((c) => Math.round(light ? c * 0.92 : c + (255 - c) * 0.16));
  const set = (t, v) => host.style.setProperty(t, v);
  for (const t of ['--ui-accent', '--inp-accent', '--btn-primary-bg', '--card-ink']) set(t, fill);
  set('--btn-primary-bg-hover', `rgb(${hover[0]} ${hover[1]} ${hover[2]})`);
  for (const t of ['--ui-ring', '--inp-ring', '--fx-tint', '--ring', '--rip']) set(t, rgb.join(' '));
  for (const t of ['--ui-accent-fg', '--badge-solid-fg', '--btn-primary-fg', '--accent-fg']) set(t, light ? '#0b0b0b' : '#ffffff');
  for (const t of ['--btn-primary-rip', '--btn-primary-glow']) set(t, light ? '0 0 0' : '255 255 255');
  // opt-in handle: only exists while `color` is set, so a component can wire
  // its own base colour with var(--vs-color, <its default>) and stay untouched otherwise
  set('--vs-color', fill);
  set('--vs-color-rgb', rgb.join(' '));
  set('--vs-color-fg', light ? '#0b0b0b' : '#ffffff');
}

class VsCardTilt3D extends HTMLElement {
  static observedAttributes = ['variant', 'size', 'radius', 'image', 'media', 'title', 'subtitle', 'text',
    'primary-action', 'secondary-action', 'interactive', 'glow', 'disabled', 'color'];

  #root; #inner;
  #mediaWrap; #mediaSlot; #img;
  #headerSlot; #titleEl; #subtitleEl;
  #textWrap; #textSlot; #textFallback;
  #footerWrap; #footerSlot; #primaryBtn; #secondaryBtn;

  // pointer-tilt state — plain fields, not reactive; writes go straight to
  // the DOM (--rx/--ry) rAF-coalesced, matching the SFC's approach.
  #active = false;
  #rect = null;
  #raf = 0;
  #cx = 0;
  #cy = 0;

  // bound handlers as arrow-fn fields (private methods can't be reassigned)
  #onEnterHandler = (e) => this.#onEnter(e);
  #onMoveHandler = (e) => this.#onMove(e);
  #onLeaveHandler = (e) => this.#onLeave(e);
  #invalidateRectHandler = () => { this.#rect = null; };
  #flushHandler = () => this.#flush();

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = CSS;

    // Build the whole shell ONCE — attribute/slot changes only mutate
    // classList/attributes/text/hidden on these existing nodes.
    this.#root = document.createElement('div');
    this.#root.className = 'ctilt';

    this.#inner = document.createElement('div');
    this.#inner.className = 'ctilt__inner';

    // media: slot("media") with a fallback <img> (mirrors <slot name="media"><img .../></slot>)
    this.#mediaWrap = document.createElement('div');
    this.#mediaWrap.className = 'ctilt__media';
    this.#mediaSlot = document.createElement('slot');
    this.#mediaSlot.name = 'media';
    this.#img = document.createElement('img');
    this.#img.className = 'ctilt__img';
    this.#img.loading = 'lazy';
    this.#mediaSlot.appendChild(this.#img);
    this.#mediaWrap.appendChild(this.#mediaSlot);
    this.#mediaSlot.addEventListener('slotchange', () => this.#syncMediaVisibility());

    const body = document.createElement('div');
    body.className = 'ctilt__body';

    // header: slot("header") with fallback title/subtitle (mirrors <slot name="header">)
    this.#headerSlot = document.createElement('slot');
    this.#headerSlot.name = 'header';
    this.#titleEl = document.createElement('h3');
    this.#titleEl.className = 'ctilt__title';
    this.#subtitleEl = document.createElement('p');
    this.#subtitleEl.className = 'ctilt__subtitle';
    this.#headerSlot.append(this.#titleEl, this.#subtitleEl);

    // default slot with fallback text (mirrors <slot>{{ text }}</slot>)
    this.#textWrap = document.createElement('div');
    this.#textWrap.className = 'ctilt__text';
    this.#textSlot = document.createElement('slot');
    this.#textFallback = document.createTextNode('');
    this.#textSlot.appendChild(this.#textFallback);
    this.#textWrap.appendChild(this.#textSlot);
    this.#textSlot.addEventListener('slotchange', () => this.#syncTextVisibility());

    // footer: slot("footer") with fallback primary/secondary action buttons
    this.#footerWrap = document.createElement('div');
    this.#footerWrap.className = 'ctilt__footer';
    this.#footerSlot = document.createElement('slot');
    this.#footerSlot.name = 'footer';
    this.#primaryBtn = document.createElement('button');
    this.#primaryBtn.type = 'button';
    this.#primaryBtn.className = 'ctilt__btn ctilt__btn--primary';
    this.#secondaryBtn = document.createElement('button');
    this.#secondaryBtn.type = 'button';
    this.#secondaryBtn.className = 'ctilt__btn ctilt__btn--ghost';
    this.#footerSlot.append(this.#primaryBtn, this.#secondaryBtn);
    this.#footerWrap.appendChild(this.#footerSlot);
    this.#footerSlot.addEventListener('slotchange', () => this.#syncFooterVisibility());

    body.append(this.#headerSlot, this.#textWrap, this.#footerWrap);
    this.#inner.append(this.#mediaWrap, body);
    this.#root.append(this.#inner);
    root.append(style, this.#root);
  }

  connectedCallback() {

    vsApplyColor(this, this.getAttribute('color'));
    this.#root.addEventListener('pointerenter', this.#onEnterHandler);
    this.#root.addEventListener('pointermove', this.#onMoveHandler);
    this.#root.addEventListener('pointerleave', this.#onLeaveHandler);
    this.#sync();
  }

  disconnectedCallback() {
    this.#root.removeEventListener('pointerenter', this.#onEnterHandler);
    this.#root.removeEventListener('pointermove', this.#onMoveHandler);
    this.#root.removeEventListener('pointerleave', this.#onLeaveHandler);
    this.#detach();
  }

  attributeChangedCallback() {

    vsApplyColor(this, this.getAttribute('color')); if (this.#root) this.#sync(); }

  #sync() {
    const a = (n, d) => this.getAttribute(n) ?? d;
    const variant = a('variant', 'elevated');
    const size = a('size', 'md');
    const radius = a('radius', 'squircle');
    const interactive = this.hasAttribute('interactive');
    const glow = this.hasAttribute('glow'); // default true — gates the tilt effect
    const disabled = this.hasAttribute('disabled');

    this.#root.className =
      `ctilt ctilt--${variant} ctilt--${size} ctilt--r-${radius}` +
      (interactive ? ' ctilt--interactive' : '') +
      (glow ? ' ctilt--tilt' : '') +
      (disabled ? ' is-disabled' : '') +
      (this.#active ? ' is-active' : '');

    if (interactive) {
      this.#root.setAttribute('role', 'button');
      if (disabled) this.#root.removeAttribute('tabindex'); else this.#root.setAttribute('tabindex', '0');
      if (disabled) this.#root.setAttribute('aria-disabled', 'true'); else this.#root.removeAttribute('aria-disabled');
    } else {
      this.#root.removeAttribute('role');
      this.#root.removeAttribute('tabindex');
      this.#root.removeAttribute('aria-disabled');
    }

    const image = a('image', '');
    const title = a('title', 'Card title');
    this.#img.src = image;
    this.#img.alt = title;
    this.#syncMediaVisibility();

    this.#mediaWrap.style.aspectRatio = a('media', '16/9');

    this.#titleEl.textContent = title;
    this.#titleEl.hidden = !title;
    const subtitle = a('subtitle', '');
    this.#subtitleEl.textContent = subtitle;
    this.#subtitleEl.hidden = !subtitle;

    this.#textFallback.textContent = a('text', '');
    this.#syncTextVisibility();

    const primaryAction = a('primary-action', '');
    const secondaryAction = a('secondary-action', '');
    this.#primaryBtn.textContent = primaryAction;
    this.#primaryBtn.hidden = !primaryAction;
    this.#primaryBtn.disabled = disabled;
    this.#secondaryBtn.textContent = secondaryAction;
    this.#secondaryBtn.hidden = !secondaryAction;
    this.#secondaryBtn.disabled = disabled;
    this.#syncFooterVisibility();
  }

  // v-if="image || $slots.media" — show media block if the `image` attr is
  // set OR the caller projected real nodes into slot="media".
  #syncMediaVisibility() {
    const hasImage = !!this.getAttribute('image');
    const hasSlotted = this.#mediaSlot.assignedNodes({ flatten: true }).some((n) => n !== this.#img);
    this.#mediaWrap.hidden = !(hasImage || hasSlotted);
  }

  // v-if="text || $slots.default"
  #syncTextVisibility() {
    const hasText = !!this.getAttribute('text');
    const hasSlotted = this.#textSlot.assignedNodes({ flatten: true }).some((n) => n !== this.#textFallback);
    this.#textWrap.hidden = !(hasText || hasSlotted);
  }

  // v-if="$slots.footer || primaryAction || secondaryAction"
  #syncFooterVisibility() {
    const hasActions = !!this.getAttribute('primary-action') || !!this.getAttribute('secondary-action');
    const hasSlotted = this.#footerSlot.assignedNodes({ flatten: true }).some((n) => n !== this.#primaryBtn && n !== this.#secondaryBtn);
    this.#footerWrap.hidden = !(hasActions || hasSlotted);
  }

  // --- pointer-tracked 3D tilt (--rx/--ry written straight to the DOM,
  // rAF-coalesced; no rebuild, no reactive state) ---

  #onEnter() {
    this.#rect = null;
    window.addEventListener('scroll', this.#invalidateRectHandler, { passive: true, capture: true });
    window.addEventListener('resize', this.#invalidateRectHandler, { passive: true });
  }

  #onMove(e) {
    if (this.hasAttribute('disabled') || !this.hasAttribute('glow')) return;
    this.#cx = e.clientX;
    this.#cy = e.clientY;
    if (!this.#active) {
      this.#active = true;
      this.#root.classList.add('is-active');
    }
    if (!this.#raf) this.#raf = requestAnimationFrame(this.#flushHandler);
  }

  #flush() {
    this.#raf = 0;
    const el = this.#root;
    if (!el) return;
    if (!this.#rect) this.#rect = el.getBoundingClientRect();
    const px = (this.#cx - this.#rect.left) / this.#rect.width;
    const py = (this.#cy - this.#rect.top) / this.#rect.height;
    el.style.setProperty('--ry', `${(px - 0.5) * 2 * MAX}deg`);
    el.style.setProperty('--rx', `${-(py - 0.5) * 2 * MAX}deg`);
  }

  #detach() {
    window.removeEventListener('scroll', this.#invalidateRectHandler, { capture: true });
    window.removeEventListener('resize', this.#invalidateRectHandler);
    if (this.#raf) {
      cancelAnimationFrame(this.#raf);
      this.#raf = 0;
    }
    this.#rect = null;
  }

  #onLeave() {
    this.#active = false;
    this.#root.classList.remove('is-active');
    this.#detach();
    const el = this.#root;
    if (el) {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    }
  }
}

if (globalThis.customElements && !customElements.get('vs-card-tilt3-d')) customElements.define('vs-card-tilt3-d', VsCardTilt3D);
