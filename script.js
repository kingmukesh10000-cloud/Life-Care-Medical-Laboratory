/* ==========================================================================
   Life Care Medical Laboratory — Patient Management System
   Client-side app: auth, CRUD, search/filter, test results, printable report.
   Data is stored in the browser's localStorage (no backend required), which
   makes this safe to deploy as a static site (e.g. on Vercel).
   ========================================================================== */

/* ---------------------------------------------------------------------
   0. "Staff accounts" — demo only.
   Change these before giving this to real staff. Because this is a static
   site with no server, there is no way to truly hide credentials from
   someone who opens the browser dev tools — for real deployments, replace
   this whole auth block with a real backend (see README.md).
--------------------------------------------------------------------- */
const STAFF_ACCOUNTS = [
  { username: "muku", password: "685374", name: "Muku", role: "Laboratory Administrator" },
];

const STORAGE_KEYS = {
  session: "lifecare_session",
  patients: "lifecare_patients",
  seq: "lifecare_seq",
  catalog: "lifecare_catalog",
};

/* ---------------------------------------------------------------------
   Laboratory details — shown on every report and bill. Edit these.
--------------------------------------------------------------------- */
const LAB = {
  name: "LIFE CARE MEDICAL LABORATORY",
  address: "123 Health Avenue, Kathmandu, Nepal",
  phone: "+977-1-4000000",
  email: "contact@lifecarelab.example",
};

/* ---------------------------------------------------------------------
   Default test price list (NPR).
   These are approximate, typical private-lab rates in Nepal used as a
   starting point, not an official rate card. Every price and every
   reference range can be edited from the "Price List" page, and ranges
   should be checked against your own analyzers/kits.
   Row format: [category, test name, price, optional preset parameters]
   Parameter format: [name, unit, reference range, optional default status]
--------------------------------------------------------------------- */
const neg = (name) => [name, "", "Negative", "Negative"];
const P_TSH = ["TSH", "\u00b5IU/mL", "0.4 - 4.0"];
const P_T3 = ["T3 (Total)", "ng/mL", "0.8 - 2.0"];
const P_T4 = ["T4 (Total)", "\u00b5g/dL", "5.1 - 14.1"];

const DEFAULT_CATALOG_SRC = [
  ["Hematology", "Complete Blood Count (CBC)", 500, [
    ["Hemoglobin", "g/dL", "12.0 - 17.0"],
    ["Total WBC Count", "/cumm", "4,000 - 11,000"],
    ["Neutrophils", "%", "40 - 70"],
    ["Lymphocytes", "%", "20 - 40"],
    ["Eosinophils", "%", "1 - 6"],
    ["Monocytes", "%", "2 - 8"],
    ["Basophils", "%", "0 - 1"],
    ["Platelet Count", "/cumm", "150,000 - 450,000"],
    ["RBC Count", "million/cumm", "4.5 - 5.5"],
    ["PCV / Hematocrit", "%", "36 - 50"],
  ]],
  ["Hematology", "ESR", 150, [["ESR (1st hour)", "mm/hr", "0 - 20"]]],
  ["Hematology", "Blood Group & Rh Factor", 150, [["ABO Blood Group", "", "-"], ["Rh Factor", "", "-"]]],
  ["Hematology", "Bleeding Time & Clotting Time", 200, [["Bleeding Time", "min", "1 - 6"], ["Clotting Time", "min", "4 - 10"]]],
  ["Hematology", "Prothrombin Time (PT / INR)", 700, [["PT", "sec", "11 - 15"], ["INR", "", "0.8 - 1.2"]]],
  ["Hematology", "Peripheral Blood Smear", 300],
  ["Hematology", "Malaria Parasite (MP)", 250, [["Malaria Parasite", "", "Not seen", "Negative"]]],

  ["Biochemistry", "Blood Sugar - Fasting (FBS)", 100, [["Glucose (Fasting)", "mg/dL", "70 - 100"]]],
  ["Biochemistry", "Blood Sugar - Post Prandial (PPBS)", 100, [["Glucose (Post Prandial)", "mg/dL", "70 - 140"]]],
  ["Biochemistry", "Blood Sugar - Random (RBS)", 100, [["Glucose (Random)", "mg/dL", "70 - 140"]]],
  ["Biochemistry", "HbA1c", 800, [["HbA1c", "%", "4.0 - 5.6"]]],
  ["Biochemistry", "Kidney Function Test (KFT)", 800, [
    ["Urea", "mg/dL", "15 - 45"],
    ["Creatinine", "mg/dL", "0.6 - 1.3"],
    ["Uric Acid", "mg/dL", "3.5 - 7.2"],
    ["Sodium", "mmol/L", "135 - 145"],
    ["Potassium", "mmol/L", "3.5 - 5.0"],
  ]],
  ["Biochemistry", "Liver Function Test (LFT)", 1000, [
    ["Total Bilirubin", "mg/dL", "0.2 - 1.2"],
    ["Direct Bilirubin", "mg/dL", "0.0 - 0.3"],
    ["SGOT (AST)", "U/L", "5 - 40"],
    ["SGPT (ALT)", "U/L", "5 - 40"],
    ["Alkaline Phosphatase", "U/L", "44 - 147"],
    ["Total Protein", "g/dL", "6.0 - 8.3"],
    ["Albumin", "g/dL", "3.5 - 5.0"],
  ]],
  ["Biochemistry", "Lipid Profile", 900, [
    ["Total Cholesterol", "mg/dL", "< 200"],
    ["Triglycerides", "mg/dL", "< 150"],
    ["HDL Cholesterol", "mg/dL", "> 40"],
    ["LDL Cholesterol", "mg/dL", "< 100"],
    ["VLDL Cholesterol", "mg/dL", "5 - 40"],
  ]],
  ["Biochemistry", "Urea", 200, [["Urea", "mg/dL", "15 - 45"]]],
  ["Biochemistry", "Creatinine", 250, [["Creatinine", "mg/dL", "0.6 - 1.3"]]],
  ["Biochemistry", "Uric Acid", 250, [["Uric Acid", "mg/dL", "3.5 - 7.2"]]],
  ["Biochemistry", "Calcium", 300, [["Calcium", "mg/dL", "8.5 - 10.5"]]],
  ["Biochemistry", "Electrolytes (Na, K, Cl)", 600, [
    ["Sodium", "mmol/L", "135 - 145"],
    ["Potassium", "mmol/L", "3.5 - 5.0"],
    ["Chloride", "mmol/L", "98 - 107"],
  ]],

  ["Thyroid & Hormones", "TSH", 600, [P_TSH]],
  ["Thyroid & Hormones", "T3 (Total)", 500, [P_T3]],
  ["Thyroid & Hormones", "T4 (Total)", 500, [P_T4]],
  ["Thyroid & Hormones", "Thyroid Profile (T3, T4, TSH)", 1300, [P_T3, P_T4, P_TSH]],
  ["Thyroid & Hormones", "Beta-hCG (Quantitative)", 1200],
  ["Thyroid & Hormones", "PSA (Total)", 1200],

  ["Serology & Infection", "Widal Test", 250, [
    ["S. Typhi O", "titre", "< 1:80"],
    ["S. Typhi H", "titre", "< 1:160"],
  ]],
  ["Serology & Infection", "Typhoid IgM (Typhidot)", 600, [neg("Typhoid IgM")]],
  ["Serology & Infection", "Dengue NS1 Antigen", 1000, [neg("Dengue NS1 Antigen")]],
  ["Serology & Infection", "Dengue IgG / IgM", 1200, [neg("Dengue IgM"), neg("Dengue IgG")]],
  ["Serology & Infection", "HIV I & II", 400, [neg("HIV I & II")]],
  ["Serology & Infection", "HBsAg", 400, [neg("HBsAg")]],
  ["Serology & Infection", "HCV Antibody", 500, [neg("HCV Antibody")]],
  ["Serology & Infection", "VDRL / RPR", 300, [neg("VDRL / RPR")]],
  ["Serology & Infection", "CRP", 500, [["C-Reactive Protein", "mg/L", "< 6"]]],
  ["Serology & Infection", "RA Factor", 400, [neg("RA Factor")]],
  ["Serology & Infection", "ASO Titre", 450, [["ASO Titre", "IU/mL", "< 200"]]],
  ["Serology & Infection", "H. pylori Antibody", 700, [neg("H. pylori Antibody")]],
  ["Serology & Infection", "Pregnancy Test (Urine)", 150, [neg("Urine Pregnancy Test")]],

  ["Urine & Stool", "Urine Routine Examination (R/E)", 150, [
    ["Colour", "", "Pale yellow"],
    ["Appearance", "", "Clear"],
    ["pH", "", "5.0 - 8.0"],
    ["Specific Gravity", "", "1.005 - 1.030"],
    ["Protein", "", "Nil"],
    ["Glucose", "", "Nil"],
    ["Pus Cells", "/HPF", "0 - 5"],
    ["RBCs", "/HPF", "Nil"],
    ["Epithelial Cells", "/HPF", "0 - 5"],
  ]],
  ["Urine & Stool", "Urine Culture & Sensitivity", 900],
  ["Urine & Stool", "Stool Routine Examination", 150],
  ["Urine & Stool", "Stool Occult Blood", 250, [neg("Occult Blood")]],

  ["Microbiology", "Blood Culture & Sensitivity", 1500],
  ["Microbiology", "Sputum for AFB", 250, [neg("AFB (Sputum)")]],
  ["Microbiology", "Swab Culture & Sensitivity", 900],

  ["Vitamins & Minerals", "Vitamin D (25-OH)", 2200, [["Vitamin D (25-OH)", "ng/mL", "30 - 100"]]],
  ["Vitamins & Minerals", "Vitamin B12", 1800, [["Vitamin B12", "pg/mL", "200 - 900"]]],
  ["Vitamins & Minerals", "Ferritin", 1300, [["Ferritin", "ng/mL", "15 - 200"]]],
  ["Vitamins & Minerals", "Serum Iron", 600, [["Serum Iron", "\u00b5g/dL", "60 - 170"]]],
];

