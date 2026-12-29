NEW.set("home", {"parts29-home":":host { font-family: var(--taste-sans); color: #000; -webkit-font-smoothing: antialiased; }\n:host * { box-sizing: border-box; }\n.zk22, .fm22 { position: relative; width: 384px; height: 824px; }\n.fm22 { display: block; touch-action: none; cursor: grab; outline: none; } .fm22:active { cursor: grabbing; }\n.fm22 canvas { display: block; width: 100%; height: 100%; }\n.fm22 .bar22 { position: absolute; left: 24px; right: 24px; bottom: -26px; height: 3px; border-radius: 2px; background: rgb(0 0 0 / .1); } .fm22 .bar22 i { position: absolute; left: 0; top: 0; height: 100%; width: 0; border-radius: 2px; background: rgb(0 0 0 / .45); }\n.fm22:focus-visible .bar22 i { background: #000; }\n.nt22 { position: absolute; font: 400 15px/20px var(--taste-sans); letter-spacing: -.0095em; color: rgb(0 0 0 / .56); }\n.hm28 { position: absolute; inset: 0; touch-action: none; user-select: none; -webkit-user-select: none; }\n.tl27 { position: absolute; left: 0; top: 0; will-change: transform; } .tl27 > * { position: absolute; left: 0; top: 0; } .tl27 svg { overflow: visible; display: block; }\n.tl27 b { font: 400 14px/20px var(--taste-sans); letter-spacing: 0; white-space: nowrap; transform-origin: 0 0; } .tl27 i { width: 48px; height: 48px; transform-origin: 0 0; -webkit-mask: url(v27/home/signs.webp) 0 0 / 576px 48px no-repeat; mask: url(v27/home/signs.webp) 0 0 / 576px 48px no-repeat; }\n.ph28 { display: flex; gap: 24px; } .ph28 p { margin: 14px 0 0; text-align: center; font: 400 15px/20px var(--taste-sans); color: #6b6b6b; } .wn28 { overflow: hidden; }\n.cr28 { position: absolute; inset: 0; background: #fff; overflow: hidden; } .cr28 .hm28 { inset: auto; left: 0; top: 0; width: 360px; height: 534px; transform: scale(1.5); transform-origin: 0 0; }\n.tl28 { position: absolute; left: 0; top: 0; z-index: -2; } .tl28 svg { overflow: visible; display: block; } .hm28 { z-index: 0; }\n.fg28 { position: absolute; left: 0; top: 0; width: 40px; height: 40px; border-radius: 50%; background: rgba(128, 128, 128, .34); z-index: 9; pointer-events: none; opacity: 0; scale: 1.25; transition: opacity .16s ease-out, scale .2s cubic-bezier(.2, .8, .2, 1); } .fg28.on { opacity: 1; scale: 1; }\n.fk28 { display: grid; grid-template-columns: repeat(3, 240px); gap: 24px; } .fk28 figure { margin: 0; background: #000; border-radius: 28px; color: #fff; padding: 40px 0 22px; text-align: center; } .fk28 .k { margin-top: 30px; } .fk28 .k span { display: block; font: 400 14px/20px var(--taste-sans); margin-top: 2px; } .fk28 svg { display: inline-block; } .fk28 figcaption { margin-top: 26px; font: 400 15px/20px var(--taste-sans); color: #9a9a9a; }\n@media (prefers-reduced-motion: reduce) { .fg28 { transition: none; } }\n.ln23 { display: block; overflow: visible; }\n.fig23 { font-variant-numeric: proportional-nums; font-feature-settings: \"calt\", \"case\"; letter-spacing: -.03em; }\n.fig23 i { font-style: normal; position: relative; top: -.07em; }"}, (requestAnimationFrame, cancelAnimationFrame, customElements, IntersectionObserver) => {
'use strict'
const sheet13 = new CSSStyleSheet();
sheet13.replaceSync(document.getElementById('parts13').textContent);
const sheet14 = new CSSStyleSheet();
sheet14.replaceSync(document.getElementById('parts14').textContent);
const sheet15 = new CSSStyleSheet();
sheet15.replaceSync(document.getElementById('parts15').textContent);
const with15 = (piece) => (root) => { root._calm14 = 1; window.CALM14 = window.EVEN15 = 1; try { piece(root) } finally { window.CALM14 = window.EVEN15 = 0 } root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet13, sheet14, sheet15] };
const NEW29 = [];
const GROUP29 = (set, title, list) => { const g = NEW29.find((q) => q.title === title) || NEW29[NEW29.push({ title, list: [] }) - 1]; g.list.push(...list.map(([n, id, name, mount, ...more]) => [n, id, name, (root) => { root._set29 = set; return mount(root) }, ...more])) };
const sheet16 = new CSSStyleSheet();
sheet16.replaceSync(document.getElementById('parts16').textContent);
const with16 = (piece) => (root) => { with15(piece)(root); root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet16] };
const SHEETS18 = Object.fromEntries(['main', 'agent', 'text', 'mine'].map((k) => { const s = new CSSStyleSheet(); s.replaceSync(document.getElementById('parts18-' + k).textContent); return [k, s] }));
const SHEETS19 = Object.fromEntries(['ways', 'agent', 'store', 'system'].map((k) => { const s = new CSSStyleSheet(); s.replaceSync(document.getElementById('parts19-' + k).textContent); return [k, s] }));
const SHEETS29 = Object.fromEntries([...document.querySelectorAll('style[id^=parts29-]')].map((e) => { const s = new CSSStyleSheet(); s.replaceSync(e.textContent); return [e.id.slice(8), s] }));
const with29 = (piece) => (root) => { with16(piece)(root); root.adoptedStyleSheets = [...root.adoptedStyleSheets, SHEETS18.main, SHEETS18.agent, SHEETS18.mine, SHEETS19.system, SHEETS20.top, SHEETS29[root._set29]] };
const SHEETS20 = Object.fromEntries(['top', 'agent', 'mine', 'store'].map((k) => { const s = new CSSStyleSheet(); s.replaceSync(document.getElementById('parts20-' + k).textContent); return [k, s] }));
{
const group29 = (title, list) => GROUP29('home', title, list);
(window.ROWS29 = window.ROWS29 || []).push(() => {
  group29('Home', [
    [1082, 'hm29-soon', 'Home: here the first pieces of version 29 come', (root) => { root.innerHTML = '' }, 300, 200],
  ])
})
}
const rows = window.ROWS29 || []; window.ROWS29 = []; for (const r of rows) r()
return NEW29.map((g) => [g.title, g.list.map(([n, id, name, mount, w = 384, h = 824]) => [n, id, name, with29(mount), w, h])])
})
