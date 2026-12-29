// The canvas that is shared: one moves over it with a finger, a mouse or the keys, and the films in sight run. In a small window it is a page that scrolls (canvas.css).
'use strict'
{
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement
const view = $('#view'), world = $('#world'), bar = $('.places'), mark = $('b', bar), links = $$('a', bar), sections = $$('section'), COL = 2496
const small = matchMedia('(max-width: 760px)'), calm = matchMedia('(prefers-reduced-motion: reduce)'), clamp = (v, a, b) => Math.min(b, Math.max(a, v))

/** A movement as the phone has it: its push builds up from nothing and it comes to rest where it stands (three poles at one place). Thrown, it has the hand's speed from the first picture on. */
const LAW = 1.368
class Motion {
  constructor(v) { this.v = this.to = v; this.s = this.a = 0; this.thrown = false; this.r = .5 }
  aim(to, r = .5, speed) { this.to = to; this.r = r; this.thrown = speed !== undefined; if (this.thrown) { this.s = speed; this.a = 0 } }
  set(v) { this.v = this.to = v; this.s = this.a = 0 }
  step(dt) {
    const d = this.v - this.to, w = 2 * Math.PI / this.r * (this.thrown ? 1 : LAW), e = Math.exp(-w * dt)
    if (this.thrown) { const c = this.s + w * d; this.v = this.to + (d + c * dt) * e; this.s = (c - w * (d + c * dt)) * e; return }
    const b = this.s + w * d, c = (this.a + 2 * w * this.s + w * w * d) / 2, x = d + b * dt + c * dt * dt, y = b + 2 * c * dt
    this.v = this.to + x * e; this.s = (y - w * x) * e; this.a = (2 * c - 2 * w * y + w * w * x) * e
  }
  get rests() { return Math.abs(this.v - this.to) < .0004 * Math.max(1, Math.abs(this.to)) && Math.abs(this.s) < .02 }
}

/* ---------------------------------------------------------------- where one looks: x and y of the world's corner on the glass, z how large */
const at = { x: 0, y: 0, z: .5 }, way = { cx: new Motion(0), cy: new Motion(0), lz: new Motion(0) }
let raf = 0, last = 0, wide = 9088, goes = false, glide = null, near = null, W = innerWidth, H = innerHeight, high = 1, figures = [], still = 0
const foot = 92
const least = () => Math.min(.09, (W - 40) / wide, (H - foot - 40) / high)
const hold = () => { const m = Math.min(W, H) * .45; at.x = clamp(at.x, m - wide * at.z, W - m); at.y = clamp(at.y, m - high * at.z, H - m) }
const lay = () => { world.style.transform = `translate3d(${at.x.toFixed(2)}px, ${at.y.toFixed(2)}px, 0) scale(${at.z.toFixed(5)})` }
const moves = () => { world.classList.add('moves'); clearTimeout(still); still = setTimeout(() => { world.classList.remove('moves'); sight() }, 180) }
const tick = (now) => {
  raf = 0; const dt = clamp((now - last) / 1000, .001, .034); last = now
  if (goes) {
    for (const k in way) way[k].step(dt)
    // (the middle of the glass goes over the world; how large it is goes by its logarithm)
    at.z = Math.exp(way.lz.v); at.x = W / 2 - way.cx.v * at.z; at.y = H / 2 - way.cy.v * at.z
    if (Object.values(way).every((m) => m.rests)) goes = false
  } else if (glide) {
    at.x += glide.x * dt; at.y += glide.y * dt; const k = .998 ** (dt * 1000); glide.x *= k; glide.y *= k; hold(); if (Math.hypot(glide.x, glide.y) < 14) glide = null
  }
  lay(); moves(); sees(); if (goes || glide) go()
}
const go = () => { if (!raf) { if (!goes && !glide) last = performance.now(); raf = requestAnimationFrame(tick) } }
const show = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick) } }
/** A live piece is in the hand as long as it is the near one: then a finger on it is its own, and not the canvas's */
let had = null, came = null
const grips = () => { if (near === had) return; if (had?.live) { had.e.classList.remove('held'); window.NEW?.again(had.e) } had = near; if (near?.live) { near.e.classList.add('held'); window.NEW?.lives(near.e) } }
/** The middle of the glass goes to (cx, cy) of the world, z large */
const goTo = (cx, cy, z, r = .8) => {
  glide = null; if (calm.matches) { goes = false; at.z = z; at.x = W / 2 - cx * z; at.y = H / 2 - cy * z; return show() }
  if (!goes) { way.cx.set((W / 2 - at.x) / at.z); way.cy.set((H / 2 - at.y) / at.z); way.lz.set(Math.log(at.z)) }
  way.cx.aim(cx, r); way.cy.aim(cy, r); way.lz.aim(Math.log(z), r); goes = true; last = performance.now(); go()
}
const zoom = (k, x, y) => { goes = false; glide = null; const z = clamp(at.z * k, least(), 2.4); at.x = x - (x - at.x) * z / at.z; at.y = y - (y - at.y) * z / at.z; at.z = z; near = null; hold(); show() }
const full = () => clamp((W - Math.max(48, W * .07)) / COL, .22, 1)
/** The first view: the name, her ring and all of the first section */
const opens = () => { const e = $('.nw', sections[0]) || $('.row', sections[0]), b = e.offsetTop + e.offsetHeight, z = Math.min(full(), (H - foot - Math.max(36, H * .045)) / b); return [COL / 2, z] }
const place = (e) => { const z = full(), top = e.offsetTop; return [e.offsetLeft + COL / 2, top - Math.max(40, H * .06) / z + H / 2 / z, z] }
const toSection = (e, r) => { near = null; if (e === sections[0]) { if (small.matches) return scrollTo(0, 0); const [x, z] = opens(); return goTo(x, (H / 2 - Math.max(24, H * .03)) / z, z, r) } if (small.matches) return e.scrollIntoView(); goTo(...place(e), r) }
const toFigure = (f) => { if (f.live && !near) came = [(W / 2 - at.x) / at.z, (H / 2 - at.y) / at.z, at.z]; near = f; grips(); const w = f.w, h = f.h, z = clamp(Math.min((W - 48) / w, (H - foot - 64) / h), .3, 1.6); goTo(f.x + w / 2, f.y + h / 2 + (foot - 16) / 2 / z, z, .7) }
/** Away from a piece: to its section, and from a live one to where one was */
const leads = () => { const f = near; if (f.live && came) { near = null; grips(); goTo(...came, .7) } else toSection(f.section, .7) }