function buildDefaultCatalog() {
  return DEFAULT_CATALOG_SRC.map((row, i) => ({
    id: "t" + String(i + 1).padStart(3, "0"),
    category: row[0],
    name: row[1],
    price: row[2],
    params: (row[3] || []).map(([name, unit, range, status]) => ({
      name, unit, range, status: status || "Normal",
    })),
  }));
}
function loadCatalog() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.catalog);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* fall through and reseed */ }
  const seeded = buildDefaultCatalog();
  localStorage.setItem(STORAGE_KEYS.catalog, JSON.stringify(seeded));
  return seeded;
}
function saveCatalog(list) {
  localStorage.setItem(STORAGE_KEYS.catalog, JSON.stringify(list));
}
function newCatalogId() {
  return "c" + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
}

/* ---------------------------------------------------------------------
   Billing helpers
--------------------------------------------------------------------- */
function formatNPR(n) {
  const v = Number(n) || 0;
  return "Rs. " + v.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
function calcBill(tests, discountType, discountValue, paid) {
  const subtotal = (tests || []).reduce((s, t) => s + (Number(t.price) || 0), 0);
  let discount = Number(discountValue) || 0;
  if (discountType === "percent") discount = (subtotal * Math.min(discount, 100)) / 100;
  discount = Math.min(Math.max(discount, 0), subtotal);
  const net = subtotal - discount;
  const paidAmt = Math.max(Number(paid) || 0, 0);
  const due = Math.max(net - paidAmt, 0);
  let status = "Unpaid";
  if (subtotal > 0 && paidAmt >= net) status = "Paid";
  else if (paidAmt > 0) status = "Partial";
  return { subtotal, discount, net, paid: paidAmt, due, status };
}
function patientBill(p) {
  return calcBill(p.tests, p.discountType, p.discountValue, p.paid);
}
function billStatusBadge(status) {
  const cls = { Paid: "badge-paid", Partial: "badge-partial", Unpaid: "badge-unpaid" }[status] || "badge-unpaid";
  return `<span class="badge ${cls}">${escapeHtml(status)}</span>`;
}
function billCell(p) {
  const b = patientBill(p);
  if (!b.subtotal) return `<span style="color:var(--ink-soft)">\u2014</span>`;
  return `${formatNPR(b.net)} ${billStatusBadge(b.status)}`;
}
function billSummaryHTML(p) {
  const b = patientBill(p);
  if (!b.subtotal) return "";
  return `
    <div class="report-grid" style="margin-bottom:18px;">
      <div><span class="k">Subtotal</span><span class="v">${formatNPR(b.subtotal)}</span></div>
      <div><span class="k">Discount</span><span class="v">${formatNPR(b.discount)}</span></div>
      <div><span class="k">Net total</span><span class="v">${formatNPR(b.net)}</span></div>
      <div><span class="k">Paid</span><span class="v">${formatNPR(b.paid)}</span></div>
      <div><span class="k">Balance due</span><span class="v">${formatNPR(b.due)}</span></div>
      <div><span class="k">Payment</span><span class="v">${billStatusBadge(b.status)}</span></div>
    </div>`;
}
function letterheadHTML() {
  return `
    <div class="report-letterhead">
      <div>
        <div class="lab-name">${escapeHtml(LAB.name)}</div>
        <div class="lab-sub">${escapeHtml(LAB.address)} &nbsp;\u2022&nbsp; ${escapeHtml(LAB.phone)} &nbsp;\u2022&nbsp; ${escapeHtml(LAB.email)}</div>
      </div>
    </div>`;
}

/* ---------------------------------------------------------------------
   1. Small helpers
--------------------------------------------------------------------- */
function $(sel, ctx) { return (ctx || document).querySelector(sel); }
function $all(sel, ctx) { return Array.from((ctx || document).querySelectorAll(sel)); }

function loadPatients() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEYS.patients)) || []; }
  catch (e) { return []; }
}
function savePatients(list) {
  localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(list));
}
function nextPatientId() {
  let seq = parseInt(localStorage.getItem(STORAGE_KEYS.seq) || "0", 10) + 1;
  localStorage.setItem(STORAGE_KEYS.seq, String(seq));
  return "LC-" + String(seq).padStart(4, "0");
}
function todayISO() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}
function formatDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}
function escapeHtml(str) {
  return String(str ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}
function toast(message, type) {
  const host = $("#toastHost");
  const el = document.createElement("div");
  el.className = "toast" + (type ? " " + type : "");
  el.textContent = message;
  host.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}
function statusBadge(status) {
  const cls = status === "Completed" ? "badge-completed" : "badge-pending";
  return `<span class="badge ${cls}">${escapeHtml(status)}</span>`;
}
function resultStatusBadge(status) {
  const map = {
    Normal: "badge-normal", High: "badge-high", Low: "badge-low",
    Positive: "badge-positive", Negative: "badge-negative",
  };
  const cls = map[status] || "badge-normal";
  return `<span class="badge ${cls}">${escapeHtml(status || "Normal")}</span>`;
}

/* ---------------------------------------------------------------------
   2. Auth
--------------------------------------------------------------------- */
function getSession() {
  try { return JSON.parse(sessionStorage.getItem(STORAGE_KEYS.session)); }
  catch (e) { return null; }
}
function setSession(account) {
  sessionStorage.setItem(STORAGE_KEYS.session, JSON.stringify({
    username: account.username, name: account.name, role: account.role,
  }));
}
function clearSession() {
  sessionStorage.removeItem(STORAGE_KEYS.session);
}

function attemptLogin(username, password) {
  return STAFF_ACCOUNTS.find(
    (a) => a.username.toLowerCase() === username.toLowerCase() && a.password === password
  );
}

function showLoginError(msg) {
  const el = $("#loginError");
  el.textContent = msg;
  el.classList.add("show");
}
function hideLoginError() {
  $("#loginError").classList.remove("show");
}

function setFieldError(fieldId, hasError) {
  const el = document.getElementById(fieldId);
  if (el) el.classList.toggle("error", !!hasError);
}

function initLogin() {
  $("#loginForm").addEventListener("submit", (e) => {
    e.preventDefault();
    hideLoginError();
    const username = $("#username").value.trim();
    const password = $("#password").value;

    let valid = true;
    setFieldError("fld-username", !username);
    setFieldError("fld-password", !password);
    if (!username || !password) valid = false;
    if (!valid) return;

    const account = attemptLogin(username, password);
    if (!account) {
      showLoginError("Incorrect username or password. Please try again.");
      return;
    }
    setSession(account);
    enterApp();
  });
}

function logout() {
  clearSession();
  location.reload();
}

/* ---------------------------------------------------------------------
   3. App shell / navigation
--------------------------------------------------------------------- */
const VIEW_META = {
  dashboard: { title: "Dashboard", crumb: "Overview of laboratory activity" },
  "add-patient": { title: "Add Patient", crumb: "Register a new patient" },
  patients: { title: "Patient Records", crumb: "Search, view, edit and manage patients" },
  tests: { title: "Test Results", crumb: "Enter and update test parameters" },
  reports: { title: "Reports", crumb: "Generate printable laboratory reports" },
  prices: { title: "Price List", crumb: "Test prices in NPR used for billing" },
  profile: { title: "Staff / Profile", crumb: "Your account" },
};

function showView(view) {
  $all(".view").forEach((v) => v.classList.toggle("hidden", v.dataset.page !== view));
  $all(".nav-link[data-view]").forEach((n) => n.classList.toggle("active", n.dataset.view === view));
  const meta = VIEW_META[view] || VIEW_META.dashboard;
  $("#viewTitle").textContent = meta.title;
  $("#viewCrumb").textContent = meta.crumb;
  closeSidebarMobile();

  if (view === "dashboard") renderDashboard();
  if (view === "patients") renderPatientsTable();
  if (view === "tests") renderTestsView();
  if (view === "reports") renderReportsTable();
  if (view === "add-patient" && !$("#patientEditId").value) resetPatientForm();
  if (view === "profile") renderProfile();
  if (view === "prices") renderPriceList();
}

function initNav() {
  $all("[data-view]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      showView(el.dataset.view);
    });
  });
  $("#logoutBtn").addEventListener("click", logout);
  $("#menuToggle").addEventListener("click", () => {
    $("#sidebar").classList.add("open");
    $("#sidebarOverlay").classList.add("show");
  });
  $("#sidebarOverlay").addEventListener("click", closeSidebarMobile);
}
function closeSidebarMobile() {
  $("#sidebar").classList.remove("open");
  $("#sidebarOverlay").classList.remove("show");
}

