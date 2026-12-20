(() => {
  const selectAll = (s) => [...document.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  // Tell the CSS that JavaScript is running, so reveal styles can apply
  document.documentElement.classList.add("js");
  // Split each big title into letters so they can rise in one by one
  let letterIndex = 0;
  selectAll(".line").forEach((l) => {
    [...l.dataset.t].forEach((c) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--i", letterIndex++);
      s.textContent = c === " " ? "\u00a0" : c;
      l.append(s);
    });
    l.setAttribute("aria-hidden", "true");
  });
  // Fade content in the first time it scrolls into view
  const revealObserver = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("in");
          revealObserver.unobserve(e.target);
        }
      }),
    { threshold: 0.15 },
  );
  selectAll(".rv").forEach((e, i) => {
    e.style.setProperty("--d", i % 4);
    revealObserver.observe(e);
  });
  // Count prices up from zero when they scroll into view
  const countUpObserver = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting) return;
        countUpObserver.unobserve(e.target);
        const el = e.target;
        const targetValue = +el.dataset.n;
        const decimals = el.dataset.n.includes(".") ? 2 : 0;
        const startTime = performance.now();
        (function tick(t) {
          const progress = clamp((t - startTime) / 1400);
          el.textContent =
            "\u00a3" + (targetValue * (1 - Math.pow(1 - progress, 3))).toFixed(decimals);
          if (progress < 1) requestAnimationFrame(tick);
        })(startTime);
      }),
    { threshold: 0.6 },
  );
  selectAll("[data-n]").forEach((e) => countUpObserver.observe(e));
  // Scroll-driven effects: progress bar, timeline line and sliding words
  const progressBar = selectAll(".bar")[0];
  const stepLists = selectAll(".steps");
  const kineticWords = selectAll(".dl");
  let frameQueued = 0;
  // Recalculate every scroll-driven effect
  function updateScenes() {
    const viewportHeight = innerHeight;
    const viewportWidth = innerWidth;
    progressBar.style.transform =
      "scaleX(" + clamp(scrollY / (document.documentElement.scrollHeight - viewportHeight)) + ")";
    stepLists.forEach((s) => {
      const r = s.getBoundingClientRect();
      s.style.setProperty("--p", clamp((viewportHeight * 0.7 - r.top) / r.height));
    });
    kineticWords.forEach((l) => {
      const r = l.getBoundingClientRect();
      const progress = clamp((viewportHeight - r.top) / (viewportHeight + r.height));
      l.style.transform =
        "translate3d(" + (progress - 0.5) * viewportWidth * 0.45 * l.dataset.d + "px,0,0)";
      l.style.setProperty("--f", clamp((progress - 0.3) / 0.4) * 100 + "%");
    });
  }
  // Run the effects once per frame while scrolling
  addEventListener(
    "scroll",
    () => {
      if (!frameQueued) {
        frameQueued = 1;
        requestAnimationFrame(() => {
          frameQueued = 0;
          updateScenes();
        });
      }
    },
    { passive: true },
  );
  addEventListener("resize", updateScenes);
  updateScenes();
})();