/* ---------------------------------------------------------------- films: those in sight run, those near are fetched, those far away are let go of */
const measure = () => {
  W = innerWidth; H = innerHeight; high = world.offsetHeight; wide = world.offsetWidth
  figures = $$('figure, .ring').map((e) => { const old = e._f || {}, g = e.matches('.ring') ? e : $('.gl', e); return (e._f = Object.assign(old, { e, g, x: e.offsetLeft, y: e.offsetTop, w: e.offsetWidth, h: e.offsetHeight, film: e.dataset.v, live: e.matches('.nw'), section: e.closest('section') })) })
}
const night = () => root.classList.contains('night')
const source = (f) => `v/${f.film}${night() && f.e.hasAttribute('data-n') ? '-night' : ''}.mp4`
const whole = new Map()
const starts = (f) => {
  const src = source(f); if (f.video?.dataset.src === src) return f.video.paused ? f.video.play().catch(() => {}) : 0
  stops(f, true); const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'auto', disablePictureInPicture: true }); v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.dataset.src = src; v.src = whole.get(src) || src
  // (Safari streams a film only from a server that gives parts of it: from any other it is fetched whole, once)
  v.addEventListener('error', async () => { if (whole.has(src)) return; whole.set(src, ''); try { const url = URL.createObjectURL(new Blob([await (await fetch(src)).arrayBuffer()], { type: 'video/mp4' })); whole.set(src, url); if (f.video === v) { v.src = url; v.play().catch(() => {}) } } catch {} })
  // (it is seen from its first own picture on)
  const there = () => { v.classList.add('there'); setTimeout(() => f.video === v && f.g.classList.add('runs'), 260) }; v.requestVideoFrameCallback ? v.requestVideoFrameCallback(there) : v.addEventListener('playing', there, { once: true })
  f.g.append(v); f.video = v; v.play().catch(() => {})
}
const stops = (f, goesAway) => { if (!f.video) return; f.video.pause(); if (goesAway) { f.g.classList.remove('runs'); f.video.removeAttribute('src'); f.video.load(); f.video.remove(); f.video = null } }
const MOST = 18
const pictures = (f) => { // (the sheet with a section's pictures, and what stands still, are fetched as one comes near)
  const s = f.section; if (s && !s._there) { s._there = true; $$('i', s).forEach((i) => { if (i.style.getPropertyValue('--s')) i.style.backgroundImage = `url(${s.dataset.p})` }) }
  const d = f.e.dataset; if (d.s) { const src = night() && d.sn ? d.sn : d.s; let im = $('img', f.g); if (!im) { im = new Image(); im.alt = ''; im.decoding = 'async'; im.draggable = false; im.addEventListener('load', () => f.g.classList.add('runs')); f.g.append(im) } if (im.getAttribute('src') !== src) im.src = src } }