function enterApp() {
  const session = getSession();
  $("#loginScreen").classList.add("hidden");
  $("#appShell").classList.remove("hidden");
  $("#sbName").textContent = session.name;
  $("#sbRole").textContent = session.role;
  $("#sbAvatar").textContent = session.name.charAt(0).toUpperCase();
  $("#todayPill").textContent = formatDate(todayISO());
  showView("dashboard");
}

/* ---------------------------------------------------------------------
   4. Dashboard
--------------------------------------------------------------------- */
function renderDashboard() {
  const patients = loadPatients();
  const pending = patients.filter((p) => p.status === "Pending").length;
  const completed = patients.filter((p) => p.status === "Completed").length;
  const today = patients.filter((p) => p.registeredOn === todayISO()).length;

  $("#statTotal").textContent = patients.length;
  $("#statPending").textContent = pending;
  $("#statCompleted").textContent = completed;
  $("#statToday").textContent = today;

  const bills = patients.map(patientBill);
  $("#statBilled").textContent = formatNPR(bills.reduce((s, b) => s + b.net, 0));
  $("#statCollected").textContent = formatNPR(bills.reduce((s, b) => s + Math.min(b.paid, b.net), 0));
  $("#statDue").textContent = formatNPR(bills.reduce((s, b) => s + b.due, 0));

  const recent = [...patients]
    .sort((a, b) => (b.registeredOn || "").localeCompare(a.registeredOn || ""))
    .slice(0, 6);

  const tbody = $("#recentTable tbody");
  if (!recent.length) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--ink-soft); text-align:center; padding:26px;">No patients registered yet.</td></tr>`;
    return;
  }
  tbody.innerHTML = recent.map((p) => `
    <tr>
      <td>${escapeHtml(p.id)}</td>
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.testType)}</td>
      <td>${formatDate(p.collectionDate)}</td>
      <td>${statusBadge(p.status)}</td>
    </tr>
  `).join("");
}

