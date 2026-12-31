/* ============================================================
   Reusable helpers
   ============================================================ */
const $  = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ============================================================
   Custom cursor
   ============================================================ */
const dot = $('.cursor-dot');
const ring = $('.cursor-ring');
let mx = 0, my = 0, rx = 0, ry = 0;

window.addEventListener('mousemove', e => {
  mx = e.clientX; my = e.clientY;
  dot.style.left = mx + 'px';
  dot.style.top = my + 'px';
});

(function cursorLoop() {
  rx += (mx - rx) * 0.18;
  ry += (my - ry) * 0.18;
  ring.style.left = rx + 'px';
  ring.style.top = ry + 'px';
  requestAnimationFrame(cursorLoop);
})();

$$('a, button, .skill-row, .project, .fact-row, .exp-item').forEach(el => {
  el.addEventListener('mouseenter', () => ring.classList.add('hover'));
  el.addEventListener('mouseleave', () => ring.classList.remove('hover'));
});

/* ============================================================
   Mobile menu
   ============================================================ */
const menuBtn = $('#menu-btn');
const mobileMenu = $('#mobile-menu');

function setMenu(open) {
  menuBtn.classList.toggle('open', open);
  mobileMenu.classList.toggle('open', open);
  document.documentElement.classList.toggle('menu-locked', open);
  document.body.classList.toggle('menu-locked', open);
  menuBtn.setAttribute('aria-expanded', open);
  mobileMenu.setAttribute('aria-hidden', !open);
  mobileMenu.inert = !open; // keep closed links out of the tab order
}

menuBtn.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
$$('a', mobileMenu).forEach(a => a.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
    setMenu(false);
    menuBtn.focus();
  }
});

/* ============================================================
   Canvas background
   ============================================================ */
const canvas = $('#code-bg');
const ctx = canvas.getContext('2d');
const DPR = Math.min(devicePixelRatio, 1.5); // cap to limit fill cost on hi-DPI screens
const CONNECTION_DIST = 180 * DPR;
const prefersReducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
let W, H;

function resize() {
  W = canvas.width = window.innerWidth * DPR;
  H = canvas.height = window.innerHeight * DPR;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
}
resize();
window.addEventListener('resize', resize);

const symbols = ['{', '}', '<', '/>', '()', '=>', '[]', '=', ';', '&&', '||', '++', '...', '#', '$', '*', '?', '!', '::', '/*', '=='];
const codeBits = ['const', 'let', 'async', 'await', 'function', 'export', 'import', 'return', 'if', 'else', 'class', 'new', 'this', 'null', 'true', 'false'];
const frameworkBits = [
  // Angular
  '@Component', '@Injectable', '@if', '@for', '@defer', 'signal()', 'computed()', 'effect()', 'inject()',
  'input()', 'output()', 'ngOnInit', '[(ngModel)]', '(click)', '| async', 'Observable', '.pipe()', 'switchMap',
  // React
  'useState', 'useEffect', 'useMemo', 'useRef', 'useContext', 'props', 'onClick={}', 'className=', '<App />', '<Suspense>', 'memo()',
];
const rand = arr => arr[Math.floor(Math.random() * arr.length)];

const PARTICLE_COUNT = window.innerWidth < 700 ? 34 : 50;
const particles = Array.from({ length: PARTICLE_COUNT }, () => {
  const isWord = Math.random() < 0.6;
  return {
    x: Math.random() * W,
    y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.25 * DPR,
    vy: (Math.random() - 0.5) * 0.25 * DPR,
    text: isWord ? rand(Math.random() < 0.7 ? frameworkBits : codeBits) : rand(symbols),
    size: (isWord ? 11 : 14) * DPR,
    opacity: Math.random() * 0.25 + 0.06,
    isWord,
    pulse: Math.random() * Math.PI * 2,
  };
});

