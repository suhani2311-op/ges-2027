import * as D from './data.js';
import { $, $$, esc, reduce, typewriter } from './fx.js';
import { emblem } from './icons.js';
import { mountCube } from './cube.js';

/* ---------------- helpers ---------------- */
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } } };
const uid = (p) => p + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();
const connected = () => !!(D.CONFIG.SHEET_URL || D.CONFIG.FORM_ENDPOINT);
const isSet = (v) => !!v && !/^\[.*\]$/.test(String(v).trim());      // [text in brackets] has not been supplied yet
const tba = (v) => (isSet(v) ? esc(v) : 'To be announced');

const ICONS = {
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', left: '<path d="M19 12H5M11 6l-6 6 6 6"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', turn: '<path d="M4 12a8 8 0 0 1 13.7-5.600L20 8.500M20 4v4.500h-4.500M20 12a8 8 0 0 1-13.700 5.600L4 15.500M4 20v-4.500h4.500"/>', download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>'
};
const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const head = (t, sub = '', tag = 'h2') => `<div class="sh"><${tag} data-kinetic tabindex="-1">${t}</${tag}>${sub ? `<p class="sub">${sub}</p>` : ''}</div>`;
const stats = (list) => `<div class="stats reveal" role="group" aria-label="Impact in numbers">${list.map((k) => `<div class="stat"><b data-count="${k.value}" data-suffix="${k.suffix}">${k.value.toLocaleString('en-IN')}${k.suffix}</b><span>${k.label}</span></div>`).join('')}</div>`;

/* ---------------- dialog + toast ---------------- */
export function openModal(title, html, mount) {
  const m = $('#modal'); $('#modal-title').textContent = title; $('#modal-body').innerHTML = html;
  mount?.($('#modal-body')); if (!m.open) m.showModal();
}
export function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 4000); }

/* ---------------- forms ---------------- */
const field = (id, label, type = 'text', req = false, extra = '') => `<div class="f"><label for="${id}">${label}${req ? ' <i aria-hidden="true">*</i>' : ''}</label><input id="${id}" name="${id}" type="${type}" ${req ? 'required' : ''} ${extra}><small class="err" data-for="${id}" role="alert"></small></div>`;
const area = (id, label, req = false, extra = '') => `<div class="f"><label for="${id}">${label}${req ? ' <i aria-hidden="true">*</i>' : ''}</label><textarea id="${id}" name="${id}" rows="4" ${req ? 'required' : ''} ${extra}></textarea><small class="err" data-for="${id}" role="alert"></small></div>`;
const select = (id, label, opts, req = false, extra = '') => `<div class="f"><label for="${id}">${label}${req ? ' <i aria-hidden="true">*</i>' : ''}</label><select id="${id}" name="${id}" ${req ? 'required' : ''} ${extra}><option value="">Select…</option>${opts.map((o) => `<option${typeof o === 'object' ? ` value="${esc(o.v)}"` : ''}>${esc(typeof o === 'object' ? o.t : o)}</option>`).join('')}</select><small class="err" data-for="${id}" role="alert"></small></div>`;
const check = (id, html, req = true) => `<div class="f"><label class="chk"><input type="checkbox" id="${id}" name="${id}" ${req ? 'required' : ''}> <span>${html}${req ? ' <i aria-hidden="true">*</i>' : ''}</span></label><small class="err" data-for="${id}" role="alert"></small></div>`;
const captcha = () => { const a = 2 + ((Math.random() * 8) | 0), b = 2 + ((Math.random() * 8) | 0); return { a, b, html: field('cap', `Verification: what is ${a} + ${b}?`, 'text', true, 'inputmode="numeric" autocomplete="off"') }; };
const honeypot = '<div class="hp" aria-hidden="true"><label>Website<input name="website" tabindex="-1" autocomplete="off"></label></div>';
const legal = () => 'I agree to the <a href="#/policies/terms" target="_blank">terms and conditions</a> and the <a href="#/policies/privacy" target="_blank">privacy policy</a>.';

