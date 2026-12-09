/* =========================================================
   Nikkah invitation · Mohammed Ansib & Shana Binu
   Edit the details below — everything else updates itself.
   ========================================================= */
const CONFIG = {
  start: "2026-12-24T10:00:00+05:30",  // date + time of the Nikkah (used for countdown & calendar)
  durationHours: 3,
  timeLabel: "10:00 AM onwards", // e.g. "11:00 AM onwards" — leave "" to show "Time to be shared soon"
  venueName: "Kalathingal Auditorium",  // e.g. "Al-Noor Convention Centre"
  venueAddress: "Eriyad, Wandoor",  // e.g. "MG Road, Kochi, Kerala"
  mapUrl: "https://share.google/5v6b6uTyKvC4Wc8K7",  // Google Maps share link — button hides when empty
  musicUrl: "assets/song.mp3",  // background song — the music button hides itself if the file is missing
  musicStart: 25,  // seconds — the song starts (and loops back) from here
  rsvpWhatsApp: "",                    // e.g. "919876543210" (country code, no +). Leave "" for on-page reply only
};

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true }); // address-bar show/hide must not jolt animations
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
scrollTo(0, 0);
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- helpers ---------- */
function splitWords(el) {
  const nodes = [...el.childNodes];
  el.textContent = "";
  nodes.forEach((n) => {
    if (n.nodeType === 3) {
      n.textContent.split(/(\s+)/).forEach((t) => {
        if (!t) return;
        if (/^\s+$/.test(t)) el.appendChild(document.createTextNode(" "));
        else { const s = document.createElement("span"); s.className = "w"; s.textContent = t; el.appendChild(s); }
      });
    } else { n.classList.add("w"); el.appendChild(n); }
  });
  return $$(".w", el);
}
function splitChars(el) {
  const words = el.textContent.trim().split(/\s+/); el.textContent = "";
  const chars = [];
  words.forEach((w, i) => {
    const wrap = document.createElement("span"); wrap.className = "cw";
    [...w].forEach((ch) => { const s = document.createElement("span"); s.className = "c"; s.textContent = ch; wrap.appendChild(s); chars.push(s); });
    el.appendChild(wrap);
    if (i < words.length - 1) el.appendChild(document.createTextNode(" "));
  });
  return chars;
}
function heartBurst(x, y, n = 14, colors = ["#7a1f2b", "#b8893b", "#a83246"]) {
  const fx = $("#fx");
  for (let i = 0; i < n; i++) {
    const h = document.createElement("span");
    h.className = "fx-heart"; h.textContent = "♥";
    h.style.color = colors[i % colors.length];
    fx.appendChild(h);
    const a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 110;
    gsap.fromTo(h, { x, y, xPercent: -50, yPercent: -50, scale: 0, rotation: 0 },
      { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - 40, scale: 0.6 + Math.random() * 0.9,
        rotation: gsap.utils.random(-90, 90), duration: 1.3 + Math.random() * 0.6, ease: "power3.out" });
    gsap.to(h, { opacity: 0, duration: 0.6, delay: 0.9 + Math.random() * 0.5, onComplete: () => h.remove() });
  }
}

/* ---------- tap anywhere: petals burst out, then flutter down ---------- */
const PETAL_TONES = [["#b8394b", "#6e1423"], ["#9e2638", "#5e0c1b"], ["#8a1c2c", "#4a0814"], ["#d9a5a0", "#9e4a55"]];
function petalBurst(x, y, n = 9) {
  const fx = $("#fx");
  if (fx.childElementCount > 90) return; // keep rapid tapping cheap
  for (let i = 0; i < n; i++) {
    const p = document.createElement("span");
    const [c1, c2] = PETAL_TONES[(Math.random() * PETAL_TONES.length) | 0];
    p.className = "fx-petal";
    p.style.background = `linear-gradient(135deg, ${c1}, ${c2})`;
    fx.appendChild(p);
    const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.6; // mostly upward fan
    const d = 50 + Math.random() * 90, s = 0.6 + Math.random() * 0.8;
    const bx = x + Math.cos(a) * d, by = y + Math.sin(a) * d;
    const fall = 140 + Math.random() * 160, drift = gsap.utils.random(-60, 60);
    gsap.set(p, { x, y, xPercent: -50, yPercent: -50, scale: 0, rotation: Math.random() * 360 });
    gsap.timeline({ onComplete: () => p.remove() })
      .to(p, { x: bx, y: by, scale: s, rotation: "+=" + gsap.utils.random(-180, 180), duration: 0.55, ease: "power3.out" })
      .to(p, { y: by + fall, duration: 1.8 + Math.random(), ease: "sine.in" }, 0.55)
      .to(p, { x: bx + drift, rotation: "+=" + gsap.utils.random(-240, 240), rotationX: gsap.utils.random(-160, 160), duration: 1.8 + Math.random(), ease: "sine.inOut" }, 0.55)
      .to(p, { opacity: 0, duration: 0.7 }, ">-0.8");
  }
}
addEventListener("pointerdown", (e) => {
  if (document.body.classList.contains("locked") || reduce) return;          // not on the sealed cover
  if (e.target.closest("#scratch-canvas, button, a")) return;                // those have their own feedback
  petalBurst(e.clientX, e.clientY);
}, { passive: true });

