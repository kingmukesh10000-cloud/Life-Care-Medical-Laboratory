/* =============================================================
   Life Care Medical Laboratory — front-end logic
   Features: staff login, patient registration (multi-test),
   live billing & payments, price list, price calculator,
   results entry with normal ranges, printable report & invoice.
   Persistence: browser localStorage (works on any static host,
   including Vercel). Data lives per-browser/device.
   ============================================================= */

/* ============================= Data layer ============================= */
const DB = {
  getStaff(){
    try{ const raw = localStorage.getItem('lc_staff_list'); return raw ? JSON.parse(raw) : null; }
    catch(e){ return null; }
  },
  setStaff(list){ localStorage.setItem('lc_staff_list', JSON.stringify(list)); },
  getPatients(){
    try{ const raw = localStorage.getItem('lc_patients_list'); return raw ? JSON.parse(raw) : []; }
    catch(e){ return []; }
  },
  setPatients(list){ localStorage.setItem('lc_patients_list', JSON.stringify(list)); },
  getPrices(){
    try{ const raw = localStorage.getItem('lc_prices'); return raw ? JSON.parse(raw) : null; }
    catch(e){ return null; }
  },
  setPrices(obj){ localStorage.setItem('lc_prices', JSON.stringify(obj)); },
  getSettings(){
    try{ const raw = localStorage.getItem('lc_settings'); return raw ? JSON.parse(raw) : null; }
    catch(e){ return null; }
  },
  setSettings(obj){ localStorage.setItem('lc_settings', JSON.stringify(obj)); }
};

/* ============================= Test templates ============================= */
const TEST_TEMPLATES = {
  "Complete Blood Count (CBC)": [
    {parameter:"Hemoglobin", unit:"g/dL", range:"13.0-17.0"},
    {parameter:"Total WBC Count", unit:"/cumm", range:"4000-11000"},
    {parameter:"RBC Count", unit:"mill/cumm", range:"4.5-5.5"},
    {parameter:"Platelet Count", unit:"/cumm", range:"150000-450000"},
    {parameter:"Hematocrit (PCV)", unit:"%", range:"40-50"},
    {parameter:"MCV", unit:"fL", range:"83-101"},
    {parameter:"MCH", unit:"pg", range:"27-32"},
    {parameter:"MCHC", unit:"g/dL", range:"31.5-34.5"}
  ],
  "Fasting Blood Sugar (FBS)": [
    {parameter:"Fasting Blood Glucose", unit:"mg/dL", range:"70-100"}
  ],
  "Random Blood Sugar (RBS)": [
    {parameter:"Random Blood Glucose", unit:"mg/dL", range:"70-140"}
  ],
  "HbA1c (Glycated Hemoglobin)": [
    {parameter:"HbA1c", unit:"%", range:"4.0-5.6"}
  ],
  "Lipid Profile": [
    {parameter:"Total Cholesterol", unit:"mg/dL", range:"<200"},
    {parameter:"Triglycerides", unit:"mg/dL", range:"<150"},
    {parameter:"HDL Cholesterol", unit:"mg/dL", range:">40"},
    {parameter:"LDL Cholesterol", unit:"mg/dL", range:"<100"},
    {parameter:"VLDL", unit:"mg/dL", range:"5-40"}
  ],
  "Liver Function Test (LFT)": [
    {parameter:"Total Bilirubin", unit:"mg/dL", range:"0.3-1.2"},
    {parameter:"Direct Bilirubin", unit:"mg/dL", range:"0.0-0.3"},
    {parameter:"SGOT (AST)", unit:"U/L", range:"5-40"},
    {parameter:"SGPT (ALT)", unit:"U/L", range:"7-56"},
    {parameter:"Alkaline Phosphatase", unit:"U/L", range:"44-147"},
    {parameter:"Total Protein", unit:"g/dL", range:"6.0-8.3"},
    {parameter:"Albumin", unit:"g/dL", range:"3.5-5.0"}
  ],
  "Kidney Function Test (KFT)": [
    {parameter:"Blood Urea", unit:"mg/dL", range:"15-40"},
    {parameter:"Serum Creatinine", unit:"mg/dL", range:"0.6-1.3"},
    {parameter:"Uric Acid", unit:"mg/dL", range:"3.5-7.2"},
    {parameter:"Sodium", unit:"mEq/L", range:"135-145"},
    {parameter:"Potassium", unit:"mEq/L", range:"3.5-5.1"}
  ],
  "Thyroid Profile": [
    {parameter:"T3", unit:"ng/dL", range:"80-200"},
    {parameter:"T4", unit:"\u00b5g/dL", range:"5.1-14.1"},
    {parameter:"TSH", unit:"\u00b5IU/mL", range:"0.4-4.0"}
  ],
  "Urine Routine Examination": [
    {parameter:"Colour", unit:"-", range:"Pale Yellow"},
    {parameter:"Appearance", unit:"-", range:"Clear"},
    {parameter:"pH", unit:"-", range:"4.5-8.0"},
    {parameter:"Specific Gravity", unit:"-", range:"1.005-1.030"},
    {parameter:"Protein", unit:"-", range:"Nil"},
    {parameter:"Glucose", unit:"-", range:"Nil"},
    {parameter:"Pus Cells", unit:"/hpf", range:"0-5"}
  ],
  "Stool Routine Examination": [
    {parameter:"Colour", unit:"-", range:"Brown"},
    {parameter:"Consistency", unit:"-", range:"Formed"},
    {parameter:"Ova / Cyst", unit:"-", range:"Not seen"},
    {parameter:"Occult Blood", unit:"-", range:"Negative"}
  ],
  "Blood Grouping & Rh Typing": [
    {parameter:"ABO Group", unit:"-", range:"Report"},
    {parameter:"Rh Type", unit:"-", range:"Report"}
  ],
  "Coagulation Profile (PT/INR/APTT)": [
    {parameter:"Prothrombin Time (PT)", unit:"sec", range:"11-13.5"},
    {parameter:"INR", unit:"-", range:"0.8-1.2"},
    {parameter:"APTT", unit:"sec", range:"25-35"}
  ],
  "C-Reactive Protein (CRP)": [
    {parameter:"CRP", unit:"mg/L", range:"<6"}
  ],
  "ESR (Erythrocyte Sedimentation Rate)": [
    {parameter:"ESR", unit:"mm/hr", range:"0-15"}
  ],
  "Vitamin D (25-OH)": [
    {parameter:"Vitamin D", unit:"ng/mL", range:"30-100"}
  ],
  "Vitamin B12": [
    {parameter:"Vitamin B12", unit:"pg/mL", range:"200-900"}
  ],
  "Widal Test (Typhoid)": [
    {parameter:"S. Typhi O", unit:"-", range:"Non-reactive"},
    {parameter:"S. Typhi H", unit:"-", range:"Non-reactive"}
  ],
  "Malaria Parasite (MP) Test": [
    {parameter:"Malaria Antigen", unit:"-", range:"Negative"}
  ],
  "Dengue Test (NS1/IgG/IgM)": [
    {parameter:"NS1 Antigen", unit:"-", range:"Negative"},
    {parameter:"IgG Antibody", unit:"-", range:"Negative"},
    {parameter:"IgM Antibody", unit:"-", range:"Negative"}
  ],
  "HBsAg (Hepatitis B)": [
    {parameter:"HBsAg", unit:"-", range:"Non-reactive"}
  ],
  "HIV (Rapid Test)": [
    {parameter:"HIV I & II Antibody", unit:"-", range:"Non-reactive"}
  ],
  "Pregnancy Test (Urine hCG)": [
    {parameter:"hCG", unit:"-", range:"Negative"}
  ],
  "Other / Custom": []
};
const TEST_NAMES = Object.keys(TEST_TEMPLATES);

/* Starter prices (editable by an administrator in "Test Prices").
   These are placeholders \u2014 set your own lab's rates after first login. */
