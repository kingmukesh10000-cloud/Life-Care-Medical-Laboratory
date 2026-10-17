# Life Care Medical Laboratory — Patient Management System

A static, client-side Patient Management System: staff login, dashboard, patient
registration, patient records with search/filter, test result entry, and a
printable A4 laboratory report. Built with plain HTML, CSS, and JavaScript —
no build step, no server required.

## Why static instead of PHP/MySQL

Vercel serves static sites and serverless functions; it does not run PHP or
host a MySQL database. So this version stores data in the browser's
`localStorage` instead of a real database, and "login" is checked entirely
in `script.js`. That's enough for a demo, an internal prototype, or a
single-computer front desk — **but it is not real security**: anyone who
opens browser dev tools can read the staff list in `script.js`, and data
saved in one browser/device won't appear on another.

If you need multi-user access, real password hashing, and one shared
database (which the original PHP/MySQL spec calls for), you'll want a real
backend — see **"Upgrading to a real backend"** below.

## Files

```
index.html   — all pages/views (login, dashboard, forms, tables, report)
style.css    — full visual design
script.js    — auth, CRUD, search/filter, test results, print report
README.md    — this file
```

## Run locally

No build tools needed. Either:
- Open `index.html` directly in a browser, or
- Serve it locally, e.g. `npx serve .` or `python3 -m http.server`, then visit the printed URL.

**Login:** username `muku`, password `685374`. Change or add accounts in the
`STAFF_ACCOUNTS` array near the top of `script.js`.

## Push to GitHub

```bash
cd life-care-lab
git init
git add .
git commit -m "Initial commit: Life Care patient management system"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

## Deploy on Vercel

**Option A — Vercel dashboard**
1. Go to https://vercel.com/new and import the GitHub repo you just pushed.
2. Framework preset: choose **Other** (it's a static site — no build command needed).
3. Leave the build command empty and the output directory as `./`.
4. Click **Deploy**. Vercel will give you a live URL in under a minute.

**Option B — Vercel CLI**
```bash
npm i -g vercel
cd life-care-lab
vercel        # follow prompts, choose "no framework" / static
vercel --prod
```

Every future `git push` to `main` will auto-redeploy if you connected the
GitHub repo in the dashboard.

## Price list and billing

- **Price List page** (sidebar): about 50 common tests with prices in NPR, grouped by category
  (Hematology, Biochemistry, Thyroid, Serology, Urine & Stool, and more). Add, edit or delete
  tests and prices there.
- **Default prices are approximate** typical private-lab rates in Nepal, used as a starting
  point, not an official rate card. Adjust them to match your own lab. The preset reference
  ranges should also be checked against your own analyzers and kits.
- **Add Patient** now has a searchable test picker. Tick the tests and the bill updates
  live: subtotal, discount (Rs. or %), net total, amount paid, balance due and payment status
  (Paid / Partial / Unpaid).
- **Bill button** in Patient Records opens a printable invoice (A4, same print rules as the report).
- **Test Results** auto-fills the parameter rows (name, unit, reference range) for the tests
  the patient was billed for, so staff only type the result values.
- A bill keeps the price it was created with. Changing the Price List later does not alter
  existing bills.
- Dashboard shows total billed, amount collected and outstanding due.
- Lab name, address, phone and email printed on reports and bills are set in the `LAB`
  constant at the top of `script.js`.

## Data reset

All patient data lives in the browser's `localStorage` under the keys
`lifecare_patients` and `lifecare_seq`. To wipe all data, open the browser
console on the deployed site and run:
```js
localStorage.clear();
```

## Upgrading to a real backend

To match the original spec exactly (PHP + MySQL, real authentication,
shared multi-user data), you'd deploy a backend separately (e.g. on a host
that runs PHP, or rewrite the API in Node/Python as Vercel Serverless
Functions) and point `script.js`'s save/load functions at that API instead
of `localStorage`. Vercel does support Node.js serverless functions and a
Postgres-compatible database (Vercel Postgres / Neon) if you want to stay
within Vercel — that's a good next step if this needs to become a real,
multi-user production system.