function setError(form, id, msg) {
  const e = $(`.err[data-for="${id}"]`, form), el = $('#' + id, form); if (!e || !el) return;
  e.id = id + '-err'; e.textContent = msg; el.setAttribute('aria-describedby', e.id);
  msg ? el.setAttribute('aria-invalid', 'true') : el.removeAttribute('aria-invalid');
}
// Accepts spaces, dashes and a pasted +91 or 0; keeps the ten digits.
const phone10 = (v) => v.replace(/[\s-]/g, '').replace(/^(\+91|0)(?=\d{10}$)/, '');
function check1(el, cap) {
  const v = el.value.trim();
  if (el.required && (el.type === 'checkbox' ? !el.checked : !v)) return el.type === 'checkbox' ? 'Please accept to continue.' : 'This field is required.';
  if (v && el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return 'Enter a valid email address.';
  if (v && el.type === 'tel' && !/^\d{10}$/.test(phone10(v))) return 'Enter a 10-digit phone number, for example 98765 43210.';
  if (v && el.id === 'cap' && +v !== cap.a + cap.b) return 'That answer is incorrect. Please try again.';
  return '';
}
const controls = (form) => $$('input[id],select[id],textarea[id]', form);
function validate(form, cap) {
  let first = null;
  controls(form).forEach((el) => { const m = check1(el, cap); setError(form, el.id, m); if (m && !first) first = el; });
  first?.focus(); return !first;
}
async function send(kind, data, website) {
  if (D.CONFIG.SHEET_URL) {
    // Form-encoded, because Google Apps Script does not accept cross-site JSON requests.
    const body = new URLSearchParams({ kind, website }); Object.entries(data).forEach(([k, v]) => { if (k !== 'kind') body.set(k, Array.isArray(v) ? v.join(', ') : v); });
    const r = await fetch(D.CONFIG.SHEET_URL, { method: 'POST', body }); const out = await r.json();
    if (!out.ok) throw new Error(out.error || 'failed');
  }
  if (D.CONFIG.FORM_ENDPOINT) {
    const r = await fetch(D.CONFIG.FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ kind, ...data }) });
    if (!r.ok && !D.CONFIG.SHEET_URL) throw new Error('failed');
  }
  // Once a sheet is connected, keep only what is needed to spot a repeat registration on this device.
  const k = 'ges_' + kind; store.set(k, [...store.get(k, []), connected() ? { id: data.id, email: data.email, target: data.target } : data]);
}
const emailTaken = (kind, email) => store.get('ges_' + kind, []).some((r) => r.email?.toLowerCase() === email.trim().toLowerCase());
const testNote = () => (connected() ? '' : '<p class="notice">Test mode: this entry is stored in this browser only and has not reached the organisers. Connect the Google Sheet to receive submissions.</p>');
const done = (title, inner) => `<div class="done" role="status"><span class="tick">${icon('check')}</span><h2 tabindex="-1">${title}</h2>${inner}</div>`;

function wireForm(f, onSubmit, dup = 'This email is already registered for GES.') {
  const slot = $('#cap-slot', f), cp = slot ? captcha() : null; if (slot) slot.innerHTML = cp.html;
  controls(f).forEach((el) => {
    el.addEventListener('blur', () => { if (el.value.trim() && el.type !== 'checkbox') setError(f, el.id, check1(el, cp)); });
    el.addEventListener('input', () => { if (el.getAttribute('aria-invalid')) setError(f, el.id, check1(el, cp)); });
  });
  const btn = $('[type=submit]', f), label = btn.textContent, fail = $('.form-error', f);
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); fail.hidden = true;
    if (btn.disabled || !validate(f, cp)) return;
    if (!navigator.onLine && connected()) { fail.textContent = 'You are offline. Your details are still here; please submit again once you are connected.'; fail.hidden = false; return; }
    btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Submitting';
    try { await onSubmit(); navigator.vibrate?.(12); } catch (err) {
      if (err.message === 'duplicate') { setError(f, 'email', dup); $('#email', f).focus(); }
      else { fail.textContent = 'We could not submit the form. Your details are still here; please try again.'; fail.hidden = false; }
    } finally { btn.disabled = false; btn.removeAttribute('aria-busy'); btn.textContent = label; }
  });
}

/* ---------------- shared components ---------------- */
/* Event cards: hover turns one over; select it to open it a little further */
const events = () => `<div class="events">${D.EVENTS.map(([t, d, img, more]) => `<div class="flip reveal"><button class="flip-btn" aria-expanded="false"><span class="flip-in"><span class="flip-face" style="background-image:url('${img}')"><b>${t}</b></span><span class="flip-face flip-back" style="background-image:url('${img}')"><b>${t}</b><span>${d}</span><span class="flip-more"><span>${more}</span></span><i>${icon('plus')}</i></span></span></button></div>`).join('')}</div>`;
function wireEvents(root) {
  const cards = $$('.flip', root), set = (c, on) => { c.classList.toggle('open', on); $('button', c).setAttribute('aria-expanded', on); };
  cards.forEach((c) => $('button', c).addEventListener('click', () => { const on = !c.classList.contains('open'); cards.forEach((x) => set(x, x === c && on)); }));
  const away = (e) => { if (e.type === 'keydown' ? e.key === 'Escape' : !e.target.closest?.('.flip')) cards.forEach((x) => set(x, false)); };
  document.addEventListener('click', away); document.addEventListener('keydown', away);
  return () => { document.removeEventListener('click', away); document.removeEventListener('keydown', away); };
}

/* FAQs: pointing at a question opens it; click, tap and keyboard work too. One is always open, so the page stays still. */
const faq = () => `<div class="faq"><div><h2 data-kinetic>FAQs</h2><p class="sub">Hover over or tap a question to see the answer. For anything else, <a href="#/contact">write to us</a>.</p></div><div class="faqs">${D.FAQS.map(([q, a], i) => `<div class="qa${i ? '' : ' on'}"><h3><button aria-expanded="${!i}" aria-controls="qa${i}" id="q${i}">${q}${icon('plus')}</button></h3><div class="qa-a" id="qa${i}" role="region" aria-labelledby="q${i}"><div><p>${isSet(a) ? a : 'To be announced'}</p></div></div></div>`).join('')}</div></div>`;
function wireFaq(root) {
  const items = $$('.qa', root), box = $('.faqs', root), hover = matchMedia('(hover:hover)').matches; let t = 0;
  const open = (x) => items.forEach((i) => { i.classList.toggle('on', i === x); $('button', i).setAttribute('aria-expanded', i === x); });
  // Reserve room for the tallest answer
  const room = () => { box.style.minHeight = ''; box.style.minHeight = items.reduce((h, i) => h + $('h3', i).offsetHeight + 1, 0) + Math.max(...items.map((i) => $('p', i).offsetHeight)) + 'px'; };
  items.forEach((i) => {
    $('button', i).addEventListener('click', () => open(i));
    if (hover) { i.addEventListener('pointerenter', () => { clearTimeout(t); t = setTimeout(() => open(i), 90); }); i.addEventListener('pointerleave', () => clearTimeout(t)); }
  });
  room(); document.fonts?.ready.then(room); addEventListener('resize', room); return () => { clearTimeout(t); removeEventListener('resize', room); };
}