/* ---------------------------------------------------------------------
   5. Add / edit patient form
--------------------------------------------------------------------- */
function resetPatientForm() {
  $("#patientForm").reset();
  $("#patientEditId").value = "";
  $("#p_id").value = nextPatientIdPreview();
  $("#p_status").value = "Pending";
  $("#patientFormTitle").textContent = "Register new patient";
  $("#patientFormSubmit").textContent = "Save patient";
  $all("#patientForm .field").forEach((f) => f.classList.remove("error"));
  selectedTests = new Map();
  $("#testPickSearch").value = "";
  $("#billDiscountType").value = "amount";
  renderTestPicker();
  refreshTestSelectionUI();
}

// Preview only — the real ID is committed on save so IDs are never skipped
// just from navigating to the form.
function nextPatientIdPreview() {
  const seq = parseInt(localStorage.getItem(STORAGE_KEYS.seq) || "0", 10) + 1;
  return "LC-" + String(seq).padStart(4, "0");
}

/* Test picker + live bill calculator */
let selectedTests = new Map();

function renderTestPicker() {
  const q = ($("#testPickSearch").value || "").toLowerCase().trim();
  const items = loadCatalog().filter((t) =>
    !q || t.name.toLowerCase().includes(q) || (t.category || "").toLowerCase().includes(q)
  );
  const host = $("#testPicker");
  if (!items.length) {
    host.innerHTML = `<div style="padding:16px; text-align:center; color:var(--ink-soft); font-size:13px;">No matching tests. Add it from the Price List page.</div>`;
    return;
  }
  const groups = {};
  items.forEach((t) => {
    const c = t.category || "Other";
    (groups[c] = groups[c] || []).push(t);
  });
  host.innerHTML = Object.keys(groups).map((cat) => `
    <div class="tp-cat">${escapeHtml(cat)}</div>
    ${groups[cat].map((t) => `
      <label class="tp-item">
        <input type="checkbox" data-test-id="${escapeHtml(t.id)}" ${selectedTests.has(t.id) ? "checked" : ""} />
        <span class="tp-name">${escapeHtml(t.name)}</span>
        <span class="tp-price">${formatNPR(t.price)}</span>
      </label>`).join("")}
  `).join("");
}

