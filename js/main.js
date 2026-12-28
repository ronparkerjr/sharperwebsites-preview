(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.classList.add('js');

/* ---------- menu ---------- */
const burger = $('.burger'), nav = $('#nav');
const menu = o => { nav.classList.toggle('open', o); burger.setAttribute('aria-expanded', o); };
burger.onclick = () => menu(!nav.classList.contains('open'));
nav.onclick = e => e.target.closest('a') && menu(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { menu(false); burger.focus(); } });

/* ---------- hero: the logo mark as five windows onto real sites ---------- */
const mark = $('#mark'), ANG = 42.4 * Math.PI / 180;
const HERO = ['haz', 'timber', 'cedar', 'tb'];
//          cx    cy    length width from
const CAPS = [[120, 114, 274, 84, -1], [296, 96, 92, 92, 1], [185, 187, 143, 84, 1], [249.5, 259.5, 267, 84, -1], [76, 282, 92, 92, -1]];
const caps = CAPS.map(([cx, cy, l, w, dir], n) => {
  const el = document.createElement('div'); el.className = 'cap';
  const u = v => `calc(${v}*var(--u))`;
  el.style.cssText = `left:${u(cx - l / 2)};top:${u(cy - w / 2)};width:${u(l)};height:${u(w)};--d:${n * .09}s;--fx:${dir * 420}px;--fy:${-dir * 384}px`;
  el.dataset.dx = 185 - cx; el.dataset.dy = 185 - cy;
  mark.append(el); return el;
});
function heroShow(i, instant) {
  caps.forEach((c, n) => setTimeout(() => {
    const blue = document.createElement('div'); blue.className = 'pane blue';
    const p = document.createElement('div'); p.className = 'pane';
    p.innerHTML = `<div class="view" style="--dx:calc(${c.dataset.dx}*var(--u));--dy:calc(${c.dataset.dy}*var(--u))"><img src="img/hero-${HERO[i]}.webp" width="900" height="1250" alt=""></div>`;
    c.append(blue, p); void p.offsetWidth;
    blue.classList.add('in'); setTimeout(() => p.classList.add('in'), instant ? 0 : 240);
    setTimeout(() => { while (c.children.length > 1) c.firstChild.remove(); }, 1700);
  }, instant ? 0 : n * 110));
}
let hi = 0, heroSeen = true, still = calm;
const pre = i => { const m = new Image(); m.src = `img/hero-${HERO[i]}.webp`; return m.decode().catch(() => {}); };
pre(0).then(() => setTimeout(() => heroShow(0, calm), calm ? 0 : 900));
new IntersectionObserver(([e]) => heroSeen = e.isIntersecting).observe(mark);
setInterval(async () => {
  if (still || !heroSeen || document.hidden) return;
  const n = (hi + 1) % HERO.length; await pre(n); hi = n; heroShow(hi);
}, 5200);
const motion = $('#motion');
if (calm) motion.hidden = true;
motion.onclick = () => {
  still = !still; document.documentElement.classList.toggle('still', still);
  motion.setAttribute('aria-pressed', still); motion.textContent = still ? 'Play motion' : 'Pause motion';
  setPlaying(!still);
};
$('#start').onsubmit = e => {
  e.preventDefault(); $('#w').value = $('#site0').value.trim();
  $('#contact').scrollIntoView(); setTimeout(() => $('#n').focus({ preventScroll: true }), calm ? 0 : 900);
};

