// <vs-otp-verify> — native Web Component, VsOtp family.
// The whole verification round-trip in one field. Idle it tells you how many
// digits to enter; on the last one it locks and a light SWEEPS the slots while
// it verifies; success MERGES the slots into one sealed capsule (each slot on its
// own spring, closing in from the edges) with a green confirmation; a wrong code
// SHAKES the row on a spring, turns red, says so, then clears itself and puts
// the caret back on the first slot.
//   <vs-otp-verify length="6" status="idle"></vs-otp-verify>
//   status = idle | verifying | success | error  (set it from your API reply),
//   or give it `expected` to check on the client.
// One real <input autocomplete="one-time-code"> owns value/focus/caret · emits
// CustomEvent('input' | 'change' | 'complete' | 'status', { detail:{ value, status } })
// · form-associated (submits under `name`).
// ── shared OTP engine ────────────────────────────────────────────────────────
// ONE real <input autocomplete="one-time-code"> sits invisibly over the slots
// and owns the value, the focus and the caret; the slots only PAINT it. Focus
// therefore never hops between cells (no lost caret, no blur/focus storm),
// SMS / password-manager autofill lands in one field, a pasted code — even
// "482 913" or "482-913" — fills everything, and screen readers announce one
// text field instead of N anonymous boxes.
import { attachGlow, pressRipple, FX_CSS } from './vs-fx.js';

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

// `color` — repaints the component's BASE color (white ink on dark, black on
// light) with any CSS color, by overriding the design tokens it reads on the
// host. Semantic tones are untouched: a tone class declares its accent on the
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
// already speaks to an <input>: `input` on every change (Vue's v-model reads
// el.value), the value submitted under `name` through ElementInternals, reset
// restores the first value, a disabled <fieldset> disables it.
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

const reduced = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// a hidden tab never runs rAF (headless preview capture): snap instead of animating
const still = () => reduced() || (typeof document !== 'undefined' && document.visibilityState === 'hidden');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Iconsax glyphs, built with createElementNS (never DOMParser). Each path is
// [d, mode, strokeWidth?] — mode 's' stroke (linear) / 'f' fill (bold).
const SVGNS = 'http://www.w3.org/2000/svg';
function vsIcon(paths, cls) {
  const svg = document.createElementNS(SVGNS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('aria-hidden', 'true');
  if (cls) svg.setAttribute('class', cls);
  for (const [d, mode, sw] of paths) {
    const p = document.createElementNS(SVGNS, 'path');
    p.setAttribute('d', d);
    if (mode === 'f') p.setAttribute('fill', 'currentColor');
    else {
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', String(sw || 1.5));
      p.setAttribute('stroke-linecap', 'round');
      p.setAttribute('stroke-linejoin', 'round');
    }
    svg.appendChild(p);
  }
  return svg;
}
const el = (tag, cls, attrs) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
};

