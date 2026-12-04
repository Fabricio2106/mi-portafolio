// <vs-input-strength> — native Web Component, VsInput family. A password field
// that grades itself while you type: four bars fill one after another in the
// colour of the grade (Weak → Fair → Good → Strong), the verdict rolls in
// beside them, and a checklist of the four rules ticks itself off with a
// drawn-on mark. Eye toggle to reveal. Zero deps beside ./vs-fx.js.
//   <vs-input-strength label="Password" min-length="8" rules></vs-input-strength>
//   - REAL native <input type=password> built once: caret, IME, paste and the
//     browser's password manager all keep working.
//   - Emits input / change ({ value }) and strength ({ value, score, label }).
//   - Form-associated; flags tooShort through ElementInternals under min-length.
import { attachGlow, FX_CSS } from './vs-fx.js';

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

const SVG_NS = 'http://www.w3.org/2000/svg';
const reduced = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Iconsax (free) glyphs as [kind, d] — s: stroke 1.5 · d: dot · f: fill.
// Built with createElementNS only (never DOMParser / innerHTML).
const ICONS = {
  'eye': [["s","M15.58 11.9999C15.58 13.9799 13.98 15.5799 12 15.5799C10.02 15.5799 8.42004 13.9799 8.42004 11.9999C8.42004 10.0199 10.02 8.41992 12 8.41992C13.98 8.41992 15.58 10.0199 15.58 11.9999Z"],["s","M12 20.2707C15.53 20.2707 18.82 18.1907 21.11 14.5907C22.01 13.1807 22.01 10.8107 21.11 9.4007C18.82 5.8007 15.53 3.7207 12 3.7207C8.46997 3.7207 5.17997 5.8007 2.88997 9.4007C1.98997 10.8107 1.98997 13.1807 2.88997 14.5907C5.17997 18.1907 8.46997 20.2707 12 20.2707Z"]],
  'eye-slash': [["s","M14.53 9.46992L9.47004 14.5299C8.82004 13.8799 8.42004 12.9899 8.42004 11.9999C8.42004 10.0199 10.02 8.41992 12 8.41992C12.99 8.41992 13.88 8.81992 14.53 9.46992Z"],["s","M17.82 5.77047C16.07 4.45047 14.07 3.73047 12 3.73047C8.46997 3.73047 5.17997 5.81047 2.88997 9.41047C1.98997 10.8205 1.98997 13.1905 2.88997 14.6005C3.67997 15.8405 4.59997 16.9105 5.59997 17.7705"],["s","M8.42004 19.5297C9.56004 20.0097 10.77 20.2697 12 20.2697C15.53 20.2697 18.82 18.1897 21.11 14.5897C22.01 13.1797 22.01 10.8097 21.11 9.39969C20.78 8.87969 20.42 8.38969 20.05 7.92969"],["s","M15.5099 12.6992C15.2499 14.1092 14.0999 15.2592 12.6899 15.5192"],["s","M9.47 14.5293L2 21.9993"],["s","M22 2L14.53 9.47"]],
  'lock': [["s","M6 10V8C6 4.69 7 2 12 2C17 2 18 4.69 18 8V10"],["s","M17 22H7C3 22 2 21 2 17V15C2 11 3 10 7 10H17C21 10 22 11 22 15V17C22 21 21 22 17 22Z"],["d","M15.9965 16H16.0054"],["d","M11.9955 16H12.0045"],["d","M7.99451 16H8.00349"]],
};
function ico(name, cls = '') {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  if (cls) svg.setAttribute('class', cls);
  for (const [k, d] of ICONS[name] || []) {
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', d);
    if (k === 'f') p.setAttribute('fill', 'currentColor');
    else {
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', k === 'd' ? '2' : '1.5');
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
    }
    svg.appendChild(p);
  }
  return svg;
}
// tiny element builder: h('span', 'cls', parent, { attr: v })
function h(tag, cls, parent, attrs) {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (attrs) for (const k in attrs) el.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(el);
  return el;
}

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
  set('--vs-color', fill);
  set('--vs-color-rgb', rgb.join(' '));
  set('--vs-color-fg', light ? '#0b0b0b' : '#ffffff');
}

