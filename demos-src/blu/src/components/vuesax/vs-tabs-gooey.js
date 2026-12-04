// <vs-tabs-gooey> — native Web Component. ZERO dependencies. Copy this one
// file, then use <vs-tabs-gooey> anywhere: React, Svelte, Vue, vanilla.
// Standard customElements API — no framework, no runtime.
//
// A REWRITE of VsTabsGooey.vue (not a wrapper). The SFC's distinct effect is a
// single persistent "liquid" indicator that, on selection, briefly STRETCHES
// across the union of the old + new tab rects then collapses onto the target
// (double-rAF) — reads as a gooey blob sliding/melting between tabs, not a
// hard jump. This port realizes that exact algorithm imperatively. The labels
// carry the same cursor-proximity glow as <vs-tabs>: a radial focus clipped to
// each inactive tab's glyphs, so the cursor reads as a light sweeping the row.
//
// The shell (tablist wrapper + list + persistent indicator span) is built
// ONCE; only tab <button> nodes are rebuilt when the `tabs` array changes.
// Selecting a tab just reflects the `active` attribute — attributeChangedCallback
// re-runs the (idempotent) reconciler, which toggles classes in place and
// schedules the indicator move, so no animation is ever restarted by an
// unrelated update.

const HTMLElement = globalThis.HTMLElement ?? class {}; // SSR: no DOM on the server

// A property set before this element was defined — by Vue, Svelte or React
// before the script ran, or by any code that got to the element first — lands
// as an own property that hides the class setter, and the component never sees
// it. Each connect hands such properties back to the setter.
const vsUpgradeProps = (el, keys) => {
  for (const k of keys) {
    if (!Object.prototype.hasOwnProperty.call(el, k)) continue;
    const v = el[k];
    delete el[k];
    el[k] = v;
  }
};

// The JSON attribute twin of a data property: <vs-x items='[{"label":"Home"}]'> feeds the SAME
// setter as `el.items = […]` (parsed in try/catch; bad JSON keeps what is showing; empty or removed
// puts the built-in sample back). A property assigned from code always wins over the attribute, and
// the attribute is applied after connectedCallback. Called once after the class body.
const vsDataAttrs = (Cls, names, aliases = []) => {
  const P = Cls.prototype;
  const seen = new WeakMap();
  const st = (el) => seen.get(el) || (seen.set(el, { prop: {}, raw: {}, def: {}, live: false, busy: false }), seen.get(el));
  const find = (n) => { for (let o = P; o; o = Object.getPrototypeOf(o)) { const d = Object.getOwnPropertyDescriptor(o, n); if (d) return d; } };
  const J = (v) => { try { return JSON.stringify(v); } catch { return ''; } };
  const apply = (el, n) => {
    const s = st(el);
    const raw = el.getAttribute(n) || '';
    if (s.prop[n] || raw === (s.raw[n] || '')) return;
    let v = null;
    if (raw.trim()) {
      try { v = JSON.parse(raw); } catch { s.raw[n] = raw; return; }
      if (typeof v !== 'object') v = null;
    }
    if (!(n in s.def)) s.def[n] = el[n];
    s.raw[n] = raw;
    s.busy = true;
    try {
      el[n] = v;
      if (v === null && J(el[n]) !== J(s.def[n])) el[n] = s.def[n];
    } finally { s.busy = false; }
  };
  const wrap = (n, key) => {
    const d = find(n);
    if (d && d.set) Object.defineProperty(P, n, { ...d, set(v) { const s = st(this); if (!s.busy) s.prop[key] = true; d.set.call(this, v); } });
  };
  names.forEach((n) => wrap(n, n));
  aliases.forEach((n) => wrap(n, names[0])); // other spellings of the same property (`links` for `items`)
  const obs = Cls.observedAttributes || [];
  Cls.observedAttributes = [...obs, ...names.filter((n) => !obs.includes(n))];
  const changed = P.attributeChangedCallback;
  P.attributeChangedCallback = function (name, ...rest) {
    if (!names.includes(name)) return changed && changed.call(this, name, ...rest);
    if (st(this).live) apply(this, name);
  };
  const connected = P.connectedCallback;
  P.connectedCallback = function (...rest) {
    if (connected) connected.apply(this, rest);
    st(this).live = true;
    for (const n of names) apply(this, n);
  };
};