// Semi-implicit Euler spring (house motion doctrine). Velocity is public:
// blur and squash read it every frame.
class Spring {
  x = 0; v = 0; target = 0;
  constructor(k = 260, d = 17) { this.k = k; this.d = d; }
  step(dt) {
    const h = dt / 2;
    for (let i = 0; i < 2; i++) {
      const a = -this.k * (this.x - this.target) - this.d * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
  }
  get settled() { return Math.abs(this.v) < 0.002 && Math.abs(this.x - this.target) < 0.002; }
  snap() { this.x = this.target; this.v = 0; }
}

// Shared CSS: the invisible field, sizes, tones, the painted caret.
const OTP_CSS = `
*, *::before, *::after { box-sizing: border-box; }
:host {
  display: inline-flex; max-width: 100%; vertical-align: middle;
  font-family: inherit; -webkit-tap-highlight-color: transparent;
  --preview-fit: contain;
}
:host([hidden]) { display: none; }
${FX_CSS}
.o {
  --cw: 48px; --ch: 52px; --fs: 22px; --r: 12px; --gap: 8px;
  --accent: var(--inp-accent, #ededed);
  --ring: var(--inp-ring, 255 255 255);
  --ink: var(--inp-text, #ededed);
  --muted: var(--text-muted, #666666);
  --line: var(--inp-border, #2a2a2a);
  --line-hi: var(--inp-border-hover, #3d3d3d);
  --fill: var(--inp-hover-bg, rgba(255, 255, 255, 0.05));
  --hint: var(--text-secondary, #a1a1a1);
  position: relative; display: inline-flex; flex-direction: column; align-items: center;
  max-width: 100%; color: var(--ink); font-variant-numeric: tabular-nums;
}
.o.s-sm { --cw: 40px; --ch: 44px; --fs: 18px; --r: 10px; --gap: 6px; }
.o.s-lg { --cw: 56px; --ch: 62px; --fs: 26px; --r: 14px; --gap: 10px; }
.o.t-danger  { --accent: var(--inp-t-danger-rest, #ff6369);  --ring: 255 99 105;  --fx-tint: 255 99 105;  --rip: 255 99 105;  --line: rgb(255 99 105 / .45);  --line-hi: rgb(255 99 105 / .8);  --hint: var(--inp-t-danger-hint, #ff9592); }
.o.t-warn    { --accent: var(--inp-t-warn-rest, #ffb224);    --ring: 255 178 36;  --fx-tint: 255 178 36;  --rip: 255 178 36;  --line: rgb(255 178 36 / .45);  --line-hi: rgb(255 178 36 / .8);  --hint: var(--inp-t-warn-hint, #ffca16); }
.o.t-success { --accent: var(--inp-t-success-rest, #4cc38a); --ring: 76 195 138;  --fx-tint: 76 195 138;  --rip: 76 195 138;  --line: rgb(76 195 138 / .45);  --line-hi: rgb(76 195 138 / .8);  --hint: var(--inp-t-success-hint, #4cc38a); }
.o.is-disabled { opacity: .5; cursor: not-allowed; }
.o.is-disabled * { cursor: not-allowed !important; }

/* the real field — invisible, on top, owns focus/caret/selection/autofill */
.ip {
  position: absolute; inset: 0; z-index: 5; width: 100%; height: 100%;
  margin: 0; padding: 0; border: 0; outline: 0; background: transparent;
  opacity: 0; color: transparent; caret-color: transparent;
  font-size: 16px; /* ≥16px: iOS never zooms the page on focus */
  letter-spacing: -1em; text-indent: -9999px; cursor: text;
  -webkit-appearance: none; appearance: none;
}
.ip::selection { background: transparent; }
.ip:disabled { cursor: not-allowed; }

/* painted caret (the native one is transparent) */
.caret {
  position: absolute; left: 50%; top: 50%; width: 1.5px; height: 44%;
  border-radius: 1px; background: var(--accent); pointer-events: none;
  transform: translate(-50%, -50%); opacity: 0;
}
.has-caret > .caret, .has-caret .caret { opacity: 1; animation: o-blink 1.06s ease-in-out infinite; }
@keyframes o-blink { 0%, 45% { opacity: 1; } 60%, 88% { opacity: 0; } 100% { opacity: 1; } }

@media (pointer: coarse) {
  .o.s-sm { --cw: 42px; --ch: 46px; }
}
@media (prefers-reduced-motion: reduce) {
  .has-caret > .caret, .has-caret .caret { animation: none; }
}
`;

class OtpCore extends HTMLElement {
  static formAssociated = true;
  formResetCallback() { vsFormReset(this); }
  formDisabledCallback(disabled) { vsFormDisabled(this, disabled); }

  // subclass knobs
  static DEF_LEN = 6;
  static NUMERIC_ONLY = false;

  _v = '';            // the value (sanitized, ≤ n chars) — source of truth
  _n = 0;             // slot count
  _a = 0; _b = 0;     // selection [a, b) mirrored from the native field
  _focus = false;
  _demoFocus = false; // the idle demo paints focus without stealing it
  _silent = false;    // demo writes don't emit
  _reflecting = false;
  _focusValue = '';
  _detach = [];
  _timers = new Set();
  _demoTok = 0;
  _steps = new Set(); _raf = 0; _last = 0;
  $slots = [];

  constructor() {
    super();
    vsFormInit(this, false);
    this.$sr = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = OTP_CSS + (this.constructor.CSS || '');
    this.$root = el('div', 'o', { role: 'group', 'aria-label': 'Código de verificación' });
    const ip = (this.$inp = el('input', 'ip'));
    ip.type = 'text';
    ip.autocomplete = 'one-time-code';
    ip.setAttribute('autocomplete', 'one-time-code');
    ip.setAttribute('autocorrect', 'off');
    ip.setAttribute('autocapitalize', 'off');
    ip.setAttribute('spellcheck', 'false');
    ip.setAttribute('enterkeyhint', 'done');
    ip.addEventListener('beforeinput', this._onBefore);
    ip.addEventListener('input', this._onInput);
    ip.addEventListener('paste', this._onPaste);
    ip.addEventListener('keydown', this._onKey);
    ip.addEventListener('focus', this._onFocus);
    ip.addEventListener('blur', this._onBlur);
    ip.addEventListener('click', this._onClick);
    for (const ev of ['keyup', 'select', 'selectionchange']) ip.addEventListener(ev, this._syncSel);
    // the field covers the slots, so hover / press are resolved to a slot here
    ip.addEventListener('pointermove', this._onMove);
    ip.addEventListener('pointerleave', this._onLeave);
    ip.addEventListener('pointerdown', this._onDown);
    this.$sr.append(style, this.$root);
    this.build();
  }