let seen = 0
const sight = () => {
  seen = performance.now(); grips(); const page = small.matches, run = []; let some = false
  for (const f of figures) {
    let x, y, w, h; if (page) { const r = f.e.getBoundingClientRect(); x = r.left; y = r.top; w = r.width; h = r.height } else { x = at.x + f.x * at.z; y = at.y + f.y * at.z; w = f.w * at.z; h = f.h * at.z }
    const beside = Math.max(-(x + w), x - W, 0), over = Math.max(-(y + h), y - H, 0), far = Math.max(beside, over)
    if (far < 900) pictures(f)
    f.on = beside === 0 && over === 0; f.toy?.(f.on && w > 90)
    if (f.live) { if (f.on && w > 70) { some = true; window.NEW?.lives(f.e) } continue }
    if (!f.film) continue
    if (f.on && w > 84 && !document.hidden) run.push([Math.hypot(x + w / 2 - W / 2, y + h / 2 - H / 2), f]); else stops(f, far > 700 || w < 60)
  }
  run.sort((a, b) => a[0] - b[0]).forEach(([, f], i) => (i < MOST && (!calm.matches || f === near) ? starts(f) : stops(f)))
  window.NEW?.wakes(some)
}
const sees = () => { if (performance.now() - seen > 140) { sight(); says() } }

/* ---------------------------------------------------------------- the bar says where one is */
const where = new Motion(6), broad = new Motion(40); let here = -1, bars = 0
const barTick = (now) => { const dt = clamp((now - (barTick.t || now)) / 1000, .001, .034); barTick.t = now; where.step(dt); broad.step(dt); mark.style.transform = `translateX(${where.v.toFixed(2)}px)`; mark.style.width = broad.v.toFixed(2) + 'px'; bars = Math.abs(where.v - where.to) > .1 || Math.abs(broad.v - broad.to) > .1 ? requestAnimationFrame(barTick) : 0 }
const says = () => {
  let n = 0
  if (small.matches) sections.forEach((s, i) => { if (s.getBoundingClientRect().top < H * .42) n = i })
  else { const x = (W / 2 - at.x) / at.z, y = (H * .42 - at.y) / at.z; let best = 1e9; sections.forEach((s, i) => { const l = s.offsetLeft, t = s.offsetTop, d = Math.max(l - x, x - l - COL, 0) + Math.max(t - y, y - t - s.offsetHeight, 0); if (d < best) { best = d; n = i } }) }
  if (n === here) return; const first = here < 0; here = n; links.forEach((a, i) => { a.classList.toggle('on', i === n); a.toggleAttribute('aria-current', i === n) }); const a = links[n]
  if (first || calm.matches) { where.set(a.offsetLeft); broad.set(a.offsetWidth) } else { where.aim(a.offsetLeft, .4); broad.aim(a.offsetWidth, .4) }
  if (!bars) { barTick.t = 0; bars = requestAnimationFrame(barTick) }
  if (bar.scrollWidth > bar.clientWidth) bar.scrollTo({ left: a.offsetLeft - (bar.clientWidth - a.offsetWidth) / 2, behavior: first || calm.matches ? 'auto' : 'smooth' })
}
let pressed = false
links.forEach((a, i) => a.addEventListener('click', (e) => { e.preventDefault(); pressed = true; toSection(sections[i], .9); try { history.replaceState(null, '', a.getAttribute('href')) } catch {} }))
$('#night').addEventListener('click', () => { const on = root.classList.toggle('night'); $('meta[name=theme-color]').content = on ? '#000000' : '#ffffff'; $('#night').setAttribute('aria-pressed', on); figures.forEach((f) => { f.toyInk?.(); if (f.film && f.e.hasAttribute('data-n')) stops(f, true) }); sight() })

