// <vs-anim-scroll-reveal-text> — native Web Component. ZERO dependencies. Copy
// this ONE file, then use <vs-anim-scroll-reveal-text text="…"> anywhere:
// React, Svelte, Vue, vanilla. No framework, no runtime.
//
// Scroll Reveal Text. A paragraph whose
// words start out dim (low opacity + blur) and light up one by one as an
// internal, self-contained vertical scroller advances 0→1. The text stays
// pinned/centered; the reveal is pure opacity/blur/color — no canvas, so it is
// crisp at any size and works inside a fixed-size card without page scroll.
//
// Reduced motion (matchMedia) → every word renders fully revealed and the
// scroll driver is never attached. This is scroll-driven, not rAF-driven (the
// browser already throttles scroll to ~1/frame and we only read metrics), so
// there is no animation loop; the scroll handler is gated by #inView / #dead.

const HTMLElement = globalThis.HTMLElement ?? class {}; // SSR: no DOM on the server

// Page theme from the class a utility framework puts on <html>/<body> (Tailwind darkMode:'class',
// shadcn, next-themes). 'dark' | 'light' | null; mq=true falls back to prefers-color-scheme.
// Order everywhere: data-theme → this class → prefers-color-scheme.
let vsMqDark;
const vsClassTheme = (mq) => {
  const d = globalThis.document;
  if (d) for (const n of [d.documentElement, d.body]) {
    const c = n && n.classList;
    if (c && c.contains('dark')) return 'dark';
    if (c && c.contains('light')) return 'light';
  }
  if (!mq || !globalThis.matchMedia) return null;
  return (vsMqDark ??= globalThis.matchMedia('(prefers-color-scheme: dark)')).matches ? 'dark' : 'light';
};

const CSS = `
  :host{ display:block; position:relative; width:100%; height:100%; }
  .anim-srt {
    position: relative;
    width: 100%;
    height: 100%;
    min-height: 320px;
    aspect-ratio: 16 / 10;
    overflow: hidden;
    box-shadow: 0 24px 60px -20px rgba(10, 10, 20, 0.55);
    font-family: inherit;
  }
  /* Centered text layer, always visible; the reveal is only opacity/blur. */
  .anim-srt__stage {
    position: absolute;
    inset: 0;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .anim-srt__text {
    margin: 0;
    padding: 0 9%;
    line-height: 1.35;
    letter-spacing: -0.01em;
    text-align: left;
  }
  /* Transparent scroller on top; its tall track generates the travel. */
  .anim-srt__scroller {
    position: absolute;
    inset: 0;
    z-index: 2;
    overflow-y: auto;
    overflow-x: hidden;
    scrollbar-width: none;
    -webkit-overflow-scrolling: touch;
  }
  .anim-srt__scroller::-webkit-scrollbar {
    display: none;
  }
  .anim-srt__track {
    height: 280%;
  }
  .anim-srt__word {
    display: inline-block;
    white-space: pre;
    will-change: opacity, filter, transform;
  }
  .anim-srt__word.is-space {
    filter: none !important;
  }
  .anim-srt__bar {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 3px;
    background: rgba(255, 255, 255, 0.08);
    z-index: 3;
  }
  .anim-srt__bar-fill {
    width: 100%;
    height: 100%;
    transform-origin: left center;
    background: linear-gradient(90deg, rgba(160, 140, 255, 0.9), rgba(120, 200, 255, 0.9));
    transition: transform 90ms linear;
  }
  /* Light "day" version (only when the default navy card is in use): the card
     becomes the page itself — no backdrop, no drop shadow — and the rail flips
     to dark ink so it still reads on white. */
  .anim-srt.is-light { box-shadow: none; }
  .anim-srt.is-light .anim-srt__bar { background: rgba(0, 0, 0, 0.08); }
  .anim-srt.is-light .anim-srt__bar-fill {
    background: linear-gradient(90deg, rgba(92, 64, 240, 0.95), rgba(20, 140, 230, 0.95));
  }

  /* Adaptado para BLU: sin caja ni scroll propio; el texto ocupa su alto y avanza con el scroll de la página. */
  :host{ height:auto; }
  .anim-srt{ height:auto; min-height:0; aspect-ratio:auto; box-shadow:none; }
  .anim-srt__stage{ position:static; display:block; }
  .anim-srt__text{ padding:0; text-align:inherit; font-size:clamp(27px, 3vw, 38px) !important; line-height:1.3; }
  .anim-srt__scroller, .anim-srt__bar{ display:none; }
`;