  connectedCallback() {
    this._ready = true;
    vsFormConnected(this);
    vsUpgradeProps(this, ['value', 'status']);
    vsApplyColor(this, this.getAttribute('color'));
    this._layout();
    this._apply(this.getAttribute('value') ?? '', true);
    this._sync();
    this.addEventListener('pointerdown', this._onHostDown);
    this.addEventListener('focusin', this._onHostFocus);
    this.connected?.();
    if ((this.hasAttribute('demo') && this.getAttribute('demo') !== 'false')) this._demoStart();
    if (this.hasAttribute('autofocus') && !(this.hasAttribute('demo') && this.getAttribute('demo') !== 'false')) requestAnimationFrame(() => this.focus());
  }
  disconnectedCallback() {
    this._demoStop(false);
    for (const d of this._detach) d?.();
    this._detach = [];
    if (this._raf) cancelAnimationFrame(this._raf);
    this._raf = 0; this._last = 0; this._steps.clear();
    this.removeEventListener('pointerdown', this._onHostDown);
    this.removeEventListener('focusin', this._onHostFocus);
    this.disconnected?.();
  }
  attributeChangedCallback(name, oldV, newV) {
    if (name === 'color') vsApplyColor(this, newV);
    if (!this._ready || !this.isConnected) return;
    if (name === 'length' || name === 'type' || name === 'group' || name === 'split') {
      this._layout();
      this._apply(this._v, true);
    } else if (name === 'value') {
      if (!this._reflecting) this._apply(newV ?? '', true);
    } else if (name === 'demo') {
      if (newV !== null) this._demoStart(); else this._demoStop(true);
    }
    this._sync();
    this.changed?.(name, oldV, newV);
  }

  // ── public API ─────────────────────────────────────────────────────────────
  get value() { return this._v; }
  set value(v) { this._apply(v == null ? '' : String(v), true); this._reflect(); }
  focus(opts) { if (!this.hasAttribute('disabled')) this.$inp.focus(opts); }
  blur() { this.$inp.blur(); }
  clear() { this._set('', 0, 'clear'); }

  // ── sanitizing ─────────────────────────────────────────────────────────────
  _len() {
    const n = parseInt(this.getAttribute('length') ?? String(this.constructor.DEF_LEN), 10);
    return Number.isFinite(n) && n > 0 ? Math.min(n, 24) : this.constructor.DEF_LEN;
  }
  _numeric() { return this.constructor.NUMERIC_ONLY || (this.getAttribute('type') ?? 'numeric') === 'numeric'; }
  _clean(s) {
    s = String(s ?? '');
    return this._numeric() ? s.replace(/[^0-9]/g, '') : s.replace(/[^a-zA-Z0-9]/g, '');
  }

  // ── layout: (re)build the slot set only when the count changes ─────────────
  _layout() {
    const n = this._len();
    this.$inp.setAttribute('inputmode', this.softKeys?.() ?? (this._numeric() ? 'numeric' : 'text'));
    if (this._numeric()) this.$inp.setAttribute('pattern', '[0-9]*'); else this.$inp.removeAttribute('pattern');
    this.$inp.setAttribute('aria-label', `Código de verificación de ${n} dígitos`);
    if (n === this._n && this.$slots.length) return;
    this._n = n;
    this.slots(n); // subclass (re)creates this.$slots
  }