// Native-form parity for a value control — the contract every framework
// already speaks to an <input>: Vue's v-model listens to `input` and reads
// el.value; a <form> submits it under `name` (ElementInternals), reset restores
// the first value, and a disabled <fieldset> disables it.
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
const vsFormValidity = (el, flags, msg, anchor) => {
  const st = vsForm.get(el);
  try { st?.internals?.setValidity(flags, msg, anchor); } catch { /* not form-associated */ }
};

// ── shared field core ────────────────────────────────────────────────────────
// Every field here wraps ONE real native <input> built once in the
// constructor and never rebuilt, so focus, caret, IME, paste and selection
// survive every state change. The core owns the plumbing (value reflection,
// form association, focus state, tone/size/radius classes, proximity glow,
// press ripple, the self-running `demo` loop); the element class below it
// builds its own DOM in build() and paints its own state in render().
class InputCore extends HTMLElement {
  static formAssociated = true;
  formResetCallback() { vsFormReset(this); }
  formDisabledCallback(disabled) { vsFormDisabled(this, disabled); }

  focused = false;
  _offs = [];
  _detach = null;
  _demoGen = 0;
  _demoT = 0;
  _demoOn = false;
  _tookOver = false;

  constructor() {
    super();
    vsFormInit(this, false);
    const sr = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = this.constructor.CSS;
    this.root = h('div', this.constructor.P);
    this.build();
    sr.append(style, this.root);
  }

  // listeners are bound on every CONNECT (a moved element comes back live)
  on(el, ev, fn, opts) { el.addEventListener(ev, fn, opts); this._offs.push(() => el.removeEventListener(ev, fn, opts)); }

  connectedCallback() {
    vsFormConnected(this);
    vsUpgradeProps(this, ['value']);
    for (const off of this._offs.splice(0)) off();
    const i = this.input;
    if (i) {
      this.on(i, 'input', this._onInput);
      this.on(i, 'change', this._onChange);
      this.on(i, 'focus', this._onFocus);
      this.on(i, 'blur', this._onBlur);
      this.on(i, 'keydown', this._onKey);
    }
    if (this.field) this.on(this.field, 'pointerdown', this._onDown);
    this.on(this, 'pointerdown', this._takeOver);
    this.on(this, 'keydown', this._takeOver);
    this.wire?.();
    vsApplyColor(this, this.getAttribute('color'));
    this.sync();
    if (this.field && this.glowEl && !this._detach) {
      this._detach = attachGlow(this.field, 220, () =>
        this.hasAttribute('disabled') || this.focused || !this.hasAttribute('glow') || !!this.noGlow?.());
    }
    this._demoSync();
  }
  disconnectedCallback() {
    this._detach?.(); this._detach = null;
    for (const off of this._offs.splice(0)) off();
    this._demoStop();
    this.teardown?.();
  }
  attributeChangedCallback(name) {
    vsApplyColor(this, this.getAttribute('color'));
    if (!this.root) return;
    if (name === 'demo') { this._tookOver = false; this._demoSync(); }
    this.onAttr?.(name);
    this.sync();
  }

  // ── public form-control API ──
  get value() { return this.readValue(); }
  set value(v) {
    const s = v == null ? '' : String(v);
    this.writeValue(s);
    const norm = this.readValue();
    if (this.getAttribute('value') !== norm) this.setAttribute('value', norm);
    else this.sync();
  }
  readValue() { return this.input.value; }
  writeValue(s) { if (this.input.value !== s) this.input.value = s; }
  focus(o) { this.input?.focus(o); }
  blur() { this.input?.blur(); }