const org = (s) => [s.role, s.org].filter(isSet).map(esc).join(', ');
const speakerCard = (s) => `<div class="who-pic${s.full ? ' full' : ''}"><img loading="lazy" draggable="false" src="${esc(s.photo)}" alt=""></div><div class="who-txt"><b>${esc(s.name)}</b><span>${org(s)}</span></div>`;

/* Endless speaker gallery: portraits side by side on the inside of a curved wall that never ends.
   It glides on its own and a little faster while the page scrolls; drag, swipe or use the arrow keys to move it; select a portrait to centre it. */
const flow = () => `<div class="flow" role="group" aria-roledescription="carousel" aria-label="Past speakers" tabindex="0"><div class="flow-track">${D.PAST_SPEAKERS.map((s) => `<article class="flow-card">${speakerCard(s)}</article>`).join('')}</div></div>`;
function wireFlow(root) {
  const box = $('.flow', root), cards = $$('.flow-card', box), n = cards.length;
  let at = 0, goal = null, vel = 0, drag = null, moved = 0, raf = 0, last = 0, seen = false, hover = false, rest = 0, sy = scrollY, W = 0, step = 0, radius = 0, turn = 0;
  const wrap = (v) => ((v % n) + n) % n, off = (i) => wrap(i - at + n / 2) - n / 2;      // off: places from the centre, negative to the left
  const size = () => { W = box.clientWidth; const small = W < 700; step = cards[0].offsetWidth + (small ? 14 : 22); radius = small ? 640 : Math.max(1150, W * 0.86); turn = step / radius; draw(); };
  const draw = () => cards.forEach((c, i) => {
    const o = off(i), t = o * turn, show = Math.abs(t) < 1.05 && Math.abs(o) < n / 2 - 0.5; c.style.visibility = show ? 'visible' : 'hidden'; if (!show) return;
    c.style.transform = `translate(-50%,-50%) translate3d(${Math.sin(t) * radius}px,0,${(1 - Math.cos(t)) * radius}px) rotateY(${-t}rad)`;
  });
  const tick = (t) => {
    raf = 0; const dt = Math.min((t - last) / 1000, 0.05); last = t;
    if (goal !== null) { at += (goal - at) * (reduce ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(goal - at) < 0.003) { at = goal; goal = null; rest = t + 2500; } }
    else if (drag === null && !reduce) { at += (vel + (t < rest || hover ? 0 : 0.3)) * dt; vel *= Math.exp(-dt * 2.6); }
    draw(); if (seen) raf = requestAnimationFrame(tick);
  };
  const go = (d) => { goal = Math.round(goal ?? at) + d; vel = 0; };
  const scrolled = () => { const d = Math.abs(scrollY - sy); sy = scrollY; if (seen && goal === null && !hover) vel = Math.min(1.6, vel + d * 0.0025); };
  box.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); go(d); } });
  box.addEventListener('pointerdown', (e) => { drag = e.clientX; moved = 0; goal = null; vel = 0; });
  box.addEventListener('pointerover', (e) => { hover = e.pointerType === 'mouse' && !!e.target.closest('.flow-card'); }); box.addEventListener('pointerleave', () => { hover = false; });
  const move = (e) => { if (drag === null) return; const d = drag - e.clientX; drag = e.clientX; moved += Math.abs(d); at += d / step; vel = Math.max(-5, Math.min(5, d / 9)); }, up = () => { drag = null; };
  addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('scroll', scrolled, { passive: true });
  cards.forEach((c, i) => c.addEventListener('click', () => { if (moved < 6) { goal = at + off(i); vel = 0; } }));
  const ro = new ResizeObserver(size); ro.observe(box); size();
  const io = new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; if (seen && !raf) { last = performance.now(); sy = scrollY; raf = requestAnimationFrame(tick); } }); io.observe(box);
  return () => { seen = false; cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('scroll', scrolled); };
}

const compArt = (c) => (c.logo ? `<img class="comp-logo" src="${c.logo}" alt="">` : emblem(c.icon));
const applyLink = (c, cls) => `<a class="btn ${cls}" href="${c.url ? esc(c.url) : '#/apply/' + c.id}" ${c.url ? 'target="_blank" rel="noopener"' : ''} aria-label="Apply to ${esc(c.name)}">Apply</a>`;
const comps = () => `<div class="comps">${D.COMPETITIONS.map((c) => `<article class="comp reveal"><div class="comp-art">${compArt(c)}</div><h3>${esc(c.name)}</h3><p>${c.line}</p><dl><div><dt>Prize</dt><dd>${tba(c.prize)}</dd></div><div><dt>Deadline</dt><dd>${tba(c.deadline)}</dd></div></dl>${applyLink(c, 'btn-ghost btn-sm')}</article>`).join('')}</div>`;

