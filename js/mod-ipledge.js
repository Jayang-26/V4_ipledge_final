/* Module 01 – iPledge */
MODULES.ipledge = {
  title: "iPledge · Give the Gift of Sight",
  groups: ["What is iPledge", "Myth or fact?"],
  init(d) { d.pledge = d.pledge || { name: "" }; },
  reset(d) { d.pledge = { name: "" }; },
  steps: [
    hubStep({
      eyebrow: "MODULE 01 · IPLEDGE", title: "Give the Gift of Sight",
      lead: "Learn about eye donation, watch the story and take home a participation certificate.",
      art: "art-pledge", boxes: [
        { ic: "👁️", t: "Understand iPledge", meta: "2 screens", s: "What is iPledge · Myth or fact?", d: "One Pledge Can Give Someone the Gift of Sight.", go: "ipledge:1" },
        { ic: "🏅", t: "Receive iPledge Certificate", meta: "healthconnecttech.org", s: "Opens the iPledge website", d: "", href: "https://healthconnecttech.org/ipledge/#/home" }
      ]
    }),
    {
      group: "What is iPledge",
      next: "Continue",
      cls: "tight",
      html: () => `
      <div class="split">
        <div class="col-text">
          <div class="eyebrow">MODULE 01 · IPLEDGE</div>
          <h1 class="title">One Pledge Can Give Someone the Gift of Sight.</h1>
          <p class="lead">iPledge is an initiative that allows individuals to express their wish to donate their eyes. By making this commitment and informing their family, they can help make the gift of sight possible for someone in need.</p>
          <ul class="big-points">
            <li style="--i:0"><span class="bp-ic">1</span><div><strong>Express your wish</strong><span>Record your wish to donate your eyes.</span></div></li>
            <li style="--i:1"><span class="bp-ic">2</span><div><strong>Inform your family</strong><span>Your family's support is what makes donation possible.</span></div></li>
            <li style="--i:2"><span class="bp-ic">3</span><div><strong>Receive Pledge Certificate</strong><button class="btn btn-ghost btn-sm" data-pdf="pledgecert">${ICON.pdf} Pledge certificate (PDF)</button></div></li>
            <li style="--i:3"><span class="bp-ic">4</span><div><strong>Encourage others</strong><span>Help others understand eye donation and take part.</span></div></li>
          </ul>
        </div>
        <div class="col-visual stack">
          <div class="facts">
            <span><b>1–4</b>people can benefit from one donor's corneas</span>
            <span><b>~20 min</b>to recover the cornea, with no disfigurement</span>
            <span><b>6–8 h</b>after death: inform the eye bank quickly</span>
          </div>
          <button class="hero-video" data-video="ipledge">
            <span class="hv-play">${ICON.play}</span>
            <span class="hv-text"><strong>Discover the Power of Eye Donation</strong><em>Awareness video · by Nikhilesh</em></span>
          </button>
          <div class="row-actions center">
            <button class="btn btn-primary" data-video="ipledge">${ICON.play} Play</button>
            <button class="btn btn-ghost" data-video="ipledge">↺ Replay</button>
          </div>
        </div>
      </div>`
    },
    quizStep({
      group: "Myth or fact?", id: "ipledge-q", next: "Finish",
      title: "Myth or fact?",
      questions: [
        { q: "My grandmother is 82 and wears glasses. Can she pledge her eyes?", opts: ["No, she's too old", "Yes. There's no upper age limit and glasses don't matter", "Only if she stops wearing glasses"], a: 1,
          yay: "Fact! Age is just a number here.", why: "Anyone can donate their eyes after death, whatever their age. People who wear spectacles, have had cataract surgery, or have diabetes or high blood pressure can usually donate too." },
        { q: "Does eye donation delay the funeral and does it change how the face looks?", opts: ["Yes, it takes hours", "Eye donation causes no delay and no visible change, so the family can hold the funeral as they intended.", "Only when done in a hospital"], a: 1,
          yay: "Myth busted!", why: "Recovery takes about 20 minutes and can be done at home. Only the cornea is removed and a clear eye cap is placed, so there is no disfigurement." },
        { q: "I've pledged my eyes. Does my family still need to say yes?", opts: ["No, the pledge is enough", "Yes. Family consent is still needed, so tell them today", "Only a doctor decides"], a: 1,
          yay: "Exactly right!", why: "Eye donation happens only with the family's consent after death. That's why telling your family about your pledge matters so much." }
      ]
    })
  ]
};