const DEFAULT_PRICES = {
  "Complete Blood Count (CBC)": 400,
  "Fasting Blood Sugar (FBS)": 100,
  "Random Blood Sugar (RBS)": 100,
  "HbA1c (Glycated Hemoglobin)": 600,
  "Lipid Profile": 700,
  "Liver Function Test (LFT)": 800,
  "Kidney Function Test (KFT)": 700,
  "Thyroid Profile": 900,
  "Urine Routine Examination": 150,
  "Stool Routine Examination": 120,
  "Blood Grouping & Rh Typing": 150,
  "Coagulation Profile (PT/INR/APTT)": 900,
  "C-Reactive Protein (CRP)": 500,
  "ESR (Erythrocyte Sedimentation Rate)": 150,
  "Vitamin D (25-OH)": 1800,
  "Vitamin B12": 1500,
  "Widal Test (Typhoid)": 400,
  "Malaria Parasite (MP) Test": 300,
  "Dengue Test (NS1/IgG/IgM)": 1200,
  "HBsAg (Hepatitis B)": 500,
  "HIV (Rapid Test)": 600,
  "Pregnancy Test (Urine hCG)": 200,
  "Other / Custom": 0
};
const PAY_METHODS = ['Cash', 'Card', 'Online / QR', 'Bank transfer', 'Cheque'];

/* ============================= State ============================= */
let state = {
  view: 'login',
  user: null,
  patients: [],
  staff: [],
  prices: {},
  settings: {currency:'Rs.', defaultTax:0},
  activePatientId: null,
  editingId: null,
  search: '',
  statusFilter: 'All',
  tempResults: [],
  billDraft: null,
  formDraft: null,
  est: null,
  calc: {display:'0', acc:null, op:null, fresh:true},
  loginError: '',
  loginUser: '',
  formError: '',
  flash: '',
  loaded: false
};

/* ============================= Helpers ============================= */
function uid(prefix){
  return prefix + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2,5).toUpperCase();
}

function num(v){
  const n = parseFloat(v);
  return (isNaN(n) || n < 0) ? 0 : n;
}
function round2(n){ return Math.round((n + Number.EPSILON) * 100) / 100; }
function money(n){
  return state.settings.currency + ' ' + round2(n).toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
}
function getPrice(testName){
  const p = state.prices[testName];
  return typeof p === 'number' ? p : 0;
}

function computeBill(items, discountType, discountValue, taxPercent){
  const subtotal = round2(items.reduce((s, i) => s + num(i.price), 0));
  let discountAmount = discountType === 'percent'
    ? subtotal * Math.min(num(discountValue), 100) / 100
    : Math.min(num(discountValue), subtotal);
  discountAmount = round2(discountAmount);
  const taxable = round2(subtotal - discountAmount);
  const taxAmount = round2(taxable * num(taxPercent) / 100);
  const total = round2(taxable + taxAmount);
  return {subtotal, discountAmount, taxAmount, total};
}
function billPaid(bill){
  return round2(((bill && bill.payments) || []).reduce((s, p) => s + num(p.amount), 0));
}
function billStatus(bill){
  if(!bill) return 'Unpaid';
  const paid = billPaid(bill);
  if(bill.total <= 0) return 'No charge';
  if(paid >= bill.total - 0.005) return 'Paid';
  if(paid > 0) return 'Partial';
  return 'Unpaid';
}
function payClass(status){
  return status === 'Paid' ? 'pay-paid' : status === 'Partial' ? 'pay-partial' : status === 'Unpaid' ? 'pay-unpaid' : 'pay-none';
}
function sortItems(items){
  return items.sort((a, b) => TEST_NAMES.indexOf(a.testName) - TEST_NAMES.indexOf(b.testName));
}
function newDraft(testNames){
  return {
    items: sortItems(testNames.map(t => ({testName:t, price:getPrice(t)}))),
    discountType: 'percent',
    discountValue: 0,
    taxPercent: state.settings.defaultTax,
    payNow: 0,
    method: 'Cash'
  };
}
function makeBill(draft, payments){
  const c = computeBill(draft.items, draft.discountType, draft.discountValue, draft.taxPercent);
  return {
    items: draft.items.map(i => ({testName:i.testName, price:num(i.price)})),
    discountType: draft.discountType,
    discountValue: num(draft.discountValue),
    taxPercent: num(draft.taxPercent),
    subtotal: c.subtotal,
    discountAmount: c.discountAmount,
    taxAmount: c.taxAmount,
    total: c.total,
    payments: payments || []
  };
}

const INFO_RANGES = ['-', 'n/a', 'na', 'report', 'informational'];

function computeFlag(range, rawValue){
  if(rawValue === undefined || rawValue === null || String(rawValue).trim() === '') return '';
  if(!range || INFO_RANGES.includes(range.trim().toLowerCase())) return '';
  const value = String(rawValue).trim();
  const n = parseFloat(value);
  let m;
  if(!isNaN(n) && /^-?\d/.test(value)){
    if((m = range.match(/^(-?\d+\.?\d*)\s*-\s*(-?\d+\.?\d*)$/))){
      const lo = parseFloat(m[1]), hi = parseFloat(m[2]);
      if(n < lo) return 'Low';
      if(n > hi) return 'High';
      return 'Normal';
    }
    if((m = range.match(/^<\s*(-?\d+\.?\d*)$/))){
      return n < parseFloat(m[1]) ? 'Normal' : 'High';
    }
    if((m = range.match(/^>\s*(-?\d+\.?\d*)$/))){
      return n > parseFloat(m[1]) ? 'Normal' : 'Low';
    }
    return '';
  }
  return value.toLowerCase() === range.trim().toLowerCase() ? 'Normal' : 'Abnormal';
}

function flagBadge(flag){
  if(!flag) return '<span class="flag-badge flag-none">&mdash;</span>';
  const cls = flag === 'Normal' ? 'flag-normal' : (flag === 'High' ? 'flag-high' : (flag === 'Low' ? 'flag-low' : 'flag-high'));
  return '<span class="flag-badge ' + cls + '">' + flag + '</span>';
}