/* Competitions on the home page: a numbered dial that turns as you scroll. Small screens show a plain list. */
const wheel = () => `<section class="wheel" id="competitions" style="--n:${D.COMPETITIONS.length}"><div class="wh-stick"><div class="wrap wh-in">
  <div class="wh-dial"><h2>Compete <br>and win</h2><i class="wh-dot" aria-hidden="true"></i><div class="wh-ring" aria-hidden="true"></div>${D.COMPETITIONS.map((c, i) => `<button class="wh-num" style="--i:${i}" aria-label="Show ${esc(c.name)}">${String(i + 1).padStart(2, '0')}</button>`).join('')}</div>
  <div class="wh-cards">${D.COMPETITIONS.map((c) => `<article class="wh-card"><div><h3>${esc(c.name)}</h3><p>${c.line}</p><ul><li><span>Prize</span>${tba(c.prize)}</li><li><span>Deadline</span>${tba(c.deadline)}</li></ul>${applyLink(c, 'btn-primary')}</div><div class="wh-art">${compArt(c)}</div></article>`).join('')}</div></div></div></section>`;
function wireWheel(root) {
  const sec = $('.wheel', root), nums = $$('.wh-num', sec), cards = $$('.wh-card', sec), n = cards.length, wide = matchMedia('(min-width:941px) and (min-height:520px) and (prefers-reduced-motion:no-preference)'); let now = -1;
  const span = () => sec.offsetHeight - innerHeight;
  const draw = () => {
    if (!wide.matches) { if (now !== -1) { now = -1; cards.forEach((c) => { c.inert = false; c.classList.remove('on', 'past'); }); } return; }
    const i = Math.round(Math.min(Math.max(-sec.getBoundingClientRect().top / span(), 0), 1) * (n - 1)); if (i === now) return; now = i;
    sec.style.setProperty('--at', i);
    nums.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('far', Math.abs(k - i) > 2); b.setAttribute('aria-pressed', k === i); });
    cards.forEach((c, k) => { c.classList.toggle('on', k === i); c.classList.toggle('past', k < i); c.inert = k !== i; });
  };
  nums.forEach((b, i) => b.addEventListener('click', () => scrollTo({ top: sec.getBoundingClientRect().top + scrollY + (span() * i) / (n - 1), behavior: 'smooth' })));
  addEventListener('scroll', draw, { passive: true }); addEventListener('resize', draw); draw();
  return () => { removeEventListener('scroll', draw); removeEventListener('resize', draw); };
}

/* Startup offers: four photographs side by side; the chosen one opens out */
const panels = () => `<div class="panels">${D.STARTUPS.map(([t, d, src, more], i) => `<button class="panel${i ? '' : ' on'}" aria-expanded="${!i}" style="background-image:url('${src}')"><span class="panel-t"><b>${t}</b><span class="panel-d"><span><strong>${d}</strong> ${more}</span></span></span></button>`).join('')}</div>`;
const startups = (tag = 'h2') => `<div class="row-head">${head('Grow your startup at GES', '', tag)}<a class="btn btn-primary" href="#/apply/startup">Apply as a Startup</a></div>${panels()}`;
function wirePanels(root) {
  const ps = $$('.panel', root), hover = matchMedia('(hover:hover)').matches, set = (p) => ps.forEach((x) => { x.classList.toggle('on', x === p); x.setAttribute('aria-expanded', x === p); });
  ps.forEach((p) => { p.addEventListener('click', () => set(p)); p.addEventListener('focus', () => set(p)); if (hover) p.addEventListener('pointerenter', () => set(p)); });
}