/* ---------- before / after ---------- */
const ONE_BLUE = '#0a3a9e';   // one background for every project; set to null to use each project's own color (t)
const P = [
  { k: 'anchor', n: 'Anchor of Hope Church', c: 'Church', t: '#1f2a44', u: 'https://anchor-of-hope.your-wonderful-website.com/', d: 'A warmer welcome, with service times, the address and a way to watch online right at the top.' },
  { k: 'timber', n: 'Maine Timber Frames', c: 'Timber framing', t: '#274350', u: 'https://ronparkerjr.github.io/mainetimberframes/', d: 'The barn raising moved out of a small slideshow and now fills the page.' },
  { k: 'haz', n: 'HazWaste Solutions', c: 'Waste disposal', t: '#0a3a9e', u: 'https://hazwastesolutions.your-wonderful-website.com/', d: 'A five-field form became a single box and one clear promise.' },
  { k: 'estate', n: 'Estate Alley Group', c: 'Real estate', t: '#454038', u: 'https://seewhatworks.com/', d: 'Listings, home values and consultations are now one click from the top.' },
  { k: 'tb', n: 'Teaching Believers', c: 'Author and ministry', t: '#0e444c', u: 'https://teachingbelievers.com/', d: 'The first screen now tells the whole story: the people, the books and the reach.' },
  { k: 'cedar', n: 'Cedar Construction Group', c: 'Custom homes', t: '#57271b', u: 'https://cedarconstructiongroup.your-wonderful-website.com/', d: 'The home is brighter, the headline is readable and the estimate button stands out.' },
  { k: 'wff', n: 'Westerville Fire Fighters Memorial', c: 'Nonprofit', t: '#1d2f66', u: 'https://wffmemorial.org/', d: 'Red text on black became a readable tribute, with the donate button up front.' }
];
const cv = $('#cv'), cx = cv.getContext('2d'), ba = $('#work'), frame = $('#frame'), playB = $('#play'), segB = $$('.seg button');
const small = innerWidth < 700 ? '-m' : '';
const load = i => {
  const p = P[(i + P.length) % P.length];
  return p.ready ||= Promise.all(['before', 'after'].map(s => { const m = new Image(); m.src = `img/${p.k}-${s}${small}.webp`; p[s] = m; return m.decode().catch(() => {}); })).then(() => {
    p.ok = p.before.naturalWidth > 0 && p.after.naturalWidth > 0;
    if (!p.ok) setTimeout(() => { p.ready = null; }, 3000);   // download failed: allow another try
  });
};
const T = { hold: 1500, wipe: 1500, read: 4600, next: 1000 }, ORDER = ['hold', 'wipe', 'read', 'next'];
const TOTAL = T.hold + T.wipe + T.read + T.next;
// index.html?show=cedar#work opens on that project
const first = Math.max(0, P.findIndex(p => p.k === new URLSearchParams(location.search).get('show')));
const S = { i: first, ph: 'hold', t: 0, p: 0, y: 0, playing: !calm, target: null, manual: false };
const ease = t => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2, soft = t => t * t * (3 - 2 * t);
const JIT = [.35, .95, 0, .6, .2, 1, .45, .1, .8], J = .34;
let W = 0, H = 0, geo;

$('#tabs').innerHTML = P.map(p => `<button aria-pressed="false"><span><u>${p.n}</u></span><small>${p.c}</small></button>`).join('');
const tabs = $$('#tabs button');

