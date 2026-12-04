// vs-fx.js — OPTIONAL shared effects helper for the Vuesax vanilla WCs.
// Zero dependencies. Copy this file ALONGSIDE a component that imports it, OR
// inline the pieces you need directly into the component (like vs-button.js
// does — 0 imports). Two effects live here:
//   attachGlow(el, radius, disabled) → proximity border glow (module-level rAF,
//     one shared pointer listener for every subscriber on the page).
//   pressRipple(host, ripples, e)    → material ripple + press tilt.
// Plus FX_CSS: the `.fx-glow` / `.fx-ripple` CSS as a string to paste into a
// component's shadow <style>. Glow nodes MUST carry class `fx-glow` so the
// headless verifier can assert the glow is out of flow (position:absolute).

// ── proximity glow engine (shared, module-level) ─────────────────────────────
// ── neighbour light engine (shared; a coloured element lights its neighbours) ─
// A LAMP is any element carrying `color` (vsApplyColor parks the parsed channels
// on --vs-color-rgb) or marked data-lamp. Everything registered here gets one
// gradient layer PER lamp in reach — never an averaged blend, which would turn
// two lamps into a single muddy light sitting between them. Each layer is the
// lamp's own box inflated by the reach, so a wide lamp throws a wide band and
// not a round blob from its middle, with its intensity baked into its alphas.
// Written into --lit / --lit-ring / --lit-fill on the host; --glow is left
// alone, it belongs to the cursor and other rules read it as 0..1.
// Pasted whole into every component (files stay dependency-free): the first one
// to load installs the shared state on globalThis, the rest reuse it.
const _lit = globalThis[Symbol.for('vs-light')] ||= (() => {
  const subs = new Set();
  const REACH = 110, FALLOFF = 1.6, GAIN = 1.7, CORE_R = 34, HALO_R = 72;
  const RING_CORE = [[.6, 0], [.42, 30], [.16, 58], [0, 82]];
  const RING_HALO = [[.6, 0], [.27, 42], [.08, 66], [0, 85]];
  const FILL = [[.85, 0], [.4, 42], [.12, 66], [0, 84]];
  let raf = 0, io = null;

  // The falloff starts at the lamp's own rim (p0), so its body stays at full:
  // inside the box there is no falloff, the light just leaves it.
  const layer = (R, l, stops) => {
    const rx = l.w / 2 + R, ry = l.h / 2 + R, p0 = (l.h / 2) / ry;
    return `radial-gradient(${rx.toFixed(1)}px ${ry.toFixed(1)}px at ${l.x.toFixed(1)}px ${l.y.toFixed(1)}px,`
      + stops.map(([a, p]) => ` rgb(${l.rgb} / ${(a * l.k).toFixed(3)}) ${((p0 + (p / 100) * (1 - p0)) * 100).toFixed(1)}%`).join(',') + ')';
  };

  // The candidate list is cached: a MutationObserver marks it stale when a
  // `color` / `data-lamp` attribute changes or the tree is edited, so a scroll
  // frame no longer pays for a document-wide querySelectorAll.
  let cand = null, mo = null;
  function lamps() {
    if (!cand) {
      cand = [...document.querySelectorAll('[color],[data-lamp]')];
      if (!mo && globalThis.MutationObserver) {
        mo = new MutationObserver(() => { cand = null; });
        mo.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['color', 'data-lamp'] });
      }
    }
    const out = [];
    for (const el of cand) {
      if (!el.isConnected) continue;
      const cs = getComputedStyle(el);
      const rgb = cs.getPropertyValue('--vs-color-rgb').trim()
        || (el.hasAttribute('data-lamp') ? (cs.backgroundColor.match(/[\d.]+/g) || []).slice(0, 3).join(' ') : '');
      if (rgb) out.push({ el, rgb, rect: el.getBoundingClientRect() });
    }
    return out;
  }

  function flush() {
    raf = 0;
    if (!subs.size) return;
    const src = lamps();
    for (const s of subs) {
      if (!s.visible) continue;
      if (!src.length) { if (s.on) { s.el.style.setProperty('--lit', '0'); s.on = false; } continue; }
      const r = s.el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const hit = [];
      for (const l of src) {
        if (l.el === s.el || l.el.contains(s.el) || s.el.contains(l.el)) continue;
        // gap between the two boxes — the distance the cursor engine measures too
        const ex = Math.max(l.rect.left, Math.min(cx, l.rect.right));
        const ey = Math.max(l.rect.top, Math.min(cy, l.rect.bottom));
        const nx = Math.max(r.left, Math.min(ex, r.right));
        const ny = Math.max(r.top, Math.min(ey, r.bottom));
        const i = Math.max(0, 1 - Math.hypot(ex - nx, ey - ny) / REACH) ** FALLOFF * GAIN;
        if (!i) continue;
        hit.push({ rgb: l.rgb, k: Math.min(1, i), w: l.rect.width, h: l.rect.height,
          x: l.rect.left + l.rect.width / 2 - r.left, y: l.rect.top + l.rect.height / 2 - r.top });
      }
      if (!hit.length) {
        // fade out, but KEEP the layers: dropping them would swap the colour
        // mid-transition and flash whatever the fallback paints
        if (s.on) { s.el.style.setProperty('--lit', '0'); s.on = false; }
        continue;
      }
      hit.sort((a, b) => a.k - b.k); // brightest last = on top
      s.el.style.setProperty('--lit-ring', hit.flatMap((l) => [layer(CORE_R, l, RING_CORE), layer(HALO_R, l, RING_HALO)]).join(','));
      s.el.style.setProperty('--lit-fill', hit.map((l) => layer(HALO_R, l, FILL)).join(','));
      s.el.style.setProperty('--lit', '1'); s.on = true;
    }
  }

  const kick = () => { if (!raf) raf = requestAnimationFrame(flush); };
  globalThis.addEventListener?.('scroll', kick, { passive: true, capture: true });
  globalThis.addEventListener?.('resize', kick, { passive: true });
  // lamps that move (a drag, a transition) can't be caught by those two —
  // call vsLight() after moving one
  globalThis.vsLight = kick;

  return {
    add(el) {
      io ||= new IntersectionObserver((es) => {
        for (const e of es) for (const s of subs) if (s.el === e.target) s.visible = e.isIntersecting;
        kick();
      });
      const s = { el, visible: true, on: false };
      subs.add(s); io.observe(el); kick();
      return () => { subs.delete(s); io.unobserve(el); };
    },
  };
})();

