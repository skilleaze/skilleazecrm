# CLAUDE.md · Skilleaze HQ CRM — handoff and standing rules

Read this whole file before any work. It replaces the old Claude Design project.

## 1. What this is
Skilleaze HQ is the internal CRM at **https://admin.skilleaze.com**. It handles orders, CV/LinkedIn/portfolio experts, Puttur office enquiries, cash flow, transfers, payroll, HR and attendance.

- **Front end:** one web page. `crm-source.dc.html` is the **source**. `index.html` is the **compiled copy** that goes live, with every script inlined.
- **Back end:** Supabase project `rmtljlzvmdnfdazytyoj`, region Mumbai.
  - Postgres with row-level security (RLS), Auth (username@skilleaze.com), Storage, Realtime and Edge Functions.
- **Hosting:** GitHub repo, then Vercel deploys automatically on push.
- **CV portal:** separate site `cvportal.skilleaze.com` in repo `skilleaze/cvportal.skilleaze.com`. Its source copy is in `cvportal-source/`.

## 2. Repo layout
| Path | What it is |
|---|---|
| `index.html` | LIVE app (compiled, about 1.7 MB). Do not hand-edit it unless you are replacing it with a full new build |
| `crm-source.dc.html` | Editable source of the app (about 1.3 MB): template markup plus one `class Component` logic block |
| `support.js` | Runtime that renders `.dc.html` files (`<x-dc>`, `{{ }}` holes, `<sc-if>`, `<sc-for>`). Do not modify |
| `supabase/config.js` | Public Supabase URL, publishable key and VAPID public key (safe to ship) |
| `supabase/live.js` | All server I/O: sign-in, load and delta sync, saves, storage (`docUpload`/`docUrl`/`docOpen`), push, realtime |
| `supabase/schema.sql` + `NN_*.sql` | Database setup and every migration so far, in order. All have already been run on production |
| `supabase/functions/push-send`, `admin-users` | Edge functions: web push, and creating/resetting logins with the service role |
| `version.txt` | Build id. Must equal `const BUILD = 'b…'` inside the app. Open apps compare it and prompt users to reload |
| `sw.js`, `site.webmanifest`, icons, `vercel.json` | PWA and hosting files |

Private keys (VAPID private key, service role key, DB password) are **not** in the repo. Keep them in Supabase secrets and your password manager.

## 3. How to make a change (workflow)
1. Edit **`crm-source.dc.html`**. Use small, exact find-and-replace edits; never rewrite the file.
2. Bump the build id in both places:
   - In the source: `const BUILD = 'b<Date.now()>'`
   - In `version.txt`: the same value
3. Produce the live file, using one of these:
   - **Simplest (no build tool):** copy `crm-source.dc.html` over `index.html`. It loads `support.js` and `supabase/*.js` from the repo, so all three must stay deployed.
   - **Single-file (old way):** inline the scripts into one HTML file. This step was done by Claude Design, so it is optional now.
4. **Test before you deploy.** Open the Vercel *preview* URL of the branch, or `https://admin.skilleaze.com/crm-source.dc.html`. Then:
   - Sign in as each role you touched.
   - Check the browser console for errors.
5. Commit and push to `main`. Vercel deploys in about 1 minute.
6. Tell staff to reload, or wait for the update prompt.

> **Use Claude Code (or another agent that can open the repo), not plain chat.** The source file is too big to paste into a normal chat. Claude Code can search it (`grep`) and edit exact lines.
>
> In plain claude.ai chat, paste only the function you need. Find it by searching the file for its name first (for example `putMonth(`, `trRowsX(`, `updOrder(`). Then ask for a find → replace pair.

## 4. Database changes (SQL)
- **File naming:** put each change in the next numbered file in `supabase/`. **49 is used; next is `50_…sql`.** Write the SQL so it is safe to run twice: `create or replace`, `drop … if exists`, `on conflict do nothing`.
- **Running it:** paste it into Supabase → SQL Editor and run it.
  - Give the SQL inline in chat as well as in the file.
  - Avoid the `?` jsonb operator and `$$` quoting, because the editor can break them. Use `$fn$` and `(x->>'k') is not null`.