  attr(n, d) { return this.getAttribute(n) ?? d; }
  num(n, d) { const v = parseFloat(this.getAttribute(n)); return Number.isFinite(v) ? v : d; }
  tone() { return this.attr('tone', 'default'); }

  sync() {
    const P = this.constructor.P;
    // an external `value` lands in the input only when it differs, so it
    // never steals the caret while typing; a value the field normalises is
    // written back once
    const av = this.attr('value', '');
    if (!this._hold && this.readValue() !== av) {
      this.writeValue(av);
      const norm = this.readValue();
      if (norm !== av && this.hasAttribute('value')) { this.setAttribute('value', norm); return; }
    }
    const dis = this.hasAttribute('disabled');
    if (this.input) {
      this.input.disabled = dis;
      const name = this.getAttribute('aria-label') || this.attr('label', '') || this.constructor.NAME || '';
      if (name) this.input.setAttribute('aria-label', name); else this.input.removeAttribute('aria-label');
    }
    const has = this.readValue().length > 0;
    this.root.className =
      `${P} ${P}--${this.attr('size', 'md')} ${P}--r-${this.attr('radius', this.constructor.RADIUS || 'squircle')} ` +
      `${P}--t-${this.tone()}` +
      (this.focused ? ' is-focused' : '') + (dis ? ' is-disabled' : '') + (has ? ' has-value' : '') +
      (this.hasAttribute('block') ? ' is-block' : '') + (this.extraClass ? ' ' + this.extraClass() : '');
    if (this.labelEl) {
      const l = this.attr('label', '');
      this.labelEl.textContent = l;
      this.labelEl.hidden = !l;
    }
    this.render(has);
  }

  emit(name, extra) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: { value: this.value, ...extra } }));
  }
  // reflect the input into the `value` attribute without a caret-losing rewrite
  reflect() {
    const v = this.readValue();
    if (this.getAttribute('value') !== v) this.setAttribute('value', v);
    else this.sync();
  }

  _onInput = (e) => {
    e?.stopPropagation?.(); // the native input is composed → keep it inside
    // while the field reacts to a keystroke, the (stale) attribute must not be
    // written back over what was just typed
    this._hold = true;
    try { this.onInput?.(e); } finally { this._hold = false; }
    this.reflect();
    this.emit('input');
  };
  _onChange = (e) => { e.stopPropagation(); this.onChange?.(e); this.emit('change'); };
  _onFocus = (e) => { this.focused = true; this.onFocus?.(e); this.sync(); };
  _onBlur = (e) => { this.focused = false; this.onBlur?.(e); this.sync(); };
  _onKey = (e) => this.onKey?.(e);
  _onDown = (e) => {
    this.onDown?.(e);
    if (this.hasAttribute('disabled') || reduced() || !this.ripEl) return;
    if (e.target?.closest?.('button')) return;
    this.ripple(this.ripEl, e);
  };
  ripple(layer, e) {
    const r = layer.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const size = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2;
    const rip = h('span', 'fx-ripple');
    rip.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
    rip.addEventListener('animationend', () => rip.remove());
    layer.appendChild(rip);
    while (layer.childElementCount > 6) layer.firstElementChild.remove();
  }

  // ── demo: a self-running loop for the catalog card. The first real touch
  //    (pointer or key) hands the field to the user and stops it. ──
  _takeOver = (e) => {
    if (!e.isTrusted || !this._demoOn) return;
    this._tookOver = true;
    this._demoStop();
  };
  _demoSync() {
    const want = (this.hasAttribute('demo') && this.getAttribute('demo') !== 'false') && this.isConnected && !this._tookOver && !!this.demo;
    if (want && !this._demoOn) { this._demoOn = true; this._demoRun(); }
    else if (!want && this._demoOn) this._demoStop();
  }
  _demoStop() {
    if (!this._demoOn) return;
    this._demoOn = false;
    this._demoGen++;
    clearTimeout(this._demoT);
    this.demoEnd?.();
  }
  async _demoRun() {
    const g = ++this._demoGen;
    try { while (g === this._demoGen) await this.demo(); } catch { /* stopped */ }
  }
  wait(ms) {
    const g = this._demoGen;
    return new Promise((res, rej) => {
      this._demoT = setTimeout(() => (g === this._demoGen ? res() : rej(new Error('stop'))), ms);
    });
  }
  // types into the real input like a person would (no focus, no caret steal)
  async typeInto(text, { speed = 75, from = '' } = {}) {
    this.input.value = from;
    this._onInput();
    for (const ch of text) {
      await this.wait(speed * (0.7 + Math.random() * 0.6));
      this.input.value += ch;
      this._onInput();
    }
  }
  async eraseAll(speed = 28) {
    while (this.input.value.length) {
      await this.wait(speed);
      this.input.value = this.input.value.slice(0, -1);
      this._onInput();
    }
  }
}

