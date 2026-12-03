/* Module 03 – Cornea Distribution: request → match → transfer → transplant → utilisation report */
const DS_DEFAULT = () => ({
  req: { age: 62, pid: "SC-PT-26-0412", eye: "Right", indication: "Corneal swelling after cataract surgery (PBK)",
    surgery: "DSAEK", minEcd: 2300, ageMin: 30, ageMax: 65, dtpMax: 12, prep: "Pre-cut", hospital: "Kochi Eye Hospital",
    city: "Kochi", surgeon: "Dr. R. Menon*", date: isoDate(addDays(2)) },
  reqId: "REQ-KOC-26-0412", sel: null, review: null, dispatched: false, rcpt: false, transit: false, received: false, txStep: -1, returned: false
});
const INDICATIONS = ["Corneal swelling after cataract surgery (PBK)", "Fuchs endothelial dystrophy", "Keratoconus", "Corneal scar after infection", "Corneal perforation / thinning", "Failed previous graft"];

function daysToSurgery(req) { return Math.max(0, Math.ceil((new Date(req.date) - new Date(isoDate(new Date()))) / 864e5)); }
function evaluateTissue(t, req) {
  const s = SURGERIES.find((x) => x.id === req.surgery), rows = [];
  const add = (label, need, have, ok) => rows.push({ label, need, have, ok });
  let suit = "y";
  if (t.medium === "Glycerol" && req.surgery !== "TK") suit = "n";
  else if (s.needsEndo && !t.endo) suit = "n";
  else if (s.needsStroma && !t.stromaClear) suit = "n";
  else if (t.precut && (req.surgery === "PK" || req.surgery === "DALK")) suit = "n";
  add("Suitable for surgery", s.label, t.uses, suit);
  if (s.needsEndo && req.minEcd) add("Endothelial cell density", `≥ ${req.minEcd.toLocaleString("en-IN")}`, t.ecd ? t.ecd.toLocaleString("en-IN") : "n/a", t.ecd >= req.minEcd ? "y" : "n");
  else add("Endothelial cell density", "Not required", t.ecd ? t.ecd.toLocaleString("en-IN") : "n/a", "y");
  add("Donor age", `${req.ageMin}–${req.ageMax} y`, `${t.donor} y`, t.donor >= req.ageMin && t.donor <= req.ageMax ? "y" : "r");
  add("Death to preservation", req.dtpMax ? `≤ ${req.dtpMax} h` : "Any", `${t.dtp} h`, !req.dtpMax || t.dtp <= req.dtpMax ? "y" : "r");
  const dts = daysToSurgery(req);
  add("Usable until surgery", `${dts} day${dts === 1 ? "" : "s"} away`, t.daysLeft > 60 ? "Months" : `${t.daysLeft} day${t.daysLeft === 1 ? "" : "s"} left`, t.daysLeft >= dts ? "y" : "n");
  let prepOk = "y", have = t.type;
  if (req.prep === "Pre-cut") prepOk = t.precut ? "y" : "r";
  if (req.prep === "Pre-stripped") prepOk = t.prestripped ? "y" : "r";
  add("Preparation", req.prep === "None" ? "Full thickness" : req.prep, have, prepOk);
  add("Serology", "Negative", "Negative", "y");
  const status = rows.some((r) => r.ok === "n") ? "fail" : rows.some((r) => r.ok === "r") ? "review" : "match";
  return { status, rows };
}
/* tissue chosen on the Match screen; a visitor who jumps in from the hub sees Sarala*'s tissue */
function selTissue(d) { if (!INVENTORY.some((x) => x.id === d.ds.sel)) d.ds.sel = INVENTORY[0].id; return INVENTORY.find((x) => x.id === d.ds.sel); }
const STATUS = { match: ["green", "Potential match"], review: ["orange", "Review required"], fail: ["grey", "Does not meet selected criteria"] };
const okIcon = (o) => (o === "y" ? `<span class="oi y">${ICON.check}</span>` : o === "r" ? `<span class="oi r">!</span>` : `<span class="oi n">${ICON.x}</span>`);