- **Triggers that block editor fixes:** when SQL run from the editor inserts or updates rows, disable the guard around it, then turn it back on:
  - `alter table orders disable trigger trg_guard_orders;` … `enable trigger …`
  - Same for `transfers` / `trg_guard_transfers`.
  - Same for `app_kv` / `trg_kv_guard`.
  - Otherwise rows are re-dated to today, set to pending, or silently ignored.
- **Other important triggers on `orders`:**
  - `trg_keep_status_forward`: closed work stays closed. Only management, operations or the Puttur manager can move status backwards.
  - `trg_a_sync_tst`: the task-status map follows the status on single-service orders.
- **Puttur ads:** `trg_puttur_ads_keep` on `app_kv` merges `puttur.ads` by id, so a save never deletes other days.
- **Audit:** every change is written to `activity_log`. Use it to recover lost data.
- **Expert work status (47):** experts change status only through the `set_task_status(p_id, p_status, p_task, p_types)` function (app: `setSt(`, live.js: `setTaskStatus`). It checks assignment, locks the row, merges per-service status on combined orders and returns the saved row; the app shows success only after it returns. Experts can never move work back to Not started. `patch_extra` raises an error when an order update hits 0 rows (no more silent "saved").
- **Combined orders (CV + LinkedIn etc.):** overall `status` = least advanced service, so it stays PENDING until every service moves. Experts see their own task status (`_wsData` projection in `renderVals`); management/ops see "In progress · n/N closed".
- **Take new work (48):** the pool is per service (`poolT(` in the app). Experts can read their agents' open orders that still have an unassigned, not-started service (`order_open_task()` in the `o_read` policy). Picking up a non-CV service never changes `expert` (= CV expert). Policies use `((select my_assigned_orders()))::text[]` so the lists are computed once per request, not per row.
- **Refused saves self-heal (49):** `live.js` push marks records the database refuses for good (RLS / rule errors) in `errs.denied`; the app (`livePush`) puts back the saved version of just those records and tells the person once, instead of retrying forever. HR own records (punch/leave/fix/profile/seen) are always filed under the login's own `profiles.person_key` (`trg_hr_own_key`). `claim_order` ignores an `expert` value that is only a copy of another service's expert.
- **HR key from the login (51):** a person's own HR records (punch/leave/fix/profile/seen) are filed under `login_hr_key()` = `expert:<expert_code>` / `sales:<agent_code>` / `cse:<staff_id>` — the same key the app builds — and `profiles.person_key` is kept in step. (49 trusted a stale `person_key`; Haseena's punches were saved but invisible to her app.) **50** = `supabase/50_expert_keep_assignments.sql` (APPLIED 12 Dec, see below). **52 is reserved** for `docs/pending-sql/52_kv_skip_same.sql` (skip no-op `app_kv` saves; not applied yet — needs the owner to run it). **53 is reserved** for `docs/pending-sql/53_prune_removed_service_status.sql` (drops a removed service's entry from `extra.tst` so the order and the expert's status save stop sticking; tests not run yet); next new file is 54.
- **Several payment screenshots (28 Nov):** an order keeps `proof` = first screenshot (all old code) plus `proofs` = every screenshot (up to `PROOF_MAX` = 3) when there is more than one. Read them only with `proofsOf(o, part)` / `proofItems(…)` / `proofThumb(…)`; the form field is `proofFields(f, need)` (Puttur order form `pOrder` and the Needs-changes update `proofUpd`). **54** (`supabase/54_lookup_hide_proofs.sql`) hides `proofs` and `balanceProof` from Customer lookup — written, **not applied yet** (needs the owner to run it). Next new file is 56.
- **Puttur consultant figures — one calculation (29 Nov):** every Puttur screen gets a consultant's results from `putStaff(id, from, to, d)` (consultant My dashboard, Business analysis cards + office Conversion, consultant detail, payroll via `putMonth`). Rules: IST order date; refunds count 0; **collected** = money received (target + bonus basis), **revenue/billed** = order value; **converted** = different enquiries behind her non-refunded orders in the dates; **enquiries** = enquiries she added in the dates (owner = `bde || cse || by`). Target = `puttur.staff[].target` (one value per consultant, edited in Team). Don't add a second formula. Manager cards (Business analysis → Career Consultants · results, 30 Nov) show Revenue / order value, Collected, Pending balance (PARTIAL orders), Monthly target and Target achievement (collected ÷ target) separately.
- **Enquiry owner kept (55, applied 29 Nov):** `trg_stamp_enquiry_owner` keeps `cse_id` when a manager/management save sends none and fills it from `extra.by` on insert; live.js sends `cse_id` from `by`. Before this, manager saves blanked `cse_id`, hiding 615 enquiries from their consultant (repaired). Next new SQL file is 57.
- **Complete report PDF (29 Nov):** Business analysis (Puttur `p_analysis` and Management Cloud `analysis`) has *Download complete report (PDF)* → dialog `bizReport` (From/To). `bizReportRun` forces a sync, compares the server's order count for the dates with this device (refuses if records are missing), builds the model with `bizReportModel` — which runs **`anaVals` itself** for the chosen dates (plus `putStaff` for consultants) so the PDF always equals the dashboard — runs cross-checks (refuses on any failure), then lazy-loads `assets/report/bizreport.js` + `assets/report/pdf-lib.min.js` (MIT, v1.17.1) and downloads one A4 PDF. Add new analysis figures to `anaVals` and the report picks them up; don't compute dashboard figures a second way in the report.
- **Enquiries reach the table from consultants (56, 30 Nov):** live.js saves a consultant's own enquiries (`own` = `bde || cse || by` = her staff id) to the `enquiries` table. Before, `own` ignored `by`, so consultants' enquiries only reached the table when a management login re-saved the list (79 were missing on 30 Nov morning; SQL 56 copied them). Screens read table + `app_kv.puttur.enquiries` merged (`foldEnq`); RLS, reports and SQL checks read the table. Next new SQL file is 57.
- **Ad spend reconciliation (57, 30 Nov):** Head of Operations (and management) screen `adrecon` (*Ad spend reconciliation*, search `isAdRec`, `arParseMeta`). Compares Cloud agents' Daily ads (`d.ads`: India ₹ before GST `inInr`, UAE `uaeAed`) with Meta Ads Manager figures saved in `app_kv.adRecon` = `{ meta: [{ id, agent, from, to, inr, aed, src: 'csv'|'manual', file, note, by, at }], map: { NAME: agentCode }, tol }`. Same currency on both sides; ₹ totals = ₹ × 1.18 + AED × 29.40 as the CRM counts ad spend. Meta CSV upload (Amount spent + Account/Campaign name + Day or Reporting dates) or typed per agent; a saved figure only counts when its dates sit inside the chosen dates. Deals = customer orders; each agent-day's spend is split across that day's orders by value. Exports CSV + PDF (`bizreport.js`). **`supabase/57_ad_recon_private.sql` makes `adRecon` readable/writable by management and Head of Operations only — written, NOT applied yet (owner must run it before real figures are entered).** Next new SQL file is 58.
- **Full agent statement (7 Dec, Cloud · DIGAMMA only):** My statement / Agent statements for agents in `FS_AGENTS` (now `['DIGAMMA']`) show the full statement (class `V3J`: `fsModel` builds every figure and table once; `fsVals` = screen, `fsSheets`/`fsExport` = Excel via the built-in `fsXlsx` writer, `fsPdf` = PDF via `bizreport.js`). Date filter `fsR` (today…all time, custom). 10 cards each open their transactions; 7 reconciliation checks shown on screen and in the exports. Uses the existing rules only: revenue/commission = `agg(PR(...))`, collected = `payEvents` (not rejected), remittance = sheet balance on 1 Nov + own-account payments − commission − **verified** payments (awaiting ones listed separately; Cash flow page still counts them). No commission payout or campaign records exist, so those show "Not recorded". Other agents keep the old statement; add a code to `FS_AGENTS` to switch them. Tables with `data-nostack` stay tables above 700 px.
- **Puttur payroll (7 Dec, People & payroll `p_staff`, class `V3K`):** data in `app_kv.payroll.putturPay = { struct, months, pays }` (payroll key: readable/writable by management, Head of Ops, Puttur manager only; consultants can't read it). `ppStruct` = salary setting in force for a month (revisions by `from` month, never overwritten; none saved = the existing rule: ₹10,000 + 10% of **collected** above target / manager ₹10,000 + 10% of office net profit, no attendance deduction, no pro-rata). `ppCalc(e, ym)` = whole payslip (fixed, pro-rata, bonus via `putStaff`/`putMonth`, approved attendance via `hrMonth` → loss of pay only if the setting says so and the person has punches, HR advance recoveries from `payroll[ym][pk].extras`, incentives/arrears/deductions, PF/ESI/PT/TDS amounts typed by the manager). Workflow Draft → Calculated (figures frozen in `snap`) → Pending approval → Approved (manager approves consultants, management approves the manager) → payments (`pays`, one record each, partial allowed, cancel = `void`, never deleted) → Partially/Fully paid. `putMonth` reads salary inputs from `ppStruct` (identical to before until a setting is saved). Cash flow (`p_cash`) and Accounts → Cash flow count salaries from payment records by payment date; Accounts has a Salary payments tab; P&L unchanged. Payslip PDF = `SKZBizReport.payslip` in `assets/report/bizreport.js`. **`supabase/58_payroll_keep_payments.sql` (merge payments/revisions by id so a stale save can't drop them) — written, NOT applied yet.** Next new SQL file is 59.
- **Salary payments ↔ company accounts (7 Dec, part 2):** `putturPay.accts` (company accounts: name, type bank/UPI/cash/other, bank, last-4 / masked UPI only, optional link to a `VIA_L` order channel; built-in `ACC-CASH` Puttur office cash) — only management / Head of Ops add or edit (`ppCanAcct`); `putturPay.moves` (opening balance / money in / out, reversible). Every salary payment needs a source account (`acct`); **Pay salary** refuses duplicates (same employee/month/amount/date/account, or a reference already used on that account) and double clicks. The ledger is derived, never stored twice (`ppLedger`): payment = `TX-<id>` Salary expense; a cancelled / failed / wrong-account payment keeps its TX and gets `RV-<id>` (wrong account also creates a new TX from the right account, `moveFrom`/`moveTo`). Balances `ppAcctBal`; checks `ppChecks` (payroll paid = expense TX = account reductions = cash-flow salaries). Status adds **On hold** (`rec.hold`, blocks payment). Screens: Accounts → Company accounts tab (`isPPAcc`), Cash flow → Salary expense transactions (`ppCash`), transaction dialog `ppTx` links back to the payroll record. Approving never moves money. SQL 58 (unapplied) also merges `accts` and `moves`.
- **Manual attendance correction (7 Dec, part 3):** `months[ym][emp].attOv = { status: 'proposed'|'approved', unpaid, lopDays, lopAmt ('' = days × one day's pay), payDays ('' = employed − LOP days), date, reason, by, at, approvedBy, approvedAt }`; replaced/withdrawn/rejected ones go to `attOvHist`. Entered with **Correct attendance** (`ppOpenAtt`, dialog `ppAtt`, reason + adjustment date required), approved/rejected with `ppAttDecide` (manager approves consultants, management approves the manager). Only an approved correction counts in `ppCalc`, and it **replaces** the attendance-based loss of pay (never added to it). HR punches/leave are never changed. A waiting correction blocks Send for approval / Approve; once approved the frozen figures show as changed → Recalculate. Approved salaries need Reopen first. Shown in card details (recorded vs corrected), history table, payslip note and the monthly report column.
- **Salary payment advice PDF (7 Dec, part 4):** card button **Salary payment PDF** (`ppOpenAdvice` → dialog `ppAdvice` → `ppAdvicePdf` → `SKZBizReport.advice` in `bizreport.js`). Final only when `ppAdviceState` allows it (status Approved / Partially paid / Paid, no hold, no waiting attendance correction, figures not changed since approval); otherwise a DRAFT "not for payment" with no amount to transfer. Amount to transfer = remaining approved balance (`c.bal`). Bank details come only from the HR profile (`bankHolder`, `bankName`, `bankAcc`, `ifsc`, `bankBranch`, `upi`; holder and branch fields added to the employee details form), missing = "Not provided". Each download is logged in `months[ym][emp].advice` (id `PA-<yyyymm>-<emp>-<n>`); an older final advice shows as SUPERSEDED once the approval or payments change. Only the Puttur manager and management can open People & payroll.
- **Salary paid from the real company accounts (7 Dec, part 5):** `ppAccts` always lists the CRM's existing company accounts first — `via:inco` Indian company account, `via:uae` UAE bank account, `via:haseeb` Skilleaze account - 1 (the order payment channels in `VIA_L`) — then Puttur office cash and any other registered account. A registration with `link` = one of those keys only adds bank details to that same account (never a second account). Balance (`ppAcctBal`) of a `via:` account = confirmed customer payments into it, both branches (same rule as Management → Cash flow cards) + entries − salary payments + reversals; nothing is stored, so a refresh can't deduct twice. Management → Cash flow company-account cards show "Employee salaries paid from it" and "Balance · both branches, after salaries" (uses `this._ppAllData`, because Cloud screens render without Puttur orders). Payment details (date, method, reference, note) can be edited in place with history (`ppPayEdit`); amount/account changes go through Correct (reversal + new transaction). Expense category label: Employee Salary.
- **Job portal points per portal (59, 8 Dec, owner):** each portal on a JOB PORTAL OPTIMISATION order (`o.portals`, names parsed from `o.portal` when the count matches, else "Portal n") — plus each old NAUKRI/INDEED OPTIMISATION service — is its own task worth **50 points** to the expert of that portal. `jpItems(o)` lists them; done = `o.jpd[key].done` (set by `set_portal_done(p_id, p_key, p_done)`, app `setPortal`, live.js `setPortalDone`) or, with no record, the job portal task Closed (older orders). Per-portal expert `o.jpx[key]` (edit-order dialog) else the job portal expert; SQL 59 lists them in `order_experts` as `jp:<key>` so they can open the order. All point screens use `ptsOfT(o, T, e, keep)` / `ptsAny(o, T)` / `payBreak` (has `jp`): My points, leaderboard, Experts & payroll (now counts each expert's closed parts like the payslip), payslip, workload table, Puttur/Cloud expert cost. A multi-portal task can only be Closed after every portal is marked done. LinkedIn unchanged (50). **SQL 59 written, NOT applied yet** — until it is, `portalOn()` keeps the old expert flow (no portal buttons/close block); points still count closed orders × portals. Next new SQL file is 60.
- **Removed services no longer block experts (60, 9 Dec):** removing a service from an order left its entry in `extra.tst`; the server then saw a combined order, the app a single one, and `set_task_status` refused experts with "Pick which service of this order you are updating" (and the order stayed at Not started). Hit DIGAMMA-1796222617516 (Shannon), SIGMA-1794924415055 (Hafsath), DJANDJA-1796104519945 (Sazna), WAU-1793944796085 (Ishfana, could not close). App: `updOrder` drops `tst` entries of removed services when `services` change (history `tAt` kept). **`supabase/60_status_ignores_removed_services.sql` — APPLIED 12 Dec:** `set_task_status` ignores entries of services the order no longer has; trigger `trg_h_prune_tst` (supersedes pending 53) cleans them on every order save; the 4 orders were repaired. Also: a repeated action (e.g. Share draft again) keeps the FIRST date in `extra.tAt` and appends `{ t, s, at, by }` to `extra.tLog` (full action history). Tested as the real expert logins in a rolled-back transaction before applying.
- **Expert credit audit fixes (50 + 61, applied 12 Dec):** the 12 Dec CV-expert points audit found closed CV work credited to nobody (points come from `wx.cv`, else `expert`; a blank `wx.cv` key wins). **SQL 50** (trigger `trg_expert_keep_assign`): an expert login can no longer change who is assigned — `wx` changes must match `order_experts` or give back their own part, and an unauthorised `expert` change is reverted (stops a stale-copy save blanking another expert, as on ALPHA-1794679141791 on 4 Dec). Management, ops, Puttur manager, agents and server functions are unaffected. **SQL 61** restored the real closer (checked in `activity_log`) on 9 orders — Zahir ×3, Reem ×3, Sazna, Bathool (blanked by the old pre-9 Nov pick-up flow) and Muneeba — and renamed the non-login `FATHIMA.HANA` to FATHIMATH HANA on SAN-1794807224485. Both tested as expert/agent/management logins in a rolled-back transaction first. Next new SQL file is 62.
- **Puttur expenses paid from a company account (9 Dec):** Add/Edit Puttur expense (`pExpense`) has a required **Paid from** field (`PX_ACCTS`: `via:inco` Indian Company Account, `via:uae` UAE Bank Account, `via:haseeb` Skilleaze Account - 1, `ACC-CASH` Puttur Office Cash — the same ids as the payroll accounts). Saved on the expense as `acct` (+ `at`, `by`, edit `hist`). `ppLedger` adds `EX-<id>` per expense with an account; a deleted expense moves to `puttur.expDel` and gets `RV-EX-<id>`; `ppAcctBal.pex` reduces the account. Nothing stored twice: edits move the deduction, deletes reverse it. Shown in the expense list, Cash flow (Salary & expense transactions), Accounts → Company accounts, Management → Cash flow cards, and `ppChecks`. Older expenses without an account show "not recorded" and deduct nothing. Expense amounts in putMonth / Business analysis unchanged. Cloud expenses (`d.expenses`) untouched.
- **Puttur expense proof + verification (9 Dec, part 2):** each expense has `proofs` = [{ path, name, type, at, by }] (JPG/PNG/PDF, ≤ 5 files, ≤ 10 MB, private bucket `proofs` at `pexp/<expense id>/…`, opened with `pxOpen` → signed URL) and `vst` = pending | verified | rejected (`PX_ST`, `pxSt`; no `vst` = saved before 9 Dec, counts as verified so balances did not change) with `vBy`, `vAt`, `vNote` and an audit `log`. **Only verified expenses count** (`pxOn`): account deduction (`ppLedger` EX-), Puttur month expenses (`putMonth.exp` → cash flow, P&L, manager bonus), Business analysis and the PDF report. New expense = pending; Review dialog `pxVerify` (`pxDecide`; reject needs a reason); history dialog `pxHist`. Verifiers (`pxCanVerify`): management and Head of Ops always; the Puttur manager only for expenses someone else submitted. An edit by a non-verifier sends a verified expense back to pending (deduction removed until re-verified); a verifier's edit keeps it verified and moves the deduction. Delete keeps `expDel` (+ RV- reversal if it was verified). Page `p_expenses` (`pxVals`): 4 cards, filters `pxF`, rows with account/proof/status/verified by. Management overview "Puttur expenses to verify". Verification is enforced in the app only (no server trigger on `app_kv.puttur`).
- **Health check:** a scheduled task runs `docs/health-check.md` every 3 hours and logs what it found/fixed in `docs/health-log.md`.

## 5. Business rules (do not change without the owner)
- **Pre-CRM period is locked.** Everything up to and including **1 Nov 2026** comes from the agents' account sheets via `35_sheet_reconcile.sql` (FIX35-* adjustment lines). Never change data dated before 2 Nov without re-running that check. The CRM started on **2 Nov 2026**.
- **Agent balance** = received to personal account − agent share − (verified + PENDING transfers). Rejected transfers never count.
  - Money received to the UAE account, Skilleaze Pay or a gateway is not in the agent's cash flow.
- **Payments:**
  - A payment in "Needs changes" does NOT hold the order; experts can start.
  - Only management, operations or the Puttur manager can confirm, reject or send back a payment.
  - Head of Operations can reset Verified back to Pending, correct details and delete duplicates.
- **Cloud revenue = money received (owner decision, 3 Dec 2026):** for Cloud orders dated from 2 Nov, revenue, Your Share / commission, M-cost, company profit, Business analysis, Accounts, the day book, the agent statement and the PDF report count only money actually received, on the IST day it came in. Pending balances count ₹0 until paid; rejected payments count ₹0; sales count stays on the order date. Pre-CRM (≤ 1 Nov), summary and Puttur orders keep the old rule. Code: `payEvents(o)` lists every payment (first, the old single balance `balanceVia…`, and instalments `o.bals = [{ id, amt, via, at, ref, proof, proofStatus… }]`); `PR(orders)` turns orders into one row per payment for `agg`; `collectedOf(o)`; `chAmt` sums payments by account. Cloud "Balance received" records any amount (instalments, each its own Payment check item `part: 'b:<id>'`, `balView`, `proofSet`); the "Partial" pay option asks the amount received (`payPart`). New orders still need some money received.
- **Multiple CVs in one payment:** creates one order per CV, sharing one payment. Price = sum of each CV's price. Revenue is counted once.
- **Expert pay:** counts orders placed in the month that are CLOSED and not refunded.
  - ₹30 per CV order.
  - ₹5 per cover letter (from Nov 2026).
  - ₹50 per LinkedIn or job-portal order.
  - ₹100 per portfolio.
  - ₹500 per interview-training hour.
  - CV Modification pays ₹0.
  - Payroll and Leaderboard use the same rule.
  - Combined orders (owner decision, 23 Nov 2026): each expert is paid when THEIR part is closed (`taskView(o, T)`), even if another service on the order is still open. Dashboard "My points", payslip (`hrPay`) and the Experts & payroll table all use this.
- **Ad spend:**
  - Indian account: ₹ + 18% GST.
  - UAE account: AED × ₹29.40.
  - M-cost rate is the tier saved on each order or ad day (`o.t` / `a.t` = `'D<rate>'`).
  - Agents' explainer pages must **not** show ad-charge maths or M-cost as company income.
- **Time zone:** all business dates are IST (Asia/Kolkata). Use the existing `istDay()` helpers, never browser-local dates.
- **Service access:** experts can hold several services (cv / ATS / Europass / cover letter / linkedin / portfolio / jobportal / interview).
  - This is set in Accounts → Login accounts → Service access.
  - It is stored in `app_kv.expertSkills` plus the `expert_skills` table.
  - Expert ↔ agent links are in `app_kv.expertAgents` plus the `expert_agents` table.

## 6. Roles (who sees what)
- **Management:** everything.
- **Head of Operations (Dhiya):** all operations, cash flow, transfers (verify / reject / reset), payroll, HR and service access.
- **Operations manager:** assignment desk and orders only.
- **Sales agents (Cloud, Greek-letter codes such as ALPHA or DIGAMMA):** their own orders, cash and transfers.
- **Puttur manager (Munavvir):** the Puttur office, Daily ads, Payment checks and Assign experts.
- **Puttur career consultants:** Enquiries and My orders only (with name/phone search).
- **Experts:** their work queue (Take new work → Not started → Draft shared → Submitted → Revision → Closed).

## 7. Where things are in the source (search these names)
| Area | Look for |
|---|---|
| Build id | `const BUILD =` |
| Save an order | `updOrder(` |
| Combined-order task status | `taskSt`, `taskTypes`, `ST_RANK`, `tst`, `_wsData`, `mNote` |
| Expert status save | `setSt(`, `set_task_status`, `setTaskStatus` |
| Expert queue | `Take new work`, `isStart(`, `shareLbl` |
| Puttur month maths | `putMonth(` |
| Puttur orders (manager / consultant) | `isPutOrders`, `pOrdQ`, `cseOrdQ` |
| Transfers screen | `isTransfersOps`, `trRowsX(` |
| Phone search | `phoneHit`, `phD` |
| Documents | `docOpen`, `docUrl` (in `supabase/live.js`) |
| Service access | `Service access`, `expertSkills` |

## 8. Open items and checks
- Recent builds to confirm with staff after upload:
  - Expert Share draft / Submit stick after reload, and documents open.
  - The Transfers page lists every Not verified transfer.
  - Consultant My orders search works on desktop and phone.
- Puttur Daily ads for 8 Nov (only 1 consultant saved) and some 13–14 Nov entries were never saved and must be re-entered by hand.
- If an agent's transfer status looks old, they reload. Every refresh reloads all transfer statuses.

## 9. How to brief Claude (copy this)
> "Project: Skilleaze HQ CRM. Read CLAUDE.md first. Change: <what>. Scope: <which portal/role only>. Do not touch: <other portals>. Edit crm-source.dc.html with exact find→replace, bump BUILD + version.txt, any SQL in supabase/47_….sql (safe to run again, also inline in chat). Tell me exactly what to upload and what to test."