function size() {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth; H = cv.clientHeight; if (!W) return;
  cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); cx.imageSmoothingQuality = 'high';
  const R = (W * Math.cos(ANG) + H * Math.sin(ANG)) / 2, N = (W * Math.sin(ANG) + H * Math.cos(ANG)) / 2;
  geo = { R, N, w: 2 * N / JIT.length }; kick();
}
/* diagonal, round-ended bars at the logo's own angle */
function bars(p, lead) {
  const { R, N, w } = geo, a = new Path2D();
  JIT.forEach((j, n) => {
    const q = clamp(p * (1 + J) - j * J); if (q <= 0) return;
    const head = -R - w + q * (2 * R + 2.2 * w) + lead * w * 1.9 * Math.sin(Math.PI * q);
    a.roundRect(-R - 3 * w, -N + n * w - .6, head + R + 3 * w, w + 1.2, w / 2);
  });
  return a;
}
function pic(im, y) {
  if (!im || !im.naturalWidth) return;
  let w = W, h = im.naturalHeight * W / im.naturalWidth, x = 0;
  if (H > W * .7) { w = Math.max(W, H * 1.6); h = im.naturalHeight * w / im.naturalWidth; x = (W - w) / 2; }
  if (h < H) { w *= H / h; x = (W - w) / 2; h = H; }
  cx.drawImage(im, x, -y * Math.min(h - H, H * 1.7), w, h);
}
function wipe(path, paint) {
  cx.save(); cx.translate(W / 2, H / 2); cx.rotate(-ANG); cx.clip(path); cx.rotate(ANG); cx.translate(-W / 2, -H / 2); paint(); cx.restore();
}
function draw() {
  if (!geo) return;
  const a = P[S.i], b = P[(S.i + 1) % P.length];
  cx.fillStyle = '#0d1f35'; cx.fillRect(0, 0, W, H);
  if (S.ph === 'next') {
    const p = ease(S.t / T.next); pic(a.after, S.y);
    wipe(bars(p, 0), () => pic(b.before, 0)); return;
  }
  if (S.p < 1) pic(a.before, 0);
  if (S.p > 0) {
    if (S.p < 1 && !S.manual) wipe(bars(S.p, 1), () => {
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#00c6ff'); g.addColorStop(.55, '#0a62ff'); g.addColorStop(1, '#0a1cff');
      cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    });
    if (S.p >= 1) pic(a.after, S.y);
    else if (S.manual) edge(a);
    else wipe(bars(S.p, 0), () => pic(a.after, S.y));
  }
}
/* by hand: one clean slanted edge that stays under the pointer */
function edge(a) {
  const lean = H * .07, x = -lean + S.p * (W + 2 * lean);
  cx.save(); cx.beginPath(); cx.moveTo(-1, 0); cx.lineTo(x + lean, 0); cx.lineTo(x - lean, H); cx.lineTo(-1, H); cx.clip(); pic(a.after, S.y); cx.restore();
  cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(x + lean, 0); cx.lineTo(x - lean, H); cx.stroke();
  cx.fillStyle = '#0a62ff'; cx.beginPath(); cx.arc(x, H / 2, 25, 0, 7); cx.fill(); cx.stroke();
  cx.lineWidth = 3.5; cx.lineCap = cx.lineJoin = 'round'; cx.beginPath();
  for (const d of [-1, 1]) { cx.moveTo(x + d * 6, H / 2 - 7); cx.lineTo(x + d * 13, H / 2); cx.lineTo(x + d * 6, H / 2 + 7); }
  cx.stroke(); cx.lineCap = 'butt';
}
let shown = -1, lastSide = -1;
function ui() {
  const i = S.ph === 'next' && S.t / T.next > .4 ? (S.i + 1) % P.length : S.i, p = P[i];
  const after = i === S.i && S.p >= .5 ? 1 : 0;
  if (i !== shown) {
    shown = i; ba.style.setProperty('--tint', ONE_BLUE || p.t); $('#note').textContent = p.d; $('#visit').href = p.u;
    $('#visit').setAttribute('aria-label', `Visit the new ${p.n} site (opens in a new tab)`);
    $('#url').textContent = p.n; tabs.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
  }
  if (after !== lastSide) { lastSide = after; segB.forEach((b, n) => b.setAttribute('aria-pressed', n === after)); }
  const v = Math.round(S.p * 100); cv.setAttribute('aria-valuenow', v); cv.setAttribute('aria-valuetext', `${p.n}, ${v}% new design`);
  frame.classList.toggle('stopped', !S.playing && !drag && !calm);
  frame.classList.toggle('cmp', S.manual && S.p > .12 && S.p < .88);
  let done = S.t; for (const o of ORDER) { if (o === S.ph) break; done += T[o]; }
  tabs.forEach((b, n) => b.style.setProperty('--k', n !== S.i ? 0 : S.playing ? done / TOTAL : 1));
}
let raf = 0, last = 0, seen = false, drag = false;
const kick = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
function tick(now) {
  raf = 0; const dt = Math.min(now - last, 60); last = now; let busy = false;
  if (S.playing && seen) {
    busy = true;
    // never run ahead of the images on a slow connection
    if (P[S.i].ok && (S.ph !== 'read' || P[(S.i + 1) % P.length].ok || S.t + dt < T.read)) S.t += dt; else load(S.i + (P[S.i].ok ? 1 : 0));
    if (S.t >= T[S.ph]) {
      S.t = 0; const o = ORDER.indexOf(S.ph);
      if (S.ph === 'next') { S.i = (S.i + 1) % P.length; S.p = 0; S.y = 0; load(S.i + 1); }
      S.ph = ORDER[(o + 1) % 4];
    }
    if (S.ph === 'hold') S.p = 0;
    if (S.ph === 'wipe') { S.p = ease(S.t / T.wipe); S.manual = false; }
    if (S.ph === 'read') { S.p = 1; S.y = soft(clamp((S.t - 700) / (T.read - 1100))); }
  } else if (S.target !== null) {
    const k = 1 - Math.exp(-dt / 130); S.p += (S.target - S.p) * k; S.y += -S.y * k; busy = true;
    if (Math.abs(S.target - S.p) < .002) { S.p = S.target; S.y = 0; S.target = null; busy = false; }
  }
  draw(); ui(); if (busy) raf = requestAnimationFrame(tick);
}
function setPlaying(on) {
  if (on === S.playing) return;
  if (!on && S.ph === 'next') { S.i = (S.i + 1) % P.length; S.p = 0; S.y = 0; }
  S.playing = on; S.target = null; S.manual = false; S.t = 0;
  if (on) S.ph = S.p > .5 ? 'read' : 'hold'; else S.ph = 'hold';
  playB.textContent = on ? 'Pause' : 'Play'; kick();
}
function to(p, byHand = true) { setPlaying(false); S.manual = byHand; if (calm) { S.p = p; S.y = 0; S.target = null; } else S.target = p; kick(); }
playB.onclick = () => setPlaying(!S.playing);
// start this project over from its old website, then carry on through the rest
$('#again').onclick = e => {
  if (!e.detail) cv.focus({ preventScroll: true });
  setPlaying(true); Object.assign(S, { ph: 'hold', t: 0, p: 0, y: 0 }); kick();
};
segB.forEach(b => b.onclick = () => to(+b.dataset.p, false));
tabs.forEach((b, n) => b.onclick = async () => {
  await load(n); load(n + 1);
  Object.assign(S, { i: n, ph: 'hold', t: 0, p: S.playing ? 0 : calm ? .5 : 0, y: 0, target: null, manual: !S.playing });
  if (!S.playing && !calm) { S.playing = true; playB.textContent = 'Pause'; }
  kick();
});
const at = e => {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2;
  return clamp((x / r.width + .5) * 1.04 - .02);          // follow the pointer left to right
};
cv.onpointerdown = e => { if (e.button) return; drag = true; cv.setPointerCapture(e.pointerId); to(at(e)); };
cv.onpointermove = e => { if (drag) to(at(e)); };
cv.onpointerup = cv.onpointercancel = () => { drag = false; kick(); };
cv.onkeydown = e => {
  const m = { ArrowRight: .08, ArrowUp: .08, ArrowLeft: -.08, ArrowDown: -.08 }[e.key];
  const v = e.key === 'Home' ? 0 : e.key === 'End' ? 1 : m ? clamp((S.target ?? S.p) + m) : null;
  if (v !== null) { e.preventDefault(); to(v); }
};
new ResizeObserver(size).observe(cv);
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); load(S.i).then(() => { if (calm) { S.p = .5; S.manual = true; playB.hidden = true; } kick(); }); load(S.i + 1); } }, { rootMargin: '700px' }).observe(cv);
new IntersectionObserver(([e]) => { seen = e.isIntersecting && P[S.i].ready; if (seen) P[S.i].ready.then(kick); }, { threshold: .35 }).observe(cv);
ui();

