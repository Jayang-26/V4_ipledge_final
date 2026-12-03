/* Module 02 – Eye Banking: Collection · Processing · Evaluation (simplified, 8 screens) */
const EB_DEFAULT = () => ({ assigned: false, arrived: false, decl: [false, false, false], signed: false, docs: false,
  recovered: false, medium: null, stored: false, evalRun: false, chal: {}, chalIdx: 0 });

MODULES.eyebank = {
  title: "Eye Banking · Collection, Processing & Evaluation",
  groups: ["Collection", "Processing", "Evaluation", "Quiz"],
  init(d) { d.eb = d.eb || EB_DEFAULT(); },
  reset(d) { d.eb = EB_DEFAULT(); },
  steps: [
    /* 0 · Section hub */
    hubStep({
      eyebrow: "MODULE 02 · EYE BANKING", title: "Collection, Processing &amp; Evaluation",
      lead: "Follow a donated cornea from the family's consent to an evaluated, graded tissue.",
      art: "art-bank", boxes: [
        { ic: "🚐", t: "Collection", meta: "3 screens", d: "Every Donor. Every Step Matters.", go: "eyebank:1" },
        { ic: "🧊", t: "Processing", meta: "1 screen", d: "Received, inspected, prepared, preserved, labelled and stored at the right temperature.", go: "eyebank:4" },
        { ic: "🔬", t: "Evaluation", meta: "3 screens", d: "Not All Tissues Are the Same. Five checks before release.", go: "eyebank:5" },
        { ic: "🏆", t: "Quiz", meta: "2 questions", d: "How well do you know the eye bank?", go: "eyebank:8" }
      ]
    }),

    /* 1 · Notification + team */
    { group: "Collection", hint: "Assign a collection team to continue", gate: (d) => d.eb.arrived,
      html: (d) => `
      <div class="split">
        <div class="col-text">
          <div class="eyebrow">MODULE 02 · EYE BANKING · COLLECTION</div>
          <h1 class="title sm">Every Donor. Every Step Matters.</h1>
          <p class="lead">A hospital grief counsellor calls the eye bank: a pledger has passed away. Corneas should ideally be recovered within 6–8 hours, so the team must move quickly.</p>
          <div class="team-card ${d.eb.assigned ? "show" : ""}" id="teamCard">
            <div class="tc-head"><strong>Collection team</strong><span class="badge ${d.eb.arrived ? "green" : "orange"}" id="teamBadge">${d.eb.arrived ? "Arrived" : "Assigned"}</span></div>
            <div class="tc-people"><span><i>ET</i>Eye-bank technician</span><span><i>GC</i>Grief counsellor</span></div>
            <div class="route"><span>Eye bank</span><div class="r-line"><div class="r-fill" id="rFill" style="width:${d.eb.arrived ? 100 : 0}%"></div><span class="r-van" id="rVan" style="left:${d.eb.arrived ? 100 : 0}%">🚐</span></div><span>Donor's home</span></div>
            <p class="tc-status" id="tcStatus">${d.eb.arrived ? "Team arrived · 25 min" : "Waiting…"}</p>
          </div>
          ${videoCard("collection", "From the family's call to the eye bank")}
        </div>
        <div class="col-visual">
          <div class="alert-card pulse-in">
            <div class="ac-top"><span class="ac-dot"></span>NEW DONOR NOTIFICATION<span class="ac-time">06:12</span></div>
            <dl class="kv">
              <dt>Donor</dt><dd>Sarala*, 58 · Female</dd>
              <dt>Location</dt><dd>Residence, Bengaluru</dd>
              <dt>Time since death</dt><dd>1 h 20 min</dd>
              <dt>Reported by</dt><dd>Grief counsellor, City Hospital</dd>
              <dt>Contact</dt><dd>Ravi* (son) · +91 90000 00000</dd>
              <dt>Pledge</dt><dd><span class="badge green">${ICON.check} iPledge on record</span></dd>
            </dl>
            <button class="btn btn-orange btn-lg block" id="assignBtn" ${d.eb.assigned ? "disabled" : ""}>${d.eb.assigned ? "Team assigned ✓" : "Assign Collection Team"}</button>
            ${note()}
          </div>
        </div>
      </div>`,
      mount(el, d, run) {
        $("#assignBtn", el).onclick = async (e) => {
          e.target.disabled = true; e.target.textContent = "Team assigned ✓"; d.eb.assigned = true;
          $("#teamCard", el).classList.add("show");
          for (const [p, t] of [[30, "Team briefed · kit checked"], [65, "Travelling · ETA 15 min"], [100, "Team arrived · 25 min"]]) {
            await wait(650); if (!alive(run)) return;
            $("#rFill", el).style.width = p + "%"; $("#rVan", el).style.left = p + "%"; $("#tcStatus", el).textContent = t;
          }
          d.eb.arrived = true; $("#teamBadge", el).textContent = "Arrived"; $("#teamBadge", el).className = "badge green";
          toast("The team has reached the family", "ok"); refreshNav();
        };
      } },

    /* 2 · Consent */
    { group: "Collection", cls: "tight", hint: "Tap to sign the consent form", gate: (d) => d.eb.signed,
      html: (d) => `
      <div class="split split-56">
        <div class="col-text">
          <div class="eyebrow">COLLECTION · FAMILY CONSENT</div>
          <h1 class="title sm">Explaining donation to the family.</h1>
          <div class="convo">
            ${["It takes about 20 minutes and does not disfigure the face. Only the cornea is removed.", "There is no cost, and your funeral plans don't change.", "Your mother's identity stays confidential.", "A small blood sample is taken for mandatory screening."]
              .map((t, k) => `${k === 0 ? `<span class="abbr-box">GC · Grief Counsellor</span>` : ""}<div class="bubble" style="--i:${k}"><i>GC</i><span>${t}</span></div>`).join("")}
            <span class="abbr-box fam">R · Next of Kin</span>
            <div class="bubble fam" style="--i:4"><i>R</i><span>She pledged her eyes. We'd like to honour that.</span></div>
          </div>
        </div>
        <div class="col-visual">
          <div class="form-doc">
            <div class="fd-head"><strong>Eye Donation Consent Form</strong><span class="badge grey">DEMONSTRATION</span></div>
            <div class="fd-sec"><h4>1 · Donor information</h4><div class="fd-grid"><span><small>Name</small>Sarala*</span><span><small>Age / Sex</small>58 / F</span><span><small>Date & time of death</small>${fmtShort(new Date())}, 04:50</span><span><small>Place</small>Residence, Bengaluru</span></div></div>
            <div class="fd-sec"><h4>2 · Authorised representative</h4><div class="fd-grid"><span><small>Name</small>Ravi*</span><span><small>Relationship</small>Son</span><span><small>Phone</small>+91 90000 00000</span><span><small>ID proof</small>Verified (masked)</span></div></div>
            <div class="fd-sec"><h4>3 · Consent declaration &amp; purpose</h4>
              ${["I consent to the donation of the eyes / corneas of the deceased.", "I understand the tissue will be used for transplantation, or for research and training if found unsuitable.", "I consent to a blood sample being taken for mandatory screening tests."]
                .map((t, k) => `<label class="tick-row ${d.eb.decl[k] ? "on" : ""}"><input type="checkbox" data-decl="${k}" ${d.eb.decl[k] ? "checked" : ""}><span class="tbox">${ICON.check}</span>${t}</label>`).join("")}
            </div>
            <div class="fd-sec"><h4>4 · Signature / authorisation · ${fmtDate(new Date())} · 07:05</h4>
              <button class="sig-pad ${d.eb.signed ? "signed" : ""}" id="sigPad"><svg viewBox="0 0 300 70"><path d="M10 50c20-40 30-40 34-10s14 20 24-6 18-18 22 4 20 10 30-14 26-6 30 8 30-4 40-10" fill="none" stroke="#1F6FD6" stroke-width="3" stroke-linecap="round"/></svg><span>Tap to agree &amp; sign</span></button>
            </div>
          </div>
        </div>
      </div>`,
      mount(el, d, run) {
        $$("[data-decl]", el).forEach((cb) => cb.addEventListener("change", () => { d.eb.decl[+cb.dataset.decl] = cb.checked; cb.closest(".tick-row").classList.toggle("on", cb.checked); }));
        $("#sigPad", el).onclick = async (e) => {
          if (d.eb.signed) return; const pad = e.currentTarget;
          for (const [k, row] of $$(".tick-row", el).entries()) { if (!d.eb.decl[k]) { d.eb.decl[k] = true; row.classList.add("on"); $("input", row).checked = true; await wait(220); if (!alive(run)) return; } }
          d.eb.signed = true; pad.classList.add("signed"); toast("Consent recorded", "ok"); refreshNav();
        };
      } },

    /* 3 · Documents + recovery */
    { group: "Collection", hint: "Verify the documents and recover the tissue", gate: (d) => d.eb.recovered,
      html: (d) => `
      <div class="head-row"><div><div class="eyebrow">COLLECTION · DOCUMENTS &amp; RECOVERY</div><h1 class="title sm">Every record checked, then the tissue is recovered and labelled.</h1></div>
        <button class="btn btn-orange btn-lg" id="verifyBtn" ${d.eb.recovered ? "disabled" : ""}>${d.eb.recovered ? "Collection completed ✓" : "Verify documents & recover"}</button></div>
      <div class="split split-docs">
        <div class="doc-grid">
          ${[["Death certificate", "Or doctor's declaration of death"], ["Medical & social history", "Screened for contraindications"], ["Blood sample for serology", "HIV, hepatitis B & C, syphilis"], ["Signed consent", "From the authorised representative"], ["Representative's ID", "Identity of the next of kin"], ["Medico-legal clearance", "Only where applicable"]]
            .map(([t, s], k) => `<div class="doc-card ${d.eb.docs ? "ok" : ""}" style="--i:${k}"><span class="doc-ic">${ICON.pdf}</span><div><strong>${t}</strong><span>${s}</span></div><span class="doc-tick">${ICON.check}</span></div>`).join("")}
        </div>
        <div class="col-visual">
          <div class="label-card ${d.eb.recovered ? "show" : ""}" id="labelCard">
            <div class="lc-top">EYE BANK · BENGALURU · RECOVERED IN SITU</div>
            <div class="lc-id">BLR-26-1187</div>
            <dl class="kv sm"><dt>Eye</dt><dd>Right (OD)</dd><dt>Donor</dt><dd>D-26-0598 · 58 F</dd><dt>Death</dt><dd>${fmtShort(new Date())} · 04:50</dd><dt>Recovered</dt><dd>${fmtShort(new Date())} · 07:40</dd></dl>
            <div class="barcode"></div>
          </div>
          <div class="banner green big ${d.eb.recovered ? "show" : ""}" id="recBanner">${ICON.check} Tissue Collection Completed.</div>
        </div>
      </div>
      ${note("Checklist is illustrative. Confirm with the eye bank collection SOP.")}`,
      mount(el, d, run) {
        $("#verifyBtn", el).onclick = async (e) => {
          e.target.disabled = true; e.target.textContent = "Verifying…";
          for (const c of $$(".doc-card", el)) { c.classList.add("checking"); await wait(260); if (!alive(run)) return; c.classList.remove("checking"); c.classList.add("ok"); }
          d.eb.docs = true; e.target.textContent = "Recovering…"; await wait(500); if (!alive(run)) return;
          $("#labelCard", el).classList.add("show"); await wait(500); if (!alive(run)) return;
          $("#recBanner", el).classList.add("show"); e.target.textContent = "Collection completed ✓"; d.eb.recovered = true; refreshNav();
        };
      } },

    /* 4 · Processing + medium game */
    { group: "Processing", cls: "tight", hint: "Pick a medium, then label and store the tissue", gate: (d) => d.eb.stored,
      html: (d) => `
      <div class="eyebrow">PROCESSING · AT THE EYE BANK</div>
      <div class="mini-flow">${["Received & ID verified", "Initial inspection", "Cleaned & prepared", "Preservation medium", "Labelled", "Stored at the right temperature"].map((t, k) => `<span class="${k === 3 ? "hl" : ""}" style="--i:${k}"><b>${k + 1}</b>${t}</span>`).join("<i></i>")}</div>
      <h1 class="title sm">Game: this cornea looks excellent and a surgeon may need it next week. Which medium will keep it best?</h1>
      <div class="media-grid">
        ${MEDIA.map((m) => `<button class="media-card ${d.eb.medium === m.id ? "on" : ""}" data-medium="${m.id}">
          <span class="mc-term">${m.term}</span><strong>${m.name}</strong>
          <dl class="kv sm"><dt>Used for</dt><dd>${m.use}</dd><dt>Temperature</dt><dd>${m.temp}</dd><dt>Keeps for</dt><dd>${m.durationLabel}</dd></dl>
        </button>`).join("")}
      </div>
      <div class="media-result" id="mediaResult"></div>`,
      mount(el, d, run) {
        const show = () => {
          const m = MEDIA.find((x) => x.id === d.eb.medium), box = $("#mediaResult", el);
          if (!m) { box.innerHTML = ""; return; }
          const exp = m.days > 60 ? m.durationLabel : fmtDate(addDays(m.days));
          box.innerHTML = `<div class="mr ${m.verdict}">
            <div class="mr-line"><span class="mr-emoji">${m.verdict === "best" ? "🏆" : m.verdict === "ok" ? "👍" : "🙈"}</span><strong>${m.line}</strong></div>
            <div class="mr-facts"><span><small>Storage</small>${m.temp}</span><span><small>Expiry</small>${exp}</span>
            <button class="btn ${m.verdict !== "best" ? "btn-ghost" : "btn-orange"}" id="storeBtn" ${d.eb.stored ? "disabled" : ""}>${d.eb.stored ? "Stored ✓" : m.verdict !== "best" ? "Try another medium" : "Label &amp; store"}</button></div>
            <div class="store-anim ${d.eb.stored ? "show" : ""}" id="storeAnim"><div class="fridge"><span>${m.temp}</span><div class="vial"><i>BLR-26-1187</i></div></div><div class="tag">Medium: ${m.name}<br>Expiry: ${exp}</div><strong class="ready">Processed and stored. Ready for evaluation.</strong></div>
          </div>`;
          $("#storeBtn", box).onclick = async (e) => {
            if (m.verdict !== "best") { d.eb.medium = null; $$(".media-card", el).forEach((c) => c.classList.remove("on")); show(); return; }
            e.target.disabled = true; $("#storeAnim", box).classList.add("show"); await wait(900); if (!alive(run)) return;
            d.eb.stored = true; e.target.textContent = "Stored ✓"; refreshNav();
          };
        };
        $$(".media-card", el).forEach((c) => (c.onclick = () => {
          if (d.eb.stored) return toast("Already stored. Restart the module to play again.");
          d.eb.medium = c.dataset.medium; $$(".media-card", el).forEach((x) => x.classList.toggle("on", x === c)); show();
        }));
        show();
      } },

    /* 5 · Evaluation workflow + profile */
    { group: "Evaluation", hint: "Run the evaluation to continue", gate: (d) => d.eb.evalRun,
      html: (d) => { const t = INVENTORY[0]; return `
      <div class="head-row"><div><div class="eyebrow">EVALUATION</div><h1 class="title sm">Not All Tissues Are the Same. Five checks before release.</h1></div>
        <div class="row-actions">${videoCard("processing")}<button class="btn btn-orange btn-lg" id="evalBtn" ${d.eb.evalRun ? "disabled" : ""}>${d.eb.evalRun ? "Evaluated ✓" : "▶ Run evaluation"}</button></div></div>
      <div class="eval-steps compact">${EVAL_STAGES.map((s, k) => `<div class="es ${d.eb.evalRun ? "done" : ""}"><span class="es-n">${d.eb.evalRun ? ICON.check : k + 1}</span><strong>${s.t}</strong><span>${s.d}</span></div>`).join("")}</div>
      <div class="eval-result ${d.eb.evalRun ? "show" : ""}" id="evalResult">
        <div class="specular mini">${hexMosaic(0.18)}<div class="sp-stats"><span><b>2,640</b>cells/mm²</span><span><b>58%</b>six-sided</span></div></div>
        <div class="profile">
          <div class="pf-id"><span>Tissue profile</span><strong>${t.id}</strong><span class="badge green">${ICON.check} Released</span></div>
          <div class="pf-grid">
            <span><small>Grade</small>${t.grade}</span><span><small>Endothelial cell density</small>${t.ecd.toLocaleString("en-IN")} cells/mm²</span>
            <span><small>Clarity</small>Clear, no scars</span><span><small>Serology</small>Negative</span>
            <span><small>Donor age · death to preservation</small>${t.donor} y · ${t.dtp} h</span><span><small>Potential use</small>${t.uses}</span>
          </div>
        </div>
      </div>`; },
      mount(el, d, run) {
        $("#evalBtn", el).onclick = async (e) => {
          e.target.disabled = true;
          for (const s of $$(".es", el)) { s.classList.add("next"); await wait(450); if (!alive(run)) return; s.classList.remove("next"); s.classList.add("done"); $(".es-n", s).innerHTML = ICON.check; }
          $("#evalResult", el).classList.add("show"); d.eb.evalRun = true; e.target.textContent = "Evaluated ✓"; refreshNav();
        };
      } },

    /* 6 · Suitability challenge */
    { group: "Evaluation", cls: "tight", hint: "Answer all three tissue challenges", gate: (d) => CHALLENGE.every((c) => d.eb.chal[c.id]?.done),
      html: () => `<div class="head-row"><div><div class="eyebrow">EVALUATION · GAME: WHICH SURGERY FITS?</div><h1 class="title sm">You're the evaluator. Tap every surgery each tissue could be used for.</h1></div><div class="score" id="score"></div></div>
        <div class="chal-tabs" id="chalTabs"></div><div id="chalBody"></div>`,
      mount(el, d) {
        const render = () => {
          const idx = d.eb.chalIdx, c = CHALLENGE[idx], st = d.eb.chal[c.id] || (d.eb.chal[c.id] = { sel: [], done: false });
          const right = CHALLENGE.filter((x) => d.eb.chal[x.id]?.ok).length;
          $("#score", el).innerHTML = `<b>${right}</b>/${CHALLENGE.length}`;
          $("#chalTabs", el).innerHTML = CHALLENGE.map((x, k) => { const s = d.eb.chal[x.id]; return `<button class="ct ${k === idx ? "on" : ""} ${s?.done ? (s.ok ? "ok" : "bad") : ""}" data-k="${k}">Tissue ${k + 1}${s?.done ? (s.ok ? " ✓" : " ✗") : ""}</button>`; }).join("");
          $("#chalBody", el).innerHTML = `<div class="chal">
            <div class="chal-tissue">
              <div class="ct-head"><strong>${c.id}</strong><span>Donor ${c.donor} y</span></div>
              ${hexMosaic(c.ecd > 2500 ? 0.15 : 0.5)}
              <dl class="kv"><dt>Endothelial cells</dt><dd>${c.ecd.toLocaleString("en-IN")} /mm²</dd><dt>Clarity</dt><dd>${c.clarity}</dd><dt>Stroma</dt><dd>${c.stroma}</dd><dt>Note</dt><dd>${c.extra}</dd></dl>
            </div>
            <div class="chal-ans">
              <div class="proc-grid">${PROCEDURES.map((p) => {
                let cls = st.sel.includes(p.id) ? "on" : "";
                if (st.done) cls += c.correct.includes(p.id) ? " right" : st.sel.includes(p.id) && !c.also.includes(p.id) ? " wrong" : st.sel.includes(p.id) ? " meh" : "";
                return `<button class="proc ${cls}" data-p="${p.id}" ${st.done ? "disabled" : ""}><strong>${p.name}</strong><span>${p.full}</span></button>`; }).join("")}</div>
              ${st.done ? `<div class="feedback ${st.ok ? "ok" : "bad"}"><strong>${st.ok ? c.win : "So close! Here's the thinking:"}</strong><p>${c.why}</p><p class="fb-ans">Best answer: <b>${c.correct.join(" · ")}</b>${c.also.length ? ` (also possible: ${c.also.join(", ")})` : ""}</p>
                ${idx < CHALLENGE.length - 1 ? `<button class="btn btn-primary" id="nextT">Next tissue →</button>` : `<span class="badge green big">${ICON.check} Challenge complete · ${right}/${CHALLENGE.length}</span>`}</div>`
                : `<button class="btn btn-orange btn-lg" id="checkBtn" ${st.sel.length ? "" : "disabled"}>Check my answer</button>`}
            </div></div>`;
          $$(".ct", el).forEach((b) => (b.onclick = () => { d.eb.chalIdx = +b.dataset.k; render(); }));
          $$(".proc", el).forEach((b) => (b.onclick = () => { const p = b.dataset.p; st.sel = st.sel.includes(p) ? st.sel.filter((x) => x !== p) : [...st.sel, p]; render(); }));
          const cb = $("#checkBtn", el); if (cb) cb.onclick = () => {
            const core = st.sel.filter((x) => !c.also.includes(x)).sort().join();
            st.ok = core === [...c.correct].sort().join(); st.done = true; render(); refreshNav();
          };
          const nb = $("#nextT", el); if (nb) nb.onclick = () => { d.eb.chalIdx++; render(); };
        };
        render();
      } },

    /* 7 · Inventory summary */
    { group: "Evaluation", cls: "tight",
      html: () => `
      <div class="head-row"><div><div class="eyebrow">EVALUATION · SUMMARY</div><h1 class="title sm">Evaluated tissues, now visible to surgeons on SightConnect.</h1></div></div>
      <div class="inv-grid">${INVENTORY.map((t, k) => `<div class="inv-mini" style="--i:${k}">
        <div class="im-top"><strong>${t.id}</strong><span class="badge ${t.endo ? "green" : "grey"}">${t.endo ? "Optical" : "Therapeutic"}</span></div>
        <span class="im-bank">${t.bank}</span>
        <div class="im-stats"><span><small>Grade</small>${t.grade}</span><span><small>ECD</small>${t.ecd ? t.ecd.toLocaleString("en-IN") : "n/a"}</span><span><small>Clarity</small>${t.clarity}</span></div>
        <div class="im-foot"><span>${t.type}</span><b>${t.uses}</b></div>
      </div>`).join("")}</div>
      ${note()}` },

    /* 8 · Quiz */
    quizStep({
      group: "Quiz", id: "eyebank-q", next: "Finish",
      title: "How well do you know the eye bank?",
      after: `<button class="btn btn-primary" data-go="distribution:0">Next: Cornea Distribution →</button>`,
      questions: [
        { q: "Before a cornea is released, the donor's blood is screened for…", opts: ["Blood sugar only", "HIV, hepatitis B & C and syphilis", "Nothing. The cornea is tested instead"], a: 1,
          yay: "Safety first. Correct!", why: "Corneas are released only when quality is good and serology for HIV, hepatitis B, hepatitis C and syphilis is negative." },
        { q: "A cornea has a low endothelial cell count but clear front layers. It's best suited for…", opts: ["PK (full thickness)", "ALK / DALK", "DSAEK"], a: 1,
          yay: "You read the layers like a pro!", why: "PK and EK depend on healthy endothelial cells. In ALK/DALK the patient keeps their own endothelium, so the donor's clear stroma is what matters." }
      ]
    })
  ]
};