/* GES 2026 partners */
const logo = ([n, f, soft]) => (soft ? `<b class="word">${esc(n)}</b>` : `<img loading="lazy" src="/img/sponsors/${f}.webp" alt="${esc(n)}" title="${esc(n)}">`);
const FRONT = D.PARTNERS_2026.flatMap(([role, list]) => list.map((l) => [role.replace(/s$/, ''), l])).slice(0, 6);
const drum = () => `<div class="past"><p>GES 2026 partners</p><ul class="drum" style="--n:${FRONT.length}">${FRONT.map(([r, [n, f]], i) => `<li style="--i:${i}"><img src="/img/sponsors/${f}.webp" alt="${esc(n)}"><small>${r}</small></li>`).join('')}</ul></div>`;
// The partner sheet: three lead partners, then a tier for each title. Titles with a single partner share one tier.
const wall = () => {
  const lead = D.PARTNERS_2026.slice(0, 3), rest = D.PARTNERS_2026.slice(3), many = rest.filter(([, l]) => l.length > 1), one = rest.filter(([, l]) => l.length === 1);
  const cell = (l, role) => `<li><span>${logo(l)}</span>${role ? `<small>${esc(role)}</small>` : ''}</li>`;
  const tier = ([role, list]) => `<section class="tier${list.length > 4 ? ' small' : ''}" style="--c:${list.length === 8 ? 4 : 5}"><h3>${esc(role)}</h3><ul>${list.map((l) => cell(l)).join('')}</ul></section>`;
  return `<div class="sheet"><ul class="lead-row">${lead.map(([role, [l]]) => cell(l, role)).join('')}</ul>${many.filter(([, l]) => l.length < 5).map(tier).join('')}
  <section class="tier roles"><h3>Category Partners</h3><ul>${one.map(([role, [l]]) => cell(l, role)).join('')}</ul></section>${many.filter(([, l]) => l.length > 4).map(tier).join('')}</div>`;
};
// Home page ribbon: one row of the partners that are not already in the band above it.
const ticker = () => {
  const shown = FRONT.map(([, l]) => l[1]), row = D.PARTNERS_2026.filter(([role]) => !/Media/.test(role)).flatMap(([role, list]) => list.map((l) => [role.replace(/s$/, ''), l])).filter(([, l]) => !l[2] && !shown.includes(l[1]));
  return `<div>${[0, 1].map((k) => `<ul${k ? ' aria-hidden="true"' : ''}>${row.map(([r, l]) => `<li><span>${logo(l)}</span><small>${esc(r)}</small></li>`).join('')}</ul>`).join('')}</div>`;
};
const sponsorBand = (tag = 'h2') => `<div class="band reveal"><div><${tag} tabindex="-1">Partner with GES</${tag}><p>Reach students, founders and industry leaders through one summit.</p><a class="btn btn-light" href="#/apply/sponsor">Become a Sponsor</a></div>${drum()}</div>`;
const sponsorLogos = () => D.SPONSORS.map(([cat, list]) => `<h3>${esc(cat)}</h3><div class="logos">${list.map(([n, src]) => `<img loading="lazy" src="${esc(src)}" alt="${esc(n)}">`).join('')}</div>`).join('');
const pass = () => `<a class="pass tilt" href="#/register" aria-label="Register for GES 2027"><span class="pass-in"><img class="pass-logo" src="/img/ges-logo.webp" alt="" width="794" height="189"><span class="pass-row"><span><small>Dates</small>${D.EVENT.dates}</span><span><small>Venue</small>IIT Kharagpur</span></span></span></a>`;

function lightbox(list, start) {
  let i = start;
  const view = () => `<img alt="${esc(list[i].caption)}" src="${esc(list[i].src)}"><p>${esc(list[i].caption)}</p><div class="lb-nav"><button class="round" data-d="-1" aria-label="Previous photograph">${icon('left')}</button><span>${i + 1} of ${list.length}</span><button class="round" data-d="1" aria-label="Next photograph">${icon('arrow')}</button></div>`;
  openModal('Gallery', '<div class="lb"></div>', (b) => {
    const box = b.firstElementChild; box.innerHTML = view();
    box.addEventListener('click', (e) => { const d = e.target.closest('[data-d]')?.dataset.d; if (!d) return; i = (i + +d + list.length) % list.length; box.innerHTML = view(); $(`[data-d="${d}"]`, box).focus(); });
  });
}
/* Photo ring: spins on its own, with scroll, and by dragging */
function wireRing(root) {
  const stage = $('.spiral', root), ring = $('.spiral-ring', root), items = $$('.sp-item', ring), n = items.length; let ang = 0, vel = 0, down = false, lx = 0, moved = 0, raf = 0, seen = false, R = 0;
  const layout = () => { R = (items[0].offsetWidth * 1.09) / (2 * Math.tan(Math.PI / n)); items.forEach((el, i) => { el.style.transform = `rotateY(${(i * 360) / n}deg) translateZ(${R}px)`; }); draw(); };
  const draw = () => { ring.style.transform = `translateZ(${-R * 0.72}px) rotateX(-6deg) rotateY(${ang + scrollY * 0.05}deg)`; };
  const tick = () => { raf = 0; if (!down && !reduce) ang += 0.12 + vel; vel *= 0.95; draw(); if (seen) raf = requestAnimationFrame(tick); };
  const move = (e) => { if (!down) return; const dx = e.clientX - lx; lx = e.clientX; moved += Math.abs(dx); ang += dx * 0.18; vel = dx * 0.05; }, up = () => { down = false; };
  stage.addEventListener('pointerdown', (e) => { down = true; lx = e.clientX; moved = 0; }); addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up); addEventListener('resize', layout);
  items.forEach((el, i) => el.addEventListener('click', () => { if (moved < 6) lightbox(D.GALLERY, i); }));
  const io = new IntersectionObserver((es) => { const e = es[es.length - 1]; seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(tick); }); io.observe(stage); layout();
  return () => { seen = false; cancelAnimationFrame(raf); io.disconnect(); removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('resize', layout); };
}

/* 20 years of E-Cell */
const years = (tag = 'h2') => `<section class="sec years" id="years"><div class="wrap">${head('20 years of E-Cell', '', tag)}<ol class="tl">${D.MILESTONES.map(([y, t, d]) => `<li class="reveal"><b>${y}</b><h3>${t}</h3><p>${d}</p></li>`).join('')}</ol></div>
  <div class="spiral" role="group" aria-label="Photographs from past summits. Drag to rotate, select to enlarge."><div class="spiral-ring">${D.GALLERY.map((g) => `<button class="sp-item" aria-label="${esc(g.caption)}" style="background-image:url('${g.src}')"></button>`).join('')}</div></div></section>`;