function escapeHtml(str){
  return String(str === undefined || str === null ? '' : str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function fmtDate(iso){
  if(!iso) return '\u2014';
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {day:'2-digit', month:'short', year:'numeric'}) + ' ' +
         d.toLocaleTimeString(undefined, {hour:'2-digit', minute:'2-digit'});
}

/* Build/merge a results array (each row tagged with testName) for a given
   list of selected tests, preserving any values already entered for tests
   that remain selected. */
function buildResultsForTests(tests, existingResults){
  existingResults = existingResults || [];
  const merged = [];
  tests.forEach(testName => {
    if(testName === 'Other / Custom'){
      const existingCustom = existingResults.filter(r => r.testName === testName);
      if(existingCustom.length) merged.push(...existingCustom);
      else merged.push({testName, parameter:'', unit:'', range:'', value:''});
    } else {
      const template = TEST_TEMPLATES[testName] || [];
      template.forEach(t => {
        const found = existingResults.find(r => r.testName === testName && r.parameter === t.parameter);
        merged.push({testName, parameter:t.parameter, unit:t.unit, range:t.range, value: found ? found.value : ''});
      });
    }
  });
  return merged;
}

function allFilled(results){
  return results.length > 0 && results.every(r => r.value !== undefined && String(r.value).trim() !== '');
}

function draftFor(mode){ return mode === 'bill' ? state.billDraft : state.est; }
function currentPrevPaid(){
  if(!state.editingId) return 0;
  const p = state.patients.find(p => p.id === state.editingId);
  return p ? billPaid(p.bill) : 0;
}

/* ============================= Icons ============================= */
const ICON = {
  drop: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C12 2 5 11 5 15.5C5 19.09 8.13 22 12 22C15.87 22 19 19.09 19 15.5C19 11 12 2 12 2Z"/></svg>',
  dashboard: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="5" rx="1.5"/><rect x="13" y="11" width="8" height="10" rx="1.5"/><rect x="3" y="14" width="8" height="7" rx="1.5"/></svg>',
  add: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>',
  calc: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="2.5" width="14" height="19" rx="2"/><rect x="8" y="5.5" width="8" height="3.5" rx="0.8"/><line x1="8.5" y1="13" x2="9.5" y2="13"/><line x1="12" y1="13" x2="13" y2="13"/><line x1="15.5" y1="13" x2="16.5" y2="13"/><line x1="8.5" y1="17" x2="9.5" y2="17"/><line x1="12" y1="17" x2="13" y2="17"/><line x1="15.5" y1="17" x2="16.5" y2="17"/></svg>',
  tag: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 12.2V4a1 1 0 011-1h8.2a1 1 0 01.7.3l8.1 8.1a1 1 0 010 1.4l-7.6 7.6a1 1 0 01-1.4 0L3.3 12.9a1 1 0 01-.3-.7z"/><circle cx="8" cy="8" r="1.4"/></svg>',
  staff: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c0-3.3 2.9-5.5 5.5-5.5s5.5 2.2 5.5 5.5"/><circle cx="18" cy="8.5" r="2.4"/><path d="M15.5 14.6c2.6.3 4.9 2.3 4.9 5.4"/></svg>',
  logout: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>'
};

/* ============================= Init ============================= */
function boot(){
  let staff = DB.getStaff();
  const DEFAULT_ADMIN = {username:'muku', password:'685374', name:'Lab Administrator', role:'admin'};
  if(!staff || !staff.length){
    staff = [DEFAULT_ADMIN];
    DB.setStaff(staff);
    localStorage.setItem('lc_default_admin_v2', '1');
  } else if(!localStorage.getItem('lc_default_admin_v2')){
    // one-time update for browsers that already had the old default account:
    // make sure the new default login exists and drop the untouched old default
    if(!staff.some(s => s.username.toLowerCase() === DEFAULT_ADMIN.username)) staff.push(DEFAULT_ADMIN);
    staff = staff.filter(s => !(s.username === 'admin' && s.password === 'admin123'));
    DB.setStaff(staff);
    localStorage.setItem('lc_default_admin_v2', '1');
  }
  state.staff = staff;
  state.settings = Object.assign({currency:'Rs.', defaultTax:0}, DB.getSettings() || {});
  state.prices = Object.assign({}, DEFAULT_PRICES, DB.getPrices() || {});
  state.patients = DB.getPatients();

  let migrated = false;
  state.patients.forEach(p => {
    // older single-testType records -> tests[]
    if(!p.tests){
      p.tests = p.testType ? [p.testType] : [];
      (p.results || []).forEach(r => { if(!r.testName) r.testName = p.testType; });
      migrated = true;
    }
    // older records without billing -> create a bill from the price list
    if(!p.bill){
      const items = (p.tests || []).map(t => ({testName:t, price:getPrice(t)}));
      const c = computeBill(items, 'percent', 0, 0);
      p.bill = {items, discountType:'percent', discountValue:0, taxPercent:0,
                subtotal:c.subtotal, discountAmount:c.discountAmount, taxAmount:c.taxAmount, total:c.total, payments:[]};
      migrated = true;
    }
  });
  if(migrated) DB.setPatients(state.patients);

  state.est = newDraft([]);
  state.loaded = true;
  render();
}

/* ============================= App actions ============================= */
const App = {
  gotoLogin(){ state.view='login'; state.loginError=''; render(); },

  login(e){
    e.preventDefault();
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value;
    // phone keyboards often add a trailing space after autocomplete, so accept a trimmed password too
    const found = state.staff.find(s => s.username.toLowerCase() === u.toLowerCase() && (s.password === p || s.password === p.trim()));
    if(!found){
      state.loginError = 'Incorrect username or password. Check for typing mistakes, then try again.';
      state.loginUser = u;
      render();
      return;
    }
    state.user = found;
    state.loginError = '';
    state.loginUser = '';
    state.view = 'dashboard';
    render();
  },

  logout(){
    state.user = null;
    state.view = 'login';
    render();
  },

  setView(v){
    state.view = v; state.formError=''; state.flash=''; state.editingId=null; state.formDraft=null;
    render();
  },

  setSearch(v){ state.search = v; renderListOnly(); },
  setStatusFilter(v){ state.statusFilter = v; render(); },

  /* ---------- Patient form ---------- */
  startNewPatient(){
    state.editingId = null; state.formError=''; state.formDraft=null;
    state.billDraft = newDraft([]);
    state.view = 'patientForm';
    render();
  },

  startEditPatient(id){
    const p = state.patients.find(p => p.id === id);
    state.editingId = id; state.formError=''; state.formDraft=null;
    const items = sortItems((p.tests || []).map(t => {
      const old = (p.bill.items || []).find(i => i.testName === t);
      return {testName:t, price: old ? old.price : getPrice(t)};
    }));
    state.billDraft = {
      items,
      discountType: p.bill.discountType || 'percent',
      discountValue: p.bill.discountValue || 0,
      taxPercent: p.bill.taxPercent || 0,
      payNow: 0,
      method: 'Cash'
    };
    state.view = 'patientForm';
    render();
  },

  toggleTest(name, checked){
    const d = state.billDraft;
    if(checked){
      if(!d.items.some(i => i.testName === name)) d.items.push({testName:name, price:getPrice(name)});
      sortItems(d.items);
    } else {
      d.items = d.items.filter(i => i.testName !== name);
    }
    renderBox('bill');
  },

  setBillField(field, val){
    const d = state.billDraft;
    if(['discountValue','taxPercent','payNow'].includes(field)) d[field] = num(val);
    else d[field] = val;
    if(field === 'discountType') renderBox('bill'); else updateSummary('bill');
  },
  setBillPrice(i, val){
    state.billDraft.items[i].price = num(val);
    updateSummary('bill');
  },
  payFull(){
    const d = state.billDraft;
    const c = computeBill(d.items, d.discountType, d.discountValue, d.taxPercent);
    d.payNow = Math.max(0, round2(c.total - currentPrevPaid()));
    const el = document.getElementById('bill-paynow');
    if(el) el.value = d.payNow || '';
    updateSummary('bill');
  },

  savePatientForm(e){
    e.preventDefault();
    const name = document.getElementById('pf-name').value.trim();
    const age = document.getElementById('pf-age').value.trim();
    const gender = document.getElementById('pf-gender').value;
    const referredBy = document.getElementById('pf-referred').value.trim();
    const d = state.billDraft;
    const tests = d.items.map(i => i.testName);

    state.formDraft = {name, age, gender, referredBy};

    if(!name || !age || tests.length === 0){
      state.formError = 'Please fill in patient name, age, and select at least one test.';
      render();
      return;
    }

    const existing = state.editingId ? state.patients.find(p => p.id === state.editingId) : null;
    const payments = existing ? existing.bill.payments.slice() : [];
    const calc = computeBill(d.items, d.discountType, d.discountValue, d.taxPercent);
    const payNow = num(d.payNow);
    const paidAfter = round2(billPaid({payments}) + payNow);
    if(paidAfter > calc.total + 0.005){
      state.formError = 'Amount received (' + money(paidAfter) + ') is more than the bill total (' + money(calc.total) + ').';
      render();
      return;
    }
    if(payNow > 0){
      payments.push({date:new Date().toISOString(), amount:round2(payNow), method:d.method, receivedBy:state.user.name});
    }
    const bill = makeBill(d, payments);

    if(existing){
      existing.name = name; existing.age = age; existing.gender = gender;
      existing.referredBy = referredBy || 'Self';
      existing.tests = tests;
      existing.results = buildResultsForTests(tests, existing.results);
      existing.status = allFilled(existing.results) ? 'Completed' : 'Pending';
      existing.bill = bill;
      existing.updatedBy = state.user.name;
    } else {
      state.patients.unshift({
        id: uid('LC'),
        name, age, gender,
        tests,
        referredBy: referredBy || 'Self',
        status: 'Pending',
        createdAt: new Date().toISOString(),
        createdBy: state.user.name,
        reportDate: null,
        results: buildResultsForTests(tests, []),
        bill
      });
    }
    DB.setPatients(state.patients);
    state.formDraft = null;
    state.view = 'dashboard';
    render();
  },

  deletePatient(id){
    if(!confirm('Delete this patient record permanently? This cannot be undone.')) return;
    state.patients = state.patients.filter(p => p.id !== id);
    DB.setPatients(state.patients);
    render();
  },

  /* ---------- Results ---------- */
  openResults(id){
    const p = state.patients.find(p => p.id === id);
    state.activePatientId = id;
    state.tempResults = JSON.parse(JSON.stringify(p.results || []));
    state.view = 'resultsForm';
    render();
  },

  addCustomRow(testName){
    const idx = state.tempResults.map(r => r.testName).lastIndexOf(testName);
    state.tempResults.splice(idx + 1, 0, {testName, parameter:'', unit:'', range:'', value:''});
    render();
  },

  removeCustomRow(idx){
    state.tempResults.splice(idx,1);
    render();
  },

  updateCustomField(idx, field, val){
    state.tempResults[idx][field] = val;
  },

  updateResultValue(idx, val){
    state.tempResults[idx].value = val;
    const flag = computeFlag(state.tempResults[idx].range, val);
    const badge = document.getElementById('flagcell-' + idx);
    if(badge) badge.innerHTML = flagBadge(flag);
  },

  saveResults(e){
    e.preventDefault();
    const p = state.patients.find(p => p.id === state.activePatientId);
    p.results = state.tempResults.map(r => ({
      testName: r.testName, parameter: r.parameter, unit: r.unit, range: r.range, value: r.value
    }));
    p.status = 'Completed';
    p.reportDate = new Date().toISOString();
    p.reportedBy = state.user.name;
    DB.setPatients(state.patients);
    state.view = 'dashboard';
    render();
  },

  openPrint(id){
    state.activePatientId = id;
    state.view = 'print';
    render();
  },

  doPrint(){ window.print(); },

  /* ---------- Invoice & payments ---------- */
  openInvoice(id){
    state.activePatientId = id;
    state.formError = '';
    state.view = 'invoice';
    render();
  },

  addPayment(){
    const p = state.patients.find(p => p.id === state.activePatientId);
    const amt = num(document.getElementById('pay-amount').value);
    const method = document.getElementById('pay-method').value;
    const due = round2(p.bill.total - billPaid(p.bill));
    if(amt <= 0){ state.formError = 'Enter an amount greater than zero.'; render(); return; }
    if(amt > due + 0.005){ state.formError = 'Amount is more than the balance due (' + money(due) + ').'; render(); return; }
    p.bill.payments.push({date:new Date().toISOString(), amount:round2(amt), method, receivedBy:state.user.name});
    DB.setPatients(state.patients);
    state.formError = '';
    render();
  },

  /* ---------- Price calculator ---------- */
  estToggle(name, checked){
    const d = state.est;
    if(checked){
      if(!d.items.some(i => i.testName === name)) d.items.push({testName:name, price:getPrice(name)});
      sortItems(d.items);
    } else {
      d.items = d.items.filter(i => i.testName !== name);
    }
    renderBox('est');
  },
  setEstField(field, val){
    const d = state.est;
    if(['discountValue','taxPercent'].includes(field)) d[field] = num(val); else d[field] = val;
    if(field === 'discountType') renderBox('est'); else updateSummary('est');
  },
  setEstPrice(i, val){
    state.est.items[i].price = num(val);
    updateSummary('est');
  },
  clearEstimate(){
    state.est = newDraft([]);
    render();
  },
  registerFromEstimate(){
    const e = state.est;
    state.editingId = null; state.formError = ''; state.formDraft = null;
    state.billDraft = {
      items: e.items.map(i => ({testName:i.testName, price:i.price})),
      discountType: e.discountType, discountValue: e.discountValue, taxPercent: e.taxPercent,
      payNow: 0, method: 'Cash'
    };
    state.view = 'patientForm';
    render();
  },

  calcPress(k){
    const c = state.calc;
    const apply = (a, b, op) => {
      if(op === '+') return a + b;
      if(op === '-') return a - b;
      if(op === '*') return a * b;
      if(op === '/') return b === 0 ? NaN : a / b;
      return b;
    };
    const fmt = n => isFinite(n) ? String(parseFloat(n.toPrecision(12))) : 'Error';

    if(c.display === 'Error' && k !== 'C'){ c.display = '0'; c.acc = null; c.op = null; c.fresh = true; }

    if(/^[0-9]$/.test(k)){
      if(c.fresh){ c.display = k; c.fresh = false; }
      else if(c.display.replace(/[-.]/g, '').length < 14){ c.display = c.display === '0' ? k : c.display + k; }
    } else if(k === '.'){
      if(c.fresh){ c.display = '0.'; c.fresh = false; }
      else if(!c.display.includes('.')){ c.display += '.'; }
    } else if(['+','-','*','/'].includes(k)){
      const cur = parseFloat(c.display);
      if(c.acc !== null && c.op && !c.fresh){
        const r = apply(c.acc, cur, c.op);
        c.display = fmt(r);
        if(!isFinite(r)){ c.acc = null; c.op = null; c.fresh = true; App.calcRender(); return; }
        c.acc = r;
      } else {
        c.acc = cur;
      }
      c.op = k; c.fresh = true;
    } else if(k === '='){
      if(c.op && c.acc !== null){
        const r = apply(c.acc, parseFloat(c.display), c.op);
        c.display = fmt(r); c.acc = null; c.op = null; c.fresh = true;
      }
    } else if(k === 'C'){
      c.display = '0'; c.acc = null; c.op = null; c.fresh = true;
    } else if(k === 'back'){
      if(!c.fresh){
        c.display = c.display.length > 1 ? c.display.slice(0, -1) : '0';
        if(c.display === '-') c.display = '0';
      }
    } else if(k === '%'){
      c.display = fmt(parseFloat(c.display) / 100); c.fresh = true;
    } else if(k === 'neg'){
      if(c.display !== '0') c.display = c.display.startsWith('-') ? c.display.slice(1) : '-' + c.display;
    }
    App.calcRender();
  },

  calcRender(){
    const c = state.calc;
    const sym = {'+':'+', '-':'\u2212', '*':'\u00d7', '/':'\u00f7'};
    const d = document.getElementById('calc-display');
    if(d) d.textContent = c.display;
    const e = document.getElementById('calc-expr');
    if(e) e.textContent = (c.acc !== null && c.op) ? (String(parseFloat(c.acc.toPrecision(12))) + ' ' + sym[c.op]) : '';
  },

  /* ---------- Test prices (admin) ---------- */
  savePrices(e){
    e.preventDefault();
    TEST_NAMES.forEach((t, i) => {
      const el = document.getElementById('price-' + i);
      if(el) state.prices[t] = round2(num(el.value));
    });
    const cur = document.getElementById('set-currency').value.trim();
    state.settings.currency = cur || 'Rs.';
    state.settings.defaultTax = num(document.getElementById('set-tax').value);
    DB.setPrices(state.prices);
    DB.setSettings(state.settings);
    state.flash = 'Prices and billing settings saved.';
    render();
  },

  resetPrices(){
    if(!confirm('Reset all test prices to the starter defaults?')) return;
    state.prices = Object.assign({}, DEFAULT_PRICES);
    DB.setPrices(state.prices);
    state.flash = 'Prices reset to starter defaults.';
    render();
  },

  /* ---------- Staff ---------- */
  goStaffAdmin(){ state.view = 'staffAdmin'; state.formError=''; render(); },

  addStaff(e){
    e.preventDefault();
    const username = document.getElementById('st-username').value.trim();
    const password = document.getElementById('st-password').value;
    const name = document.getElementById('st-name').value.trim();
    const role = document.getElementById('st-role').value;
    if(!username || !password || !name){
      state.formError = 'All fields are required to add a staff account.';
      render(); return;
    }
    if(state.staff.some(s => s.username.toLowerCase() === username.toLowerCase())){
      state.formError = 'That username is already in use.';
      render(); return;
    }
    state.staff.push({username, password, name, role});
    DB.setStaff(state.staff);
    state.formError = '';
    render();
  },

  removeStaff(username){
    if(username === state.user.username){ alert("You can't remove your own account while logged in."); return; }
    const admins = state.staff.filter(s => s.role === 'admin');
    const target = state.staff.find(s => s.username === username);
    if(target.role === 'admin' && admins.length <= 1){
      alert('At least one administrator account must remain.');
      return;
    }
    if(!confirm('Remove staff account "' + username + '"?')) return;
    state.staff = state.staff.filter(s => s.username !== username);
    DB.setStaff(state.staff);
    render();
  }
};
window.App = App;

/* ============================= Partial re-renders ============================= */
function renderBox(mode){
  const el = document.getElementById(mode + '-box');
  if(el) el.innerHTML = billingInner(mode);
}
function updateSummary(mode){
  const el = document.getElementById(mode + '-sum');
  if(el) el.innerHTML = summaryInner(mode);
}

/* ============================= Renderers ============================= */
function render(){
  const root = document.getElementById('root');
  if(!state.loaded){ root.innerHTML = '<div style="padding:40px;font-family:sans-serif;color:#5B6B67;">Loading\u2026</div>'; return; }
  if(!state.user){ root.innerHTML = viewLogin(); attachLoginEvents(); return; }

  if((state.view === 'prices' || state.view === 'staffAdmin') && state.user.role !== 'admin') state.view = 'dashboard';

  let inner = '';
  if(state.view === 'dashboard') inner = viewDashboard();
  else if(state.view === 'patientForm') inner = viewPatientForm();
  else if(state.view === 'resultsForm') inner = viewResultsForm();
  else if(state.view === 'calculator') inner = viewCalculator();
  else if(state.view === 'prices') inner = viewPrices();
  else if(state.view === 'staffAdmin') inner = viewStaffAdmin();
  else if(state.view === 'print'){ root.innerHTML = viewPrint(); return; }
  else if(state.view === 'invoice'){ root.innerHTML = viewInvoice(); return; }
  else inner = viewDashboard();

  root.innerHTML = viewShell(inner);
  attachShellEvents();
}

function renderListOnly(){
  const area = document.getElementById('list-area');
  if(area && state.view === 'dashboard'){ area.innerHTML = listInner(); }
}

function attachLoginEvents(){
  const f = document.getElementById('login-form');
  if(f) f.addEventListener('submit', App.login);
}

function attachShellEvents(){
  const pf = document.getElementById('patient-form');
  if(pf) pf.addEventListener('submit', App.savePatientForm);
  const rf = document.getElementById('results-form');
  if(rf) rf.addEventListener('submit', App.saveResults);
  const sf = document.getElementById('staff-form');
  if(sf) sf.addEventListener('submit', App.addStaff);
  const prf = document.getElementById('prices-form');
  if(prf) prf.addEventListener('submit', App.savePrices);
  const search = document.getElementById('dash-search');
  if(search) search.addEventListener('input', (e) => App.setSearch(e.target.value));
}

function viewLogin(){
  return `
  <div class="login-screen">
    <div class="login-card">
      <div class="brand">
        <div class="brand-mark">${ICON.drop}</div>
        <div class="brand-text">
          <h1>Life Care Medical Laboratory</h1>
          <p>Staff sign-in</p>
        </div>
      </div>
      ${state.loginError ? `<div class="error-msg">${escapeHtml(state.loginError)}</div>` : ''}
      <form id="login-form">
        <div class="field">
          <label for="login-username">Username</label>
          <input id="login-username" type="text" autocomplete="username" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Username (hint: muku)" value="${escapeHtml(state.loginUser)}" required>
          <div class="field-hint">Use the username given by your lab administrator.</div>
        </div>
        <div class="field">
          <label for="login-password">Password</label>
          <input id="login-password" type="password" autocomplete="current-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="Password (hint: 685374)" required>
          <label class="show-pass"><input type="checkbox" onchange="document.getElementById('login-password').type = this.checked ? 'text' : 'password'"> Show password</label>
          <div class="field-hint">Passwords are case-sensitive.</div>
        </div>
        <button type="submit" class="btn btn-primary btn-block">Sign in</button>
      </form>
      <div class="cred-hint">
        <div class="cred-title">Login hint</div>
        <div class="cred-row"><span>Username</span><code>muku</code></div>
        <div class="cred-row"><span>Password</span><code>685374</code></div>
        <div class="cred-note">This is the default account. After signing in, open Staff Management to change the password and add your team.</div>
      </div>
      <div class="hint">
        Records are stored in this browser's local storage, so each device/browser keeps its own
        patient list. This is a working prototype, not a HIPAA-grade system \u2014 for shared,
        multi-device patient data, pair this front end with a proper secured backend.
      </div>
    </div>
  </div>`;
}

function viewShell(inner){
  const isAdmin = state.user.role === 'admin';
  const nav = (view, click, icon, label) =>
    `<button class="nav-item ${state.view===view?'active':''}" onclick="${click}">${icon} ${label}</button>`;
  return `
  <div class="shell">
    <div class="sidebar">
      <div class="brand">
        <div class="brand-mark">${ICON.drop}</div>
        <div class="brand-text">
          <h1>Life Care</h1>
          <p>Medical Laboratory</p>
        </div>
      </div>
      ${nav('dashboard', "App.setView('dashboard')", ICON.dashboard, 'Dashboard')}
      ${nav('patientForm', "App.startNewPatient()", ICON.add, 'New Patient')}
      ${nav('calculator', "App.setView('calculator')", ICON.calc, 'Price Calculator')}
      ${isAdmin ? nav('prices', "App.setView('prices')", ICON.tag, 'Test Prices') : ''}
      ${isAdmin ? nav('staffAdmin', "App.goStaffAdmin()", ICON.staff, 'Staff Management') : ''}
      <div class="sidebar-footer">
        <div class="user-chip"><strong>${escapeHtml(state.user.name)}</strong>${state.user.role === 'admin' ? 'Administrator' : 'Lab Technician'}</div>
        <button class="nav-item" onclick="App.logout()">${ICON.logout} Log out</button>
      </div>
    </div>
    <div class="main">
      ${inner}
    </div>
  </div>`;
}

/* ---------- Dashboard ---------- */
function listInner(){
  const q = state.search.trim().toLowerCase();
  const list = state.patients.filter(p => {
    const testsStr = (p.tests || []).join(', ').toLowerCase();
    const matchesSearch = !q || p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q) ||
      (p.referredBy||'').toLowerCase().includes(q) || testsStr.includes(q);
    const matchesStatus = state.statusFilter === 'All' || p.status === state.statusFilter;
    return matchesSearch && matchesStatus;
  });

  if(list.length === 0){
    return `<div class="empty-state">No patient records match here yet.<br>Register a new patient to get started.</div>`;
  }

  const rows = list.map(p => {
    const b = p.bill;
    const due = round2(b.total - billPaid(b));
    const st = billStatus(b);
    return `
    <tr>
      <td><strong>${escapeHtml(p.name)}</strong><div class="cell-sub">${escapeHtml(p.id)}</div></td>
      <td>${escapeHtml(p.age)} / ${escapeHtml(p.gender)}</td>
      <td class="tests-cell">${escapeHtml((p.tests || []).join(', '))}</td>
      <td>${escapeHtml(p.referredBy)}</td>
      <td>${fmtDate(p.createdAt)}</td>
      <td class="bill-cell">
        <div class="money">${money(b.total)}</div>
        <span class="pay-pill ${payClass(st)}">${st}</span>
        ${due > 0.005 ? `<div class="cell-sub">Due ${money(due)}</div>` : ''}
      </td>
      <td><span class="status-pill ${p.status==='Completed'?'status-completed':'status-pending'}">${p.status}</span></td>
      <td>
        <div class="row-actions">
          ${p.status==='Pending'
            ? `<button class="btn btn-primary btn-sm" onclick="App.openResults('${p.id}')">Enter Results</button>`
            : `<button class="btn btn-ghost btn-sm" onclick="App.openResults('${p.id}')">Edit Results</button>
               <button class="btn btn-ghost btn-sm" onclick="App.openPrint('${p.id}')">Report</button>`
          }
          <button class="btn btn-ghost btn-sm" onclick="App.openInvoice('${p.id}')">Bill</button>
          <button class="btn btn-ghost btn-sm" onclick="App.startEditPatient('${p.id}')">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="App.deletePatient('${p.id}')">Delete</button>
        </div>
      </td>
    </tr>`;
  }).join('');

  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Patient</th><th>Age / Gender</th><th>Tests</th><th>Referred by</th><th>Registered</th><th>Bill</th><th>Report</th><th>Actions</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}