const TX_STEPS = {
  DSAEK: [["Tissue taken out of its preservation container and checked against the label", "vial"], ["Pre-cut donor back layer punched to size", "vial"], ["Patient's diseased endothelium stripped away", "strip"], ["Graft slides in through a small incision", "graft"], ["An air bubble presses it into place", "bubble"], ["Graft attached; the cornea starts to clear", "clear"]],
  DMEK: [["Tissue taken out of its preservation container and checked against the label", "vial"], ["Ultra-thin Descemet membrane graft stained and loaded", "vial"], ["Patient's diseased endothelium stripped away", "strip"], ["Graft injected and gently unfolded", "graft"], ["An air bubble presses it into place", "bubble"], ["Graft attached; the cornea starts to clear", "clear"]],
  PK: [["Tissue taken out of its preservation container and checked against the label", "vial"], ["Donor cornea punched to size", "vial"], ["Patient's cloudy central cornea removed", "remove"], ["Full-thickness donor button placed", "graft"], ["Stitched in place; the new window is clear", "clear"]],
  DALK: [["Tissue taken out of its preservation container and checked against the label", "vial"], ["Donor endothelium removed (the patient keeps their own)", "vial"], ["Patient's front layers removed down to Descemet's membrane", "remove"], ["Donor stroma placed and stitched", "graft"], ["The front of the cornea is clear again", "clear"]],
  TK: [["Tissue taken out of its preservation container and checked against the label", "vial"], ["Infected or thinned area removed", "remove"], ["Graft patched and stitched in place", "graft"], ["The eye is sealed and protected", "clear"]]
};