/* ---------- details from CONFIG ---------- */
(function fillDetails() {
  $("#ev-time").textContent = CONFIG.timeLabel || "Time to be shared soon";
  $("#ev-venue").textContent = CONFIG.venueName || "Venue details to follow";
  $("#ev-addr").textContent = CONFIG.venueAddress || "";
  const map = $("#map-btn");
  if (CONFIG.mapUrl) map.href = CONFIG.mapUrl; else map.hidden = true;

  const s = new Date(CONFIG.start), e = new Date(s.getTime() + CONFIG.durationHours * 3600e3);
  const f = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: "Nikkah · Ansib & Shana",
    dates: `${f(s)}/${f(e)}`,
    details: "Join us for the Nikkah of Mohammed Ansib & Shana Binu. May Allah bless this union.",
    location: [CONFIG.venueName, CONFIG.venueAddress].filter(Boolean).join(", "),
  });
  $("#cal-btn").href = "https://calendar.google.com/calendar/render?" + q;
})();

/* ---------- build door faces ---------- */
const tpl = $("#face-tpl");
$$(".door .face").forEach((f) => f.appendChild(tpl.content.cloneNode(true)));

/* =========================================================
   PETALS (canvas)
   ========================================================= */
const Petals = (() => {
  const c = $("#petals"), ctx = c.getContext("2d");
  let W, H, dpr, list = [], running = false, raf;
  const cols = [["#9e2638", "#5e0c1b"], ["#b8394b", "#6e1423"], ["#8a1c2c", "#4a0814"], ["#d9a5a0", "#9e4a55"]];
  function size() { dpr = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function mk(initial) {
    const s = 5 + Math.random() * 8;
    return { x: Math.random() * W, y: initial ? Math.random() * -H : -30, s, vy: 0.45 + Math.random() * 0.9,
      sw: Math.random() * Math.PI * 2, sws: 0.01 + Math.random() * 0.02, swa: 0.6 + Math.random() * 1.2,
      r: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.04, flip: Math.random() * Math.PI, vf: 0.02 + Math.random() * 0.03,
      col: cols[(Math.random() * cols.length) | 0] };
  }
  function draw(p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.abs(Math.cos(p.flip)) * 0.8 + 0.2);
    const g = ctx.createLinearGradient(0, -p.s, 0, p.s); g.addColorStop(0, p.col[0]); g.addColorStop(1, p.col[1]);
    ctx.fillStyle = g; ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(0, -p.s);
    ctx.bezierCurveTo(p.s * 0.9, -p.s * 0.6, p.s * 0.7, p.s * 0.7, 0, p.s);
    ctx.bezierCurveTo(-p.s * 0.7, p.s * 0.7, -p.s * 0.9, -p.s * 0.6, 0, -p.s);
    ctx.fill(); ctx.restore();
  }
  function tick() {
    ctx.clearRect(0, 0, W, H);
    list.forEach((p, i) => {
      p.sw += p.sws; p.y += p.vy; p.x += Math.sin(p.sw) * p.swa * 0.6; p.r += p.vr; p.flip += p.vf;
      if (p.y > H + 30) list[i] = mk(false);
      draw(p);
    });
    raf = requestAnimationFrame(tick);
  }
  let lastW = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== lastW || Math.abs(innerHeight - H) > 150) { lastW = innerWidth; size(); } });
  document.addEventListener("visibilitychange", () => { if (!running) return; document.hidden ? cancelAnimationFrame(raf) : (raf = requestAnimationFrame(tick)); });
  return {
    start() {
      if (running || reduce) return; running = true; size();
      const n = innerWidth < 600 ? 16 : 26;
      list = Array.from({ length: n }, () => mk(true));
      raf = requestAnimationFrame(tick);
    },
  };
})();