function dashboardInner(){
  const todayStr = new Date().toDateString();
  let revenueToday = 0, dues = 0;
  state.patients.forEach(p => {
    (p.bill.payments || []).forEach(pay => {
      if(new Date(pay.date).toDateString() === todayStr) revenueToday += num(pay.amount);
    });
    dues += Math.max(0, p.bill.total - billPaid(p.bill));
  });
  const pending = state.patients.filter(p => p.status === 'Pending').length;

  return `
    <div class="stats">
      <div class="stat"><div class="stat-label">Total patients</div><div class="stat-value">${state.patients.length}</div></div>
      <div class="stat"><div class="stat-label">Reports pending</div><div class="stat-value">${pending}</div></div>
      <div class="stat"><div class="stat-label">Collected today</div><div class="stat-value">${money(revenueToday)}</div></div>
      <div class="stat"><div class="stat-label">Outstanding dues</div><div class="stat-value">${money(dues)}</div></div>
    </div>
    <div class="toolbar">
      <input id="dash-search" class="search-input" type="text" placeholder="Search by name, ID, test, or doctor\u2026" value="${escapeHtml(state.search)}">
      <div class="tabs">
        ${['All','Pending','Completed'].map(s => `<button class="tab-btn ${state.statusFilter===s?'active':''}" onclick="App.setStatusFilter('${s}')">${s}</button>`).join('')}
      </div>
      <div class="spacer"></div>
      <button class="btn btn-primary" onclick="App.startNewPatient()">${ICON.add} New Patient</button>
    </div>
    <div id="list-area">${listInner()}</div>
  `;
}