/* ---------------------------------------------------------------- a hand: one finger moves the world, two make it larger; a touch brings a piece close, and once more leads back */
const touches = new Map(); let hand = null
const figureOf = (t) => t.closest?.('figure')?._f
view.addEventListener('pointerdown', (e) => {
  // (the finger that plays in a live piece by itself is not one)
  if (!e.isTrusted || small.matches || e.button > 1 || e.target.closest('.toy .gl, .held .gl')) return
  touches.set(e.pointerId, [e.clientX, e.clientY]); goes = false; glide = null; hand = { x: e.clientX, y: e.clientY, far: 0, t: performance.now(), vx: 0, vy: 0, on: figureOf(e.target.closest?.('.gl') || view), two: touches.size > 1 ? spread() : null }
})
const spread = () => { const [a, b] = [...touches.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 } }
addEventListener('pointermove', (e) => {
  if (!e.isTrusted || !hand || !touches.has(e.pointerId)) return; touches.set(e.pointerId, [e.clientX, e.clientY])
  if (touches.size > 1) { const s = spread(); if (hand.two) { at.x += s.x - hand.two.x; at.y += s.y - hand.two.y; zoom(s.d / hand.two.d, s.x, s.y) } hand.two = s; hand.far = 99; return }
  const now = performance.now(), dx = e.clientX - hand.x, dy = e.clientY - hand.y, dt = Math.max(.004, (now - hand.t) / 1000); hand.far += Math.hypot(dx, dy); if (hand.far < 5) return
  if (!hand.moved) { hand.moved = true; view.classList.add('holds'); try { view.setPointerCapture(e.pointerId) } catch {} }
  hand.vx = hand.vx * .6 + dx / dt * .4; hand.vy = hand.vy * .6 + dy / dt * .4; hand.x = e.clientX; hand.y = e.clientY; hand.t = now; at.x += dx; at.y += dy; near = null; hold(); show()
})
view.addEventListener('scroll', () => { if (!small.matches && (view.scrollLeft || view.scrollTop)) view.scrollTo(0, 0) })
const lifts = (e) => {
  if (!e.isTrusted || !touches.delete(e.pointerId) || !hand) return; const h = hand; if (touches.size) { const [q] = touches.values(); hand = { ...h, x: q[0], y: q[1], two: null, vx: 0, vy: 0, t: performance.now() }; return }
  hand = null; view.classList.remove('holds')
  if (h.far < 5 && e.type === 'pointerup') { if (h.on && h.on !== near) toFigure(h.on); else if (near) leads(); return }
  if (performance.now() - h.t < 60 && Math.hypot(h.vx, h.vy) > 60) { glide = { x: h.vx, y: h.vy }; go() } else sight()
}
addEventListener('pointerup', lifts); addEventListener('pointercancel', lifts)
view.addEventListener('wheel', (e) => { if (small.matches) return; e.preventDefault(); const k = e.deltaMode ? 24 : 1; if (e.ctrlKey || e.metaKey) return zoom(Math.exp(-clamp(e.deltaY * k, -60, 60) * .01), e.clientX, e.clientY); goes = false; glide = null; near = null; at.x -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k; at.y -= (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k; hold(); show() }, { passive: false })
for (const g of ['gesturestart', 'gesturechange']) addEventListener(g, (e) => !small.matches && e.preventDefault())
addEventListener('keydown', (e) => {
  if (!e.isTrusted || small.matches || had?.live && e.key !== 'Escape' && e.composedPath()[0].closest?.('.host') || e.metaKey || e.ctrlKey || e.altKey) return; const f = document.activeElement?.closest?.('figure')?._f, far = 160, k = e.key
  if ((k === 'Enter' || k === ' ') && f) { e.preventDefault(); return f === near ? leads() : toFigure(f) }
  if (k === 'Escape' && near) return leads()
  if (near && (k === 'ArrowRight' || k === 'ArrowLeft')) { const l = figures.filter((q) => q.section), n = l.indexOf(near) + (k === 'ArrowRight' ? 1 : -1); if (l[n]) toFigure(l[n]); return e.preventDefault() }
  const by = { ArrowLeft: [far, 0], ArrowRight: [-far, 0], ArrowUp: [0, far], ArrowDown: [0, -far], PageDown: [0, .8 - H], PageUp: [0, H * .8] }[k]
  if (by) { e.preventDefault(); near = null; const z = at.z, c = goes ? [way.cx.to, way.cy.to] : [(W / 2 - at.x) / z, (H / 2 - at.y) / z]; return goTo(c[0] - by[0] / z, c[1] - by[1] / z, z, .4) }
  if (k === '+' || k === '=') zoom(1.25, W / 2, H / 2); else if (k === '-') zoom(.8, W / 2, H / 2); else if (k === '1') goTo(wide / 2, (high + foot / least() * .8) / 2, least()); else if (k === '0') goTo((W / 2 - at.x) / at.z, (H / 2 - at.y) / at.z, 1)
})
view.addEventListener('focusin', (e) => { const f = figureOf(e.target); if (!small.matches && f && !e.target.matches('.host') && !hand && e.target.matches(':focus-visible') && !f.on) toFigure(f) })

/* ---------------------------------------------------------------- the law of every movement, to be taken hold of */
const toy = (f) => {
  const c = document.createElement('canvas'), g = c.getContext('2d'); f.g.append(c); let k = 1, w = 0, h = 0, on = false, id = 0, t0 = 0, held = null, next = 0, side = 0, touched = 0, ink = '#000', soft = '#000'
  const x = new Motion(0), y = new Motion(0), trail = [], R = () => Math.min(76, w * .11)
  const size = () => { w = f.g.clientWidth; h = f.g.clientHeight; k = Math.min(2, devicePixelRatio || 1); c.width = w * k; c.height = h * k; x.set(w * .2); y.set(h * .5); draw() }
  f.toyInk = () => { ink = getComputedStyle(root).getPropertyValue('--ink'); draw() }
  const draw = () => {
    g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = ink
    // where it was in each picture: close together where it was slow
    trail.forEach(([a, b, t], i) => { const q = 1 - (performance.now() - t) / 2600; if (q > 0) { g.globalAlpha = .5 * q; g.beginPath(); g.arc(a, b, w > 700 ? 4 : 2.2, 0, 7); g.fill() } }); g.globalAlpha = 1
    const r = R(), n = 3.2; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * 2 * Math.PI, co = Math.cos(a), si = Math.sin(a); g.lineTo(x.v + r * Math.sign(co) * Math.abs(co) ** (2 / n), y.v + r * Math.sign(si) * Math.abs(si) ** (2 / n)) } g.fill()
  }
  const run = (now) => {
    id = 0; const dt = clamp((now - t0) / 1000, .001, .034); t0 = now
    if (!held && !calm.matches && now > next && now - touched > 3500) { side = (side + 1) % 4; const p = [[.2, .5], [.8, .5], [.5, .28], [.34, .74]][side]; x.aim(w * p[0], .7); y.aim(h * p[1], .7); next = now + 2100 }
    const was = [x.v, y.v]; if (!held) { x.step(dt); y.step(dt) } if (Math.hypot(x.v - was[0], y.v - was[1]) > .6 || held) trail.push([x.v, y.v, now]); while (trail.length && now - trail[0][2] > 2600) trail.shift(); draw(); if (on) id = requestAnimationFrame(run)
  }
  f.toy = (o) => { if (o === on) return; on = o; if (on && !id) { t0 = performance.now(); id = requestAnimationFrame(run) } }
  const spot = (e) => { const r = f.g.getBoundingClientRect(), q = w / r.width; return [(e.clientX - r.left) * q, (e.clientY - r.top) * q] }
  f.g.addEventListener('pointerdown', (e) => { const p = spot(e); held = { dx: 0, dy: 0, p, t: performance.now(), vx: 0, vy: 0 }; if (Math.hypot(p[0] - x.v, p[1] - y.v) > R() * 1.5) { held = null; touched = performance.now(); x.aim(p[0], .5); y.aim(p[1], .5); return } held.dx = x.v - p[0]; held.dy = y.v - p[1]; f.g.setPointerCapture(e.pointerId); e.stopPropagation() })
  f.g.addEventListener('pointermove', (e) => { if (!held) return; const p = spot(e), now = performance.now(), dt = Math.max(.004, (now - held.t) / 1000); held.vx = held.vx * .5 + (p[0] - held.p[0]) / dt * .5; held.vy = held.vy * .5 + (p[1] - held.p[1]) / dt * .5; held.p = p; held.t = now; x.set(p[0] + held.dx); y.set(p[1] + held.dy) })
  const let_ = () => { if (!held) return; const q = performance.now() - held.t < 80 ? held : { vx: 0, vy: 0 }; held = null; touched = performance.now(); const r = R() + 20; x.aim(clamp(x.v + q.vx * .16, r, w - r), .55, q.vx || undefined); y.aim(clamp(y.v + q.vy * .16, r, h - r), .55, q.vy || undefined) }
  f.g.addEventListener('pointerup', let_); f.g.addEventListener('pointercancel', let_); new ResizeObserver(size).observe(f.g); size(); f.toyInk()
}

