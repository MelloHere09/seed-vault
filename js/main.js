import { PROJECTS, TOOLS } from './projects.js';
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------- build the project accessions ----------
// The same card is used twice: as a page section (phones, and the page without 3D),
// and on the front of its glowing case in the vault.
function card(p) {
  const stats = p.stats
    ? `<dl class="stats">${p.stats.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`
    : '';
  const links = [
    p.repo && `<a class="btn primary" href="${esc(p.repo)}" target="_blank" rel="noopener">Read the tests</a>`,
    p.demo && `<a class="btn" href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo</a>`,
  ].filter(Boolean).join('');
  return `
      <header class="card-head mono"><span class="acc">${esc(p.id)}</span><span class="status">${esc(p.status)}</span></header>
      <h2>${esc(p.name)}</h2>
      <p>${esc(p.what)}</p>
      <h3 class="mono sub">How it's verified</h3>
      <p>${esc(p.test)}</p>
      ${stats}
      <ul class="tags mono">${p.stack.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
      ${links ? `<div class="actions">${links}</div>` : ''}`;
}
const projectSection = p => `
  <section class="scene project" id="${p.id.toLowerCase()}" data-name="${esc(p.id)}">
    <article class="panel card">${card(p)}</article>
  </section>`;
document.getElementById('projects').outerHTML = PROJECTS.map(projectSection).join('');
document.getElementById('tools').innerHTML = TOOLS.map(t => `<li>${esc(t)}</li>`).join('');

const sections = [...document.querySelectorAll('.scene')];
const rail = document.getElementById('rail');
rail.innerHTML = sections.map((s, i) => `<li><button data-i="${i}" title="${esc(s.dataset.name)}"><span>${esc(s.dataset.name)}</span></button></li>`).join('');
rail.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (btn) sections[+btn.dataset.i].scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
});
const railButtons = [...rail.querySelectorAll('button')];

// ---------- scroll → progress through the sections ----------
let tops = [];
function measure() { tops = sections.map(s => s.offsetTop); }
function progress() {
  const y = scrollY;
  const maxScroll = document.documentElement.scrollHeight - innerHeight;
  if (y >= maxScroll - 2) return sections.length - 1;
  for (let i = 0; i < tops.length - 1; i++) {
    const end = Math.min(tops[i + 1], maxScroll);
    if (y < end) return i + Math.max(0, (y - tops[i]) / Math.max(1, end - tops[i]));
  }
  return sections.length - 1;
}

// ---------- reveal panels and mark the rail ----------
const seen = new IntersectionObserver(entries => {
  for (const en of entries) if (en.isIntersecting) en.target.classList.add('in');
}, { threshold: 0.25 });
document.querySelectorAll('.panel').forEach(p => seen.observe(p));

const hudDepth = document.getElementById('hud-depth');
const hudTemp = document.getElementById('hud-temp');
const hudSection = document.getElementById('hud-section');
let lastActive = -1;
function markActive(p) {
  const i = Math.min(sections.length - 1, Math.round(p));
  if (i === lastActive) return;
  lastActive = i;
  railButtons.forEach((b, j) => b.classList.toggle('on', j === i));
  hudSection.textContent = sections[i].dataset.name;
}