function renderSelectedChips() {
  const items = Array.from(selectedTests.values());
  const host = $("#selectedChips");
  if (!items.length) {
    host.innerHTML = `<div class="li-empty">No tests added yet. Tick a test above and its price is added to the bill automatically.</div>`;
    return;
  }
  host.innerHTML = `
    <table class="line-items">
      <thead><tr><th style="width:36px;">#</th><th>Test</th><th style="text-align:right;">Price</th><th style="width:36px;"></th></tr></thead>
      <tbody>
        ${items.map((t, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${escapeHtml(t.name)}</td>
            <td style="text-align:right; font-weight:600;">${formatNPR(t.price)}</td>
            <td style="text-align:right;"><button type="button" class="li-remove" data-remove-id="${escapeHtml(t.id)}" title="Remove test">&times;</button></td>
          </tr>`).join("")}
      </tbody>
    </table>`;
}

function updateBillDisplay() {
  const bill = calcBill(
    Array.from(selectedTests.values()),
    $("#billDiscountType").value,
    $("#billDiscount").value,
    $("#billPaid").value
  );
  $("#billSubtotal").textContent = formatNPR(bill.subtotal);
  $("#billNet").textContent = formatNPR(bill.net);
  $("#billDue").textContent = formatNPR(bill.due);
  $("#billStatus").innerHTML = billStatusBadge(bill.status);
  return bill;
}

function refreshTestSelectionUI() {
  renderSelectedChips();
  updateBillDisplay();
  if (selectedTests.size) setFieldError("fld-p_tests", false);
}

function initTestPicker() {
  $("#testPickSearch").addEventListener("input", renderTestPicker);
  // Press Enter in the search box to add the first matching test straight to the bill.
  $("#testPickSearch").addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const q = ($("#testPickSearch").value || "").toLowerCase().trim();
    if (!q) return;
    const match = loadCatalog().find((t) =>
      !selectedTests.has(t.id) && (t.name.toLowerCase().includes(q) || (t.category || "").toLowerCase().includes(q))
    );
    if (!match) { toast("No matching test to add.", "error"); return; }
    selectedTests.set(match.id, { id: match.id, name: match.name, price: Number(match.price) || 0 });
    $("#testPickSearch").value = "";
    renderTestPicker();
    refreshTestSelectionUI();
    toast(`${match.name} added (${formatNPR(match.price)})`, "success");
  });
  $("#testPicker").addEventListener("change", (e) => {
    const cb = e.target.closest("input[data-test-id]");
    if (!cb) return;
    const id = cb.dataset.testId;
    if (cb.checked) {
      const t = loadCatalog().find((x) => x.id === id);
      if (t) selectedTests.set(id, { id: t.id, name: t.name, price: Number(t.price) || 0 });
    } else {
      selectedTests.delete(id);
    }
    refreshTestSelectionUI();
  });
  $("#selectedChips").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-remove-id]");
    if (!b) return;
    selectedTests.delete(b.dataset.removeId);
    renderTestPicker();
    refreshTestSelectionUI();
  });
  ["billDiscount", "billDiscountType", "billPaid"].forEach((id) => {
    $("#" + id).addEventListener("input", updateBillDisplay);
    $("#" + id).addEventListener("change", updateBillDisplay);
  });
}

function billingFieldsFromForm() {
  const tests = Array.from(selectedTests.values());
  return {
    tests,
    testType: tests.map((t) => t.name).join(", "),
    discountType: $("#billDiscountType").value,
    discountValue: Number($("#billDiscount").value) || 0,
    paid: Number($("#billPaid").value) || 0,
  };
}

function validatePatientForm() {
  const required = [
    ["p_name", "fld-p_name"],
    ["p_age", "fld-p_age"],
    ["p_gender", "fld-p_gender"],
    ["p_phone", "fld-p_phone"],
    ["p_date", "fld-p_date"],
  ];
  let valid = true;
  required.forEach(([fieldId, wrapId]) => {
    const el = document.getElementById(fieldId);
    const empty = !el.value || !String(el.value).trim();
    setFieldError(wrapId, empty);
    if (empty) valid = false;
  });
  const noTests = selectedTests.size === 0;
  setFieldError("fld-p_tests", noTests);
  if (noTests) valid = false;
  const age = Number($("#p_age").value);
  if ($("#p_age").value && (isNaN(age) || age < 0 || age > 130)) {
    setFieldError("fld-p_age", true);
    valid = false;
  }
  return valid;
}

function initPatientForm() {
  $("#patientForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validatePatientForm()) {
      toast("Please fill in all required fields.", "error");
      return;
    }
    const editId = $("#patientEditId").value;
    const patients = loadPatients();

    if (editId) {
      const idx = patients.findIndex((p) => p.id === editId);
      if (idx === -1) { toast("Could not find that record.", "error"); return; }
      patients[idx] = {
        ...patients[idx],
        name: $("#p_name").value.trim(),
        age: $("#p_age").value,
        gender: $("#p_gender").value,
        phone: $("#p_phone").value.trim(),
        address: $("#p_address").value.trim(),
        ...billingFieldsFromForm(),
        doctor: $("#p_doctor").value.trim(),
        collectionDate: $("#p_date").value,
        collectionTime: $("#p_time").value,
        status: $("#p_status").value,
        notes: $("#p_notes").value.trim(),
      };
      savePatients(patients);
      toast("Patient record updated.", "success");
    } else {
      const id = nextPatientId();
      const record = {
        id,
        name: $("#p_name").value.trim(),
        age: $("#p_age").value,
        gender: $("#p_gender").value,
        phone: $("#p_phone").value.trim(),
        address: $("#p_address").value.trim(),
        ...billingFieldsFromForm(),
        doctor: $("#p_doctor").value.trim(),
        collectionDate: $("#p_date").value,
        collectionTime: $("#p_time").value,
        status: $("#p_status").value,
        notes: $("#p_notes").value.trim(),
        registeredOn: todayISO(),
        results: [],
        reportDate: "",
      };
      patients.push(record);
      savePatients(patients);
      toast(`Patient ${id} registered successfully.`, "success");
    }
    resetPatientForm();
    showView("patients");
  });

  $("#patientFormReset").addEventListener("click", resetPatientForm);
}

function openEditPatient(id) {
  const patients = loadPatients();
  const p = patients.find((x) => x.id === id);
  if (!p) return;
  showView("add-patient");
  $("#patientEditId").value = p.id;
  $("#p_id").value = p.id;
  $("#p_name").value = p.name;
  $("#p_age").value = p.age;
  $("#p_gender").value = p.gender;
  $("#p_phone").value = p.phone;
  $("#p_address").value = p.address || "";
  selectedTests = new Map((p.tests || []).map((t) => [t.id, { id: t.id, name: t.name, price: Number(t.price) || 0 }]));
  $("#testPickSearch").value = "";
  $("#billDiscountType").value = p.discountType || "amount";
  $("#billDiscount").value = p.discountValue || "";
  $("#billPaid").value = p.paid || "";
  renderTestPicker();
  refreshTestSelectionUI();
  if (!(p.tests || []).length) toast("This older record has no priced tests. Select tests to add a bill.");
  $("#p_doctor").value = p.doctor || "";
  $("#p_date").value = p.collectionDate;
  $("#p_time").value = p.collectionTime || "";
  $("#p_status").value = p.status;
  $("#p_notes").value = p.notes || "";
  $("#patientFormTitle").textContent = `Edit patient — ${p.id}`;
  $("#patientFormSubmit").textContent = "Update patient";
}

/* ---------------------------------------------------------------------
   6. Patient records table (search / filter / view / edit / delete)
--------------------------------------------------------------------- */
let pendingDeleteId = null;

function renderPatientsTable() {
  const q = ($("#patientSearch").value || "").toLowerCase().trim();
  const statusF = $("#statusFilter").value;
  const dateF = $("#dateFilter").value;

  let patients = loadPatients();
  if (q) {
    patients = patients.filter((p) =>
      [p.id, p.name, p.testType, p.doctor].some((v) => (v || "").toLowerCase().includes(q))
    );
  }
  if (statusF) patients = patients.filter((p) => p.status === statusF);
  if (dateF) patients = patients.filter((p) => p.collectionDate === dateF);

  patients.sort((a, b) => (b.registeredOn || "").localeCompare(a.registeredOn || ""));

  const tbody = $("#patientsTable tbody");
  $("#patientsEmpty").classList.toggle("hidden", patients.length > 0);

  tbody.innerHTML = patients.map((p) => `
    <tr>
      <td>${escapeHtml(p.id)}</td>
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.age)}</td>
      <td>${escapeHtml(p.gender)}</td>
      <td class="cell-tests" title="${escapeHtml(p.testType)}">${escapeHtml(p.testType)}</td>
      <td>${escapeHtml(p.doctor || "—")}</td>
      <td>${formatDate(p.collectionDate)}</td>
      <td>${billCell(p)}</td>
      <td>${statusBadge(p.status)}</td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" title="View" data-action="view" data-id="${p.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
          <button class="icon-btn" title="Edit" data-action="edit" data-id="${p.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>
          </button>
          <button class="icon-btn" title="Report" data-action="report" data-id="${p.id}" ${p.status !== "Completed" ? "disabled style='opacity:.35;cursor:not-allowed;'" : ""}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/></svg>
          </button>
          <button class="icon-btn" title="Bill" data-action="bill" data-id="${p.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 2v20l3-2 3 2 3-2 3 2 3-2V2l-3 2-3-2-3 2-3-2z"/><path d="M8 9h8M8 13h8"/></svg>
          </button>
          <button class="icon-btn danger" title="Delete" data-action="delete" data-id="${p.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0l-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join("");
}

