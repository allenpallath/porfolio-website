Redesign only the hero (the top screen) of my portfolio. The repo is plain index.html, styles.css and script.js. The new hero has my name, one line about me, "See the work" and "Open to work", with a lime sunrise behind them. The site's own floating code stays visible through the light. Use the code below as it is, and change nothing else on the site.

Before you start
- Pull the latest main and make a branch called feat/sunrise-hero.
- Check that assets/sunrise-desktop.webp and assets/sunrise-phone.webp exist. If they don't, stop and tell me.

1. index.html
- Replace the whole <header class="hero"> ... </header> with this. The terminal box, the old headline, the long paragraph and the "Based in Kochi" line go away. The h1 is now my full name, and it stays the only h1.

    <header class="hero">
      <div class="wrap">
        <h1 class="split">
          <span class="word"><span style="--d: 0s">Allen</span></span>
          <span class="word"><span style="--d: 0.08s">Thomas</span></span>
          <span class="word"><span style="--d: 0.16s"><i class="ser">Pallath</i></span></span>
        </h1>
        <div class="hero-foot">
          <p class="hero-sub">
            Senior frontend engineer building Angular apps that stay fast as
            they grow.
          </p>
          <div class="hero-actions">
            <a class="hero-cta" href="#projects">See the work ↓</a>
            <a class="open-tag" href="#contact"
              ><span class="open-dot" aria-hidden="true"></span>Open to work</a
            >
          </div>
        </div>
      </div>
    </header>

- In the head, right after the line that loads styles.css, add two image preloads (link tags with rel "preload", as "image", type "image/webp"):
  - href "assets/sunrise-phone.webp", media "(max-width: 600px), (orientation: portrait)"
  - href "assets/sunrise-desktop.webp", media "(min-width: 601px) and (orientation: landscape)"

- Leave the title, meta tags, structured data, menu and every other section as they are.

2. styles.css
- Replace everything from the HERO comment block up to the MARQUEE comment block with this:

/* ============================================================
   HERO
   ============================================================ */
.hero {
  position: relative;
  display: flex;
  min-height: 100vh;
  min-height: 100svh;
  padding: calc(65px + 5.8vh) 0 5.4vh;
}
/* Lime sunrise. "screen" adds the light on top of the page, so the floating
   code (#code-bg) stays visible through it. The black in the image disappears. */
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: url("assets/sunrise-desktop.webp") 50% 66.5% / cover no-repeat;
  mix-blend-mode: screen;
  animation: sunrise 5s ease-in-out infinite alternate;
}
@keyframes sunrise {
  from {
    opacity: 0.72;
  }
  to {
    opacity: 1;
  }
}
.hero .wrap {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 32px;
  width: 100%;
}
/* Sized by width and by height, so the name also fits short laptop screens */
.hero h1 {
  font-family: var(--sans);
  font-size: min(12.6vw, 22vh, 200px);
  font-size: min(12.6vw, 22svh, 200px);
  font-weight: 500;
  line-height: 0.9;
  letter-spacing: -0.045em;
  white-space: nowrap;
}
.hero h1 .word:last-child {
  display: block;
  margin-left: 0.04em;
  font-size: 1.275em;
  line-height: 0.86;
  letter-spacing: -0.03em;
}
.hero-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px 40px;
}
.hero-sub {
  max-width: 440px;
  font-size: clamp(18px, 1.46vw, 21px);
  line-height: 1.4;
  color: #d4d4d8;
  text-wrap: balance;
}
.hero-actions {
  display: flex;
  flex-direction: row-reverse;
  align-items: center;
  gap: 28px;
}
.hero-cta {
  padding: 13px 26px;
  border-radius: 999px;
  background: var(--lime);
  color: var(--bg);
  font-size: 16px;
  font-weight: 500;
  line-height: 1.4;
  text-decoration: none;
  white-space: nowrap;
  transition: transform 0.3s var(--ease);
}
.hero-cta:hover {
  transform: translateY(-2px);
}
.open-tag {
  display: flex;
  align-items: center;
  gap: 9px;
  min-height: 44px;
  color: var(--lime);
  font-family: var(--mono);
  font-size: 13px;
  line-height: 1;
  text-decoration: none;
  white-space: nowrap;
}
.open-tag:hover {
  text-decoration: underline;
  text-underline-offset: 5px;
}
.open-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--lime);
  animation: open-pulse 2s ease-out infinite;
}
@keyframes open-pulse {
  from {
    box-shadow: 0 0 0 0 rgba(var(--lime-rgb), 0.5);
  }
  to {
    box-shadow: 0 0 0 9px rgba(var(--lime-rgb), 0);
  }
}
@media (max-width: 600px), (orientation: portrait) {
  .hero::before {
    background-image: url("assets/sunrise-phone.webp");
    background-position: 50% 62%;
  }
}
@media (max-width: 820px) {
  .hero-foot {
    flex-direction: column;
    align-items: flex-start;
  }
  .hero-actions {
    flex-direction: row;
    gap: 18px;
  }
}
@media (max-width: 600px) {
  .hero {
    padding: calc(81px + 3.2vh) 0 4.7vh;
  }
  .hero h1 {
    font-size: min(24.6vw, 11.4vh);
    font-size: min(24.6vw, 11.4svh);
  }
  .hero h1 .word {
    display: block;
  }
  .hero-sub {
    max-width: 330px;
  }
  .hero-cta {
    padding: 12px 22px;
    font-size: 15px;
  }
}