// ---------- a project, shown on the front of its case ----------
// Desktop only: the card is laid out at a fixed size, then scaled and moved onto the
// case's front face every frame, so it looks printed on the glass and travels with it.
const CASE_W = 860, CASE_H = 586;
const caseEl = document.createElement('div');
caseEl.className = 'case';
caseEl.innerHTML = '<article class="case-in"></article>';
document.body.append(caseEl);
const caseIn = caseEl.firstChild;
let caseShown = -1;
function showCase(vault, p, first) {
  const i = Math.round(p) - first;
  const near = 1 - smooth(0.1, 0.38, Math.abs(p - (i + first)));
  if (!document.body.classList.contains('cased') || i < 0 || i >= PROJECTS.length || near <= 0.01) {
    caseEl.style.opacity = 0;
    caseEl.classList.remove('on');
    return;
  }
  if (i !== caseShown) { caseIn.innerHTML = card(PROJECTS[i]); caseShown = i; }
  const r = vault.caseRect(i);
  const s = Math.min(r.w / CASE_W, r.h / CASE_H);
  const x = r.x + (r.w - CASE_W * s) / 2, y = r.y + (r.h - CASE_H * s) / 2;
  caseEl.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${s.toFixed(4)})`;
  caseEl.style.opacity = near.toFixed(3);
  caseEl.classList.toggle('on', near > 0.6);
}

// ---------- labels over the cases, and clicking a case to open it ----------
const labels = document.createElement('div');
labels.className = 'case-labels';
labels.innerHTML = PROJECTS.map((p, i) =>
  `<button class="case-label mono" data-i="${i}" aria-label="Open ${esc(p.id)}: ${esc(p.name)}"><span>${esc(p.id)}</span><b>${esc(p.name)}</b></button>`).join('');
document.body.append(labels);
const labelEls = [...labels.children];
// the Silver Play Button on the back wall gets a label too; it opens the channel
const ytLabel = document.createElement('a');
ytLabel.className = 'case-label yt-label mono';
ytLabel.target = '_blank'; ytLabel.rel = 'noopener';
labels.append(ytLabel);
let youtube = null;
const openCase = i => sections[FIRST_PROJECT + i].scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
labels.addEventListener('click', e => { const b = e.target.closest('button'); if (b) openCase(+b.dataset.i); });
const FIRST_PROJECT = sections.findIndex(s => s.classList.contains('project'));

function placeLabels(vault, p, first) {
  // shown once the hall is in view, hidden while one case is open up close
  const nearAny = Math.max(...PROJECTS.map((_, i) => 1 - smooth(0.1, 0.4, Math.abs(p - (i + first)))));
  const op = smooth(first - 0.75, first - 0.35, p) * (1 - nearAny);
  labels.style.opacity = op.toFixed(3);
  labels.classList.toggle('on', op > 0.5);
  if (op <= 0.01) return;
  // at the About stop the camera faces the plaque and the cases sit below the frame
  const atAbout = 1 - smooth(0.2, 0.55, Math.abs(p - (first + PROJECTS.length)));
  labelEls.forEach((el, i) => {
    el.style.opacity = (1 - atAbout).toFixed(3);
    el.style.pointerEvents = atAbout > 0.5 ? 'none' : '';
    const at = vault.caseLabelAt(i);
    el.style.visibility = at ? '' : 'hidden';
    if (at) el.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) translate(-50%, -100%)`;
  });
  const at = vault.plaqueLabelAt();
  ytLabel.style.visibility = at ? '' : 'hidden';
  if (at) ytLabel.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px) translate(-50%, -100%)`;
}

// the page's sections sit on top of the 3D view, so clicks are tested here, outside the panels
const passThrough = t => !t.closest('a, button, input, .panel, .case, .top, .rail, .case-labels');
function wirePicking(vault) {
  addEventListener('click', e => {
    if (!passThrough(e.target)) return;
    const i = vault.pickCase(e.clientX, e.clientY);
    if (i >= 0) openCase(i);
    else if (vault.pickPlaque(e.clientX, e.clientY)) open(youtube.url, '_blank', 'noopener');
  });
  let queued = null;
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (!queued) requestAnimationFrame(() => {
      const ev = queued; queued = null;
      const free = passThrough(ev.target);
      const i = free ? vault.pickCase(ev.clientX, ev.clientY) : -1;
      const onPlaque = free && i < 0 && vault.pickPlaque(ev.clientX, ev.clientY);
      vault.setHover(i);
      vault.setPlaqueHover(onPlaque || ev.target === ytLabel || ytLabel.contains(ev.target));
      document.body.classList.toggle('pick', i >= 0 || onPlaque);
    });
    queued = e;
  }, { passive: true });
}

// ---------- start ----------
const loader = document.getElementById('loader');
const done = () => { loader.classList.add('gone'); setTimeout(() => loader.remove(), 900); };
measure();
addEventListener('resize', measure);
addEventListener('load', measure);

const params = new URLSearchParams(location.search);
const jump = params.has('at') ? Math.min(sections.length - 1, +params.get('at')) : null;
if (jump !== null) { history.scrollRestoration = 'manual'; scrollTo(0, tops[jump]); }

try {
  if (params.has('flat')) throw new Error('flat mode asked for');
  const { startVault, STOP_COUNT, FIRST_CASE_STOP, YOUTUBE } = await import('./vault.js');
  youtube = YOUTUBE;
  ytLabel.href = YOUTUBE.url;
  ytLabel.setAttribute('aria-label', `Open my YouTube channel, ${YOUTUBE.name}`);
  ytLabel.innerHTML = `<span>▶ ${esc(YOUTUBE.name)}</span><b>${esc(YOUTUBE.subs)} subscribers · Silver Creator Award</b>`;
  if (STOP_COUNT !== sections.length) console.warn(`vault has ${STOP_COUNT} camera stops for ${sections.length} sections`);
  const vault = startVault(document.getElementById('vault'), { reducedMotion });
  vault.setProgress(jump ?? progress(), true);
  addEventListener('scroll', () => vault.setProgress(progress()), { passive: true });
  vault.onFrame(({ depth, temp, progress: p }) => {
    hudDepth.textContent = Math.round(depth);
    hudTemp.textContent = (temp < 0 ? '−' : '') + Math.abs(Math.round(temp));
    markActive(p);
    showCase(vault, p, FIRST_CASE_STOP);
    placeLabels(vault, p, FIRST_CASE_STOP);
  });
  wirePicking(vault);
  const fitCases = () => document.body.classList.toggle('cased', innerWidth >= 820);
  addEventListener('resize', fitCases);
  fitCases();
  requestAnimationFrame(() => requestAnimationFrame(done));
} catch (err) {
  console.warn('Showing the page without the 3D scene:', err);
  document.body.classList.add('flat');
  addEventListener('scroll', () => markActive(progress()), { passive: true });
  markActive(progress());
  done();
}