const DEFAULT_TEXT =
  'We design and build digital products that feel effortless, move with intention and reveal themselves exactly when you need them.';

function clamp(n, min = 0, max = 1) {
  return Math.max(min, Math.min(max, n));
}
// Linear mix of two hex colors (#rrggbb) by t 0→1.
function hex(h) {
  const m = /^#?([0-9a-f]{6})$/i.exec(String(h).trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  const pa = hex(a);
  const pb = hex(b);
  if (!pa || !pb) return b;
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
}

class VsAnimScrollRevealText extends HTMLElement {
  static observedAttributes = [
    'text',
    'font-size',
    'font-weight',
    'active-color',
    'dim-color',
    'dim-opacity',
    'blur',
    'stagger',
    'bg-color',
    'border-radius',
    'theme',
  ];

  #root; #stage; #text; #scroller; #barFill;
  #words = [];        // [{ span, real }]  real = -1 for whitespace
  #realCount = 0;
  #progress = 0;
  #dead = false;
  #inView = true;
  #io = null;
  #reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Theme: 1 = dark (original look), 0 = light day version (default colours only).
  #dark = 1; #mo = null; #mql = null;
  // Idle driver: with nobody scrolling, the reveal plays by itself in a loop
  // (sweep in → hold → sweep back) so the card is alive and the cover clip shows
  // the effect. The first real scroll hands control to the user for good.
  #idle = true; #raf = 0; #t0 = 0;
  static CYCLE = 8;       // seconds per idle loop
  static PHASE = 1.9;     // start part-way in, so frame 0 already reads
  get cycle() { return VsAnimScrollRevealText.CYCLE; }

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = CSS;

    // Structure built ONCE. Word spans are built once too (rebuilt only if the
    // `text` attribute actually changes) — never per frame, never via innerHTML.
    this.#root = document.createElement('div');
    this.#root.className = 'anim-srt';

    this.#stage = document.createElement('div');
    this.#stage.className = 'anim-srt__stage';
    this.#text = document.createElement('p');
    this.#text.className = 'anim-srt__text';
    this.#stage.appendChild(this.#text);

    this.#scroller = document.createElement('div');
    this.#scroller.className = 'anim-srt__scroller';
    this.#scroller.setAttribute('aria-hidden', 'true');
    const track = document.createElement('div');
    track.className = 'anim-srt__track';
    this.#scroller.appendChild(track);

