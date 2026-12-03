/* UCCM SightConnect – shared demo data.
   ALL VALUES ARE SYNTHETIC / ILLUSTRATIVE. Replace with figures approved by the
   eye-bank (RIEB), evaluation (Aveneeth), cornea-surgeon and Sarathi teams. */

/* ---------- Video library ----------
   Put MP4s in /videos with these exact (case-sensitive) names.
   Missing files show a designed "coming soon" placeholder. */
const VIDEOS = {
  meena:        { src: "videos/meenas-story.mp4",                 title: "Meena's Story" },
  ipledge:      { src: "videos/ipledge-awareness.mp4",            title: "Discover the Power of Eye Donation", credit: "Awareness video by Nikhilesh" },
  collection:   { src: "videos/eyebank-collection.mp4",           title: "A Wish Remembered: Tissue Collection" },
  processing:   { src: "videos/eyebank-processing-evaluation.mp4",title: "Processing & Evaluation" },
  request:      { src: "videos/distribution-request.mp4",         title: "Diagnosis & Tissue Request" },
  match:        { src: "videos/distribution-match-transfer.mp4",  title: "Match & Transfer" },
  transplant:   { src: "videos/distribution-transplant.mp4",      title: "The Transplant" },
  onboarding:   { src: "videos/sarathi-local-doctor-onboarding.mp4", title: "Records Shared with the Local Doctor" },
  followup:     { src: "videos/sarathi-follow-up.mp4",            title: "Timely Referral. Timely Care." },
  chatbot:      { src: "videos/sarathi-chatbot.mp4",              title: "SightConnect Chatbot", phone: true }
};

/* ---------- PDFs for the side viewer (put files in /docs) ---------- */
const PDFS = {
  postop:    { src: "docs/sarathi-post-op-care-guide.pdf", title: "Post-operative care guide" },
  medicines: { src: "docs/sarathi-eye-drops-medicines.pdf",title: "Eye drops & medicines" },
  pledgecert:{ src: "docs/ipledge-certificate.pdf",        title: "Pledge certificate" }
};

/* ---------- Preservation media (Eye Banking › Processing) ----------
   Show only the media actually used by the eye bank. */
const MEDIA = [
  { id: "mk", name: "MK medium", term: "Short-term · developed at LVPEI's RIEB",
    use: "Optical and Therapeutic graft",
    temp: "2–8 °C", days: 4, durationLabel: "Up to 4 days",
    handling: "Refrigerate; do not freeze; keep upright",
    verdict: "ok",
    line: "MK medium is suitable when the tissue is expected to be used soon. However, it is generally used within 3–4 days. Since the surgeon’s schedule is flexible, Cornisol is the better option here, offering a longer 10–14-day storage window." },
  { id: "inter", name: "Cornisol", term: "Intermediate-term",
    use: "Optical grafts: PK, EK and ALK",
    temp: "2–8 °C", days: 14, durationLabel: "Up to 14 days",
    handling: "Refrigerate; warm to room temperature before surgery",
    verdict: "best",
    line: "Chef's kiss! This cornea now has up to two weeks of chill time, literally." },
  { id: "gly", name: "Glycerol (dehydrated)", term: "Long-term",
    use: "Tectonic / therapeutic patch grafts only",
    temp: "Room temperature", days: 180, durationLabel: "Several months",
    handling: "Sealed and dry; rehydrate before use",
    verdict: "wrong",
    line: "Whoa, the endothelial cells won't survive glycerol. Save it for patch grafts, not sight!" }
];

/* ---------- Evaluation stages ---------- */
const EVAL_STAGES = [
  { t: "Identification & initial inspection", d: "Label, donor ID and container are matched; the tissue is checked for obvious defects." },
  { t: "Endothelial cell assessment", d: "Specular microscopy counts the endothelial cells (cells/mm²) and checks their size and shape." },
  { t: "Clarity & structural assessment", d: "Slit-lamp exam of the epithelium, stroma and Descemet's membrane for haze, scars or folds." },
  { t: "Grading & documentation", d: "Findings are recorded and the tissue is given a grade." },
  { t: "Suitability & release", d: "Serology is cleared and the tissue is released with its potential uses." }
];