function viewDashboard(){
  return `
    <div class="topbar">
      <div><h2>Patient Records</h2><div class="sub">${state.patients.length} total record${state.patients.length===1?'':'s'}</div></div>
    </div>
    <div class="content" id="content-area">${dashboardInner()}</div>
  `;
}

/* ---------- Billing widgets (shared by patient form and price calculator) ---------- */
function summaryInner(mode){
  const d = draftFor(mode);
  const c = computeBill(d.items, d.discountType, d.discountValue, d.taxPercent);
  const discLabel = 'Discount' + (d.discountType === 'percent' && num(d.discountValue) ? ' (' + num(d.discountValue) + '%)' : '');
  const taxLabel = 'Tax / VAT' + (num(d.taxPercent) ? ' (' + num(d.taxPercent) + '%)' : '');
  let html = `
    <div class="sum-row"><span>Subtotal</span><span>${money(c.subtotal)}</span></div>
    <div class="sum-row"><span>${discLabel}</span><span>\u2212 ${money(c.discountAmount)}</span></div>
    <div class="sum-row"><span>${taxLabel}</span><span>+ ${money(c.taxAmount)}</span></div>
    <div class="sum-row total"><span>Total</span><span>${money(c.total)}</span></div>`;

  if(mode === 'bill'){
    const prev = currentPrevPaid();
    const now = num(d.payNow);
    const paidTotal = round2(prev + now);
    const due = round2(c.total - paidTotal);
    const status = billStatus({total:c.total, payments:[{amount:paidTotal}]});
    if(prev > 0) html += `<div class="sum-row"><span>Already paid</span><span>${money(prev)}</span></div>`;
    html += `<div class="sum-row"><span>Received now</span><span>${money(now)}</span></div>`;
    if(due < -0.005){
      html += `<div class="sum-row due"><span>Over by</span><span>${money(-due)}</span></div>
               <div class="warn-line">Amount received is more than the total \u2014 please reduce it.</div>`;
    } else {
      html += `<div class="sum-row ${due > 0.005 ? 'due' : ''}"><span>Balance due</span><span>${money(Math.max(0,due))}</span></div>
               <div class="sum-status"><span class="pay-pill ${payClass(status)}">${status}</span></div>`;
    }
  }
  return html;
}

