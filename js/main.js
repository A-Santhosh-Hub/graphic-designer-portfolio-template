/* Graphic designer portfolio template — interactions (vanilla JS, no libraries) */
(() => {
  "use strict";

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const pad2 = (n) => String(n).padStart(2, "0");
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const root = document.documentElement;
  const D = window.PORTFOLIO || { categories: [], projects: [], posters: [], clients: [] };
  const catName = (k) => (D.categories.find(([key]) => key === k) || [k, k])[1];

  /* ------------------------------------------------------------------ toast */
  const toastEl = $("#toast");
  let toastT;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove("is-on"), 1800);
  }

  /* ------------------------------------------------------------------ split helpers */
  function splitChars(el) {
    const text = el.textContent;
    el.innerHTML = [...text].map((ch, i) => `<span class="c" style="--i:${i}">${ch === " " ? "&nbsp;" : esc(ch)}</span>`).join("");
    return $$(".c", el);
  }

  /* ================================================================== BUILD FROM DATA */
  // work grid + filters
  const workGrid = $("#workGrid");
  workGrid.innerHTML = D.projects.map((p, i) => `
    <article class="wcard" style="--span:${p.span || 6};--off:${p.offset || 0}px;--d:${(i % 3) * 0.08}s" data-cat="${esc(p.cat)}" data-i="${i}" tabindex="0" role="button" aria-label="Open ${esc(p.title)}" data-cursor="View">
      <div class="wcard__media"><img src="${esc(p.images[0])}" alt="${esc(p.title)} — ${esc(catName(p.cat))}" loading="lazy" decoding="async"><span class="wcard__tag">${esc(catName(p.cat))}</span></div>
      <div class="wcard__meta"><span class="wcard__no">${pad2(i + 1)}</span><h3>${esc(p.title)}</h3><span class="wcard__year">${esc(p.year)}</span></div>
    </article>`).join("");
  const usedCats = D.categories.filter(([k]) => D.projects.some((p) => p.cat === k));
  $("#filters").innerHTML = [["all", "All"], ...usedCats].map(([k, v], i) => {
    const n = k === "all" ? D.projects.length : D.projects.filter((p) => p.cat === k).length;
    return `<button class="chip${i ? "" : " is-on"}" data-f="${esc(k)}" role="tab" aria-selected="${!i}">${esc(v)}<sup>${n}</sup></button>`;
  }).join("");
  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$(".chip").forEach((c) => { c.classList.toggle("is-on", c === b); c.setAttribute("aria-selected", c === b); });
    let k = 0;
    $$(".wcard").forEach((c) => {
      const show = b.dataset.f === "all" || c.dataset.cat === b.dataset.f;
      c.classList.toggle("is-hidden", !show);
      if (show && !reduce) c.animate([{ opacity: 0, transform: "translateY(40px) rotate(1.5deg)" }, { opacity: 1, transform: "none" }], { duration: 650, delay: k++ * 70, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
  });

  // posters
  const ptrack = $("#ptrack");
  ptrack.innerHTML = D.posters.map((p, i) => `
    <figure class="poster" data-p="${i}" tabindex="0" role="button" aria-label="Open ${esc(p.title)}" data-cursor="Open">
      <img src="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy" decoding="async">
      <figcaption><span>${pad2(i + 1)} — ${esc(p.title)}</span><span>${esc(p.year || "")}</span></figcaption>
    </figure>`).join("");
  $("#pTotal").textContent = pad2(D.posters.length);

  // clients
  const CLIENT_SHAPES = [
    '<circle cx="12" cy="12" r="10"/>',
    '<path d="M12 2l10 19H2z"/>',
    '<rect x="3" y="3" width="18" height="18"/>',
    '<path d="M2 17a10 10 0 0 1 20 0z"/>',
    '<path d="M9 2h6v7h7v6h-7v7H9v-7H2V9h7z"/>',
    '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10z" fill-rule="evenodd"/>',
    '<path d="M12 1l3 8 8 3-8 3-3 8-3-8-8-3 8-3z"/>',
    '<path d="M12 2l10 10-10 10L2 12z"/>',
  ];
  $("#clientsTrack").innerHTML = D.clients.map((c, i) => `<span class="client"><svg viewBox="0 0 24 24" aria-hidden="true">${CLIENT_SHAPES[i % CLIENT_SHAPES.length]}</svg>${esc(c)}</span>`).join("");

  // marquees: repeat content until it is wide enough, then double it for a seamless loop
  const marquees = $$("[data-marquee]").map((t) => {
    const unit = t.innerHTML;
    let guard = 0;
    while (t.scrollWidth < innerWidth * 1.25 && guard++ < 12) t.innerHTML += unit;
    t.innerHTML += t.innerHTML;
    [...t.children].forEach((n, i, all) => i >= all.length / 2 && n.setAttribute("aria-hidden", "true"));
    return { t, dir: +t.dataset.marquee || 1, x: 0, half: t.scrollWidth / 2 };
  });

  // layout grid overlay columns
  $("#gridlayIn").innerHTML = "<i></i>".repeat(12);

  // split texts
  const kinChars = $$("[data-kinetic]").flatMap((el) => splitChars(el));
  kinChars.forEach((c) => { c._w = 800; c._wd = 100; });
  const mail = $("#mail");
  mail.setAttribute("aria-label", mail.textContent);
  splitChars(mail);

  /* ================================================================== PRELOADER */
  const loader = $("#loader"), plates = $("#plates");
  let loadPct = 0, loaded = false;
  const t0 = performance.now(), minT = reduce ? 0 : 1500;
  Promise.race([
    Promise.all([document.fonts.ready, new Promise((r) => addEventListener("load", r, { once: true }))]),
    new Promise((r) => setTimeout(r, 4500)),
  ]).then(() => (loaded = true));
  (function tick(now) {
    const target = loaded ? 100 : Math.min(88, ((now - t0) / Math.max(minT, 1)) * 88);
    loadPct = lerp(loadPct, target, 0.09);
    $("#loadPct").textContent = Math.round(loadPct);
    $("#loadBar").style.width = loadPct + "%";
    plates.style.setProperty("--mis", (1 - loadPct / 100).toFixed(3));
    if (loaded && now - t0 >= minT && loadPct > 99.4) return finishLoad();
    requestAnimationFrame(tick);
  })(t0);
  function finishLoad() {
    plates.style.setProperty("--mis", 0);
    setTimeout(() => {
      loader.classList.add("is-done");
      document.body.classList.remove("is-loading");
      document.body.classList.add("is-ready");
      setTimeout(() => loader.remove(), 1200);
    }, reduce ? 0 : 380);
  }

  /* ================================================================== REVEALS + COUNTERS */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      if (e.target.dataset.count) countUp(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" });
  $$("[data-reveal], .wcard, .sw, .svc, [data-count]").forEach((el) => io.observe(el));
  $$(".sw").forEach((el, i) => el.style.setProperty("transition-delay", `${(i % 6) * 0.07}s, ${(i % 6) * 0.07}s, ${(i % 6) * 0.07}s`));
  function countUp(el) {
    const end = +el.dataset.count, start = performance.now(), dur = 1500;
    (function f(now) {
      const p = clamp((now - start) / dur);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(f);
    })(start);
  }

  // which sections are on screen (so heavy effects only run when visible)
  const vis = {};
  const vio = new IntersectionObserver((entries) => entries.forEach((e) => (vis[e.target.id] = e.isIntersecting)), { rootMargin: "120px 0px" });
  ["hero", "process", "posters", "statement", "lab", "talkCanvas"].forEach((id) => { const el = document.getElementById(id); if (el) vio.observe(el); });

  /* ================================================================== CURSOR + RULERS */
  const cursor = $("#cursor"), cxy = $("#cursorXY"), clabel = $("#cursorLabel");
  let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my, mouseSeen = false, lastMove = -1e9;
  addEventListener("pointermove", (e) => {
    mx = e.clientX; my = e.clientY; lastMove = performance.now();
    if (e.pointerType === "mouse") mouseSeen = true;
  }, { passive: true });
  if (fine) {
    root.classList.add("has-cursor");
    document.addEventListener("pointerover", (e) => {
      const t = e.target.closest("[data-cursor]");
      if (t) { clabel.textContent = t.dataset.cursor; cursor.classList.add("is-label"); } else cursor.classList.remove("is-label");
      cursor.classList.toggle("is-link", !!e.target.closest("a, button, [role=button], .shape, .lcol"));
    });
    document.addEventListener("pointerleave", () => (cursor.style.opacity = 0));
    document.addEventListener("pointerenter", () => (cursor.style.opacity = 1));
  }
  const rulerX = $("#rulerX"), rulerY = $("#rulerY"), markX = $("#markX"), markY = $("#markY");
  let ySpans = [], yBase = -1;
  const rulerSize = () => parseFloat(getComputedStyle(root).getPropertyValue("--ruler")) || 0;
  function buildRulers() {
    rulerX.innerHTML = Array.from({ length: Math.ceil(innerWidth / 100) + 1 }, (_, i) => `<span style="left:${i * 100}px">${i * 100}</span>`).join("");
    rulerY.innerHTML = Array.from({ length: Math.ceil(innerHeight / 100) + 3 }, (_, i) => `<span style="top:${i * 100}px">${i * 100}</span>`).join("");
    ySpans = $$("span", rulerY); yBase = -1;
  }
  buildRulers();

  /* ================================================================== NAV, MENU, GRID, THEMES */
  const nav = $("#nav"), burger = $("#burger"), mnav = $("#mnav");
  burger.addEventListener("click", () => {
    const open = mnav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$("a", mnav).forEach((a) => a.addEventListener("click", () => { mnav.classList.remove("is-open"); burger.setAttribute("aria-expanded", false); document.body.style.overflow = ""; }));
  const navLinks = $$(".nav__links a");
  const sio = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) navLinks.forEach((a) => a.classList.toggle("is-on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  navLinks.forEach((a) => { const s = $(a.getAttribute("href")); if (s) sio.observe(s); });

  const gridlay = $("#gridlay"), gridBtn = $("#gridBtn");
  function toggleGrid() {
    const on = gridlay.classList.toggle("is-on");
    gridBtn.setAttribute("aria-pressed", on);
    toast(on ? "Layout grid on · press G to hide" : "Layout grid off");
  }
  gridBtn.addEventListener("click", toggleGrid);

  const THEMES = {
    bauhaus: ["#e63b2e", "#2449e8", "#ffc21a"],
    neon: ["#ff2e88", "#00a8ff", "#c6ff00"],
    earth: ["#c8553d", "#55803a", "#f2c14e"],
    mono: ["#1a1a1a", "#6d6d6d", "#c9c9c9"],
  };
  let theme = "bauhaus";
  function setColors([a, b, c]) {
    root.style.setProperty("--c1", a);
    root.style.setProperty("--c2", b);
    root.style.setProperty("--c3", c);
    root.style.setProperty("--on-c1", lum(a) > 0.42 ? "#111111" : "#ffffff");
    partColors = null; // particles pick up the new colours
  }
  $$(".swatch").forEach((s) => s.addEventListener("click", () => {
    theme = s.dataset.theme;
    setColors(THEMES[theme]);
    $$(".swatch").forEach((x) => x.classList.toggle("is-on", x === s));
    toast(`${s.getAttribute("aria-label")} ✺`);
  }));

  /* ================================================================== HERO: kinetic type + shapes */
  function heroType(t) {
    const idle = !mouseSeen || performance.now() - lastMove > 2600;
    kinChars.forEach((c, i) => {
      let tw, twd, hot = false;
      if (idle || reduce) {
        const s = reduce ? 1 : Math.sin(t / 650 - i * 0.55);
        tw = 560 + s * 240; twd = 88 + s * 12;
      } else {
        const r = c.getBoundingClientRect();
        const d = Math.hypot(mx - (r.left + r.width / 2), my - (r.top + r.height / 2));
        const k = clamp(1 - d / 360);
        const e = k * k * (3 - 2 * k);
        tw = 800 - e * 600; twd = 100 - e * 25; hot = e > 0.55;
      }
      c._w = lerp(c._w, tw, 0.16); c._wd = lerp(c._wd, twd, 0.16);
      c.style.fontVariationSettings = `"wght" ${c._w.toFixed(0)}, "wdth" ${c._wd.toFixed(1)}, "opsz" 96`;
      if (c._hot !== hot) { c._hot = hot; c.classList.toggle("is-hot", hot); }
    });
  }

  const shapes = $$(".shape").map((el) => ({ el, depth: +el.dataset.depth || 1, dx: 0, dy: 0, px: 0, py: 0 }));
  shapes.forEach((s) => {
    let sx, sy, bx, by;
    s.el.addEventListener("pointerdown", (e) => {
      s.el.setPointerCapture(e.pointerId);
      s.el.classList.add("is-drag");
      sx = e.clientX; sy = e.clientY; bx = s.dx; by = s.dy;
    });
    s.el.addEventListener("pointermove", (e) => {
      if (!s.el.classList.contains("is-drag")) return;
      s.dx = bx + e.clientX - sx; s.dy = by + e.clientY - sy;
    });
    const up = () => s.el.classList.remove("is-drag");
    s.el.addEventListener("pointerup", up);
    s.el.addEventListener("pointercancel", up);
  });
  function heroShapes() {
    const nx = mx / innerWidth - 0.5, ny = my / innerHeight - 0.5, y = scrollY;
    shapes.forEach((s) => {
      s.px = lerp(s.px, nx * 50 * s.depth, 0.07);
      s.py = lerp(s.py, ny * 50 * s.depth, 0.07);
      const lift = y * s.depth * 0.45, spin = y * 0.06 * s.depth;
      s.el.style.transform = `translate3d(${(s.px + s.dx).toFixed(1)}px, ${(s.py + s.dy - lift).toFixed(1)}px, 0) rotate(${spin.toFixed(1)}deg)`;
    });
  }

  /* ================================================================== PROCESS: sketch → grid → vector → colour → mockups */
  const proc = $("#process"), artboard = $("#artboard");
  const lyrSketch = $("#lyrSketch"), lyrGrid = $("#lyrGrid"), lyrVec = $("#lyrVec"), anchors = $("#anchors");
  const gdEls = $$(".gd", lyrGrid), vpEls = $$(".vp", lyrVec), skEls = $$(".sk", lyrSketch);
  const fillRect = $("#fillRect"), wordmark = $("#wordmark"), ppal = $("#procPalette");
  const steps = $$("#steps li"), tools = $$("#tools li[data-tool]"), layers = $$("#layers li").reverse();
  const STEP_NAMES = ["Sketch", "Grid & geometry", "Vector", "Colour", "Mockups"];
  const mocks = $$(".mock").map((el, i) => ({ el, from: [[-170, -60, -18, -6], [170, -80, 20, 6], [-150, 120, -14, 4], [160, 120, 16, -5]][i] }));

  // hand-drawn sketch: jittered outlines of the final shapes
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
  function sketchPoly(pts, closed, amp) {
    const out = [];
    const list = closed ? [...pts, pts[0]] : pts;
    for (let i = 0; i < list.length - 1; i++) {
      const [x1, y1] = list[i], [x2, y2] = list[i + 1];
      const n = Math.max(2, Math.round(Math.hypot(x2 - x1, y2 - y1) / 14));
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        out.push([x1 + (x2 - x1) * t + rnd() * amp, y1 + (y2 - y1) * t + rnd() * amp]);
      }
    }
    return "M" + out.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  }
  function sketchCircle(cx, cy, r, amp, turns) {
    const out = [];
    const n = Math.round(48 * turns), a0 = rnd() * 2;
    for (let k = 0; k <= n; k++) {
      const a = a0 + (k / 48) * Math.PI * 2;
      const rr = r + rnd() * amp + Math.sin(a * 3) * amp * 0.4;
      out.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
    }
    return "M" + out.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L");
  }
  skEls[0].setAttribute("d", sketchCircle(160, 215, 101, 5, 1.15));
  skEls[1].setAttribute("d", sketchPoly([[228, 70], [360, 308], [104, 302]], true, 4));
  skEls[2].setAttribute("d", sketchPoly([[236, 222], [338, 228], [334, 324], [242, 318]], true, 4));
  skEls[3].setAttribute("d", sketchCircle(160, 215, 96, 7, 1.05) + sketchPoly([[100, 360], [300, 358]], false, 3));

  let lastStep = -1, lastP = -1;
  function processUpdate() {
    const r = proc.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = clamp(-r.top / Math.max(total, 1));
    if (Math.abs(p - lastP) < 0.0004) return;
    lastP = p;
    const seg = (a, b) => clamp((p - a) / (b - a));

    const s0 = seg(0.02, 0.17);
    skEls.forEach((el, i) => (el.style.strokeDashoffset = 1 - clamp(s0 * 1.4 - i * 0.12)));
    lyrSketch.style.opacity = 1 - seg(0.42, 0.62) * 0.9;

    const s1 = seg(0.2, 0.37);
    gdEls.forEach((el, i) => (el.style.strokeDashoffset = 1 - clamp(s1 * 1.7 - i * 0.07)));
    lyrGrid.style.opacity = 1 - seg(0.7, 0.8);

    const s2 = seg(0.4, 0.55);
    vpEls.forEach((el, i) => (el.style.strokeDashoffset = 1 - clamp(s2 * 1.5 - i * 0.22)));
    anchors.style.opacity = seg(0.5, 0.56) * (1 - seg(0.68, 0.75));
    lyrVec.style.opacity = 1 - seg(0.72, 0.8);

    const s3 = easeInOut(seg(0.6, 0.73));
    fillRect.setAttribute("y", (400 - s3 * 400).toFixed(1));
    wordmark.classList.toggle("is-on", p > 0.7);
    ppal.classList.toggle("is-on", p > 0.63);

    const s4 = easeInOut(seg(0.8, 0.94));
    artboard.style.setProperty("--as", (1 - s4 * 0.42).toFixed(4));
    $("#zoomPct").textContent = Math.round(100 - s4 * 42);
    mocks.forEach((m, i) => {
      const k = easeInOut(clamp(s4 * 1.7 - i * 0.2));
      const [fx, fy, r0, r1] = m.from;
      m.el.style.opacity = k;
      m.el.style.transform = `translate(${((1 - k) * fx).toFixed(1)}px, ${((1 - k) * fy).toFixed(1)}px) rotate(${lerp(r0, r1, k).toFixed(2)}deg) scale(${lerp(0.7, 1, k).toFixed(3)})`;
    });

    $("#procBar").style.width = (p * 100).toFixed(2) + "%";
    const step = Math.min(4, Math.floor(p * 5));
    if (step !== lastStep) {
      lastStep = step;
      steps.forEach((s, i) => s.classList.toggle("is-on", i === step));
      tools.forEach((t, i) => t.classList.toggle("is-on", i === step));
      layers.forEach((l, i) => l.classList.toggle("is-on", i <= step));
      $("#stepNo").textContent = pad2(step + 1);
      $("#stepName").textContent = STEP_NAMES[step];
    }
  }

  /* ================================================================== POSTERS: horizontal pinned slides */
  const posters = $("#posters"), pcards = $$(".poster", ptrack), pbg = $("#postersBg");
  let pExtra = 0, pIdx = -1;
  function sizePosters() {
    pExtra = Math.max(0, ptrack.scrollWidth - innerWidth + rulerSize());
    posters.style.height = innerHeight + pExtra + "px";
  }
  function postersUpdate() {
    const r = posters.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(r.height - innerHeight, 1));
    ptrack.style.transform = `translate3d(${(-p * pExtra).toFixed(1)}px,0,0)`;
    pbg.style.transform = `translate3d(${(-p * innerWidth * 0.6).toFixed(1)}px,-50%,0)`;
    let best = 0, bestD = 1e9;
    pcards.forEach((c, i) => {
      const cr = c.getBoundingClientRect();
      const off = (cr.left + cr.width / 2 - innerWidth / 2) / innerWidth;
      if (Math.abs(off) < bestD) { bestD = Math.abs(off); best = i; }
      const a = Math.min(Math.abs(off), 0.9);
      c.style.transform = `perspective(1200px) translateY(${(a * 50).toFixed(1)}px) rotateY(${(off * -30).toFixed(2)}deg) scale(${(1 - a * 0.16).toFixed(3)})`;
    });
    if (best !== pIdx) { pIdx = best; $("#pIdx").textContent = pad2(best + 1); }
  }

  /* ================================================================== STATEMENT: word fill + morphing shape */
  const stText = $("#statementText"), stItems = [], stMarks = [];
  (function splitWords(node) {
    [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return frag.append(part);
          const s = document.createElement("span");
          s.className = "w"; s.textContent = part;
          frag.append(s); stItems.push(s);
        });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) {
        if (n.classList.contains("ico")) { stItems.push(n); return; }
        const before = stItems.length;
        splitWords(n);
        if (n.tagName === "MARK") { n._first = stItems[before]; stMarks.push(n); }
      }
    });
  })(stText);
  let stLit = -1;
  const statement = $("#statement"), blobPath = $("#blobPath"), blobLine = $("#blobLine");
  const SHAPES = [
    () => 1,
    (a) => 0.74 + 0.26 * Math.cos(5 * a),
    (a) => { const c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); return 0.86 / Math.pow(Math.pow(c, 4) + Math.pow(s, 4), 0.25); },
    (a) => 0.8 + 0.2 * Math.cos(8 * a),
    (a) => 0.86 + 0.1 * Math.sin(3 * a) + 0.05 * Math.cos(7 * a + 1),
  ];
  function blobD(p, t, scale) {
    const seq = clamp(p) * (SHAPES.length - 1);
    const i = Math.min(SHAPES.length - 2, Math.floor(seq));
    const f = easeInOut(seq - i);
    const rot = t * 0.00012 + p * 1.6, N = 180;
    let d = "";
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2;
      const r = lerp(SHAPES[i](a), SHAPES[i + 1](a), f) * 100 * scale * (1 + 0.015 * Math.sin(t / 500 + k * 0.3));
      d += (k ? "L" : "M") + (Math.cos(a + rot) * r).toFixed(1) + " " + (Math.sin(a + rot) * r).toFixed(1);
    }
    return d + "Z";
  }
  function statementUpdate(t) {
    const r = stText.getBoundingClientRect();
    const p = clamp((innerHeight * 0.82 - r.top) / (r.height + innerHeight * 0.3));
    const n = Math.floor(p * stItems.length * 1.04);
    if (n !== stLit) {
      stLit = n;
      stItems.forEach((w, i) => w.classList.toggle("is-lit", i < n));
      stMarks.forEach((m) => m.classList.toggle("is-lit", m._first && m._first.classList.contains("is-lit")));
    }
    const sr = statement.getBoundingClientRect();
    const sp = clamp((innerHeight - sr.top) / (sr.height + innerHeight));
    blobPath.setAttribute("d", blobD(sp, reduce ? 0 : t, 1));
    blobLine.setAttribute("d", blobD(sp, reduce ? 0 : t * 0.7, 1.12));
  }

  /* ================================================================== SERVICES: fill from where the mouse enters */
  $$(".svc").forEach((c) => {
    const at = (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--ox", ((e.clientX - r.left) / r.width) * 100 + "%");
      c.style.setProperty("--oy", ((e.clientY - r.top) / r.height) * 100 + "%");
    };
    c.addEventListener("pointerenter", (e) => { at(e); c.classList.add("is-hover"); });
    c.addEventListener("pointerleave", (e) => { at(e); c.classList.remove("is-hover"); });
  });

  /* ================================================================== PALETTE LAB */
  const labCols = $("#labCols");
  const LAB_NAMES = ["Primary", "Secondary", "Accent", "Light", "Dark"];
  const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const cols = ["#e63b2e", "#2449e8", "#ffc21a", "#f2efe8", "#111111"].map((hex) => ({ hex, locked: false }));
  labCols.innerHTML = cols.map((c, i) => `
    <div class="lcol" style="--k:${i}" role="button" tabindex="0" data-i="${i}">
      <button class="lcol__lock" aria-pressed="false" aria-label="Lock ${LAB_NAMES[i]} colour">${LOCK}</button>
      <span class="lcol__hex"></span><span class="lcol__name">${LAB_NAMES[i]}</span>
    </div>`).join("");
  const colEls = $$(".lcol", labCols);
  function hsl2hex(h, s, l) {
    s /= 100; l /= 100;
    const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
    return "#" + [f(0), f(8), f(4)].map((x) => x.toString(16).padStart(2, "0")).join("");
  }
  function lum(hex) {
    const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function renderLab() {
    colEls.forEach((el, i) => {
      const c = cols[i];
      el.style.setProperty("--bg", c.hex);
      el.style.setProperty("--fg", lum(c.hex) > 0.42 ? "#111111" : "#ffffff");
      $(".lcol__hex", el).textContent = c.hex;
      el.setAttribute("aria-label", `${LAB_NAMES[i]} colour ${c.hex}, click to copy`);
      el.classList.toggle("is-locked", c.locked);
      $(".lcol__lock", el).setAttribute("aria-pressed", c.locked);
    });
  }
  function generate() {
    const R = Math.random, h = R() * 360;
    const MODES = { Analogous: [0, 32, -32, 16, 0], Triadic: [0, 120, 240, 0, 0], Complementary: [0, 180, 20, 180, 0], "Split complementary": [0, 150, 210, 0, 0], Tetradic: [0, 90, 180, 270, 0] };
    const names = Object.keys(MODES), mode = names[Math.floor(R() * names.length)], o = MODES[mode];
    const hsl = [[o[0], 70 + R() * 25, 48 + R() * 8], [o[1], 60 + R() * 30, 42 + R() * 14], [o[2], 75 + R() * 25, 55 + R() * 10], [o[3], 25 + R() * 25, 91 + R() * 5], [o[4], 20 + R() * 25, 9 + R() * 6]];
    cols.forEach((c, i) => { if (!c.locked) c.hex = hsl2hex((((h + hsl[i][0]) % 360) + 360) % 360, hsl[i][1], hsl[i][2]); });
    $("#labMode").textContent = mode + " palette";
    renderLab();
  }
  function copyHex(hex) {
    const done = () => toast(`Copied ${hex}`);
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(hex).then(done, () => toast(hex));
    else toast(hex);
  }
  labCols.addEventListener("click", (e) => {
    const col = e.target.closest(".lcol");
    if (!col) return;
    const c = cols[+col.dataset.i];
    if (e.target.closest(".lcol__lock")) { c.locked = !c.locked; renderLab(); return; }
    copyHex(c.hex);
  });
  labCols.addEventListener("keydown", (e) => {
    const col = e.target.closest(".lcol");
    if (col && e.target === col && e.key === "Enter") copyHex(cols[+col.dataset.i].hex);
  });
  $("#labGen").addEventListener("click", generate);
  $("#labApply").addEventListener("click", () => {
    setColors([cols[0].hex, cols[1].hex, cols[2].hex]);
    $$(".swatch").forEach((x) => x.classList.remove("is-on"));
    toast("Site painted with your palette ✺");
  });
  $("#labReset").addEventListener("click", () => {
    setColors(THEMES[theme]);
    $$(".swatch").forEach((x) => x.classList.toggle("is-on", x.dataset.theme === theme));
    toast("Colours reset");
  });
  renderLab();

  /* ================================================================== KEYBOARD */
  addEventListener("keydown", (e) => {
    const tg = e.target instanceof Element ? e.target : document.body;
    if (tg.closest("input, textarea, select, [contenteditable]") || e.metaKey || e.ctrlKey || e.altKey) return;
    if ($("dialog[open]")) return;
    if (e.key === "g" || e.key === "G") toggleGrid();
    if ((e.code === "Space" || e.key === " ") && vis.lab && !tg.closest("button, a, [role=button]")) { e.preventDefault(); generate(); }
  });

  /* ================================================================== CONTACT: particle text */
  const tcv = $("#talkCanvas"), tctx = tcv.getContext("2d");
  let parts = [], groups = [[], [], [], []], tW = 0, tH = 0, tBuilt = false, partColors = null, pSize = 3;
  async function buildParticles() {
    try { await document.fonts.load('800 120px "Bricolage Grotesque"'); } catch (_) { /* fall back to system font */ }
    const dpr = Math.min(2, devicePixelRatio || 1);
    const r = tcv.getBoundingClientRect();
    tW = Math.floor(r.width); tH = Math.floor(r.height);
    if (!tW || !tH) return;
    tcv.width = tW * dpr; tcv.height = tH * dpr;
    tctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const off = document.createElement("canvas");
    off.width = tW; off.height = tH;
    const o = off.getContext("2d", { willReadFrequently: true });
    const text = tcv.dataset.text || "LET'S TALK";
    let fs = tH * 0.66;
    const setFont = () => (o.font = `800 ${fs}px "Bricolage Grotesque", system-ui, sans-serif`);
    setFont();
    while (o.measureText(text).width > tW * 0.92 && fs > 20) { fs -= 4; setFont(); }
    o.textAlign = "center"; o.textBaseline = "middle"; o.fillStyle = "#000";
    o.fillText(text, tW / 2, tH * 0.54);
    const data = o.getImageData(0, 0, tW, tH).data;
    const gap = tW < 700 ? 4 : 6;
    pSize = gap * 0.72;
    parts = []; groups = [[], [], [], []];
    for (let y = 0; y < tH; y += gap) {
      for (let x = 0; x < tW; x += gap) {
        if (data[(y * tW + x) * 4 + 3] > 140) {
          const p = { tx: x, ty: y, x: reduce ? x : Math.random() * tW, y: reduce ? y : tH + Math.random() * tH, vx: 0, vy: 0 };
          parts.push(p);
          groups[Math.random() < 0.55 ? 3 : Math.floor(Math.random() * 3)].push(p);
        }
      }
    }
    tBuilt = true;
  }
  function readColors() {
    const cs = getComputedStyle(root);
    partColors = [cs.getPropertyValue("--c1").trim(), cs.getPropertyValue("--c2").trim(), cs.getPropertyValue("--c3").trim(), "#f2efe8"];
  }
  function particles() {
    if (!tBuilt) return;
    if (!partColors) readColors();
    const r = tcv.getBoundingClientRect();
    const lx = mx - r.left, ly = my - r.top, R = tW < 700 ? 60 : 95, R2 = R * R;
    tctx.clearRect(0, 0, tW, tH);
    groups.forEach((g, gi) => {
      tctx.fillStyle = partColors[gi];
      for (const p of g) {
        p.vx += (p.tx - p.x) * 0.045; p.vy += (p.ty - p.y) * 0.045;
        const dx = p.x - lx, dy = p.y - ly, d2 = dx * dx + dy * dy;
        if (d2 < R2) { const d = Math.sqrt(d2) || 1, f = ((R - d) / R) * 7; p.vx += (dx / d) * f; p.vy += (dy / d) * f; }
        p.vx *= 0.82; p.vy *= 0.82; p.x += p.vx; p.y += p.vy;
        tctx.fillRect(p.x, p.y, pSize, pSize);
      }
    });
  }
  tcv.addEventListener("click", () => parts.forEach((p) => { p.vx += (Math.random() - 0.5) * 60; p.vy += (Math.random() - 0.5) * 60; }));

  /* ================================================================== LIGHTBOX */
  const lb = $("#lb"), lbTrack = $("#lbTrack"), lbDots = $("#lbDots");
  let lbN = 0, lbI = 0;
  function openLB({ images, title, cat, year, role, tools: tl, desc }) {
    lbN = images.length; lbI = 0;
    lbTrack.innerHTML = images.map((src, i) => `<div class="lb__slide"><img src="${esc(src)}" alt="${esc(title)} — image ${i + 1}" draggable="false"></div>`).join("");
    lbDots.innerHTML = images.map((_, i) => `<button aria-label="Image ${i + 1}" data-i="${i}"></button>`).join("");
    $("#lbCat").textContent = cat || "";
    $("#lbTitle").textContent = title || "";
    $("#lbDesc").textContent = desc || "";
    $("#lbYear").textContent = year || "—";
    $("#lbRole").textContent = role || "—";
    $("#lbTools").textContent = tl || "—";
    $("#lbTotal").textContent = pad2(lbN);
    lb.classList.toggle("is-single", lbN < 2);
    goLB(0, true);
    lb.showModal();
    document.body.style.overflow = "hidden";
  }
  function goLB(i, instant) {
    lbI = (i + lbN) % lbN;
    if (instant) lbTrack.style.transition = "none";
    lbTrack.style.transform = `translateX(${-lbI * 100}%)`;
    if (instant) { void lbTrack.offsetWidth; lbTrack.style.transition = ""; }
    $$("button", lbDots).forEach((b, k) => b.classList.toggle("is-on", k === lbI));
    $("#lbIdx").textContent = pad2(lbI + 1);
  }
  $("#lbPrev").addEventListener("click", () => goLB(lbI - 1));
  $("#lbNext").addEventListener("click", () => goLB(lbI + 1));
  lbDots.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) goLB(+b.dataset.i); });
  $("#lbClose").addEventListener("click", () => lb.close());
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener("close", () => (document.body.style.overflow = ""));
  lb.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") goLB(lbI + 1);
    if (e.key === "ArrowLeft") goLB(lbI - 1);
  });
  let swipeX = null;
  $("#lbStage").addEventListener("pointerdown", (e) => (swipeX = e.clientX));
  $("#lbStage").addEventListener("pointerup", (e) => {
    if (swipeX === null) return;
    const dx = e.clientX - swipeX; swipeX = null;
    if (Math.abs(dx) > 50 && lbN > 1) goLB(lbI + (dx < 0 ? 1 : -1));
  });

  function openFrom(el) {
    if (el.classList.contains("wcard")) {
      const p = D.projects[+el.dataset.i];
      openLB({ ...p, cat: catName(p.cat) });
    } else if (el.classList.contains("poster")) {
      const p = D.posters[+el.dataset.p];
      openLB({ images: p.images || [p.img], title: p.title, cat: "Poster", year: p.year, role: p.role || "Poster design", tools: p.tools, desc: p.desc || "" });
    }
  }
  document.addEventListener("click", (e) => { const el = e.target.closest(".wcard, .poster"); if (el) openFrom(el); });
  document.addEventListener("keydown", (e) => {
    const el = e.target instanceof Element && e.target.closest(".wcard, .poster");
    if (el && e.target === el && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openFrom(el); }
  });

  $("#toTop").addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));

  /* ================================================================== RESIZE */
  let rT;
  function onResize() {
    buildRulers();
    marquees.forEach((m) => (m.half = m.t.scrollWidth / 2));
    sizePosters();
    lastP = -1; lastStep = -1;
    if (tBuilt) buildParticles();
  }
  addEventListener("resize", () => { clearTimeout(rT); rT = setTimeout(onResize, 150); });
  sizePosters();
  addEventListener("load", () => { sizePosters(); marquees.forEach((m) => (m.half = m.t.scrollWidth / 2)); });

  /* ================================================================== MAIN LOOP */
  const xbands = $("#xbands");
  let lastY = scrollY, vel = 0, dir = 1, navY = 0, lastXY = "";
  function loop(t) {
    const y = scrollY, dy = y - lastY;
    lastY = y;
    vel = lerp(vel, dy, 0.18);
    if (Math.abs(dy) > 0.5) dir = dy > 0 ? 1 : -1;

    // cursor + rulers
    if (fine) {
      cx = lerp(cx, mx, 0.5); cy = lerp(cy, my, 0.5);
      cursor.style.transform = `translate3d(${cx.toFixed(1)}px,${cy.toFixed(1)}px,0)`;
      const xy = `X ${Math.round(mx - rulerSize())} · Y ${Math.round(my + y)}`;
      if (xy !== lastXY) { lastXY = xy; cxy.textContent = xy; }
      const rs = rulerSize();
      if (rs) {
        markX.style.transform = `translateX(${mx - rs}px)`;
        markY.style.transform = `translateY(${my - rs}px)`;
        const base = Math.floor(y / 100) * 100;
        rulerY.style.transform = `translateY(${-(y % 100)}px)`;
        if (base !== yBase) { yBase = base; ySpans.forEach((s, i) => (s.textContent = base + i * 100)); }
      }
    }

    // nav: hide on the way down, show on the way up; page % like a zoom readout
    if (Math.abs(y - navY) > 8) { nav.classList.toggle("is-hidden", y > navY && y > 500 && !mnav.classList.contains("is-open")); navY = y; }
    const max = document.documentElement.scrollHeight - innerHeight;
    $("#navPct").textContent = Math.round((y / Math.max(max, 1)) * 100);

    // marquees react to scroll speed and direction
    if (!reduce) {
      const speed = 0.7 + Math.min(Math.abs(vel) * 0.12, 9);
      marquees.forEach((m) => {
        m.x -= speed * m.dir * dir;
        if (m.x <= -m.half) m.x += m.half;
        if (m.x > 0) m.x -= m.half;
        m.t.style.transform = `translate3d(${m.x.toFixed(1)}px,0,0)`;
      });
      xbands.style.setProperty("--sk", clamp(vel * -0.25, -10, 10).toFixed(2) + "deg");
    }

    if (vis.hero) { heroType(t); heroShapes(); }
    if (vis.process) processUpdate();
    if (vis.posters) postersUpdate();
    if (vis.statement) statementUpdate(t);
    if (vis.talkCanvas) { if (!tBuilt) { tBuilt = true; buildParticles(); } else particles(); }

    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