function initPatientsTable() {
  ["patientSearch", "statusFilter", "dateFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("input", renderPatientsTable);
    document.getElementById(id).addEventListener("change", renderPatientsTable);
  });

  $("#patientsTable").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const { action, id } = btn.dataset;
    if (action === "view") openViewModal(id);
    if (action === "edit") openEditPatient(id);
    if (action === "delete") openDeleteModal(id);
    if (action === "report" && !btn.disabled) openReport(id);
    if (action === "bill") openBill(id);
  });

  $("#closeViewModal").addEventListener("click", () => $("#viewModal").classList.add("hidden"));
  $("#viewModal").addEventListener("click", (e) => { if (e.target.id === "viewModal") $("#viewModal").classList.add("hidden"); });

  $("#closeDeleteModal").addEventListener("click", closeDeleteModal);
  $("#cancelDelete").addEventListener("click", closeDeleteModal);
  $("#confirmDelete").addEventListener("click", () => {
    if (!pendingDeleteId) return;
    const patients = loadPatients().filter((p) => p.id !== pendingDeleteId);
    savePatients(patients);
    toast("Patient record deleted.", "success");
    closeDeleteModal();
    renderPatientsTable();
    renderDashboard();
  });
}

function openViewModal(id) {
  const p = loadPatients().find((x) => x.id === id);
  if (!p) return;
  $("#viewModalBody").innerHTML = `
    <div class="report-grid" style="margin-bottom:18px;">
      <div><span class="k">Patient ID</span><span class="v">${escapeHtml(p.id)}</span></div>
      <div><span class="k">Status</span><span class="v">${statusBadge(p.status)}</span></div>
      <div><span class="k">Name</span><span class="v">${escapeHtml(p.name)}</span></div>
      <div><span class="k">Age / Gender</span><span class="v">${escapeHtml(p.age)} / ${escapeHtml(p.gender)}</span></div>
      <div><span class="k">Phone</span><span class="v">${escapeHtml(p.phone)}</span></div>
      <div><span class="k">Address</span><span class="v">${escapeHtml(p.address || "—")}</span></div>
      <div><span class="k">Test Type</span><span class="v">${escapeHtml(p.testType)}</span></div>
      <div><span class="k">Referred By</span><span class="v">${escapeHtml(p.doctor || "—")}</span></div>
      <div><span class="k">Collection Date</span><span class="v">${formatDate(p.collectionDate)}</span></div>
      <div><span class="k">Collection Time</span><span class="v">${escapeHtml(p.collectionTime || "—")}</span></div>
    </div>
    ${billSummaryHTML(p)}
    ${p.notes ? `<div class="report-remarks"><span class="k">Notes</span>${escapeHtml(p.notes)}</div>` : ""}
    ${(p.results && p.results.length) ? `
      <table class="report-table">
        <thead><tr><th>Test Name</th><th>Result</th><th>Unit</th><th>Reference Range</th><th>Status</th></tr></thead>
        <tbody>
          ${p.results.map((r) => `
            <tr>
              <td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.value)}</td><td>${escapeHtml(r.unit)}</td>
              <td>${escapeHtml(r.range)}</td><td>${resultStatusBadge(r.status)}</td>
            </tr>`).join("")}
        </tbody>
      </table>` : `<p style="color:var(--ink-soft); font-size:13.5px;">No test results entered yet.</p>`}
  `;
  $("#viewModal").classList.remove("hidden");
}

function openDeleteModal(id) {
  const p = loadPatients().find((x) => x.id === id);
  if (!p) return;
  pendingDeleteId = id;
  $("#deletePatientName").textContent = `${p.name} (${p.id})`;
  $("#deleteModal").classList.remove("hidden");
}
function closeDeleteModal() {
  pendingDeleteId = null;
  $("#deleteModal").classList.add("hidden");
}

/* ---------------------------------------------------------------------
   7. Test results entry
--------------------------------------------------------------------- */
let paramCounter = 0;

