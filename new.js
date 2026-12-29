// The first part of the page, "New": the pieces that are being drawn, live. A set (n/NAME.js, made by new.mjs) is fetched as one comes near it, a piece is mounted as it is seen, and its picture stands until then.
// On a large canvas a touch brings a piece close and into the hand (canvas.js); on a small screen it opens over the page, by itself, and a key at the foot leads back.
'use strict'
window.NEW = (() => {
  const sets = {}, own = { raf: requestAnimationFrame.bind(window), off: cancelAnimationFrame.bind(window) }, wait = new Map(), calm = matchMedia('(prefers-reduced-motion: reduce)'), small = matchMedia('(max-width: 760px)')
  let awake = true, id = 1e9, busy = Promise.resolve()
  /** Nothing of them is drawn while none is to be seen */
  const raf = (f) => { if (awake) return own.raf(f); wait.set(++id, f); return id }, off = (i) => { if (!wait.delete(i)) own.off(i) }
  const wakes = (on) => { on = on && !document.hidden; if (on === awake) return; awake = on; if (on) { const l = [...wait.values()]; wait.clear(); l.forEach((f) => own.raf(f)) } }
  const elements = { define: (n, c) => customElements.get(n) || customElements.define(n, c), get: (n) => customElements.get(n), whenDefined: (n) => customElements.whenDefined(n) }
  const styles = (sheets) => { for (const [id, text] of Object.entries(sheets)) if (!document.getElementById(id)) { const e = document.createElement('style'); e.id = id; e.media = 'not all'; e.textContent = text; document.head.append(e) } }
  /** What plays by itself in a piece begins once nearly all of it is to be seen: a finger that taps where nothing is on the glass hits nothing. (Marks and rings go on as soon as a part of them is.) */
  class Sight extends IntersectionObserver {
    constructor(f, o = {}) { super((es) => f(es.map((e) => (e.target.classList.contains('host') ? { target: e.target, isIntersecting: e.intersectionRatio > .96 || e.intersectionRect.height > innerHeight * .8 && e.intersectionRect.width > innerWidth * .8, intersectionRatio: e.intersectionRatio } : e)), this), { ...o, threshold: [...new Set([0, .5, .97, ...[o.threshold ?? 0].flat()])] }) }
  }
  /** At night a black phone has its edge here, as the others on the page */
  const rim = new CSSStyleSheet(); rim.replaceSync('.dev { outline: 1px solid var(--rim, transparent); outline-offset: -1px }')
  const set = (name, sheets, run) => {
    styles(sheets)
    const s = (sets[name] = sets[name] || {}); s.groups = run(raf, off, elements, Sight); s.pieces = Object.fromEntries(s.groups.flatMap((g) => g[1]).map((p) => [p[1], p]))
  }
  const script = (name) => new Promise((done, no) => { const e = document.createElement('script'); e.src = `n/${name}.js`; e.onload = done; e.onerror = () => { e.remove(); no(new Error(name)) }; document.head.append(e) })
  let common = null
  const brings = (name) => { const s = (sets[name] = sets[name] || {}); return (s.there = s.there || (common = common || script('sheets')).then(() => script(name)).catch((e) => { s.there = common = null; throw e })) }
  /** What a piece writes beside its phones is black; here it is as black as the page's own words are, by night too */
  const inks = (host) => { const walk = (root) => { for (const e of root.querySelectorAll('*')) { if (e.shadowRoot) walk(e.shadowRoot); if (e._inked || ![...e.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) continue
    const c = getComputedStyle(e).color.match(/[\d.]+/g)?.map(Number); if (!c || c[0] + c[1] + c[2] > 420) continue
    let q = e, bare = true; while (q && q !== host && bare) { if (q.nodeType === 1) { const s = getComputedStyle(q); if (s.backgroundImage !== 'none' || !/^rgba\(.*, 0\)$|^transparent$/.test(s.backgroundColor)) bare = false } q = q.parentNode?.nodeType === 11 ? q.parentNode.host : q.parentNode }
    if (bare) { e._inked = true; e.style.color = c[0] > 60 || c[3] < .8 ? 'var(--soft)' : 'var(--ink)' } } }; if (host.isConnected) walk(host.shadowRoot) }
  /** A piece by its name into `at`; its set is there */
  const mounts = (id, at) => { const p = Object.values(sets).map((s) => s.pieces?.[id]).find(Boolean), host = document.createElement('div'); host.className = 'host'; host.style.cssText = `width:${p[4]}px;height:${p[5]}px`; at.append(host); const root = host.attachShadow({ mode: 'open' })
    // (the finger that plays by itself looks for what lies there: only in the piece, not at the pane over it)
    const finds = (x, y) => ShadowRoot.prototype.elementsFromPoint.call(root, x, y).filter((e) => e.getRootNode() === root); root.elementsFromPoint = finds; root.elementFromPoint = (x, y) => finds(x, y)[0] || null
    p[3](root); root.adoptedStyleSheets = [...root.adoptedStyleSheets, rim]; for (const t of [0, 900]) setTimeout(() => inks(host), t); return host }
  /** It is to be seen now: one after the other they come alive */
  const lives = (fig) => { if (fig._live || calm.matches && !fig.matches('.held, .open')) return; fig._live = true; const d = fig.dataset
    busy = busy.then(() => brings(d.set)).then(() => new Promise((r) => own.raf(() => { const g = fig.querySelector('.gl'); try { mounts(d.id, g); setTimeout(() => fig.classList.add('runs'), 120) } catch (e) { console.error(e) } setTimeout(r, 30) }))).catch(() => { fig._live = false }) }

  /** From the beginning once more: after somebody had it in the hand, or when it comes back into sight. (What plays by itself begins at its first tap, and that has to find what it was drawn for: a card that is still open would be closed by it.) */
  const again = (fig) => { const old = fig.querySelector('.host'); if (!old || (fig._again = (fig._again || 0) + 1) > 12) return; fig._was = false; const d = fig.dataset; try { mounts(d.id, fig.querySelector('.gl')) } catch (e) { console.error(e) } own.raf(() => old.remove()) }
  const back = new IntersectionObserver((es) => { for (const e of es) { const f = e.target.parentNode; if (e.intersectionRatio < .3) f._was = f._live && f.querySelector('.host') !== null; else if (e.intersectionRatio > .96 && f._was && !f.matches('.held, .open')) again(f) } }, { threshold: [0, .3, .97] })

  /* ---- on a small screen: over the page. First all of it; one that is wide can be looked at part by part */
  let open = null
  const figs = [...document.querySelectorAll('.nw')], fits = () => { const w = innerWidth; figs.forEach((f) => { f.style.setProperty('--k', small.matches ? Math.min(.58, (w - 64) / f.dataset.w).toFixed(4) : 1) }); if (open) shows() }
  const bar = document.createElement('div'); bar.id = 'leave'; bar.innerHTML = '<button type="button" data-by="0" aria-label="Back to the page"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button><span></span><div><button type="button" data-by="-1" aria-label="The part before"><svg viewBox="0 0 24 24"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg></button><button type="button" data-by="1" aria-label="The next part"><svg viewBox="0 0 24 24"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg></button></div>'
  const shows = () => {
    const { f, n } = open, w = +f.dataset.w, h = +f.dataset.h, W = innerWidth, H = innerHeight - 84, all = Math.min((W - 16) / w, H / h, 1.3), cols = Math.max(1, Math.round(w / 420)), rows = Math.max(1, Math.round(h / 880)), parts = cols * rows > 1 && all < .8 ? cols * rows : 0
    open.parts = parts; const k = n ? Math.min((W - 8) * cols / w, H * rows / h) : all, c = (n - 1) % cols, r = Math.floor((n - 1) / cols), x = n ? W / 2 - (c + .5) * w / cols * k : (W - w * k) / 2, y = n ? H / 2 - (r + .5) * h / rows * k : (H - h * k) / 2
    f.style.setProperty('--at', `translate(${x.toFixed(1)}px, ${Math.max(y, n ? -1e4 : 4).toFixed(1)}px) scale(${k.toFixed(4)})`); bar.classList.toggle('one', !parts)
  }
  const opens = (f) => { open = { f, n: 0 }; f.classList.add('open'); document.documentElement.classList.add('alone'); bar.children[1].textContent = f.querySelector('figcaption').textContent; document.body.append(bar); shows(); lives(f); bar.firstChild.focus({ preventScroll: true }); history.pushState?.({ new: 1 }, '') }
  const leaves = (gone) => { if (!open) return; const { f } = open; open = null; f.classList.remove('open'); f.style.removeProperty('--at'); document.documentElement.classList.remove('alone'); bar.remove(); again(f); if (!gone && history.state?.new) history.back(); f.querySelector('.gl').focus({ preventScroll: true }) }
  bar.addEventListener('click', (e) => { const by = e.target.closest('button')?.dataset.by; if (by === '0') leaves(); else if (by && open) { open.n = (open.n + +by + open.parts + 1) % (open.parts + 1); shows() } })
  addEventListener('popstate', () => leaves(true)); addEventListener('keydown', (e) => { if (e.isTrusted && open && e.key === 'Escape') { e.stopPropagation(); leaves() } }, true)
  figs.forEach((f) => { const g = f.querySelector('.gl'); g.addEventListener('click', (e) => e.isTrusted && small.matches && !open && opens(f)); g.addEventListener('keydown', (e) => { if (small.matches && !open && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); opens(f) } }) })
  figs.forEach((f) => back.observe(f.querySelector('.gl'))); addEventListener('resize', fits); fits(); small.addEventListener?.('change', () => leaves())
  return { sets, set, styles, brings, mounts, lives, again, wakes }
})()
