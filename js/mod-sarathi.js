/* Module 04 – Sarathi: post-transplant patient care */
const SA_DEFAULT = () => ({
  onb: false, edu: {}, chat: [], fb: { other: "", sent: false },
  rx: { obs: ["Vision Improving", "Graft Clear"], meds: [["Prednisolone acetate 1% (steroid)", "1 drop", "4 times a day"], ["Moxifloxacin 0.5% (antibiotic)", "1 drop", "4 times a day"], ["Lubricating drops (CMC 0.5%)", "1 drop", "4 times a day"]], next: "", notes: "Graft attached. Continue drops; steroid taper as per surgeon's plan." },
  rxSaved: false, shared: false, sharedNote: "", tab: "A", mon: {}, events: []
});
const MEDS = ["Prednisolone acetate 1% (steroid)", "Loteprednol 0.5% (steroid)", "Moxifloxacin 0.5% (antibiotic)", "Lubricating drops (CMC 0.5%)", "Timolol 0.5% (pressure-lowering)"];
const FREQ = ["Every 2 hours", "6 times a day", "4 times a day", "3 times a day", "2 times a day", "Once a day", "At bedtime"];
const OBS = ["Vision Improving", "Graft Clear", "Eye Pressure Raised", "Others"];
const SCHEDULE = [["Day 1", "Kochi", "Post-op check"], ["Week 1", "Kochi", "Graft & pressure check · onboarding"], ["Week 4", "Palakkad", "Local doctor review"], ["Month 3", "Palakkad", "Steroid taper review"], ["Month 6", "Palakkad", "Vision & graft review"], ["Year 1", "Kochi", "Specialist review"]];
const CHAT = {
  "How do I put in my eye drops?": { a: "Wash your hands, tilt your head back and pull down your lower eyelid. Put in one drop without touching the bottle tip, then close your eye for a minute. Wait 5 minutes between different drops. Always follow the schedule your doctor gave you.", act: "Open the eye-drop guide" },
  "Can I watch TV or use my phone?": { a: "Usually yes, in moderation. Take regular breaks to rest your eyes. If your doctor gave you specific advice, follow that first." },
  "My eye is red and painful today": { a: "Redness and pain can be warning signs after a transplant. I can't assess this, but please contact your care team today. You can raise an SOS and a counsellor will call you.", warn: true },
  "When is my next check-up?": { a: "Your Week 4 review is with Dr. A. Nair* in Palakkad on 30 Dec at 10:00. I'll remind you the day before." }
};