/* =========================================================
   SECTION 1 · HERO timeline (plays after doors open)
   ========================================================= */
const heroWords = splitWords($(".h-words"));
gsap.set(".bismillah", { clipPath: "inset(-10% 0% -10% 100%)" });
gsap.set(".hn", { clipPath: "inset(-30% 100% -30% 0%)" });
gsap.set(".h-fade", { autoAlpha: 0, y: 18 });
gsap.set(".hn-amp", { autoAlpha: 0, scale: 0.4 });
gsap.set(heroWords, { autoAlpha: 0, y: 14 });
gsap.set(".hero .fl", { scale: 0, rotation: -70, autoAlpha: 0 });

const heroTl = gsap.timeline({ paused: true, defaults: { ease: "power3.out" } })
  .to(".hero .fl", { scale: 1, rotation: 0, autoAlpha: 1, duration: 1.8, stagger: 0.15, ease: "back.out(1.4)" }, 0)
  .to(".bismillah", { clipPath: "inset(-10% 0% -10% 0%)", duration: 1.8, ease: "power2.inOut" }, 0.2)
  .to(".trans", { autoAlpha: 1, y: 0, duration: 1 }, 1.4)
  .to(".hero .orn", { autoAlpha: 1, y: 0, duration: 1 }, 1.6)
  .to(".hero .eyebrow", { autoAlpha: 1, y: 0, duration: 1 }, 1.8)
  .to(".hn1", { clipPath: "inset(-30% 0% -30% 0%)", duration: 1.6, ease: "power1.inOut" }, 2.1)
  .to(".hn-amp", { autoAlpha: 1, scale: 1, duration: 0.9, ease: "back.out(2)" }, 3.2)
  .to(".hn2", { clipPath: "inset(-30% 0% -30% 0%)", duration: 1.9, ease: "power1.inOut" }, 3.4)
  .to(heroWords, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.04 }, 4.6)
  .to(".hero-date", { autoAlpha: 1, y: 0, duration: 1 }, 5.3)
  .to(".scroll-cue", { autoAlpha: 1, y: 0, duration: 1 }, 5.8)
  .add(() => {
    // gentle idle sway on blooms
    $$(".hero .fl").forEach((f, i) => gsap.to(f, { rotation: i % 2 ? -6 : 6, duration: 4 + i, yoyo: true, repeat: -1, ease: "sine.inOut" }));
  });

// parallax on scroll
gsap.to(".fl-tr, .fl-tr2", { yPercent: -40, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
gsap.to(".fl-bl, .fl-bl2", { yPercent: 30, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });
gsap.to(".hero .col", { yPercent: -8, autoAlpha: 0.2, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true } });

/* =========================================================
   COVER · wax seal + doors
   ========================================================= */
let opened = false;
/* ---------- background music ---------- */
const Music = (() => {
  const a = $("#bgm"), btn = $("#music-btn");
  let ok = !!CONFIG.musicUrl, wanted = false;
  if (!ok) return { start() {} };
  a.src = CONFIG.musicUrl + "#t=" + CONFIG.musicStart;
  const toStart = () => { if (a.currentTime < CONFIG.musicStart - 1) a.currentTime = CONFIG.musicStart; };
  a.addEventListener("loadedmetadata", toStart);
  a.addEventListener("ended", () => { a.currentTime = CONFIG.musicStart; a.play().catch(() => {}); });
  a.addEventListener("error", () => { ok = false; btn.hidden = true; });
  a.addEventListener("play", () => btn.classList.add("on"));
  a.addEventListener("pause", () => btn.classList.remove("on"));
  const play = () => {
    toStart();
    a.volume = 0;
    const p = a.play();
    gsap.to(a, { volume: 0.8, duration: 2.5, ease: "none" }); // ignored on iPhone, harmless
    return p && p.catch(() => {});
  };
  btn.addEventListener("click", () => {
    if (a.paused) { wanted = true; play(); } else { wanted = false; a.pause(); }
  });
  // pause when the phone locks / tab is hidden, resume on return
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) a.pause(); else if (wanted) a.play().catch(() => {});
  });
  return {
    start() { // must run inside the seal tap so browsers allow sound
      if (!ok) return;
      wanted = true;
      play();
      gsap.to(btn, { autoAlpha: 1, delay: 2.4, duration: 0.8, onStart: () => (btn.hidden = !ok) });
    },
  };
})();