function renderTestsView() {
  const patients = loadPatients();
  const select = $("#testPatientSelect");
  select.innerHTML = `<option value="">Choose a patient...</option>` + patients.map(
    (p) => `<option value="${p.id}">${escapeHtml(p.id)} — ${escapeHtml(p.name)} (${escapeHtml(p.testType)})</option>`
  ).join("");
  $("#testEditorWrap").classList.add("hidden");

  const pending = patients.filter((p) => p.status === "Pending");
  const tbody = $("#pendingTestsTable tbody");
  if (!pending.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="color:var(--ink-soft); text-align:center; padding:22px;">No pending tests. Everything is up to date.</td></tr>`;
  } else {
    tbody.innerHTML = pending.map((p) => `
      <tr>
        <td>${escapeHtml(p.id)}</td><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.testType)}</td>
        <td>${escapeHtml(p.doctor || "—")}</td><td>${formatDate(p.collectionDate)}</td>
        <td><button class="btn btn-ghost btn-sm" data-enter-id="${p.id}">Enter results</button></td>
      </tr>
    `).join("");
  }
}

function addParamRow(prefill) {
  paramCounter++;
  const row = document.createElement("div");
  row.className = "param-row";
  row.dataset.rowId = paramCounter;
  row.innerHTML = `
    <input type="text" placeholder="e.g. Hemoglobin" class="pr-name" value="${escapeHtml(prefill?.name || "")}" />
    <input type="text" placeholder="Value" class="pr-value" value="${escapeHtml(prefill?.value || "")}" />
    <input type="text" placeholder="e.g. g/dL" class="pr-unit" value="${escapeHtml(prefill?.unit || "")}" />
    <input type="text" placeholder="e.g. 13-17" class="pr-range" value="${escapeHtml(prefill?.range || "")}" />
    <select class="pr-status">
      ${["Normal", "High", "Low", "Positive", "Negative"].map(
        (s) => `<option value="${s}" ${prefill?.status === s ? "selected" : ""}>${s}</option>`
      ).join("")}
    </select>
    <button type="button" class="icon-btn danger" title="Remove parameter">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
    </button>
  `;
  row.querySelector(".icon-btn").addEventListener("click", () => row.remove());
  $("#paramRows").appendChild(row);
}

function presetParamsFor(p) {
  const catalog = loadCatalog();
  const rows = [];
  (p.tests || []).forEach((t) => {
    const item = catalog.find((c) => c.id === t.id);
    ((item && item.params) || []).forEach((r) =>
      rows.push({ name: r.name, value: "", unit: r.unit, range: r.range, status: r.status })
    );
  });
  return rows;
}

function loadTestEditorFor(id) {
  const p = loadPatients().find((x) => x.id === id);
  if (!p) return;
  $("#testEditorWrap").classList.remove("hidden");
  $("#paramRows").innerHTML = "";
  if (p.results && p.results.length) {
    p.results.forEach((r) => addParamRow(r));
  } else {
    const presets = presetParamsFor(p);
    if (presets.length) presets.forEach((r) => addParamRow(r));
    else addParamRow();
  }
  $("#testOverallStatus").value = p.status === "Completed" ? "Completed" : "Pending";
  $("#saveTestResults").dataset.patientId = id;
}

function initTestsView() {
  $("#testPatientSelect").addEventListener("change", (e) => {
    if (e.target.value) loadTestEditorFor(e.target.value);
    else $("#testEditorWrap").classList.add("hidden");
  });
  $("#addParamRow").addEventListener("click", () => addParamRow());

  $("#pendingTestsTable").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-enter-id]");
    if (!btn) return;
    $("#testPatientSelect").value = btn.dataset.enterId;
    loadTestEditorFor(btn.dataset.enterId);
    $("#testEditorWrap").scrollIntoView({ behavior: "smooth", block: "start" });
  });

  $("#saveTestResults").addEventListener("click", () => {
    const id = $("#saveTestResults").dataset.patientId;
    if (!id) return;
    const rows = $all("#paramRows .param-row");
    const results = rows.map((row) => ({
      name: row.querySelector(".pr-name").value.trim(),
      value: row.querySelector(".pr-value").value.trim(),
      unit: row.querySelector(".pr-unit").value.trim(),
      range: row.querySelector(".pr-range").value.trim(),
      status: row.querySelector(".pr-status").value,
    })).filter((r) => r.name);

    if (!results.length) {
      toast("Add at least one test parameter before saving.", "error");
      return;
    }

    const patients = loadPatients();
    const idx = patients.findIndex((p) => p.id === id);
    if (idx === -1) return;
    patients[idx].results = results;
    patients[idx].status = $("#testOverallStatus").value;
    if (patients[idx].status === "Completed") {
      patients[idx].reportDate = todayISO();
    }
    savePatients(patients);
    toast("Test results saved.", "success");
    renderTestsView();
    renderDashboard();
  });
}

/* ---------------------------------------------------------------------
   8. Reports
--------------------------------------------------------------------- */
function renderReportsTable() {
  const q = ($("#reportSearch").value || "").toLowerCase().trim();
  let patients = loadPatients().filter((p) => p.status === "Completed");
  if (q) {
    patients = patients.filter((p) => [p.id, p.name].some((v) => (v || "").toLowerCase().includes(q)));
  }
  patients.sort((a, b) => (b.reportDate || "").localeCompare(a.reportDate || ""));

  $("#reportsEmpty").classList.toggle("hidden", patients.length > 0);
  $("#reportsTable tbody").innerHTML = patients.map((p) => `
    <tr>
      <td>${escapeHtml(p.id)}</td><td>${escapeHtml(p.name)}</td><td>${escapeHtml(p.testType)}</td>
      <td>${escapeHtml(p.doctor || "—")}</td><td>${formatDate(p.reportDate)}</td>
      <td><button class="btn btn-primary btn-sm" data-report-id="${p.id}">Generate report</button></td>
    </tr>
  `).join("");
}

function initReports() {
  $("#reportSearch").addEventListener("input", renderReportsTable);
  $("#reportsTable").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-report-id]");
    if (btn) openReport(btn.dataset.reportId);
  });
  $("#closeReportModal").addEventListener("click", () => $("#reportModal").classList.add("hidden"));
  $("#printReportBtn").addEventListener("click", () => window.print());
}

function openReport(id) {
  const p = loadPatients().find((x) => x.id === id);
  if (!p) return;
  const resultsRows = (p.results || []).map((r) => `
    <tr>
      <td>${escapeHtml(r.name)}</td><td>${escapeHtml(r.value)}</td><td>${escapeHtml(r.unit)}</td>
      <td>${escapeHtml(r.range)}</td><td>${resultStatusBadge(r.status)}</td>
    </tr>
  `).join("") || `<tr><td colspan="5" style="text-align:center; color:var(--ink-soft);">No parameters recorded</td></tr>`;

  $("#reportContent").innerHTML = `
    ${letterheadHTML()}
    <div class="report-title">LABORATORY TEST REPORT</div>
    <div class="report-grid">
      <div><span class="k">Patient ID</span><span class="v">${escapeHtml(p.id)}</span></div>
      <div><span class="k">Report Date</span><span class="v">${formatDate(p.reportDate || todayISO())}</span></div>
      <div><span class="k">Patient Name</span><span class="v">${escapeHtml(p.name)}</span></div>
      <div><span class="k">Age / Gender</span><span class="v">${escapeHtml(p.age)} / ${escapeHtml(p.gender)}</span></div>
      <div><span class="k">Phone</span><span class="v">${escapeHtml(p.phone)}</span></div>
      <div><span class="k">Referred By</span><span class="v">${escapeHtml(p.doctor || "Self")}</span></div>
      <div><span class="k">Sample Collected</span><span class="v">${formatDate(p.collectionDate)} ${escapeHtml(p.collectionTime || "")}</span></div>
      <div><span class="k">Test Type</span><span class="v">${escapeHtml(p.testType)}</span></div>
    </div>
    <table class="report-table">
      <thead><tr><th>Test Name</th><th>Result</th><th>Unit</th><th>Reference Range</th><th>Status</th></tr></thead>
      <tbody>${resultsRows}</tbody>
    </table>
    <div class="report-remarks">
      <span class="k">Laboratory remarks</span>
      ${escapeHtml(p.notes) || "No additional remarks. Please correlate clinically with the referring physician."}
    </div>
    <div class="report-sign">
      <div></div>
      <div class="line">Authorized Laboratory Staff</div>
    </div>
    <div class="report-footnote">This report is computer generated and does not require a physical signature.</div>
  `;
  $("#reportModalTitle").textContent = "Laboratory report preview";
  $("#reportModal").classList.remove("hidden");
}

function openBill(id) {
  const p = loadPatients().find((x) => x.id === id);
  if (!p) return;
  const b = patientBill(p);
  const rows = (p.tests || []).map((t, i) => `
    <tr><td>${i + 1}</td><td>${escapeHtml(t.name)}</td><td style="text-align:right;">${formatNPR(t.price)}</td></tr>
  `).join("") || `<tr><td colspan="3" style="text-align:center; color:var(--ink-soft);">No priced tests on this record. Edit the patient and select tests.</td></tr>`;

  $("#reportContent").innerHTML = `
    ${letterheadHTML()}
    <div class="report-title">BILL / INVOICE</div>
    <div class="report-grid">
      <div><span class="k">Patient ID</span><span class="v">${escapeHtml(p.id)}</span></div>
      <div><span class="k">Bill Date</span><span class="v">${formatDate(p.registeredOn || todayISO())}</span></div>
      <div><span class="k">Patient Name</span><span class="v">${escapeHtml(p.name)}</span></div>
      <div><span class="k">Age / Gender</span><span class="v">${escapeHtml(p.age)} / ${escapeHtml(p.gender)}</span></div>
      <div><span class="k">Phone</span><span class="v">${escapeHtml(p.phone)}</span></div>
      <div><span class="k">Referred By</span><span class="v">${escapeHtml(p.doctor || "Self")}</span></div>
    </div>
    <table class="report-table">
      <thead><tr><th style="width:50px;">#</th><th>Test</th><th style="text-align:right;">Price</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="bill-totals">
      <div><span>Subtotal</span><span>${formatNPR(b.subtotal)}</span></div>
      <div><span>Discount</span><span>- ${formatNPR(b.discount)}</span></div>
      <div class="net"><span>Net total</span><span>${formatNPR(b.net)}</span></div>
      <div><span>Amount paid</span><span>${formatNPR(b.paid)}</span></div>
      <div class="due"><span>Balance due</span><span>${formatNPR(b.due)}</span></div>
    </div>
    <div class="report-sign">
      <div></div>
      <div class="line">Authorized Signature</div>
    </div>
    <div class="report-footnote">This bill is computer generated.</div>
  `;
  $("#reportModalTitle").textContent = "Bill preview";
  $("#reportModal").classList.remove("hidden");
}

/* ---------------------------------------------------------------------
   8b. Price list
--------------------------------------------------------------------- */
function renderPriceList() {
  const q = ($("#priceSearch").value || "").toLowerCase().trim();
  const all = loadCatalog();
  const cats = [...new Set(all.map((t) => t.category || "Other"))].sort();
  const sel = $("#priceCatFilter");
  const cur = sel.value;
  sel.innerHTML = `<option value="">All categories</option>` +
    cats.map((c) => `<option ${c === cur ? "selected" : ""}>${escapeHtml(c)}</option>`).join("");
  $("#catList").innerHTML = cats.map((c) => `<option value="${escapeHtml(c)}"></option>`).join("");

  const list = all
    .filter((t) => (!q || t.name.toLowerCase().includes(q)) && (!cur || (t.category || "Other") === cur))
    .sort((a, b) => (a.category || "").localeCompare(b.category || "") || a.name.localeCompare(b.name));

  $("#pricesTable tbody").innerHTML = list.length ? list.map((t) => `
    <tr>
      <td>${escapeHtml(t.name)}${t.params && t.params.length ? ` <span style="color:var(--ink-soft); font-size:12px;">(${t.params.length} preset parameters)</span>` : ""}</td>
      <td>${escapeHtml(t.category || "Other")}</td>
      <td><strong>${formatNPR(t.price)}</strong></td>
      <td>
        <div class="row-actions">
          <button class="icon-btn" title="Edit" data-price-action="edit" data-id="${escapeHtml(t.id)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></svg>
          </button>
          <button class="icon-btn danger" title="Delete" data-price-action="delete" data-id="${escapeHtml(t.id)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0l-1 14a2 2 0 01-2 2H7a2 2 0 01-2-2L4 6"/></svg>
          </button>
        </div>
      </td>
    </tr>`).join("")
    : `<tr><td colspan="4" style="color:var(--ink-soft); text-align:center; padding:24px;">No tests match your search.</td></tr>`;
}

function openPriceModal(id) {
  const t = id ? loadCatalog().find((x) => x.id === id) : null;
  $("#priceEditId").value = t ? t.id : "";
  $("#priceModalTitle").textContent = t ? "Edit test" : "Add test";
  $("#pm_name").value = t ? t.name : "";
  $("#pm_cat").value = t ? (t.category || "") : "";
  $("#pm_price").value = t ? t.price : "";
  setFieldError("fld-pm_name", false);
  setFieldError("fld-pm_price", false);
  $("#priceModal").classList.remove("hidden");
  $("#pm_name").focus();
}
function closePriceModal() { $("#priceModal").classList.add("hidden"); }

function savePriceModal() {
  const name = $("#pm_name").value.trim();
  const priceRaw = $("#pm_price").value;
  const price = Number(priceRaw);
  const badName = !name;
  const badPrice = priceRaw === "" || isNaN(price) || price < 0;
  setFieldError("fld-pm_name", badName);
  setFieldError("fld-pm_price", badPrice);
  if (badName || badPrice) return;

  const list = loadCatalog();
  const id = $("#priceEditId").value;
  const category = $("#pm_cat").value.trim() || "Other";
  if (id) {
    const idx = list.findIndex((x) => x.id === id);
    if (idx > -1) list[idx] = { ...list[idx], name, category, price };
    toast("Test updated.", "success");
  } else {
    list.push({ id: newCatalogId(), name, category, price, params: [] });
    toast("Test added.", "success");
  }
  saveCatalog(list);
  closePriceModal();
  renderPriceList();
}

function initPriceList() {
  $("#priceSearch").addEventListener("input", renderPriceList);
  $("#priceCatFilter").addEventListener("change", renderPriceList);
  $("#addPriceBtn").addEventListener("click", () => openPriceModal());
  $("#resetPrices").addEventListener("click", () => {
    if (!confirm("Reset the whole price list to the default prices? Custom tests and edited prices will be lost. Existing patient bills are not changed.")) return;
    saveCatalog(buildDefaultCatalog());
    renderPriceList();
    toast("Price list reset to defaults.", "success");
  });
  $("#pricesTable").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-price-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.dataset.priceAction === "edit") openPriceModal(id);
    if (btn.dataset.priceAction === "delete") {
      const t = loadCatalog().find((x) => x.id === id);
      if (!t) return;
      if (!confirm(`Delete "${t.name}" from the price list? Existing patient bills are not changed.`)) return;
      saveCatalog(loadCatalog().filter((x) => x.id !== id));
      renderPriceList();
      toast("Test deleted from price list.", "success");
    }
  });
  $("#closePriceModal").addEventListener("click", closePriceModal);
  $("#cancelPriceModal").addEventListener("click", closePriceModal);
  $("#savePriceBtn").addEventListener("click", savePriceModal);
  $("#priceModal").addEventListener("click", (e) => { if (e.target.id === "priceModal") closePriceModal(); });
}

/* ---------------------------------------------------------------------
   9. Profile
--------------------------------------------------------------------- */
function renderProfile() {
  const s = getSession();
  if (!s) return;
  $("#profName").value = s.name;
  $("#profUsername").value = s.username;
  $("#profRole").value = s.role;
}

/* ---------------------------------------------------------------------
   10. Boot
--------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initLogin();
  initNav();
  initPatientForm();
  initPatientsTable();
  initTestsView();
  initReports();
  initTestPicker();
  initPriceList();

  const session = getSession();
  if (session) {
    enterApp();
  }
});
