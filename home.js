// Small helpers: find elements, and keep a number between two limits
const selectOne = (s) => document.querySelector(s);
const selectAll = (s) => [...document.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const prefersReducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* hero letters */
let letterIndex = 0;
selectAll(".line").forEach((l) => {
  [...l.dataset.t].forEach((c) => {
    const s = document.createElement("span");
    s.className = "ch";
    s.style.setProperty("--i", letterIndex++);
    s.textContent = c;
    l.append(s);
  });
  l.setAttribute("aria-hidden", "true");
});

/* word scrub */
const scrubTexts = selectAll(".scrub").map((el) => {
  const t = el.textContent.trim();
  el.setAttribute("aria-label", t);
  el.textContent = "";
  return {
    el,
    w: t.split(/\s+/).map((x) => {
      const s = document.createElement("span");
      s.className = "sw";
      s.textContent = x;
      s.setAttribute("aria-hidden", "true");
      el.append(s);
      return s;
    }),
  };
});

/* geometry cache so the scroll effects never force layout */
const geometryCache = new Map();
const track = selectOne("#track");
const cards = selectAll(".card");
const portal = selectOne("#portal");
const portalTitle = selectOne("#pt");
const progressBar = selectOne("#bar");
const heroText = selectOne("#hin");
const heroBackground = selectOne("#hbg");
const exploreSection = selectOne(".explore");
const daySection = selectOne(".day");
const dayScenes = selectAll(".sc");
const viewsSection = selectOne(".views");
const friendsSection = selectOne(".fr");
const outlineRows = selectAll(".mq");
const kineticWords = selectAll(".dl");
const hills = selectAll(".hill");
const leaves = selectAll(".leaf");
const measuredElements = [
  ...scrubTexts.map((s) => s.el),
  exploreSection,
  daySection,
  viewsSection,
  friendsSection,
  ...outlineRows,
  ...kineticWords,
];
// Remember where each element sits on the page, so scrolling never forces a re-layout
function measureGeometry() {
  measuredElements.forEach((e) => {
    const r = e.getBoundingClientRect();
    geometryCache.set(e, { t: r.top + scrollY, h: r.height });
  });
  forcedRenders = 3;
}
// Scroll position the effects follow; it eases towards the real position
let smoothedScrollY = scrollY;
let previousScrollY = -1;
let forcedRenders = 3;
// Update every scroll-driven effect from the smoothed scroll position
function updateScenes() {
  const viewportHeight = innerHeight;
  const viewportWidth = innerWidth;
  const topOf = (e) => geometryCache.get(e).t - smoothedScrollY;
  const heightOf = (e) => geometryCache.get(e).h;
  progressBar.style.transform =
    "scaleX(" +
    clamp(smoothedScrollY / (document.documentElement.scrollHeight - viewportHeight)) +
    ")";
  heroBackground.style.transform =
    "translate3d(0," +
    smoothedScrollY * 0.2 +
    "px,0) scale(" +
    (1.06 + Math.min(smoothedScrollY / viewportHeight, 1) * 0.1) +
    ")";
  heroText.style.transform = "translate3d(0," + smoothedScrollY * 0.28 + "px,0)";
  scrubTexts.forEach(({ el, w }) => {
    const textProgress = clamp(
      (viewportHeight * 0.8 - topOf(el)) / (heightOf(el) + viewportHeight * 0.25),
    );
    w.forEach((s, i) => (s.style.opacity = 0.12 + 0.88 * clamp(textProgress * w.length * 1.1 - i)));
  });
  /* portal + sideways cards */
  let progress = clamp(-topOf(exploreSection) / (heightOf(exploreSection) - viewportHeight));
  portal.style.setProperty("--r", clamp(progress / 0.16) * 160 + "%");
  portalTitle.style.opacity = 1 - clamp(progress / 0.12);
  portalTitle.style.transform = "scale(" + (1 + progress * 4) + ")";
  const trackOffset = -clamp((progress - 0.18) / 0.8) * (track.scrollWidth - viewportWidth);
  track.style.transform = "translate3d(" + trackOffset + "px,0,0)";
  cards.forEach((c) => {
    const d = (c.offsetLeft + c.offsetWidth / 2 + trackOffset - viewportWidth / 2) / viewportWidth;
    const a = Math.min(Math.abs(d), 1);
    c.style.transform = "scale(" + (1 - a * 0.12) + ") rotateY(" + d * -8 + "deg)";
    c.style.opacity = 1 - a * 0.45;
  });
  /* time of day */
  progress = clamp(-topOf(daySection) / (heightOf(daySection) - viewportHeight));
  const dayPosition = clamp(progress * 4, 0, 4);
  dayScenes.forEach((s, i) => {
    const d = clamp(dayPosition - i - 0.5, -1, 1);
    s.style.opacity = i ? clamp((dayPosition - (i - 0.25)) * 2) : 1;
    s.firstElementChild.style.transform =
      "translate3d(0," + d * -60 + "px,0) scale(" + (1 - Math.abs(d) * 0.1) + ")";
  });
  /* kinetic words */
  kineticWords.forEach((l) => {
    const progress = clamp((viewportHeight - topOf(l)) / (viewportHeight + heightOf(l)));
    l.style.transform =
      "translate3d(" + (progress - 0.5) * viewportWidth * 0.45 * l.dataset.d + "px,0,0)";
    l.style.setProperty("--f", clamp((progress - 0.3) / 0.4) * 100 + "%");
  });
  /* friends leaves */
  progress = clamp(
    (viewportHeight - topOf(friendsSection)) / (viewportHeight + heightOf(friendsSection)),
  );
  leaves.forEach(
    (l) =>
      (l.style.transform =
        "translate3d(0," +
        (0.5 - progress) * l.dataset.s * 200 +
        "px,0) rotate(" +
        progress * l.dataset.r +
        "deg)"),
  );
  /* views section */
  progress = clamp(
    (viewportHeight - topOf(viewsSection)) / (viewportHeight + heightOf(viewsSection)),
  );
  outlineRows.forEach(
    (m) =>
      (m.style.transform =
        "translate3d(" + (progress - 0.5) * viewportWidth * 0.9 * m.dataset.d + "px,0,0)"),
  );
  hills.forEach(
    (h) => (h.style.transform = "translate3d(0," + (0.5 - progress) * h.dataset.s * 120 + "px,0)"),
  );
}
// Animation loop: ease the scroll position and redraw only when it moved
let last = performance.now();
function animationLoop(now) {
  const dt = Math.min(now - last, 50);
  last = now;
  smoothedScrollY +=
    (scrollY - smoothedScrollY) * (prefersReducedMotion ? 1 : 1 - Math.exp(-dt * 0.011));
  if (Math.abs(scrollY - smoothedScrollY) < 0.05) smoothedScrollY = scrollY;
  if (smoothedScrollY !== previousScrollY || forcedRenders > 0) {
    updateScenes();
    previousScrollY = smoothedScrollY;
    if (forcedRenders > 0) forcedRenders--;
  }
  requestAnimationFrame(animationLoop);
}
// Re-measure the page after the window stops resizing, and once fonts and images load
let resizeTimer;
addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(measureGeometry, 150);
});
measureGeometry();
document.fonts && document.fonts.ready.then(measureGeometry);
addEventListener("load", measureGeometry);
requestAnimationFrame(animationLoop);

/* link glow */
selectAll(".links a").forEach((a) =>
  a.addEventListener("pointermove", (e) => {
    const r = a.getBoundingClientRect();
    a.style.setProperty("--mx", e.clientX - r.left + "px");
    a.style.setProperty("--my", e.clientY - r.top + "px");
  }),
);