function openInvite() {
  if (opened) return; opened = true;
  Music.start();
  buzz([18, 40, 30]);
  const r = $("#seal").getBoundingClientRect();
  heartBurst(r.left + r.width / 2, r.top + r.height / 2, 18, ["#e3c27e", "#b8893b", "#a83246"]);
  const tl = gsap.timeline({
    onComplete: () => {
      $("#cover").remove();
      document.body.classList.remove("locked");
      ScrollTrigger.refresh();
    },
  });
  tl.to(".seal-hint", { autoAlpha: 0, duration: 0.3 }, 0)
    .to("#seal", { scale: 1.18, duration: 0.25, ease: "power2.out" }, 0)
    .to("#seal", { scale: 0, rotation: 140, autoAlpha: 0, duration: 0.6, ease: "back.in(2)" }, 0.25)
    .to(".door-l", { rotateY: -108, duration: 2, ease: "power3.inOut" }, 0.55)
    .to(".door-r", { rotateY: 108, duration: 2, ease: "power3.inOut" }, 0.55)
    .to(".door .shade", { opacity: 1, duration: 1.4 }, 0.6)
    .to("#cover", { backgroundColor: "rgba(46,7,16,0)", duration: 1.2 }, 1.2)
    .add(() => { heroTl.play(); Petals.start(); }, 1.0);
}
$("#seal").addEventListener("click", openInvite);

// monogram: letters trace their outline, flourishes draw, then fill in
gsap.set(".mono-l", { fillOpacity: 0, strokeDasharray: 400, strokeDashoffset: 400 });
$$(".mono-f").forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
function drawMonogram() {
  gsap.timeline()
    .to(".mono-l", { strokeDashoffset: 0, duration: 1.4, ease: "power1.inOut", stagger: 0.25 })
    .to(".mono-f", { strokeDashoffset: 0, duration: 1.1, ease: "power2.inOut", stagger: 0.2 }, 0.7)
    .to(".mono-l", { fillOpacity: 1, duration: 0.8, ease: "power1.out" }, 1.4);
}

// intro: cover subtle entrance
gsap.set(".face-inner > *, .seal-hint", { autoAlpha: 0 });
gsap.set("#seal", { scale: 0, rotation: -120 });
const paperReady = new Promise((r) => { const i = new Image(); i.onload = i.onerror = r; i.src = "assets/paper.jpg"; });
Promise.race([Promise.all([document.fonts ? document.fonts.ready : 0, paperReady]), new Promise((r) => setTimeout(r, 2500))]).then(() => {
  gsap.timeline({ defaults: { ease: "power3.out" } })
    .fromTo(".face-inner > *", { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1.2, stagger: 0.2 }, 0.1)
    .to("#seal", { scale: 1, rotation: 0, duration: 1.2, ease: "back.out(1.6)" }, 0.6)
    .add(drawMonogram, 1.2)
    .to(".seal-hint", { autoAlpha: 1, duration: 1 }, 1.4);
});

/* =========================================================
   SECTION 2 · Nikkah certificate
   ========================================================= */
const blessWords = splitWords($(".s2-words"));
gsap.set(".dua", { clipPath: "inset(-10% 0% -10% 100%)" });
gsap.set(".sig-name", { clipPath: "inset(-30% 0% -30% 100%)" }); // Arabic: reveal right → left

