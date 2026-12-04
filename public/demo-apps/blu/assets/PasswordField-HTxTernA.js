import{r as e}from"./rolldown-runtime-BLXQ4ufn.js";import{f as t,t as n}from"./react-BDJWVEnM.js";import{p as r,t as i}from"./Typography-DnAJtLV_.js";import{n as a,t as o}from"./vs-fx-OcGyHyYT.js";var s=e(t(),1),c=globalThis.HTMLElement??class{},l=(e,t)=>{for(let n of t){if(!Object.prototype.hasOwnProperty.call(e,n))continue;let t=e[n];delete e[n],e[n]=t}},u=`http://www.w3.org/2000/svg`,d=()=>typeof matchMedia<`u`&&matchMedia(`(prefers-reduced-motion: reduce)`).matches,f={eye:[[`s`,`M15.58 11.9999C15.58 13.9799 13.98 15.5799 12 15.5799C10.02 15.5799 8.42004 13.9799 8.42004 11.9999C8.42004 10.0199 10.02 8.41992 12 8.41992C13.98 8.41992 15.58 10.0199 15.58 11.9999Z`],[`s`,`M12 20.2707C15.53 20.2707 18.82 18.1907 21.11 14.5907C22.01 13.1807 22.01 10.8107 21.11 9.4007C18.82 5.8007 15.53 3.7207 12 3.7207C8.46997 3.7207 5.17997 5.8007 2.88997 9.4007C1.98997 10.8107 1.98997 13.1807 2.88997 14.5907C5.17997 18.1907 8.46997 20.2707 12 20.2707Z`]],"eye-slash":[[`s`,`M14.53 9.46992L9.47004 14.5299C8.82004 13.8799 8.42004 12.9899 8.42004 11.9999C8.42004 10.0199 10.02 8.41992 12 8.41992C12.99 8.41992 13.88 8.81992 14.53 9.46992Z`],[`s`,`M17.82 5.77047C16.07 4.45047 14.07 3.73047 12 3.73047C8.46997 3.73047 5.17997 5.81047 2.88997 9.41047C1.98997 10.8205 1.98997 13.1905 2.88997 14.6005C3.67997 15.8405 4.59997 16.9105 5.59997 17.7705`],[`s`,`M8.42004 19.5297C9.56004 20.0097 10.77 20.2697 12 20.2697C15.53 20.2697 18.82 18.1897 21.11 14.5897C22.01 13.1797 22.01 10.8097 21.11 9.39969C20.78 8.87969 20.42 8.38969 20.05 7.92969`],[`s`,`M15.5099 12.6992C15.2499 14.1092 14.0999 15.2592 12.6899 15.5192`],[`s`,`M9.47 14.5293L2 21.9993`],[`s`,`M22 2L14.53 9.47`]],lock:[[`s`,`M6 10V8C6 4.69 7 2 12 2C17 2 18 4.69 18 8V10`],[`s`,`M17 22H7C3 22 2 21 2 17V15C2 11 3 10 7 10H17C21 10 22 11 22 15V17C22 21 21 22 17 22Z`],[`d`,`M15.9965 16H16.0054`],[`d`,`M11.9955 16H12.0045`],[`d`,`M7.99451 16H8.00349`]]};function p(e,t=``){let n=document.createElementNS(u,`svg`);n.setAttribute(`viewBox`,`0 0 24 24`),n.setAttribute(`fill`,`none`),n.setAttribute(`aria-hidden`,`true`),t&&n.setAttribute(`class`,t);for(let[t,r]of f[e]||[]){let e=document.createElementNS(u,`path`);e.setAttribute(`d`,r),t===`f`?e.setAttribute(`fill`,`currentColor`):(e.setAttribute(`stroke`,`currentColor`),e.setAttribute(`stroke-width`,t===`d`?`2`:`1.5`),e.setAttribute(`stroke-linecap`,`round`),e.setAttribute(`stroke-linejoin`,`round`)),n.appendChild(e)}return n}function m(e,t,n,r){let i=document.createElement(e);if(t&&(i.className=t),r)for(let e in r)i.setAttribute(e,r[e]);return n&&n.appendChild(i),i}var h;function g(e){if(h||=document.createElement(`canvas`).getContext(`2d`),!h)return null;h.fillStyle=`#000`,h.fillStyle=e;let t=h.fillStyle;if(t.charAt(0)===`#`)return[parseInt(t.slice(1,3),16),parseInt(t.slice(3,5),16),parseInt(t.slice(5,7),16)];let n=t.match(/[\d.]+/g);return n&&n.length>=3?[+n[0],+n[1],+n[2]]:null}var _=[`--ui-accent`,`--inp-accent`,`--btn-primary-bg`,`--card-ink`,`--ui-ring`,`--inp-ring`,`--fx-tint`,`--ring`,`--rip`,`--ui-accent-fg`,`--badge-solid-fg`,`--btn-primary-fg`,`--accent-fg`,`--btn-primary-rip`,`--btn-primary-glow`,`--btn-primary-bg-hover`,`--vs-color`,`--vs-color-rgb`,`--vs-color-fg`];function v(e,t){let n=t?g(String(t).trim()):null;if(!n){for(let t of _)e.style.removeProperty(t);return}let r=e=>(e/=255,e<=.03928?e/12.92:((e+.055)/1.055)**2.4),i=.2126*r(n[0])+.7152*r(n[1])+.0722*r(n[2])>.45,a=`rgb(${n[0]} ${n[1]} ${n[2]})`,o=n.map(e=>Math.round(i?e*.92:e+(255-e)*.16)),s=(t,n)=>e.style.setProperty(t,n);for(let e of[`--ui-accent`,`--inp-accent`,`--btn-primary-bg`,`--card-ink`])s(e,a);s(`--btn-primary-bg-hover`,`rgb(${o[0]} ${o[1]} ${o[2]})`);for(let e of[`--ui-ring`,`--inp-ring`,`--fx-tint`,`--ring`,`--rip`])s(e,n.join(` `));for(let e of[`--ui-accent-fg`,`--badge-solid-fg`,`--btn-primary-fg`,`--accent-fg`])s(e,i?`#0b0b0b`:`#ffffff`);for(let e of[`--btn-primary-rip`,`--btn-primary-glow`])s(e,i?`0 0 0`:`255 255 255`);s(`--vs-color`,a),s(`--vs-color-rgb`,n.join(` `)),s(`--vs-color-fg`,i?`#0b0b0b`:`#ffffff`)}var y=new WeakMap,b=e=>e==null||e===!1?null:Array.isArray(e)?e.join(`,`):typeof e==`object`?JSON.stringify(e):String(e),x=(e,t)=>{let n=null;try{n=e.attachInternals?.()??null}catch{}let r={internals:n,initial:void 0,seeded:!1,ownDisabled:!1};y.set(e,r);let i=()=>{try{r.internals?.setFormValue(b(e.value))}catch{}};r.sync=i,e.addEventListener(`input`,i),e.addEventListener(`change`,n=>{i(),t&&n.target===e&&!(n instanceof InputEvent)&&e.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0}))})},S=e=>{let t=y.get(e);if(t){if(!t.seeded){t.seeded=!0;try{t.initial=e.value}catch{}}t.sync()}},C=e=>{let t=y.get(e);t&&t.seeded&&(e.value=t.initial,t.sync())},w=(e,t)=>{let n=y.get(e);if(!n||!t||e.hasAttribute(`disabled`))return;n.ownDisabled=!0,e.setAttribute(`disabled`,``);let r=[];for(let t=e.parentElement;t;t=t.parentElement)t.localName===`fieldset`&&r.push(t);n.watch?.disconnect(),n.watch=new MutationObserver(()=>{r.some(e=>e.disabled)&&e.isConnected||(n.watch.disconnect(),n.watch=null,n.ownDisabled&&(n.ownDisabled=!1,e.removeAttribute(`disabled`)))});for(let e of r)n.watch.observe(e,{attributes:!0,attributeFilter:[`disabled`]})},T=(e,t,n,r)=>{let i=y.get(e);try{i?.internals?.setValidity(t,n,r)}catch{}},E=class extends c{static formAssociated=!0;formResetCallback(){C(this)}formDisabledCallback(e){w(this,e)}focused=!1;_offs=[];_detach=null;_demoGen=0;_demoT=0;_demoOn=!1;_tookOver=!1;constructor(){super(),x(this,!1);let e=this.attachShadow({mode:`open`}),t=document.createElement(`style`);t.textContent=this.constructor.CSS,this.root=m(`div`,this.constructor.P),this.build(),e.append(t,this.root)}on(e,t,n,r){e.addEventListener(t,n,r),this._offs.push(()=>e.removeEventListener(t,n,r))}connectedCallback(){S(this),l(this,[`value`]);for(let e of this._offs.splice(0))e();let e=this.input;e&&(this.on(e,`input`,this._onInput),this.on(e,`change`,this._onChange),this.on(e,`focus`,this._onFocus),this.on(e,`blur`,this._onBlur),this.on(e,`keydown`,this._onKey)),this.field&&this.on(this.field,`pointerdown`,this._onDown),this.on(this,`pointerdown`,this._takeOver),this.on(this,`keydown`,this._takeOver),this.wire?.(),v(this,this.getAttribute(`color`)),this.sync(),this.field&&this.glowEl&&!this._detach&&(this._detach=a(this.field,220,()=>this.hasAttribute(`disabled`)||this.focused||!this.hasAttribute(`glow`)||!!this.noGlow?.())),this._demoSync()}disconnectedCallback(){this._detach?.(),this._detach=null;for(let e of this._offs.splice(0))e();this._demoStop(),this.teardown?.()}attributeChangedCallback(e){v(this,this.getAttribute(`color`)),this.root&&(e===`demo`&&(this._tookOver=!1,this._demoSync()),this.onAttr?.(e),this.sync())}get value(){return this.readValue()}set value(e){let t=e==null?``:String(e);this.writeValue(t);let n=this.readValue();this.getAttribute(`value`)===n?this.sync():this.setAttribute(`value`,n)}readValue(){return this.input.value}writeValue(e){this.input.value!==e&&(this.input.value=e)}focus(e){this.input?.focus(e)}blur(){this.input?.blur()}attr(e,t){return this.getAttribute(e)??t}num(e,t){let n=parseFloat(this.getAttribute(e));return Number.isFinite(n)?n:t}tone(){return this.attr(`tone`,`default`)}sync(){let e=this.constructor.P,t=this.attr(`value`,``);if(!this._hold&&this.readValue()!==t){this.writeValue(t);let e=this.readValue();if(e!==t&&this.hasAttribute(`value`)){this.setAttribute(`value`,e);return}}let n=this.hasAttribute(`disabled`);if(this.input){this.input.disabled=n;let e=this.getAttribute(`aria-label`)||this.attr(`label`,``)||this.constructor.NAME||``;e?this.input.setAttribute(`aria-label`,e):this.input.removeAttribute(`aria-label`)}let r=this.readValue().length>0;if(this.root.className=`${e} ${e}--${this.attr(`size`,`md`)} ${e}--r-${this.attr(`radius`,this.constructor.RADIUS||`squircle`)} ${e}--t-${this.tone()}`+(this.focused?` is-focused`:``)+(n?` is-disabled`:``)+(r?` has-value`:``)+(this.hasAttribute(`block`)?` is-block`:``)+(this.extraClass?` `+this.extraClass():``),this.labelEl){let e=this.attr(`label`,``);this.labelEl.textContent=e,this.labelEl.hidden=!e}this.render(r)}emit(e,t){this.dispatchEvent(new CustomEvent(e,{bubbles:!0,composed:!0,detail:{value:this.value,...t}}))}reflect(){let e=this.readValue();this.getAttribute(`value`)===e?this.sync():this.setAttribute(`value`,e)}_onInput=e=>{e?.stopPropagation?.(),this._hold=!0;try{this.onInput?.(e)}finally{this._hold=!1}this.reflect(),this.emit(`input`)};_onChange=e=>{e.stopPropagation(),this.onChange?.(e),this.emit(`change`)};_onFocus=e=>{this.focused=!0,this.onFocus?.(e),this.sync()};_onBlur=e=>{this.focused=!1,this.onBlur?.(e),this.sync()};_onKey=e=>this.onKey?.(e);_onDown=e=>{this.onDown?.(e),this.hasAttribute(`disabled`)||d()||!this.ripEl||e.target?.closest?.(`button`)||this.ripple(this.ripEl,e)};ripple(e,t){let n=e.getBoundingClientRect(),r=t.clientX-n.left,i=t.clientY-n.top,a=Math.hypot(Math.max(r,n.width-r),Math.max(i,n.height-i))*2,o=m(`span`,`fx-ripple`);for(o.style.cssText=`left:${r}px;top:${i}px;width:${a}px;height:${a}px`,o.addEventListener(`animationend`,()=>o.remove()),e.appendChild(o);e.childElementCount>6;)e.firstElementChild.remove()}_takeOver=e=>{e.isTrusted&&this._demoOn&&(this._tookOver=!0,this._demoStop())};_demoSync(){let e=this.hasAttribute(`demo`)&&this.getAttribute(`demo`)!==`false`&&this.isConnected&&!this._tookOver&&!!this.demo;e&&!this._demoOn?(this._demoOn=!0,this._demoRun()):!e&&this._demoOn&&this._demoStop()}_demoStop(){this._demoOn&&(this._demoOn=!1,this._demoGen++,clearTimeout(this._demoT),this.demoEnd?.())}async _demoRun(){let e=++this._demoGen;try{for(;e===this._demoGen;)await this.demo()}catch{}}wait(e){let t=this._demoGen;return new Promise((n,r)=>{this._demoT=setTimeout(()=>t===this._demoGen?n():r(Error(`stop`)),e)})}async typeInto(e,{speed:t=75,from:n=``}={}){this.input.value=n,this._onInput();for(let n of e)await this.wait(t*(.7+Math.random()*.6)),this.input.value+=n,this._onInput()}async eraseAll(e=28){for(;this.input.value.length;)await this.wait(e),this.input.value=this.input.value.slice(0,-1),this._onInput()}},D=`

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
${o}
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

`,O=[{k:`len`,t:e=>`${e} o más caracteres`},{k:`case`,t:()=>`Mayúscula y minúscula`},{k:`digit`,t:()=>`Un número`},{k:`symbol`,t:()=>`Un símbolo`}],k=[``,`Débil`,`Regular`,`Buena`,`Fuerte`],A=class extends E{static P=`pst`;static CSS=D;static NAME=`Contraseña`;static observedAttributes=[`value`,`label`,`placeholder`,`min-length`,`rules`,`name`,`size`,`radius`,`tone`,`color`,`disabled`,`block`,`glow`,`demo`,`aria-label`];_reveal=!1;_score=-1;build(){let e=this.root;e.style.containerType=`inline-size`;let t=`pst-${Math.random().toString(36).slice(2,8)}`;this.labelEl=m(`label`,`pst__label`,e,{for:t}),this.field=m(`div`,`pst__field`,e),this.glowEl=m(`span`,`fx-glow pst__glow`,this.field,{"aria-hidden":`true`}),this.ripEl=m(`span`,`fx-ripples pst__rip`,this.field,{"aria-hidden":`true`}),m(`span`,`pst__lead`,this.field).append(p(`lock`)),this.input=m(`input`,`pst__control`,this.field,{id:t,type:`password`,autocomplete:`new-password`,spellcheck:`false`}),this.eye=m(`button`,`pst__btn pst__eye`,this.field,{type:`button`,"aria-pressed":`false`,"aria-label":`Mostrar contraseña`}),this.eye.append(p(`eye`,`pst__on`),p(`eye-slash`,`pst__off`)),this.meter=m(`div`,`pst__meter`,e,{role:`meter`,"aria-valuemin":`0`,"aria-valuemax":`4`,"aria-label":`Seguridad de la contraseña`});let n=m(`div`,`pst__bars`,this.meter,{"aria-hidden":`true`});this.bars=[0,1,2,3].map(e=>{let t=m(`span`,`pst__bar`,n),r=m(`span`,`pst__fill`,t);return r.style.transitionDelay=`${e*55}ms`,t}),this.verdict=m(`span`,`pst__verdict`,this.meter,{"aria-live":`polite`}),this.list=m(`ul`,`pst__rules`,e),this.rules=O.map(()=>{let e=m(`li`,`pst__rule`,this.list),t=document.createElementNS(u,`svg`);t.setAttribute(`viewBox`,`0 0 16 16`),t.setAttribute(`class`,`pst__mark`),t.setAttribute(`aria-hidden`,`true`);let n=document.createElementNS(u,`circle`);n.setAttribute(`cx`,`8`),n.setAttribute(`cy`,`8`),n.setAttribute(`r`,`6.75`);let r=document.createElementNS(u,`path`);r.setAttribute(`d`,`M5.1 8.2l1.9 1.9 3.9-4`),t.append(n,r);let i=m(`span`,``,e);return e.prepend(t),{li:e,t:i}})}wire(){this.on(this.eye,`click`,()=>this._toggleReveal()),this.on(this.eye,`pointerdown`,e=>{this.focused&&e.preventDefault()})}_toggleReveal(e){this._reveal=e??!this._reveal,this.sync()}grade(e){let t=Math.max(1,this.num(`min-length`,8)),n={len:e.length>=t,case:/[a-z]/.test(e)&&/[A-Z]/.test(e),digit:/\d/.test(e),symbol:/[^A-Za-z0-9\s]/.test(e)},r=Object.values(n).filter(Boolean).length,i=0;return e.length&&(i=n.len?Math.min(4,r+ +(r===3&&e.length>=t+6)):1),{met:n,score:i,min:t}}render(){let e=this.input.value,{met:t,score:n,min:r}=this.grade(e);if(this.input.type=this._reveal?`text`:`password`,this.input.placeholder=this.attr(`placeholder`,`Create a password`),this.input.name=this.attr(`name`,``),this.eye.setAttribute(`aria-pressed`,String(this._reveal)),this.eye.setAttribute(`aria-label`,this._reveal?`Ocultar contraseña`:`Mostrar contraseña`),this.eye.disabled=this.hasAttribute(`disabled`),this.root.classList.add(`pst--s${n}`),this.bars.forEach((e,t)=>e.classList.toggle(`is-on`,t<n)),this.meter.setAttribute(`aria-valuenow`,String(n)),this.meter.setAttribute(`aria-valuetext`,k[n]||`Vacía`),n!==this._score){let e=this._score;this._score=n,this.verdict.textContent=k[n],e!==-1&&n&&(this.verdict.classList.remove(`is-swap`),this.verdict.offsetWidth,this.verdict.classList.add(`is-swap`)),e!==-1&&this.emit(`strength`,{score:n,label:k[n]||``})}let i=this.hasAttribute(`rules`);this.list.hidden=!i,O.forEach((e,n)=>{let{li:i,t:a}=this.rules[n],o=e.t(r);a.textContent!==o&&(a.textContent=o),i.classList.toggle(`is-met`,t[e.k])}),e.length&&e.length<r?T(this,{tooShort:!0},`Usa al menos ${r} caracteres`,this.input):T(this,{})}async demo(){await this.wait(700),await this.typeInto(`sunny`,{speed:90}),await this.wait(650),await this.eraseAll(40),await this.typeInto(`Sunny2026`,{speed:85}),await this.wait(650),await this.typeInto(`!lake`,{speed:90,from:this.input.value}),await this.wait(900),this._toggleReveal(!0),await this.wait(1500),this._toggleReveal(!1),await this.wait(500),await this.eraseAll(26),await this.wait(500)}demoEnd(){this._reveal&&this._toggleReveal(!1)}};globalThis.customElements&&!customElements.get(`vs-input-strength`)&&customElements.define(`vs-input-strength`,A);var j=[`value`,`label`,`placeholder`,`minLength`,`rules`,`name`,`size`,`radius`,`tone`,`color`,`disabled`,`block`,`glow`,`demo`],M=typeof window>`u`?s.useEffect:s.useLayoutEffect,N=e=>e==null?void 0:String(e);function P(e){return{value:N(e.value),label:N(e.label),placeholder:N(e.placeholder),"min-length":N(e.minLength),rules:e.rules===!1?void 0:``,name:N(e.name),size:N(e.size),radius:N(e.radius),tone:N(e.tone),color:N(e.color),disabled:e.disabled?``:void 0,block:e.block?``:void 0,glow:e.glow===!1?void 0:``,demo:e.demo?``:void 0}}var F=(0,s.forwardRef)(function(e,t){let n=(0,s.useRef)(null),r=(0,s.useCallback)(e=>{n.current=e,typeof t==`function`?t(e):t&&(t.current=e)},[t]),i=P(e);M(()=>{let e=n.current;if(e)for(let[t,n]of Object.entries(i))n===void 0?e.removeAttribute(t):e.getAttribute(t)!==n&&e.setAttribute(t,n)},[JSON.stringify(i)]);let a={...e};for(let e of j)delete a[e];return delete a.children,(0,s.createElement)(`vs-input-strength`,{...a,...typeof window>`u`?i:null,ref:r,suppressHydrationWarning:!0},e.children)}),I=n(),L={"--ctrl-h-lg":`56px`,"--ctrl-r-lg":`14px`,"--ctrl-fs-lg":`16px`,"--inp-text":`#333333`,"--inp-border":`#c4c4c4`,"--inp-border-hover":`#333333`,"--inp-hover-bg":`rgba(74,138,200,.04)`,"--inp-placeholder":`#8a919c`,"--inp-prefix":`#5a6270`,"--inp-btn":`#5a6270`,"--inp-btn-hover-bg":`rgba(74,138,200,.12)`,"--text-secondary":`#5a6270`,"--ds-bar-track":`#e3e8ef`,"--inp-t-danger-hint":`#d32f2f`,"--inp-t-warn-hint":`#b45309`,"--inp-t-success-hint":`#17803d`};function R({id:e,label:t,value:n,error:a,onChange:o}){let[c,l]=(0,s.useState)(null),u=(0,s.useRef)(o);return u.current=o,(0,s.useEffect)(()=>{if(!c)return;let e=e=>{let t=e.detail?.value;t!==void 0&&u.current(t)},t=e=>{let t=e.composedPath()[0].tagName===`BUTTON`;e.key===`Enter`&&!t&&c.closest(`form`)?.requestSubmit()};return c.addEventListener(`input`,e),c.addEventListener(`keydown`,t),()=>{c.removeEventListener(`input`,e),c.removeEventListener(`keydown`,t)}},[c]),(0,I.jsxs)(r,{sx:{gridColumn:{sm:`1 / -1`},minWidth:0},children:[(0,I.jsx)(F,{ref:l,id:e,label:t,placeholder:`Crea una contraseña`,value:n,minLength:8,size:`lg`,radius:`rounded`,color:`#4a8ac8`,tone:a?`danger`:`default`,block:!0,style:L}),(0,I.jsx)(i,{variant:`caption`,role:a?`alert`:void 0,sx:{display:`block`,mt:.75,mx:1.75,color:a?`error.main`:`text.secondary`},children:a??`Se exigen 8 caracteres como mínimo. Lo demás la hace más segura.`})]})}export{R as t};