/* ---------- services ---------- */
const items = $$('.it'), scenes = $$('.scene');
items.forEach((it, n) => $('button', it).onclick = () => {
  const b = $('button', it), top = b.getBoundingClientRect().top, end = performance.now() + 560;
  items.forEach((o, m) => {
    o.classList.toggle('open', m === n); $('button', o).setAttribute('aria-expanded', m === n); scenes[m].classList.toggle('on', m === n);
  });
  // keep the tapped heading where it was while a taller item above it closes
  let go = true; const stop = () => { go = false; };
  addEventListener('wheel', stop, { once: true, passive: true }); addEventListener('touchmove', stop, { once: true, passive: true });
  (function hold() {
    if (!go) return; const d = b.getBoundingClientRect().top - top;
    if (Math.abs(d) > .5) scrollBy({ top: d, behavior: 'instant' });
    if (performance.now() < end) requestAnimationFrame(hold);
  })();
});

/* quote links start the message for them, without overwriting anything they typed */
let auto = '';
$$('.ask').forEach(a => a.addEventListener('click', () => {
  const m = $('#m'); if (m.value === auto) m.value = auto = 'I’d like a quote for ' + a.dataset.ask + '.';
  setTimeout(() => $('#n').focus({ preventScroll: true }), calm ? 0 : 900);
}));