MODULES.distribution = {
  title: "Cornea Distribution · Matching & Transplantation",
  groups: ["Request", "Match", "Transfer", "Transplant", "Quiz"],
  init(d) { d.ds = d.ds || DS_DEFAULT(); },
  reset(d) { d.ds = DS_DEFAULT(); },
  steps: [
    /* 0 · Section hub */
    hubStep({
      eyebrow: "MODULE 03 · CORNEA DISTRIBUTION", title: "Matching &amp; Transplantation",
      lead: "Be the surgeon: request tissue, pick a match and follow it to the operating theatre.",
      art: "art-dist", boxes: [
        { ic: "📝", t: "Request", meta: "1 screen", d: "A Patient Needs a Donor Cornea. Create the tissue request.", go: "distribution:1" },
        { ic: "🤝", t: "Match", meta: "2 screens", d: "Available tissues on SightConnect. Compare, select and get eye-bank acceptance.", go: "distribution:2" },
        { ic: "📦", t: "Transfer", meta: "1 screen", d: "Dispatch, transit and handover, without breaking the cold chain.", go: "distribution:4" },
        { ic: "👁️", t: "Transplant", meta: "1 screen", d: "From the container to the patient's eye, then closing the loop with the eye bank.", go: "distribution:5" }
      ]
    }),

    /* 1 · Surgeon request form */
    { group: "Request", cls: "tight", next: "Submit request", hint: "Choose a surgery type", gate: (d) => !!d.ds.req.surgery,
      html: (d) => { const r = d.ds.req; const opt = (arr, v) => arr.map((x) => { const [val, lab] = Array.isArray(x) ? x : [x, x]; return `<option ${String(val) === String(v) ? "selected" : ""} value="${esc(val)}">${esc(lab)}</option>`; }).join("");
      return `
      <div class="head-row"><div><div class="eyebrow">MODULE 03 · CORNEA DISTRIBUTION · YOU ARE THE SURGEON</div><h1 class="title sm">A Patient Needs a Donor Cornea. Create the tissue request.</h1></div>
        <div class="row-actions"><div class="pt-strip"><span class="avatar">M</span><div><strong>Meena*, 62 · Palakkad</strong><span>Hazy vision in her right eye for months · plan: DSAEK</span></div></div>${videoCard("request", "Meena's diagnosis & referral")}</div></div>
      <div class="req-form">
        <fieldset class="rf"><legend>1 · Patient</legend>
          <label class="field"><span>Patient ID</span><input data-k="pid" value="${esc(r.pid)}"></label>
          <div class="f2"><label class="field"><span>Age</span><input type="number" min="0" max="110" data-k="age" data-num value="${r.age}"></label>
          <label class="field"><span>Eye</span><select data-k="eye">${opt(["Right", "Left"], r.eye)}</select></label></div>
          <label class="field"><span>Diagnosis / indication</span><select data-k="indication">${opt(INDICATIONS, r.indication)}</select></label>
        </fieldset>
        <fieldset class="rf"><legend>2 · Surgery</legend>
          <div class="chip-col">${SURGERIES.map((s) => `<button class="chip-lg ${r.surgery === s.id ? "on" : ""}" data-surg="${s.id}"><strong>${s.label}</strong><span>${s.full}</span></button>`).join("")}</div>
        </fieldset>
        <fieldset class="rf"><legend>3 · Tissue requirements</legend>
          <label class="field"><span>Minimum endothelial cell density</span><select data-k="minEcd" data-num>${opt([[0, "No minimum"], [2000, "≥ 2,000 cells/mm²"], [2300, "≥ 2,300 cells/mm²"], [2500, "≥ 2,500 cells/mm²"]], r.minEcd)}</select></label>
          <div class="f2"><label class="field"><span>Donor age from</span><select data-k="ageMin" data-num>${opt([18, 30, 40, 50], r.ageMin)}</select></label>
          <label class="field"><span>to</span><select data-k="ageMax" data-num>${opt([50, 65, 75, 90], r.ageMax)}</select></label></div>
          <label class="field"><span>Death to preservation</span><select data-k="dtpMax" data-num>${opt([[6, "≤ 6 h"], [8, "≤ 8 h"], [12, "≤ 12 h"], [0, "Any"]], r.dtpMax)}</select></label>
          <div class="field"><span>Preparation</span><div class="seg">${[["None", "Full thickness"], ["Pre-cut", "Pre-cut"], ["Pre-stripped", "Pre-stripped"]].map(([v, l]) => `<button class="${r.prep === v ? "on" : ""}" data-prep="${v}">${l}</button>`).join("")}</div></div>
        </fieldset>
        <fieldset class="rf"><legend>4 · Requesting centre</legend>
          <label class="field"><span>Hospital</span><input data-k="hospital" value="${esc(r.hospital)}"></label>
          <div class="f2"><label class="field"><span>City</span><input data-k="city" value="${esc(r.city)}"></label>
          <label class="field"><span>Surgeon</span><input data-k="surgeon" value="${esc(r.surgeon)}"></label></div>
          <label class="field"><span>Surgery date</span><input type="date" data-k="date" value="${r.date}" min="${isoDate(new Date())}"></label>
        </fieldset>
      </div>
      <p class="mini-note">Pre-filled for Meena*. Change anything you like. Serology negative is always required.</p>`; },
      mount(el, d) {
        const r = d.ds.req, clear = () => { d.ds.sel = null; d.ds.review = null; };
        $$("[data-k]", el).forEach((i) => i.addEventListener("change", () => { r[i.dataset.k] = "num" in i.dataset ? +i.value : i.value; clear(); }));
        const seg = (attr, key) => $$(`[data-${attr}]`, el).forEach((b) => (b.onclick = () => { r[key] = b.dataset[attr]; $$(`[data-${attr}]`, el).forEach((x) => x.classList.toggle("on", x === b)); clear(); }));
        seg("prep", "prep");
        $$("[data-surg]", el).forEach((b) => (b.onclick = () => {
          r.surgery = b.dataset.surg; const s = SURGERIES.find((x) => x.id === r.surgery);
          r.prep = r.surgery === "DSAEK" ? "Pre-cut" : r.surgery === "DMEK" ? "Pre-stripped" : "None";
          r.minEcd = s.needsEndo ? 2300 : 0; clear(); go("distribution", 1); toast(`${s.label} selected · requirements updated`);
        }));
      } },

    /* 2 · Inventory */
    { group: "Match", cls: "tight", hint: "Tap a tissue card to review it", gate: (d) => !!d.ds.sel,
      html: (d) => { const r = d.ds.req, s = SURGERIES.find((x) => x.id === r.surgery);
        const list = INVENTORY.filter((t) => t.bank !== "Eye bank, Hyderabad").map((t) => ({ t, e: evaluateTissue(t, r) })).sort((a, b) => ["match", "review", "fail"].indexOf(a.e.status) - ["match", "review", "fail"].indexOf(b.e.status));
        const n = list.filter((x) => x.e.status === "match").length;
      return `
      <div class="req-banner"><span class="badge green">${ICON.check} Request ${d.ds.reqId} submitted</span><span>${s.label} · ${esc(r.pid)}, ${r.age} y, ${r.eye.toLowerCase()} eye · ${s.needsEndo && r.minEcd ? "ECD ≥ " + r.minEcd.toLocaleString("en-IN") : "ECD not required"} · donor ${r.ageMin}–${r.ageMax} y · ${esc(r.city)}, ${fmtShort(new Date(r.date))}</span><button class="link" data-go="distribution:1">Edit</button></div>
      <div class="head-row"><div><div class="eyebrow">MATCH · AVAILABLE TISSUES ON SIGHTCONNECT</div><h1 class="title sm">${n} potential match${n === 1 ? "" : "es"}. Tap a tissue to compare it with Meena*'s needs.</h1></div>
        <div class="legend">${Object.values(STATUS).map(([c, l]) => `<span><i class="lg ${c}"></i>${l}</span>`).join("")}</div></div>
      <div class="inv-grid">${list.map(({ t, e }, k) => `<button class="inv-card st-${e.status} ${d.ds.sel === t.id ? "on" : ""}" data-tid="${t.id}" style="--i:${k}">
        <div class="ic-top"><span class="badge ${STATUS[e.status][0]}">${STATUS[e.status][1]}</span><span class="ic-km">${t.km.toLocaleString("en-IN")} km</span></div>
        <strong>${t.bank}</strong><span class="ic-id">${t.id}</span>
        <div class="ic-grid"><span><small>Donor age</small>${t.donor} y</span><span><small>Grade</small>${t.grade}</span><span><small>ECD</small>${t.ecd ? t.ecd.toLocaleString("en-IN") : "n/a"}</span>
        <span><small>Medium</small>${t.medium}</span><span><small>Expiry</small>${t.daysLeft > 60 ? "Months" : t.daysLeft + " d left"}</span></div>
      </button>`).join("")}</div>`; },
      mount(el, d) { $$(".inv-card", el).forEach((c) => (c.onclick = () => { d.ds.sel = c.dataset.tid; d.ds.review = null; go("distribution", 3); })); } },

    /* 3 · Compare → eye-bank acceptance → match */
    { group: "Match", cls: "tight", hint: "Send the request to the eye bank and wait for acceptance", gate: (d) => d.ds.review === "accepted",
      html: (d) => { const t = selTissue(d), e = evaluateTissue(t, d.ds.req); return `
      <div class="head-row"><div><div class="eyebrow">MATCH · COMPARE, SELECT &amp; EYE-BANK ACCEPTANCE</div><h1 class="title sm">${t.bank} · ${t.id}${t.story ? ` <em class="story">${t.story}</em>` : ""}</h1></div>
        <div class="row-actions"><span class="badge big ${STATUS[e.status][0]}">${STATUS[e.status][1]}</span><button class="btn btn-ghost" data-go="distribution:2">← Choose another</button></div></div>
      <div class="split split-match">
        <table class="cmp">
          <thead><tr><th>Criterion</th><th>Meena* needs</th><th>This tissue</th><th></th></tr></thead>
          <tbody>${e.rows.map((r) => `<tr class="r-${r.ok}"><td>${r.label}</td><td>${r.need}</td><td><b>${r.have}</b></td><td>${okIcon(r.ok)}</td></tr>`).join("")}
          <tr><td>Distance</td><td>${esc(d.ds.req.city)}</td><td><b>${t.city} · ${t.km.toLocaleString("en-IN")} km</b></td><td></td></tr></tbody>
        </table>
        <div class="accept-box">
          <ol class="accept-seq" id="accSeq">
            <li><span class="as-ic">1</span>Request ${d.ds.reqId} submitted</li>
            <li><span class="as-ic">2</span>Tissue ${t.id} selected</li>
            <li><span class="as-ic">3</span><span id="accTxt">Eye bank review</span></li>
          </ol>
          <div id="accResult"></div>
          <button class="btn btn-orange btn-lg block" id="sendBtn" ${d.ds.review ? "hidden" : ""}>Send to eye bank</button>
          <p class="note">Simulated acceptance.</p>
        </div>
      </div>`; },
      mount(el, d, run) {
        const t = selTissue(d), e = evaluateTissue(t, d.ds.req), lis = $$("#accSeq li", el);
        const setDone = (li, ok = true) => { li.classList.add("on", ok ? "ok" : "bad"); $(".as-ic", li).innerHTML = ok ? ICON.check : ICON.x; };
        const show = (result) => {
          setDone(lis[0]); setDone(lis[1]); setDone(lis[2], result === "accepted");
          if (result === "accepted") {
            $("#accTxt", el).textContent = "Accepted by eye bank";
            $("#accResult", el).innerHTML = `<div class="accept-stamp">${ICON.check}<span>MATCHED</span></div>
              <p class="mini-note">A potential donor tissue has been selected and accepted for this request.${e.status === "review" ? ` Accepted after review of: ${e.rows.filter((r) => r.ok === "r").map((r) => r.label.toLowerCase()).join(", ")}.` : ""}</p>${videoCard("match", "Watch the match & transfer")}`;
          } else {
            const why = e.rows.find((r) => r.ok === "n");
            $("#accTxt", el).textContent = "Declined by eye bank";
            $("#accResult", el).innerHTML = `<div class="banner red show">${ICON.warn} Not accepted: ${why.label.toLowerCase()} (needs ${why.need}, tissue has ${why.have}).</div><button class="btn btn-primary block" data-go="distribution:2">← Back to inventory</button>`;
          }
          bindCommon($("#accResult", el)); refreshNav();
        };
        if (d.ds.review) return show(d.ds.review);
        $("#sendBtn", el).onclick = async (ev) => {
          ev.target.hidden = true;
          setDone(lis[0]); await wait(350); if (!alive(run)) return; setDone(lis[1]); await wait(350); if (!alive(run)) return;
          lis[2].classList.add("on"); $(".as-ic", lis[2]).innerHTML = '<i class="spin"></i>'; $("#accTxt", el).textContent = "Eye bank reviewing…";
          await wait(e.status === "review" ? 2000 : 1400); if (!alive(run)) return;
          d.ds.review = e.status === "fail" ? "declined" : "accepted"; show(d.ds.review);
          toast(d.ds.review === "accepted" ? "Eye bank accepted. It's a match!" : "The eye bank declined this tissue", d.ds.review === "accepted" ? "ok" : "");
        };
      } },

    /* 4 · Transfer: the visitor touches the OT coordinator's signature box; dispatch, transit,
       arrival checks and the signed receipt then follow automatically (no separate dispatch button) */
    { group: "Transfer", cls: "tight", hint: "Touch the OT coordinator's signature box", gate: (d) => d.ds.received,
      html: (d) => { const t = selTissue(d), r = d.ds.req, fly = t.km > 400;
        const arr = fly ? "19:35" : `${String(12 + Math.ceil(t.km / 60)).padStart(2, "0")}:10`;
        const ms = [["Packed in a cold box with documents", t.city, "11:20"], ["Picked up by courier", t.city, "12:05"], [fly ? `Flight ${t.city} → ${r.city}` : `By road ${t.city} → ${r.city}`, "", fly ? "15:10" : "12:30"], ["Delivered to the operating theatre", r.city, arr]];
      return `
      <div class="head-row"><div><div class="eyebrow">TRANSFER · DISPATCH, TRANSIT &amp; HANDOVER</div><h1 class="title sm">${t.city} to ${esc(r.city)}, without breaking the cold chain.</h1></div>
        <div class="row-actions">${d.ds.received ? `<span class="badge green big">${ICON.check} Received &amp; signed</span>` : ""}</div></div>
      <div class="split split-56">
        <div class="col-visual"><div class="transit-map">
          <svg viewBox="0 0 600 340" id="tmap">
            <defs><pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.6" fill="#2A4A80"/></pattern></defs>
            <rect width="600" height="340" fill="url(#dots)" opacity=".8"/>
            <path id="troute" d="M470 70 C 470 170, 300 150, 175 215" fill="none" stroke="#E8702A" stroke-width="4" stroke-dasharray="10 8"/>
            <circle cx="470" cy="70" r="12" fill="#22B04B"/><text x="470" y="44" text-anchor="middle" class="tm-lbl">${t.city}</text>
            <circle cx="175" cy="215" r="12" fill="#E8702A"/><text x="155" y="221" text-anchor="end" class="tm-lbl">${esc(r.city)}</text>
            <text x="220" y="70" text-anchor="middle" class="tm-km">${t.km.toLocaleString("en-IN")} km · ${fly ? "by air" : "by road"}</text>
            <g id="tbox" transform="translate(470 70)"><rect x="-18" y="-14" width="36" height="28" rx="5" fill="#fff"/><rect x="-11" y="-6" width="22" height="5" rx="2" fill="#1F6FD6"/></g>
          </svg>
          <div class="box-label"><b>${t.id}</b><span>${t.type} · ${t.medium === "Glycerol" ? "room temp." : "2–8 °C, do not freeze"}</span><span>To: ${esc(r.hospital)} · Ref ${d.ds.reqId}/DSP</span></div>
          <span class="chip-temp" id="tTemp">Cold chain 4.1 °C ✓</span>
        </div></div>
        <div class="col-text">
          <ol class="milestones" id="tMs">${ms.map(([a, b, c]) => `<li class="${d.ds.transit ? "done" : ""}"><span class="ms-dot">${ICON.check}</span><div><strong>${a}</strong>${b ? `<span>${b}</span>` : ""}</div><b>${c}</b></li>`).join("")}</ol>
          <div class="receipt mini show" id="rcpt">
            <div class="rc-head"><strong>Digital handover receipt</strong><span>${d.ds.reqId}/RCV</span></div>
            <ul class="rc-checks">${["Seal intact", "Label matches request", "4.1 °C on arrival", "Documents complete"].map((x) => `<li>${okIcon("y")}${x}</li>`).join("")}</ul>
            <div class="sig-pad sm ${d.ds.received ? "signed" : ""}" id="rcSig" role="button" tabindex="0" aria-label="OT coordinator's signature: touch to sign"><svg viewBox="0 0 300 70"><path d="M14 46c14-30 26-34 30-8s16 10 26-10 22-14 24 6 30 8 40-12 18-4 30 8 36-6 60 0" fill="none" stroke="#1F6FD6" stroke-width="3" stroke-linecap="round"/></svg><span>OT coordinator's signature: touch to sign</span></div>
          </div>
          <p class="note">Illustrative route and times.</p>
        </div>
      </div>`; },
      mount(el, d, run) {
        const path = $("#troute", el), box = $("#tbox", el), L = path.getTotalLength();
        const place = (f) => { const p = path.getPointAtLength(L * f); box.setAttribute("transform", `translate(${p.x} ${p.y})`); };
        if (d.ds.transit || d.ds.received) place(1);
        let busy = false;
        /* one touch on the signature box runs the whole handover: dispatch → transit → arrival → signature */
        const sign = async () => {
          if (d.ds.received || busy) return;
          busy = true; d.ds.rcpt = true;
          const sig = $("#rcSig", el); sig.setAttribute("aria-busy", "true");
          if (!d.ds.transit) {
            toast("Tissue sealed and dispatched");
            const lis = $$("#tMs li", el), temps = ["4.0", "4.2", "4.1", "4.1"];
            for (let k = 0; k < lis.length; k++) {
              lis[k].classList.add("active");
              const from = k === 0 ? 0 : (k - 1) / (lis.length - 1), to = k / (lis.length - 1);
              for (let s = 0; s <= 16; s++) { if (!alive(run)) return; place(from + ((to - from) * s) / 16); await wait(28); }
              await wait(150); if (!alive(run)) return;
              lis[k].classList.remove("active"); lis[k].classList.add("done"); $("#tTemp", el).textContent = `Cold chain ${temps[k]} °C ✓`;
            }
            d.ds.transit = true;
          }
          sig.classList.add("signed"); sig.removeAttribute("aria-busy"); d.ds.received = true;
          const ra = $(".head-row .row-actions", el); if (ra && !$(".badge.green.big", ra)) ra.insertAdjacentHTML("beforeend", `<span class="badge green big">${ICON.check} Received &amp; signed</span>`);
          toast("Delivered and signed. Receipt shared with the eye bank", "ok"); refreshNav();
        };
        $("#rcSig", el).addEventListener("click", sign);
        $("#rcSig", el).addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); sign(); } });
      } },

    /* 5 · Transplant + utilisation report (infographic removed, merged) */
    { group: "Transplant", cls: "tight", hint: "Return the report to the eye bank", gate: (d) => d.ds.returned,
      html: (d) => { const t = selTissue(d), r = d.ds.req, s = SURGERIES.find((x) => x.id === r.surgery), steps = TX_STEPS[r.surgery]; return `
      <div class="head-row"><div><div class="eyebrow">TRANSPLANT · ${s.label} · ${fmtShort(new Date(r.date)).toUpperCase()} · ${esc(r.city).toUpperCase()}</div><h1 class="title sm">From the container to the patient's eye.</h1></div>${videoCard("transplant", "Watch Meena's DSAEK")}</div>
      <div class="split">
        <div class="col-visual"><div class="paper ${d.ds.returned ? "returned" : ""}" id="paper">
          <div class="pp-head"><div><b>TISSUE UTILISATION REPORT</b><span>Return to issuing eye bank within 24 h of surgery</span></div><span class="pp-no">${t.id}/UR</span></div>
          <table class="pp-table">
            <tr><th>Tissue ID</th><td>${t.id}</td><th>Eye bank</th><td>${t.bank}</td></tr>
            <tr><th>Receiving hospital</th><td>${esc(r.hospital)}, ${esc(r.city)}</td><th>Surgeon</th><td>${esc(r.surgeon)}</td></tr>
            <tr><th>Patient ID</th><td>${esc(r.pid)}</td><th>Eye</th><td>${r.eye}</td></tr>
            <tr><th>Surgery</th><td>${s.label}</td><th>Date</th><td>${fmtDate(new Date(r.date))}</td></tr>
            <tr><th>Utilisation status</th><td colspan="3"><span class="pp-box">☑</span> Transplanted &nbsp; <span class="pp-box">☐</span> Not used &nbsp; <span class="pp-box">☐</span> Returned</td></tr>
            <tr><th>Tissue condition at use</th><td colspan="3">Satisfactory · no adverse event noted</td></tr>
            <tr><th>Documentation</th><td colspan="3">Request ${d.ds.reqId} · dispatch note · handover receipt</td></tr>
          </table>
          <div class="pp-sign"><span>Surgeon's signature</span><svg viewBox="0 0 200 40"><path d="M6 30c12-24 20-24 24-4s12 6 18-8 14-8 16 4 22 2 30-8 20 4 40-2 30-4 50 0" fill="none" stroke="#1F3A8A" stroke-width="2.4"/></svg></div>
          <div class="pp-stamp">RECEIVED<br><small>${t.bank.toUpperCase()}</small></div>
        </div></div>
        <div class="col-text">
          <ol class="tx-steps">${steps.map(([st], k) => `<li><span class="tx-n">${k + 1}</span>${st}</li>`).join("")}</ol>
          <div class="eyebrow">TRANSPLANT · UTILISATION REPORT</div>
          <h2 class="title sm">Closing the loop with the eye bank.</h2>
          <p class="lead">After surgery the hospital confirms how the tissue was used. The eye bank records it, and the donor family's gift is accounted for.</p>
          <button class="btn btn-orange btn-lg" id="retBtn" ${d.ds.returned ? "disabled" : ""}>${d.ds.returned ? "Returned to eye bank ✓" : "Return report to eye bank"}</button>
        </div>
      </div>`; },
      mount(el, d) { $("#retBtn", el).onclick = (e) => { e.target.disabled = true; e.target.textContent = "Returned to eye bank ✓"; $("#paper", el).classList.add("returned"); d.ds.returned = true; toast("Utilisation report received by the eye bank", "ok"); refreshNav(); }; } },

    /* 6 · Quiz */
    quizStep({
      group: "Quiz", id: "distribution-q", next: "Finish",
      title: "Surgeon's quick quiz",
      after: `<button class="btn btn-primary" data-go="sarathi:0">Next: Sarathi →</button>`,
      questions: [
        { q: "Meena* needs only her inner cell layer replaced. Which surgery fits?", opts: ["PK (full thickness)", "DSAEK / DMEK (endothelial keratoplasty)", "DALK (front layers)"], a: 1,
          yay: "Spot on, doctor!", why: "Endothelial keratoplasty (DSAEK or DMEK) replaces just the back layer, held in place by an air bubble. Her swollen cornea clears as the new cells pump fluid out." },
        { q: "Why does the tissue travel in a cold box at 2–8 °C?", opts: ["To freeze it solid", "To keep the cells healthy until surgery", "To make it lighter for the flight"], a: 1,
          yay: "Cool answer. Literally!", why: "Corneas are stored refrigerated at 2–8 °C, never frozen. A temperature logger proves the cold chain held all the way to the theatre." },
        { q: "The surgery is done. What goes back to the eye bank?", opts: ["Nothing. Job done!", "A utilisation report", "The empty cold box only"], a: 1,
          yay: "Loop closed!", why: "The utilisation report tells the eye bank how the tissue was used, so every donor family's gift is accounted for." }
      ]
    })
  ]
};