  // ── writes ─────────────────────────────────────────────────────────────────
  // external value (attribute / property / reset): silent, like a native input
  _apply(raw, silent) {
    const v = this._clean(raw).slice(0, this._n);
    const prev = this._v;
    this._v = v;
    if (this.$inp.value !== v) this.$inp.value = v;
    const c = v.length;
    this._a = this._b = c;
    if (this._focus) try { this.$inp.setSelectionRange(c, c); } catch { /* detached */ }
    this.paint(prev, v, silent ? 'attr' : 'type');
    this._paintSel();
  }
  // user/demo write: repaint, reflect, emit
  _set(v, caret, source) {
    v = this._clean(v).slice(0, this._n);
    const prev = this._v;
    this._v = v;
    if (this.$inp.value !== v) this.$inp.value = v;
    caret = clamp(caret, 0, v.length);
    this._a = this._b = caret;
    if (this._focus) try { this.$inp.setSelectionRange(caret, caret); } catch { /* detached */ }
    this._reflect();
    this.paint(prev, v, source);
    this._paintSel();
    if (prev === v || this._silent) return;
    this._emit('input');
    if (v.length === this._n && prev.length < this._n) {
      this._emit('complete');
      this._emit('change');
    }
  }
  _reflect() {
    if (this._silent || this.getAttribute('value') === this._v) return;
    this._reflecting = true;
    this.setAttribute('value', this._v);
    this._reflecting = false;
  }
  _emit(name) {
    this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true, detail: { value: this._v } }));
  }

  // insert at the selection, overwrite-style (an OTP slot is replaced, never
  // pushed right). A full-length chunk replaces the whole code wherever it lands.
  _insert(raw, source = 'type') {
    const add = this._clean(raw);
    if (!add) { this.reject?.(); return; }
    const n = this._n, v = this._v;
    if (add.length >= n) { this._set(add.slice(0, n), n, 'paste'); return; }
    let a = this._focus ? (this.$inp.selectionStart ?? v.length) : v.length;
    let b = this._focus ? (this.$inp.selectionEnd ?? a) : a;
    a = Math.min(a, v.length);
    if (a >= n) { this.reject?.(); return; }
    b = Math.max(b, Math.min(v.length, a + add.length));
    this._set((v.slice(0, a) + add + v.slice(b)).slice(0, n), a + add.length, add.length > 1 ? 'paste' : source);
  }
  _backspace() {
    const v = this._v;
    let a = this._focus ? (this.$inp.selectionStart ?? v.length) : v.length;
    let b = this._focus ? (this.$inp.selectionEnd ?? a) : a;
    if (a === b) { if (!a) return; a -= 1; }
    this._set(v.slice(0, a) + v.slice(b), a, 'delete');
  }

  // ── native field events ────────────────────────────────────────────────────
  _onBefore = (e) => {
    if (!e.cancelable || e.isComposing) return; // IME / Android composition → let it land, sanitize in `input`
    const t = e.inputType;
    if (t === 'insertText' || t === 'insertReplacementText' || t === 'insertFromDrop') {
      const data = e.data ?? e.dataTransfer?.getData('text') ?? null;
      if (data == null) return;
      e.preventDefault();
      this._insert(data);
    }
  };
  _onInput = (e) => {
    e.stopPropagation(); // the host emits its own `input`; don't leak the inner one
    const raw = this.$inp.value;
    const clean = this._clean(raw).slice(0, this._n);
    const caret = Math.min(this.$inp.selectionStart ?? clean.length, clean.length);
    this._set(clean, clean.length >= this._n ? this._n : caret, clean.length > this._v.length + 1 ? 'paste' : 'type');
  };
  _onPaste = (e) => {
    const text = e.clipboardData?.getData('text') ?? '';
    e.preventDefault();
    this._insert(text, 'paste');
  };
  _onKey = (e) => {
    if (e.isComposing) return;
    const k = e.key, n = this._n, len = this._v.length;
    const act = this._activeIdx();
    if (k === 'ArrowLeft') { e.preventDefault(); this._selectSlot(Math.max(0, (this._a < this._b ? this._a : act) - 1)); }
    else if (k === 'ArrowRight') { e.preventDefault(); this._selectSlot(Math.min(len, act + 1)); }
    else if (k === 'Home' || k === 'ArrowUp') { e.preventDefault(); this._selectSlot(0); }
    else if (k === 'End' || k === 'ArrowDown') { e.preventDefault(); this._selectSlot(len); }
    else if (k === 'Enter') {
      if (len === n) { const f = vsForm.get(this)?.internals?.form; f?.requestSubmit?.(); }
    } else this.key?.(e);
  };
  _onFocus = () => {
    this._focus = true;
    this._focusValue = this._v;
    const c = this._v.length, n = this._n;
    // a full code: select the last slot so the next keystroke corrects it
    try { if (c === n && n) this.$inp.setSelectionRange(n - 1, n); else this.$inp.setSelectionRange(c, c); } catch { /* */ }
    this._syncSel();
    this.focusChanged?.(true);
  };
  _onBlur = () => {
    this._focus = false;
    this._paintSel();
    if (this._v !== this._focusValue && this._v.length !== this._n) this._emit('change');
    this.focusChanged?.(false);
  };
  _nearest(x) {
    let best = 0, bd = Infinity;
    for (let i = 0; i < this.$slots.length; i++) {
      const r = this.$slots[i].getBoundingClientRect();
      const d = Math.abs(x - (r.left + r.width / 2));
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }
  _onClick = (e) => {
    if (!this.$slots.length) return;
    this._selectSlot(this._nearest(e.clientX));
  };
  _hover = -1;
  _onMove = (e) => {
    let h = -1;
    for (let i = 0; i < this.$slots.length; i++) {
      const r = this.$slots[i].getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top - 4 && e.clientY <= r.bottom + 4) { h = i; break; }
    }
    if (h === this._hover) return;
    this._hover = h;
    for (let i = 0; i < this.$slots.length; i++) this.$slots[i].classList.toggle('is-hover', i === h);
    this.hover?.(h);
  };
  _onLeave = () => {
    this._hover = -1;
    for (const s of this.$slots) s.classList.remove('is-hover');
    this.hover?.(-1);
  };
  _onDown = (e) => {
    if (this.hasAttribute('disabled') || !this.$slots.length) return;
    this.press?.(e, this._nearest(e.clientX));
  };
  // restart a one-shot CSS animation class on a node (no rebuild)
  _kick(node, cls, delay = 0) {
    node.classList.remove(cls);
    if (still()) return;
    node.style.animationDelay = delay ? `${delay}ms` : '';
    void node.offsetWidth;
    node.classList.add(cls);
  }
  _selectSlot(i) {
    const len = this._v.length;
    i = clamp(i, 0, this._n - 1);
    try {
      if (i < len) this.$inp.setSelectionRange(i, i + 1);
      else this.$inp.setSelectionRange(len, len);
    } catch { /* */ }
    this._syncSel();
  }
  _syncSel = () => {
    const ip = this.$inp;
    this._a = ip.selectionStart ?? this._v.length;
    this._b = ip.selectionEnd ?? this._a;
    this._paintSel();
  };
  // the slot that takes the next keystroke
  _activeIdx() { return clamp(this._a, 0, Math.max(0, this._n - 1)); }
  _focused() { return this._focus || this._demoFocus; }
  // per-slot paint state: filled / active (focus ring) / caret / selected
  _paintSel() {
    const f = this._focused(), act = this._activeIdx(), len = this._v.length;
    const range = this._a < this._b;
    for (let i = 0; i < this.$slots.length; i++) {
      const s = this.$slots[i];
      const filled = i < len;
      const active = f && (range ? i >= this._a && i < this._b : i === act);
      s.classList.toggle('is-filled', filled);
      s.classList.toggle('is-active', active);
      s.classList.toggle('is-sel', f && range && i >= this._a && i < this._b);
      s.classList.toggle('has-caret', f && !range && i === act && !filled);
    }
    this.$root.classList.toggle('is-focused', f);
    this.$root.classList.toggle('is-complete', len === this._n && this._n > 0);
    this.selChanged?.(f, act, range);
  }

  // ── in-place state reflection ──────────────────────────────────────────────
  _sync() {
    const a = (n, d) => this.getAttribute(n) ?? d;
    const dis = this.hasAttribute('disabled');
    const base = `o ${this.constructor.ROOT || ''} s-${a('size', 'md')} t-${a('tone', 'default')}`;
    this.$root.className = base + (dis ? ' is-disabled' : '') + (this.rootExtra?.() ?? '');
    this.$root.setAttribute('aria-disabled', String(dis));
    this.$inp.disabled = dis;
    this.sync?.();
    this._paintSel();
  }

  // ── idle demo (catalog card): types a code on a loop without taking focus ──
  _onHostDown = () => { if (this._demoTok && (this.hasAttribute('demo') && this.getAttribute('demo') !== 'false')) this._demoStop(true); };
  _onHostFocus = () => { if (this._demoTok && (this.hasAttribute('demo') && this.getAttribute('demo') !== 'false')) this._demoStop(true); };
  _wait(ms) { return new Promise((r) => { const t = setTimeout(() => { this._timers.delete(t); r(); }, ms); this._timers.add(t); }); }
  _demoStart() {
    this._demoStop(false);
    const tok = ++this._demoTok;
    const alive = () => tok === this._demoTok && this.isConnected;
    this._silent = true;
    this._demoFocus = true;
    (async () => {
      while (alive()) {
        await (this.demo ? this.demo(alive) : this._demoType(alive));
        if (!alive()) return;
      }
    })();
  }
  _demoStop(reset) {
    if (!this._demoTok) return;
    this._demoTok = 0;
    for (const t of this._timers) clearTimeout(t);
    this._timers.clear();
    this._silent = false;
    this._demoFocus = false;
    this.demoStopped?.();
    if (reset) this._apply('', true);
    this._paintSel();
  }
  demoCode() { return (this._numeric() ? '48291375301642' : 'K7Q2M9X4B8R3TZ').slice(0, this._n); }
  async _demoType(alive) {
    const code = this.demoCode();
    this._set('', 0, 'clear');
    await this._wait(380);
    for (const ch of code) {
      if (!alive()) return;
      this._set(this._v + ch, this._v.length + 1, 'type');
      await this._wait(150 + Math.random() * 150);
    }
    await this._wait(1700);
    while (this._v.length && alive()) {
      this._set(this._v.slice(0, -1), this._v.length - 1, 'delete');
      await this._wait(55);
    }
    await this._wait(420);
  }

  // ── tiny rAF scheduler: every spring of the element shares one loop that
  //    stops itself once all of them report settled ─────────────────────────
  _anim(step) {
    this._steps.add(step);
    if (!this._raf) this._raf = requestAnimationFrame(this._tick);
  }
  _tick = (t) => {
    const dt = Math.min(0.032, this._last ? (t - this._last) / 1000 : 1 / 60);
    this._last = t;
    for (const s of this._steps) if (!s(dt)) this._steps.delete(s);
    if (this._steps.size) this._raf = requestAnimationFrame(this._tick);
    else { this._raf = 0; this._last = 0; }
  };
  _num(name, def) { const v = parseFloat(this.getAttribute(name) ?? ''); return Number.isFinite(v) ? v : def; }

  // subclass hooks (defaults)
  build() {}
  slots() {}
  paint() {}
}

