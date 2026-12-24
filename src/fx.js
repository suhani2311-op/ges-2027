// Helpers and motion: letter-by-letter headings, typewriter, count-up, scroll reveal, card tilt, page wipe.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function countUp(el) {
  const to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = performance.now();
  (function s(t) {
    const p = reduce ? 1 : Math.min(Math.max(t - t0, 0) / 900, 1), e = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(to * e).toLocaleString('en-IN') + suf;
    if (p < 1) requestAnimationFrame(s);
  })(t0);
}

let io;
export function observe(root) {
  io?.disconnect();
  io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in');
    $$('[data-count]', e.target).forEach(countUp);
  }), { threshold: 0.12 });
  $$('.reveal, [data-kinetic], .reveal-fan', root).forEach((el) => io.observe(el));
}

/* ---------- Kinetic typography (letter pop with overshoot) ---------- */
export function kinetic(el) {
  if (el.dataset.split) return; el.dataset.split = '1';
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  let n = 0;
  const walk = (node) => {
    [...node.childNodes].forEach((c) => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach((tok) => {
          if (!tok) return;
          if (/^\s+$/.test(tok)) { f.append(' '); return; }
          const w = document.createElement('span'); w.className = 'w'; w.setAttribute('aria-hidden', 'true');
          [...tok].forEach((ch) => { const s = document.createElement('span'); s.className = 'ch'; s.style.setProperty('--i', n++); s.textContent = ch; w.append(s); });
          f.append(w);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1) walk(c);
    });
  };
  walk(el);
}

export async function typewriter(el, text, speed = 38) {
  el.textContent = '';
  if (reduce) { el.textContent = text; return; }
  for (const ch of text) { el.textContent += ch; await sleep(speed); }
}

/* Card tilt with a light that follows the pointer */
export function tilt(root) {
  if (!matchMedia('(hover:hover)').matches || reduce) return;
  $$('.tilt', root).forEach((c) => {
    c.addEventListener('pointermove', (e) => { const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; c.style.transform = `perspective(900px) rotateY(${x * 16}deg) rotateX(${-y * 16}deg)`; c.style.setProperty('--gx', (x + 0.5) * 100 + '%'); c.style.setProperty('--gy', (y + 0.5) * 100 + '%'); });
    c.addEventListener('pointerleave', () => { c.style.transform = ''; });
  });
}

/* Page wipe: a circle grows from the click, the page changes, the circle closes */
export async function wipe(label, x, y, swap) {
  const w = $('#wipe'); if (reduce || document.hidden) { swap(); return; }
  const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 10, o = { duration: 420, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' };
  $('#wipe-label').textContent = label; w.style.display = 'grid';
  await w.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${r}px at ${x}px ${y}px)` }], o).finished;
  swap(); await sleep(90);
  await w.animate([{ clipPath: `circle(${r}px at 50% 50%)` }, { clipPath: 'circle(0px at 50% 50%)' }], o).finished;
  w.style.display = 'none';
}

/* ---------- Intro: the title is drawn in outline, fills with colour, then the cover breaks into blocks ---------- */
export async function runLoader(root) {
  if (reduce) { root.remove(); return; }
  let skip = false; root.addEventListener('pointerdown', () => { skip = true; });
  const frames = (ms, fn) => new Promise((res) => { const t0 = performance.now(); (function tick(now) { const p = skip ? 1 : Math.min(Math.max(now - t0, 0) / ms, 1); fn(p); p < 1 ? requestAnimationFrame(tick) : res(); })(t0); });
  await Promise.race([document.fonts.load('800 40px Montserrat').catch(() => {}), sleep(700)]);
  root.classList.add('go'); await frames(1550, () => {});
  const cv = $('#dither', root), ctx = cv.getContext('2d'), W = (cv.width = innerWidth), H = (cv.height = innerHeight), S = 26, max = Math.hypot(W / 2, H / 2), cells = [];
  for (let y = 0; y < H; y += S) for (let x = 0; x < W; x += S) cells.push([x + S / 2, y + S / 2, (Math.hypot(x + S / 2 - W / 2, y + S / 2 - H / 2) / max) * 0.55 + Math.random() * 0.3, Math.random() * 6.28]);
  $('.ld-in', root).style.opacity = 0; root.style.background = 'transparent'; root.style.pointerEvents = 'none';
  await frames(900, (p) => { ctx.clearRect(0, 0, W, H); for (const [x, y, d, a] of cells) { const k = Math.min(Math.max((p * 1.3 - d) / 0.35, 0), 1); if (k >= 1) continue; const z = S * (1 - k) + (k ? 0 : 1); ctx.fillStyle = k > 0.05 ? `rgba(232,34,47,${1 - k * 0.6})` : '#120306'; ctx.fillRect(x - z / 2 + Math.cos(a) * k * 26, y - z / 2 + Math.sin(a) * k * 26, z, z); } });
  root.remove();
}