function billingInner(mode){
  const d = draftFor(mode);
  const H = mode === 'bill' ? 'Bill' : 'Est';
  const cur = escapeHtml(state.settings.currency);
  if(!d.items.length){
    return `<div class="bill-empty">Select one or more tests to see prices and the total.</div>`;
  }
  const rows = d.items.map((it, i) => `
    <tr>
      <td>${escapeHtml(it.testName)}</td>
      <td class="num"><input type="number" min="0" step="0.01" value="${it.price}" oninput="App.set${H}Price(${i}, this.value)" aria-label="Price for ${escapeHtml(it.testName)}"></td>
    </tr>`).join('');

  const payFields = mode === 'bill' ? `
    <div class="field">
      <label for="bill-method">Payment method</label>
      <select id="bill-method" onchange="App.setBillField('method', this.value)">
        ${PAY_METHODS.map(m => `<option ${d.method===m?'selected':''}>${m}</option>`).join('')}
      </select>
    </div>
    <div class="field">
      <label for="bill-paynow">Amount received now (${cur})</label>
      <div class="inline-pair">
        <input id="bill-paynow" type="number" min="0" step="0.01" value="${d.payNow ? d.payNow : ''}" placeholder="0.00" oninput="App.setBillField('payNow', this.value)">
        <button type="button" class="btn btn-ghost btn-sm" onclick="App.payFull()">Full</button>
      </div>
    </div>` : '';

  return `
    <table class="bill-table">
      <thead><tr><th>Test</th><th class="num">Price (${cur})</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="bill-fields">
      <div class="field">
        <label for="${mode}-disc">Discount</label>
        <div class="inline-pair">
          <select aria-label="Discount type" onchange="App.set${H}Field('discountType', this.value)">
            <option value="percent" ${d.discountType==='percent'?'selected':''}>%</option>
            <option value="amount" ${d.discountType==='amount'?'selected':''}>${cur}</option>
          </select>
          <input id="${mode}-disc" type="number" min="0" step="0.01" value="${d.discountValue ? d.discountValue : ''}" placeholder="0" oninput="App.set${H}Field('discountValue', this.value)">
        </div>
      </div>
      <div class="field">
        <label for="${mode}-tax">Tax / VAT (%)</label>
        <input id="${mode}-tax" type="number" min="0" step="0.01" value="${d.taxPercent ? d.taxPercent : ''}" placeholder="0" oninput="App.set${H}Field('taxPercent', this.value)">
      </div>
      ${payFields}
    </div>
    <div class="bill-summary" id="${mode}-sum">${summaryInner(mode)}</div>`;
}

