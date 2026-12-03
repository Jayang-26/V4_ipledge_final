/* UCCM SightConnect – core: router, header/footer chrome, video player, PDF drawer, lightbox */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const MODULES = {};
const S = { mod: null, i: 0, d: {}, run: 0 };

/* ---------- helpers ---------- */
function addDays(n, base = new Date()) { const d = new Date(base); d.setDate(d.getDate() + n); return d; }
function fmtDate(d) { return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); }
function fmtShort(d) { return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
function isoDate(d) { return d.toISOString().slice(0, 10); }
function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
function toast(msg, kind = "") {
  const t = $("#toast"); t.textContent = msg; t.className = "toast show " + kind;
  clearTimeout(toast._t); toast._t = setTimeout(() => (t.className = "toast"), 2600);
}
/* run an async sequence that is cancelled if the visitor leaves the screen */
function alive(run) { return run === S.run; }
const ICON = {
  check: '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  play:  '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  pdf:   '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M6 2h8l5 5v15H6z M14 2v5h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M9 13h6M9 17h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  x:     '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
  warn:  '<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 3l10 18H2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v5M12 18v.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>'
};
function videoCard(key, sub = "") {
  const v = VIDEOS[key];
  return `<button class="video-card" data-video="${key}">
    <span class="vc-play">${ICON.play}</span>
    <span class="vc-text"><small>VIDEO</small><strong>${esc(v.title)}</strong>${sub || v.credit ? `<em>${esc(sub || v.credit)}</em>` : ""}</span>
  </button>`;
}
const note = (t = "Synthetic demo data · illustrative values to be validated") => `<p class="note">${esc(t)}</p>`;

/* ---------- quick Q&A game (one question at a time) ---------- */
function quizStep({ group, id, title, sub, questions, next, after }) {
  return {
    group, next: next || "Continue", cls: "tight",
    hint: "Answer every question to continue",
    gate: (d) => (d.quiz?.[id]?.ans || []).filter((x) => x != null).length === questions.length,
    html: () => `<div class="head-row"><div><div class="eyebrow">QUICK QUIZ · ${questions.length} QUESTIONS</div><h1 class="title sm">${title}</h1>${sub ? `<p class="lead sm">${sub}</p>` : ""}</div><div class="score" id="qScore"></div></div><div id="quizBody"></div>`,
    mount(el, d) {
      d.quiz = d.quiz || {};
      const st = d.quiz[id] || (d.quiz[id] = { i: 0, ans: [] });
      const render = () => {
        const right = st.ans.filter((a, k) => a === questions[k].a).length, done = st.ans.filter((x) => x != null).length;
        $("#qScore", el).innerHTML = `<b>${right}</b>/${questions.length}`;
        if (st.i >= questions.length) {
          const perfect = right === questions.length;
          $("#quizBody", el).innerHTML = `<div class="quiz-end"><div class="qe-badge ${perfect ? "gold" : ""}">${perfect ? "🏆" : "⭐"}</div>
            <strong>${perfect ? "Perfect score! You're officially a Sight Champion." : right >= questions.length - 1 ? "Great job! Nearly flawless." : "Nice try! Every answer makes you a sharper champion."}</strong>
            <span>${right} of ${questions.length} correct</span>
            <div class="row-actions center"><button class="btn btn-ghost" id="qRetry">↺ Try again</button>${after || ""}</div></div>`;
          $("#qRetry", el).onclick = () => { st.i = 0; st.ans = []; render(); refreshNav(); };
          bindCommon($("#quizBody", el));
          return;
        }
        const q = questions[st.i], a = st.ans[st.i];
        $("#quizBody", el).innerHTML = `<div class="quiz">
          <div class="qz-prog">${questions.map((_, k) => `<i class="${k < st.i ? (st.ans[k] === questions[k].a ? "ok" : "bad") : k === st.i ? "cur" : ""}"></i>`).join("")}</div>
          <p class="qz-q"><span>Q${st.i + 1}</span>${q.q}</p>
          <div class="qz-opts">${q.opts.map((o, k) => `<button class="qz-opt ${a != null ? (k === q.a ? "right" : k === a ? "wrong" : "dim") : ""}" data-o="${k}" ${a != null ? "disabled" : ""}><b>${"ABCD"[k]}</b>${o}</button>`).join("")}</div>
          ${a != null ? `<div class="feedback ${a === q.a ? "ok" : "bad"}"><strong>${a === q.a ? q.yay || "Correct!" : "Not quite!"}</strong><p>${q.why}</p>
            <button class="btn btn-primary" id="qNext">${st.i < questions.length - 1 ? "Next question →" : "See my score →"}</button></div>` : ""}
        </div>`;
        $$(".qz-opt", el).forEach((b) => (b.onclick = () => { st.ans[st.i] = +b.dataset.o; render(); refreshNav(); }));
        const n = $("#qNext", el); if (n) n.onclick = () => { st.i++; render(); };
      };
      render();
    }
  };
}

/* ---------- module hub (section boxes laid out like the Home screen) ---------- */
function hubStep({ eyebrow, title, lead, art, cols, boxes, group }) {
  return {
    group: group || "__hub", hub: true, cls: "hub",
    html: () => `<div class="home-wrap">
      <div class="home-hero"><div class="eyebrow peach">${eyebrow}</div><h1>${title}</h1>${lead ? `<p>${lead}</p>` : ""}</div>
      <div class="home-grid hub-grid hub-${cols || boxes.length}">
        ${boxes.map((b, idx) => {
          const inner = `<div class="mod-art ${art}"><span class="hub-ic">${b.ic}</span></div>
            <div class="mod-body"><span class="mod-num">${String(idx + 1).padStart(2, "0")}${b.meta ? ` <small>${b.meta}</small>` : ""}</span><strong>${b.t}</strong>${b.s ? `<em>${b.s}</em>` : ""}<p>${b.d || ""}</p>
            <span class="btn btn-primary btn-sm">Explore <span>${b.href ? "↗" : "→"}</span></span></div>`;
          return b.href
            ? `<a class="mod-card" href="${b.href}" target="_blank" rel="noopener" style="--d:${idx * 80}ms">${inner}</a>`
            : `<button class="mod-card" data-go="${b.go}" style="--d:${idx * 80}ms">${inner}</button>`;
        }).join("")}
      </div>
    </div>`
  };
}

/* ---------- router ---------- */
function go(mod, i = 0) {
  S.run++;
  closeLightbox();
  if (!mod) { S.mod = null; S.i = 0; renderHome(); return; }
  const M = MODULES[mod];
  if (S.mod !== mod && M.init) M.init(S.d);
  S.mod = mod; S.i = Math.max(0, Math.min(i, M.steps.length - 1));
  const step = M.steps[S.i];
  const stage = $("#stage");
  stage.className = "stage mod-" + mod + (step.hub ? " home" : "");
  stage.innerHTML = `<section class="screen ${step.cls || ""}">${step.html(S.d)}</section>`;
  stage.scrollTop = 0;
  bindCommon(stage);
  if (step.mount) step.mount(stage, S.d, S.run);
  renderChrome();
  refreshNav();
}
function next() {
  const M = MODULES[S.mod];
  if (!stepGate()) return;
  if (S.i < M.steps.length - 1) go(S.mod, S.i + 1);
  else { toast("Module complete. Thank you for exploring!", "ok"); go(null); }
}
function back() { if (S.mod && S.i > 0) go(S.mod, S.i - 1); else go(null); }
function stepGate() { const st = MODULES[S.mod]?.steps[S.i]; return !st?.gate || st.gate(S.d); }
function refreshNav() {
  if (!S.mod) return;
  const M = MODULES[S.mod], st = M.steps[S.i], ok = stepGate();
  const btn = $("#nextBtn");
  btn.disabled = !ok;
  btn.innerHTML = (S.i === M.steps.length - 1 ? (st.next || "Finish ✓") : (st.next || "Continue")) + " <span>→</span>";
  $("#navHint").textContent = ok ? "" : (st.hint || "Complete this step to continue");
}
function bindCommon(root) {
  $$("[data-video]", root).forEach((b) => b.addEventListener("click", () => openVideo(b.dataset.video)));
  $$("[data-pdf]", root).forEach((b) => b.addEventListener("click", () => openPdf(b.dataset.pdf)));
  $$("[data-go]", root).forEach((b) => b.addEventListener("click", () => {
    const [m, i] = b.dataset.go.split(":"); go(m === "home" ? null : m, +(i || 0));
  }));
  $$("[data-next]", root).forEach((b) => b.addEventListener("click", next));
}

/* ---------- header / footer chrome ---------- */
function renderChrome() {
  const bar = $("#stagebar"), foot = $("#footer"), title = $("#modTitle");
  document.body.classList.toggle("is-home", !S.mod);
  if (!S.mod) { bar.innerHTML = ""; title.textContent = "Interactive Experience"; return; }
  const M = MODULES[S.mod], cur = M.steps[S.i].group;
  title.textContent = M.title;
  const curIdx = M.groups.indexOf(cur);
  bar.innerHTML = M.groups.map((g, gi) => {
    const state = gi < curIdx ? "done" : gi === curIdx ? "active" : "";
    return `<button class="pill ${state}" data-group="${esc(g)}"><span class="dot">${gi < curIdx ? ICON.check : gi + 1}</span>${esc(g)}</button>`;
  }).join('<span class="pill-line"></span>');
  $$(".pill", bar).forEach((p) => p.addEventListener("click", () => {
    const idx = M.steps.findIndex((s) => s.group === p.dataset.group); go(S.mod, idx);
  }));
  /* hub screens (section choosers) are not counted as content screens */
  const screens = M.steps.filter((s) => !s.hub), pos = screens.indexOf(M.steps[S.i]);
  $("#stepInfo").innerHTML = M.steps[S.i].hub
    ? (cur === "__hub" ? `<b>Choose a section</b> · ${screens.length} screens` : `<b>${esc(cur)}</b> · choose a section`)
    : `<b>${esc(cur)}</b> · screen ${pos + 1} of ${screens.length}<span class="dots">${screens.map((s, k) => `<i class="${k < pos ? "d" : k === pos ? "a" : ""}"></i>`).join("")}</span>`;
  foot.hidden = false;
}

/* ---------- home ---------- */
function renderHome() {
  const stage = $("#stage");
  stage.className = "stage home";
  const cards = [
    ["ipledge", "01", "iPledge", "Give the Gift of Sight", "Learn about eye donation, watch the story and take home a participation certificate.", "art-pledge"],
    ["eyebank", "02", "Eye Banking", "Collection, Processing & Evaluation", "Follow a donated cornea from the family's consent to an evaluated, graded tissue.", "art-bank"],
    ["distribution", "03", "Cornea Distribution", "Matching & Transplantation", "Be the surgeon: request tissue, pick a match and follow it to the operating theatre.", "art-dist"],
    ["sarathi", "04", "Sarathi", "Post-Transplant Patient Care", "See how patients are supported after surgery, close to home.", "art-sarathi"]
  ];
  stage.innerHTML = `<section class="home-wrap">
    <div class="home-hero">
      <div class="eyebrow peach">UNIVERSAL CORNEA CARE MISSION · SIGHTCONNECT</div>
      <h1>One Mission. Every Step Towards Restoring Sight.</h1>
      <p>From the gift of sight to the continuity of care, every step is connected. Choose a journey to explore.</p>
      <button class="btn btn-ghost-light" data-video="meena">${ICON.play} Watch Meena's Story <small>1 min 44 s</small></button>
    </div>
    <div class="home-grid">
      ${cards.map(([k, n, t, s, d, art], idx) => `
        <button class="mod-card" data-go="${k}:0" style="--d:${idx * 80}ms">
          <div class="mod-art ${art}">${MODULE_ART[k]}</div>
          <div class="mod-body"><span class="mod-num">${n} <small>${{ ipledge: "2 steps · ~2 min", eyebank: "8 steps · ~4 min", distribution: "6 steps · ~4 min", sarathi: "8 steps · ~4 min" }[k]} · Q&amp;A game</small></span><strong>${t}</strong><em>${s}</em><p>${d}</p>
          <span class="btn btn-primary btn-sm">Explore <span>→</span></span></div>
        </button>`).join("")}
    </div>
    <div class="home-foot"><span>UCCM · SightConnect Interactive Experience</span><span>“From the gift of sight to the continuity of care – every step is connected.”</span><span>Touch a journey to begin</span></div>
  </section>`;
  bindCommon(stage);
  renderChrome();
  $("#footer").hidden = true;
}

/* simple line illustrations for module cards */
const MODULE_ART = {
  ipledge: `<svg viewBox="0 0 200 120"><path d="M30 60c25-34 115-34 140 0-25 34-115 34-140 0z" fill="none" stroke="#fff" stroke-width="4"/><circle cx="100" cy="60" r="20" fill="#F2B27A"/><circle cx="100" cy="60" r="8" fill="#0C1A3A"/><path d="M150 22c6-8 18-2 12 8l-12 12-12-12c-6-10 6-16 12-8z" fill="#E8702A"/></svg>`,
  eyebank: `<svg viewBox="0 0 200 120"><rect x="60" y="20" width="80" height="84" rx="8" fill="none" stroke="#fff" stroke-width="4"/><path d="M60 50h80M60 78h80" stroke="#fff" stroke-width="3"/><rect x="74" y="30" width="14" height="14" rx="4" fill="#22B04B"/><rect x="96" y="30" width="14" height="14" rx="4" fill="#F2B27A"/><rect x="74" y="58" width="14" height="14" rx="4" fill="#F2B27A"/><text x="150" y="40" fill="#9EC5FF" font-size="16" font-weight="700">4°C</text></svg>`,
  distribution: `<svg viewBox="0 0 200 120"><circle cx="40" cy="80" r="9" fill="#22B04B"/><circle cx="160" cy="36" r="9" fill="#E8702A"/><path d="M40 80C70 20 120 100 160 36" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="7 6"/><rect x="86" y="46" width="28" height="22" rx="4" fill="#fff"/><rect x="92" y="52" width="16" height="4" rx="2" fill="#1F6FD6"/></svg>`,
  sarathi: `<svg viewBox="0 0 200 120"><rect x="70" y="12" width="60" height="98" rx="10" fill="none" stroke="#fff" stroke-width="4"/><rect x="78" y="28" width="38" height="12" rx="6" fill="#1F6FD6"/><rect x="84" y="46" width="38" height="12" rx="6" fill="#fff" opacity=".9"/><rect x="78" y="64" width="30" height="12" rx="6" fill="#1F6FD6"/><circle cx="150" cy="34" r="12" fill="#22B04B"/><path d="M144 34l4 4 8-8" stroke="#fff" stroke-width="3" fill="none"/></svg>`
};

/* ---------- video player ----------
   Every "Watch video" control (any [data-video] element) goes through openVideo(), which runs
   inside the click handler, so the Fullscreen API is called directly from the user gesture.
   The whole player (title bar + video) goes fullscreen; the video uses object-fit: contain,
   so the full frame is always visible (letterboxed if needed). Leaving fullscreen (Esc,
   the close button or the browser's own exit) pauses the video and closes the player. */
const P = { key: null, keepOpenOnExit: false };
const fsElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;
function enterFullscreen(pl, vid) {
  try {
    if (pl.requestFullscreen) { const r = pl.requestFullscreen({ navigationUI: "hide" }); if (r && r.catch) r.catch(() => {}); return; }
    if (pl.webkitRequestFullscreen) { pl.webkitRequestFullscreen(); return; }
    if (vid.webkitEnterFullscreen) {                     /* iPhone Safari: native video fullscreen only */
      const go = () => { try { vid.webkitEnterFullscreen(); } catch (e) {} };
      if (vid.readyState >= 1) go(); else vid.addEventListener("loadedmetadata", go, { once: true });
    }
  } catch (e) { /* the player still fills the window if fullscreen is refused */ }
}
function exitFullscreen() {
  try {
    if (document.exitFullscreen && document.fullscreenElement) { const r = document.exitFullscreen(); if (r && r.catch) r.catch(() => {}); }
    else if (document.webkitExitFullscreen && document.webkitFullscreenElement) document.webkitExitFullscreen();
  } catch (e) {}
}
function openVideo(key) {
  const v = VIDEOS[key]; if (!v) return;
  P.key = key; P.keepOpenOnExit = false;
  const pl = $("#player"), vid = $("#pvideo");
  pl.hidden = false;
  pl.className = "player" + (v.phone ? " phone-mode" : "");
  $("#ptitle").textContent = v.title;
  $("#pcredit").textContent = v.credit || "";
  $("#pmissing").hidden = true; $("#pend").hidden = true;
  $("#pmissFile").textContent = v.src;
  $("#pmin").textContent = "▁ Minimize";
  vid.hidden = false;
  vid.controls = true;
  vid.src = v.src; vid.currentTime = 0;
  const pr = vid.play(); if (pr && pr.catch) pr.catch(() => {});
  enterFullscreen(pl, vid);                              /* still inside the click: user gesture */
}
function closeVideo() {
  const vid = $("#pvideo"), pl = $("#player");
  vid.pause(); vid.removeAttribute("src"); vid.load();
  pl.hidden = true; pl.classList.remove("mini");
  P.keepOpenOnExit = false;
  exitFullscreen();
}
function onFullscreenChange() {
  if (fsElement()) return;                               /* entered fullscreen */
  if ($("#player").hidden) return;                       /* already closed */
  if (P.keepOpenOnExit) { P.keepOpenOnExit = false; return; }  /* Minimize / windowed toggle */
  closeVideo();                                          /* Esc or browser exit: pause and close */
}
function initPlayer() {
  const vid = $("#pvideo"), pl = $("#player");
  vid.addEventListener("ended", () => { $("#pend").hidden = false; });
  vid.addEventListener("play", () => { $("#pend").hidden = true; });
  vid.addEventListener("error", () => { if (!vid.getAttribute("src")) return; vid.hidden = true; $("#pmissing").hidden = false; });
  vid.addEventListener("webkitendfullscreen", () => { if (!pl.hidden) closeVideo(); });   /* iOS native player closed */
  document.addEventListener("fullscreenchange", onFullscreenChange);
  document.addEventListener("webkitfullscreenchange", onFullscreenChange);
  $$(".preplay").forEach((b) => (b.onclick = () => { $("#pend").hidden = true; vid.currentTime = 0; vid.play(); }));
  $$(".pclose").forEach((b) => (b.onclick = closeVideo));
  $("#pmin").onclick = () => {
    if (pl.classList.contains("mini")) {                 /* Expand: back to fullscreen */
      pl.classList.remove("mini"); $("#pmin").textContent = "▁ Minimize"; enterFullscreen(pl, vid);
    } else {
      if (fsElement()) { P.keepOpenOnExit = true; exitFullscreen(); }
      pl.classList.add("mini"); $("#pmin").textContent = "⤢ Expand";
    }
  };
  $("#pfull").onclick = () => {
    if (fsElement()) { P.keepOpenOnExit = true; exitFullscreen(); }
    else enterFullscreen(pl, vid);
  };
}

/* ---------- PDF side viewer ---------- */
async function openPdf(key) {
  const p = PDFS[key]; if (!p) return;
  const dr = $("#drawer");
  $("#dtitle").textContent = p.title;
  $("#dbody").innerHTML = `<div class="pdf-loading">Loading…</div>`;
  dr.classList.add("open");
  let ok = true;
  try { const r = await fetch(p.src, { method: "HEAD" }); ok = r.ok; } catch (e) { ok = location.protocol === "file:"; }
  $("#dbody").innerHTML = ok
    ? `<iframe src="${p.src}#view=FitH" title="${esc(p.title)}"></iframe><a class="btn btn-ghost btn-sm" href="${p.src}" target="_blank" rel="noopener">Open in new tab ↗</a>`
    : `<div class="pdf-missing">${ICON.pdf}<strong>${esc(p.title)}</strong><p>The PDF will appear here once the Sarathi team's approved material is added.</p><code>${esc(p.src)}</code></div>`;
}
function closePdf() { $("#drawer").classList.remove("open"); }

/* ---------- lightbox ---------- */
function openLightbox(html, cls = "") {
  const lb = $("#lightbox");
  $("#lbbody").innerHTML = html; $("#lbbody").className = "lb-body " + cls;
  lb.hidden = false; bindCommon(lb);
}
function closeLightbox() { $("#lightbox").hidden = true; }

/* ---------- idle reset (booth mode) ---------- */
let idleT;
function resetIdle() {
  clearTimeout(idleT);
  idleT = setTimeout(() => {
    const vid = $("#pvideo");
    if (!$("#player").hidden && !vid.paused && !vid.ended) return resetIdle();
    closeVideo(); closePdf(); S.d = {}; go(null);
  }, 150000);
}

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  initPlayer();
  $("#homeBtn").onclick = () => go(null);
  $("#footHome").onclick = () => go(null);
  $("#backBtn").onclick = back;
  $("#nextBtn").onclick = next;
  $("#restartBtn").onclick = () => { const m = S.mod; if (MODULES[m].reset) MODULES[m].reset(S.d); if (S.d.quiz) Object.keys(S.d.quiz).filter((k) => k.startsWith(m)).forEach((k) => delete S.d.quiz[k]); go(m, 0); toast("Module restarted"); };
  $("#dclose").onclick = closePdf;
  $("#lbclose").onclick = closeLightbox;
  $("#lightbox").addEventListener("click", (e) => { if (e.target.id === "lightbox") closeLightbox(); });
  ["pointerdown", "keydown", "touchstart"].forEach((e) => document.addEventListener(e, resetIdle, { passive: true }));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { if (!$("#lightbox").hidden) closeLightbox(); else if ($("#drawer").classList.contains("open")) closePdf(); else if (!$("#player").hidden) closeVideo(); }
  });
  resetIdle();
  go(null);
});
