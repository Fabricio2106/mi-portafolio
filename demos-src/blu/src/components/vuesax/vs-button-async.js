// <vs-button-async> — native Web Component. ZERO dependencies.
// <vs-button-async label="Save changes"></vs-button-async>
//
// A button that owns the whole life of an async action: idle → loading →
// success | error. Press it and it fires `action` with { waitUntil(promise) };
// hand it your promise and the button follows it — spinner while pending, a
// green "Saved" that falls back to idle after `duration`, or a red "Retry" that
// shakes once and stays until pressed again. While loading it stays focusable
// (aria-disabled + aria-busy, never `disabled`), so keyboard focus is not lost
// mid-request. The width springs between the labels; the labels hand over with
// a blur. Without a handler it simulates the request (`simulate`).
// Also: el.run(promise) to drive it from code, `state` to control it.

const HTMLElement = globalThis.HTMLElement ?? class {}; // SSR: no DOM on the server

// A property set before this element was defined lands as an own property that
// hides the class setter; each connect hands it back (WC.md rule 10).
const vsUpgradeProps = (el, keys) => {
  for (const k of keys) {
    if (!Object.prototype.hasOwnProperty.call(el, k)) continue;
    const v = el[k];
    delete el[k];
    el[k] = v;
  }
};

// `color` — repaints the base colour with any CSS colour by writing the design
// tokens on the host. Our own base colour reads the opt-in --vs-color handle,
// so the default look never moves while `color` is empty.
let vsBrandProbe;
function vsBrandRgb(value) {
  vsBrandProbe ||= document.createElement('canvas').getContext('2d');
  if (!vsBrandProbe) return null;
  vsBrandProbe.fillStyle = '#000';
  vsBrandProbe.fillStyle = value;
  const s = vsBrandProbe.fillStyle;
  if (s.charAt(0) === '#') return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
  const m = s.match(/[\d.]+/g);
  return m && m.length >= 3 ? [+m[0], +m[1], +m[2]] : null;
}
const VS_BRAND_TOKENS = ['--ui-accent', '--inp-accent', '--btn-primary-bg', '--card-ink', '--ui-ring', '--inp-ring', '--fx-tint', '--ring', '--rip', '--ui-accent-fg', '--badge-solid-fg', '--btn-primary-fg', '--accent-fg', '--btn-primary-rip', '--btn-primary-glow', '--btn-primary-bg-hover', '--vs-color', '--vs-color-rgb', '--vs-color-fg'];
function vsApplyColor(host, value) {
  const rgb = value ? vsBrandRgb(String(value).trim()) : null;
  if (!rgb) { for (const t of VS_BRAND_TOKENS) host.style.removeProperty(t); return; }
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

// tiny DOM helper — the structure is built once, never through innerHTML
function el(tag, cls, attrs) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]);
  return n;
}
// Iconsax glyphs, built with createElementNS (never DOMParser).
// def = { f: true } for bold (filled) paths, otherwise 1.5px round strokes.
function icon(def, cls) {
  const NS = 'http://www.w3.org/2000/svg';
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('aria-hidden', 'true');
  if (cls) s.setAttribute('class', cls);
  for (const d of def.d) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', d);
    if (def.f) p.setAttribute('fill', 'currentColor');
    else {
      p.setAttribute('stroke', 'currentColor'); p.setAttribute('stroke-width', '1.5');
      p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round');
    }
    s.appendChild(p);
  }
  return s;
}
// linear + bold pair: the bold cut shows on a solid ink surface (house rule:
// a glyph on a white / solid-ink fill is filled from rest), linear elsewhere
function ico2(lin, bold, cls) {
  const s = el('span', cls || 'bas__ico');
  const a = icon(lin, 'i-l'), b = icon(bold, 'i-b');
  s.append(a, b);
  return s;
}
const _reduced = () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const _num = (host, n, d, lo, hi) => {
  const v = parseFloat(host.getAttribute(n));
  return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d;
};
// restart a CSS animation on a node (class stays, animation replays)
const _replay = (n) => { n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; };