const CSS = `

:host {
  --_w: var(--pst-width, 320px);
  display: inline-flex;
  width: var(--_w);
  max-width: 100%;
  vertical-align: middle;
  font-family: inherit;
  -webkit-tap-highlight-color: transparent;
}
:host([block]) { display: flex; width: 100%; --_w: 100%; }
:host([hidden]) { display: none; }
${FX_CSS}
.pst {
  --h: var(--ctrl-h-md, 40px);
  --r: var(--ctrl-r-md, 12px);
  --px: var(--ctrl-px-md, 14px);
  --fs: var(--ctrl-fs-md, 14px);
  --ico: 18px;
  --accent: var(--inp-accent, #ededed);
  --ring: var(--inp-ring, 255 255 255);
  --ink: var(--inp-text, #ededed);
  --soft: var(--text-secondary, #a1a1a1);
  --muted: var(--inp-placeholder, #5a5a5a);
  --ghost: var(--text-muted, #666666);
  --dim: var(--inp-prefix, #7a7a7a);
  --line: var(--inp-border, #2a2a2a);
  --line-hover: var(--inp-border-hover, #3d3d3d);
  --tone-line: var(--line);
  --surface: var(--inp-hover-bg, rgba(255, 255, 255, 0.05));
  --well: var(--inp-hover-bg, rgba(255, 255, 255, 0.05));
  --ok: #4cc38a; --ok-rgb: 76 195 138;
  --bad: #ff6369; --bad-rgb: 255 99 105;
  --warn: #ffb224; --warn-rgb: 255 178 36;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 7px;
  width: var(--_w, 100%);
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  color: var(--ink);
  font-size: var(--fs);
  line-height: 1.3;
}
.pst *, .pst *::before, .pst *::after { box-sizing: border-box; }
.pst.is-block { width: 100%; }
.pst [hidden] { display: none !important; }
.pst--sm { --h: var(--ctrl-h-sm, 32px); --r: var(--ctrl-r-sm, 10px); --px: var(--ctrl-px-sm, 12px); --fs: var(--ctrl-fs-sm, 13px); --ico: 16px; }
.pst--lg { --h: var(--ctrl-h-lg, 48px); --r: var(--ctrl-r-lg, 14px); --px: var(--ctrl-px-lg, 18px); --fs: var(--ctrl-fs-lg, 15px); --ico: 20px; }
@media (pointer: coarse) {
  .pst--sm { --h: 40px; }
  .pst--md { --h: 44px; }
}
.pst--r-none { --rr: 0px; }
.pst--r-subtle { --rr: 8px; }
.pst--r-rounded { --rr: var(--r); }
.pst--r-pill { --rr: 999px; }
.pst--r-squircle { --rr: var(--r); }
@supports (corner-shape: squircle) {
  .pst--r-squircle { --rr: calc(var(--r) * 1.7); }
  .pst--r-squircle .pst__field, .pst--r-squircle .pst__glow, .pst--r-squircle .pst__rip { corner-shape: squircle; }
}
/* tones recolor accent, ring, glow / ripple tint and the resting border */
.pst--t-danger { --accent: var(--bad); --ring: var(--bad-rgb); --fx-tint: var(--bad-rgb); --rip: var(--bad-rgb); --tone-line: var(--inp-t-danger-rest, #5b1a1d); --tone-ink: var(--inp-t-danger-hint, #ff8d91); }
.pst--t-warn { --accent: var(--warn); --ring: var(--warn-rgb); --fx-tint: var(--warn-rgb); --rip: var(--warn-rgb); --tone-line: var(--inp-t-warn-rest, #5a3d10); --tone-ink: var(--inp-t-warn-hint, #ffce6e); }
.pst--t-success { --accent: var(--ok); --ring: var(--ok-rgb); --fx-tint: var(--ok-rgb); --rip: var(--ok-rgb); --tone-line: var(--inp-t-success-rest, #1b3b2a); --tone-ink: var(--inp-t-success-hint, #79d3a6); }

.pst__label {
  display: block;
  padding: 0 1px;
  color: var(--soft);
  font-size: calc(var(--fs) - 1px);
  font-weight: 500;
  letter-spacing: -0.005em;
  user-select: none;
}
.pst__hint {
  margin: 0;
  padding: 0 1px;
  color: var(--tone-ink, var(--inp-hint, #7a7a7a));
  font-size: calc(var(--fs) - 1.5px);
  line-height: 1.4;
  transition: color 200ms ease;
}
.pst__field {
  position: relative;
  display: flex;
  align-items: center;
  min-width: 0;
  height: var(--h);
  border-radius: var(--rr, var(--r));
  border: 1px solid var(--tone-line);
  background: var(--_bg, transparent);
  transition: border-color 200ms cubic-bezier(0.22, 1, 0.36, 1), background-color 200ms ease;
}
.pst__field:hover { --_bg: var(--surface); border-color: var(--line-hover); }
.pst--t-danger .pst__field:hover, .pst--t-warn .pst__field:hover, .pst--t-success .pst__field:hover { border-color: rgb(var(--ring) / 0.9); --_bg: rgb(var(--ring) / 0.06); }
.pst.is-focused .pst__field { border-color: var(--accent); --_bg: transparent; }
.pst__glow { --glow-ring: 1px; border-radius: inherit; }
.pst.is-focused .pst__glow { opacity: 0; }
.pst__rip { border-radius: inherit; }
.pst__control {
  position: relative;
  z-index: 2;
  flex: 1 1 auto;
  width: 100%;
  min-width: 0;
  height: 100%;
  margin: 0;
  padding: 0 var(--px);
  border: 0;
  border-radius: inherit;
  background: transparent;
  color: var(--ink);
  font: inherit;
  font-size: var(--fs);
  outline: none;
  -webkit-appearance: none;
  appearance: none;
}
.pst__control::placeholder { color: var(--muted); opacity: 1; }
.pst__control::-webkit-search-cancel-button, .pst__control::-webkit-search-decoration { -webkit-appearance: none; display: none; }
.pst__lead {
  position: relative;
  z-index: 2;
  flex: none;
  display: grid;
  place-items: center;
  width: var(--ico);
  height: var(--ico);
  margin-left: var(--px);
  color: var(--dim);
  pointer-events: none;
  transition: color 200ms ease;
}
.pst__lead + .pst__control { padding-left: 10px; }
.pst.is-focused .pst__lead { color: var(--ink); }
:where(.pst) svg { display: block; width: 100%; height: 100%; }
.pst__btn {
  position: relative;
  z-index: 3;
  flex: none;
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--inp-btn, #8a8a8a);
  font: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  transition: background-color 160ms ease, color 160ms ease, transform 320ms cubic-bezier(0.34, 1.56, 0.64, 1);
}
.pst__btn svg { width: 16px; height: 16px; }
.pst__btn:hover { background: var(--inp-btn-hover-bg, rgba(255, 255, 255, 0.08)); color: var(--ink); }
.pst__btn:active { transform: scale(0.88); transition-duration: 90ms; }
.pst button:focus-visible { outline: 2px solid rgb(var(--ring) / 0.6); outline-offset: 2px; }
@media (pointer: coarse) {
  .pst__btn { width: 40px; height: 40px; }
}
.pst.is-disabled { opacity: 0.5; }
.pst.is-disabled, .pst.is-disabled * { cursor: not-allowed !important; }
.pst.is-disabled .pst__field:hover { --_bg: transparent; border-color: var(--tone-line); }

.pst__control { letter-spacing: 0.01em; }
.pst__control[type='password'] { letter-spacing: 0.12em; }
.pst__control[type='password']::placeholder { letter-spacing: 0.01em; }
.pst__eye { margin-right: calc(var(--px) - 9px); }
.pst__eye svg { transition: transform 360ms cubic-bezier(0.34, 1.56, 0.64, 1), opacity 160ms ease; }
.pst__eye .pst__off { position: absolute; inset: 0; margin: auto; opacity: 0; transform: scale(0.6) rotate(-30deg); }
.pst__eye[aria-pressed='true'] .pst__on { opacity: 0; transform: scale(0.6) rotate(30deg); }
.pst__eye[aria-pressed='true'] .pst__off { opacity: 1; transform: none; }

/* meter: four bars that fill in sequence, coloured by the grade */
.pst__meter { display: flex; align-items: center; gap: 10px; min-height: 16px; }
.pst__bars { flex: 1 1 auto; display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; }
.pst__bar { position: relative; height: 4px; border-radius: 99px; overflow: hidden; background: var(--ds-bar-track, rgba(255, 255, 255, 0.16)); }
.pst__fill {
  position: absolute; inset: 0; border-radius: inherit;
  background: var(--lvl, var(--ok));
  transform: scaleX(0); transform-origin: left center;
  transition: transform 460ms cubic-bezier(0.34, 1.4, 0.5, 1), background-color 260ms ease;
}
.pst__bar.is-on .pst__fill { transform: scaleX(1); }
.pst--s1 { --lvl: var(--bad); --lvl-ink: var(--inp-t-danger-hint, #ff8d91); }
.pst--s2 { --lvl: var(--warn); --lvl-ink: var(--inp-t-warn-hint, #ffce6e); }
.pst--s3 { --lvl: var(--ok); --lvl-ink: var(--inp-t-success-hint, #79d3a6); }
.pst--s4 { --lvl: var(--ok); --lvl-ink: var(--inp-t-success-hint, #79d3a6); }
.pst__verdict {
  flex: none; min-width: 52px; text-align: right;
  color: var(--lvl-ink, var(--dim));
  font-size: calc(var(--fs) - 2px); font-weight: 600; letter-spacing: 0.01em;
  font-variant-numeric: tabular-nums;
}
.pst__verdict.is-swap { animation: pst-roll 380ms cubic-bezier(0.22, 1, 0.36, 1); }
@keyframes pst-roll { from { opacity: 0; transform: translateY(6px); filter: blur(2px); } to { opacity: 1; transform: none; filter: none; } }

/* checklist: drawn-on ticks (structural marks, not icons) */
.pst__rules { display: grid; grid-template-columns: 1fr 1fr; gap: 6px 12px; margin: 1px 0 0; padding: 0; list-style: none; }
.pst__rule { display: flex; align-items: center; gap: 7px; min-width: 0; color: var(--dim); font-size: calc(var(--fs) - 2px); transition: color 220ms ease; }
.pst__rule span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.pst__mark { flex: none; width: 15px; height: 15px; }
.pst__mark circle { fill: transparent; stroke: var(--line-hover); stroke-width: 1.5; transition: fill 240ms ease, stroke 240ms ease; }
.pst__mark path { fill: none; stroke: var(--ink-on-ok, #fff); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 12; stroke-dashoffset: 12; transition: stroke-dashoffset 320ms cubic-bezier(0.65, 0, 0.35, 1) 60ms; }
.pst__rule.is-met { color: var(--ink); }
.pst__rule.is-met .pst__mark circle { fill: var(--ok); stroke: var(--ok); }
.pst__rule.is-met .pst__mark path { stroke-dashoffset: 0; }
.pst__rule.is-met .pst__mark { animation: pst-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1); }
@keyframes pst-pop { 0% { transform: scale(0.7); } 100% { transform: scale(1); } }
@container (max-width: 380px) { .pst__rules { grid-template-columns: 1fr; } } /* adaptado para BLU: en celular el texto se cortaba */

@media (prefers-reduced-motion: reduce) {
  .pst *, .pst *::before, .pst *::after { transition-duration: 0ms !important; animation-duration: 0ms !important; animation-iteration-count: 1 !important; }
}

`;

