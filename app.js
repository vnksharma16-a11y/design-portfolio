'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* =========================================================================
   1. Motion bootstrap: split headings, tag reveal targets, preloader
   ========================================================================= */
if (!reduceMotion) root.classList.add('js-motion');

function splitWords(el) {
  let i = 0;
  const walk = (node) => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(document.createTextNode(part)); return; }
          const w = document.createElement('span'); w.className = 'w';
          const wi = document.createElement('span'); wi.className = 'wi'; wi.style.setProperty('--wi', i++);
          wi.textContent = part; w.append(wi); frag.append(w);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && !child.classList.contains('no-split') && child.tagName !== 'BR' && child.tagName !== 'svg') {
        if (child.tagName === 'EM') child.classList.add('em-split');
        walk(child);
      }
    });
  };
  // Keep the accessible name intact for screen readers
  el.setAttribute('aria-label', el.textContent.replace(/\s+/g, ' ').trim());
  walk(el);
  $$('.w', el).forEach(w => w.setAttribute('aria-hidden', 'true'));
}

if (!reduceMotion) {
  $$('[data-split]').forEach(el => {
    splitWords(el);
    if (el.dataset.split === 'hero') el.style.setProperty('--base', '450ms');
  });
  // Stagger the reveal of grouped items
  $$('.work-card, .film-card').forEach(card => card.classList.add('reveal-card'));
  $$('.project-grid .work-card').forEach((c, i) => c.style.setProperty('--rd', (i % 2) * 140 + 'ms'));
  $$('.film-card').forEach((c, i) => c.style.setProperty('--rd', i * 140 + 'ms'));
  $$('.service-grid article, .process-list > div').forEach(el => el.style.setProperty('--i', [...el.parentNode.children].indexOf(el)));
  $$('.section-heading').forEach(h => { const p = $(':scope > p', h); if (p) p.style.setProperty('--rd', '250ms'); });
}
$$('.process-list > div').forEach((el, i) => el.style.setProperty('--i', i));

// Preloader: quick on repeat visits within a session
const preloader = $('#preloader');
function finishLoading() { root.classList.add('is-loaded'); setTimeout(() => preloader?.remove(), 1400); }
(function runPreloader() {
  if (!preloader) return finishLoading();
  let seen = null; try { seen = sessionStorage.getItem('vs-seen'); } catch (e) {}
  if (reduceMotion || seen) { finishLoading(); return; }
  try { sessionStorage.setItem('vs-seen', '1'); } catch (e) {}
  const num = $('#preloader-num'), bar = $('#preloader-bar');
  const duration = 1500, start = performance.now();
  let pageReady = document.readyState === 'complete';
  window.addEventListener('load', () => { pageReady = true; }, { once: true });
  const tick = (now) => {
    let t = clamp((now - start) / duration, 0, 1);
    if (!pageReady && t > .9) t = .9 + (t - .9) * .2; // hold near the end until assets are in
    const eased = 1 - Math.pow(1 - t, 3);
    num.textContent = Math.round(eased * 100);
    bar.style.transform = `scaleX(${eased})`;
    if (t < 1 && (now - start) < 4000) requestAnimationFrame(tick);
    else { num.textContent = '100'; bar.style.transform = 'scaleX(1)'; setTimeout(finishLoading, 180); }
  };
  requestAnimationFrame(tick);
})();

/* =========================================================================
   2. Scroll-triggered reveals
   ========================================================================= */
const revealTargets = $$('[data-split], [data-reveal], .reveal-card, .service-grid, .process-list');
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    // Hero heading waits for the preloader to lift
    if (el.closest('.hero') && !root.classList.contains('is-loaded')) {
      const wait = setInterval(() => { if (root.classList.contains('is-loaded')) { el.classList.add('in'); clearInterval(wait); } }, 60);
    } else el.classList.add('in');
    io.unobserve(el);
  }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  revealTargets.forEach(el => io.observe(el));
} else revealTargets.forEach(el => el.classList.add('in'));