const cube = () => '<div class="cube" aria-hidden="true"></div>';
const CUBE_PHOTOS = [4, 5, 7, 11, 1, 3].map((n) => `/img/gallery/${String(n).padStart(2, '0')}.webp`);

function countdown(el) {
  const start = +new Date(D.EVENT.start), end = +new Date(D.EVENT.end);
  const draw = () => {
    const now = Date.now(); if (now >= start) { el.innerHTML = `<p>${now <= end ? 'GES 2027 is now under way' : 'GES 2027 has concluded'}</p>`; return; }
    let rest = start - now; el.innerHTML = [['Days', 864e5], ['Hours', 36e5], ['Minutes', 6e4], ['Seconds', 1e3]].map(([l, v]) => { const n = Math.floor(rest / v); rest -= n * v; return `<div><b>${String(n).padStart(2, '0')}</b><span>${l}</span></div>`; }).join('');
  };
  draw(); const t = setInterval(draw, 1000); return () => clearInterval(t);
}

/* ---------------- Get in touch ---------------- */
const touch = (tag = 'h2', people = D.CONTACT.people) => `<section class="touch" id="contact"><div class="wrap"><div class="touch-head"><${tag} tabindex="-1">Get In Touch<span>.</span></${tag}><svg viewBox="0 0 60 8" aria-hidden="true"><path d="M2 4q4-5 8 0t8 0 8 0 8 0 8 0 8 0 8 0"/></svg></div>
  <div class="touch-grid"><form id="cf" novalidate><div class="g2">${field('name', 'Name', 'text', true, 'autocomplete="name"')}${field('email', 'Email', 'email', true, 'autocomplete="email"')}</div>${area('msg', 'Write your message', true, 'maxlength="2000"')}<div id="cap-slot"></div>${honeypot}<p class="mut small">We use these details only to reply to you. See the <a href="#/policies/privacy">privacy policy</a>.</p><p class="form-error" role="alert" hidden></p><button class="btn btn-ghost" type="submit">Send message</button></form>
  <address><ul>${people.map((p) => `<li><b>${esc(p.name)}</b>${p.email ? `<a href="mailto:${p.email}">${p.email}</a>` : ''}<a href="tel:${p.phone.replace(/ /g, '')}">${p.phone}</a></li>`).join('')}<li><b>Address</b><span>${D.CONTACT.address.join('<br>')}</span></li></ul></address></div></div></section>`;
function wireTouch(root) {
  const f = $('#cf', root);
  wireForm(f, async () => {
    await send('enquiries', { name: f.name.value.trim(), email: f.email.value.trim(), msg: f.msg.value.trim(), at: new Date().toISOString() }, f.website.value);
    f.outerHTML = done('Message sent', `<p>Thank you. We will reply by email.</p>${testNote()}`); $('.done h2', root).focus();
  });
}

/* ---------------- pages ---------------- */
export const pages = {};

pages.home = {
  title: 'Home',
  html: () => `
<section class="hero" id="top"><div class="wrap">
  <img class="host" src="/img/ecell-logo.webp" width="783" height="169" alt="Rajendra Mishra School of Engineering Entrepreneurship, IIT Kharagpur and Entrepreneurship Cell">
  <h1 data-kinetic tabindex="-1">Global Entrepreneurship Summit <span class="grad">2027</span></h1>
  <p class="type"><span id="type" aria-label="${D.EVENT.theme}"></span><span class="caret" aria-hidden="true"></span></p>
  <p class="when"><b>${D.EVENT.dates}</b><span>IIT Kharagpur</span></p>
  <div class="cta"><a class="btn btn-primary" href="#/register">Register Now</a></div>
  <div class="cd" id="cd" role="timer" aria-label="Time until GES 2027 begins"></div>
</div></section>

<section class="sec" id="about"><div class="wrap about-grid"><div>${head('About GES')}
    <div class="reveal"><p class="lead">The Global Entrepreneurship Summit is the annual flagship summit of the Entrepreneurship Cell, IIT Kharagpur. Since 2007, it has brought together students, founders, investors and industry leaders to learn, pitch and connect.</p><a class="link" href="#/about">Read more about GES${icon('arrow')}</a></div></div>${cube()}</div>
  <div class="wrap">${stats(D.KEY_FACTS)}</div></section>

${years()}

<section class="sec" id="speakers"><div class="wrap">${head('Learn from those who have built it', D.SPEAKERS_2027.length ? '' : 'Meet some of our past speakers.')}</div>${flow()}<p class="center"><a class="link" href="#/speakers">View all speakers${icon('arrow')}</a></p></section>

<section class="sec" id="events"><div class="wrap">${head('What happens at GES')}${events()}</div></section>

${wheel()}

<section class="sec" id="startups"><div class="wrap">${startups()}</div></section>

<section class="sec" id="sponsors"><div class="wrap">${sponsorBand()}${sponsorLogos()}<div class="ribbon" role="group" aria-label="More GES 2026 partners">${ticker()}</div></div><p class="center"><a class="link" href="#/sponsors">See every GES 2026 partner${icon('arrow')}</a></p></section>

<section class="sec" id="faq"><div class="wrap">${faq()}</div></section>

<section class="sec" id="register"><div class="wrap reg"><div>${head('Reserve your place at GES 2027')}<div class="reveal"><ul class="aud">${D.AUDIENCE.map((a) => `<li>${icon('check')}${a}</li>`).join('')}</ul><a class="btn btn-primary" href="#/register">Register Now</a></div></div>${pass()}</div></section>

${touch()}`,
  mount(root) {
    typewriter($('#type', root), D.EVENT.theme);
    const c = [wireFlow(root), wireRing(root), countdown($('#cd', root)), mountCube($('.cube', root), CUBE_PHOTOS), wireEvents(root), wireWheel(root), wireFaq(root)]; wirePanels(root); wireTouch(root);
    return () => c.forEach((f) => f());
  }
};