const RULES = [
  { k: 'len', t: (m) => `${m} o más caracteres` }, // textos adaptados para BLU
  { k: 'case', t: () => 'Mayúscula y minúscula' },
  { k: 'digit', t: () => 'Un número' },
  { k: 'symbol', t: () => 'Un símbolo' },
];
const VERDICTS = ['', 'Débil', 'Regular', 'Buena', 'Fuerte'];

class VsInputStrength extends InputCore {
  static P = 'pst';
  static CSS = CSS;
  static NAME = 'Contraseña';
  static observedAttributes = ['value', 'label', 'placeholder', 'min-length', 'rules', 'name',
    'size', 'radius', 'tone', 'color', 'disabled', 'block', 'glow', 'demo', 'aria-label'];

  _reveal = false;
  _score = -1;

  build() {
    const r = this.root;
    r.style.containerType = 'inline-size';
    const id = `pst-${Math.random().toString(36).slice(2, 8)}`;
    this.labelEl = h('label', 'pst__label', r, { for: id });
    this.field = h('div', 'pst__field', r);
    this.glowEl = h('span', 'fx-glow pst__glow', this.field, { 'aria-hidden': 'true' });
    this.ripEl = h('span', 'fx-ripples pst__rip', this.field, { 'aria-hidden': 'true' });
    h('span', 'pst__lead', this.field).append(ico('lock'));
    this.input = h('input', 'pst__control', this.field, { id, type: 'password', autocomplete: 'new-password', spellcheck: 'false' });
    this.eye = h('button', 'pst__btn pst__eye', this.field, { type: 'button', 'aria-pressed': 'false', 'aria-label': 'Mostrar contraseña' });
    this.eye.append(ico('eye', 'pst__on'), ico('eye-slash', 'pst__off'));

    this.meter = h('div', 'pst__meter', r, { role: 'meter', 'aria-valuemin': '0', 'aria-valuemax': '4', 'aria-label': 'Seguridad de la contraseña' });
    const bars = h('div', 'pst__bars', this.meter, { 'aria-hidden': 'true' });
    this.bars = [0, 1, 2, 3].map((i) => {
      const b = h('span', 'pst__bar', bars);
      const f = h('span', 'pst__fill', b);
      f.style.transitionDelay = `${i * 55}ms`;
      return b;
    });
    this.verdict = h('span', 'pst__verdict', this.meter, { 'aria-live': 'polite' });

    this.list = h('ul', 'pst__rules', r);
    this.rules = RULES.map(() => {
      const li = h('li', 'pst__rule', this.list);
      const svg = document.createElementNS(SVG_NS, 'svg');
      svg.setAttribute('viewBox', '0 0 16 16');
      svg.setAttribute('class', 'pst__mark');
      svg.setAttribute('aria-hidden', 'true');
      const c = document.createElementNS(SVG_NS, 'circle');
      c.setAttribute('cx', '8'); c.setAttribute('cy', '8'); c.setAttribute('r', '6.75');
      const p = document.createElementNS(SVG_NS, 'path');
      p.setAttribute('d', 'M5.1 8.2l1.9 1.9 3.9-4');
      svg.append(c, p);
      const t = h('span', '', li);
      li.prepend(svg);
      return { li, t };
    });
  }