    const bar = document.createElement('div');
    bar.className = 'anim-srt__bar';
    bar.setAttribute('aria-hidden', 'true');
    this.#barFill = document.createElement('div');
    this.#barFill.className = 'anim-srt__bar-fill';
    bar.appendChild(this.#barFill);

    this.#root.append(this.#stage, this.#scroller, bar);
    shadow.append(style, this.#root);
  }

  connectedCallback() {
    this.#dead = false;
    this.#readTheme();
    this.#mo = new MutationObserver(this.#onTheme);
    this.#mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] }); globalThis.document?.body && this.#mo?.observe?.(globalThis.document.body, { attributes: true, attributeFilter: ['class'] });
    this.#mql = matchMedia('(prefers-color-scheme: dark)');
    this.#mql.addEventListener('change', this.#onTheme);
    this.#buildWords();
    this.#applyStyles();

    if (this.#reduced) {
      // Fully revealed, frozen — no scroll driver.
      this.#progress = 1;
      this.#render();
      return;
    }

    // Adaptado para BLU: el avance sale del scroll de la página.
    window.addEventListener('scroll', this.#onPage, { passive: true });
    window.addEventListener('resize', this.#onPage, { passive: true });
    this.#onPage();
  }

  // Empieza cuando el texto ya está a la vista (85 % del alto) y termina cerca del tercio superior (30 %).
  #onPage = () => {
    if (this.#dead) return;
    const vh = window.innerHeight;
    this.#progress = clamp((vh * 0.85 - this.getBoundingClientRect().top) / (vh * 0.55));
    this.#render();
  };

  disconnectedCallback() {
    this.#dead = true;
    window.removeEventListener('scroll', this.#onPage);
    window.removeEventListener('resize', this.#onPage);
    cancelAnimationFrame(this.#raf); this.#raf = 0;
    this.#io?.disconnect();
    this.#io = null;
    this.#mo?.disconnect(); this.#mo = null;
    this.#mql?.removeEventListener('change', this.#onTheme); this.#mql = null;
    this.#scroller.removeEventListener('scroll', this.#onScroll);
    this.#scroller.removeEventListener('wheel', this.#onUser);
    this.#scroller.removeEventListener('touchstart', this.#onUser);
    this.#scroller.removeEventListener('keydown', this.#onUser);
    document.removeEventListener('visibilitychange', this.#evaluate);
  }

  #readTheme() {
    let t = (this.getAttribute('theme') || 'auto').toLowerCase();
    if (t !== 'light' && t !== 'dark') {
      const attr = this.closest('[data-theme]')?.getAttribute('data-theme') || (document.documentElement.getAttribute('data-theme') || vsClassTheme());
      t = attr === 'dark' || attr === 'light' ? attr : ((vsClassTheme(true) === 'dark') ? 'dark' : 'light');
    }
    this.#dark = t === 'dark' ? 1 : 0;
  }

  #onTheme = () => {
    if (this.#dead) return;
    this.#readTheme();
    this.#applyStyles();
    this.#render();
  };

  #onUser = () => {
    if (!this.#idle) return;
    this.#idle = false;
    cancelAnimationFrame(this.#raf); this.#raf = 0;
    // continue from where the idle show left the text: park the scroller there
    const el = this.#scroller;
    const max = el.scrollHeight - el.clientHeight;
    if (max > 0) el.scrollTop = this.#progress * max;
  };

  #evaluate = () => {
    if (this.#dead || this.#reduced) return;
    const run = this.#idle && this.#inView && !document.hidden;
    if (run && !this.#raf) this.#raf = requestAnimationFrame(this.#tick);
    else if (!run && this.#raf) { cancelAnimationFrame(this.#raf); this.#raf = 0; }
  };

  // Idle progress over one loop: sweep in (0→1, eased) · hold · sweep back.
  static idleProgress(sec) {
    const C = VsAnimScrollRevealText.CYCLE;
    const u = (((sec + VsAnimScrollRevealText.PHASE) % C) + C) % C;
    const ease = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
    if (u < 5) return ease(u / 5);
    if (u < 6.4) return 1;
    return 1 - ease((u - 6.4) / 1.6);
  }

  #tick = (t) => {
    this.#raf = 0;
    if (this.#dead || !this.#idle) return;
    if (!this.#t0) this.#t0 = t;
    this.#progress = VsAnimScrollRevealText.idleProgress((t - this.#t0) / 1000);
    this.#render();
    this.#evaluate();
  };

  attributeChangedCallback(name, oldV, newV) {
    if (this.#dead || oldV === newV || !this.isConnected) return;
    if (name === 'theme') { this.#onTheme(); return; }
    if (name === 'text') this.#buildWords();
    this.#applyStyles();
    this.#render();
  }

  // ── param readers (SAME defaults as the SFC) ────────────────────────────────
  #str(name, def) {
    const v = this.getAttribute(name);
    return v === null ? def : v;
  }
  #num(name, def) {
    const v = this.getAttribute(name);
    if (v === null) return def;
    const n = Number(v);
    return Number.isFinite(n) ? n : def;
  }

  // Build the word spans once (from current `text`). Uses node APIs, not
  // innerHTML. Only called on connect and when `text` changes.
  #buildWords() {
    const text = this.#str('text', DEFAULT_TEXT) ?? '';
    const parts = text.split(/(\s+)/).filter((w) => w.length > 0);
    this.#words = [];
    let real = 0;
    const frag = document.createDocumentFragment();
    for (const w of parts) {
      const isSpace = /^\s+$/.test(w);
      const span = document.createElement('span');
      span.className = isSpace ? 'anim-srt__word is-space' : 'anim-srt__word';
      span.textContent = w;
      frag.appendChild(span);
      this.#words.push({ span, real: isSpace ? -1 : real++ });
    }
    this.#realCount = real;
    this.#text.replaceChildren(frag);
  }

  // Apply container / text inline styles from attributes.
  #applyStyles() {
    // Light: the default navy card is page → transparent (a hand-picked bg stays).
    const bg = this.#str('bg-color', '#0b0a1a');
    const lightCard = !this.#dark && bg.toLowerCase() === '#0b0a1a';
    this.#root.classList.toggle('is-light', lightCard);
    this.#root.style.background = lightCard ? 'transparent' : bg;
    this.#root.style.borderRadius = this.#num('border-radius', 20) + 'px';
    this.#text.style.fontSize = this.#num('font-size', 34) + 'px';
    this.#text.style.fontWeight = String(this.#num('font-weight', 600));
  }

  #onScroll = () => {
    if (this.#dead || !this.#inView) return;
    if (this.#idle) { // the idle show owns progress until the user takes over
      if (!this.#t0) { this.#progress = VsAnimScrollRevealText.idleProgress(0); this.#render(); }
      return;
    }
    const el = this.#scroller;
    const max = el.scrollHeight - el.clientHeight;
    this.#progress = max > 0 ? clamp(el.scrollTop / max) : 1;
    this.#render();
  };

  // Paint the current progress onto every word (opacity + blur + color + lift)
  // and the progress bar. Pure style writes — no layout reads, no DOM rebuild.
  #render() {
    if (this.#dead) return;
    const dimOpacity = this.#num('dim-opacity', 0.16);
    const blur = this.#num('blur', 6);
    const stagger = this.#num('stagger', 2.2);
    let dimColor = this.#str('dim-color', '#f4f2ff');
    let activeColor = this.#str('active-color', '#f4f2ff');
    // Light: the default near-white ink becomes the theme's near-black ink.
    if (!this.#dark) {
      if (dimColor.toLowerCase() === '#f4f2ff') dimColor = '#0b0a1a';
      if (activeColor.toLowerCase() === '#f4f2ff') activeColor = '#0b0a1a';
    }
    const n = this.#realCount || 1;
    const head = this.#progress * (n + stagger);

    for (const { span, real } of this.#words) {
      if (real < 0) continue; // whitespace keeps its defaults
      const r = clamp((head - real) / stagger);
      const opacity = dimOpacity + (1 - dimOpacity) * r;
      const blurPx = blur * (1 - r);
      const s = span.style;
      s.opacity = String(opacity);
      s.filter = blurPx > 0.05 ? `blur(${blurPx.toFixed(2)}px)` : 'none';
      s.color = mix(dimColor, activeColor, r);
      s.transform = `translateY(${((1 - r) * 0.6).toFixed(4)}em)`;
    }
    this.#barFill.style.transform = `scaleX(${this.#progress})`;
  }
}

if (globalThis.customElements && !customElements.get('vs-anim-scroll-reveal-text')) customElements.define('vs-anim-scroll-reveal-text', VsAnimScrollRevealText);