pages.about = {
  title: 'About',
  html: () => `<div class="page flush"><div class="wrap about-grid"><div>${head('About GES', '', 'h1')}
    <p class="lead">The Global Entrepreneurship Summit is the annual flagship summit of the Entrepreneurship Cell, IIT Kharagpur. Since 2007, it has brought together students, founders, investors and industry leaders to learn, pitch and connect.</p>
    <p>The Entrepreneurship Cell is a student body established in 2006 to inspire startups and cultivate an entrepreneurial culture. From its roots on campus, it now runs initiatives on a national scale.</p></div>${cube()}</div>
    <div class="wrap">${stats(D.KEY_FACTS)}</div>${years()}${touch()}</div>`,
  mount(root) { wireTouch(root); const c = [wireRing(root), mountCube($('.cube', root), CUBE_PHOTOS)]; return () => c.forEach((f) => f()); }
};

pages.speakers = {
  title: 'Speakers',
  html: () => `<div class="wrap page">${head('Learn from those who have built it', '', 'h1')}
  ${D.SPEAKERS_2027.length ? `<h2>GES 2027</h2><div class="people">${D.SPEAKERS_2027.map((s) => `<article class="person tilt">${speakerCard(s)}</article>`).join('')}</div>` : ''}
  <h2>Past speakers</h2><div class="people">${D.PAST_SPEAKERS.map((s) => `<article class="person tilt reveal">${speakerCard(s)}</article>`).join('')}</div></div>`
};

pages.events = {
  title: 'Events',
  html: () => `<div class="wrap page">${head('What happens at GES', D.EVENT.dates + ', IIT Kharagpur', 'h1')}${events()}<div class="gap">${faq()}</div></div>`,
  mount(root) { const c = [wireEvents(root), wireFaq(root)]; return () => c.forEach((f) => f()); }
};

pages.competitions = { title: 'Competitions', html: () => `<div class="wrap page">${head('Compete and win', '', 'h1')}${comps()}</div>` };

pages.startups = { title: 'Startups', html: () => `<div class="wrap page">${startups('h1')}</div>`, mount: (r) => wirePanels(r) };

pages.sponsors = {
  title: 'Sponsors',
  html: () => `<div class="page flush"><div class="wrap">${sponsorBand('h1')}${sponsorLogos()}<div class="gap">${head('GES 2026 partners')}${wall()}</div></div>${touch('h2', D.CONTACT.sponsorship)}</div>`,
  mount: (r) => wireTouch(r)
};

/* ---- applications: competitions, startups and sponsors share one form ---- */
const TYPES = {
  startup: { title: 'Apply as a Startup', org: 'Startup name', orgReq: true, details: 'What does your startup do?', back: ['startups', 'Startups'], pick: () => D.STARTUPS.map(([t]) => t) },
  sponsor: { title: 'Become a Sponsor', org: 'Organisation', orgReq: true, details: 'How would you like to work with GES?', back: ['sponsors', 'Sponsors'] }
};
const target = (k) => { if (Object.hasOwn(TYPES, k || '')) return { ...TYPES[k], kind: k === 'startup' ? 'Startup' : 'Sponsor', goal: k === 'startup' ? 'Startup' : 'Sponsorship' }; const c = D.COMPETITIONS.find((x) => x.id === k); return c && { title: 'Apply to ' + c.name, sub: c.line, org: 'Institution or organisation', orgReq: true, details: 'Team name and members, if any', optional: true, back: ['competitions', 'Competitions'], kind: 'Competition', goal: c.name }; };
pages.apply = {
  title: 'Apply',
  html: ([k]) => { const t = target(k); if (!t) return `<div class="wrap page">${head('Application not found', 'Choose a competition to apply to.', 'h1')}<a class="btn btn-primary" href="#/competitions">View competitions</a></div>`;
    return `<div class="wrap page narrow">${head(esc(t.title), t.sub || '', 'h1')}<form class="form" id="af" novalidate>${field('name', 'Full name', 'text', true, 'autocomplete="name"')}<div class="g2">${field('email', 'Email', 'email', true, 'autocomplete="email"')}${field('phone', 'Phone', 'tel', true, 'placeholder="98765 43210" autocomplete="tel-national" inputmode="tel"')}</div>${field('org', t.org, 'text', t.orgReq, 'autocomplete="organization"')}${t.pick ? `<fieldset><legend>Interested in</legend>${t.pick().map((x) => `<label class="chk"><input type="checkbox" name="pick" value="${esc(x)}"> <span>${x}</span></label>`).join('')}</fieldset>` : ''}${area('details', t.details, !t.optional, 'maxlength="1500"')}<div id="cap-slot"></div>${honeypot}${check('consent', legal())}<p class="form-error" role="alert" hidden></p><button class="btn btn-primary" type="submit">Submit application</button></form></div>`; },
  mount(root, [k]) {
    const t = target(k), f = $('#af', root); if (!f) return;
    wireForm(f, async () => {
      const email = f.email.value.trim(), mine = store.get('ges_applications', []);
      if (mine.some((r) => r.email?.toLowerCase() === email.toLowerCase() && r.target === t.goal)) throw new Error('duplicate');
      const picks = $$('[name=pick]:checked', f).map((x) => x.value), rec = { id: uid('APP27'), type: t.kind, target: t.goal, name: f.name.value.trim(), email, phone: phone10(f.phone.value), org: f.org.value.trim(), details: [picks.join(', '), f.details.value.trim()].filter(Boolean).join(' | ') };
      await send('applications', rec, f.website.value);
      f.outerHTML = done('Application received', `<p>Your application ID is</p><p class="rid">${rec.id}</p><p>Please save this ID. The team will contact you by email.</p>${testNote()}<p class="gap"><a class="link" href="#/${t.back[0]}">Back to ${t.back[1]}${icon('arrow')}</a></p>`);
      scrollTo({ top: 0, behavior: 'instant' }); $('.done h2', root).focus({ preventScroll: true });
    }, 'You have already applied with this email.');
  }
};