// Count-up numbers
function countUp(el) {
  const target = +el.dataset.count, start = performance.now(), dur = 1400;
  const step = now => { const t = clamp((now - start) / dur, 0, 1); el.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 4)))).padStart(2, '0'); if (t < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
if (!reduceMotion) {
  $$('[data-count]').forEach(el => { el.textContent = '00'; const go = () => setTimeout(() => countUp(el), 1300); root.classList.contains('is-loaded') ? go() : new MutationObserver((m, o) => { if (root.classList.contains('is-loaded')) { o.disconnect(); go(); } }).observe(root, { attributes: true, attributeFilter: ['class'] }); });
}

/* =========================================================================
   3. One animation loop: header, progress, ticker, parallax, cursor, tilt
   ========================================================================= */
const topbar = $('#topbar');
const progress = $('#scroll-progress');
const tickerTrack = $('#ticker-track');
const parallaxEls = $$('[data-parallax]');
const aurora = $('.hero-aurora');
let lastY = window.scrollY, velocity = 0, tickerX = 0, tickerDir = 1;

function onScroll() {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  topbar.classList.toggle('is-scrolled', y > 30);
  const panelOpen = !$('#mini-panel').hidden;
  if (y > lastY + 4 && y > 300 && !panelOpen) topbar.classList.add('is-hidden');
  else if (y < lastY - 4) topbar.classList.remove('is-hidden');
  velocity = y - lastY;
  if (Math.abs(velocity) > 1) tickerDir = velocity > 0 ? 1 : -1;
  lastY = y;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Active nav link
const navLinks = $$('nav a[href^="#"]:not(.nav-cta)');
if ('IntersectionObserver' in window) {
  const navIO = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -50% 0px' });
  ['work', 'films', 'mini-v', 'about', 'services', 'contact', 'top'].forEach(id => { const s = document.getElementById(id); if (s) navIO.observe(s); });
}

// Cursor state
const cursor = $('.cursor'), dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-label');
const mouse = { x: innerWidth / 2, y: innerHeight / 2 }, ringPos = { x: mouse.x, y: mouse.y };
let smoothVel = 0;

if (finePointer && !reduceMotion) {
  root.classList.add('has-cursor', 'has-tilt');
  cursor.classList.add('is-hidden');
  window.addEventListener('pointermove', e => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    dot.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0)`;
    cursor.classList.remove('is-hidden');
  }, { passive: true });
  document.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  window.addEventListener('pointerdown', () => cursor.classList.add('is-down'));
  window.addEventListener('pointerup', () => cursor.classList.remove('is-down'));
  document.addEventListener('pointerover', e => {
    const labelled = e.target.closest('[data-cursor]');
    const interactive = e.target.closest('a, button, select, input, textarea, video, label');
    if (labelled) { label.textContent = labelled.dataset.cursor; cursor.classList.add('is-label'); cursor.classList.remove('is-hover'); }
    else { cursor.classList.remove('is-label'); cursor.classList.toggle('is-hover', !!interactive); }
    cursor.classList.toggle('is-hidden', !!e.target.closest('video, input, textarea, select'));
  });
}

// Tilt + spotlight surfaces
const tilts = $$('.tilt').map(el => ({ el, max: +(el.dataset.tilt || 5), rx: 0, ry: 0, tx: 0, ty: 0, base: el.classList.contains('hero-art') ? 2 : 0, rot: el.classList.contains('hero-art') ? 2 : 0, hover: false }));
if (finePointer && !reduceMotion) {
  tilts.forEach(t => {
    t.el.addEventListener('pointerenter', () => { t.hover = true; });
    t.el.addEventListener('pointerleave', () => { t.hover = false; t.tx = 0; t.ty = 0; });
    t.el.addEventListener('pointermove', e => {
      const r = t.el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.ty = (px - .5) * 2 * t.max; t.tx = -(py - .5) * 2 * t.max;
      t.el.style.setProperty('--mx', px * 100 + '%'); t.el.style.setProperty('--my', py * 100 + '%');
    }, { passive: true });
  });
}

// Magnetic buttons
if (finePointer && !reduceMotion) {
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
      el.style.transform = `translate(${x * .28}px, ${y * .38}px)`;
      el.style.setProperty('--bx', (e.clientX - r.left) + 'px'); el.style.setProperty('--by', (e.clientY - r.top) + 'px');
    });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
  });
} else {
  $$('.btn').forEach(el => el.addEventListener('pointerdown', e => { const r = el.getBoundingClientRect(); el.style.setProperty('--bx', (e.clientX - r.left) + 'px'); el.style.setProperty('--by', (e.clientY - r.top) + 'px'); }));
}

// Text scramble on nav
const glyphs = '!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function scramble(el) {
  const final = el.dataset.text || (el.dataset.text = el.textContent);
  let frame = 0; cancelAnimationFrame(el._raf);
  const run = () => {
    el.textContent = final.split('').map((ch, i) => i < frame / 2 ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]).join('');
    if (frame++ < final.length * 2) el._raf = requestAnimationFrame(run); else el.textContent = final;
  };
  run();
}
if (!reduceMotion) $$('[data-scramble]').forEach(el => el.addEventListener('pointerenter', () => scramble(el)));

// Main loop
let tickerWidth = 0;
function measureTicker() { tickerWidth = tickerTrack ? tickerTrack.scrollWidth / 2 : 0; }
measureTicker(); window.addEventListener('resize', measureTicker);
document.fonts?.ready.then(measureTicker);

function loop() {
  // cursor ring
  if (finePointer) {
    ringPos.x = lerp(ringPos.x, mouse.x, .16); ringPos.y = lerp(ringPos.y, mouse.y, .16);
    ring.style.transform = `translate3d(${ringPos.x}px,${ringPos.y}px,0)`;
  }
  // ticker reacts to scroll speed and direction
  smoothVel = lerp(smoothVel, Math.abs(velocity), .08); velocity *= .9;
  if (tickerTrack && tickerWidth) {
    tickerX -= (0.6 + Math.min(smoothVel, 60) * .12) * tickerDir;
    if (tickerX <= -tickerWidth) tickerX += tickerWidth;
    if (tickerX > 0) tickerX -= tickerWidth;
    tickerTrack.style.transform = `translate3d(${tickerX}px,0,0) skewX(${clamp(-smoothVel * .15 * tickerDir, -8, 8)}deg)`;
  }
  // parallax
  parallaxEls.forEach(el => {
    const r = el.parentElement.getBoundingClientRect();
    if (r.bottom < -200 || r.top > innerHeight + 200) return;
    const offset = (r.top + r.height / 2 - innerHeight / 2) * +el.dataset.parallax;
    el.style.translate = `0 ${offset.toFixed(1)}px`;
  });
  // aurora follows the pointer slightly
  if (aurora && finePointer && window.scrollY < innerHeight) {
    aurora.style.setProperty('--ax', ((mouse.x / innerWidth - .5) * 40).toFixed(1) + 'px');
    aurora.style.setProperty('--ay', ((mouse.y / innerHeight - .5) * 40).toFixed(1) + 'px');
  }
  // tilt
  tilts.forEach(t => {
    if (!finePointer) return;
    const targetRot = t.hover ? 0 : t.base;
    t.rx = lerp(t.rx, t.tx, .1); t.ry = lerp(t.ry, t.ty, .1); t.rot = lerp(t.rot, targetRot, .08);
    if (Math.abs(t.rx) < .01 && Math.abs(t.ry) < .01 && !t.hover && Math.abs(t.rot - t.base) < .01) { if (t.el.style.transform && !t.base) t.el.style.transform = ''; return; }
    t.el.style.transform = `perspective(1100px) rotateX(${t.rx.toFixed(2)}deg) rotateY(${t.ry.toFixed(2)}deg) rotate(${t.rot.toFixed(2)}deg) ${t.hover ? 'scale(1.015)' : ''}`;
  });
  requestAnimationFrame(loop);
}
if (!reduceMotion) requestAnimationFrame(loop);

// Local time in Jaipur
function updateClock() {
  const el = $('#local-time'); if (!el) return;
  try { el.textContent = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()); } catch (e) { el.parentElement.textContent = 'Jaipur, India / Working everywhere'; }
}
updateClock(); setInterval(updateClock, 30000);

/* =========================================================================
   4. Portfolio filters (with sliding pill + re-entry animation)
   ========================================================================= */
const projectCards = $$('.work-card');
const filterWrap = $('.filters'), pill = $('.filter-pill');
function movePill(button) {
  if (!pill) return;
  filterWrap.classList.add('has-pill');
  pill.style.width = button.offsetWidth + 'px';
  pill.style.transform = `translateX(${button.offsetLeft - 5}px)`;
}
$$('[data-filter]').forEach(button => button.addEventListener('click', () => {
  const value = button.dataset.filter;
  $$('[data-filter]').forEach(b => { b.classList.toggle('active', b === button); b.setAttribute('aria-pressed', String(b === button)); });
  movePill(button);
  let count = 0;
  projectCards.forEach(card => {
    card.hidden = value !== 'all' && !card.dataset.categories.split(' ').includes(value);
    card.classList.remove('pop');
    if (!card.hidden) { card.classList.add('in'); void card.offsetWidth; if (!reduceMotion) { card.style.setProperty('--i', count); card.classList.add('pop'); } count++; }
    if (card.hidden) card.querySelector('video')?.pause();
  });
  $('#filter-status').textContent = 'Showing ' + count + ' projects.';
}));
const activeFilter = $('[data-filter].active');
if (activeFilter) { const place = () => movePill(activeFilter.classList.contains('active') ? activeFilter : $('[data-filter].active')); place(); document.fonts?.ready.then(place); window.addEventListener('resize', () => movePill($('[data-filter].active'))); }
function revealProjects() { const all = $('[data-filter="all"]'); if (!all.classList.contains('active')) all.click(); }
$$('a[href="#mini-v"],a[href="#work"]').forEach(a => a.addEventListener('click', revealProjects));

/* =========================================================================
   5. Mini-V guide
   ========================================================================= */
const panel = $('#mini-panel');
const launcher = $('#mini-launcher');
let miniOpener = launcher;
function openMini(opener = launcher) {
  miniOpener = opener;
  panel.hidden = false;
  launcher.setAttribute('aria-expanded', 'true');
  $('#close-mini').focus();
}
function closeMini() {
  panel.hidden = true;
  launcher.setAttribute('aria-expanded', 'false');
  miniOpener.focus();
}
launcher.addEventListener('click', () => panel.hidden ? openMini() : closeMini());
$$('[data-open-mini]').forEach(b => b.addEventListener('click', () => openMini(b)));
$('#close-mini').addEventListener('click', closeMini);
const miniAnswers = {
  services: ['Vinayak works on logos and brand identities, websites, social visuals and AI-assisted creative work. Tell him what you’re building and he’ll help define the right scope.', '#services', 'Explore the services ↗'],
  projects: ['Explore FENCO’s full logo design and showcase, SIEGER’s logo redraw, Charm U.S and Ayurvaidya. The Films section includes the Begun Online and KleanDiet ads, plus a self-initiated Westside sale concept—not a brand deal.', '#work', 'Explore the selected projects ↗'],
  about: ['Vinayak is a graphic designer and engineer based in Jaipur. He brings a visual eye and a builder’s mindset to brands and interactive experiences.', '#about', 'Meet Vinayak ↗'],
  contact: ['Have a project in mind? Call +91 7014021531 or +91 9887371531, email vnksharma13@gmail.com or vnksharma555@gmail.com, or use the short brief below. Include your brand, deliverables, timeline and budget so the conversation can start in the right place.', '#contact', 'Start a project ↗']
};
$$('[data-mini-question]').forEach(b => b.addEventListener('click', () => {
  const [answer, href, text] = miniAnswers[b.dataset.miniQuestion];
  const out = $('#mini-answer');
  out.classList.remove('typing'); void out.offsetWidth; out.classList.add('typing');
  out.textContent = answer;
  $('#mini-action').href = href;
  $('#mini-action').textContent = text;
  $$('[data-mini-question]').forEach(other => other.setAttribute('aria-pressed', String(other === b)));
}));
$('#mini-action').addEventListener('click', () => { revealProjects(); closeMini(); });
launcher.addEventListener('pointerenter', () => launcher.querySelector('img').src = 'assets/mini-v-thumbs.png');
launcher.addEventListener('pointerleave', () => launcher.querySelector('img').src = 'assets/mini-v-idle.png');

/* =========================================================================
   6. Case-study dialogs
   ========================================================================= */
const cases = {
  gyandeep: { title:'Gyandeep Fashion', role:'Company profile / Website design / Motion', sections:[['The project','An animated company profile for Gyandeep Fashion, an embroidery house working in Chikankari hand embroidery and computerized embroidery for fashion labels and garment makers.'],['The website experience','The site uses a sewn-name opening and a scrolling thread motif to guide visitors through the company story, craft, production capabilities, selected work and contact information.'],['My contribution','Website design and interactive presentation for the company profile.']], link:['https://vnksharma16-a11y.github.io/gyandeep-fashion-website/','Visit the Gyandeep Fashion website ↗'] },
  fenco: { title:'FENCO', role:'Logo & website design / Brochure / Leaflet / Quotation folder / AI-assisted video', image:'assets/fenco-logo.png', imageClass:'fenco-case-logo', alt:'FENCO gold architectural monogram and wordmark', sections:[['My contribution','Brand identity and website design for FENCO, with a coordinated brochure, leaflet, quotation folder and a set of AI-assisted brand videos.'],['The visual direction','A dimensional gold F sits inside an open-frame form, connecting the mark to windows, doors and architectural openings. The same identity carries across digital and print materials.'],['Print collateral','Open the brochure, leaflet and quotation folder below to explore the layouts.'],['Brand films','The supplied logo animations, door film and FENCO brand video are collected here.'],['Showing the identity in context','The architectural showcase images are AI-generated illustrative concepts. They are not photographs of completed installations or verified technical product renders.']], gallery:[{src:'assets/fenco-entrance-concept.jpg',alt:'FENCO emblem on a charcoal arched entrance concept',caption:'Charcoal arched entrance — AI-generated brand showcase concept.'},{src:'assets/fenco-french-door-concept.jpg',alt:'FENCO branding on a white arched French door concept',caption:'White arched French door — AI-generated brand showcase concept.'}], documents:[['Brochure','assets/fenco/brochure.pdf'],['Leaflet','assets/fenco/leaflet.pdf'],['Quotation folder','assets/fenco/quotation-folder.pdf']], videos:[['FENCO logo reveal','assets/fenco/logo-reveal-1.mp4'],['FENCO logo animation','assets/fenco/logo-reveal-2.mp4'],['French doors opening to a garden','assets/fenco/french-doors-film.mp4'],['FENCO brand video','assets/fenco/brand-film.mp4']],link:['https://fenco.in/','Visit the FENCO website ↗'], siteLabel:'Visit fenco.in — website designed by Vinayak ↗' },
  sieger: { title:'SIEGER', role:'Logo redraw / Artwork preparation — existing identity', image:'assets/sieger-logo.jpg', alt:'SIEGER redrawn logo on a white background', sections:[['My contribution','Logo redrawing and artwork preparation based on an existing supplied identity. The original logo concept and brand identity are not my design.'],['The delivery','Prepared primary-logo and mark-only treatments, transparent digital PNGs, light and dark background versions, and raster print exports.'],['Preserving the identity','The teal emblem, wordmark and Solutioning Redefined tagline retain the established visual identity while the export set makes the artwork easier to use consistently.']],gallery:[{src:'assets/sieger-logo-dark.jpg',alt:'SIEGER logo treatment on a dark background',caption:'Dark-background artwork treatment from the redraw delivery.'}],link:null },
  charm: { title:'Charm U.S', role:'Logo design / Animated brand presentation', image:'assets/charm-us-poster.png', alt:'Charm U.S logo reveal frame', sections:[['The visual idea','An infinity-shaped form flows into a fan of peacock-eye details. Rose-gold surfaces, blue eyes and deep burgundy lettering give the mark a distinctive material character.'],['The presentation','The supplied logo animation is shown directly in this portfolio. Play it to see the identity in motion.'],['My contribution','Logo design for Charm U.S.']], link:null },
  ayur: { title:'Ayurvaidya', role:'Logo design / Website design', image:'assets/ayurvaidya-logo.png', alt:'Ayurvaidya brand logo', sections:[['The visual idea','A green botanical form pairs with a gold lotus and oil-drop motif. The palette connects the identity to Ayurveda and carries through to the digital presence.'],['The digital experience','The live site brings consultation booking, herbal medicines and remedy information into one branded experience.'],['My contribution','The logo and website design.']], link:['https://ayurvaidya.life/','Explore the live website ↗'] },
  glitch: { title:'Style With Glitch', role:'Fashion content / AI-assisted visuals', sections:[['The project','A fashion and styling page that explores visual identity and social content. AI is part of the creative workflow used to develop visuals.'],['See the work','Visit the Instagram page for the published content. The typographic panel in this portfolio is a project cover, not a reproduction of a published post.']], link:['https://instagram.com/stylewithglitch','View the Instagram project ↗'] },
  klean: { title:'Klean.diet', role:'Logo design / Product advertisement', image:'assets/kleandiet-poster.png', alt:'KleanDiet product advertisement featuring Mini-V', sections:[['The project','Logo design and a product advertisement for KleanDiet. The video features monk fruit sweetener alongside my Mini-V digital companion.'],['Watch the advertisement','The complete supplied video is available in the Films section below.']], link:['#film-klean','Watch the KleanDiet advertisement ↓'] }
};
const dialog = $('#case-dialog');
$$('[data-case]').forEach(button => button.addEventListener('click', () => {
  const data = cases[button.dataset.case];
  $('#case-title').textContent = data.title;
  $('#case-role').textContent = data.role;
  const content = $('#case-content'); content.replaceChildren();
  if (data.image) { const img = document.createElement('img'); img.src = data.image; img.alt = data.alt; if (data.imageClass) img.className = data.imageClass; content.append(img); }
  if (data.link && !data.link[0].startsWith('#')) { const top = document.createElement('a'); top.className = 'case-site'; top.href = data.link[0]; top.target = '_blank'; top.rel = 'noopener'; top.textContent = data.siteLabel || data.link[1]; content.append(top); }
  data.sections.forEach(([title, body]) => { const h = document.createElement('h3'); h.textContent = title; const p = document.createElement('p'); p.textContent = body; content.append(h, p); });
  (data.gallery || []).forEach(item => { const figure = document.createElement('figure'); figure.className = 'case-gallery-item'; const image = document.createElement('img'); image.src = item.src; image.alt = item.alt; image.loading = 'lazy'; const caption = document.createElement('figcaption'); caption.textContent = item.caption; figure.append(image, caption); content.append(figure); });
  (data.documents || []).forEach(([text, src]) => { const a = document.createElement('a'); a.className = 'case-document'; a.href = src; a.target = '_blank'; a.rel = 'noopener'; a.textContent = `Open ${text} ↗`; content.append(a); });
  (data.videos || []).forEach(([text, src]) => { const figure = document.createElement('figure'); figure.className = 'case-video'; const video = document.createElement('video'); video.src = src; video.controls = true; video.preload = 'metadata'; video.playsInline = true; video.addEventListener('play', pauseOthers); const caption = document.createElement('figcaption'); caption.textContent = text; figure.append(video, caption); content.append(figure); });
  if (data.link) { const a = document.createElement('a'); a.href = data.link[0]; a.textContent = data.link[1]; if (data.link[0].startsWith('#')) { a.addEventListener('click', () => dialog.close()); } else { a.target = '_blank'; a.rel = 'noopener'; } content.append(a); }
  root.classList.add('dialog-open');
  dialog.showModal();
  dialog.scrollTop = 0;
}));
$('#close-case').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { root.classList.remove('dialog-open'); $$('video', dialog).forEach(v => v.pause()); });
dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
$('#case-contact').addEventListener('click', () => dialog.close());
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) closeMini(); });

/* =========================================================================
   7. Contact brief, copy email, misc
   ========================================================================= */
$$('[data-service]').forEach(a => a.addEventListener('click', () => $('#service').value = a.dataset.service));
$('#brief-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = $('#name').value.trim(), brief = $('#brief').value.trim(), service = $('#service').value;
  if (!name || !brief) { $('#form-status').textContent = 'Please add your name and a few details about the project.'; return; }
  const body = 'Hi Vinayak,\n\nI’m ' + name + ' and I’d like to discuss ' + service.toLowerCase() + '.\n\n' + brief + '\n\nThanks,\n' + name;
  const href = 'mailto:vnksharma13@gmail.com?subject=' + encodeURIComponent('Project enquiry — ' + service) + '&body=' + encodeURIComponent(body);
  const status = $('#form-status'); status.replaceChildren();
  const retry = document.createElement('a'); retry.href = href; retry.textContent = 'Open the prepared email ↗'; retry.style.textDecoration = 'underline';
  status.append('Your brief is ready. If your email app did not open, ', retry, '.');
  window.location.href = href;
});
$('#copy-email').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText('vnksharma13@gmail.com'); $('#toast').textContent = 'Email address copied.'; }
  catch { $('#toast').textContent = 'Email: vnksharma13@gmail.com'; }
  $('#toast').hidden = false; setTimeout(() => $('#toast').hidden = true, 4000);
});
$('#year').textContent = String(new Date().getFullYear());

const emblemToggle = $('#toggle-emblem');
let emblemPaused = reduceMotion;
function updateEmblem() {
  $('#ayur-emblem').src = emblemPaused ? 'assets/ayurvaidya-emblem-still.svg' : 'assets/ayurvaidya-emblem.svg';
  emblemToggle.textContent = emblemPaused ? 'Play emblem' : 'Pause emblem';
  emblemToggle.setAttribute('aria-pressed', String(emblemPaused));
}
emblemToggle.addEventListener('click', e => { e.stopPropagation(); emblemPaused = !emblemPaused; updateEmblem(); });
updateEmblem();

// Keep playback deliberate and avoid overlapping sound across the gallery.
function pauseOthers(e) { $$('video').forEach(other => { if (other !== e.target) other.pause(); }); }
$$('video').forEach(video => video.addEventListener('play', pauseOthers));

// When this page is embedded in a frame (for example a preview), new-tab links can be blocked.
// Open them in the same window context instead so they still work. The live site is unaffected.
let framed = false; try { framed = window.self !== window.top; } catch (e) { framed = true; }
if (framed) {
  const fixLinks = (scope = document) => $$('a[target="_blank"]', scope).forEach(a => a.removeAttribute('target'));
  fixLinks();
  new MutationObserver(() => fixLinks()).observe(document.body, { childList: true, subtree: true });
}