gsap.timeline({ scrollTrigger: { trigger: ".cert", start: "top 75%" }, defaults: { ease: "power3.out" } })
  .from(".cert-in", { autoAlpha: 0, duration: 1 })
  .from(".cfl", { scale: 0, rotation: -80, autoAlpha: 0, duration: 1.6, stagger: 0.2, ease: "back.out(1.4)" }, 0.3)
  .to(".dua", { clipPath: "inset(-10% 0% -10% 0%)", duration: 2, ease: "power2.inOut" }, 0.5)
  .from(blessWords, { autoAlpha: 0, y: 10, filter: "blur(4px)", duration: 0.6, stagger: 0.025 }, 1.6)
  .to(".sig-1", { clipPath: "inset(-30% 0% -30% 0%)", duration: 1.6, ease: "power1.inOut" }, 3.3)
  .from(".sig-en.e1", { autoAlpha: 0, y: 6, duration: 0.8 }, 4.4)
  .from(".heart", { scale: 0, autoAlpha: 0, duration: 0.8, ease: "back.out(3)" }, 4.6)
  .to(".sig-2", { clipPath: "inset(-30% 0% -30% 0%)", duration: 2, ease: "power1.inOut" }, 4.9)
  .from(".sig-en.e2", { autoAlpha: 0, y: 6, duration: 0.8 }, 6.2)
  .from(".scratch-wrap", { autoAlpha: 0, y: 24, duration: 1, onStart: initScratch }, 6.2)
  .add(() => gsap.to(".heart", { scale: 1.18, duration: 0.45, yoyo: true, repeat: -1, repeatDelay: 0.6, ease: "power1.inOut", transformOrigin: "50% 60%" }));

// verse
gsap.timeline({ scrollTrigger: { trigger: ".verse", start: "top 85%" } })
  .from(".verse .orn", { scaleX: 0, duration: 1, ease: "power2.inOut" })
  .from(".verse blockquote, .verse figcaption", { y: 16, autoAlpha: 0, duration: 1, stagger: 0.25, ease: "power3.out" }, 0.3);

gsap.timeline({ scrollTrigger: { trigger: ".cert-foot", start: "top 85%" } })
  .from(".bfl", { scale: 0, rotation: 90, autoAlpha: 0, duration: 1.6, stagger: 0.15, ease: "back.out(1.3)", transformOrigin: "50% 60%" })
  .from(".couple", { x: 120, autoAlpha: 0, duration: 1.8, ease: "power3.out" }, 0.3);
gsap.to(".couple", { yPercent: -6, ease: "none", scrollTrigger: { trigger: ".cert-foot", start: "top bottom", end: "bottom top", scrub: true } });