function draw() {
  ctx.clearRect(0, 0, W, H);

  /* Connection lines */
  ctx.lineWidth = 0.5 * DPR;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i], b = particles[j];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      if (d < CONNECTION_DIST) {
        ctx.strokeStyle = `rgba(193, 255, 72, ${(1 - d / CONNECTION_DIST) * 0.10})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }

  /* Particles */
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy + Math.sin(p.pulse) * 0.04;
    p.pulse += 0.01;
    if (p.x < -110 * DPR) p.x = W + 50;
    if (p.x > W + 50) p.x = -110 * DPR;
    if (p.y < -50) p.y = H + 50;
    if (p.y > H + 50) p.y = -50;

    const isAccent = Math.floor(p.pulse * 100) % 200 < 30;
    ctx.fillStyle = isAccent
      ? `rgba(193, 255, 72, ${p.opacity * 1.4})`
      : `rgba(244, 244, 245, ${p.opacity})`;
    ctx.font = `${p.isWord ? '500' : '400'} ${p.size}px JetBrains Mono, monospace`;
    ctx.fillText(p.text, p.x, p.y);
  });

  rafId = requestAnimationFrame(draw);
}

let rafId = null;
function startDraw() { if (rafId === null) rafId = requestAnimationFrame(draw); }
function stopDraw() { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } }

if (prefersReducedMotion) {
  // Honour reduced-motion: paint one static frame, no animation loop
  draw();
  stopDraw();
} else {
  startDraw();
  // Don't burn the main thread while the tab is in the background
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stopDraw() : startDraw();
  });
}

/* ============================================================
   Intersection observer (reveals + counters)
   ============================================================ */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in-view');
    $$('[data-count]', e.target).forEach(animateCount);
  });
}, { threshold: 0.12 });

$$('.reveal, .reveal-left, .reveal-right, .stagger, .split, .skill-row').forEach(el => io.observe(el));

function animateCount(el) {
  if (el.dataset.done || prefersReducedMotion) return; // the HTML already holds the real value
  el.dataset.done = '1';
  const to = parseFloat(el.dataset.count);
  const start = performance.now();
  (function tick(now) {
    const p = Math.min(1, (now - start) / 1800);
    el.textContent = Math.floor(to * (1 - Math.pow(1 - p, 3))); // slows down towards the end
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}

/* ============================================================
   Top bar: clear over the first screen, solid once the page scrolls
   ============================================================ */
const topbar = $('.topbar');
const markTopbar = () => topbar.classList.toggle('at-top', window.scrollY < 24);
markTopbar();
window.addEventListener('scroll', markTopbar, { passive: true });

/* ============================================================
   Projects: the row that swipes sideways
   ============================================================ */
const row = $('#projects-row');
const projects = $$('.project', row);
const rowPrev = $('#projects-prev');
const rowNext = $('#projects-next');
const rowStep = () => projects[1].offsetLeft - projects[0].offsetLeft;

function markRow() {
  const atStart = row.scrollLeft < 4;
  const atEnd = row.scrollLeft + row.clientWidth >= row.scrollWidth - 4;
  const first = Math.max(0, Math.min(projects.length - 1, Math.round(row.scrollLeft / rowStep())));
  $('#projects-count').textContent = `${first + 1} of ${projects.length}`;
  // Move focus along before the button under it switches off
  if (atEnd && document.activeElement === rowNext) rowPrev.focus({ preventScroll: true });
  if (atStart && document.activeElement === rowPrev) rowNext.focus({ preventScroll: true });
  rowPrev.disabled = atStart;
  rowNext.disabled = atEnd;
  rowPrev.classList.toggle('is-lime', atEnd);
  rowNext.classList.toggle('is-lime', !atEnd);
}

function moveRow(dir) {
  row.scrollBy({ left: dir * rowStep(), behavior: prefersReducedMotion ? 'auto' : 'smooth' });
}

rowPrev.addEventListener('click', () => moveRow(-1));
rowNext.addEventListener('click', () => moveRow(1));
row.addEventListener('scroll', markRow, { passive: true });
window.addEventListener('resize', markRow);
markRow();

/* ============================================================
   Projects: a card grows into the opened project
   The details live in each card's HTML and move into the <dialog>
   while it is open. The back button closes it too.
   ============================================================ */
const viewer = $('#viewer');
const sheet = $('.viewer-sheet', viewer);
const shade = $('.viewer-shade', viewer);
const scroller = $('.viewer-scroll', viewer);
const viewerNav = $('.viewer-nav', viewer);
const [viewerPrev, viewerNext] = $$('[data-turn]', viewer);
const viewerTitle = document.createElement('h3');
viewerTitle.id = 'viewer-title';
const VIEWER_EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

let openAt = -1;       // which project is open
let moving = false;    // an animation is running
let leaving = false;   // waiting for the back step that closes the viewer
let afterMove = null;  // a close asked for while something was moving

function fillViewer(i) {
  emptyViewer();
  openAt = i;
  const detail = $('.project-detail', projects[i]);
  const thumb = $('.project-thumb img', projects[i]);
  const picture = $('.project-main img', detail);
  // The small picture stands in until the large one has loaded
  picture.loading = 'eager';
  picture.style.backgroundImage = `url("${thumb.currentSrc || thumb.src}")`;
  viewerTitle.innerHTML = $('.project-open', projects[i]).innerHTML;
  $('.project-head', detail).prepend(viewerTitle);
  scroller.append(detail);
  scroller.scrollTop = 0;
  const place = `${i + 1} of ${projects.length}`;
  $('.round-count', viewerNav).textContent = place;
  $('.viewer-say', viewer).textContent = `${viewerTitle.textContent}, ${place}`;
  viewerPrev.disabled = i === 0;
  viewerNext.disabled = i === projects.length - 1;
}

function emptyViewer() {
  const detail = $('.project-detail', scroller);
  if (detail) projects[openAt].append(detail);
}

/* Bring a card fully into the row before measuring it */
function showCard(card) {
  const c = card.getBoundingClientRect();
  const r = row.getBoundingClientRect();
  const pad = parseFloat(getComputedStyle(row).paddingLeft) || 0;
  if (c.left < r.left + pad - 2 || c.right > r.right - pad + 2) {
    row.scrollTo({ left: row.scrollLeft + c.left - r.left - pad, behavior: 'instant' });
  }
}

/* The card's outline, as a cut-out of the sheet */
function cardShape(card) {
  const c = card.getBoundingClientRect();
  const s = sheet.getBoundingClientRect();
  return `inset(${c.top - s.top}px ${s.right - c.right}px ${s.bottom - c.bottom}px ${c.left - s.left}px round 16px)`;
}
const fullShape = () => `inset(0px 0px 0px 0px round ${getComputedStyle(sheet).borderTopLeftRadius || '0px'})`;

/* Puts the large picture exactly over the small one */
function pictureShift(card, picture) {
  const a = $('.project-thumb img', card).getBoundingClientRect();
  const b = picture.getBoundingClientRect();
  return b.width ? `translate(${a.left - b.left}px, ${a.top - b.top}px) scale(${a.width / b.width})` : 'none';
}

const viewerWords = () => [
  ...$$('.project-kind, .project-head, .project-more, .project-text', scroller),
  $('.viewer-close', viewer),
  viewerNav,
];

/* Runs a set of animations, then lets a waiting close go ahead */
function play(animations, onDone) {
  moving = true;
  Promise.all(animations.map(a => a.finished.catch(() => {}))).then(() => {
    moving = false;
    if (onDone) onDone();
    animations.forEach(a => a.cancel());
    if (moving) return; // onDone started the next set
    const next = afterMove;
    afterMove = null;
    if (next) next();
  });
}

function openProject(i) {
  if (moving || viewer.open) return;
  const card = projects[i];
  showCard(card);
  fillViewer(i);
  document.documentElement.classList.add('viewer-open');
  viewer.append(dot, ring); // the custom cursor has to sit above the dialog
  viewer.showModal();
  sheet.focus({ preventScroll: true });
  history.pushState({ viewer: true }, '');

  if (prefersReducedMotion) {
    play([viewer.animate([{ opacity: 0 }, { opacity: 1 }], 160)]);
    return;
  }
  const picture = $('.project-main img', scroller);
  picture.style.transformOrigin = '0 0';
  const grow = { duration: 560, easing: VIEWER_EASE, fill: 'backwards' };
  play([
    shade.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, easing: 'ease-out' }),
    sheet.animate([{ clipPath: cardShape(card) }, { clipPath: fullShape() }], grow),
    sheet.animate([{ opacity: 0 }, { opacity: 1 }], 110),
    picture.animate([{ transform: pictureShift(card, picture) }, { transform: 'none' }], grow),
    ...viewerWords().map((el, k) => el.animate(
      [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: 360, delay: 190 + k * 35, easing: 'ease-out', fill: 'backwards' },
    )),
  ]);
}

/* Close button, Escape and a press outside go one step back in history,
   and popstate does the closing, so the back button works the same way */
function closeProject() {
  if (!viewer.open || leaving) return;
  if (moving) { afterMove = closeProject; return; }
  if (history.state && history.state.viewer) {
    leaving = true;
    history.back();
  } else {
    shrinkProject();
  }
}

window.addEventListener('popstate', () => {
  leaving = false;
  if (!viewer.open) return;
  if (moving) afterMove = shrinkProject;
  else shrinkProject();
});

/* Puts everything back once the dialog is closed */
function tidyViewer() {
  document.documentElement.classList.remove('viewer-open');
  document.body.append(dot, ring);
  emptyViewer();
  $('.project-open', projects[openAt]).focus({ preventScroll: true });
  markRow();
}

function shrinkProject() {
  const card = projects[openAt];
  showCard(card);

  const finish = () => { viewer.close(); tidyViewer(); };

  if (prefersReducedMotion) {
    play([viewer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' })], finish);
    return;
  }
  const picture = $('.project-main img', scroller);
  const inSight = picture.getBoundingClientRect().bottom > sheet.getBoundingClientRect().top + 40;
  const shrink = { duration: 420, easing: VIEWER_EASE, fill: 'forwards' };
  picture.style.transformOrigin = '0 0';
  play([
    shade.animate([{ opacity: 1 }, { opacity: 0 }], shrink),
    sheet.animate([{ clipPath: fullShape() }, { clipPath: cardShape(card) }], shrink),
    sheet.animate([{ opacity: 1 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { duration: 420, fill: 'forwards' }),
    inSight
      ? picture.animate([{ transform: 'none' }, { transform: pictureShift(card, picture) }], shrink)
      : picture.animate([{ opacity: 0 }, { opacity: 0 }], shrink),
    ...viewerWords().map(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' })),
  ], finish);
}

function turnProject(dir) {
  const i = openAt + dir;
  if (moving || leaving || i < 0 || i >= projects.length) return;
  const time = prefersReducedMotion ? 0 : 150;
  const shift = prefersReducedMotion ? 0 : dir * 26;
  play([scroller.animate(
    [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-shift}px)` }],
    { duration: time, fill: 'forwards' },
  )], () => {
    fillViewer(i);
    if (document.activeElement === document.body || document.activeElement.disabled) sheet.focus({ preventScroll: true });
    play([scroller.animate(
      [{ opacity: 0, transform: `translateX(${shift}px)` }, { opacity: 1, transform: 'none' }],
      { duration: time * 1.6, easing: VIEWER_EASE },
    )]);
  });
}