pages.policies = {
  title: 'Policies',
  html: ([k]) => { const id = Object.hasOwn(D.POLICIES, k || '') ? k : 'terms', p = D.POLICIES[id], text = p[1].filter(isSet); return `<div class="wrap page narrow">${head(p[0], '', 'h1')}<nav class="tabs" aria-label="Policies">${Object.entries(D.POLICIES).map(([x, v]) => `<a class="tab" ${x === id ? 'aria-current="page"' : ''} href="#/policies/${x}">${v[0]}</a>`).join('')}</nav>${text.map((t) => `<p>${t}</p>`).join('')}${text.length < p[1].length ? '<p class="mut">The complete policy will be published here before the summit.</p>' : ''}</div>`; }
};

pages.contact = { title: 'Contact', html: () => `<div class="page touch-page">${touch('h1')}</div>`, mount: (r) => wireTouch(r) };

/* ---- registration ---- */
pages.register = {
  title: 'Register',
  html: () => `<div class="wrap page">${head('Register for GES 2027', 'Fields marked with an asterisk are required.', 'h1')}<div class="form-layout"><form class="form" id="gf" novalidate>
      <h2>Your details</h2>
      ${field('name', 'Full name', 'text', true, 'autocomplete="name"')}
      <div class="g2">${field('email', 'Email', 'email', true, 'autocomplete="email"')}${field('phone', 'Phone', 'tel', true, 'placeholder="98765 43210" autocomplete="tel-national" inputmode="tel"')}</div>
      <div class="g2">${field('org', 'Organisation or institution', 'text', true, 'autocomplete="organization"')}${field('city', 'City', 'text', false, 'autocomplete="address-level2"')}</div>
      <h2>Your participation</h2>
      ${select('ptype', 'I am a', ['Student', 'Professor', 'Startup founder'], true)}
      <fieldset><legend>Session interest</legend>${D.EVENTS.map(([n]) => `<label class="chk"><input type="checkbox" name="interest" value="${n}"> <span>${n}</span></label>`).join('')}</fieldset>
      ${select('heard', 'How did you hear about GES?', ['Instagram', 'LinkedIn', 'Friends or peers', 'College or campus', 'Email', 'Other'])}
      <div id="cap-slot"></div>${honeypot}${check('consent', legal())}<p class="form-error" role="alert" hidden></p><button class="btn btn-primary" type="submit">Submit registration</button></form>
      <aside>${pass()}<dl class="facts"><div><dt>Dates</dt><dd>${D.EVENT.dates}</dd></div><div><dt>Venue</dt><dd>${D.EVENT.venue}</dd></div><div><dt>Fee</dt><dd>To be confirmed by the organisers</dd></div></dl></aside></div></div>`,
  mount(root) {
    const f = $('#gf', root);
    wireForm(f, async () => {
      if (emailTaken('reg_ges', f.email.value)) throw new Error('duplicate');
      const rec = { id: uid('GES27'), name: f.name.value.trim(), email: f.email.value.trim(), phone: phone10(f.phone.value), org: f.org.value.trim(), city: f.city.value.trim(), participation: f.ptype.value, interests: $$('[name=interest]:checked', f).map((x) => x.value), heard: f.heard.value, kind: 'GES', at: new Date().toISOString() };
      await send('reg_ges', rec, f.website.value);
      f.outerHTML = done('Registration received', `<p>Your registration ID is</p><p class="rid">${rec.id}</p><p>Please save this ID and bring it with you to the summit.${connected() ? ' A confirmation email is on its way.' : ''}</p>${testNote()}`);
      scrollTo({ top: 0, behavior: 'instant' }); $('.done h2', root).focus({ preventScroll: true });
    });
  }
};

pages.missing = {
  title: 'Page not found',
  html: () => `<div class="wrap page">${head('Page not found', 'The address may be incorrect, or the page may have moved.', 'h1')}<p><a class="btn btn-primary" href="#/">Go to the home page</a></p></div>`
};
