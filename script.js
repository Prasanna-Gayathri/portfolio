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
const C = SITE_CONFIG, root = document.documentElement, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches, theme = () => root.dataset.theme;
/* config into page */
  $$("[data-cfg]").forEach(e => e.textContent = C[e.dataset.cfg]);
  if ($("#status")) { $("#status").textContent = C.PAPER_STATUS; if (C.PAPER_DOI) { $("#doi").href = "https://doi.org/" + C.PAPER_DOI; $("#doi").hidden = false; } }
const box = document.createElement("div"); box.className = "lightbox-overlay";
  box.innerHTML = '<button class="lightbox-close">Close ✕</button><img alt="">'; document.body.append(box);
  const shut = () => { box.classList.remove("open"); document.body.style.overflow = ""; };
  $$("img.zoomable").forEach(i => { i.tabIndex = 0;
    const open = () => { const m = box.querySelector("img"); m.src = i.src; m.alt = i.alt; box.classList.add("open"); document.body.style.overflow = "hidden"; };
    i.onclick = open; i.onkeydown = e => e.key === "Enter" && open(); });
  box.onclick = shut; addEventListener("keydown", e => e.key === "Escape" && shut());

  if ($(".mapbox")) {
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
  const go = id => location.href = id + ".html";
  pins.forEach(p => {
    const open = () => { tween([p.dataset.x - 180, p.dataset.y - 90, 360, 180], () => go(p.dataset.to)); };
    p.onclick = () => moved <= 6 && open();
    p.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); } };
  });

  if (reduced) $(".walker").remove();
}

/* tabs: one panel at a time instead of scrolling */
$$("[data-tabs]").forEach(el => {
  const kids = [...el.children], bar = document.createElement("div"); bar.className = "filters";
  const show = i => kids.forEach((k, j) => { k.hidden = i !== j; bar.children[j].setAttribute("aria-pressed", i === j); });
  kids.forEach((k, i) => { const b = document.createElement("button"); b.textContent = k.querySelector(".project-name, h2").textContent; b.onclick = () => show(i); bar.append(b); });
  el.before(bar); show(0);
});
/* owl post + citation */
  let timer;
  const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("show"); clearTimeout(timer); timer = setTimeout(() => t.classList.remove("show"), 2600); };
  const copy = (text, ok) => Promise.resolve().then(() => navigator.clipboard.writeText(text)).then(() => toast(ok), () => toast(text));
  if ($("#owlbtn")) $("#owlbtn").onclick = () => { const o = $("#owl"); o.classList.remove("fly"); void o.offsetWidth; o.classList.add("fly"); copy(C.email, "Owl dispatched! Email copied"); };
if ($("#cite")) $("#cite").onclick = () => copy(C.PAPER_CITATION + (C.PAPER_DOI ? " https://doi.org/" + C.PAPER_DOI : ""), "Citation copied");

/* owl on the perch: hoots, then asks */
$("#perch").onclick = () => {
  try { const a = new AudioContext();
    [0, .45].forEach(d => { const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + d;
      o.frequency.setValueAtTime(420, t); o.frequency.exponentialRampToValueAtTime(330, t + .3);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.2, t + .06); g.gain.linearRampToValueAtTime(0, t + .35);
      o.connect(g).connect(a.destination); o.start(t); o.stop(t + .4); });
  } catch (e) {}
  $("#ask").showModal();
};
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
        if (!comet && Math.random() < .015) comet = { x: Math.random() * W, y: Math.random() * H * .4, l: 0 };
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

  
let base = "daylight"; try { base = localStorage.getItem("base") || base; } catch (e) {}
function setTheme(t) {
  root.dataset.theme = t; if (t !== "minimal") base = t;
  try { localStorage.setItem("theme", t); localStorage.setItem("base", base); } catch (e) {}
  $("#night").textContent = base === "daylight" ? "☾ Night" : "☀ Day";
  $("#min").setAttribute("aria-pressed", t === "minimal");
  if (reduced && stars) frame();
}
$("#night").onclick = () => setTheme(base === "daylight" ? "campfire" : "daylight");
$("#min").onclick = () => setTheme(theme() === "minimal" ? base : "minimal");
if (theme() !== "minimal") base = theme(); setTheme(theme());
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