/* Endothelial mosaic: irregularity 0 (perfect hexagons) → 1 (very irregular) */
function hexMosaic(irr = 0.2) {
  const r = 11, w = Math.sqrt(3) * r, cells = [];
  let seed = Math.round(irr * 1000) + 7; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let row = 0; row < 14; row++) for (let col = 0; col < 13; col++) {
    const cx = col * w + (row % 2 ? w / 2 : 0), cy = row * r * 1.5, s = 1 + (rnd() - 0.5) * irr * 1.4, pts = [];
    for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + (k * Math.PI) / 3 + (rnd() - 0.5) * irr * 0.6; pts.push(`${(cx + Math.cos(a) * r * s * 0.93).toFixed(1)},${(cy + Math.sin(a) * r * s * 0.93).toFixed(1)}`); }
    cells.push(`<polygon points="${pts.join(" ")}"/>`);
  }
  const id = "clip" + Math.random().toString(36).slice(2, 7);
  return `<svg class="mosaic" viewBox="0 0 230 200"><defs><clipPath id="${id}"><circle cx="115" cy="100" r="96"/></clipPath></defs>
    <circle cx="115" cy="100" r="98" class="m-bg"/><g clip-path="url(#${id})" class="m-cells">${cells.join("")}</g></svg>`;
}