/* ---------------------------------------------------------------- begin */
let put = []
const begin = () => {
  measure(); const s = $(location.hash && /^#[\w-]+$/.test(location.hash) ? location.hash : '#none')
  if (!small.matches) { const [x, y, z] = s?.matches('section') ? place(s) : [opens()[0], 0, opens()[1]], top = s?.matches('section') ? H / 2 - y * z : Math.max(24, H * .03); at.z = z; at.x = W / 2 - x * z; at.y = top; lay(); put = [at.x, at.y, at.z] }
  world.classList.add('there'); sight(); says()
}
function settle() { here = -1; if (!small.matches && put[0] === at.x && put[1] === at.y && put[2] === at.z) return begin(); measure(); sight(); says() }
let was = small.matches
addEventListener('resize', () => { const c = [(W / 2 - at.x) / at.z, (H / 2 - at.y) / at.z], z0 = full(); measure(); if (was !== small.matches) { was = small.matches; here = -1; return begin() } if (!small.matches) { at.z = clamp(at.z * full() / z0, least(), 2.4); at.x = W / 2 - c[0] * at.z; at.y = H / 2 - c[1] * at.z; hold(); lay() } here = -1; sight(); says() })
addEventListener('scroll', () => { if (small.matches) sees() }, { passive: true, capture: true }); let end = 0; addEventListener('scroll', () => { clearTimeout(end); end = setTimeout(() => { sight(); says() }, 160) }, { passive: true, capture: true })
document.addEventListener('visibilitychange', sight); calm.addEventListener?.('change', sight)
begin(); figures.forEach((f) => f.e.matches('.toy') && toy(f)); sight(); document.fonts?.ready.then(settle)
// (its letters and the row of signs come a moment later and make Home higher; all under it then stands lower. As long as nobody has moved the page it is laid once more)
const settled = new ResizeObserver(settle); sections.forEach((s) => settled.observe(s))
}