/* ---------- New / edit patient ---------- */
function viewPatientForm(){
  const editing = state.editingId ? state.patients.find(p => p.id === state.editingId) : null;
  const fd = state.formDraft || {
    name: editing ? editing.name : '',
    age: editing ? editing.age : '',
    gender: editing ? editing.gender : 'Male',
    referredBy: editing ? editing.referredBy : ''
  };
  const selected = state.billDraft.items.map(i => i.testName);
  return `
    <div class="topbar"><div><h2>${editing ? 'Edit Patient' : 'New Patient'}</h2><div class="sub">${editing ? 'Update patient details, tests and billing' : 'Register a patient, choose the tests and take payment'}</div></div></div>
    <div class="content">
      <div class="form-card" style="max-width:780px;">
        ${state.formError ? `<div class="error-msg">${escapeHtml(state.formError)}</div>` : ''}
        ${editing && editing.status==='Completed' ? `<div class="card-note">Adding a new test here will reopen this record as Pending until results for the new test are entered. Results already entered for unchanged tests are kept.</div>` : ''}
        <form id="patient-form">
          <div class="form-grid">
            <div class="field full">
              <label for="pf-name">Patient full name</label>
              <input id="pf-name" type="text" value="${escapeHtml(fd.name)}" required>
            </div>
            <div class="field">
              <label for="pf-age">Age</label>
              <input id="pf-age" type="number" min="0" max="130" value="${escapeHtml(fd.age)}" required>
            </div>
            <div class="field">
              <label for="pf-gender">Gender</label>
              <select id="pf-gender">
                ${['Male','Female','Other'].map(g => `<option value="${g}" ${fd.gender===g ? 'selected':''}>${g}</option>`).join('')}
              </select>
            </div>
            <div class="field full">
              <label for="pf-referred">Referred by (doctor)</label>
              <input id="pf-referred" type="text" placeholder="e.g. Dr. Sharma \u2014 or leave blank for Self" value="${escapeHtml(fd.referredBy)}">
            </div>
            <div class="field full">
              <label>Tests to run <span style="font-weight:400; color:var(--ink-muted);">(select as many as needed)</span></label>
              <div class="test-checklist">
                ${TEST_NAMES.map(t => `
                  <label class="test-check-item">
                    <input type="checkbox" class="test-check" value="${escapeHtml(t)}" ${selected.includes(t) ? 'checked' : ''} onchange="App.toggleTest(this.value, this.checked)">
                    <span class="t-name">${escapeHtml(t)}</span>
                    <span class="test-price">${money(getPrice(t))}</span>
                  </label>`).join('')}
              </div>
            </div>
            <div class="field full">
              <label>Billing &amp; payment</label>
              <div class="bill-box" id="bill-box">${billingInner('bill')}</div>
            </div>
          </div>
          <div class="form-actions">
            <button type="submit" class="btn btn-primary">${editing ? 'Save changes' : 'Register patient'}</button>
            <button type="button" class="btn btn-ghost" onclick="App.setView('dashboard')">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

/* ---------- Results ---------- */
function viewResultsForm(){
  const p = state.patients.find(p => p.id === state.activePatientId);
  const groups = p.tests && p.tests.length ? p.tests : [...new Set(state.tempResults.map(r => r.testName))];

  const sections = groups.map(testName => {
    const isCustom = testName === 'Other / Custom';
    const rowsHtml = state.tempResults.map((r, idx) => ({r, idx}))
      .filter(x => x.r.testName === testName)
      .map(({r, idx}) => `
        <tr>
          ${isCustom ? `
            <td><input type="text" value="${escapeHtml(r.parameter)}" oninput="App.updateCustomField(${idx},'parameter',this.value)" placeholder="Parameter"></td>
            <td><input type="text" value="${escapeHtml(r.value)}" oninput="App.updateCustomField(${idx},'value',this.value); App.updateResultValue(${idx}, this.value)" placeholder="Result"></td>
            <td><input type="text" value="${escapeHtml(r.unit)}" oninput="App.updateCustomField(${idx},'unit',this.value)" placeholder="Unit" style="width:90px;"></td>
            <td><input type="text" value="${escapeHtml(r.range)}" oninput="App.updateCustomField(${idx},'range',this.value)" placeholder="e.g. 4-11 or <200" style="width:130px;"></td>
            <td id="flagcell-${idx}">${flagBadge(computeFlag(r.range, r.value))}</td>
            <td><button type="button" class="btn btn-ghost btn-sm" onclick="App.removeCustomRow(${idx})">Remove</button></td>
          ` : `
            <td>${escapeHtml(r.parameter)}</td>
            <td><input type="text" value="${escapeHtml(r.value)}" oninput="App.updateResultValue(${idx}, this.value)" placeholder="Enter result"></td>
            <td>${escapeHtml(r.unit)}</td>
            <td>${escapeHtml(r.range)}</td>
            <td id="flagcell-${idx}">${flagBadge(computeFlag(r.range, r.value))}</td>
          `}
        </tr>`).join('');

    return `
      <div class="results-group-title">${escapeHtml(testName)}</div>
      <table class="results-table">
        <thead>
          <tr>
            <th style="width:26%;">Parameter</th>
            <th style="width:20%;">Result</th>
            <th style="width:14%;">Unit</th>
            <th style="width:18%;">Normal range</th>
            <th style="width:12%;">Flag</th>
            ${isCustom ? '<th></th>' : ''}
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      ${isCustom ? `<div style="margin-top:10px;"><button type="button" class="btn btn-ghost btn-sm" onclick="App.addCustomRow('${escapeHtml(testName)}')">${ICON.add} Add parameter</button></div>` : ''}
    `;
  }).join('');

  return `
    <div class="topbar"><div><h2>Test Results</h2><div class="sub">${escapeHtml(p.name)} \u2014 ID ${escapeHtml(p.id)} \u2014 ${(p.tests||[]).length} test${(p.tests||[]).length===1?'':'s'} ordered</div></div></div>
    <div class="content">
      <div class="form-card" style="max-width:860px;">
        <form id="results-form">
          ${sections}
          <div class="form-actions" style="margin-top:22px;">
            <button type="submit" class="btn btn-primary">Save &amp; mark completed</button>
            <button type="button" class="btn btn-ghost" onclick="App.setView('dashboard')">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

/* ---------- Price calculator ---------- */
function viewCalculator(){
  const c = state.calc;
  const selected = state.est.items.map(i => i.testName);
  const keys = [
    ['C','C','fn'], ['back','\u232b','fn'], ['%','%','fn'], ['/','\u00f7','op'],
    ['7','7',''], ['8','8',''], ['9','9',''], ['*','\u00d7','op'],
    ['4','4',''], ['5','5',''], ['6','6',''], ['-','\u2212','op'],
    ['1','1',''], ['2','2',''], ['3','3',''], ['+','+','op'],
    ['neg','\u00b1','fn'], ['0','0',''], ['.','.',''], ['=','=','eq']
  ];
  return `
    <div class="topbar"><div><h2>Price Calculator</h2><div class="sub">Quote a walk-in patient, or do quick sums \u2014 nothing is saved until you register</div></div></div>
    <div class="content">
      <div class="calc-layout">
        <div class="form-card" style="max-width:none;">
          <div class="field">
            <label>Select tests for the quote</label>
            <div class="test-checklist">
              ${TEST_NAMES.filter(t => t !== 'Other / Custom').map(t => `
                <label class="test-check-item">
                  <input type="checkbox" value="${escapeHtml(t)}" ${selected.includes(t) ? 'checked' : ''} onchange="App.estToggle(this.value, this.checked)">
                  <span class="t-name">${escapeHtml(t)}</span>
                  <span class="test-price">${money(getPrice(t))}</span>
                </label>`).join('')}
            </div>
          </div>
          <div class="bill-box" id="est-box">${billingInner('est')}</div>
          <div class="form-actions" style="margin-top:16px;">
            <button type="button" class="btn btn-primary" onclick="App.registerFromEstimate()">Register patient with these tests</button>
            <button type="button" class="btn btn-ghost" onclick="App.clearEstimate()">Clear</button>
          </div>
        </div>
        <div class="keypad-card">
          <div class="keypad-title">Calculator</div>
          <div class="calc-screen">
            <div class="calc-expr" id="calc-expr">${(c.acc !== null && c.op) ? escapeHtml(String(parseFloat(c.acc.toPrecision(12)))) + ' ' + ({'+':'+','-':'\u2212','*':'\u00d7','/':'\u00f7'})[c.op] : ''}</div>
            <div class="calc-display" id="calc-display">${escapeHtml(c.display)}</div>
          </div>
          <div class="keypad">
            ${keys.map(k => `<button type="button" class="key ${k[2]}" onclick="App.calcPress('${k[0]}')" aria-label="${k[0]}">${k[1]}</button>`).join('')}
          </div>
        </div>
      </div>
    </div>
  `;
}

/* ---------- Test prices (admin) ---------- */
function viewPrices(){
  const flash = state.flash; state.flash = '';
  return `
    <div class="topbar"><div><h2>Test Prices</h2><div class="sub">Set the rate for each test and your billing defaults \u2014 existing bills keep the prices they were created with</div></div></div>
    <div class="content">
      <div class="form-card" style="max-width:640px;">
        ${flash ? `<div class="success-msg">${escapeHtml(flash)}</div>` : ''}
        <form id="prices-form">
          <div class="form-grid" style="margin-bottom:6px;">
            <div class="field">
              <label for="set-currency">Currency symbol</label>
              <input id="set-currency" type="text" maxlength="8" value="${escapeHtml(state.settings.currency)}">
            </div>
            <div class="field">
              <label for="set-tax">Default tax / VAT (%)</label>
              <input id="set-tax" type="number" min="0" step="0.01" value="${state.settings.defaultTax ? state.settings.defaultTax : ''}" placeholder="0">
            </div>
          </div>
          <table class="bill-table price-table">
            <thead><tr><th>Test</th><th class="num">Price (${escapeHtml(state.settings.currency)})</th></tr></thead>
            <tbody>
              ${TEST_NAMES.map((t, i) => `
                <tr>
                  <td>${escapeHtml(t)}${t === 'Other / Custom' ? '<div class="cell-sub">Usually priced per patient on the bill</div>' : ''}</td>
                  <td class="num"><input id="price-${i}" type="number" min="0" step="0.01" value="${getPrice(t)}"></td>
                </tr>`).join('')}
            </tbody>
          </table>
          <div class="form-actions" style="margin-top:16px;">
            <button type="submit" class="btn btn-primary">Save prices</button>
            <button type="button" class="btn btn-ghost" onclick="App.resetPrices()">Reset to defaults</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

/* ---------- Staff ---------- */
function viewStaffAdmin(){
  const rows = state.staff.map(s => `
    <tr>
      <td>${escapeHtml(s.username)}</td>
      <td>${escapeHtml(s.name)}</td>
      <td>${s.role === 'admin' ? 'Administrator' : 'Lab Technician'}</td>
      <td><button class="btn btn-danger btn-sm" onclick="App.removeStaff('${s.username}')">Remove</button></td>
    </tr>`).join('');

  return `
    <div class="topbar"><div><h2>Staff Management</h2><div class="sub">Only administrators can add or remove staff accounts</div></div></div>
    <div class="content">
      <div class="form-card" style="max-width:520px; margin-bottom:24px;">
        ${state.formError ? `<div class="error-msg">${escapeHtml(state.formError)}</div>` : ''}
        <form id="staff-form">
          <div class="form-grid">
            <div class="field"><label for="st-username">Username</label><input id="st-username" type="text" required></div>
            <div class="field"><label for="st-password">Password</label><input id="st-password" type="text" required></div>
            <div class="field"><label for="st-name">Full name</label><input id="st-name" type="text" required></div>
            <div class="field">
              <label for="st-role">Role</label>
              <select id="st-role"><option value="staff">Lab Technician</option><option value="admin">Administrator</option></select>
            </div>
          </div>
          <div class="form-actions"><button type="submit" class="btn btn-primary">Add staff account</button></div>
        </form>
      </div>
      <table class="data-table" style="max-width:640px;">
        <thead><tr><th>Username</th><th>Name</th><th>Role</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  `;
}

/* ---------- Printable lab report ---------- */
function viewPrint(){
  const p = state.patients.find(p => p.id === state.activePatientId);
  const groups = p.tests && p.tests.length ? p.tests : [...new Set((p.results||[]).map(r => r.testName))];

  const sections = groups.map(testName => {
    const rows = (p.results || []).filter(r => r.testName === testName).map(r => {
      const flag = computeFlag(r.range, r.value);
      return `
        <tr>
          <td>${escapeHtml(r.parameter)}</td>
          <td><strong>${escapeHtml(r.value) || '\u2014'}</strong></td>
          <td>${escapeHtml(r.unit)}</td>
          <td>${escapeHtml(r.range)}</td>
          <td class="flag-cell">${flag && flag !== 'Normal' ? escapeHtml(flag) : (flag ? 'Normal' : '')}</td>
        </tr>`;
    }).join('');
    return `
      <div class="rep-section-title">${escapeHtml(testName)}</div>
      <table class="rep-table">
        <thead><tr><th>Parameter</th><th>Result</th><th>Unit</th><th>Normal range</th><th>Flag</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  }).join('');

  return `
    <div class="print-page-wrap">
      <div class="print-toolbar no-print">
        <button class="btn btn-ghost" onclick="App.setView('dashboard')">Back to dashboard</button>
        <button class="btn btn-primary" onclick="App.doPrint()">Print report</button>
      </div>
      <div class="print-sheet">
        <div class="rep-header">
          <div class="brand-mark" style="color:#0E4D45;">${ICON.drop}</div>
          <div>
            <h1>Life Care Medical Laboratory</h1>
            <p>Diagnostic &amp; Pathology Services &nbsp;|&nbsp; Report generated ${fmtDate(new Date().toISOString())}</p>
          </div>
        </div>
        <div class="rep-meta">
          <div><span class="k">Patient name</span><strong>${escapeHtml(p.name)}</strong></div>
          <div><span class="k">Patient ID</span>${escapeHtml(p.id)}</div>
          <div><span class="k">Age / Gender</span>${escapeHtml(p.age)} yrs / ${escapeHtml(p.gender)}</div>
          <div><span class="k">Referred by</span>${escapeHtml(p.referredBy)}</div>
          <div><span class="k">Sample registered</span>${fmtDate(p.createdAt)}</div>
          <div><span class="k">Report date</span>${fmtDate(p.reportDate)}</div>
          <div><span class="k">Reported by</span>${escapeHtml(p.reportedBy || '\u2014')}</div>
        </div>
        ${sections}
        <div class="rep-footer">
          <div>Generated via Life Care Laboratory Information System</div>
          <div class="sign-line">Authorized Signatory</div>
        </div>
        <div class="rep-disclaimer">
          Reference ranges shown are general adult ranges and may vary by analyzer, method, or population;
          verify against your laboratory's validated ranges before clinical use. This report is not valid
          without the authorized signatory's signature and laboratory stamp. Results should be interpreted
          by a qualified physician in the context of the patient's clinical presentation.
        </div>
      </div>
    </div>
  `;
}