const _subs = new Set();
let _px = 0, _py = 0, _hasPtr = false, _raf = 0, _on = false, _io = null;
function _flush() {
  _raf = 0; if (!_hasPtr) return;
  for (const s of _subs) {
    if (!s.visible) continue;
    if (s.disabled()) { if (s.lastI !== 0) { s.el.style.setProperty('--glow', '0'); s.lastI = 0; } continue; }
    if (!s.rect) s.rect = s.el.getBoundingClientRect();
    const r = s.rect;
    const nx = Math.max(r.left, Math.min(_px, r.right)), ny = Math.max(r.top, Math.min(_py, r.bottom));
    const i = Math.max(0, 1 - Math.hypot(_px - nx, _py - ny) / s.radius);
    if (i === 0 && s.lastI === 0) continue;
    s.el.style.setProperty('--gx', `${_px - r.left}px`);
    s.el.style.setProperty('--gy', `${_py - r.top}px`);
    s.el.style.setProperty('--glow', i.toFixed(3)); s.lastI = i;
  }
}
function _move(e) { _px = e.clientX; _py = e.clientY; _hasPtr = true; if (!_raf) _raf = requestAnimationFrame(_flush); }
function _inval() { for (const s of _subs) s.rect = null; if (_hasPtr && !_raf) _raf = requestAnimationFrame(_flush); }