projects.forEach((card, i) => {
  const title = $('h3', card);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'project-open';
  btn.setAttribute('aria-haspopup', 'dialog');
  btn.append(...title.childNodes);
  title.append(btn);
  btn.addEventListener('click', () => openProject(i));
  // Start loading the large picture as soon as someone reaches for the card
  const warm = () => { $('.project-main img', card)?.setAttribute('loading', 'eager'); };
  card.addEventListener('pointerenter', warm, { once: true });
  btn.addEventListener('focus', warm, { once: true });
});

viewer.addEventListener('cancel', e => { e.preventDefault(); closeProject(); });
// A browser may close the dialog by itself, for example on a second Escape
viewer.addEventListener('close', () => {
  if (!document.documentElement.classList.contains('viewer-open')) return;
  tidyViewer();
  if (history.state && history.state.viewer) history.back();
});
shade.addEventListener('click', closeProject);
$('.viewer-close', viewer).addEventListener('click', closeProject);
viewerPrev.addEventListener('click', () => turnProject(-1));
viewerNext.addEventListener('click', () => turnProject(1));
viewer.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') turnProject(-1);
  if (e.key === 'ArrowRight') turnProject(1);
});

/* ============================================================
   Smooth scroll for anchor links
   ============================================================ */
$$('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length > 1) {
      const t = $(id);
      if (t) { e.preventDefault(); t.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' }); }
    }
  });
});