function txSvg(surg) {
  // cornea dome: centre (300, 391.65), r = 220
  return `<svg class="tx p-${surg}" viewBox="0 0 760 420" aria-label="Transplant animation">
    <rect x="0" y="0" width="760" height="420" fill="none"/>
    <g class="g-iris"><rect x="104" y="318" width="150" height="14" rx="5" fill="#8B5A2B"/><rect x="346" y="318" width="150" height="14" rx="5" fill="#8B5A2B"/><text x="104" y="352" class="tx-lbl">Iris</text></g>
    <path class="g-cornea" d="M100 300 A220 220 0 0 1 500 300" fill="none" stroke-width="26" stroke-linecap="round"/>
    <path class="g-endo" d="M110 302 A208 208 0 0 1 490 302" fill="none" stroke-width="4"/>
    <path class="g-remove-full" d="M173.8 211.4 A220 220 0 0 1 426.2 211.4" fill="none" stroke-width="30"/>
    <path class="g-remove-ant" d="M170.1 206.1 A226.5 226.5 0 0 1 429.9 206.1" fill="none" stroke-width="15"/>
    <path class="g-pk" d="M173.8 211.4 A220 220 0 0 1 426.2 211.4" fill="none" stroke-width="26"/>
    <path class="g-dalk" d="M170.1 206.1 A226.5 226.5 0 0 1 429.9 206.1" fill="none" stroke-width="13"/>
    <path class="g-ek" d="M171.4 238.4 A200 200 0 0 1 428.6 238.4" fill="none" stroke-linecap="round"/>
    <g class="g-sut"><path d="M166 196l18 26M176 190l14 30M434 196l-18 26M424 190l-14 30" stroke="#1F3A8A" stroke-width="3" stroke-linecap="round"/></g>
    <circle class="g-bubble" cx="300" cy="292" r="88"/>
    <text x="300" y="150" text-anchor="middle" class="tx-lbl t-swollen">Cornea, swollen</text>
    <text x="300" y="150" text-anchor="middle" class="tx-lbl t-clear">Cornea, clearing</text>
    <text x="300" y="296" text-anchor="middle" class="tx-lbl t-bubble">Air bubble</text>
    <g class="g-vial" transform="translate(620 170)">
      <rect x="-40" y="0" width="80" height="140" rx="12" fill="#fff" stroke="#9AA8BD" stroke-width="3"/>
      <rect x="-37" y="40" width="74" height="97" rx="9" fill="#F7C9A4" opacity=".55"/>
      <rect x="-46" y="-16" width="92" height="20" rx="5" fill="#1F6FD6"/>
      <ellipse class="disc" cx="0" cy="92" rx="26" ry="8" fill="#E8702A"/>
      <text x="0" y="168" text-anchor="middle" class="tx-lbl">Donor tissue</text>
    </g>
  </svg>`;
}
