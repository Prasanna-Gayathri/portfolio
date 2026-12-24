/* ===== EDIT ME ===== */
const CURRENT_CGPA = "8.58";
const SITE_CONFIG = {
  cgpa: CURRENT_CGPA,
  sgpa: "10.0",                       // latest semester GPA
  role: "Software Engineer Trainee (IT Innovation)",
  company: "Page Industries, Bangalore",
  PAPER_STATUS: "Under Review — Final Stage (Peer Review)", // later: "Published"
  PAPER_DOI: "",                       // e.g. "10.3389/xxxx"
  // add co-authors in journal order
  PAPER_CITATION: "Prasanna Gayathri T S. SafeScan. Manuscript under review, Frontiers.",
  email: "prasannag9004@gmail.com",
  linkedin: "https://linkedin.com/in/prasanna-gayathri-518b702a1",
  github: "https://github.com/Prasanna-Gayathri"
};

document.addEventListener("DOMContentLoaded", () => {
  const C = SITE_CONFIG, root = document.documentElement;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const theme = () => root.dataset.theme;

  /* config into page */
  $$("[data-cfg]").forEach(e => e.textContent = C[e.dataset.cfg]);
  $("#status").textContent = C.PAPER_STATUS;
  if (C.PAPER_DOI) { $("#doi").href = "https://doi.org/" + C.PAPER_DOI; $("#doi").hidden = false; }
  $$('a[href^="mailto:"]').forEach(a => { a.href = "mailto:" + C.email; a.querySelector(".v").textContent = C.email; });
  $$('a[href*="linkedin.com"]').forEach(a => a.href = C.linkedin);
  $$('.contact-card[href*="github.com"]').forEach(a => a.href = C.github);

  /* scroll reveal + lightbox (from your original script) */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: .1 });
  $$(".project,.entry,.honor,.club-card,.tl-item,.gallery-item,.signal").forEach(e => { e.classList.add("reveal"); io.observe(e); });
  const box = document.createElement("div"); box.className = "lightbox-overlay";
  box.innerHTML = '<button class="lightbox-close">Close ✕</button><img alt="">'; document.body.append(box);
  const shut = () => { box.classList.remove("open"); document.body.style.overflow = ""; };
  $$("img.zoomable").forEach(i => { i.tabIndex = 0;
    const open = () => { const m = box.querySelector("img"); m.src = i.src; m.alt = i.alt; box.classList.add("open"); document.body.style.overflow = "hidden"; };
    i.onclick = open; i.onkeydown = e => e.key === "Enter" && open(); });
  box.onclick = shut; addEventListener("keydown", e => e.key === "Escape" && shut());

  /* map: pan, zoom, landmarks */
  const svg = $(".mapbox svg"), pins = $$(".pin"), HOME = [0, 0, 1000, 500];
  let view = [...HOME], anim;
  const draw = () => svg.setAttribute("viewBox", view.join(" "));
  const toSvg = (x, y) => new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
  function zoom(f, p) {
    cancelAnimationFrame(anim);
    const w = Math.min(1400, Math.max(250, view[2] * f)); f = w / view[2];
    p = p || { x: view[0] + view[2] / 2, y: view[1] + view[3] / 2 };
    view = [p.x - (p.x - view[0]) * f, p.y - (p.y - view[1]) * f, w, view[3] * f]; draw();
  }
  function tween(to, done) {
    cancelAnimationFrame(anim);
    const from = [...view], t0 = performance.now(), dur = reduced ? 1 : 650;
    (function step(t) {
      const k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - (1 - k) ** 3;
      view = from.map((v, i) => v + (to[i] - v) * e); draw();
      if (k < 1) anim = requestAnimationFrame(step); else done && done();
    })(t0);
  }
  $$(".zoom button").forEach(b => b.onclick = () => +b.dataset.z ? zoom(+b.dataset.z) : tween(HOME));
  svg.addEventListener("wheel", e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.12 : .89, toSvg(e.clientX, e.clientY)); }, { passive: false });
  const pts = new Map(); let moved = 0;
  svg.onpointerdown = e => { if (!pts.size) moved = 0; pts.set(e.pointerId, e); };
  svg.onpointermove = e => {
    const old = pts.get(e.pointerId); if (!old) return;
    const other = [...pts.values()].find(p => p.pointerId !== e.pointerId);
    moved += Math.hypot(e.clientX - old.clientX, e.clientY - old.clientY);
    if (moved > 6) svg.setPointerCapture(e.pointerId);
    if (other) {
      const a = Math.hypot(old.clientX - other.clientX, old.clientY - other.clientY), b = Math.hypot(e.clientX - other.clientX, e.clientY - other.clientY);
      if (b) zoom(a / b, toSvg((e.clientX + other.clientX) / 2, (e.clientY + other.clientY) / 2));
    } else if (moved > 6) {
      const p = toSvg(old.clientX, old.clientY), q = toSvg(e.clientX, e.clientY);
      view[0] += p.x - q.x; view[1] += p.y - q.y; draw();
    }
    pts.set(e.pointerId, e);
  };
  ["pointerup", "pointercancel"].forEach(n => addEventListener(n, e => pts.delete(e.pointerId)));
  const go = id => document.getElementById(id).scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  pins.forEach(p => {
    const open = () => { setActive(p.dataset.to); tween([p.dataset.x - 180, p.dataset.y - 90, 360, 180], () => go(p.dataset.to)); };
    p.onclick = () => moved <= 6 && open();
    p.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
  });

  /* traveller walks the dashed route */
  const route = $("#route"), trav = $("#traveller");
  const stops = [0]; pins.slice(1).forEach((p, i) => stops.push(stops[i] + Math.hypot(p.dataset.x - pins[i].dataset.x, p.dataset.y - pins[i].dataset.y)));
  let at = 0, walk, active;
  const place = () => { const p = route.getPointAtLength(at); trav.setAttribute("x", p.x); trav.setAttribute("y", p.y - 24); };
  function setActive(id) {
    const n = pins.findIndex(p => p.dataset.to === id); if (n < 0 || id === active) return; active = id;
    pins.forEach((p, i) => p.classList.toggle("active", i === n));
    $$(".pills a").forEach(a => a.classList.toggle("current", a.hash === "#" + id));
    cancelAnimationFrame(walk);
    (function step() { at += (stops[n] - at) * (reduced ? 1 : .06); place(); if (Math.abs(stops[n] - at) > 1) walk = requestAnimationFrame(step); })();
  }
  const sections = pins.map(p => document.getElementById(p.dataset.to));
  function onScroll() {
    const max = root.scrollHeight - innerHeight;
    $(".trail i").style.width = (max ? scrollY / max * 100 : 0) + "%";
    let id = "home"; sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .4) id = s.id; });
    if (max > 0 && scrollY >= max - 4) id = "contact";
    setActive(id);
  }
  addEventListener("scroll", onScroll, { passive: true }); place(); onScroll();

  /* nav, filters */
  const menu = $("#menu"), nav = $(".pills");
  menu.onclick = () => menu.setAttribute("aria-expanded", nav.classList.toggle("open"));
  $$(".pills a").forEach(a => a.onclick = () => { nav.classList.remove("open"); menu.setAttribute("aria-expanded", false); tween(HOME); });
  const filters = $$(".filters button");
  filters.forEach(b => b.onclick = () => {
    filters.forEach(x => x.setAttribute("aria-pressed", x === b));
    $$("#projects .project").forEach(p => p.hidden = !!b.dataset.f && !p.dataset.cat.split(" ").includes(b.dataset.f));
  }); filters[0].setAttribute("aria-pressed", true);

  /* owl post + citation */
  let timer;
  const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(timer); timer = setTimeout(() => t.classList.remove("show"), 2600); };
  const copy = (text, ok) => Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(() => toast(ok), () => toast(text));
  $("#owlbtn").onclick = () => { const o = $("#owl"); o.classList.remove("fly"); void o.offsetWidth; o.classList.add("fly"); copy(C.email, "Owl dispatched! Email copied"); };
  $("#cite").onclick = () => copy(C.PAPER_CITATION + (C.PAPER_DOI ? " https://doi.org/" + C.PAPER_DOI : ""), "Citation copied");

  /* sky: stars, motes, comets */
  const cv = document.createElement("canvas"); cv.id = "sky"; document.body.prepend(cv);
  const cx = cv.getContext("2d"); let W, H, stars, comet;
  function size() { W = cv.width = innerWidth; H = cv.height = innerHeight;
    stars = Array.from({ length: Math.min(140, W * H / 9000 | 0) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: .4 + Math.random() * 1.4, p: Math.random() * 6.28 })); }
  function frame(t = 0) {
    const m = theme(), night = m === "campfire" || m === "starlight";
    cx.clearRect(0, 0, W, H);
    if (m !== "minimal") {
      const col = { daylight: "200,140,50", campfire: "244,184,96", starlight: "138,209,255" }[m];
      stars.forEach(s => {
        if (m === "daylight" && !reduced) s.y = s.y < 0 ? H : s.y - .12;
        cx.fillStyle = `rgba(${col},${.25 + .5 * (Math.sin(t / 800 + s.p) + 1) / 2})`;
        cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.28); cx.fill();
      });
      if (night && !reduced) {
        if (!comet && Math.random() < .004) comet = { x: Math.random() * W, y: Math.random() * H * .4, l: 0 };
        if (comet) {
          const g = cx.createLinearGradient(comet.x, comet.y, comet.x - 90, comet.y - 45);
          g.addColorStop(0, `rgb(${col})`); g.addColorStop(1, `rgba(${col},0)`);
          cx.strokeStyle = g; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(comet.x, comet.y); cx.lineTo(comet.x - 90, comet.y - 45); cx.stroke();
          comet.x += 9; comet.y += 4.5; if (++comet.l > 70) comet = null;
        }
      }
    }
    if (!reduced) requestAnimationFrame(frame);
  }

  /* theme switcher */
  function setTheme(t) {
    root.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {}
    $$(".themes button").forEach(b => b.setAttribute("aria-pressed", b.dataset.set === t));
    trav.textContent = { daylight: "🥾", campfire: "🏮", starlight: "⛵", minimal: "●" }[t];
    if (reduced && stars) frame();
  }
  $$(".themes button").forEach(b => b.onclick = () => setTheme(b.dataset.set));
  setTheme(["daylight", "campfire", "starlight", "minimal"].includes(theme()) ? theme() : "daylight");
  size(); addEventListener("resize", () => { size(); if (reduced) frame(); }); frame();

  /* floating candles (shown in Campfire) */
  const layer = document.createElement("div"); layer.className = "candle-layer";
  [[5, 150], [17, 240], [33, 130], [62, 190], [76, 130], [88, 240], [95, 160]].forEach(([x, y], i) =>
    layer.insertAdjacentHTML("beforeend", `<div class="candle" style="left:${x}%;top:${y}px;animation-delay:${-i * .9}s"><i class="flame"></i><i class="wax"></i></div>`));
  $(".page").prepend(layer);

  /* cursor sparkle trail */
  let last = 0;
  if (!reduced && matchMedia("(pointer: fine)").matches) addEventListener("mousemove", e => {
    if (theme() === "minimal" || Date.now() - last < 50) return; last = Date.now();
    const s = document.createElement("span"); s.className = "spark"; s.textContent = "✦";
    s.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;font-size:${8 + Math.random() * 10}px;--dx:${Math.random() * 44 - 22}px`;
    document.body.append(s); setTimeout(() => s.remove(), 900);
  });
});