/* ---------- scratch card ---------- */
let scratchReady = false, scratchDone = false;
function initScratch() {
  if (scratchReady) return; scratchReady = true;
  const cv = $("#scratch-canvas"), ctx = cv.getContext("2d");
  const paint = () => {
    if (scratchDone) return;
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    cv.width = r.width * d; cv.height = r.height * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    const g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, "#c99a4b"); g.addColorStop(0.35, "#f3dca6"); g.addColorStop(0.55, "#b8893b"); g.addColorStop(0.8, "#ecd096"); g.addColorStop(1, "#a87a2e");
    ctx.globalCompositeOperation = "source-over"; ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    for (let i = 0; i < 260; i++) { ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.35})`; ctx.fillRect(Math.random() * r.width, Math.random() * r.height, 1.2, 1.2); }
    ctx.fillStyle = "rgba(77,12,24,.75)"; ctx.font = "500 11px Montserrat, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("✦  S C R A T C H   H E R E  ✦", r.width / 2, r.height / 2);
    ctx.globalCompositeOperation = "destination-out";
  };
  paint();
  let pw = innerWidth;
  addEventListener("resize", () => { if (innerWidth !== pw) { pw = innerWidth; paint(); } });
  let down = false, last = null, moves = 0;
  const pos = (e) => { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  const scratch = (p) => {
    ctx.lineWidth = 40; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo((last || p).x, (last || p).y); ctx.lineTo(p.x, p.y); ctx.stroke();
    last = p;
    if (++moves % 8 === 0) check();
  };
  const check = () => {
    const { data } = ctx.getImageData(0, 0, cv.width, cv.height); let clear = 0, tot = 0;
    for (let i = 3; i < data.length; i += 64) { tot++; if (data[i] < 40) clear++; }
    if (clear / tot > 0.45) revealDate();
  };
  cv.addEventListener("pointerdown", (e) => { down = true; last = null; cv.setPointerCapture(e.pointerId); scratch(pos(e)); });
  cv.addEventListener("pointermove", (e) => { if (down) scratch(pos(e)); });
  ["pointerup", "pointercancel"].forEach((t) => cv.addEventListener(t, () => { down = false; last = null; }));
}
function revealDate() {
  if (scratchDone) return; scratchDone = true;
  initScratch(); buzz(35);
  const cv = $("#scratch-canvas"), r = cv.getBoundingClientRect();
  gsap.to(cv, { autoAlpha: 0, duration: 0.6, onComplete: () => (cv.style.pointerEvents = "none") });
  gsap.to("#reveal-btn", { autoAlpha: 0, duration: 0.4 });
  gsap.fromTo(".scratch-under > *", { scale: 0.85 }, { scale: 1, duration: 1, ease: "elastic.out(1,0.5)", stagger: 0.1 });
  heartBurst(r.left + r.width / 2, r.top + r.height / 2, 22);
}
$("#reveal-btn").addEventListener("click", revealDate);

/* =========================================================
   SECTION 3 · Countdown, details, RSVP
   ========================================================= */
gsap.utils.toArray(".s3-up").forEach((el) =>
  gsap.from(el, { y: 40, autoAlpha: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
gsap.from(".cd", { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".countdown", start: "top 88%" } });

(function countdown() {
  const target = new Date(CONFIG.start).getTime();
  const els = { d: $('[data-u="d"]'), h: $('[data-u="h"]'), m: $('[data-u="m"]'), s: $('[data-u="s"]') };
  const prev = {};
  const pad = (n) => String(n).padStart(2, "0");
  function tick() {
    let diff = Math.max(0, target - Date.now());
    if (diff === 0) { $("#countdown").hidden = true; $("#cd-done").hidden = false; return; }
    const v = { d: Math.floor(diff / 864e5), h: Math.floor(diff / 36e5) % 24, m: Math.floor(diff / 6e4) % 60, s: Math.floor(diff / 1e3) % 60 };
    for (const k in v) {
      const t = pad(v[k]);
      if (prev[k] !== t) {
        els[k].textContent = t;
        if (prev[k] !== undefined && !reduce) gsap.fromTo(els[k], { yPercent: -70, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.45, ease: "power2.out" });
        prev[k] = t;
      }
    }
    setTimeout(tick, 1000 - (Date.now() % 1000));
  }
  tick();
})();

(function rsvp() {
  const msg = $("#rsvp-msg"), btns = $$("[data-rsvp]");
  const text = {
    yes: "JazakAllahu khayran! We can't wait to celebrate with you.",
    no: "We'll miss you — please keep us in your duas.",
  };
  const show = (k) => {
    btns.forEach((b) => b.classList.toggle("is-picked", b.dataset.rsvp === k));
    msg.textContent = text[k];
    gsap.fromTo(msg, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" });
  };
  const saved = localStorage.getItem("nikkah-rsvp");
  if (saved && text[saved]) { btns.forEach((b) => b.classList.toggle("is-picked", b.dataset.rsvp === saved)); msg.textContent = text[saved]; }
  btns.forEach((b) => b.addEventListener("click", () => {
    const k = b.dataset.rsvp;
    localStorage.setItem("nikkah-rsvp", k);
    show(k);
    const r = b.getBoundingClientRect();
    buzz(20);
    if (k === "yes") heartBurst(r.left + r.width / 2, r.top + r.height / 2, 20, ["#7a1f2b", "#b8394b", "#b8893b"]);
    if (CONFIG.rsvpWhatsApp) {
      const t = k === "yes" ? "Assalamu alaikum! Insha Allah I'll be attending the Nikkah of Ansib & Shana." : "Assalamu alaikum! Sorry, I won't be able to attend the Nikkah of Ansib & Shana. Duas for you both.";
      setTimeout(() => open(`https://wa.me/${CONFIG.rsvpWhatsApp}?text=${encodeURIComponent(t)}`, "_blank"), 600);
    }
  }));
})();

// fonts change line heights → refresh triggers once loaded
document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