const CHAT_STEP = { group: "Onboarding", cls: "tight",
      html: (d) => `
      <div class="split split-chat">
        <div class="col-text">
          <div class="eyebrow">SARATHI · SIGHTCONNECT CHATBOT</div>
          <h1 class="title sm">Questions at 10 pm? Meena* can ask.</h1>
          <p class="lead">Tap a question to try it. The chatbot shares approved guidance and always points the patient to their care team. It never makes a diagnosis.</p>
          <div class="q-chips">${Object.keys(CHAT).map((q) => `<button class="chip" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
          <button class="btn btn-primary" data-video="chatbot">${ICON.play} Watch the chatbot screen recording</button>
        </div>
        <div class="col-visual"><div class="phone"><div class="ph-cam"></div>
          <div class="ph-head"><span class="ph-av">S</span><div><strong>Sarathi assistant</strong><small>SightConnect</small></div></div>
          <div class="ph-chat" id="phChat"><div class="msg bot">Namaste Meena*! I'm your Sarathi assistant. How can I help today?</div></div>
        </div></div>
      </div>`,
      mount(el, d, run) {
        const box = $("#phChat", el);
        const add = (cls, html) => { const m = document.createElement("div"); m.className = "msg " + cls; m.innerHTML = html; box.appendChild(m); box.scrollTop = box.scrollHeight; return m; };
        $$("[data-q]", el).forEach((b) => (b.onclick = async () => {
          const q = b.dataset.q, r = CHAT[q]; add("me", esc(q));
          const typing = add("bot typing", "<i></i><i></i><i></i>"); await wait(900); if (!alive(run)) return; typing.remove();
          const m = add("bot" + (r.warn ? " warn" : ""), esc(r.a));
          if (r.act) { const x = document.createElement("button"); x.className = "msg-act"; x.textContent = r.act + " →"; x.onclick = () => openPdf("medicines"); m.appendChild(x); }
          if (r.warn) { const x = document.createElement("button"); x.className = "msg-act sos"; x.textContent = "Raise SOS"; x.onclick = () => { d.sa.tab = "C"; go("sarathi", 6); }; m.appendChild(x); }
        }));
      } };
const RX_STEP = { group: "Local doctor", cls: "tight", hint: "Save the prescription to the patient history", gate: (d) => d.sa.rxSaved,
      html: (d) => { const rx = d.sa.rx; return `
      <div class="head-row"><div><div class="eyebrow">SARATHI · LOCAL DOCTOR · WEEK 4 · PALAKKAD</div><h1 class="title sm">You're Dr. A. Nair*. Write Meena*'s prescription.</h1></div>
        <div class="care-tri"><span class="ct-n p">Meena*<small>Patient</small></span><i></i><span class="ct-n l">Dr. A. Nair*<small>Local doctor</small></span><i></i><span class="ct-n s">Dr. R. Menon*<small>Primary surgeon</small></span></div></div>
      <div class="rx ${d.sa.rxSaved ? "saved" : ""}">
        <div class="rx-head"><span class="rx-symbol">℞</span><div><strong>Dr. A. Nair*, Eye Clinic, Palakkad</strong><span>Shared-care prescription · Sarathi</span></div>
          <dl class="kv sm"><dt>Patient ID</dt><dd>SC-PT-26-0412 · Meena*, 62</dd><dt>Visit date</dt><dd>30 Dec 2026</dd></dl></div>
        <div class="rx-body">
          <div class="rx-col"><h4>Observations</h4><div class="chip-wrap">${OBS.map((o) => `<button class="chip ${rx.obs.includes(o) ? "on" : ""}" data-obs="${o}">${o}</button>`).join("")}</div>
            <h4>Next follow-up</h4><input type="date" class="inp" data-rx="next" value="${rx.next}">
            <h4>Doctor's notes</h4><textarea class="inp" data-rx="notes" rows="3">${esc(rx.notes)}</textarea></div>
          <div class="rx-col"><h4>Medication / eye drops</h4>
            <div class="med-rows">${rx.meds.map((m, k) => `<div class="med-row" data-row="${k}">
              <select data-m="0">${MEDS.map((x) => `<option ${x === m[0] ? "selected" : ""}>${x}</option>`).join("")}</select>
              <select data-m="1">${["1 drop", "2 drops"].map((x) => `<option ${x === m[1] ? "selected" : ""}>${x}</option>`).join("")}</select>
              <select data-m="2">${FREQ.map((x) => `<option ${x === m[2] ? "selected" : ""}>${x}</option>`).join("")}</select>
              <button class="icon-btn" data-del="${k}" aria-label="Remove">${ICON.x}</button></div>`).join("")}</div>
            ${rx.meds.length < 4 ? `<button class="btn btn-ghost btn-sm" id="addMed">+ Add medicine</button>` : ""}
            <div class="rx-save"><button class="btn btn-orange btn-lg" id="rxSave" ${d.sa.rxSaved ? "disabled" : ""}>${d.sa.rxSaved ? "Saved &amp; shared ✓" : "Save &amp; share with primary surgeon"}</button></div>
          </div>
        </div>
      </div>
      <div class="surgeon-ack ${d.sa.shared ? "show" : ""}" id="ack"><span class="badge green">${ICON.check} Saved to Meena*'s record · viewed by Dr. R. Menon*, Kochi</span><p id="ackNote">${ackText(d.sa.sharedNote)}</p></div>
      ${note("Illustrative prescription for demonstration only. Not medical advice.")}`; },
      mount(el, d, run) {
        const rx = d.sa.rx;
        const dirty = () => { if (d.sa.rxSaved) { d.sa.rxSaved = false; d.sa.shared = false; const b = $("#rxSave", el); b.disabled = false; b.textContent = "Save & share changes"; $("#ack", el).classList.remove("show"); refreshNav(); } };
        $$("[data-obs]", el).forEach((b) => (b.onclick = () => { const o = b.dataset.obs; rx.obs = rx.obs.includes(o) ? rx.obs.filter((x) => x !== o) : [...rx.obs, o]; b.classList.toggle("on"); dirty(); }));
        $$("[data-rx]", el).forEach((i) => i.addEventListener("input", () => { rx[i.dataset.rx] = i.value; dirty(); }));
        $$(".med-row", el).forEach((r) => $$("select", r).forEach((s) => s.addEventListener("change", () => { rx.meds[+r.dataset.row][+s.dataset.m] = s.value; dirty(); })));
        $$("[data-del]", el).forEach((b) => (b.onclick = () => { rx.meds.splice(+b.dataset.del, 1); dirty(); go("sarathi", 4); }));
        const add = $("#addMed", el); if (add) add.onclick = () => { rx.meds.push([MEDS[3], "1 drop", "4 times a day"]); dirty(); go("sarathi", 4); };
        $("#rxSave", el).onclick = async (e) => {
          if (!rx.meds.length) return toast("Add at least one medicine");
          e.target.disabled = true; e.target.textContent = "Saving…"; await wait(700);
          if (!alive(run)) return;
          rx.notes = $("[data-rx=notes]", el).value; d.sa.sharedNote = rx.notes.trim();
          d.sa.rxSaved = true; d.sa.shared = true; e.target.textContent = "Saved & shared ✓"; $(".rx", el).classList.add("saved"); $("#ackNote", el).textContent = ackText(d.sa.sharedNote); $("#ack", el).classList.add("show");
          d.sa.events = d.sa.events.filter((x) => x.k !== "rx" && x.k !== "share");
          d.sa.events.push({ k: "rx", date: "30 Dec", t: "Local doctor visit · prescription saved", s: `Dr. A. Nair* · ${rx.meds.map((m) => m[0].split(" (")[0]).join(", ")}`, c: "blue" });
          d.sa.events.push({ k: "share", date: "30 Dec", t: "Records shared with primary surgeon", s: `Note: ${ackText(d.sa.sharedNote)} · Dr. R. Menon* reviewed`, c: "green" });
          toast("Saved and shared with Dr. R. Menon*", "ok"); refreshNav();
        };
      } };
/* events not listed again in the patient history: the local-doctor entries are fixed entries below,
   and these monitoring check-ins / alerts are not shown */
const HIST_HIDE = ["rx", "share", "B-I have a concern", "B-I need help", "E-risk"];
const HISTORY_STEP = { group: "History", cls: "tight",
      html: (d) => { const ev = [
        { date: "2 Dec", t: "DSAEK transplant · right eye", s: "Dr. R. Menon*, Kochi · tissue BLR-26-1187", c: "orange" },
        { date: "9 Dec", t: "Onboarded on Sarathi", s: "Consent, contacts, schedule, local doctor linked", c: "green" },
        { date: "9 Dec", t: "Educational materials shared", s: "Post-op care · eye drops · warning signs", c: "blue" },
        { date: "29 Dec", t: "Appointment reminder sent", s: "Week 4 review, Palakkad", c: "grey" },
        { date: "30 Dec", t: "Local doctor visit · prescription saved", s: "Dr. A. Nair* · Prednisolone acetate 1%, Moxifloxacin 0.5%, Lubricating drops", c: "blue" },
        { date: "30 Dec", t: "Records shared with primary surgeon", s: "Note: “Graft attached. Continue drops; steroid taper as per surgeon's plan.” · Dr. R. Menon* reviewed", c: "green" },
        ...d.sa.events.filter((x) => !HIST_HIDE.includes(x.k)) ];
      return `
      <div class="head-row"><div><div class="eyebrow">SARATHI · PATIENT HISTORY</div><h1 class="title sm">Meena*'s care, in one place.</h1></div></div>
      <div class="split split-hist">
        <div class="hist-side">
          <div class="patient-file sm"><div class="pf-who"><span class="avatar">M</span><div><strong>Meena*, 62</strong><span>SC-PT-26-0412 · Palakkad</span></div></div>
          <dl class="kv sm"><dt>Surgery</dt><dd>DSAEK · right eye · 2 Dec</dd><dt>Primary surgeon</dt><dd>Dr. R. Menon*, Kochi</dd><dt>Local doctor</dt><dd>Dr. A. Nair*, Palakkad</dd></dl></div>
          <div class="next-fu"><small>NEXT FOLLOW-UP</small><strong>${fmtDate(new Date(d.sa.rx.next || "2027-01-27"))}</strong><span>Dr. A. Nair*, Palakkad</span></div>
          <div class="rx-mini"><small>CURRENT PRESCRIPTION</small>${d.sa.rx.meds.map((m) => `<span>${m[0].split(" (")[0]} · ${m[1]} · ${m[2]}</span>`).join("")}${d.sa.rxSaved ? `<span>Note to surgeon: ${esc(ackText(d.sa.sharedNote))}</span>` : `<em>Not yet updated this visit. <button class="link" data-go="sarathi:4">Write prescription →</button></em>`}</div>
        </div>
        <ol class="timeline">${ev.map((e, k) => `<li class="tl-${e.c}" style="--i:${k}"><span class="tl-date">${e.date}</span><span class="tl-dot"></span><div><strong>${e.t}</strong><span>${e.s}</span></div></li>`).join("")}</ol>
      </div>`; } };

MODULES.sarathi = {
  title: "Sarathi · Post-Transplant Patient Care",
  groups: ["Components", "Onboarding", "Local doctor", "Monitoring", "History", "Feedback"],
  init(d) { d.sa = d.sa || SA_DEFAULT(); if (!d.sa.rx.next) d.sa.rx.next = "2027-01-27"; },
  reset(d) { d.sa = SA_DEFAULT(); d.sa.rx.next = "2027-01-27"; },
  steps: [
    /* 0 · Section hub */
    hubStep({
      eyebrow: "MODULE 04 · SARATHI", title: "Post-Transplant Patient Care",
      lead: "See how patients are supported after surgery, close to home.",
      art: "art-sarathi", boxes: [
        { ic: "👋", t: "Onboarding", meta: "2 screens", d: "Patient enters the post-transplant care pathway", go: "sarathi:2" },
        { ic: "💬", t: "SightConnect &amp; Chatbot", meta: "1 screen", d: "Answers patient questions with approved guidance", go: "sarathi:3" },
        { ic: "🔔", t: "Continuous Monitoring", meta: "2 screens", d: "Sarathi keeps watch between visits, with the patient's history in one place.", go: "sarathi:5" },
        { ic: "🩺", t: "Local Doctor Network", meta: "1 screen", d: "Local doctors connected with the primary surgical centre", go: "sarathi:4" }
      ]
    }),

    /* 1 · Components */
    { group: "Components", next: "Start onboarding",
      html: () => `
      <div class="head-row"><div><div class="eyebrow">MODULE 04 · SARATHI</div><h1 class="title">Transplantation Is Not the End of Care.</h1>
        <p class="lead">An LVPEI study found that by three years, 78% of transplant eyes were lost to follow-up, and graft rejection often goes unnoticed. Sarathi keeps patients connected to care close to home. Tap a component.</p></div></div>
      <div class="comp-grid">
        ${[["Patient Onboarding", "Patient enters the post-transplant care pathway", "👋", "go:2"], ["SightConnect Chatbot", "Answers patient questions with approved guidance", "💬", "go:3"], ["Local Doctor Network", "Local doctors connected with the primary surgical centre", "🩺", "go:4"]]
          .map(([t, s, ic, a], k) => `<button class="comp-card" data-comp="${a}" style="--i:${k}"><span class="cc-ic">${ic}</span><strong>${t}</strong><span>${s}</span><i>→</i></button>`).join("")}
      </div>${note("Confirm which Sarathi features are live and which are proposed with the UCCM team.")}`,
      mount(el) {
        $$(".comp-card", el).forEach((b) => (b.onclick = () => {
          const a = b.dataset.comp;
          if (a.startsWith("go:")) return go("sarathi", +a.slice(3));
          openLightbox(a === "sched" ? scheduleHtml() : idCardHtml(), "lb-wide");
        }));
      } },

    /* 2 · Onboarding + care package */
    { group: "Onboarding", cls: "tight", hint: "Onboard Meena* to continue", gate: (d) => d.sa.onb,
      html: (d) => `
      <div class="head-row"><div><div class="eyebrow">SARATHI · ONBOARDING · 9 DEC · KOCHI</div><h1 class="title sm">A counsellor explains Meena* the importance of follow up adherence to protect her graft.</h1></div>${videoCard("onboarding", "Surgeon shares records · local doctor connected")}</div>
      <div class="split split-onb">
        <div class="col-text">
          <ol class="flow-list compact" id="onbList">${["Patient information & consent", "Surgery details added", "Follow-up schedule created", "Linked to Dr. A. Nair*, Palakkad", "Materials & chatbot shared"]
            .map((t) => `<li class="${d.sa.onb ? "done" : ""}"><span class="fl-dot">${ICON.check}</span><div><strong>${t}</strong></div></li>`).join("")}</ol>
          <button class="btn btn-orange btn-lg" id="onbBtn" ${d.sa.onb ? "disabled" : ""}>${d.sa.onb ? "Onboarded ✓" : "Onboard Meena*"}</button>
        </div>
        <div class="col-text">
          <div class="edu-head"><strong>Care Package</strong><span>Tap a card</span></div>
          <div class="pdf-btns row">${["postop", "medicines"].map((k) => `<button class="btn btn-ghost btn-sm" data-pdf="${k}">${ICON.pdf} ${PDFS[k].title}</button>`).join("")}
            <button class="btn btn-ghost btn-sm" data-care="sched">📅 Follow-up schedule</button><button class="btn btn-ghost btn-sm" data-care="id">🪪 Patient ID card</button></div>
        </div>
      </div>`,
      mount(el, d, run) {
        $("#onbBtn", el).onclick = async (e) => {
          e.target.disabled = true;
          for (const li of $$("#onbList li", el)) { li.classList.add("active"); await wait(300); if (!alive(run)) return; li.classList.remove("active"); li.classList.add("done"); }
          d.sa.onb = true; e.target.textContent = "Onboarded ✓"; toast("Meena* is onboarded on Sarathi", "ok"); refreshNav();
        };
        $$("[data-care]", el).forEach((b) => (b.onclick = () => openLightbox(b.dataset.care === "sched" ? scheduleHtml() : idCardHtml(), "lb-wide")));
      } },

    /* 3 · Chatbot */
    CHAT_STEP,

    /* 4 · Local doctor prescription + share */
    RX_STEP,

    /* 5 · Continuous Monitoring section: 2 boxes */
    hubStep({
      group: "Monitoring",
      eyebrow: "SARATHI · CONTINUOUS MONITORING", title: "Continuous Monitoring",
      lead: "Sarathi keeps watch between visits, and keeps Meena*'s care in one place.",
      art: "art-sarathi", cols: 2, boxes: [
        { ic: "🔔", t: "Continuous Monitoring", meta: "1 screen", d: "Sarathi keeps watch between visits. Try a scenario or two.", go: "sarathi:6" },
        { ic: "🗂️", t: "History", meta: "1 screen", d: "Meena*'s care, in one place.", go: "sarathi:7" }
      ]
    }),

    /* 6 · Monitoring */
    { group: "Monitoring", cls: "tight",
      html: (d) => `
      <div class="head-row"><div><div class="eyebrow">SARATHI · CONTINUOUS MONITORING</div><h1 class="title sm">Sarathi keeps watch between visits. Try a scenario or two.</h1></div></div>
      <div class="mon-tabs">${MON.map((m) => `<button class="mt ${d.sa.tab === m.k ? "on" : ""} ${d.sa.mon[m.k] ? "seen" : ""}" data-tab="${m.k}"><b>${m.k}</b>${m.t}${d.sa.mon[m.k] ? ` <span>${ICON.check}</span>` : ""}</button>`).join("")}</div>
      <div class="mon-body" id="monBody"></div>`,
      mount(el, d, run) {
        $$(".mt", el).forEach((b) => (b.onclick = () => { d.sa.tab = b.dataset.tab; go("sarathi", 6); }));
        const m = MON.find((x) => x.k === d.sa.tab); $("#monBody", el).innerHTML = m.html(d); m.mount($("#monBody", el), d, run);
      } },

    /* 7 · History */
    HISTORY_STEP,

    /* 8 · Feedback */
    { group: "Feedback", next: "Finish",
      html: (d) => `
      <div class="split">
        <div class="col-text">
          <div class="eyebrow">SARATHI · CARE CONTINUES LONG AFTER THE TRANSPLANT</div>
          <div class="chain sm">${["Transplant", "Onboarding", "Local doctor", "Monitoring", "Specialist", "Follow-up"].map((x, k) => `<span style="--i:${k}">${x}</span>`).join("<i>→</i>")}</div>
          <h1 class="title sm">What else do you think patients should receive right after a corneal transplant?</h1>
          <p class="central">“From the gift of sight to the continuity of care – every step is connected.”</p>
          <div class="row-actions">${videoCard("followup", "A problem caught early, close to home")}</div>
        </div>
        <div class="col-visual"><div class="fb-card" id="fbCard">${feedbackHtml(d)}</div></div>
      </div>`,
      mount(el, d) { bindFeedback(el, d); } }
  ]
};

/* note text as saved & shared with the primary surgeon */
function ackText(n) { return n ? `“${n}”` : "No note added"; }

/* ---------- monitoring scenarios ---------- */
function logEvent(d, k, t, s, c) { if (!d.sa.events.some((x) => x.k === k)) d.sa.events.push({ k, date: "Jan", t, s, c }); d.sa.mon[k[0]] = true; }
function flowHtml(items, id) { return `<ol class="esc-flow" id="${id}">${items.map(([t, s]) => `<li><span class="ef-dot">${ICON.check}</span><div><strong>${t}</strong><span>${s}</span></div></li>`).join("")}</ol>`; }
async function runFlow(el, id, run) { for (const li of $$(`#${id} li`, el)) { if (!alive(run)) return false; li.classList.add("on"); await wait(700); } return alive(run); }
function phone(inner) { return `<div class="phone sm"><div class="ph-cam"></div><div class="ph-screen">${inner}</div></div>`; }

const MON = [
  { k: "A", t: "Appointment reminders",
    html: () => `<div class="mon-grid">${phone(`<div class="ph-time">9:41</div><div class="notifs" id="notifs"></div>`)}
      <div><h3>Reminders that keep patients on track</h3><p class="lead sm">Sarathi reminds patients about visits and doses, and flags missed appointments to the counsellor.</p>
      <button class="btn btn-orange btn-lg" id="goA">Simulate a week of reminders</button>${flowHtml([["Reminder sent", "A day before the visit"], ["Patient confirms", "One tap: I'll be there"], ["Missed appointment flagged", "Counsellor calls to reschedule"]], "fA")}</div></div>`,
    mount(el, d, run) {
      $("#goA", el).onclick = async (e) => {
        e.target.disabled = true; const box = $("#notifs", el);
        const ns = [["📅", "Appointment tomorrow", "Week 4 review · 10:00 · Dr. A. Nair*, Palakkad"], ["💧", "Time for your eye drops", "Prednisolone: 1 drop now"], ["⚠️", "Missed appointment", "We missed you today. Your counsellor will call to reschedule."]];
        for (const [i, t, s] of ns) { if (!alive(run)) return; const n = document.createElement("div"); n.className = "notif"; n.innerHTML = `<span>${i}</span><div><strong>${t}</strong><small>${s}</small></div>`; box.prepend(n); await wait(700); }
        if (await runFlow(el, "fA", run)) { logEvent(d, "A-miss", "Missed appointment flagged", "Counsellor called · visit rescheduled", "orange"); toast("Counsellor notified to reschedule", "ok"); }
      };
    } },
  { k: "B", t: "How are you feeling?",
    html: () => `<div class="mon-grid">${phone(`<div class="ph-q"><strong>Are you feeling okay today?</strong>${["Doing well", "I have a concern", "Experiencing symptoms", "I need help"].map((x) => `<button class="ph-opt" data-feel="${x}">${x}</button>`).join("")}</div>`)}
      <div id="feelOut"><h3>Patients report how they feel</h3><p class="lead sm">A daily check-in. Tap an answer on the phone to see what happens next.</p></div></div>`,
    mount(el, d) {
      const R = {
        "Doing well": ["green", "Great to hear!", "Keep using your drops as prescribed. See you at your next check-up.", []],
        "I have a concern": ["blue", "Thanks for telling us.", "Your counsellor will call you today to talk it through.", [["Concern logged", "Shared with counsellor"], ["Counsellor call scheduled", "Within the day"]]],
        "Experiencing symptoms": ["orange", "Let's check: any redness, light sensitivity, blurred vision or pain?", "These can be warning signs. Your care team has been alerted. Please visit your local doctor today.", [["Symptoms recorded", "Redness · blurred vision"], ["Care team alerted", "Counsellor + Dr. A. Nair*"], ["Same-day visit arranged", "Palakkad"]]],
        "I need help": ["red", "We're here.", "Connect to our Medical Counsellor or visit our Nearest Centre", [["Help request raised", "Counsellor on call notified"], ["Counsellor calls patient", "Within minutes"]]]
      };
      $$("[data-feel]", el).forEach((b) => (b.onclick = () => {
        $$("[data-feel]", el).forEach((x) => x.classList.toggle("on", x === b));
        const [c, h, s, steps] = R[b.dataset.feel];
        $("#feelOut", el).innerHTML = `<div class="guide g-${c}"><strong>${h}</strong><p>${s}</p></div>${steps.length ? flowHtml(steps, "fB") : ""}<p class="note">Simulated guidance. Sarathi does not diagnose.</p>`;
        $$("#fB li", el).forEach((li, k) => setTimeout(() => li.classList.add("on"), 300 + k * 500));
        if (b.dataset.feel !== "Doing well") logEvent(d, "B-" + b.dataset.feel, `Patient check-in: “${b.dataset.feel}”`, steps.map((x) => x[0]).join(" · "), c === "red" ? "red" : "orange");
        else d.sa.mon.B = true;
      }));
    } },
  { k: "C", t: "SOS support",
    html: () => `<div class="mon-grid">${phone(`<div class="ph-sos"><p>Press and hold for help</p><button class="sos-btn" id="sosBtn"><span>SOS</span></button><small>Your counsellor will call you</small></div>`)}
      <div><h3>One button when something feels wrong</h3><p class="lead sm">Hold the SOS button on the phone.</p>
      ${flowHtml([["SOS raised by patient", "Location & patient ID attached"], ["Support team alerted", "Designated counsellor on duty"], ["Counsellor calls the patient", "Understands the problem"], ["Clinical escalation started", "Local doctor / primary surgeon as needed"]], "fC")}
      <p class="note warn">${ICON.warn} SOS is a support service, not emergency medical care. In an emergency call 108 or go to the nearest hospital.</p></div></div>`,
    mount(el, d, run) {
      const btn = $("#sosBtn", el); let t;
      const fire = async () => { btn.classList.add("fired"); btn.disabled = true; if (await runFlow(el, "fC", run)) { logEvent(d, "C-sos", "SOS raised · counsellor called", "Escalated to Dr. A. Nair*", "red"); toast("Counsellor is calling Meena*", "ok"); } };
      btn.addEventListener("pointerdown", () => { btn.classList.add("hold"); t = setTimeout(fire, 900); });
      ["pointerup", "pointerleave"].forEach((ev) => btn.addEventListener(ev, () => { btn.classList.remove("hold"); clearTimeout(t); }));
      btn.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") fire(); });
    } },
  { k: "D", t: "Doctor flags a complication",
    html: () => `<div class="mon-grid"><div class="tablet"><div class="tb-head">SightConnect · Doctor view <span>Dr. A. Nair*, Palakkad</span></div>
      <div class="tb-body"><strong>Meena*, 62 · Month 3 visit</strong><p>Findings</p><div class="chip-wrap">${["Graft swelling", "Raised eye pressure", "Redness", "Reduced vision"].map((x, k) => `<button class="chip ${k === 0 ? "on" : ""}" data-f="${x}">${x}</button>`).join("")}</div>
      <button class="btn btn-orange" id="goD">Record concern &amp; refer to primary surgeon</button></div></div>
      <div><h3>When the local doctor sees a problem</h3><p class="lead sm">The concern travels with the findings, so the specialist can act fast.</p>
      ${flowHtml([["Concern recorded", "By the local doctor"], ["Findings shared", "Notes and slit-lamp images"], ["Primary surgeon notified", "Escalation to Dr. R. Menon*"], ["Further assessment coordinated", "Appointment booked in Kochi"]], "fD")}</div></div>`,
    mount(el, d, run) {
      $$("[data-f]", el).forEach((b) => (b.onclick = () => b.classList.toggle("on")));
      $("#goD", el).onclick = async (e) => { e.target.disabled = true; const f = $$("[data-f].on", el).map((x) => x.dataset.f).join(", ") || "Concern";
        if (await runFlow(el, "fD", run)) { logEvent(d, "D-ref", "Complication referred to primary surgeon", f + " · Kochi review booked", "red"); toast("Dr. R. Menon* has been notified", "ok"); } };
    } },
  { k: "E", t: "Automated risk alerts",
    html: () => `<div class="mon-grid"><div class="risk-card"><div class="rk-head">${ICON.warn} ATTENTION REQUIRED</div>
      <dl class="kv sm"><dt>Patient</dt><dd>Meena*, SC-PT-26-0412</dd><dt>Signals</dt><dd>Vision has dropped 3 lines in the recent visit compared to the last</dd><dt>Rule</dt><dd>Vision drop of at least 2 lines</dd></dl>
      <button class="btn btn-orange block" id="goE">Trigger alert pathway</button></div>
      <div><h3>Predefined signals raise a flag</h3><p class="lead sm">Simple rules spot patients who may need attention. People make the decisions.</p>
      ${flowHtml([["Risk signal detected", "Predefined rule matched"], ["Counsellor notified", "Attention-required alert"], ["Patient contacted", "Counsellor checks in by phone"], ["Clinical escalation if needed", "Local doctor review arranged"]], "fE")}
      <p class="note">Rule-based alerts only. No automated diagnosis.</p></div></div>`,
    mount(el, d, run) { $("#goE", el).onclick = async (e) => { e.target.disabled = true; if (await runFlow(el, "fE", run)) { logEvent(d, "E-risk", "Automated risk alert", "Counsellor contacted patient · local review", "orange"); toast("Counsellor alerted", "ok"); } }; } }
];

/* ---------- lightboxes & feedback ---------- */
function scheduleHtml() {
  return `<div class="eyebrow">SARATHI · FOLLOW-UP SCHEDULE</div><h2>Meena*'s follow-up plan</h2>
  <div class="sched">${SCHEDULE.map(([w, p, s], k) => `<div class="sc ${p === "Palakkad" ? "local" : ""}" style="--i:${k}"><b>${w}</b><strong>${p}</strong><span>${s}</span></div>`).join("")}</div>
  <div class="sched-rem"><span>🔔</span>Reminders go out a day before each visit by app and SMS. Missed visits alert the counsellor.</div>
  ${note("Illustrative schedule. Confirm with the follow-up team.")}`;
}
function idCardHtml() {
  let seed = 11; const r = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const qr = Array.from({ length: 121 }, (_, k) => { const x = k % 11, y = (k / 11) | 0, fin = (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7); return `<i class="${fin || r() > 0.5 ? "on" : ""}"></i>`; }).join("");
  return `<div class="eyebrow">SARATHI · PATIENT ID CARD</div><h2>One card, recognised across the care pathway</h2>
  <img class="id-photo" src="assets/sarathi-id-card.jpg" alt="Sarathi patient ID card" onerror="this.remove()">
  <div class="id-card">
    <div class="idc-top"><strong>SARATHI</strong><span>Post-transplant patient card</span></div>
    <div class="idc-body"><span class="idc-photo">M</span>
      <dl class="kv sm"><dt>Name</dt><dd>Meena*</dd><dt>Patient ID</dt><dd>SC-PT-26-0412</dd><dt>Surgery</dt><dd>DSAEK · right eye · 2 Dec 2026</dd><dt>Primary surgeon</dt><dd>Dr. R. Menon*, Kochi</dd><dt>Local doctor</dt><dd>Dr. A. Nair*, Palakkad</dd></dl>
      <div class="qr">${qr}</div></div>
    <div class="idc-foot">Sarathi helpline: 1800 000 0000 (synthetic) · Show this card at every visit</div>
  </div>${note("Example card with synthetic data.")}`;
}
function feedbackHtml(d) {
  const f = d.sa.fb;
  if (f.sent) return `<div class="fb-thanks"><div class="big-tick sm">${ICON.check}</div><strong>Thank you! Your feedback has been recorded.</strong></div>`;
  return `<label class="field"><span>Your feedback</span><textarea id="fbOther" class="inp" rows="7" placeholder="Type your feedback here">${esc(f.other)}</textarea></label>
    <button class="btn btn-orange btn-lg block" id="fbSend" ${f.other.trim() ? "" : "disabled"}>Submit</button>`;
}
function bindFeedback(el, d) {
  const f = d.sa.fb, card = $("#fbCard", el);
  const o = $("#fbOther", el); if (o) o.oninput = () => { f.other = o.value; $("#fbSend", el).disabled = !f.other.trim(); };
  const s = $("#fbSend", el); if (s) s.onclick = () => {
    if (!f.other.trim()) return;
    try { const all = JSON.parse(localStorage.getItem("uccm_fb_other") || "[]"); all.push({ at: new Date().toISOString(), text: f.other.trim() }); localStorage.setItem("uccm_fb_other", JSON.stringify(all)); } catch (e) {}
    f.sent = true; card.innerHTML = feedbackHtml(d); toast("Thank you for your feedback!", "ok");
  };
}