function drawCertificate(cv, name) {
  const c = cv.getContext("2d"), W = cv.width, H = cv.height;
  const font = (w, s) => `${w} ${s}px Inter, "Segoe UI", Roboto, Arial, sans-serif`;
  c.clearRect(0, 0, W, H);
  c.fillStyle = "#FFFDF9"; c.fillRect(0, 0, W, H);
  c.strokeStyle = "#0C1A3A"; c.lineWidth = 28; c.strokeRect(14, 14, W - 28, H - 28);
  c.strokeStyle = "#F2B27A"; c.lineWidth = 4; c.strokeRect(56, 56, W - 112, H - 112);
  // eye emblem
  c.save(); c.translate(W / 2, 190);
  c.beginPath(); c.moveTo(-110, 0); c.bezierCurveTo(-50, -70, 50, -70, 110, 0); c.bezierCurveTo(50, 70, -50, 70, -110, 0);
  c.fillStyle = "#fff"; c.fill(); c.lineWidth = 7; c.strokeStyle = "#0C1A3A"; c.stroke();
  c.beginPath(); c.arc(0, 0, 38, 0, Math.PI * 2); c.fillStyle = "#1F6FD6"; c.fill();
  c.beginPath(); c.arc(0, 0, 15, 0, Math.PI * 2); c.fillStyle = "#0C1A3A"; c.fill();
  c.beginPath(); c.arc(12, -12, 7, 0, Math.PI * 2); c.fillStyle = "#fff"; c.fill();
  c.restore();
  c.textAlign = "center";
  c.fillStyle = "#E8702A"; c.font = font(800, 30); c.fillText("U C C M   ·   I P L E D G E", W / 2, 320);
  c.fillStyle = "#0C1A3A"; c.font = font(800, 76); c.fillText("Certificate of Participation", W / 2, 420);
  c.fillStyle = "#4B5563"; c.font = font(400, 34); c.fillText("This certificate is presented to", W / 2, 500);
  const nm = name && name.trim() ? name.trim() : "A Friend of Sight";
  c.fillStyle = "#1F6FD6"; c.font = font(800, 84); c.fillText(nm, W / 2, 610, W - 300);
  c.strokeStyle = "#F2B27A"; c.lineWidth = 3; c.beginPath(); c.moveTo(W / 2 - 380, 645); c.lineTo(W / 2 + 380, 645); c.stroke();
  c.fillStyle = "#111827"; c.font = font(400, 34);
  wrapText(c, "for taking a meaningful step towards giving the gift of sight. Share this with your friends and family, and invite them to pledge their eyes too.", W / 2, 715, 1180, 50);
  c.font = font(700, 30); c.fillStyle = "#0C1A3A";
  c.textAlign = "left"; c.fillText(fmtDate(new Date()), 180, 945);
  c.font = font(400, 24); c.fillStyle = "#6B7280"; c.fillText("Date", 180, 980);
  c.textAlign = "right"; c.font = font(700, 30); c.fillStyle = "#0C1A3A"; c.fillText("Universal Cornea Care Mission", W - 180, 945);
  c.font = font(400, 24); c.fillStyle = "#6B7280"; c.fillText("healthconnecttech.org", W - 180, 980);
  c.textAlign = "center"; c.font = font(400, 21); c.fillStyle = "#9CA3AF";
  c.fillText("Awareness & participation certificate. Not an official eye-donation registration.", W / 2, 1050);
}
function wrapText(c, text, x, y, maxW, lh) {
  const words = text.split(" "); let line = "";
  for (const w of words) {
    const t = line ? line + " " + w : w;
    if (c.measureText(t).width > maxW && line) { c.fillText(line, x, y); line = w; y += lh; } else line = t;
  }
  if (line) c.fillText(line, x, y);
}