const DEFAULT_TABS = [
  { label: 'Overview', value: 'overview' },
  { label: 'Activity', value: 'activity' },
  { label: 'Settings', value: 'settings' },
  { label: 'Members', value: 'members', disabled: true },
];

// Reach of the cursor's light on an inactive tab, in px — same as <vs-tabs>.
const GLOW_RADIUS = 96;

// Scoped CSS — pasted verbatim from VsTabsGooey.vue's <style scoped> (:host
// display rule added; `:deep(svg)` swapped for a plain selector since a real
// Shadow DOM already scopes the innerHTML-injected icon markup, no :deep needed).
const CSS = `
  :host { display: inline-flex; max-width: 100%; }
.tbg {
  --fs: var(--ctrl-fs-md, 14px);
  --h: var(--ctrl-h-md, 40px);
  --pad: 5px;
  --gap: 2px;
  --tab-px: 16px;
  --r: var(--ctrl-r-md, 12px);
  --tr: calc(var(--h) / 2);
  --acc: var(--inp-accent, #ededed);
  --acc-on: var(--bg, #0a0a0a);
  display: inline-flex;
  font-family: inherit;
  font-size: var(--fs);
  max-width: 100%;
}
.tbg--block { display: flex; width: 100%; }
.tbg--sm { --fs: var(--ctrl-fs-sm, 13px); --h: var(--ctrl-h-sm, 32px); --tab-px: 13px; --r: var(--ctrl-r-sm, 10px); }
.tbg--lg { --fs: var(--ctrl-fs-lg, 15px); --h: var(--ctrl-h-lg, 48px); --tab-px: 20px; --r: var(--ctrl-r-lg, 14px); }

.tbg__list {
  position: relative;
  display: inline-flex;
  gap: var(--gap);
  padding: var(--pad);
  width: 100%;
  border-radius: calc(var(--tr) + var(--pad));
  background: var(--bg-elevated, #111);
  border: 1px solid var(--border, #2a2a2a);
  /* More tabs than the box can hold become a rail: the goo blob slides along a
     single row, so wrapping would strand it. Scrolling inside the capsule keeps
     the blob and the row in the same coordinate space. */
  max-width: 100%;
  overflow-x: auto;
  scrollbar-width: none;
}
.tbg__list::-webkit-scrollbar { display: none; }
.tbg--r-subtle { --tr: 8px; }
.tbg--r-rounded { --tr: var(--r); }
@supports (corner-shape: squircle) {
  .tbg--r-squircle .tbg__list,
  .tbg--r-squircle .tbg__ind,
  .tbg--r-squircle .tbg__tab { corner-shape: squircle; --tr: calc(var(--r) * 1.7); }
}

/* the liquid indicator: transitions x + width with a springy ease so the
   union-stretch → collapse reads as a gooey blob */
.tbg__ind {
  position: absolute;
  top: var(--pad);
  left: 0;
  height: var(--h);
  border-radius: var(--tr);
  background: var(--acc);
  opacity: 0;
  z-index: 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.28);
  transition:
    transform 460ms cubic-bezier(0.5, 1.5, 0.5, 1),
    width 460ms cubic-bezier(0.5, 1.5, 0.5, 1),
    opacity 200ms ease;
}
.tbg__ind.is-ready { opacity: 1; }

.tbg__tab {
  position: relative;
  z-index: 1;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: var(--h);
  padding: 0 var(--tab-px);
  border: 0;
  /* proximity glow (see #paintGlow): a radial focus clipped to the glyphs, so the
     letters under the cursor brighten and the distant ones stay muted. --lit is
     the 0..1 nearness the script writes alongside the position — the gradient
     reads --mx/--my, --lit is what lets a consumer hang more on the effect. */
  --lit: 0;
  --mx: 50%;
  --my: 50%;
  color: var(--text-muted, #8a8a8a);
  background: radial-gradient(
    140px circle at var(--mx) var(--my),
    var(--text, #ededed),
    var(--text, #ededed) 25%,
    var(--text-muted, #8a8a8a) 100%
  );
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  font: inherit;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  border-radius: var(--tr);
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: color 260ms ease, -webkit-text-fill-color 260ms ease;
}
.tbg--block .tbg__tab { flex: 1 1 0; }
/* The active label rides the blob in the accent's ink, and a disabled one is
   simply out: both drop the gradient, or the clip would paint over them. */
.tbg__tab.is-active {
  background: none;
  color: var(--acc-on);
  -webkit-text-fill-color: var(--acc-on);
}
.tbg__tab:disabled {
  opacity: 0.4;
  cursor: not-allowed;
  background: none;
  -webkit-text-fill-color: var(--text-muted, #8a8a8a);
}
.tbg__icon { display: inline-flex; }
.tbg__icon svg { width: 18px; height: 18px; display: block; }

/* tones */
.tbg--t-danger { --acc: #e5484d; --acc-on: #fff; }
.tbg--t-warn { --acc: #f5a623; --acc-on: #1a1206; }
.tbg--t-success { --acc: #30a46c; --acc-on: #fff; }

.is-disabled { opacity: 0.55; pointer-events: none; }

@media (prefers-reduced-motion: reduce) {
  .tbg__ind { transition: opacity 200ms ease; }
  .tbg__tab { transition: none; }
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

// Native-form parity for a value control — the contract every framework
// already speaks to an <input>:
// - Vue's v-model on a custom element listens to `input` and reads el.value,
//   so a control that only announces `change` mirrors it as `input`.
// - A <form> only submits, resets and disables form-associated elements: the
//   value goes to the form through ElementInternals (submitted under `name`),
//   reset restores the first value it had, and a disabled <fieldset> disables it.
const vsForm = new WeakMap();
const vsFormValue = (v) => (v == null || v === false ? null : Array.isArray(v) ? v.join(',') : typeof v === 'object' ? JSON.stringify(v) : String(v));
const vsFormInit = (el, mirrorInput) => {
  let internals = null;
  try { internals = el.attachInternals?.() ?? null; } catch { /* already attached elsewhere */ }
  const st = { internals, initial: undefined, seeded: false, ownDisabled: false };
  vsForm.set(el, st);
  const sync = () => { try { st.internals?.setFormValue(vsFormValue(el.value)); } catch { /* not form-associated */ } };
  st.sync = sync;
  el.addEventListener('input', sync);
  el.addEventListener('change', (e) => {
    sync();
    if (mirrorInput && e.target === el && !(e instanceof InputEvent)) el.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  });
};
const vsFormConnected = (el) => {
  const st = vsForm.get(el);
  if (!st) return;
  if (!st.seeded) { st.seeded = true; try { st.initial = el.value; } catch { /* no value yet */ } }
  st.sync();
};
const vsFormReset = (el) => {
  const st = vsForm.get(el);
  if (st && st.seeded) { el.value = st.initial; st.sync(); }
};
// The component reads its own `disabled` attribute, so a disabled <fieldset>
// lends it one. Once lent, the element stays disabled by that attribute and the
// browser never calls back when the fieldset comes back on — so the fieldsets
// are watched and the loan is returned as soon as none of them is disabled.
const vsFormDisabled = (el, disabled) => {
  const st = vsForm.get(el);
  if (!st || !disabled || el.hasAttribute('disabled')) return;
  st.ownDisabled = true;
  el.setAttribute('disabled', '');
  const fieldsets = [];
  for (let n = el.parentElement; n; n = n.parentElement) if (n.localName === 'fieldset') fieldsets.push(n);
  st.watch?.disconnect();
  st.watch = new MutationObserver(() => {
    if (fieldsets.some((f) => f.disabled) && el.isConnected) return;
    st.watch.disconnect(); st.watch = null;
    if (st.ownDisabled) { st.ownDisabled = false; el.removeAttribute('disabled'); }
  });
  for (const f of fieldsets) st.watch.observe(f, { attributes: true, attributeFilter: ['disabled'] });
};

class VsTabsGooey extends HTMLElement {
  static formAssociated = true;
  formResetCallback() { vsFormReset(this); }
  formDisabledCallback(disabled) { vsFormDisabled(this, disabled); }
  static observedAttributes = ['active', 'value', 'size', 'radius', 'tone', 'block', 'disabled', 'color', 'tabs'];

  #root; #list; #ind;
  #tabBtns = [];          // persistent per-tab buttons, rebuilt only when the array changes
  #tabsProp = null;       // tabs array via property setter (`tabs`/`items`)
  #builtFor = null;       // reference to the array #tabBtns was built from
  #cur = '';              // current active value
  #geoX = 0; #geoW = 0; #geoReady = false; // indicator geometry state (mirrors ind reactive)
  #raf = 0;               // coalesces measure/move into one frame
  #stretchRaf1 = 0; #stretchRaf2 = 0; // double-rAF collapse of the union-stretch
  #ro = null;
  #glowRaf = 0;           // batches the proximity-glow repaint into one frame
  #lastEvt = null;        // last pointermove, replayed after an active change
  #onPointerMove;         // bound window pointermove handler (proximity glow)

  constructor() {
    super();
    vsFormInit(this, true);
    const shadow = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = CSS;

    // Build the shell ONCE — only tab-button nodes are (re)built imperatively.
    this.#root = document.createElement('div');
    this.#root.className = 'tbg';
    this.#root.setAttribute('role', 'tablist');
    this.#root.addEventListener('keydown', (e) => this.#onKeydown(e));

    this.#list = document.createElement('div');
    this.#list.className = 'tbg__list';

    this.#ind = document.createElement('span');
    this.#ind.className = 'tbg__ind';
    this.#ind.setAttribute('aria-hidden', 'true');
    this.#list.appendChild(this.#ind); // tab buttons are appended after it

    this.#root.appendChild(this.#list);
    shadow.append(style, this.#root);

    this.#onPointerMove = (e) => this.#handlePointerMove(e);
  }

  connectedCallback() {
    vsFormConnected(this);
    vsUpgradeProps(this, ['tabs', 'items', 'active', 'value']);

    vsApplyColor(this, this.getAttribute('color'));
    this.#ensureTabs();
    this.#sync(true);
    if (typeof ResizeObserver !== 'undefined') {
      this.#ro = new ResizeObserver(() => this.#schedule(false));
      this.#ro.observe(this.#list);
    }
    window.addEventListener('pointermove', this.#onPointerMove, { passive: true });
  }
  disconnectedCallback() {
    this.#ro?.disconnect();
    this.#ro = null;
    window.removeEventListener('pointermove', this.#onPointerMove);
    if (this.#raf) cancelAnimationFrame(this.#raf);
    if (this.#stretchRaf1) cancelAnimationFrame(this.#stretchRaf1);
    if (this.#stretchRaf2) cancelAnimationFrame(this.#stretchRaf2);
    if (this.#glowRaf) cancelAnimationFrame(this.#glowRaf);
    this.#raf = this.#stretchRaf1 = this.#stretchRaf2 = this.#glowRaf = 0;
  }
  attributeChangedCallback() {
    vsApplyColor(this, this.getAttribute('color'));
    if (!this.#root) return;
    this.#ensureTabs();
    this.#sync(false);
  }

  // ── tabs array — PROPERTY, not an attribute (`items` kept as an alias) ──────
  set tabs(v) {
    this.#tabsProp = Array.isArray(v) && v.length ? v : null;
    if (this.#root) { this.#ensureTabs(); this.#sync(false); }
  }
  get tabs() { return this.#tabsProp ?? DEFAULT_TABS; }
  set items(v) { this.tabs = v; }
  get items() { return this.tabs; }

  // ── active value — reflected attribute (also accepts `value`) ───────────────
  get active() { return this.#cur || this.tabs[0]?.value || ''; }
  set active(v) { this.setAttribute('active', String(v)); }
  get value() { return this.active; }
  set value(v) { this.active = v; }

  #bool(name, def) {
    if (!this.hasAttribute(name)) return def;
    const v = this.getAttribute(name);
    return v !== 'false' && v !== '0';
  }

  // rebuild tab NODES only when the underlying array reference changes
  #ensureTabs() {
    const list = this.tabs;
    if (list === this.#builtFor) return;
    this.#builtFor = list;
    this.#buildTabs(list);
  }

  #buildTabs(list) {
    for (const btn of this.#tabBtns) btn.remove();
    this.#tabBtns = [];
    list.forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tbg__tab';
      btn.setAttribute('role', 'tab');
      btn.__item = t;
      if (t.icon) {
        // optional icon (arbitrary trusted SVG markup) — mirrors the SFC's v-html
        const icon = document.createElement('span');
        icon.className = 'tbg__icon';
        icon.innerHTML = t.icon;
        btn.appendChild(icon);
      } else {
        btn.textContent = t.label;
      }
      btn.addEventListener('click', () => this.#select(t));
      this.#list.appendChild(btn); // after the persistent indicator
      this.#tabBtns.push(btn);
    });
  }

  // ── main reconciler (idempotent) ─────────────────────────────────────────────
  #sync(mount) {
    const size = this.getAttribute('size') || 'md';
    const radius = this.getAttribute('radius') || 'pill';
    const tone = this.getAttribute('tone') || 'default';
    const block = this.#bool('block', false);
    const disabled = this.#bool('disabled', false);

    this.#root.className = [
      'tbg', `tbg--${size}`, `tbg--r-${radius}`,
      tone !== 'default' ? `tbg--t-${tone}` : '',
      block ? 'tbg--block' : '',
      disabled ? 'is-disabled' : '',
    ].filter(Boolean).join(' ');

    const list = this.tabs;
    const attrVal = this.getAttribute('active') ?? this.getAttribute('value');
    let want = attrVal != null ? attrVal : (this.#cur || list[0]?.value || '');
    if (!list.some((t) => t.value === want)) want = list[0]?.value ?? '';
    const changed = want !== this.#cur;
    this.#cur = want;

    for (const btn of this.#tabBtns) btn.disabled = disabled || !!btn.__item.disabled;
    this.#applyActive();

    // mount / rebuild → snap into place; genuine active change → stretch-collapse
    if (mount) this.#schedule(false);
    else if (changed) this.#schedule(true);
    // The tab that stopped being active has to pick the light back up without
    // waiting for the pointer to move again.
    if (changed && this.#lastEvt) this.#paintGlow(this.#lastEvt);
  }

  // toggle active class / aria-selected / roving tabindex IN PLACE (no rebuild)
  #applyActive() {
    for (const btn of this.#tabBtns) {
      const active = btn.__item.value === this.#cur;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
    }
  }

  #activeIndex() { return this.tabs.findIndex((t) => t.value === this.#cur); }

  #schedule(stretch) {
    if (this.#raf) cancelAnimationFrame(this.#raf);
    this.#raf = requestAnimationFrame(() => {
      this.#raf = 0;
      this.#move(this.#activeIndex(), stretch);
    });
  }

  // ── indicator geometry (ported verbatim from the SFC's geo()/moveTo()) ──────
  #geo(i) {
    const el = this.#tabBtns[i];
    return el ? { x: el.offsetLeft, w: el.offsetWidth } : null;
  }
  // liquid slide: momentarily stretch the indicator across BOTH the old and new
  // tab (union), then collapse onto the target → it reads as a stretching blob.
  #move(i, stretch) {
    const to = this.#geo(i);
    if (!to) return;
    if (this.#stretchRaf1) cancelAnimationFrame(this.#stretchRaf1);
    if (this.#stretchRaf2) cancelAnimationFrame(this.#stretchRaf2);
    this.#stretchRaf1 = this.#stretchRaf2 = 0;

    if (stretch && this.#geoReady) {
      const left = Math.min(this.#geoX, to.x);
      const right = Math.max(this.#geoX + this.#geoW, to.x + to.w);
      this.#geoX = left; this.#geoW = right - left;
      this.#paint();
      this.#stretchRaf1 = requestAnimationFrame(() => {
        this.#stretchRaf1 = 0;
        this.#stretchRaf2 = requestAnimationFrame(() => {
          this.#stretchRaf2 = 0;
          this.#geoX = to.x; this.#geoW = to.w;
          this.#paint();
        });
      });
    } else {
      this.#geoX = to.x; this.#geoW = to.w;
      this.#paint();
    }
    this.#geoReady = true;
  }
  #paint() {
    this.#ind.style.transform = `translateX(${this.#geoX}px)`;
    this.#ind.style.width = `${this.#geoW}px`;
    this.#ind.classList.add('is-ready');
  }

  // ── cursor-proximity text glow — the cursor acts as a light on every inactive
  //    tab, brightening the letters nearest it (--mx/--my/--lit). Same effect,
  //    same numbers as <vs-tabs>.
  #paintGlow(e) {
    if (this.#bool('disabled', false)) return;
    const list = this.tabs;
    for (let i = 0; i < list.length; i++) {
      const el = this.#tabBtns[i];
      if (!el) continue;
      const t = list[i];
      // The active tab sits ON the blob in --acc-on and a disabled one is out of
      // play: neither takes the light, and both must be reset or a tab that just
      // became active would keep the glow it had a frame ago.
      if (t.disabled || t.value === this.#cur) {
        el.style.setProperty('--lit', '0');
        continue;
      }
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
      const nx = Math.max(r.left, Math.min(e.clientX, r.right));
      const ny = Math.max(r.top, Math.min(e.clientY, r.bottom));
      const dist = Math.hypot(e.clientX - nx, e.clientY - ny);
      el.style.setProperty('--lit', Math.max(0, 1 - dist / GLOW_RADIUS).toFixed(3));
    }
  }

  #handlePointerMove(e) {
    this.#lastEvt = e;
    if (this.#glowRaf) return;
    this.#glowRaf = requestAnimationFrame(() => {
      this.#glowRaf = 0;
      if (this.#lastEvt) this.#paintGlow(this.#lastEvt);
    });
  }

  // ── selection → reflect + emit change (mirrors v-model + emit) ──────────────
  #select(t) {
    if (this.hasAttribute('disabled') || t.disabled || t.value === this.#cur) return;
    this.setAttribute('active', t.value);
    this.setAttribute('value', t.value);
    const index = this.tabs.findIndex((x) => x.value === t.value);
    this.dispatchEvent(new CustomEvent('change', {
      bubbles: true, composed: true, detail: { value: t.value, index },
    }));
  }

  // ── WAI-ARIA tabs keyboard nav: roving tabindex + Arrows/Home/End ───────────
  #onKeydown(e) {
    const list = this.tabs;
    const enabled = list.filter((t) => !t.disabled);
    if (!enabled.length) return;
    const cur = enabled.findIndex((t) => t.value === this.#cur);
    let next = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (cur + 1 + enabled.length) % enabled.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (cur - 1 + enabled.length) % enabled.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = enabled.length - 1;
    if (next < 0) return;
    e.preventDefault();
    const target = enabled[next];
    this.#select(target);
    requestAnimationFrame(() => {
      this.#tabBtns.find((b) => b.__item.value === target.value)?.focus();
    });
  }
}

vsDataAttrs(VsTabsGooey, ['tabs'], ['items']);
if (globalThis.customElements && !customElements.get('vs-tabs-gooey')) customElements.define('vs-tabs-gooey', VsTabsGooey);