/* ---------- Printable invoice ---------- */
function viewInvoice(){
  const p = state.patients.find(p => p.id === state.activePatientId);
  const b = p.bill;
  const paid = billPaid(b);
  const due = round2(b.total - paid);
  const status = billStatus(b);
  const invNo = 'INV-' + p.id.replace(/^LC/, '');

  const itemRows = b.items.map((it, i) => `
    <tr><td>${i + 1}</td><td>${escapeHtml(it.testName)}</td><td class="num">${money(it.price)}</td></tr>`).join('');
  const payRows = (b.payments || []).map(pay => `
    <tr><td>${fmtDate(pay.date)}</td><td>${escapeHtml(pay.method)}</td><td>${escapeHtml(pay.receivedBy || '\u2014')}</td><td class="num">${money(pay.amount)}</td></tr>`).join('');
  const discLabel = 'Discount' + (b.discountType === 'percent' && b.discountValue ? ' (' + b.discountValue + '%)' : '');
  const taxLabel = 'Tax / VAT' + (b.taxPercent ? ' (' + b.taxPercent + '%)' : '');

  return `
    <div class="print-page-wrap">
      <div class="print-toolbar no-print">
        <button class="btn btn-ghost" onclick="App.setView('dashboard')">Back to dashboard</button>
        <button class="btn btn-primary" onclick="App.doPrint()">Print invoice</button>
      </div>
      ${due > 0.005 ? `
      <div class="pay-panel no-print">
        <div class="pay-panel-title">Record a payment <span class="cell-sub" style="display:inline;">Balance due ${money(due)}</span></div>
        ${state.formError ? `<div class="error-msg">${escapeHtml(state.formError)}</div>` : ''}
        <div class="pay-panel-row">
          <input id="pay-amount" type="number" min="0" step="0.01" value="${due}" aria-label="Payment amount">
          <select id="pay-method" aria-label="Payment method">${PAY_METHODS.map(m => `<option>${m}</option>`).join('')}</select>
          <button class="btn btn-primary" onclick="App.addPayment()">Add payment</button>
        </div>
      </div>` : ''}
      <div class="print-sheet">
        <div class="rep-header">
          <div class="brand-mark" style="color:#0E4D45;">${ICON.drop}</div>
          <div style="flex:1;">
            <h1>Life Care Medical Laboratory</h1>
            <p>Diagnostic &amp; Pathology Services</p>
          </div>
          <div class="inv-title">INVOICE</div>
        </div>
        <div class="rep-meta">
          <div><span class="k">Invoice no.</span><strong>${escapeHtml(invNo)}</strong></div>
          <div><span class="k">Date</span>${fmtDate(p.createdAt)}</div>
          <div><span class="k">Patient</span><strong>${escapeHtml(p.name)}</strong></div>
          <div><span class="k">Patient ID</span>${escapeHtml(p.id)}</div>
          <div><span class="k">Age / Gender</span>${escapeHtml(p.age)} yrs / ${escapeHtml(p.gender)}</div>
          <div><span class="k">Referred by</span>${escapeHtml(p.referredBy)}</div>
        </div>
        <table class="rep-table">
          <thead><tr><th style="width:48px;">#</th><th>Test / Service</th><th class="num" style="width:150px;">Amount</th></tr></thead>
          <tbody>${itemRows}</tbody>
        </table>
        <div class="inv-totals">
          <div class="sum-row"><span>Subtotal</span><span>${money(b.subtotal)}</span></div>
          <div class="sum-row"><span>${discLabel}</span><span>\u2212 ${money(b.discountAmount)}</span></div>
          <div class="sum-row"><span>${taxLabel}</span><span>+ ${money(b.taxAmount)}</span></div>
          <div class="sum-row total"><span>Total</span><span>${money(b.total)}</span></div>
          <div class="sum-row"><span>Amount paid</span><span>${money(paid)}</span></div>
          <div class="sum-row ${due > 0.005 ? 'due' : ''}"><span>Balance due</span><span>${money(Math.max(0, due))}</span></div>
          <div class="sum-status"><span class="pay-pill ${payClass(status)}">${status}</span></div>
        </div>
        ${payRows ? `
        <div class="rep-section-title" style="margin-top:26px;">Payments received</div>
        <table class="rep-table">
          <thead><tr><th>Date</th><th>Method</th><th>Received by</th><th class="num">Amount</th></tr></thead>
          <tbody>${payRows}</tbody>
        </table>` : ''}
        <div class="rep-footer">
          <div>Thank you for choosing Life Care Medical Laboratory.</div>
          <div class="sign-line">Authorized Signatory</div>
        </div>
        <div class="rep-disclaimer">
          This is a computer-generated invoice. Charges are for the tests listed above. Please retain this invoice
          for your records and bring it when collecting your reports.
        </div>
      </div>
    </div>
  `;
}

/* ============================= Keyboard for calculator ============================= */
document.addEventListener('keydown', (e) => {
  if(!state.user || state.view !== 'calculator') return;
  const t = e.target;
  if(t && (t.tagName === 'INPUT' || t.tagName === 'SELECT' || t.tagName === 'TEXTAREA')) return;
  const k = e.key;
  if(/^[0-9.]$/.test(k) || ['+','-','*','/'].includes(k)){ App.calcPress(k); e.preventDefault(); }
  else if((k === 'Enter' || k === '=') && !(t && t.tagName === 'BUTTON')){ App.calcPress('='); e.preventDefault(); }
  else if(k === 'Backspace'){ App.calcPress('back'); }
  else if(k === 'Escape' || k === 'c' || k === 'C'){ App.calcPress('C'); }
  else if(k === '%'){ App.calcPress('%'); }
});

boot();