// ── proximity glow engine (shared, module-level; lights the border) ─────────
const _subs = new Set();
let _gx = 0, _gy = 0, _hasPtr = false, _graf = 0, _gon = false, _io = null;
function _gflush() {
  _graf = 0; if (!_hasPtr) return;
  for (const s of _subs) {
    if (!s.visible) continue;
    if (s.disabled()) { if (s.lastI !== 0) { s.el.style.setProperty('--glow', '0'); s.lastI = 0; } continue; }
    if (!s.rect) s.rect = s.el.getBoundingClientRect();
    const r = s.rect;
    const nx = Math.max(r.left, Math.min(_gx, r.right)), ny = Math.max(r.top, Math.min(_gy, r.bottom));
    const i = Math.max(0, 1 - Math.hypot(_gx - nx, _gy - ny) / s.radius);
    if (i === 0 && s.lastI === 0) continue;
    // positions in layout px: divide out any ancestor scale (catalog cards)
    const k = s.el.offsetWidth ? r.width / s.el.offsetWidth : 1;
    s.el.style.setProperty('--gx', `${(_gx - r.left) / k}px`);
    s.el.style.setProperty('--gy', `${(_gy - r.top) / k}px`);
    s.el.style.setProperty('--glow', i.toFixed(3)); s.lastI = i;
  }
}
function _gmove(e) { _gx = e.clientX; _gy = e.clientY; _hasPtr = true; if (!_graf) _graf = requestAnimationFrame(_gflush); }
function _ginval() { for (const s of _subs) s.rect = null; if (_hasPtr && !_graf) _graf = requestAnimationFrame(_gflush); }
function attachGlow(el, radius, disabled) {
  if (!_gon) {
    _gon = true;
    globalThis.addEventListener?.('pointermove', _gmove, { passive: true });
    globalThis.addEventListener?.('scroll', _ginval, { passive: true, capture: true });
    globalThis.addEventListener?.('resize', _ginval, { passive: true });
    _io = new IntersectionObserver((es) => { for (const e of es) for (const s of _subs) if (s.el === e.target) { s.visible = e.isIntersecting; if (e.isIntersecting) s.rect = null; } });
  }
  const s = { el, radius, disabled, rect: null, visible: true, lastI: 0 };
  _subs.add(s); _io.observe(el);
  return () => { _subs.delete(s); _io.unobserve(el); };
}

// one independent ripple node per press — removes itself when it ends.
// Coordinates are divided by the ancestor scale so a zoomed card still lands
// the drop under the finger.
function ripple(btn, layer, e, cls) {
  const r = btn.getBoundingClientRect(), o = btn.offsetWidth;
  const k = r.width && o ? r.width / o : 1;
  const x = (e.clientX - r.left) / k, y = (e.clientY - r.top) / k;
  const w = r.width / k, h = r.height / k;
  const size = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) * 2;
  const rip = el('span', cls);
  rip.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
  rip.addEventListener('animationend', () => rip.remove());
  layer.appendChild(rip);
  while (layer.childElementCount > 5) layer.firstElementChild.remove();
}