const TICK = [['M12 2C6.49 2 2 6.49 2 12C2 17.51 6.49 22 12 22C17.51 22 22 17.51 22 12C22 6.49 17.51 2 12 2ZM16.78 9.7L11.11 15.37C10.97 15.51 10.78 15.59 10.58 15.59C10.38 15.59 10.19 15.51 10.05 15.37L7.22 12.54C6.93 12.25 6.93 11.77 7.22 11.48C7.51 11.19 7.99 11.19 8.28 11.48L10.58 13.78L15.72 8.64C16.01 8.35 16.49 8.35 16.78 8.64C17.07 8.93 17.07 9.4 16.78 9.7Z', 'f']];
const DANGER = [
  ['M12 9V14', 's'],
  ['M12 21.41H5.94C2.47 21.41 1.02 18.93 2.7 15.9L5.82 10.28L8.76 5C10.54 1.79 13.46 1.79 15.24 5L18.18 10.29L21.3 15.91C22.98 18.94 21.52 21.42 18.06 21.42H12V21.41Z', 's'],
  ['M11.99 17H12', 's', 2],
];

const CSS = `
.vf { --msg-h: 20px; padding-block: calc(var(--msg-h) + 12px); }
.vf__row { position: relative; display: flex; align-items: center; gap: var(--gap); max-width: 100%; will-change: transform; }
.vf__slot {
  --rl: var(--r); --rr: var(--r);
  position: relative; display: grid; place-items: center;
  width: var(--cw); height: var(--ch); flex: 0 1 var(--cw); min-width: 30px;
  border: 1px solid var(--line); border-radius: var(--rl) var(--rr) var(--rr) var(--rl);
  background: var(--vf-bg, transparent);
  transition: border-color 220ms ease, background-color 220ms ease;
}
.vf__slot.is-hover { border-color: var(--line-hi); background: var(--fill); }
.vf__slot.is-filled { border-color: var(--line-hi); }
.vf__slot.is-active { border-color: var(--accent); background: rgb(var(--ring) / .04); }
.vf__ch { font-size: var(--fs); font-weight: 600; line-height: 1; transition: color 220ms ease; }
.vf__ch.is-in { animation: vf-in 260ms cubic-bezier(.2, 1.4, .4, 1) both; }
@keyframes vf-in { from { opacity: 0; transform: scale(.6); } }
.vf__rip { border-radius: inherit; }

/* verifying: a light runs across the locked slots */
.vf.st-verifying .vf__slot { animation: vf-sweep 1.1s ease-in-out infinite; animation-delay: calc(var(--i) * 90ms); }
@keyframes vf-sweep { 0%, 100% { border-color: var(--line); } 30% { border-color: var(--accent); background: rgb(var(--ring) / .06); } 60% { border-color: var(--line); } }
.vf.st-verifying .vf__ch { color: var(--hint); }
.vf.st-verifying .caret, .vf.st-success .caret { display: none; }

/* success / error recolour */
.vf.st-success { --ok: var(--inp-t-success-rest, #4cc38a); }
.vf.st-success .vf__slot { border-color: var(--ok); background: rgb(76 195 138 / .07); }
.vf.st-error { --bad: var(--inp-t-danger-rest, #ff6369); }
.vf.st-error .vf__slot { border-color: var(--bad); }
.vf.st-error .vf__ch { color: var(--bad); }

/* the status line — always has text, so it never pops in empty */
.vf__msg {
  position: absolute; left: 0; right: 0; bottom: 0; height: var(--msg-h); /* adaptado para BLU: antes sobresalía 40 px y en celular daba scroll */
  display: flex; align-items: center; justify-content: center; gap: 6px;
  font-size: 13px; line-height: 1; color: var(--hint); white-space: nowrap;
  pointer-events: none;
}
.vf__msg > * { transition: opacity 180ms ease, transform 260ms cubic-bezier(.3, 1.5, .5, 1); }
.vf__msg.is-swap > * { opacity: 0; transform: translateY(4px); transition: none; }
.vf__ico { width: 16px; height: 16px; flex: none; display: none; }
.vf__spin { width: 14px; height: 14px; flex: none; display: none; animation: vf-rot .8s linear infinite; }
.vf__spin circle { fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 40 100; }
@keyframes vf-rot { to { transform: rotate(360deg); } }
.vf.st-idle .vf__msg { color: var(--muted); }
.vf.st-verifying .vf__spin { display: block; }
.vf.st-success .vf__msg { color: var(--inp-t-success-hint, #4cc38a); }
.vf.st-success .vf__ok { display: block; }
.vf.st-error .vf__msg { color: var(--inp-t-danger-hint, #ff9592); }
.vf.st-error .vf__bad { display: block; }
@media (prefers-reduced-motion: reduce) {
  .vf.st-verifying .vf__slot { animation: none; border-color: var(--accent); }
  .vf__spin { animation-duration: 3s; }
  .vf__ch.is-in { animation: none; }
  .vf__slot, .vf__msg > * { transition: none; }
}
`;