/* ---------- Tissue suitability challenge ---------- */
const PROCEDURES = [
  { id: "PK",  name: "PK",  full: "Penetrating keratoplasty (full thickness)" },
  { id: "EK",  name: "EK",  full: "Endothelial keratoplasty (DSAEK / DMEK)" },
  { id: "ALK", name: "ALK", full: "Anterior lamellar keratoplasty (DALK)" },
  { id: "TK",  name: "TK",  full: "Therapeutic / tectonic keratoplasty" }
];
const CHALLENGE = [
  { id: "T-01", donor: 34, ecd: 2950, clarity: "Crystal clear", stroma: "No scars", extra: "Death to preservation 4 h",
    correct: ["PK", "EK", "ALK"], also: ["TK"],
    why: "Young donor, high cell count and a clear stroma: this one can do it all. Using it for a patch graft would be like taking a Ferrari to buy milk.",
    win: "Spot on! You just found a five-star cornea." },
  { id: "T-02", donor: 72, ecd: 1650, clarity: "Clear", stroma: "No scars", extra: "Cells irregular in size",
    correct: ["ALK", "TK"], also: [],
    why: "The cell count is too low for PK or EK, which depend on healthy endothelium. The clear front layers are perfect for ALK, where the patient keeps their own endothelium.",
    win: "Nailed it! Low cells, but still plenty of sight to give." },
  { id: "T-03", donor: 51, ecd: 2580, clarity: "Clear centre", stroma: "Small peripheral anterior scar", extra: "Endothelium healthy",
    correct: ["EK"], also: ["TK"],
    why: "The healthy endothelium is the hero here. EK uses only the back layer, so a scar in the front stroma doesn't matter.",
    win: "Brilliant! You read between the layers." }
];

/* ---------- Eye-bank inventory (shared by Eye Banking summary + Distribution) ---------- */
const INVENTORY = [
  { id: "BLR-26-1187", bank: "Eye bank, Bengaluru", city: "Bengaluru", state: "Karnataka", km: 540,
    donor: 58, grade: "Very good", ecd: 2640, clarity: "Clear", type: "Pre-cut for DSAEK", precut: true, prestripped: false,
    medium: "Intermediate-term", dtp: 5, daysLeft: 6, endo: true, stromaClear: true,
    uses: "PK · EK · ALK", story: "Sarala*'s pledged cornea" },
  { id: "SC-BLR-26-0560", bank: "Eye bank, Bengaluru", city: "Bengaluru", state: "Karnataka", km: 540,
    donor: 36, grade: "Excellent", ecd: 2980, clarity: "Clear", type: "Full thickness", precut: false, prestripped: false,
    medium: "Intermediate-term", dtp: 4, daysLeft: 9, endo: true, stromaClear: true, uses: "PK · EK · ALK" },
  { id: "SC-MDU-26-0318", bank: "Eye bank, Madurai", city: "Madurai", state: "Tamil Nadu", km: 240,
    donor: 49, grade: "Very good", ecd: 2420, clarity: "Clear", type: "Full thickness", precut: false, prestripped: false,
    medium: "MK", dtp: 7, daysLeft: 1, endo: true, stromaClear: true, uses: "PK · EK · ALK" },
  { id: "SC-CHN-26-0942", bank: "Eye bank, Chennai", city: "Chennai", state: "Tamil Nadu", km: 690,
    donor: 71, grade: "Good", ecd: 2150, clarity: "Clear", type: "Full thickness", precut: false, prestripped: false,
    medium: "MK", dtp: 9, daysLeft: 3, endo: true, stromaClear: true, uses: "PK · ALK" },
  { id: "SC-HYD-26-1203", bank: "Eye bank, Hyderabad", city: "Hyderabad", state: "Telangana", km: 1100,
    donor: 77, grade: "Fair", ecd: 1450, clarity: "Mild haze", type: "Full thickness", precut: false, prestripped: false,
    medium: "Intermediate-term", dtp: 10, daysLeft: 5, endo: false, stromaClear: false, uses: "TK" },
  { id: "SC-VJA-26-0077", bank: "Eye bank, Vijayawada", city: "Vijayawada", state: "Andhra Pradesh", km: 1000,
    donor: 66, grade: "Tectonic", ecd: 0, clarity: "Opaque (dehydrated)", type: "Glycerol-preserved", precut: false, prestripped: false,
    medium: "Glycerol", dtp: 11, daysLeft: 150, endo: false, stromaClear: false, uses: "TK" }
];

const SURGERIES = [
  { id: "PK",    label: "PK",    full: "Penetrating keratoplasty", needsEndo: true,  needsStroma: true },
  { id: "DSAEK", label: "DSAEK", full: "Descemet stripping automated EK", needsEndo: true,  needsStroma: false },
  { id: "DMEK",  label: "DMEK",  full: "Descemet membrane EK", needsEndo: true,  needsStroma: false },
  { id: "DALK",  label: "DALK / ALK", full: "Deep anterior lamellar keratoplasty", needsEndo: false, needsStroma: true },
  { id: "TK",    label: "Therapeutic / tectonic", full: "Therapeutic or tectonic graft", needsEndo: false, needsStroma: false }
];