// x = position, v = velocity (units/s). Velocity is public: blur/squash read it.
class Spring {
  x = 0;
  v = 0;
  target = 0;
  constructor(k, d) { this.k = k; this.d = d; }
  step(dt) {
    const h = dt / 2; // two substeps: a stiff spring survives a 32ms frame
    for (let i = 0; i < 2; i++) {
      const a = -this.k * (this.x - this.target) - this.d * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
  }
  get settled() { return Math.abs(this.v) < 0.002 && Math.abs(this.x - this.target) < 0.002; }
  snap() { this.x = this.target; this.v = 0; }
}

// The shell spring: when the content changes, the button's WIDTH springs from
// where it was to the new natural width (measured off computed style — layout
// px, immune to an ancestor zoom). The content is centred and the shell does
// not clip, so mid-flight the new label overhangs and is pulled back in. A
// change during flight continues from the current width with its velocity.
// At rest the inline width is cleared, so the button stays fluid.
class Shell {
  #n; #s; #a = 0; #b = 0; #raf = 0; #last = 0;
  constructor(node, k = 210, d = 19) { this.#n = node; this.#s = new Spring(k, d); }
  tune(k, d) { this.#s.k = k; this.#s.d = d; }
  // read BEFORE mutating the content
  width() { return parseFloat(getComputedStyle(this.#n).width) || 0; }
  // call AFTER mutating the content, with the width read before
  go(w0) {
    const n = this.#n;
    const running = !!this.#raf;
    const vpx = running ? this.#s.v * (this.#b - this.#a) : 0;
    n.style.width = '';
    const w1 = parseFloat(getComputedStyle(n).width) || 0;
    if (_reduced() || !w0 || !w1 || Math.abs(w1 - w0) < 0.5 || !globalThis.requestAnimationFrame) { this.stop(); return; }
    this.#a = w0; this.#b = w1;
    this.#s.x = 0; this.#s.target = 1; this.#s.v = vpx / (w1 - w0);
    n.style.width = `${w0}px`;
    if (!running) { this.#last = 0; this.#raf = requestAnimationFrame(this.#tick); }
  }
  stop() { if (this.#raf) cancelAnimationFrame(this.#raf); this.#raf = 0; this.#n.style.width = ''; }
  #tick = (t) => {
    const dt = Math.min(0.032, this.#last ? (t - this.#last) / 1000 : 1 / 60);
    this.#last = t;
    this.#s.step(dt);
    if (this.#s.settled) { this.stop(); return; }
    this.#n.style.width = `${(this.#a + (this.#b - this.#a) * this.#s.x).toFixed(2)}px`;
    this.#raf = requestAnimationFrame(this.#tick);
  };
}

// Label handover inside a grid stack: every option sits in the same cell; the
// active one is in flow (it alone sizes the stack), the rest are lifted out
// absolutely, centred on it, so the outgoing one can blur away in place.
function swapIn(stack, key) {
  for (const n of stack.children) {
    const on = n.dataset.k === key;
    const was = n.classList.contains('is-on');
    if (on) { if (!was) { n.className = 'opt is-on'; _replay(n); } }
    else if (was) { n.className = 'opt is-out'; _replay(n); }
    else if (!n.classList.contains('is-out')) n.className = 'opt is-off';
  }
}
const SWAP_CSS = `
  .stack{ position:relative; display:grid; align-items:center; justify-items:center; }
  .opt{ grid-area:1/1; display:inline-flex; align-items:center; gap:inherit; white-space:nowrap; }
  .opt.is-on{ animation:sw-in 420ms cubic-bezier(.2,.9,.25,1.15) both; }
  .opt.is-out, .opt.is-off{ position:absolute; left:50%; top:50%; translate:-50% -50%; pointer-events:none; }
  .opt.is-out{ animation:sw-out 240ms ease-in both; }
  .opt.is-off{ opacity:0; visibility:hidden; }
  @keyframes sw-in{ from{ opacity:0; filter:blur(6px); transform:translateY(.45em) scale(.92); } to{ opacity:1; filter:blur(0); transform:none; } }
  @keyframes sw-out{ from{ opacity:1; filter:blur(0); transform:none; } to{ opacity:0; filter:blur(6px); transform:translateY(-.45em) scale(.92); visibility:hidden; } }
  @media (prefers-reduced-motion: reduce){ .opt.is-on, .opt.is-out{ animation:none; } .opt.is-out{ opacity:0; visibility:hidden; } }
`;

// Shared button skeleton (same height / padding / radius / font tokens as
// VsButton). `solid` = ink CTA (white on dark, black on light), `soft` = the
// secondary surface with a hairline, `ghost` = transparent until hovered.
const BTN_CSS = `
  :host{ display:inline-flex; max-width:100%; vertical-align:middle; -webkit-tap-highlight-color:transparent; }
  :host([hidden]){ display:none; }
  :host([block]){ display:flex; width:100%; }
  :host([block]) .bas{ width:100%; }
  .bas{ --h:var(--ctrl-h-md,40px); --r:var(--ctrl-r-md,12px); --fs:var(--ctrl-fs-md,14px); --px:var(--ctrl-px-md,14px); --gap:8px; --ico:18px;
    --_bg:var(--vs-color, var(--btn-primary-bg,#ededed)); --_fg:var(--vs-color-fg, var(--btn-primary-fg,#000000));
    --_hov:var(--vs-color, var(--btn-primary-bg-hover,#ffffff)); --_bd:transparent;
    --_ring:var(--vs-color, var(--inp-text,#ededed));
    --fx-tint:var(--btn-primary-glow,0 0 0); --rip:var(--btn-primary-rip,0 0 0);
    position:relative; isolation:isolate; box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; gap:var(--gap);
    height:var(--h); min-width:0; max-width:100%; margin:0; padding:0 var(--px); border:1px solid var(--_bd); border-radius:calc(var(--r) * var(--r-mult,1));
    background:var(--_bg); color:var(--_fg); font:inherit; font-size:var(--fs); font-weight:500; line-height:1; letter-spacing:-.01em; white-space:nowrap;
    cursor:pointer; user-select:none; -webkit-user-select:none; outline:none; touch-action:manipulation;
    transition:transform 280ms cubic-bezier(.34,1.56,.64,1), background-color 220ms, border-color 220ms, color 220ms, opacity 200ms; }
  .bas--sm{ --h:var(--ctrl-h-sm,32px); --r:var(--ctrl-r-sm,10px); --fs:var(--ctrl-fs-sm,13px); --px:var(--ctrl-px-sm,12px); --gap:6px; --ico:16px; }
  .bas--lg{ --h:var(--ctrl-h-lg,48px); --r:var(--ctrl-r-lg,14px); --fs:var(--ctrl-fs-lg,15px); --px:var(--ctrl-px-lg,18px); --gap:9px; --ico:20px; }
  .bas--r-none{ --r:0px; } .bas--r-subtle{ --r:8px; } .bas--r-pill{ --r:999px; }
  @supports (corner-shape: squircle){ .bas--r-squircle{ corner-shape:squircle; --r-mult:1.7; } }
  .bas--soft{ --_bg:var(--btn-secondary-bg,#1a1a1a); --_fg:var(--vs-color, var(--inp-text,#ededed)); --_hov:var(--btn-secondary-bg-hover,#242424);
    --_bd:var(--inp-border,#2a2a2a); --fx-tint:var(--vs-color-rgb, 255 255 255); --rip:var(--vs-color-rgb, 255 255 255); }
  .bas--soft:hover:not(:disabled){ --_bd:var(--inp-border-hover,#3d3d3d); }
  .bas--ghost{ --_bg:transparent; --_fg:var(--vs-color, var(--inp-text,#ededed)); --_hov:var(--inp-hover-bg,rgba(255,255,255,.06));
    --fx-tint:var(--vs-color-rgb, 255 255 255); --rip:var(--vs-color-rgb, 255 255 255); }
  .bas:hover:not(:disabled){ background:var(--_hov); }
  .bas:active:not(:disabled){ transform:scale(.965); }
  .bas:focus-visible{ outline:2px solid var(--_ring); outline-offset:2px; }
  .bas:disabled{ opacity:.45; cursor:not-allowed; }
  .bas__ico{ flex:none; display:grid; place-items:center; width:var(--ico); height:var(--ico); }
  .bas__ico > svg{ grid-area:1/1; display:block; width:100%; height:100%; }
  .bas__ico > .i-b{ display:none; }
  .bas--solid .bas__ico > .i-l{ display:none; } .bas--solid .bas__ico > .i-b{ display:block; }
  .bas__glow{ position:absolute; inset:-1px; z-index:1; border-radius:inherit; padding:1px; pointer-events:none;
    background:radial-gradient(60px circle at var(--gx,50%) var(--gy,50%), rgb(var(--fx-tint)/.6), rgb(var(--fx-tint)/.3) 40%, rgb(var(--fx-tint)/0) 80%),
      radial-gradient(180px circle at var(--gx,50%) var(--gy,50%), rgb(var(--fx-tint)/.4), rgb(var(--fx-tint)/.1) 55%, rgb(var(--fx-tint)/0) 85%);
    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); -webkit-mask-composite:xor;
    mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); mask-composite:exclude;
    opacity:calc(var(--glow,0) * .6); transition:opacity 140ms; }
  .bas__rips{ position:absolute; inset:0; z-index:0; border-radius:inherit; overflow:hidden; pointer-events:none; }
  .bas__rip{ position:absolute; border-radius:50%; pointer-events:none; transform:translate(-50%,-50%) scale(0); opacity:0;
    background:radial-gradient(circle, rgb(var(--rip)/.34) 0%, rgb(var(--rip)/.14) 40%, transparent 72%);
    animation:rip-grow 720ms cubic-bezier(.22,1,.36,1) forwards, rip-fade 720ms ease-out forwards; }
  @keyframes rip-grow{ to{ transform:translate(-50%,-50%) scale(1); } }
  @keyframes rip-fade{ from{ opacity:.9; } to{ opacity:0; } }
  .sr{ position:absolute; width:1px; height:1px; margin:-1px; overflow:hidden; clip:rect(0 0 0 0); white-space:nowrap; border:0; }
  @media (pointer: coarse){ .bas{ min-height:40px; } .bas--sm{ --h:40px; } }
  @media (prefers-reduced-motion: reduce){
    .bas{ transition:none; } .bas:active:not(:disabled){ transform:none; } .bas__rip{ display:none; }
  }
`;

const ICONS = {
  upload: { d: ['M9 17V11L7 13', 'M9 11L11 13', 'M22 10V15C22 20 20 22 15 22H9C4 22 2 20 2 15V9C2 4 4 2 9 2H14', 'M22 10H18C15 10 14 9 14 6V2L22 10Z'] },
  uploadBold: { f: true, d: ['M20.5 10.19H17.61C15.24 10.19 13.31 8.26 13.31 5.89V3C13.31 2.45 12.86 2 12.31 2H8.07C4.99 2 2.5 4 2.5 7.57V16.43C2.5 20 4.99 22 8.07 22H15.93C19.01 22 21.5 20 21.5 16.43V11.19C21.5 10.64 21.05 10.19 20.5 10.19ZM11.53 13.53C11.38 13.68 11.19 13.75 11 13.75C10.81 13.75 10.62 13.68 10.47 13.53L9.75 12.81V17C9.75 17.41 9.41 17.75 9 17.75C8.59 17.75 8.25 17.41 8.25 17V12.81L7.53 13.53C7.24 13.82 6.76 13.82 6.47 13.53C6.18 13.24 6.18 12.76 6.47 12.47L8.47 10.47C8.76 10.18 9.24 10.18 9.53 10.47L11.53 12.47C11.82 12.76 11.82 13.24 11.53 13.53Z', 'M17.43 8.81C18.38 8.82 19.7 8.82 20.83 8.82C21.4 8.82 21.7 8.15 21.3 7.75C19.86 6.3 17.28 3.69 15.8 2.21C15.39 1.8 14.68 2.08 14.68 2.65V6.14C14.68 7.6 15.92 8.81 17.43 8.81Z'] },
  tick: { f: true, d: ['M12 2C6.49 2 2 6.49 2 12C2 17.51 6.49 22 12 22C17.51 22 22 17.51 22 12C22 6.49 17.51 2 12 2ZM16.78 9.7L11.11 15.37C10.97 15.51 10.78 15.59 10.58 15.59C10.38 15.59 10.19 15.51 10.05 15.37L7.22 12.54C6.93 12.25 6.93 11.77 7.22 11.48C7.51 11.19 7.99 11.19 8.28 11.48L10.58 13.78L15.72 8.64C16.01 8.35 16.49 8.35 16.78 8.64C17.07 8.93 17.07 9.4 16.78 9.7Z'] },
  danger: { f: true, d: ['M21.76 15.92L15.36 4.4C14.5 2.85 13.31 2 12 2C10.69 2 9.5 2.85 8.64 4.4L2.24 15.92C1.43 17.39 1.34 18.8 1.99 19.91C2.64 21.02 3.92 21.63 5.6 21.63H18.4C20.08 21.63 21.36 21.02 22.01 19.91C22.66 18.8 22.57 17.38 21.76 15.92ZM11.25 9C11.25 8.59 11.59 8.25 12 8.25C12.41 8.25 12.75 8.59 12.75 9V14C12.75 14.41 12.41 14.75 12 14.75C11.59 14.75 11.25 14.41 11.25 14V9ZM12.71 17.71C12.52 17.89 12.26 18 12 18C11.74 18 11.48 17.89 11.29 17.71C11.11 17.52 11 17.26 11 17C11 16.74 11.11 16.48 11.29 16.29C11.66 15.92 12.34 15.92 12.71 16.29C12.89 16.48 13 16.74 13 17C13 17.26 12.89 17.52 12.71 17.71Z'] },
};

const CSS = BTN_CSS + SWAP_CSS + `
  .bas{ overflow:visible; }
  .bas__row{ position:relative; z-index:2; gap:var(--gap); }
  .bas__row .opt{ gap:var(--gap); }
  .bas__spin{ flex:none; width:calc(var(--ico) - 3px); height:calc(var(--ico) - 3px); margin:1.5px; box-sizing:border-box; border-radius:50%;
    border:2px solid currentColor; border-top-color:transparent; border-left-color:color-mix(in srgb, currentColor 35%, transparent);
    animation:bas-spin .75s linear infinite; }
  @keyframes bas-spin{ to{ transform:rotate(360deg); } }
  .bas__dots::after{ content:'…'; display:inline-block; width:1em; text-align:left; animation:bas-dots 1.2s steps(4,end) infinite; }
  @keyframes bas-dots{ from{ clip-path:inset(0 100% 0 0); } to{ clip-path:inset(0 0 0 0); } }
  .bas__ico svg{ transform-origin:50% 50%; }
  .opt.is-on .bas__ico svg{ animation:bas-pop 520ms cubic-bezier(.3,1.6,.5,1) both; }
  @keyframes bas-pop{ 0%{ transform:scale(.4) rotate(-14deg); } 100%{ transform:none; } }
  .bas--t-danger{ --_bg:var(--vs-color, #e5484d); --_fg:#ffffff; --_hov:#d93d42; --fx-tint:255 255 255; --rip:255 255 255; --_ring:#e5484d; }
  .bas--t-warn{ --_bg:var(--vs-color, #f5a524); --_fg:#1d1300; --_hov:#e8981a; --_ring:#f5a524; }
  .bas--t-success{ --_bg:var(--vs-color, #16a34a); --_fg:#ffffff; --_hov:#138a3f; --fx-tint:255 255 255; --rip:255 255 255; --_ring:#16a34a; }
  .bas--soft.bas--t-danger, .bas--ghost.bas--t-danger{ --_bg:rgba(229,72,77,.12); --_fg:#e5484d; --_hov:rgba(229,72,77,.18); --_bd:rgba(229,72,77,.35); }
  .bas--soft.bas--t-warn, .bas--ghost.bas--t-warn{ --_bg:rgba(245,165,36,.12); --_fg:#c27c0e; --_hov:rgba(245,165,36,.18); --_bd:rgba(245,165,36,.4); }
  .bas--soft.bas--t-success, .bas--ghost.bas--t-success{ --_bg:rgba(22,163,74,.12); --_fg:#16a34a; --_hov:rgba(22,163,74,.18); --_bd:rgba(22,163,74,.35); }
  /* result states always read as a solid status fill, whatever the variant */
  .bas.is-success{ --_bg:var(--bas-ok, #16a34a); --_hov:var(--bas-ok, #16a34a); --_fg:#ffffff; --_bd:transparent; --_ring:var(--bas-ok, #16a34a); --fx-tint:255 255 255; --rip:255 255 255; }
  .bas.is-error{ --_bg:var(--bas-err, #e5484d); --_hov:var(--bas-err-hover, #d93d42); --_fg:#ffffff; --_bd:transparent; --_ring:var(--bas-err, #e5484d); --fx-tint:255 255 255; --rip:255 255 255; }
  .bas.is-loading{ cursor:progress; }
  .bas.is-loading:active{ transform:none; }
  .bas.is-shake .bas__row{ animation:bas-shake 520ms cubic-bezier(.36,.07,.19,.97) both; }
  @keyframes bas-shake{ 10%,90%{ transform:translateX(-1px); } 20%,80%{ transform:translateX(2.5px); } 30%,50%,70%{ transform:translateX(-4px); } 40%,60%{ transform:translateX(4px); } }
  @media (prefers-reduced-motion: reduce){
    .bas__spin{ animation-duration:1.6s; } .bas__dots::after{ animation:none; }
    .opt.is-on .bas__ico svg, .bas.is-shake .bas__row{ animation:none; }
  }
`;

class VsButtonAsync extends HTMLElement {
  static observedAttributes = ['label', 'loading-label', 'success-label', 'error-label', 'state', 'simulate', 'duration', 'variant', 'size', 'radius', 'tone', 'color', 'block', 'disabled', 'demo'];

  #btn; #rips; #stack; #live; #shell; #txt = {};
  #state = 'idle';
  #seq = 0;            // bumps on every run: a stale promise never lands
  #alt = false;        // alternate simulate: flips each run
  #hold = 0; #sim = 0; #demoT = 0; #detach = null;

  constructor() {
    super();
    const root = this.attachShadow({ mode: 'open' });
    const style = el('style'); style.textContent = CSS;
    this.#btn = el('button', 'bas', { type: 'button', part: 'button' });
    const glow = el('span', 'bas__glow fx-glow', { 'aria-hidden': 'true' });
    this.#rips = el('span', 'bas__rips', { 'aria-hidden': 'true' });
    this.#stack = el('span', 'stack bas__row', { part: 'label' });
    const mk = (k, lead) => {
      const o = el('span', 'opt is-off'); o.dataset.k = k;
      const t = el('span', k === 'loading' ? 'bas__dots' : ''); this.#txt[k] = t;
      o.append(lead, t); this.#stack.append(o);
    };
    const ico = (def) => { const s = el('span', 'bas__ico'); s.append(icon(def)); return s; };
    mk('idle', ico2(ICONS.upload, ICONS.uploadBold));
    mk('loading', el('span', 'bas__spin', { 'aria-hidden': 'true' }));
    mk('success', ico(ICONS.tick));
    mk('error', ico(ICONS.danger));
    this.#btn.append(glow, this.#rips, this.#stack);
    this.#live = el('span', 'sr', { role: 'status', 'aria-live': 'polite' });
    root.append(style, this.#btn, this.#live);
    this.#shell = new Shell(this.#btn);
    this.#stack.firstChild.className = 'opt is-on';

    this.#btn.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || this.#blocked()) return;
      ripple(this.#btn, this.#rips, e, 'bas__rip');
    });
    this.#btn.addEventListener('click', () => { if (!this.#blocked()) this.run(); });
    this.#btn.addEventListener('animationend', (e) => { if (e.animationName === 'bas-shake') this.#btn.classList.remove('is-shake'); });
  }

  connectedCallback() {
    vsUpgradeProps(this, []);
    vsApplyColor(this, this.getAttribute('color'));
    this.#sync();
    this.#detach ||= attachGlow(this, 180, () => this.hasAttribute('disabled') || this.#state === 'loading');
    this.#armDemo();
  }
  disconnectedCallback() {
    this.#detach?.(); this.#detach = null;
    clearTimeout(this.#hold); clearTimeout(this.#sim); clearTimeout(this.#demoT);
    this.#shell.stop();
  }
  attributeChangedCallback(name, oldV, newV) {
    if (!this.#btn) return;
    if (name === 'color') vsApplyColor(this, newV);
    if (name === 'state' && newV && newV !== this.#state) { this.#seq++; clearTimeout(this.#sim); this.#set(newV, false); return; }
    if (name === 'demo') { this.#armDemo(); return; }
    this.#sync();
  }

  get state() { return this.#state; }

  // Public: drive it from code. Pass a promise (or nothing and let `action`
  // listeners hand one over through waitUntil).
  run(promise) {
    if (this.#state === 'loading' || this.hasAttribute('disabled')) return;
    const id = ++this.#seq;
    clearTimeout(this.#hold);
    this.#set('loading');
    let p = promise || null;
    if (!p) {
      const ev = new CustomEvent('action', { bubbles: true, composed: true, cancelable: true, detail: { waitUntil: (x) => { p = x; } } });
      this.dispatchEvent(ev);
      if (!p && ev.defaultPrevented) { this.#set('idle'); return; }
    }
    if (!p) p = this.#simulate();
    Promise.resolve(p).then(
      (value) => { if (id === this.#seq) this.#settle(true, value); },
      (error) => { if (id === this.#seq) this.#settle(false, error); },
    );
  }

  #simulate() {
    const mode = this.getAttribute('simulate') || 'success';
    const ok = mode === 'alternate' ? (this.#alt = !this.#alt) : mode !== 'error';
    return new Promise((res, rej) => { this.#sim = setTimeout(() => (ok ? res() : rej(new Error('Request failed'))), 1300); });
  }
  #settle(ok, detail) {
    this.#set(ok ? 'success' : 'error');
    this.dispatchEvent(new CustomEvent(ok ? 'success' : 'error', { bubbles: true, composed: true, detail }));
    if (ok) {
      const ms = _num(this, 'duration', 1800, 0, 60000);
      if (ms > 0) this.#hold = setTimeout(() => this.#set('idle'), ms);
    }
  }

  #blocked() { return this.hasAttribute('disabled') || this.#state === 'loading'; }

  #set(state, announce = true) {
    if (!['idle', 'loading', 'success', 'error'].includes(state)) state = 'idle';
    const w0 = this.#shell.width();
    this.#state = state;
    this.#sync();
    swapIn(this.#stack, state);
    this.#shell.go(w0);
    if (state === 'error' && !_reduced()) { this.#btn.classList.remove('is-shake'); void this.#btn.offsetWidth; this.#btn.classList.add('is-shake'); }
    if (announce) {
      const msg = state === 'loading' ? `${this.#txt.loading.textContent}…` : state === 'success' ? this.#txt.success.textContent
        : state === 'error' ? `Error. ${this.#txt.error.textContent}` : '';
      this.#live.textContent = msg;
    }
  }

  #sync() {
    const a = (n, d) => this.getAttribute(n) ?? d;
    const v = a('variant', 'solid');
    this.#btn.className = `bas bas--${v === 'solid' ? 'solid' : v} bas--${a('size', 'md')} bas--r-${a('radius', 'rounded')}`
      + (a('tone', 'default') !== 'default' ? ` bas--t-${a('tone', 'default')}` : '') + ` is-${this.#state}`
      + (this.#btn.classList.contains('is-shake') ? ' is-shake' : '');
    this.#btn.disabled = this.hasAttribute('disabled');
    this.#txt.idle.textContent = a('label', 'Save changes');
    this.#txt.loading.textContent = a('loading-label', 'Saving');
    this.#txt.success.textContent = a('success-label', 'Saved');
    this.#txt.error.textContent = a('error-label', 'Retry');
    const busy = this.#state === 'loading';
    this.#btn.setAttribute('aria-busy', String(busy));
    if (busy) this.#btn.setAttribute('aria-disabled', 'true'); else this.#btn.removeAttribute('aria-disabled');
    const name = this.getAttribute('aria-label');
    if (name) this.#btn.setAttribute('aria-label', name); else this.#btn.removeAttribute('aria-label');
  }

  // Demo: the full lifecycle on a loop, driven through the same internal
  // transitions as a real press — no synthetic clicks (they would leave the
  // shadow and navigate the catalog card).
  #armDemo() {
    clearTimeout(this.#demoT);
    if (!(this.hasAttribute('demo') && this.getAttribute('demo') !== 'false') || !this.isConnected) return;
    const steps = [
      [1100, 'loading'], [1500, 'success'], [1700, 'idle'],
      [1100, 'loading'], [1500, 'error'], [1600, 'loading'], [1300, 'success'], [1700, 'idle'],
    ];
    let i = 0;
    const next = () => {
      if (!(this.hasAttribute('demo') && this.getAttribute('demo') !== 'false') || !this.isConnected) return;
      const [ms, st] = steps[i++ % steps.length];
      this.#demoT = setTimeout(() => { this.#set(st, false); next(); }, ms);
    };
    this.#set('idle', false);
    next();
  }
}
if (globalThis.customElements && !customElements.get('vs-button-async')) customElements.define('vs-button-async', VsButtonAsync);