const MSG = {
  idle: (n) => `Escribe los ${n} dígitos`, // textos adaptados para BLU
  verifying: () => 'Verificando…',
  success: () => 'Correo confirmado',
  error: () => 'Ese código no es válido',
};

class VsOtpVerify extends OtpCore {
  static formAssociated = true;
  static observedAttributes = ['length', 'value', 'type', 'size', 'tone', 'color', 'disabled', 'autofocus', 'demo', 'status', 'expected', 'delay', 'stiffness', 'damping'];
  static CSS = CSS;
  static ROOT = 'vf';
  $chars = [];
  #m = []; #shake = new Spring(620, 13); #el = 0; #run = false; #clearT = 0; #okT = 0;
  #st = 'idle'; #gap = 8;

  build() {
    this.$row = el('div', 'vf__row');
    this.$msg = el('div', 'vf__msg', { role: 'status', 'aria-live': 'polite' });
    const spin = document.createElementNS(SVGNS, 'svg');
    spin.setAttribute('viewBox', '0 0 24 24'); spin.setAttribute('class', 'vf__spin'); spin.setAttribute('aria-hidden', 'true');
    const c = document.createElementNS(SVGNS, 'circle');
    c.setAttribute('cx', '12'); c.setAttribute('cy', '12'); c.setAttribute('r', '9');
    spin.append(c);
    this.$txt = el('span', 'vf__txt');
    this.$msg.append(spin, vsIcon(TICK, 'vf__ico vf__ok'), vsIcon(DANGER, 'vf__ico vf__bad'), this.$txt);
    this.$root.append(this.$row, this.$msg);
  }
  slots(n) {
    this.$row.replaceChildren();
    this.$slots = []; this.$chars = []; this.#m = [];
    for (let i = 0; i < n; i++) {
      const s = el('div', 'vf__slot', { 'aria-hidden': 'true' });
      s.style.setProperty('--i', String(i));
      const ch = el('span', 'vf__ch');
      s.append(el('span', 'fx-ripples vf__rip'), ch, el('span', 'caret'));
      this.$row.append(s);
      this.$slots.push(s); this.$chars.push(ch);
      this.#m.push(new Spring());
    }
    this.$row.append(this.$inp);
    this.#writeMerge();
  }
  disconnected() { clearTimeout(this.#clearT); clearTimeout(this.#okT); this.#run = false; }
  rootExtra() { return ` st-${this.#st}`; }
  sync() {
    const st = this.getAttribute('status') ?? 'idle';
    if (st !== this.#st) this.#enter(st);
    this.#text();
  }
  #text() {
    const t = (MSG[this.#st] || MSG.idle)(this._n);
    if (this.$txt.textContent === t) return;
    this.$txt.textContent = t;
    if (still()) return;
    this.$msg.classList.add('is-swap'); void this.$msg.offsetWidth; this.$msg.classList.remove('is-swap');
  }
  get status() { return this.#st; }
  set status(v) { this.setAttribute('status', String(v)); }

  #enter(st) {
    const prev = this.#st;
    this.#st = ['idle', 'verifying', 'success', 'error'].includes(st) ? st : 'idle';
    this.$root.classList.remove('st-idle', 'st-verifying', 'st-success', 'st-error');
    this.$root.classList.add(`st-${this.#st}`);
    this.$inp.readOnly = this.#st === 'verifying' || this.#st === 'success';
    clearTimeout(this.#clearT);
    this.#gap = parseFloat(getComputedStyle(this.$row).columnGap) || 8;
    const k = this._num('stiffness', 260), d = this._num('damping', 17);
    const c = (this._n - 1) / 2;
    this.#m.forEach((s, i) => {
      s.k = k * (1 + i * 0.03); s.d = d;
      s.target = this.#st === 'success' ? 1 : 0;
      // close in from the edges: the outermost slots move first
      s.at = this.#st === 'success' ? Math.min(i, this._n - 1 - i) * 45 : 0;
    });
    if (this.#st === 'error' && prev !== 'error') {
      this.#shake.target = 0; this.#shake.v = still() ? 0 : -1100;
      // a wrong code wipes itself and hands the caret back
      if (!this._silent) this.#clearT = setTimeout(() => {
        if (this.#st !== 'error') return;
        this._set('', 0, 'clear');
        this.setAttribute('status', 'idle');
        if (this._focus) this._selectSlot(0);
      }, 1200);
    }
    this.#el = 0;
    if (still()) { for (const s of this.#m) s.snap(); this.#shake.snap(); this.#writeMerge(); }
    else if (!this.#run) { this.#run = true; this._anim(this.#step); }
    if (this._ready && prev !== this.#st) this.dispatchEvent(new CustomEvent('status', { bubbles: true, composed: true, detail: { value: this._v, status: this.#st } }));
  }
  #step = (dt) => {
    this.#el += dt * 1000;
    let busy = false;
    for (const s of this.#m) {
      if (this.#el < (s.at || 0)) { busy = true; continue; }
      s.step(dt);
      if (s.settled) s.snap(); else busy = true;
    }
    this.#shake.step(dt);
    if (this.#shake.settled) this.#shake.snap(); else busy = true;
    this.#writeMerge();
    if (!busy) { this.#run = false; return false; }
    return true;
  };
  #writeMerge() {
    const n = this.$slots.length; if (!n) return;
    const gap = this.#gap;
    const c = (n - 1) / 2;
    for (let i = 0; i < n; i++) {
      const m = this.#m[i].x, mc = clamp(m, 0, 1.2);
      // slide toward the centre by the gaps on that side (+1px so borders overlap)
      const dx = (c - i) * (gap + 1) * m;
      const s = this.$slots[i];
      s.style.transform = Math.abs(dx) > 0.01 ? `translate3d(${dx.toFixed(2)}px,0,0)` : '';
      const inner = `calc(var(--r) * ${(1 - clamp(mc, 0, 1)).toFixed(3)})`;
      s.style.setProperty('--rl', i === 0 ? 'var(--r)' : inner);
      s.style.setProperty('--rr', i === n - 1 ? 'var(--r)' : inner);
    }
    const x = this.#shake.x;
    this.$row.style.transform = Math.abs(x) > 0.05 ? `translate3d(${x.toFixed(2)}px,0,0)` : '';
  }

  paint(prev, v, source) {
    for (let i = 0; i < this.$chars.length; i++) {
      const ch = v[i] ?? '', node = this.$chars[i];
      if (node.textContent === ch) continue;
      node.textContent = ch;
      if (ch && source !== 'attr') this._kick(node, 'is-in', source === 'paste' ? i * 34 : 0);
    }
    // editing after an error starts over
    if (this.#st === 'error' && source !== 'clear' && source !== 'attr' && v !== prev) this.setAttribute('status', 'idle');
    // client-side check when `expected` is given
    const exp = this.getAttribute('expected');
    if (exp != null && v.length === this._n && prev.length < this._n && source !== 'attr' && !this._silent) {
      this.setAttribute('status', 'verifying');
      clearTimeout(this.#okT);
      this.#okT = setTimeout(() => this.setAttribute('status', this._clean(exp) === this._v ? 'success' : 'error'), this._num('delay', 900));
    }
  }
  #round = 0;
  async demo(alive) {
    const ok = this.#round++ % 2 === 0;
    const code = this.demoCode();
    this.setAttribute('status', 'idle');
    this._set('', 0, 'clear');
    await this._wait(500);
    for (const ch of code) {
      if (!alive()) return;
      this._set(this._v + ch, this._v.length + 1, 'type');
      await this._wait(140 + Math.random() * 130);
    }
    if (!alive()) return;
    this.setAttribute('status', 'verifying');
    await this._wait(1300);
    if (!alive()) return;
    this.setAttribute('status', ok ? 'success' : 'error');
    await this._wait(ok ? 2000 : 1300);
    if (!alive()) return;
    if (ok) { this.setAttribute('status', 'idle'); await this._wait(500); }
    while (this._v.length && alive()) { this._set(this._v.slice(0, -1), this._v.length - 1, 'delete'); await this._wait(45); }
    if (!ok) this.setAttribute('status', 'idle');
    await this._wait(300);
  }
  demoStopped() { this.setAttribute('status', 'idle'); }
  press(e, i) {
    if (still() || this.$inp.readOnly) return;
    const s = this.$slots[i];
    if (s) pressRipple(s, s.querySelector('.vf__rip'), e, { tilt: false, max: 3 });
  }
}

if (globalThis.customElements && !customElements.get('vs-otp-verify')) customElements.define('vs-otp-verify', VsOtpVerify);