/* ---------- app showcase: a deck you swipe, like the app itself ---------- */
const deck = $('#deck'); let cards = $$('figure', deck), flying = false, touched = false;
const lay = () => cards.forEach((c, n) => {
  c.style.zIndex = 9 - n; c.style.opacity = 1; c.setAttribute('aria-hidden', n > 0);
  c.style.transform = n ? `translateY(${n * 16}px) rotate(${n % 2 ? 4 : -4}deg) scale(${1 - n * .035})` : 'none';
});
function fling(dir = 1) {
  if (flying) return; flying = true; const c = cards[0]; c.classList.remove('drag');
  c.style.transform = `translateX(${dir * 115}%) rotate(${dir * 18}deg)`; c.style.opacity = 0;
  setTimeout(() => {
    cards = [...cards.slice(1), c]; c.classList.add('drag'); lay(); void c.offsetWidth; c.classList.remove('drag'); flying = false;
  }, calm ? 0 : 360);
}
let sx = null, dx = 0;
deck.onpointerdown = e => { if (e.button || flying) return; touched = true; sx = e.clientX; dx = 0; deck.setPointerCapture(e.pointerId); cards[0].classList.add('drag'); };
deck.onpointermove = e => { if (sx === null) return; dx = e.clientX - sx; cards[0].style.transform = `translateX(${dx}px) rotate(${dx / 26}deg)`; };
deck.onpointerup = deck.onpointercancel = e => {
  if (sx === null) return; sx = null; cards[0].classList.remove('drag');
  if (e.type === 'pointerup' && Math.abs(dx) > 70) fling(Math.sign(dx)); else lay();
};
$('#next').onclick = () => { touched = true; fling(1); };
lay();
/* plays through once when it comes into view, then it's the visitor's turn */
if (!calm) new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return; o.disconnect(); let n = 0;
  const t = setInterval(() => { if (touched || still || n++ >= 3) return clearInterval(t); fling(1); }, 2300);
}, { threshold: .6 }).observe(deck);

/* ---------- about: words light up as you read ---------- */
const lit = $('#lit');
lit.innerHTML = lit.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const words = $$('span', lit);

/* ---------- scroll-driven rows ---------- */
const rows = $$('.row').map((r, n) => ({ r, t: $('.track', r), dir: n % 2 }));
let st = false;
function onScroll() {
  st = false; const vh = innerHeight;
  for (const { r, t, dir } of rows) {
    const b = r.getBoundingClientRect(); if (b.bottom < -80 || b.top > vh + 80) continue;
    const k = clamp((vh * .88 - b.top) / (vh * .82)), over = Math.max(0, t.scrollWidth - innerWidth);
    t.style.transform = `translate3d(${-(dir ? 1 - k : k) * over}px,0,0)`;
  }
  const b = lit.getBoundingClientRect(), k = calm ? 1 : clamp((vh * .82 - b.top) / (b.height + vh * .25));
  words.forEach((w, n) => w.classList.toggle('on', n < k * words.length));
}
const req = () => { if (!st) { st = true; requestAnimationFrame(onScroll); } };
addEventListener('scroll', req, { passive: true }); addEventListener('resize', req); onScroll();
rows.forEach(({ r }) => r.addEventListener('focusin', () => r.scrollIntoView({ block: 'center', behavior: 'instant' })));

/* ---------- quote form ----------
   PREVIEW: opens a ready-to-send email. Swap in the live form handler at launch. */
$('#quote').onsubmit = e => {
  e.preventDefault(); const f = new FormData(e.target);
  const body = [...f].filter(([, v]) => v).map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`).join('\n');
  location.href = `mailto:info@sharperwebsites.com?subject=${encodeURIComponent('Website quote request')}&body=${encodeURIComponent(body)}`;
  $('#status').textContent = 'Your email app should open with this message ready to send. If it doesn’t, call 614-556-9148.';
};
})();