export function attachGlow(el, radius = 200, disabled = () => false) {
  if (!_on) {
    _on = true;
    globalThis.addEventListener?.('pointermove', _move, { passive: true });
    globalThis.addEventListener?.('scroll', _inval, { passive: true, capture: true });
    globalThis.addEventListener?.('resize', _inval, { passive: true });
    _io = new IntersectionObserver((es) => { for (const e of es) for (const s of _subs) if (s.el === e.target) { s.visible = e.isIntersecting; if (e.isIntersecting) s.rect = null; } });
  }
  const s = { el, radius, disabled, rect: null, visible: true, lastI: 0 };
  _subs.add(s); _io.observe(el);
  // whatever takes cursor light takes neighbour light too — same surface,
  // so there is no second list of elements to keep in sync
  const unlit = _lit.add(el);
  return () => { _subs.delete(s); _io.unobserve(el); unlit(); }; // call in disconnectedCallback
}

// ── material ripple + press tilt ─────────────────────────────────────────────
export function pressRipple(host, ripples, e, { tilt = true, max = 6 } = {}) {
  const r = host.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  const dx = Math.max(x, r.width - x), dy = Math.max(y, r.height - y), size = Math.hypot(dx, dy) * 2;
  const rip = document.createElement('span');
  rip.className = 'fx-ripple';
  rip.style.cssText = `left:${x}px;top:${y}px;width:${size}px;height:${size}px`;
  rip.addEventListener('animationend', () => rip.remove());
  ripples.appendChild(rip);
  while (ripples.childElementCount > max) ripples.firstElementChild.remove();
  if (tilt) {
    const nx = Math.max(-1, Math.min(1, (x / r.width - 0.5) * 2)), ny = Math.max(-1, Math.min(1, (y / r.height - 0.5) * 2));
    const damp = 1 - 0.2 * Math.min(Math.abs(nx), Math.abs(ny));
    host.style.transform = `perspective(450px) rotateX(${(-ny * 15 * damp).toFixed(2)}deg) rotateY(${(nx * 10 * damp).toFixed(2)}deg) scale(.96)`;
  }
}

// ── CSS snippet (paste into a component's shadow <style>) ─────────────────────
export const FX_CSS = `
  .fx-glow{ position:absolute; inset:-1px; z-index:1; border-radius:inherit; padding:1px; pointer-events:none;
    background:
      radial-gradient(60px circle at var(--gx,50%) var(--gy,50%),
        rgb(var(--fx-tint,255 255 255)/.6), rgb(var(--fx-tint,255 255 255)/.42) 30%, rgb(var(--fx-tint,255 255 255)/.16) 58%, rgb(var(--fx-tint,255 255 255)/0) 82%),
      radial-gradient(200px circle at var(--gx,50%) var(--gy,50%),
        rgb(var(--fx-tint,255 255 255)/.6), rgb(var(--fx-tint,255 255 255)/.27) 42%, rgb(var(--fx-tint,255 255 255)/.08) 66%, rgb(var(--fx-tint,255 255 255)/0) 85%);
    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); -webkit-mask-composite:xor;
    mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0); mask-composite:exclude;
    opacity:calc(var(--glow,0)*.63); transition:opacity 140ms; }
  .fx-ripples{ position:absolute; inset:0; z-index:0; border-radius:inherit; overflow:hidden; pointer-events:none; }
  .fx-ripple{ position:absolute; z-index:1; pointer-events:none; border-radius:50%; transform:translate(-50%,-50%) scale(0);
    background:radial-gradient(circle, rgb(var(--rip,255 255 255)/.38) 0%, rgb(var(--rip,255 255 255)/.20) 24%, rgb(var(--rip,255 255 255)/.09) 44%, rgb(var(--rip,255 255 255)/.03) 60%, transparent 76%);
    opacity:0; will-change:transform,opacity;
    animation:fx-rip 780ms cubic-bezier(.22,1,.36,1) forwards, fx-fade 780ms cubic-bezier(.25,.1,.25,1) forwards; }
  @keyframes fx-rip{ from{ transform:translate(-50%,-50%) scale(0); } to{ transform:translate(-50%,-50%) scale(1); } }
  @keyframes fx-fade{ from{ opacity:.8; } to{ opacity:0; } }
  @media (prefers-reduced-motion:reduce){ .fx-ripple{ display:none; } }
`;
