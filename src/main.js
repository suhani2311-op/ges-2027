import './style.css';
import { initScene } from './scene.js';
import { $, $$, esc, observe, kinetic, tilt, wipe, runLoader, reduce } from './fx.js';
import * as D from './data.js';
import { pages, openModal, toast } from './pages.js';

let cleanup = null, scene = null, last = { x: innerWidth / 2, y: innerHeight / 2 }, busy = false, again = false;

/* A slim notice appears only when a registration deadline has been set in data.js */
function deadlineBar() {
  const d = D.EVENT.registrationDeadline, bar = $('#dbar'), show = !!d && +new Date(d) > Date.now();
  bar.hidden = !show; document.body.classList.toggle('has-bar', show);
  if (show) bar.innerHTML = `<a href="#/register">Registration closes on ${new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}</a>`;
}

function route() {
  const parts = location.hash.slice(2).split('/').filter(Boolean);
  if (!parts.length) return { key: 'home', args: [] };
  parts[0] = { programme: 'events', gallery: 'about' }[parts[0]] || parts[0];   // addresses used by earlier versions
  return Object.hasOwn(pages, parts[0]) ? { key: parts[0], args: parts.slice(1) } : { key: 'missing', args: [] };
}

function render(focus = true) {
  const { key, args } = route(), page = pages[key];
  cleanup?.(); if ($('#modal').open) $('#modal').close();
  const app = $('#app'); app.innerHTML = `<div class="view" data-page="${key}">${page.html(args)}</div>`;
  const root = $('.view', app);
  document.title = (key === 'home' ? '' : page.title + ' | ') + 'GES 2027 | E-Cell IIT Kharagpur';
  const inMore = ['about', 'speakers', 'startups', 'sponsors', 'contact', 'policies', 'apply'].includes(key);
  $$('[data-r]').forEach((a) => (a.dataset.r === key || (inMore && a.dataset.r === 'more') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  scrollTo({ top: 0, behavior: 'instant' });
  $$('[data-kinetic]', root).forEach(kinetic);
  cleanup = page.mount?.(root, args) || null;
  scene?.wake(); tilt(root); observe(root); onScroll();
  if (focus) $('h1', root)?.focus({ preventScroll: true });
}

/* Global interactions */
async function navigate() {
  if (busy) { again = true; return; }
  busy = true; scene?.warp(16);
  await wipe(pages[route().key].title, last.x, last.y, render);
  busy = false; if (again) { again = false; render(); }
}
addEventListener('pointerdown', (e) => { last = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
addEventListener('hashchange', navigate);
document.addEventListener('click', (e) => {
  if (e.target.closest('.skip')) { e.preventDefault(); $('#app h1')?.focus(); }
});
const modal = $('#modal');
$('#modal-close').addEventListener('click', () => modal.close());
modal.addEventListener('click', (e) => { if (e.target === modal || e.target.closest('a[href^="#/"]')) modal.close(); });
$('#more').addEventListener('click', () => openModal('More', `<nav class="more" aria-label="More pages">${[['about', 'About'], ['speakers', 'Speakers'], ['startups', 'Startups'], ['sponsors', 'Sponsors'], ['contact', 'Contact'], ['policies/privacy', 'Privacy policy'], ['policies/terms', 'Terms and conditions'], ['policies/conduct', 'Code of conduct']].map(([h, t]) => `<a href="#/${h}">${t}</a>`).join('')}</nav>`));

const onScroll = () => $('#nav').classList.toggle('solid', scrollY > 8);
addEventListener('scroll', onScroll, { passive: true });

/* The tab bar gives way to the on-screen keyboard while typing */
const typing = (e) => e.target.matches?.('input:not([type=checkbox]),textarea');
document.addEventListener('focusin', (e) => document.body.classList.toggle('typing', !!typing(e)));
document.addEventListener('focusout', () => document.body.classList.remove('typing'));

const net = () => { $('#offline').hidden = navigator.onLine; };
addEventListener('offline', net); addEventListener('online', () => { net(); toast('You are back online.'); });

/* Boot */
$('#socials').innerHTML = D.SOCIALS.map(([n, u]) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`).join('');
try { scene = initScene($('#scene')); } catch { $('#scene').remove(); }
if (!reduce) scene?.warp(10);
net(); deadlineBar(); render(false); runLoader($('#loader'));