- That removes the .terminal, .term-line, .hero-meta and old .hero-sub styles. Keep .browser-frame .dot and .live-link, because the project cards use them.
- Remove --orange from :root. Only the terminal used it.
- Only the hero h1 uses .split. Change its entrance so the big name fades up instead of sliding over the text below. In ".split .word > span", replace "transform: translateY(110%);" and its transform transition with:

  opacity: 0;
  transform: translateY(24px);
  transition:
    opacity 0.9s var(--ease),
    transform 0.9s var(--ease);

  Keep transition-delay: var(--d, 0s) after it. In ".split.in-view .word > span", use opacity: 1 and transform: none.
- In the prefers-reduced-motion block, add ".hero::before" to the ".marquee-track, .open-dot" rule, so the light stays still.

3. script.js
- Keep the one #code-bg canvas. Don't add a second one. Right after "let scrollY = 0;", add:

/* Over the hero the code is brighter, so it shows on the green light, and it
   fades near the small text. Everywhere else it looks the same as before. */
const hero = $('.hero');
const quietText = $$('.hero-sub, .hero-actions');
let heroHeight = 0;
let quietZones = [];

function measureHero() {
  heroHeight = hero.offsetHeight;
  quietZones = quietText.map(el => {
    const r = el.getBoundingClientRect();
    return { left: r.left, right: r.right, top: r.top + window.scrollY, bottom: r.bottom + window.scrollY };
  });
}
measureHero();
window.addEventListener('resize', measureHero);
document.fonts.ready.then(measureHero);

function heroBoost(p) {
  const y = p.y / DPR + scrollY;
  if (prefersReducedMotion || y > heroHeight) return 1; // the still frame stays as it is
  const x = p.x / DPR;
  let near = 1;
  quietZones.forEach(z => {
    const dx = Math.max(z.left - x - 40, x - z.right, 0);
    const dy = Math.max(z.top - y, y - 14 - z.bottom, 0);
    near = Math.min(near, 0.15 + 0.85 * Math.min(1, Math.hypot(dx, dy) / 70));
  });
  const boost = (window.innerWidth > 600 ? 4.5 : 3.4) * near;
  return 1 + (boost - 1) * Math.min(1, (heroHeight - y) / 120); // ease back at the bottom edge
}

- In the connection lines, multiply the alpha by heroBoost(a) and cap it at 1:
  Math.min(1, (1 - d / CONNECTION_DIST) * 0.10 * heroBoost(a))
- In the particles, before ctx.fillStyle, add:
  const alpha = Math.min(1, p.opacity * heroBoost(p));
  Then use Math.min(1, alpha * 1.4) in the lime colour and alpha in the white one.

4. Check it in a real browser before you commit
- Take screenshots at 1440x810, 1366x650, 1024x768, 768x1024, 390x844, 390x664 and 320x568. At every size, my full name is readable and not cut off, the text sits on the dark part below the light, nothing overlaps, and the page doesn't scroll sideways.
- The floating code moves and shows through the light, and it fades near the small text. Below the hero it looks the same as before.
- The light brightens and dims slowly. With reduced motion on, the light, the name and the code stay still.
- "See the work" goes to #projects, "Open to work" goes to #contact, and the phone menu still opens over the hero.
- There are no console errors, the hero doesn't jump while the fonts load, and scrolling is smooth with a phone profile and 4x CPU slowdown. If it isn't smooth, tell me before you change the design.
- Search all three files for leftovers: terminal, term-line, hero-meta, --orange.

5. Commit, but don't push yet
- Use a clear conventional subject line and a body that says what changed and why, for example:

feat(hero): replace terminal hero with sunrise and full name

Show the full name, one line of description and two links, so the first
screen is easier to read on phones. The details it had are already in the
About and Contact sections.

Add a lime sunrise in two WebP images (desktop and phone), brighten the
existing code background over the hero, and remove the terminal styles
that nothing else uses.

- Show me the desktop and phone screenshots and the list of changed files. Push only after I say yes.