  wire() {
    this.on(this.eye, 'click', () => this._toggleReveal());
    // the eye must not steal the caret from the field
    this.on(this.eye, 'pointerdown', (e) => { if (this.focused) e.preventDefault(); });
  }

  _toggleReveal(force) {
    this._reveal = force ?? !this._reveal;
    this.sync();
  }

  grade(v) {
    const min = Math.max(1, this.num('min-length', 8));
    const met = {
      len: v.length >= min,
      case: /[a-z]/.test(v) && /[A-Z]/.test(v),
      digit: /\d/.test(v),
      symbol: /[^A-Za-z0-9\s]/.test(v),
    };
    const n = Object.values(met).filter(Boolean).length;
    let score = 0;
    if (v.length) score = !met.len ? 1 : Math.min(4, n + (n === 3 && v.length >= min + 6 ? 1 : 0));
    return { met, score, min };
  }

  render() {
    const v = this.input.value;
    const { met, score, min } = this.grade(v);
    this.input.type = this._reveal ? 'text' : 'password';
    this.input.placeholder = this.attr('placeholder', 'Create a password');
    this.input.name = this.attr('name', '');
    this.eye.setAttribute('aria-pressed', String(this._reveal));
    this.eye.setAttribute('aria-label', this._reveal ? 'Ocultar contraseña' : 'Mostrar contraseña');
    this.eye.disabled = this.hasAttribute('disabled');

    this.root.classList.add(`pst--s${score}`);
    this.bars.forEach((b, i) => b.classList.toggle('is-on', i < score));
    this.meter.setAttribute('aria-valuenow', String(score));
    this.meter.setAttribute('aria-valuetext', VERDICTS[score] || 'Vacía');
    if (score !== this._score) {
      const was = this._score;
      this._score = score;
      this.verdict.textContent = VERDICTS[score];
      if (was !== -1 && score) {
        this.verdict.classList.remove('is-swap');
        void this.verdict.offsetWidth; // restart the roll
        this.verdict.classList.add('is-swap');
      }
      if (was !== -1) this.emit('strength', { score, label: VERDICTS[score] || '' });
    }

    const showRules = this.hasAttribute('rules');
    this.list.hidden = !showRules;
    RULES.forEach((rule, i) => {
      const { li, t } = this.rules[i];
      const txt = rule.t(min);
      if (t.textContent !== txt) t.textContent = txt;
      li.classList.toggle('is-met', met[rule.k]);
    });

    if (v.length && v.length < min) vsFormValidity(this, { tooShort: true }, `Usa al menos ${min} caracteres`, this.input);
    else vsFormValidity(this, {});
  }

  async demo() {
    await this.wait(700);
    await this.typeInto('sunny', { speed: 90 });
    await this.wait(650);
    await this.eraseAll(40);
    await this.typeInto('Sunny2026', { speed: 85 });
    await this.wait(650);
    await this.typeInto('!lake', { speed: 90, from: this.input.value });
    await this.wait(900);
    this._toggleReveal(true);
    await this.wait(1500);
    this._toggleReveal(false);
    await this.wait(500);
    await this.eraseAll(26);
    await this.wait(500);
  }
  demoEnd() { if (this._reveal) this._toggleReveal(false); }
}

if (globalThis.customElements && !customElements.get('vs-input-strength')) customElements.define('vs-input-strength', VsInputStrength);
