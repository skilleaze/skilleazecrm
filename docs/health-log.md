# Skilleaze HQ · health log

Newest first. Written by the automatic health check (see `health-check.md`).

## 2 Jan 2027, 18:25 IST · automatic check (window 15:22–18:22 IST)
**Found: the database was cut off and restarted at 17:48–17:50 IST** (no shutdown message, then "not properly shut down; automatic recovery in progress", ready 17:50:05). About 110 failed requests (504/520/521/522, sign-ins timing out after 10 s) for ~6 logins between 17:49 and 17:57 IST; normal since 17:58 IST. No release today (live build unchanged, b1798614179148).
**What preceded it**: the operations manager's iPhone (ishfa, role ops) has no saved copy on the device, so each time the app opens it downloads **all 32,207 orders with full details**. From 17:44 IST it started that full download **3 times in 4 minutes** (17:44, 17:47, 17:48), overlapping. Full order rows carry the payment screenshots inline: **109 MB of the 124 MB** in `orders.extra` (all on the ~4.5k CRM orders), so one page of 1,000 CRM orders is a ~25 MB response. Order reads took 2–9 s from 17:45, then hung up to 183 s before the cut-off. After the restart her iPhone finished one more full download at 17:57 without trouble.
**Fix (ready, release held until tonight)**: `pageAll` in `supabase/live.js` asks for full order rows 250 a page instead of 1,000 (id-only lists and other tables unchanged), so no single response is bigger than ~6 MB. Branch `health/orders-small-pages`, commit ff99948, build b1798894595605. Tested old vs new against a mock database (3,000 orders: all rows, no duplicates; 13 requests of 250 instead of 4 of 1,000; id lists unchanged), build check passes, preview and built page open with no page errors. Not tested in a live signed-in session. Not pushed to main now because CLAUDE.md says release outside working hours; a follow-up merges it at about 01:35 IST on 3 Jan. It lowers the peak per request; it does not stop a phone from repeating the full download.
**Also checked**: 4 × 404 `rpc/set_portal_done` (SQL 59 not applied); no other database errors (8 cancelled and 2 timed-out statements during the outage only); edge functions fine; logins clean apart from the outage time-outs; health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 7 new HR records); no transfers pending > 7 days; 16 new orders; live version.txt = repo.
**For the owner**: (1) the lasting fix is to keep payment screenshots in Storage (as `docUpload` does) instead of inside each order, so a full download is ~15 MB instead of ~124 MB; this touches every screen that shows screenshots, so it needs your go-ahead; (2) a bigger database compute size (6th restart since 16 Dec); (3) ask Ishfa to use the computer (it keeps a saved copy) or not to reopen the app while "Loading orders…" shows on her iPhone; (4) unchanged: SQL 52 and 59, `activity_log` size.

## 2 Jan 2027, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~22.8k requests): only 4 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 refused `set_task_status` ("This order is not assigned to you", single click); no other database errors, edge functions (whatsapp) 200, logins clean, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 8 new HR records); no transfers pending > 7 days; 9 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 2 Jan 2027, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~17.6k requests): no 4xx/5xx, no app database errors (the only one was the previous check's own SQL), no edge function activity, logins clean, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 10 new HR records); no transfers pending > 7 days; 10 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 2 Jan 2027, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~1.5k requests, morning): no 4xx/5xx, no database errors (cron jobs completed), no edge function activity, logins clean (token refreshes only), health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 4 new HR records); no transfers pending > 7 days; 1 new order; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 2 Jan 2027, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (~1.1k requests, night): no 4xx/5xx, no database errors (cron jobs completed), edge functions fine, logins clean (token refreshes only), health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 2 Jan 2027, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~1.7k requests, night): no 4xx/5xx, no database errors, edge functions (admin-users) 200, logins clean, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 3 new HR records); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 2 Jan 2027, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~9.1k requests): only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions 200, logins clean, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 5 new HR records); no transfers pending > 7 days; 3 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 1 Jan 2027, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~11.2k requests): only 9 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 2 single 401s; no database errors, edge functions (admin-users) 200, logins clean, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending > 7 days; 1 new order; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 1 Jan 2027, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~7.6k requests, New Year holiday): no 4xx/5xx, no app database errors (the only one was the previous check's own SQL), no edge function activity, logins clean (token refreshes only), health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 5 new HR records); no transfers pending > 7 days; 9 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 1 Jan 2027, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~2.9k requests, New Year holiday): only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions (admin-users) fine, logins clean (token refreshes only), health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 2 new HR records); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 1 Jan 2027, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~2.7k requests, New Year holiday): no 4xx/5xx, no database errors (the only one was the previous check's own SQL), no edge function activity, logins clean, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → profiles, `person_key` on 6 new HR records); no transfers pending > 7 days; 1 new order; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 1 Jan 2027, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~100 requests, early morning): only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, no edge function activity, logins clean (token refresh only), health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 1 Jan 2027, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (night, ~190 requests): no 4xx/5xx, no database errors (cron jobs completed), no edge function activity, logins clean (token refresh only), health advisor empty, security advisors unchanged; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 1 Jan 2027, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~4k requests, night): no 4xx/5xx, no database errors (cron jobs `lead_recycle_run` / `skz_regrant` completed), no edge function activity, logins clean (token refreshes only), health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 7 new HR records); no transfers pending > 7 days; 2 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 1 Jan 2027, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~11.9k requests): no 5xx; only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 × 403 `patch_extra` (one refused save); no database errors, edge functions (admin-users) 200, logins clean, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 8 new HR records); no transfers pending > 7 days; 8 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 31 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~14.3k requests, quiet evening): no 5xx; only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, no edge function activity, logins clean (token refreshes only), health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 3 new HR records); no transfers pending > 7 days; 4 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 31 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~23.7k requests): no 5xx; only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied), 1 expired session (one 401 per table, then refreshed) and 1 wrong password sent twice; no database errors, edge functions 200, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending > 7 days; 11 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 31 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~25k requests): no 5xx; only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 wrong password; no database errors, edge functions (admin-users, push-send) 200, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 16 new HR records); no transfers pending > 7 days; 5 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 31 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~29.5k requests): no 5xx; only 4 × 404 `rpc/set_portal_done` (SQL 59 not applied), 1 × 400 `set_task_status` (one refused click) and 1 wrong password sent twice in one second; no database errors, edge functions (admin-users) 200, health advisor empty, security advisors unchanged (standing warnings); data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 13 new HR records); no transfers pending > 7 days; 4 new orders; live production deployment = repo HEAD 4b3ca75 (READY, build b1798614179148; version.txt fetch hit the Vercel checkpoint). Owner items unchanged from the 23 Dec 18:25 entry.

## 31 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~5.6k requests, early morning): no 4xx/5xx, no database errors, no edge function activity, logins clean (token refreshes only), health advisor empty, security advisors unchanged; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending > 7 days; 1 new order; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 31 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (night, ~50 requests): no 4xx/5xx, no app database errors (2 from the previous check's own queries), no edge function or login activity, health advisor empty, security advisors unchanged; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles; no new orders or HR records); no transfers pending > 7 days; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 31 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~3.5k requests, night): no 4xx/5xx, no app database errors (2 afterwards from this check's own query typos), logins clean, health advisor empty, security advisors unchanged; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 2 new HR records); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 31 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~17.9k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied), 1 expired session (one 401 per table, then a fresh sign-in) and 1 × 400 token; no database errors, edge functions (admin-users) 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 5 new HR records); no transfers pending > 7 days; 10 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 30 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~25k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 2 × 409 from the `whatsapp` function (WhatsEaze inbox/chats, not repeating); no database errors, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending > 7 days; 13 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 30 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~44k requests): no 5xx, only 7 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 wrong-password sign-in; no database errors, no edge function errors, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending > 7 days; 11 new orders; live version.txt = repo (b1798614179148). Owner items unchanged from the 23 Dec 18:25 entry.

## 30 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~36k requests): no 5xx, only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions (admin-users) 200, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 8 new HR records); no transfers pending > 7 days; 13 new orders; live version.txt = repo (b1798614179148, the 30 Dec two-CV points build). Owner items unchanged from the 23 Dec 18:25 entry.

## 30 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~25k requests): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, no edge function errors, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 13 new HR records); no transfers pending > 7 days; 7 new orders; live version.txt = repo (b1798547250435). Owner items unchanged from the 23 Dec 18:25 entry.

## 30 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~1.3k requests, early morning): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, no edge function errors, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 7 new HR records); no transfers pending > 7 days; 1 new order; live version.txt = repo (b1798547250435). Owner items unchanged from the 23 Dec 18:25 entry.

## 30 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (night, only ~50 realtime connections): no 4xx/5xx, no app database errors (1 from the previous check's own query), no edge function or login errors, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles; no new HR records or orders); no transfers pending > 7 days; live version.txt = repo (b1798547250435). Owner items unchanged from the 23 Dec 18:25 entry.

## 30 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~1.6k requests, night): no 4xx/5xx; no app database errors (1 afterwards from this check's own column-name typo); no edge function errors, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 2 new HR records); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798547250435). Owner items unchanged from the 23 Dec 18:25 entry.

## 30 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~12k requests): no 5xx, only 4 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions (admin-users) 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 3 new HR records); no transfers pending > 7 days; 4 new orders; live version.txt = repo (b1798547250435). Owner items unchanged from the 23 Dec 18:25 entry.

## 29 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~18k requests): no 5xx; only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied), 1 × 400 `set_task_status` ("Balance not received yet. Share draft only" — the payment rule, one click) and 1 × 400 storage photo list; no database errors, edge functions (admin-users) 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 3 new HR records); no transfers pending > 7 days; 13 new orders; live version.txt = repo (b1798547250435). Owner items unchanged from the 23 Dec 18:25 entry.

## 29 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~41.7k requests): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions (admin-users, push-send) 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 4 new HR records); no transfers pending > 7 days; 13 new orders; live version.txt = repo (b1798547250435). Owner items unchanged from the 23 Dec 18:25 entry.

## 29 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~20.6k requests): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions (admin-users, push-send) 200, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 9 new HR records); no transfers pending > 7 days; 12 new orders; live production deployment = repo HEAD b73021d (READY, build b1798526801906). Owner items unchanged from the 23 Dec 18:25 entry.

## 29 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~37.5k requests): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 2 single wrong-password sign-ins on two devices; no database errors, no edge function errors, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 21 new HR records); no transfers pending > 7 days; 10 new orders; live version.txt = repo (b1798526801906). Owner items unchanged from the 23 Dec 18:25 entry.

## 29 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~700 requests, early morning): no 4xx/5xx, no database errors, no edge function errors, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 2 new HR records); no transfers pending > 7 days; 1 new order; live version.txt = repo (b1798468121425). Owner items unchanged from the 23 Dec 18:25 entry.

## 29 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (~420 requests, night): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798468121425). Owner items unchanged from the 23 Dec 18:25 entry.

## 29 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~2.8k requests, night): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no app database errors (1 left over from the previous check's own query); edge functions (admin-users) 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending > 7 days; 2 new orders; live version.txt = repo (b1798468121425). Owner items unchanged from the 23 Dec 18:25 entry.

## 29 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~13.8k requests): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors (1 afterwards from this check's own column-name typo); edge functions 27 calls no errors, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers pending > 7 days; 6 new orders; live version.txt = repo (b1798468121425). Owner items unchanged from the 23 Dec 18:25 entry.

## 28 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~20.8k requests): no 5xx, only 4 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, no edge function errors, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending > 7 days; 9 new orders; live version.txt = repo (b1798468121425, native-apps build). Owner items unchanged from the 23 Dec 18:25 entry.

## 28 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~10.8k requests): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors; edge functions 14 calls no errors, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 2 new HR records); no transfers pending > 7 days; 4 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 28 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~24.7k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors; edge functions 10 calls 200, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 7 new HR records); no transfers pending > 7 days; 15 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 28 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~61.6k requests): no 5xx, only 6 × 404 `rpc/set_portal_done` (SQL 59 not applied); no app database errors (1 left over from the previous check's own query); edge functions (admin-users, push-send) 25 calls 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 18 new HR records); no transfers pending > 7 days; 11 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 28 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~2.4k requests, early morning): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors (1 afterwards from this check's own column-name typo); edge functions 2 calls 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 5 new HR records); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 28 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (~600 requests, night): no 4xx/5xx, no database errors, edge functions (admin-users) 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 28 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~2.4k requests, night): no 4xx/5xx; no app database errors (1 left over from the previous check's own query); edge functions (admin-users) 9 calls 200, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 4 new HR records); no transfers pending > 7 days; 3 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 28 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~20.7k requests): no 5xx; only 8 × 401 in one burst from one login's delta sync (expired token, refreshed) and 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors (1 afterwards from this check's own column-name typo); edge functions 16 calls no errors, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 8 new HR records); no transfers pending > 7 days; 18 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 27 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~10.7k requests): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied); no app database errors (1 left over from the previous check's own query); edge functions 13 calls no errors, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 4 new HR records); no transfers pending; 5 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 27 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~12.3k requests): no 5xx, only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, no edge function calls, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 2 new HR records); no transfers pending; 4 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 27 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~6.4k requests): no 5xx, only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, no edge function calls, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending; 3 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 27 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~8k requests): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions 2 calls no errors, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 11 new HR records); no transfers pending; 6 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 27 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~1.3k requests, early morning): no 4xx/5xx, no database errors, no edge function calls, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt (29 without one are pre-CRM summary lines), open-order expert links, open `order_experts` → active profiles, `person_key` on 2 new HR records); no transfers pending; no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 27 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (~290 requests, night): no 4xx/5xx, no database errors, edge functions (admin-users) 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, no new HR records); no transfers pending; no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 27 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~2.3k requests, night): no 4xx/5xx, no database errors, no edge function calls, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 2 new HR records); no transfers pending; no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 27 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~17k requests): no 5xx; only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied), 2 × 400 `set_task_status` for one expert between successful closes (single refused clicks), 1 expired refresh token; no database errors; edge functions and logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 6 new HR records); no transfers pending; 16 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 26 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~7.3k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors (1 from this check's own column-name typo); edge functions and logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers pending; 4 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 26 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~10.9k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors; edge functions 8 calls no errors; logins clean except one auth 500 on a token refresh at 16:53 IST ("dial … operation was canceled" after 10.9 s, from a localhost page, single, no database restart); health advisor empty, security advisors only the standing warning types; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 3 new HR records); no transfers pending; 7 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 26 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~15k requests): no 4xx/5xx at all, no database errors, edge functions (admin-users) 10 × 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 10 new HR records); no transfers pending; 11 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 26 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~30k requests): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions no errors, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, open `order_experts` → active profiles, `person_key` on 13 new HR records); no transfers pending; 8 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 26 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~2.5k requests, early morning): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors, edge functions 2 calls no errors, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 5 new HR records); no transfers pending; no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 26 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (~450 requests, night): no 4xx/5xx, no app database errors (1 left over from the previous check's own query), edge functions 2 × 200, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, no new HR records); no transfers pending; no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 26 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~1.4k requests, night): no 4xx/5xx, no app database errors (1 from this check's own column-name typo), no edge function calls, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers pending > 7 days; no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 26 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~10k requests): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors; edge functions 200; logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key`); no transfers awaiting verification; 4 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 25 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~14k requests): no 4xx/5xx, no app database errors (1 left over from the previous check's own query), edge functions 18 × 200, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 1 new HR record); no transfers awaiting verification; 5 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 25 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~19k requests): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied), 1 expired refresh token; no database errors; edge functions 7 × 200; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 4 new HR records); 4 transfers await verification (none older than 7 days); 13 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 25 Dec 2026, 15:25 IST · automatic check (window 12:20–15:22 IST)
Healthy (~28k requests): no 5xx, only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied); no app database errors (3 left over from the previous check's own queries); edge functions 6 × 200; logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 8 new HR records); 4 transfers await verification (none older than 7 days); 16 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 25 Dec 2026, 12:25 IST · automatic check (window 09:20–12:22 IST)
Healthy (~23k requests): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors from the app (3 from this check's own column-name typos); edge functions 200; logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 13 new HR records); 4 transfers await verification (none older than 7 days); 13 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 25 Dec 2026, 09:25 IST · automatic check (window 06:20–09:22 IST)
Healthy (~2.5k requests, early morning): no 4xx/5xx, no database errors, no edge function calls, logins clean (token refreshes only), health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 6 new HR records); 3 transfers await verification (none older than 7 days); no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 25 Dec 2026, 06:25 IST · automatic check (window 03:20–06:22 IST)
Healthy (~410 requests, night): no 4xx/5xx, no database errors, no edge function calls, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, no new HR records); 3 transfers await verification (none older than 7 days); no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 25 Dec 2026, 03:25 IST · automatic check (window 00:20–03:22 IST)
Healthy (night): no 5xx, only 1 sign-in 400 (wrong password); no database errors; edge functions (admin-users) 200; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 3 new HR records); 2 transfers await verification (none older than 7 days); 2 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 25 Dec 2026, 00:25 IST · automatic check (window 21:20–00:22 IST)
Healthy (~12.7k requests): no 5xx, only 8 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 expired refresh token; no database errors; edge functions 14 × 200; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 10 HR records); 2 transfers await verification (none older than 7 days); 2 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 24 Dec 2026, 21:25 IST · automatic check (window 18:20–21:22 IST)
Healthy (~11k requests): no 5xx, only 6 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors; edge functions (whatsapp) 200; logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` of open orders → active profiles, `person_key` on 2 new HR records); 2 transfers await verification (none older than 7 days); 2 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 24 Dec 2026, 18:25 IST · automatic check (window 15:20–18:22 IST)
Healthy (~34k requests): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 3 sign-in 400s (1 wrong password, 1 switched-off login, 1 expired refresh token); no database errors; edge functions (admin-users, push-send) 200; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 4 new HR records); 2 transfers await verification (none older than 7 days); 6 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 24 Dec 2026, 15:25 IST · automatic check (window 12:20–15:23 IST)
Healthy (~34k requests): no 4xx/5xx at all, no database errors, edge functions (admin-users 14 × 200, whatsapp 1) and logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → active profiles, `person_key` on 8 new HR records); 2 transfers await verification (none older than 7 days); 11 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 24 Dec 2026, 12:25 IST · automatic check (window 09:20–12:22 IST)
Healthy (~31k requests): no 5xx, only 4 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors; edge functions (admin-users, whatsapp) 200; logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → active profiles, `person_key` on 12 new HR records); 1 transfer awaits verification (none older than 7 days); 10 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 24 Dec 2026, 09:25 IST · automatic check (window 06:20–09:22 IST)
Healthy (~2.4k requests, early morning): no 4xx/5xx, no database errors from the app (2 from the previous check's own queries), no edge function calls, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on 6 new HR records); 1 transfer awaits verification (none older than 7 days); 1 new order; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 24 Dec 2026, 06:25 IST · automatic check (window 03:20–06:22 IST)
Healthy (~350 requests, night): no 4xx/5xx, no database errors, no edge function calls, logins clean, health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key` on the 1 new punch); 1 transfer awaits verification (none older than 7 days); 1 new order; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 24 Dec 2026, 03:25 IST · automatic check (window 00:20–03:22 IST)
Healthy (~3.8k requests, night): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors from the app (2 from the previous check's own queries); no edge function calls; logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (none older than 7 days); no new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 24 Dec 2026, 00:25 IST · automatic check (window 21:20–00:22 IST)
Healthy (~29k requests): no 5xx and no restart, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 expired refresh token; no database errors; edge functions 24 × 200; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → active profiles, `person_key` — only the Puttur manager's 2 punches filed for consultants this morning, as expected); 1 transfer awaits verification (none older than 7 days); 8 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 23 Dec 18:25 entry.

## 23 Dec 2026, 21:25 IST · automatic check (window 18:20–21:22 IST)
Healthy (~13k requests): no 5xx and no restart since 15:52 IST, only 8 × 404 `rpc/set_portal_done` (SQL 59 not applied); no database errors from the app (1 from a hand-typed query); edge functions (admin-users, push-send 200; whatsapp 2 × 403 mood from WhatsEaze) and logins clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, no open orders assigned to `HASEENA`, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (today); 6 new orders; live version.txt = repo (b1798026416929). Owner items unchanged from the 18:25 entry.

## 23 Dec 2026, 18:25 IST · automatic check (window 15:20–18:23 IST)
**Checked**: API errors (~70.6k requests), database errors, edge functions (admin-users, whatsapp, push-send all 200), logins (1 wrong password, 1 expired refresh token), health advisor empty, 9 new orders; data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1798026416929). 9 × 404 `rpc/set_portal_done` (SQL 59 not applied).
**Found: the database crashed and restarted at 15:51–15:52 IST** ("not properly shut down; automatic recovery in progress", back at 15:52:03): 51 × 520/521 for 5 logins for about 35 s; requests hung up to 41 s just before. No data lost: Ayesha Rafa's 3 refused `set_task_status` saves were retried by her app and succeeded at 15:53 IST; no 5xx since. Same pattern as 16, 19 and 21 Dec: (1) a **daytime release** (expert queue table for every expert, pushed 15:45 IST) set every open app reloading over the next 0–5 min (traffic rose to ~2.4k requests/min at 15:48); (2) at the same time a Puttur consultant (nilufar) updated ~19 enquiries in 3 min, and each update re-saved the whole `puttur` record (530 kB stored, 2.7 MB of JSON, 6,314 enquiries that are also in the `enquiries` table), which ~12 open apps each downloaded again (~190 downloads of `puttur` in 5 min). The second release at 17:17 IST, with lighter traffic, caused no restart.
**Not fixed by this check**: the lasting fix is the one already waiting for the owner's approval (stop keeping a second copy of all enquiries inside `puttur`), and it changes how enquiries reach other consultants, so it is not a health-check change.
**For the owner**: (1) approve dropping the `puttur.enquiries` copy (enquiries then live only in the `enquiries` table), or a bigger database compute size — this is the 5th restart since 16 Dec; (2) release builds outside office hours (both today's crash and 16 Dec's followed a release within ~6 min); (3) unchanged: HASEENA code in Team & logins, `activity_log` size, SQL 52 and 59.

## 23 Dec 2026, 15:25 IST · automatic check (window 12:20–15:22 IST)
Healthy (~67k requests): no 5xx, only 4 × 404 `rpc/set_portal_done` (SQL 59 not applied), 5 wrong passwords from one sign-in attempt (14:54–14:56 IST), 1 single 400 on `set_task_status`, 1 single 403 on `/auth/v1/user`; whatsapp 84 × 200 and 16 × 403 (analytics + mood, all within 10 s at 12:37 IST, answered by WhatsEaze); no database errors; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (none older than 7 days); 12 new orders; live version.txt = repo (b1798013009645). Owner items unchanged from the 22 Dec 15:25 entry.

## 23 Dec 2026, 12:25 IST · automatic check (window 09:20–12:22 IST)
Healthy (~92k requests): no 5xx, only 7 × 404 `rpc/set_portal_done` (SQL 59 not applied), no database errors, edge functions and logins clean, health advisor empty, data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → active profiles, `person_key` — the only differences are 2 punches the Puttur manager filed for consultants, as expected), 2 transfers await verification (none older than 7 days), 15 new orders; live version.txt = repo (b1798005804059). Owner items unchanged from the 22 Dec 15:25 entry.

## 23 Dec 2026, 09:25 IST · automatic check (window 06:20–09:22 IST)
Healthy (~2.9k requests, early morning): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied), no database errors, edge functions and logins clean, health advisor empty, data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → profiles, `person_key`), 2 transfers await verification (none older than 7 days), no new orders; live version.txt = repo (b1797883550883). Owner items unchanged from the 22 Dec 15:25 entry.

## 23 Dec 2026, 06:25 IST · automatic check (window 03:20–06:22 IST)
Healthy (~730 requests, night): no 4xx/5xx, no database errors, edge functions and logins clean, health advisor empty, data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → profiles, `person_key`), 2 transfers await verification (none older than 7 days), 1 new order; live version.txt = repo (b1797883550883). Owner items unchanged from the 22 Dec 15:25 entry.

## 23 Dec 2026, 03:25 IST · automatic check (window 00:20–03:22 IST)
Healthy (~1.6k requests, night): no 4xx/5xx, no database errors, edge functions (admin-users 5 × 200) and logins clean, health advisor empty, data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → profiles, `person_key`), 2 transfers await verification (none older than 7 days), no new orders; live version.txt = repo (b1797883550883). Owner items unchanged from the 22 Dec 15:25 entry.

## 23 Dec 2026, 00:25 IST · automatic check (window 21:20–00:22 IST)
Healthy (~27k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied), 1 single 400 on `set_task_status`, 1 wrong password (local dev page); no database errors; edge functions clean; health advisor empty; data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → profiles, `person_key`); 2 transfers await verification (none older than 7 days); 21 new orders. Live version.txt = repo (b1797883550883). Owner items unchanged from the 22 Dec 15:25 entry.

## 22 Dec 2026, 21:25 IST · automatic check (window 18:20–21:22 IST)
Healthy (~38k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 2 expired refresh tokens; no database errors from the app (2 from hand-typed editor queries); admin-users 4 × 200; health advisor empty, security only the standing warning types; data checks clean (status/`tst`, closeAt, open-order expert links incl. no open `HASEENA` orders, `order_experts` → profiles on open orders, `person_key`); 2 transfers await verification (none older than 7 days); 19 new orders. Live version.txt = repo (b1797883550883). Owner items unchanged from the 15:25 entry.

## 22 Dec 2026, 18:25 IST · automatic check (window 15:20–18:22 IST)
Healthy (~68.6k requests): no 5xx, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 expired refresh token; no database errors; admin-users 22 × 200, whatsapp clean; health advisor empty, security only the standing warning types; data checks clean (status/`tst`, closeAt, open-order expert links incl. no open `HASEENA` orders, `order_experts` → profiles, `person_key`); 2 transfers await verification (none older than 7 days); 25 new orders. Live version.txt = repo (b1797883550883). Owner items unchanged from the 15:25 entry.

## 22 Dec 2026, 15:25 IST · automatic check (window 12:20–15:22 IST)
**Checked**: API errors (~45k requests: no 5xx, only 2 × 404 `rpc/set_portal_done`, SQL 59 not applied), no database errors from the app (2 from hand-typed queries), edge functions (admin-users 34 × 200), no login failures, health advisor empty, 13 new orders; data checks: status/`tst`, closeAt, open-order expert links, `order_experts` → profiles, `person_key` clean; 2 transfers await verification (none older than 7 days). Live version.txt = repo (b1797883550883).
**Found again: 1 open Puttur order assigned to `HASEENA`**: PUT-1797510078674 (ATS CV), moved RILWANA → HASEENA by Faiza at 12:57 IST (activity_log). Its CV part was in nobody's queue.
**Fixed (data repair)**: on that order only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on, `ah` entry `by: health-check`); its `order_experts` cv row followed. Tested first in a rolled-back transaction as the active `haseena` login (visible). Status unchanged (PENDING). 27 orders repaired since 19 Dec.
**For the owner (still recurring)**: in Team & logins change the `haseena` entry's code HASEENA → SAUDATH HASEENA (or remove the duplicate) and relink Nuha, Faiza and Ismath to **Saudath Haseena** in Assign experts. Other items unchanged from the 21 Dec 18:30 entry.

## 22 Dec 2026, 12:25 IST · automatic check (window 09:20–12:22 IST)
**Checked**: API errors (~67k requests: no 5xx, only 1 wrong password and 1 single 401), no database errors, edge functions (admin-users 14 × 200, whatsapp 11 × 200), health advisor empty, 10 new orders; data checks: status/`tst`, closeAt, open-order expert links, `person_key` clean; 2 transfers await verification (none older than 7 days). Live version.txt = repo (b1797883550883).
**Found again: 3 open Puttur orders assigned to `HASEENA`** (stale Team & logins entry; the active login `haseena` has code `SAUDATH HASEENA`), set this morning (activity_log): PUT-1797862920469 (Faiza, 10:40 IST), PUT-1797846519523 (Munavvir, 11:18 IST, in Assign experts), PUT-1797921287092 (new order by Ismath, 12:04 IST). Their CV parts were in nobody's queue.
**Fixed (data repair)**: on those 3 orders only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on, `ah` entry `by: health-check`); `order_experts` cv rows followed. Tested first in a rolled-back transaction as the active `haseena` login (all 3 visible). Statuses unchanged (PENDING); LinkedIn part (Shihab) untouched. 26 orders repaired since 19 Dec.
**For the owner (still recurring, now Ismath too)**: in Team & logins change the `haseena` entry's code HASEENA → SAUDATH HASEENA (or remove the duplicate) and relink Nuha, Faiza and Ismath to **Saudath Haseena** in Assign experts. Other items unchanged from the 21 Dec 18:30 entry.

## 22 Dec 2026, 09:25 IST · automatic check (window 06:20–09:22 IST)
Healthy (~5.6k requests): no 4xx/5xx, no database errors, edge functions and logins clean, health advisor empty, data checks clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → profiles), 2 transfers await verification (none older than 7 days), no new orders; live version.txt = repo (b1797883550883). Owner items unchanged from the 21 Dec 18:30 entry.

## 22 Dec 2026, 06:25 IST · automatic check (window 03:20–06:22 IST)
Healthy (~360 requests, night): no 4xx/5xx, no database errors, edge functions and logins clean, health advisor empty, data checks clean, 2 transfers await verification (none older than 7 days), no new orders; live version.txt = repo (b1797883550883). Owner items unchanged from the 21 Dec 18:30 entry.

## 22 Dec 2026, 03:25 IST · automatic check (window 00:20–03:22 IST)
Healthy (~9.4k requests, night): no 5xx, only 1 wrong password (local dev page); no database errors; whatsapp 1 × 200; 1 auth 500 "context canceled" on `/user` from the same local dev page (single); health advisor empty, security only the standing warning types; data checks all clean (status/`tst`, closeAt, open-order expert links incl. no open `HASEENA` orders, `order_experts` → profiles, `person_key`); 2 transfers await verification (none older than 7 days); no new orders. Live version.txt = repo (b1797883550883). **Sync fix (91e16af) confirmed working**: signed-in apps on the new build read `app_kv` versions only (`select=key,updated_at`, 131 × 200) and stopped re-downloading values; one login still on the old build (full reads) until it reloads. Owner items unchanged from the 21 Dec 18:30 entry.

## 22 Dec 2026, 01:50 IST · sync fix released (follow-up to 21 Dec 18:30)
`loadDelta` now downloads each `app_kv` record once per change: commit 91e16af on main, build b1797883550883, live since about 01:37 IST (served page identical to the repo). Traffic was quiet before the release (under ~110 requests per 10 min, no 5xx). Re-tested on the current main: 10 refreshes after one save = 2 MB instead of 20 MB, all sync cases pass, preview and built page open without errors. First 10 minutes: no 4xx/5xx, no database errors. **Not confirmed yet**: only one person was online, still on the old build, so no signed-in app had used the new request; the live API accepts it (200, public key, no rows). **Next check**: in `edge_logs`, signed-in `app_kv` reads should show `select=key,updated_at` with status 200, and far fewer reads that include `value`; in the morning, confirm that new Puttur enquiries and ads reach other open apps. To undo: revert 91e16af, then `python3 tools/bundle.py release`. Owner items unchanged from the 21 Dec 18:30 entry.

## 22 Dec 2026, 00:28 IST · automatic check (window 21:20 IST on 21 Dec to 00:25 IST)
Healthy (~37k requests, 99% under ~0.55 s, slowest 2.9 s): no 5xx and no restarts since 17:49 IST, only 11 × 404 `rpc/set_portal_done` (SQL 59 not applied); 3 database errors at 00:03 IST from hand-typed queries (wrong column names), not the app; admin-users all 200; whatsapp 10 × 200, 2 × 403 together at 23:43 IST (one analytics page load); no login failures; health advisor empty, security/performance only the standing warning types; data checks all clean (status/`tst`, closeAt, open-order expert links incl. no open `HASEENA` orders, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (20 Dec, none older than 7 days); 19 new orders. Live version.txt = repo (b1797878192805). The sync fix (`health/kv-delta-once`) is still set to go live about 01:35 IST. Owner items unchanged from the 21 Dec 18:30 entry.

## 21 Dec 2026, 21:30 IST · automatic check (window 18:20–21:25 IST)
Healthy (~44k requests, 99% under ~0.6 s in most of the window, slowest 3.9 s): no 5xx and no database errors or restarts since 17:51 IST, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 expired refresh token; admin-users all 200; whatsapp 75 × 200, 7 × 404 on the customer-happiness (`mood`) request, answered by WhatsEaze itself (20:19–20:20 IST; the page just leaves that card out) and 4 × 403 at 19:52 IST; health advisor empty, security/performance only the standing warning types; data checks all clean (status/`tst`, closeAt, open-order expert links incl. no open `HASEENA` orders, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (20 Dec, none older than 7 days); 16 new orders. Live version.txt = repo (b1797859255277). The sync fix (`health/kv-delta-once`) is still set to go live about 01:35 IST. Owner items unchanged from the entry below.

## 21 Dec 2026, 18:30 IST · automatic check (window 15:20–18:23 IST)
**Checked**: API errors (~111k requests, more than double the previous window), database errors, edge functions (admin-users, liveeze-sync all 200; whatsapp 71 × 200 and 2 single 503s at 15:58 and 17:05 IST), logins (no wrong-password failures), advisors (health empty; security/performance only the standing warning types; the new `wa_*` tables have RLS on and no policies, by design), 22 new orders; data checks: status/`tst`, closeAt, `person_key` clean; 1 transfer awaits verification (20 Dec, none older than 7 days). Live version.txt = repo (b1797855868571). 7 × 404 `rpc/set_portal_done` (SQL 59 not applied).
**Found 1: the database restarted twice**, about 17:23–17:24 and 17:48–17:50 IST: 175 failed requests (520/521/522/525), no 5xx since 17:51 IST. Postgres came back through crash recovery both times (it was cut off, not shut down cleanly); the logs do not say why, most likely the small server ran out of memory. **What preceded it**: every enquiry added or edited by a Puttur consultant re-saves the whole `puttur` record (2.2 MB, 5,770 enquiries that are also in the `enquiries` table), and every open app then downloads it. Because each refresh looks back 90 s, apps downloaded the same copy again and again while others were working. From 17:00 IST traffic tripled (12–14k requests per 10 min), and single `app_kv` saves took 40–56 s around both restarts. Four builds also went live in working hours today (16:10, 16:30, 17:44, 17:59 IST); the second restart came about 4 min after the 17:44 one.
**Fix 1 (ready, NOT live yet)**: `loadDelta` in `supabase/live.js` first asks for the record versions and downloads a value only when this tab has not applied that version. Branch `health/kv-delta-once`, commit f0f9ec3, build b1797857833955. Tested old vs new against a mock database: 10 refreshes after one save = 20 MB before, 2 MB now; new saves, enquiry rows, a refresh dropped during a save and signing in again all still update; bundle check passes; preview and built page open without errors. Not tested in a live signed-in session. Held because CLAUDE.md says release outside working hours; a follow-up releases it at about 01:35 IST on 22 Dec if traffic is quiet. It cuts the load; it does not prove the database cannot restart again.
**Found 2: 8 open Puttur orders assigned to `HASEENA`** (same stale Team & logins entry; the login's real code is `SAUDATH HASEENA`). New today: Munavvir linked `HASEENA` to **Faiza** as well in Assign experts at 17:13 IST, and Faiza then picked her on all 8 between 17:15 and 17:28 IST (activity_log): PUT-1797661023928, PUT-1797676637103, PUT-1797676917433, PUT-1797831660773, PUT-1797834374486, PUT-1797837052487, PUT-1797853727414, PUT-1797854289728.
**Fix 2 (data repair)**: on those 8 orders only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on around it, `ah` entry `by: health-check`); their `order_experts` cv rows followed. Tested first in a rolled-back transaction as Haseena's login (all 8 visible). Statuses unchanged (6 PENDING, 2 DRAFT SHARED). 23 orders repaired since 19 Dec.
**For the owner**: (1) in Team & logins change the `haseena` entry's code HASEENA → SAUDATH HASEENA (or remove the duplicate) and relink Nuha **and Faiza** to **Saudath Haseena** in Assign experts; (2) a bigger database compute size (restarts on 16, 19 and twice on 21 Dec); (3) release builds outside working hours; (4) approve the lasting fix: stop keeping a second copy of all enquiries inside `puttur`, so adding one enquiry no longer re-saves 2.2 MB; (5) `activity_log` size (13 GB, nearly the whole database; about 258 MB of `puttur` copies added today), SQL 52 and 59.

## 21 Dec 2026, 15:25 IST · automatic check (window 12:20–15:23 IST)
Healthy (~46.5k requests, 99% under ~0.45 s, slowest 5.5 s): no 5xx, only 4 × 404 `rpc/set_portal_done` (SQL 59 not applied), no database errors, admin-users all 200, no login failures; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, closeAt, open-order expert links incl. no open `HASEENA` orders, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (20 Dec, none older than 7 days); 20 new orders. Live version.txt = repo (b1797765974845). Still with the owner: the stale `HASEENA` entry in Team & logins and in Assign experts (checked, both still there, so it can recur), compute size, `activity_log` size, SQL 52 and 59.

## 21 Dec 2026, 12:30 IST · automatic check (window 09:20–12:25 IST)
**Checked**: API errors (~53.5k requests, Monday morning: no 5xx, only 3 × 404 `rpc/set_portal_done` — SQL 59 not applied — and 2 expired refresh tokens), database errors (none), edge functions (admin-users, liveeze-sync all 200), logins (no failures), advisors (health empty, security/performance only the standing warning types), 99% of reads under ~0.75 s (slowest 4.5 s, single; `app_kv` saves slower, half over 1.5 s, slowest 5.1 s), 21 new orders; data checks: status/`tst`, closeAt, `person_key` clean; 1 transfer awaits verification (20 Dec, none older than 7 days). Live version.txt = repo (b1797765974845).
**Found again: 5 open Puttur orders assigned to `HASEENA`** (same stale Team & logins entry `haseena / HASEENA`; the login's real code is `SAUDATH HASEENA`). All picked by Nuha this morning (activity_log): PUT-1797755585870 (10:59 IST, from Ayishath Shifa), PUT-1797747022935 (11:05, from Ayishath Shifa), PUT-1797830852953 (11:19, from Rilwana), PUT-1797833859655 (11:47, new order), PUT-1797834686698 (12:21, from Ayishath Shifa). Their CV parts were in nobody's queue.
**Fixed (data repair)**: on those 5 orders only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on around it, `ah` entry `by: health-check`); their `order_experts` cv rows followed. Tested first in a rolled-back transaction as Haseena's login (all 5 visible). Status unchanged (PENDING); the LinkedIn parts (Ayesha Rafa) untouched. 15 orders repaired since 19 Dec.
**For the owner (urgent, still recurring)**: in Team & logins change the `haseena` entry's code HASEENA → SAUDATH HASEENA (or remove the duplicate) and relink Nuha in Assign experts to **Saudath Haseena**. Not done here because the link changes who can see orders. Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 21 Dec 2026, 09:25 IST · automatic check (window 06:20–09:23 IST)
Healthy (~3.5k requests): no 4xx/5xx, no database errors, no edge function errors, no login failures; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, closeAt, open-order expert links incl. no open `HASEENA` orders, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (20 Dec, none older than 7 days); 1 new order. Live version.txt = repo (b1797765974845). Owner items unchanged from the entry below (not re-checked): stale `HASEENA` entry in Team & logins, compute size, `activity_log` size, SQL 52 and 59.

## 21 Dec 2026, 06:23 IST · automatic check (window 03:20–06:23 IST)
Healthy (~200 requests, night): no 4xx/5xx, no database errors from the app (1 manual query error at 03:23 IST = previous check's own query), no edge function traffic, no login failures; health advisor empty, security/performance advisors only the standing warning types (a separate `sourceaze` schema also appears in the performance list, 3 minor notes, not part of HQ); data checks all clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (20 Dec, none older than 7 days); no new orders. Live version.txt = repo (b1797765974845). Still with the owner: stale `HASEENA` entry in Team & logins, compute size, `activity_log` size, SQL 52 and 59.

## 21 Dec 2026, 03:25 IST · automatic check (window 00:22–03:23 IST)
Healthy (~4.5k requests, night): no 4xx/5xx at all, no database errors from the app (2 manual query errors at 00:23 IST = previous check's own queries), no edge function errors, no login failures (token refreshes only); health advisor empty, security advisors only the standing warning types; data checks all clean (status/`tst`, closeAt, open-order expert links, no open `HASEENA` orders, `order_experts` → active profiles, `person_key`); 1 transfer awaits verification (none older than 7 days); no new orders. Live version.txt = repo (b1797765974845). Still with the owner: stale `HASEENA` entry in Team & logins, compute size, `activity_log` size, SQL 52 and 59.

## 21 Dec 2026, 00:25 IST · automatic check (window 20 Dec 21:22 IST – 21 Dec 00:23 IST)
Healthy (~8.5k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied), no database errors from the app (2 manual query errors at 21:22–21:23 IST, not app traffic), no edge function calls failing, no login failures (one auth 500 "unexpected EOF" on a token refresh from a local dev page, single); health advisor empty, security advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links incl. no open `HASEENA` orders, `order_experts` → profiles, `person_key`, closeAt); 1 transfer awaits verification (dated today). Live version.txt = repo (b1797765974845). Still with the owner: the stale `HASEENA` entry in Team & logins, compute size, `activity_log` size, SQL 52 and 59.

## 20 Dec 2026, 21:25 IST · automatic check (window 18:22–21:23 IST)
**Checked**: API errors (~12.2k requests: no 5xx, only 3 × 404 `rpc/set_portal_done` — SQL 59 not applied — 2 short bursts of expired-token 401s and 1 expired refresh token), database errors (none), edge functions (no calls in the window), logins (no failures), advisors (health empty, security only the standing warning types), 5 new orders; data checks: status/`tst`, closeAt, open-order expert links, `person_key` clean; 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797765974845).
**Found again: 1 open Puttur order assigned to `HASEENA`** (same stale Team & logins entry `haseena / HASEENA`; the login's real code is `SAUDATH HASEENA`): PUT-1797772750443 (ATS CV + LinkedIn) — created by Nuha at 18:49 IST with CV expert `HASEENA` (activity_log); nothing touched it since.
**Fixed (data repair)**: on that order only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on around it, `ah` entry `by: health-check`) and its `order_experts` cv row → SAUDATH HASEENA. Status unchanged (PENDING); the LinkedIn part (Ayesha Rafa) untouched. 10 orders repaired in ~27 hours.
**For the owner (urgent, still recurring)**: in Team & logins change the `haseena` entry's code HASEENA → SAUDATH HASEENA (or remove the duplicate) and relink Nuha in Assign experts to **Saudath Haseena**. Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 20 Dec 2026, 18:25 IST · automatic check (window 15:20–18:22 IST)
Healthy (~30.8k requests): no 5xx, only 5 × 404 `rpc/set_portal_done` (SQL 59 not applied), no database errors, edge functions all 200 except one single liveeze-sync 401; 7 × 422 `signup_disabled` on `/auth/v1/otp` and `/magiclink` at 16:50–17:04 IST from a local dev page / sourceaze.com/admin (another site pointed at this project's sign-in — refused, nothing created; owner to check if unintended); 9 new orders; health advisor empty, security advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links incl. no open `HASEENA` orders, `order_experts` → active experts, `person_key`, closeAt); 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797765974845). Still with the owner: the stale `HASEENA` entry in Team & logins, compute size, `activity_log` size, SQL 52 and 59.

## 20 Dec 2026, 15:25 IST · automatic check (window 12:20–15:22 IST)
**Checked**: API errors (~18.3k requests: no 5xx, only 3 × 404 `rpc/set_portal_done` — SQL 59 not applied — and 1 wrong password), database errors (none), edge functions (admin-users, liveeze-sync all 200), logins (no failures), advisors (health empty, security only the standing warning types), 99% under ~0.5 s (slowest 9.3 s, single), 8 `app_kv` saves, 8 new orders; data checks: status/`tst`, closeAt, open-order expert links, `order_experts` → active experts, `person_key` clean; 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797717438914).
**Found again: 1 open Puttur order assigned to `HASEENA`** (same stale Team & logins entry `haseena / HASEENA`; the login's real code is `SAUDATH HASEENA`): PUT-1797743676409 (EUROPASS CV) — Nuha changed the CV expert from Ayishath Shifa to `HASEENA` at 14:05 IST (activity_log); nothing touched it since.
**Fixed (data repair)**: on that order only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on around it, `ah` entry `by: health-check`) and its `order_experts` cv row → SAUDATH HASEENA. Status unchanged (PENDING). 9 orders repaired in 21 hours.
**For the owner (urgent, still recurring)**: in Team & logins change the `haseena` entry's code HASEENA → SAUDATH HASEENA (or remove the duplicate) and relink Nuha in Assign experts to **Saudath Haseena**. Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 20 Dec 2026, 12:25 IST · automatic check (window 09:20–12:22 IST)
**Checked**: API errors (~18.7k requests: no 5xx, only 3 × 404 `rpc/set_portal_done` — SQL 59 not applied), database errors (none), edge functions and logins (no failures), advisors (health empty, security only the standing warning types), 10 new orders; data checks: status/`tst`, closeAt, open-order expert links, `person_key` clean; no transfers await verification. Live version.txt = repo (b1797717438914).
**Found again: 4 open Puttur orders assigned to `HASEENA`, a code no login has** (same cause as 19 Dec 18:25 — the stale Team & logins entry `haseena / HASEENA`; the login's real code is `SAUDATH HASEENA`). All 4 picked by Nuha this morning (activity_log): PUT-1797502369091 (10:33 IST, from Rilwana), PUT-1797675373936 (11:35, from Ayishath Shifa), PUT-1797664229416 and PUT-1797743370179 (12:06, from Rilwana). Their CV parts were in nobody's queue.
**Fixed (data repair)**: on those 4 orders only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on around it, `ah` entry `by: health-check`) and their `order_experts` cv rows → SAUDATH HASEENA. Status unchanged (PENDING); the LinkedIn part of PUT-1797502369091 (Ayesha Rafa) untouched. This is now 8 orders in 18 hours.
**For the owner (urgent, still recurring)**: in Team & logins change the `haseena` entry's code HASEENA → SAUDATH HASEENA (or remove the duplicate), and relink Nuha in Assign experts to **Saudath Haseena** — until then every pick of "Haseena" lands in nobody's queue and needs this repair. Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 20 Dec 2026, 09:25 IST · automatic check (window 06:20–09:23 IST)
Healthy (quiet Sunday morning, ~8.8k requests): no 5xx, only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied), no database errors, no edge function or login failures, 3 new orders; health advisor empty, security advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links incl. no open `HASEENA` orders, `order_experts` → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797717438914). Still with the owner: the stale `HASEENA` entry in Team & logins, compute size, `activity_log` size, SQL 52 and 59.

## 20 Dec 2026, 06:25 IST · automatic check (window 03:20–06:22 IST)
Healthy (quiet night, ~4k requests): no 5xx, only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied), no database errors, edge functions (admin-users, liveeze-sync) all 200, no login failures, no new orders; health advisor empty, security advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links incl. no open `HASEENA` orders, `order_experts` → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797717438914). Still with the owner: the stale `HASEENA` entry in Team & logins, compute size, `activity_log` size, SQL 52 and 59.

## 20 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~9k requests): no 4xx/5xx from the app, no database errors, edge functions all 200 except one single liveeze-sync 401, no login failures, slowest request 1.8 s, no new orders; health advisor empty, security advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links incl. no open `HASEENA` orders, `order_experts` → active experts, `person_key`, closeAt); 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797713081993). Still with the owner: the stale `HASEENA` entry in Team & logins, compute size, `activity_log` size, SQL 52 and 59.

## 20 Dec 2026, 00:25 IST · automatic check (window 19 Dec 21:20 IST – 20 Dec 00:23 IST)
**Checked**: API errors (~14k requests: no 5xx, only 8 × 404 `rpc/set_portal_done` from 3 logins — SQL 59 not applied — and 8 wrong passwords at 23:08–23:09 IST from a local dev page (localhost:3000) followed by a successful management sign-in from the same address, i.e. the owner testing), database errors (one manual query error at 21:22 IST, not app traffic), edge functions (admin-users 37 × 200, site-stats 28 × 200 + 1 × 401), advisors (health empty, security only the standing warning types; `site_bridge` no-policy is intended), 99% under ~0.52 s (slowest 4.7 s), 1 `app_kv` save, 9 new orders; data checks: status/`tst`, closeAt, open-order expert links, `person_key` all clean; 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797702257565, the Website analytics release).
**Found again: open Puttur orders assigned to `HASEENA`, a code no login has** (same cause as 18:25 — the Team & logins entry `username haseena, id HASEENA`, while that login's real expert code is `SAUDATH HASEENA`). New since 18:25: PUT-1797654702490 and PUT-1797659318599 (Nuha, 21:23–21:24 IST) and PUT-1797684180329 (Munavvir, 23:49 IST, another consultant's order) — all CV parts in nobody's queue.
**Fixed (data repair, activity_log shows each pick; nothing else touched the CV expert since)**: on those 3 orders only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on around it, `ah` entry `by: health-check`) and their `order_experts` cv rows → SAUDATH HASEENA. Status unchanged (PENDING). The 18:25 repair (PUT-1797659012183) is now at Draft shared, i.e. Haseena works it under `SAUDATH HASEENA`.
**For the owner (urgent, it keeps happening)**: in Team & logins change the `haseena` entry's code HASEENA → SAUDATH HASEENA (or remove the duplicate), and decide whether Nuha's Assign-experts link should move from `HASEENA` to Saudath Haseena (changes what Haseena can see, so not done here). Possible app hardening for the owner to approve: `healUsers` only adds missing Team entries and never corrects one whose code differs from the login's server profile. Still with the owner: compute size, `activity_log` size, SQL 52 and 59; `health/kv-skip-same` release is scheduled for ~01:35 IST.

## 19 Dec 2026, 21:25 IST · automatic check (window 18:20–21:23 IST)
Healthy (~22.9k requests): no 5xx, only 7 × 404 `rpc/set_portal_done` from 2 logins (SQL 59 not applied), no database errors from the app (2 errors from manual queries at 18:44–18:47 IST, not app traffic), edge functions (admin-users) all 200, no login failures, 99% under ~0.55 s (slowest 5.3 s, single), 14 `app_kv` saves, 9 new orders; health advisor empty, security advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links incl. last run's HASEENA repair, `order_experts` → active experts, `person_key`, closeAt); 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797681004617). Still with the owner: the stale `HASEENA` entry in Team & logins (see 18:25), compute size, `activity_log` size, SQL 52 and 59; `health/kv-skip-same` waits for tonight's release.

## 19 Dec 2026, 18:25 IST · automatic check (window 15:20–18:22 IST)
**Checked**: API errors (~48k requests: no 5xx, only 4 × 404 `rpc/set_portal_done` from 3 logins — SQL 59 not applied — and 1 refused `set_task_status`), database errors (none), edge functions (all 200), logins (no failures), advisors (health empty, security only the standing warning types), 52 `app_kv` saves (no whole-store re-upload), 99% under ~0.56 s per 30 minutes, 13 new orders; data checks: status/`tst`, closeAt, open-order expert links, `person_key`, transfers (none pending) all clean except one below. Live version.txt = repo (b1797681004617, the HR single-name release, pushed ~17:25 IST; no restart followed).
**Found: an open Puttur order assigned to an expert code no login has.** PUT-1797659012183 (19 Dec, EUROPASS CV, consultant Nuha): at 16:39 IST Nuha changed the CV expert from Ayishath Shifa to `HASEENA`. Haseena's login (`haseena`) has expert code `SAUDATH HASEENA` (110 orders), so the order was in nobody's queue. **Root cause (config, not code)**: the Team & logins list (`app_kv.users`) still has an entry `id: HASEENA, username: haseena`, which differs from the login's real code — it is the only such mismatch. At 16:12 IST Munavvir linked that stale `HASEENA` to Nuha in Assign experts (`expert_agents` + `app_kv.expertAgents`), so Nuha's expert list offered "Haseena" under the wrong code; the real `SAUDATH HASEENA` is linked to BETA, KSI and IOTA only.
**Fixed (data repair, activity_log shows the choice)**: on PUT-1797659012183 only, `extra.wx.cv` and `extra.expert` HASEENA → SAUDATH HASEENA (guard trigger off/on around it, `ah` entry `by: health-check` added) and its `order_experts` row → SAUDATH HASEENA. Status unchanged (PENDING).
**For the owner / Munavvir**: (1) in Team & logins, change the `haseena` entry's code from HASEENA to SAUDATH HASEENA (or remove the duplicate) so it cannot be picked again; (2) if Haseena should take Nuha's work, link **Saudath Haseena** (not "Haseena") to Nuha in Assign experts — not done here because it changes who can see orders. Still with the owner: compute size, `activity_log` size, SQL 52 and 59; the `app_kv` fix on `health/kv-skip-same` waits for tonight's release.

## 19 Dec 2026, 15:25 IST · automatic check (window 12:20–15:22 IST)
Healthy (~37.4k requests): no 5xx, no database errors from the app and no new restart since 12:04 IST (one manual query error at 12:54 IST, not app traffic), only 6 × 404 `rpc/set_portal_done` from 3 logins (SQL 59 not applied) and 1 expired-token 401, edge functions (admin-users, push-send) all 200, no login failures, 99% under ~0.55 s per 30 minutes (slowest single request 8.8 s), 26 `app_kv` saves (no whole-store re-upload), 16 new orders; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797660911769); the `app_kv` fix (branch `health/kv-skip-same`) is still waiting for tonight's release. Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 19 Dec 2026, 12:25 IST · automatic check (window 09:20–12:22 IST)
**Checked**: API errors (~60k requests), database errors, edge functions (admin-users, push-send all 200), logins, advisors (health empty, performance only the standing warning types), all data checks (clean: status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt; no transfers await verification), 19 new orders. Live version.txt = repo (b1797660911769, the Puttur screenshots release).
**Found: database restart at 12:04 IST (~2 min outage).** The Puttur screenshots build was pushed at 11:49 IST (daytime), so open apps started reloading from ~11:50. At 11:51–11:53 IST Dhiya's (ops) app re-sent **all 62 `app_kv` keys in 100 s; 61 were identical to the server** (incl. `puttur`, 1.3 MB). Each save wakes every open app to re-download. From 11:53 reads of `app_kv` took 11–39 s, with lock waits and slow checkpoints, then Postgres was interrupted at 12:04 IST (521/522 for ~17 logins for about 2 min; Munavvir's 15 payment-check saves got 520/521, his app keeps them and retries). The database recovered on its own; only noise since (one 13 s read at 12:18 IST). The same whole-store re-upload from that login also happened right after sign-ins on 12, 15 and 18 Dec (63–64 keys, all or nearly all identical).
**Root cause (save side)**: `push()` in `supabase/live.js` decided which `app_kv` keys changed by object identity, so a fresh copy of the store with the same content looked like 62 changes (only `puttur` had a content check). What makes the app hold a fresh copy on open is not pinned down yet. It is the same pattern as the 16 Dec crash (daytime release, then a load spike). This fix removes one large part of that load; it does not prove the database cannot crash again.
**Fix (ready, release held until tonight)**: a key is now sent only when its content differs from the last saved copy (`kvSame` in `push`). Commit db402d4 on branch `health/kv-skip-same`, build b1797663364912. Tested: old vs new `push` against a mock database (identical copy of the store: old sent 7 of 7 keys, new sends 0; a real change still sends that key, `users` still merges), build check, the preview opens with no errors, and the Vercel preview of the branch serves the new build. Not tested inside a live signed-in session. **Not pushed to main now** because CLAUDE.md says release outside working hours (a midday release is what preceded today's restart). A scheduled follow-up merges it to main at about 01:35 IST on 20 Dec if traffic is quiet.
**Noise**: 1 × 404 `set_portal_done` (SQL 59 not applied); one manual query error at 09:23 IST (`order_date`, not app traffic).
**Still with the owner**: compute size (two restarts in 3 days under load), please release builds outside working hours, `activity_log` size, SQL 52 (server-side skip of no-op `app_kv` saves, a second guard for this) and 59.
**Released 20 Dec 01:40 IST**: the `app_kv` same-content fix reapplied onto current main (main had moved on; `push()` was untouched), retested (mock test, build check, preview) and pushed to main as build b1797710736328 while traffic was idle.

## 19 Dec 2026, 09:25 IST · automatic check (window 06:20–09:22 IST)
Healthy (quiet morning, ~4.6k requests): no 5xx, no database errors, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 wrong password, edge functions (admin-users) all 200; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 1 transfer awaits verification (none older than 7 days); 1 new order. Live version.txt = repo (b1797592544949). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 19 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~870 requests): no 4xx/5xx, no database errors, edge functions (admin-users) all 200, no login failures (only normal token refreshes), no new orders; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797592544949). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 19 Dec 2026, 03:25 IST · automatic check (window 00:20–03:23 IST)
Healthy (quiet night, ~900 requests): no 4xx/5xx, no database errors, edge functions (admin-users) all 200, no login failures (only a normal token refresh), no new orders; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797592544949). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 19 Dec 2026, 00:25 IST · automatic check (window 18 Dec 21:20 IST – 19 Dec 00:22 IST)
Healthy (~39.8k requests): no 5xx, no database errors, only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied), edge functions (admin-users) all 200, no login failures, 99% under 0.55 s (slowest 7.6 s, single), 8 new orders; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 1 transfer awaits verification (none older than 7 days). Live version.txt = repo (b1797592544949). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 18 Dec 2026, 21:25 IST · automatic check (window 18:20–21:23 IST)
Healthy (~39.4k requests): no 5xx, no database errors, no new crash (up since 17:37 IST on 16 Dec), only 16 × 404 `rpc/set_portal_done` from 3 logins (SQL 59 not applied), edge functions (admin-users) all 200, no login failures (only normal token refreshes), slowest request 2.9 s, 12 new orders; health advisor empty, security/performance advisors only the standing warning types (incl. the duplicate `transfers_updated_at` index); data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797592544949). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 18 Dec 2026, 18:25 IST · automatic check (window 15:20–18:23 IST)
Healthy (~51.4k requests): no 5xx, no database errors, no new crash (up since 17:37 IST on 16 Dec), only 3 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 1 wrong password, edge functions (admin-users) all 200; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); no transfers await verification; 25 new orders. Live version.txt = repo (b1797592544949, the Daily ads release). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 18 Dec 2026, 15:25 IST · automatic check (window 12:20–15:23 IST)
Healthy (~31.3k requests): no 5xx, no database errors, no new crash (up since 17:37 IST on 16 Dec), only 4 × 404 `rpc/set_portal_done` from 2 logins (SQL 59 not applied), edge functions (admin-users) all 200, no login failures, 15 new orders; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797533696884). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 18 Dec 2026, 12:25 IST · automatic check (window 09:20–12:25 IST)
Healthy (~39.9k requests): no 5xx except one storage photo-list 503 at 09:31 IST (single, not repeated), no database errors, no new crash (up since 17:37 IST on 16 Dec), only 6 × 404 `rpc/set_portal_done` from 3 logins (SQL 59 not applied), edge functions (admin-users, push-send) all 200, no login failures, 17 new orders; health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797533696884). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 18 Dec 2026, 09:25 IST · automatic check (window 06:20–09:22 IST)
Healthy (quiet morning, ~4.9k requests): no 4xx/5xx, no database errors, no new crash (up since 17:37 IST on 16 Dec), edge functions all 200, no login failures (only normal token refreshes), 2 new orders; health advisor empty, security/performance advisors only the standing warning types (incl. the duplicate `transfers_updated_at` index noted last run); data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797533696884). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 18 Dec 2026, 06:25 IST · automatic check (window 03:20–06:23 IST)
Healthy (quiet night, ~540 requests): no 4xx/5xx, no database errors, no new crash (up since 17:37 IST on 16 Dec), no edge function traffic, no login failures (only normal token refreshes), 1 new order, response times normal (slowest 0.8 s); health advisor empty, security/performance advisors the standing warning types plus one small new note: `transfers` has two identical `updated_at` indexes (`transfers_updated` from SQL 33, used; `transfers_updated_at`, 64 kB, never used, not in any repo SQL file). Harmless, left in place; it can be dropped in the next SQL file. Data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797533696884). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 18 Dec 2026, 03:25 IST · automatic check (window 00:20–03:24 IST)
Healthy (quiet night, ~3.9k requests, almost none after 01:30 IST): no 5xx, no new crash (up since 17:37 IST on 16 Dec), no database errors, only 3 × 404 `rpc/set_portal_done` from one login (SQL 59 not applied), edge functions (admin-users) all 200, no login failures, no `app_kv` uploads, no new orders, response times normal (99% under ~0.7 s, slowest 1.5 s; night-time, so last run's transfers fix still has to be seen in a busy period); health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); no transfers await verification. Live version.txt = repo (b1797533696884). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 18 Dec 2026, 00:35 IST · automatic check (window 17 Dec 21:20 IST – 18 Dec 00:22 IST)
**Checked**: API errors (~46k requests, no 5xx), database errors, edge functions (admin-users, push-send all 200), logins (no failures), advisors (health empty, security/performance only the standing warning types), all data checks (clean), live version.txt = repo (b1797527378162 at the start of the run). No new database crash (up since 17:37 IST on 16 Dec).
**Found — slow screens 22:56–23:16 IST**: ordinary reads and saves took 5–38 s in bursts (~230 requests over 3 s); nothing failed and it was back to normal by 23:30 IST. It was a busy spell (~100 Puttur payments confirmed by the manager, 19 transfers verified by Dhiya, orders, ad days). A clear contributor: after every change by anyone, each open management / Head of Ops app downloaded **all 1,404 transfers again, with their screenshots (~10 MB)**; Dhiya's app did that ~180 times in 22 minutes. These were also the slowest and most frequent slow requests.
**Fixed**: the live refresh now fetches only transfers changed since the last refresh (`loadDelta` in `supabase/live.js`; build b1797533696884). Opening or reloading the app still re-reads every transfer status, as before. Tested: new vs old code against a mock database (verified, new and deleted transfers merge the same; an idle refresh fetches 0 instead of all), every recorded transfer update moved `updated_at`, and the preview opens for management, ops, sales and Puttur manager without errors. Not tested inside a live signed-in session. It removes a large load; it does not prove that every slow spell is gone.
**Noise**: 7 × 404 `set_portal_done` from 4 logins (SQL 59 not applied); 1 statement cancelled and 1 realtime connection lost during the slow spell, reconnected by itself.
**Other**: no transfers await verification; 19 new orders.
**Still with the owner**: compute size, `activity_log` size (12 GB), SQL 52 and 59.

## 17 Dec 2026, 21:25 IST · automatic check (window 18:20–21:24 IST)
Healthy (~18.2k requests, quiet 18:50–19:30 IST after office hours): no 5xx, no new crash (up since 17:37 IST on 16 Dec), no database errors, only 3 × 404 `rpc/set_portal_done` from one login (SQL 59 not applied), no edge function traffic, no login failures, 8 `app_kv` uploads, 18 new orders, response times normal (99% under ~0.7 s, slowest 2.8 s); health advisor empty, security/performance advisors only the standing warning types; data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); 16 transfers await verification (oldest entered 18:59 IST on 15 Dec). Live version.txt = repo (b1797503535417). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 17 Dec 2026, 18:27 IST · automatic check (window 15:20–18:25 IST)
Healthy (~37.6k requests): no 5xx, no new crash (up since 17:37 IST on 16 Dec), no database errors, only 5 × 404 `rpc/set_portal_done` from two logins (SQL 59 not applied), edge functions (admin-users) all 200, no login failures, 60 `app_kv` uploads (no loop), 18 new orders, response times normal (99% under ~0.7 s per 15 minutes, slowest single request 6.9 s); health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); 16 transfers await verification (oldest entered 18:59 IST on 15 Dec). Live version.txt = repo (b1797503535417). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 17 Dec 2026, 15:26 IST · automatic check (window 12:20–15:24 IST)
Healthy (~49.8k requests): no 5xx, no new crash (up since 17:37 IST on 16 Dec), only database error was the rolled-back test output of SQL 64 (12:27 IST, a Claude session), only 6 × 404 `rpc/set_portal_done` from two logins (SQL 59 not applied) and one login's expired token at 13:56 IST (8 × 401 in one second, not repeated), edge functions (admin-users, push-send) all 200, no login failures, 71 `app_kv` uploads (no loop), 13 new orders; two daytime releases (pushed 12:33 and 13:23 IST): after the second, the reloads were spread over ~9 minutes, with one slow minute at 13:30 IST (slowest read 14 s) and no failures; all 6 orders with resubmitted Puttur payments are confirmed; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` on open orders → active experts, `person_key`, closeAt); 14 transfers await verification (oldest entered 18:59 IST on 15 Dec). Live version.txt = repo (b1797494018399; read through the Vercel connector, direct read gets the bot challenge). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 17 Dec 2026, 12:24 IST · automatic check (window 09:20–12:23 IST)
Healthy (~46.9k requests): no 5xx, no new crash (up since 17:37 IST on 16 Dec), no database errors except one token refresh cancelled by the client at 11:50 IST (noise), only 6 × 404 `rpc/set_portal_done` from two expert logins (SQL 59 not applied), no edge function traffic, 25 new orders; 150 `app_kv` uploads over 6 logins, about half from nilufar at 11:43–11:50 IST marking ~72 different enquiries as followed up one by one (real edits, not a loop, so SQL 52 would not skip them; each one re-saves the 2 MB `puttur` list and wakes every open app: ~1.9k requests a minute, saves up to 5 s, no failures); health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 14 transfers await verification (oldest entered 18:59 IST on 15 Dec). Live version.txt = repo (b1797447237248). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 17 Dec 2026, 09:24 IST · automatic check (window 06:20–09:24 IST)
Healthy (quiet morning, ~4.5k requests): no 4xx/5xx, no database errors, no new crash (up since 17:37 IST on 16 Dec), no edge function traffic, logins clean, no new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 14 transfers await verification (oldest entered 18:59 IST on 15 Dec). Live version.txt = repo (b1797447237248). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 17 Dec 2026, 06:23 IST · automatic check (window 03:20–06:22 IST)
Healthy (quiet night, ~2.2k requests): no 4xx/5xx, no database errors, no new crash (up since 17:37 IST on 16 Dec), no edge function traffic, logins clean, no new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 14 transfers await verification (oldest entered 18:59 IST on 15 Dec). Live version.txt = repo (b1797447237248). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 17 Dec 2026, 03:24 IST · automatic check (window 00:20–03:23 IST)
Healthy (quiet night, ~7.3k requests, none from the app after 01:27 IST): no 4xx/5xx, no database errors, no new crash (up since 17:37 IST on 16 Dec), edge functions (admin-users) all 200, logins clean, 2 new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 13 transfers await verification (oldest entered 18:59 IST on 15 Dec). Live version.txt = repo (b1797447237248). Still with the owner: compute size, `activity_log` size, SQL 52 and 59.

## 17 Dec 2026, 00:30 IST · automatic check (window 21:20 IST 16 Dec – 00:25 IST)
**Checked**: API errors (~32.6k requests, no 5xx), database errors, edge functions (admin-users all 200), logins, advisors (health empty, security/performance only the standing warnings), all data checks (clean), live version.txt = repo (b1797422437094 at the start of the run). **No new database crash**: up since 17:37 IST on 16 Dec; response times normal (99% under ~0.6 s in busy periods).
**Fixed (the item left open on 16 Dec, released in quiet hours)**: the automatic reload after a new build is now spread over 0–5 minutes at random per open app (`src/app.html`, next to `const BUILD`; build b1797447237248). Tested in headless Chrome with a fake new build: reloads at ~20 s, ~170 s and ~320 s depending on the random wait, none when the build is unchanged; management, sales, expert and Puttur manager preview sign-ins fine. Takes effect from the **next** release (apps open now still run the old code). It reduces load after a release; it is not a guarantee against crashes. Live at 00:26 IST; database still up at 00:30 IST.
**Noise**: 4 × 404 `set_portal_done` from 3 experts (SQL 59 not applied); 1 correct refusal (an expert saved PUT-1797394545415, assigned to other experts, 21:26 IST); one login's expired token at 22:12 IST; one token refresh cancelled at 21:57 IST; 3 database errors were mistyped check queries from Claude sessions, not the app.
**Other**: 13 transfers await verification (oldest entered 18:59 IST on 15 Dec); 27 new orders.
**Still with the owner**: compute size, `activity_log` size (12 GB), SQL 52 and 59.

## 16 Dec 2026, 21:30 IST · automatic check (window 18:20–21:25 IST)
**Checked**: API errors (~38k requests, no 5xx), database errors (none from the app), edge functions (admin-users all 200), logins clean, advisors (health empty, security/performance only the standing warnings), all data checks, live version.txt = repo (b1797422437094). **No new database crash**: up since 17:37 IST.
**Found**: SAMPI-1797322884392 showed Not started although its only remaining part (CV, Tasnim) was in Revision. LinkedIn was removed from the order at 21:02 IST. The app already drops the removed service's own status, and `trg_h_prune_tst` (SQL 60) then stopped early, so the overall status stayed at the removed service's PENDING. It could hit any combined order where a service is taken off.
**Fixed**: `supabase/63_status_after_service_removed.sql` (applied). The trigger now moves the overall status forward when a save removes a service and every remaining service has its own status. Repaired that one order, status PENDING → REVISION (proof: `activity_log` 595873 and 595902); price and payment unchanged. Rolled-back test first as the agent (6 cases) and the expert (submit): all passed. Re-check: no mismatches left.
**Noise**: 9 × 404 `set_portal_done` from 3 experts (SQL 59 not applied); one expired token at 19:13 IST; 62 `app_kv` uploads in 23 s right after a management sign-in at 21:22 IST (the known sign-in burst; SQL 52 would skip unchanged ones).
**Other**: 12 transfers await verification (oldest entered 18:59 IST on 15 Dec); 17 new orders.
**Still open from the 18:30 entry**: the spread-out reload (quiet-hours run, 00:00–08:00 IST), and the owner items: compute size, `activity_log` size (12 GB), SQL 52 and 59.

## 16 Dec 2026, 18:30 IST · automatic check (window 15:20–18:25 IST)
**Checked**: API errors (~56.7k requests), database errors, edge functions (admin-users all 200), logins, advisors (health empty, security/performance only the standing warnings), all data checks, live version.txt = repo (b1797422437094; readable again).
**Found — the database crashed and restarted twice**: 15:34–15:35 IST and 17:36–17:37 IST ("not properly shut down; automatic recovery in progress"; 53 and 229 × 5xx, up to 18 people for about a minute each, plus slow screens 17:32–17:36). No shutdown or out-of-memory message in our logs, so the direct cause is not proven; most likely the small instance (256 MB shared buffers, 60 connections) ran out of memory.
- 17:37: the new build was pushed at 17:30 IST, ~16 open apps reloaded together from 17:31 and their full reads took 10–27 s each.
- 15:35: no release then; a busy minute (1,458 requests, 11 people) with several saves of the 2 MB `app_kv.puttur`.
- The `puttur` saves were real edits this time (1 of ~120 since 15:00 unchanged), so SQL 52 would not have prevented these crashes.
- A measured contributor: `hr_read` (hr_records) and `a_write` (ad_days) ran the login checks for **every row**: 1–1.9 s of CPU per read for everyone.
**Nothing lost**: the refused saves (faiza 15:34, nuha 17:37) were retried and are stored; enquiries 5,195 in the list = 5,195 in the table.
**Fixed**: `supabase/62_rls_once_per_request.sql` (applied) — same rules, checked once per request. Rolled-back test as 8 real logins (management, Head of Ops, orders ops, Puttur manager, consultant, 2 agents, expert): identical rows before/after, agents still change only their own ad days; reads 1–1.9 s → ~3–15 ms. This removes load; it does not guarantee no more crashes.
**Still to do (app, for a quiet-hours run, 00:00–08:00 IST)**: spread the automatic reload after a new build over a few random minutes (`chk` next to `const BUILD` in `src/app.html`). Not released now because the release itself reloads every open app at once.
**Needs the owner**
1. Supabase → Reports → Memory/CPU around 15:34 and 17:36 IST; a bigger compute size is the real protection (6th–7th crash since 24 Nov).
2. Release new builds outside working hours where possible.
3. `activity_log` is now 12 GB of the 12 GB database (~200 MB a day from `app_kv`): decide on archiving/trimming.
4. SQL 52 still not applied (useful, but not the cause today); SQL 59 not applied (4 × 404 `set_portal_done` from 3 experts).
Data checks all clean (status/`tst`, expert links, active experts, `person_key`, closeAt); 12 transfers await verification (oldest entered 18:59 IST on 15 Dec); 27 new orders.

## 16 Dec 2026, 15:24 IST · automatic check (window 12:20–15:24 IST)
Healthy (~39.8k requests): no 5xx at the API gateway, no database errors, edge functions (admin-users) all 200, logins clean (only the 12:22 IST cancelled token refresh already noted below), only 5 × 404 `rpc/set_portal_done` from two logins (SQL 59 not applied), 62 `app_kv` uploads over 6 logins (no loop), 17 new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, open `order_experts` → active experts, `person_key`, closeAt); 12 transfers await verification (oldest from 18:59 IST on 15 Dec). Live version.txt could not be read directly (Vercel's bot challenge answered this checker with 403, twice); Vercel reports production = repo HEAD 35cebd2 (build b1797266693513), READY; re-check next run. SQL 52 still waits for the owner.

## 16 Dec 2026, 12:25 IST · automatic check (window 09:20–12:23 IST)
Healthy (~33.4k requests): no 5xx at the API gateway, no database errors, edge functions (admin-users) all 200, logins clean (one token refresh cancelled by the client at 12:22 IST, noise), only 6 × 404 `rpc/set_portal_done` from two expert logins (SQL 59 not applied), 73 `app_kv` uploads over 8 logins (no loop), 19 new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 10 transfers await verification (oldest from 18:59 IST on 15 Dec). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 16 Dec 2026, 09:24 IST · automatic check (window 06:20–09:24 IST)
Healthy (quiet morning, ~2k requests): no 5xx, no database errors, no edge function traffic, logins clean, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied), 4 `app_kv` uploads (no loop), no new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 10 transfers await verification (oldest from 18:59 IST on 15 Dec). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 16 Dec 2026, 06:24 IST · automatic check (window 03:20–06:24 IST)
Healthy (quiet night, ~120 requests): no 4xx/5xx, no database errors, no edge function traffic, logins clean, no `app_kv` uploads, no new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 10 transfers await verification (oldest from 18:59 IST on 15 Dec). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 16 Dec 2026, 03:24 IST · automatic check (window 00:20–03:24 IST)
Healthy (quiet night, ~1.7k requests): no 4xx/5xx in the API log, no database errors, no edge function errors, one expired refresh token at 02:27 IST in the sign-in log (noise), no `app_kv` uploads, no new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 10 transfers await verification (oldest from 18:59 IST on 15 Dec). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 16 Dec 2026, 00:23 IST · automatic check (window 21:20 IST 15 Dec – 00:23 IST)
Healthy (~23.2k requests): no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied), 6 `app_kv` uploads over 4 logins (no loop), 10 new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 10 transfers await verification (oldest from 18:59 IST on 15 Dec). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 15 Dec 2026, 21:23 IST · automatic check (window 18:20–21:23 IST)
Healthy (~21.8k requests): no 5xx; the only database error was a correct refusal ("Balance not received yet. Share draft only", one expert click at 19:37 IST); 4 × 404 `rpc/set_portal_done` from two logins (SQL 59 not applied); one expired token at 19:22 IST (noise); edge functions (admin-users) all 200, logins clean, 19 `app_kv` uploads over 3 logins (no loop), 10 new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 7 transfers await verification (oldest from 18:59 IST today). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 15 Dec 2026, 18:26 IST · automatic check (window 15:20–18:24 IST)
Healthy (~53k requests): no 5xx, no app-caused database errors (one sign-in service query cancelled by the client at 16:14 IST), edge functions all 200, logins clean (one expired token at 15:25 IST, noise), only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied), 145 `app_kv` uploads over 6 logins (62 were one burst right after the Head of Operations signed in at 15:45 IST, not a loop; SQL 52 would skip unchanged ones), 18 new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); no transfers await verification: the Head of Operations decided 25 one by one between 17:47 and 18:13 IST (21 verified, 4 rejected). Live version.txt readable again and = repo (b1797266693513). SQL 52 still waits for the owner.

## 15 Dec 2026, 15:24 IST · automatic check (window 12:20–15:24 IST)
Healthy (~50k requests, steady across ~30 logins, within the normal range): no 5xx at the API gateway, no app-caused database errors (one token refresh cancelled by the client at 12:59 IST; one regex typo in an SQL query run through the Supabase connector at 14:49 IST), edge functions (admin-users) all 200, logins otherwise clean, only 17 × 404 `rpc/set_portal_done` from three logins (SQL 59 not applied), 51 `app_kv` uploads over 7 logins (no loop), 21 new orders; health advisor empty, security/performance advisors only the standing warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 23 transfers await verification (none older than 7 days). Live version.txt could not be read: Vercel answered this checker with its bot challenge (403) three times; Vercel itself reports production = repo HEAD 6e09cac (build b1797266693513), no attack anomalies and no custom firewall rules, and staff traffic carried on normally, so no sign that staff are affected; re-check next run. SQL 52 still waits for the owner.

## 15 Dec 2026, 12:24 IST · automatic check (window 09:20–12:24 IST)
Healthy (~29k requests): no 5xx, no database errors, edge functions (admin-users) all 200, logins clean (1 refresh-token-not-found 400, noise), only 4 × 404 `rpc/set_portal_done` from one login (SQL 59 not applied), 75 `app_kv` uploads spread over 6 logins (no loop), 17 new orders; health advisor empty, security advisor still only the standing function warnings; data checks all clean (status/`tst`, open-order expert links, open `order_experts` → active experts, `person_key`, closeAt); 22 transfers await verification (none older than 7 days). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 15 Dec 2026, 09:22 IST · automatic check (window 06:20–09:22 IST)
Healthy (quiet morning, ~3.4k requests): no 5xx, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied), only database error was the previous check's own probe (06:23 IST), no edge function traffic, logins clean, 9 `app_kv` uploads (no loop), no new orders; health advisor empty, security advisor still only the standing function warnings; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 22 transfers await verification (none older than 7 days). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 15 Dec 2026, 06:22 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~310 requests): no 4xx/5xx, no database errors, no edge function traffic, logins clean, 1 new order; health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, open `order_experts` → active experts, `person_key`, closeAt); 22 transfers await verification (none older than 7 days). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 15 Dec 2026, 03:22 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~5.9k requests): no 4xx/5xx, no database errors, edge functions all 200, logins clean, 64 `app_kv` uploads — 62 were one 35-second burst from a management login right after sign-in (01:34 IST) re-saving unchanged keys once, not a loop; SQL 52 would skip these — 9 new orders; health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, open `order_experts` → active experts, `person_key`, closeAt); 22 transfers await verification (none older than 7 days). Live version.txt = repo (b1797266693513). SQL 52 still waits for the owner.

## 15 Dec 2026, 00:23 IST · automatic check (window 21:22–00:22 IST)
Healthy (~22.6k requests): no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied), 19 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, open `order_experts` → active experts, `person_key`, closeAt); 22 transfers await verification (none older than 7 days). Live version.txt = repo (b1797266693513, today's pool-search + status-filter builds, no new errors). SQL 52 still waits for the owner.

## 14 Dec 2026, 21:22 IST · automatic check (window 18:22–21:22 IST)
Healthy (~23.9k requests): no 5xx, no database errors, edge functions (push-send) all 200, logins clean, only 12 × 404 `rpc/set_portal_done` from three logins (SQL 59 not applied), 22 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 22 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 14 Dec 2026, 18:22 IST · automatic check (window 15:22–18:22 IST)
Healthy (~23.4k requests): no 5xx, no database errors, no edge function errors, logins clean, only 5 × 404 `rpc/set_portal_done` from two logins (SQL 59 not applied), 35 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 21 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 14 Dec 2026, 15:22 IST · automatic check (window 12:22–15:22 IST)
Healthy (~21k requests): no 5xx, no database errors, edge functions (push-send) all 200, logins clean, only 3 × 404 `rpc/set_portal_done` from two logins (SQL 59 not applied), 16 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 21 transfers await verification (none older than 7 days). Production deploy = repo HEAD (Vercel success; version b1797101958335). SQL 52 still waits for the owner.

## 14 Dec 2026, 12:22 IST · automatic check (window 09:22–12:22 IST)
Healthy (~13.1k requests): no 5xx, no database errors, edge functions all 200, logins clean, only 3 × 404 `rpc/set_portal_done` from one login (SQL 59 not applied), 36 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 21 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 14 Dec 2026, 09:22 IST · automatic check (window 06:22–09:22 IST)
Healthy (quiet morning, ~4.7k requests): no 4xx/5xx at all, no database errors, edge functions all 200, logins clean (token refreshes only), only 4 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 21 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 14 Dec 2026, 06:23 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~2k requests): only 1 refresh-token-not-found 400 (noise); no 5xx, no database errors, edge functions (admin-users) all 200, health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 21 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 14 Dec 2026, 03:23 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~2.5k requests): no 4xx/5xx, no database errors, no edge function traffic, logins clean, no `app_kv` writes; health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 21 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 14 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~18.9k requests): no 5xx, only database error was the previous check's own probe (21:23 IST), edge functions (admin-users) all 200, logins clean, only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied), 17 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 20 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 13 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~17.3k requests): no 5xx, no database errors, edge functions all 200, logins clean (1 expired-session 403, noise), only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied), 6 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 20 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 13 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~21.9k requests): no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied), 38 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 20 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 13 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~21k requests): no 5xx, no database errors, edge functions (admin-users) all 200, only 2 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 12 wrong-password 400s from one IP in 13 min (13:05–13:18 IST, noise); 22 `app_kv` uploads (no loop); health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 20 transfers await verification (none older than 7 days). Production deploy = repo HEAD (version b1797101958335). SQL 52 still waits for the owner.

## 13 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~5.4k requests): no 4xx/5xx, no database errors, edge functions (admin-users) all 200, logins clean (token refreshes only), only 5 `app_kv` uploads, health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 17 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 13 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (very quiet, ~480 requests): only 1 × 404 `rpc/set_portal_done` (SQL 59 not applied); no 5xx, no database errors, no edge function traffic, logins clean (4 token refreshes), health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `order_experts` → active experts, `person_key`, closeAt); 16 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner.

## 13 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~670 requests): no 4xx/5xx, no `app_kv` re-upload loop, only database error was the previous check's own probe (03:22 IST), edge functions (admin-users) all 200, logins clean, health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links incl. `order_experts` → active experts on open CRM orders, `person_key`, closeAt); 16 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still waits for the owner (not retried: its test was blocked twice by the approval prompt).

## 13 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (~7.5k requests, quiet after 02:35 IST): no 4xx/5xx at all, no database errors or crashes, only 5 `app_kv` uploads (the 22:07–22:41 IST `puttur` re-upload loop has not come back), edge functions (admin-users) all 200, logins clean, health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, open-order expert links, `person_key`, closeAt); 16 transfers await verification (none older than 7 days). Live version.txt = repo (b1797101958335). SQL 52 still not applied: its rolled-back test (inside a DO block that always raises, so nothing could persist) again hit the connector approval prompt with nobody to answer — still needs the owner to run `supabase/52_kv_skip_same.sql`.

## 13 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
**Checked**: API errors (~30.5k requests), database errors, edge functions (all 200), logins, advisors (health empty, security unchanged).
The runbook data checks were **not run**: the Supabase SQL tool started asking for an approval nobody was there to give, so this run stopped using it.
**Found — database crashed and restarted twice**: 22:09–22:13 IST and 22:38–22:42 IST ("database system was not properly shut down;
automatic recovery in progress", no error before it). ~4 minutes each of 520/521/503 for everyone signed in (86 × 5xx, 4 users seen);
recovery replayed the log, so committed saves are kept; apps retried their reads/saves. Cause (same pattern as the 24 Nov crash):
the management login **muneez** re-uploaded the whole **1.8 MB `app_kv.puttur`** ~70 times between 22:07 and 22:41 IST (37 uploads in
the 15 min before the first crash, 34 before the second, 2–3 s each), almost all **byte-for-byte the same value**. Each one is
downloaded first, merged, written, and copied twice into `activity_log` (118 MB of `app_kv` audit copies in 24 h); `activity_log` is now
**11 GB of the 11 GB database**. In the current app any change to the `puttur` object reference (here while editing mktCloud /
mktPuttur) re-sends `puttur` even when nothing in it changed. Other: 3 × 404 `rpc/set_portal_done` (SQL 59 not applied), 7 wrong-password
400s from one IP (22:06 IST) and 1 × 401 — noise.
**Fixed**: `supabase/live.js` (build b1797101958335) — the `puttur` save now compares the merged value with the server's (key order
ignored) and skips the upload when nothing changed; real changes upload as before (tested with a mocked client: identical value → 0
uploads, changed ad → 1 upload with the new value; app loads with no console errors). Staff pick it up on the reload prompt.
**Prepared, not applied**: `supabase/52_kv_skip_same.sql` (moved from docs/pending-sql) — server-side guard that ignores an `app_kv`
save whose value is unchanged (no new row version, no audit copy, no realtime event; the save still returns OK). Its rolled-back test as
muneez could not run (approval prompt unanswered), so per the runbook it was not applied.
**Needs the owner**
1. Run `supabase/52_kv_skip_same.sql` in the SQL Editor (protects against old tabs that don't have the app fix yet).
2. Ask muneez to reload the CRM (close old tabs) so the new build is used.
3. `activity_log` (11 GB, mostly identical `app_kv.puttur` copies) and the database compute size: same decision as 25 Nov — if crashes
   continue, check Supabase → Reports → Memory around 22:09 / 22:38 IST and consider a bigger compute size.

## 12 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~16k requests): only 7 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 45 wrong-password 400s from two IPs (39 from one IP 19:46–19:59 IST with no successful sign-in, 6 from another at 20:20 IST after it had signed in fine; referer localhost:3000 — user mistakes, no lockout needed) plus 1 refresh-token-not-found (noise); no 5xx, only database error was the previous check's own probe (18:23 IST), edge functions (admin-users) all 200, health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, expert links, `person_key`, closeAt); 16 transfers await verification (none older than 7 days). Live version.txt = repo (b1797070248839).

## 12 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~36k requests): only 11 × 404 `rpc/set_portal_done` (SQL 59 not applied), 5 wrong-password 400s from one IP (17:10–17:46 IST) and 1 refresh-token EOF (noise); no 5xx, no database errors, edge functions (admin-users) all 200, health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, expert links, `person_key`, closeAt); 16 transfers await verification (none older than 7 days). Live version.txt = repo (b1797070248839).

## 12 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~39k requests): only 6 × 404 `rpc/set_portal_done` (SQL 59 not applied), 11 wrong-password 400s from one IP over 13 min (14:06–14:19 IST, one user, no lockout pattern) and 1 expired refresh token (noise); no 5xx, no database errors, edge functions (admin-users) all 200, health advisor empty, security advisor unchanged; data checks all clean (status/`tst`, expert links, `person_key`, closeAt); 16 transfers await verification (none older than 7 days). Live version.txt not checked (Vercel checkpoint); repo b1797069076105.

## 12 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~22.6k requests): only 6 × 404 `rpc/set_portal_done` (SQL 59 not applied) and 7 wrong-password 400s from one IP in 6 min (10:12–10:18 IST, referer localhost:3000 — a local copy, not a lockout pattern; noise); no 5xx, only database error was the 50/61 rolled-back test, edge functions (admin-users) all 200, health advisor empty, security advisor unchanged apart from the new SQL 50 trigger function in the existing SECURITY DEFINER list; data checks all clean — SQL 60/61 cleared the stale `tst` orders and the FATHIMA.HANA link; 16 transfers await verification (none older than 7 days). Live version.txt = repo (b1796821157323).

## 12 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~2.8k requests): only 8 × 401 in one second for the Puttur manager (07:25 IST, token refreshed the same second — noise); no 5xx, only database error was the previous check's own probe (06:23 IST), edge functions quiet, logins clean, health advisor empty (security advisor unchanged); data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 16 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 12 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~640 requests, no 4xx/5xx, no database errors, no edge function calls, logins clean, health advisor empty); data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 16 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 12 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~1.3k requests, no 4xx/5xx; only database error was the previous check's own probe at 00:23 IST; edge functions quiet, logins clean, health advisor empty); data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 16 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 12 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~36.6k requests): only 2 × 404 `rpc/set_portal_done` (SQL 59 probe), 1 refused `set_task_status` click and 1 × 400 proof signed-URL (one-offs); no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 16 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 11 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~18.4k requests): only 3 × 404 `rpc/set_portal_done` (SQL 59 probe); no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 16 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 11 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~32.9k requests): only 2 × 404 `rpc/set_portal_done` (SQL 59 probe); no 5xx, no database errors (only slow-query plans from the previous check's own SQL), edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 16 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 11 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~38k requests): only 3 × 404 `rpc/set_portal_done` (SQL 59 probe) and one 1-second burst of 8 × 503 on reads for one user (15:07:51 IST; next requests 200 — edge blip, noise); no 5xx from the app, no database errors, edge functions all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 16 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 11 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~24k requests): only 3 × 404 `rpc/set_portal_done` (SQL 59 probe) and 1 realtime pool reconnect (noise); no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 14 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 11 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~2.4k requests, only 1 wrong-password 400 (noise); no 5xx, no database errors, edge functions (admin-users) all 200, health advisor empty); data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 7 transfers await verification (none older than 7 days). Live version.txt not checked (proxy).

## 11 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~1.9k requests, no 4xx/5xx, no database errors, edge functions all 200, logins clean, health advisor empty); data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 7 transfers entered in the last day await verification. Live version.txt not checked (proxy).

## 11 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~3.7k requests, no 4xx/5xx, no database errors, edge functions (admin-users) all 200, logins clean, health advisor empty); data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 6 transfers entered 10 Dec await verification. Live version.txt not checked (proxy).

## 11 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~22.6k requests): only 3 × 404 `rpc/set_portal_done` (SQL 59 probe); no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 6 transfers entered 10 Dec (SHO, DIGAMMA) await verification. Live version.txt not checked (proxy).

## 10 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~19.9k requests): only 1 × 404 `rpc/set_portal_done` (SQL 59 probe) and one 3-second burst of 21 × 522 on reads (20:46:56–59 IST, 3 users; next requests 200 — network/edge blip, noise); no 5xx from the app, no database errors, edge functions all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 6 transfers entered today (SHO, DIGAMMA) await verification. Live version.txt not checked (proxy).

## 10 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy (~30.4k requests): only 2 × 404 `rpc/set_portal_done` (SQL 59 probe) and 1 × `set_task_status` 400 (shannon, 17:31 IST, known stale `tst`); no 5xx, no database errors, edge functions all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 6 transfers entered today await verification.

## 10 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~34.4k requests): only 3 × 404 `rpc/set_portal_done` (SQL 59 probe) and 1 refresh-token 400 (noise); no 5xx, no database errors, edge functions clean, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 6 transfers entered today (SHO, DIGAMMA) await verification. Live version.txt not checked (proxy).

## 10 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~26.4k requests): only 3 × 404 `rpc/set_portal_done` (SQL 59 probe) and 1 refresh-token 400 (noise); no 5xx, no database errors, edge functions all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 4 transfers entered today await verification.

## 10 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~1.6k requests): only 1 × 400 `set_task_status` (shannon, 08:18 IST, "Pick which service…" = known stale `tst`, fixed by pending SQL 60); no 5xx, no app database errors, logins clean, health advisor empty; data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA, 2 IOTA transfers (dated 5/14 Nov, entered 9 Dec) awaiting verification.

## 10 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~235 requests, no 4xx/5xx, no database errors, logins clean, health advisor empty); data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA.

## 10 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~740 requests, no 4xx/5xx, no database errors, logins clean, health advisor empty); data checks clean except the known items — SQL 59 and 60 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA.

## 10 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~34k requests): only 4 × 404 `rpc/set_portal_done` (SQL 59 probe), 4 × `set_task_status` 400 (shannon, 21:46 and 23:14 IST; her saves on those orders went through moments later — one-off clicks) and 1 token 400 (noise); no 5xx, no database errors, edge functions all 200, health advisor empty; data checks clean except the known items — SQL 60 and 59 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA; 2 IOTA transfers dated 5 and 14 Nov were only entered today (20:42 IST) and await verification, not stale.

## 9 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~36.3k requests): only 6 × 404 `rpc/set_portal_done` (SQL 59 probe) and 2 refresh-token 400s (noise); no 5xx, no database errors, edge functions (admin-users) all 200, health advisor empty; data checks clean except the known items — SQL 60 and 59 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA.

## 9 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy apart from one short platform stall (~68k requests). **17:20–17:23 IST:** the database stalled for about 3 minutes — plain id-only list reads took 13–19 s, statement timeouts, PostgREST "Timed out acquiring connection from connection pool" (PGRST003), ~28 × 504 on reads, 1 × 500 + 1 × 504 on an `app_kv` save (nuha.skilleaze, Puttur consultant; later `puttur` saves went through, last at 18:14 IST), ~8 auth `/user` / token 500/504s. It coincided with Supabase applying a config change (`wal_compression` reload by SIGHUP at 17:23 and 17:31 IST) and slow checkpoints; it cleared by itself at 17:24 with no error messages from app code → platform-side, nothing to fix in the app or SQL. Otherwise: only 4 × 404 `rpc/set_portal_done` (SQL 59 probe), no new database error messages, edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean (status 0, single-service tst 0, closed without closeAt 0, old pending transfers 0, missing expert links 0, HR key mismatches 0) except the known items — SQL 60 and SQL 59 not applied (stale `tst` on WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516), SAN-1794807224485 linked to inactive FATHIMA.HANA. Owner: if the stall repeats, check Supabase → Reports (CPU / disk IO) for the instance size. Live version.txt not checked (proxy).

## 9 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~37.2k requests): only 6 × 404 `rpc/set_portal_done` (one user, SQL 59 probe), 1 × 401 and 1 wrong-password 400 (noise); no 5xx, no app database errors (1 "invalid input syntax for type json" was the previous check's own query via mgmt-api), edge functions all 200, logins clean, advisors unchanged (health empty); data checks clean except the known items — SQL 60 and SQL 59 not applied (WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516 keep stale `tst`; no refusals this window), SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 9 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy (~45.7k requests): only 6 × 404 `rpc/set_portal_done` = SQL 59 probe, 2 wrong-password/refresh-token 400s and 1 realtime 522 (noise); no 5xx, no app database errors (1 "operator is not unique" at 10:35 IST was a dev query via mgmt-api), edge functions all 200, logins clean, advisors unchanged (health empty); data checks clean except the known items — SQL 60 (supersedes 53) not applied, so WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516 keep stale `tst` (no refusals this window); SQL 59 not applied; SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 9 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (~5.3k requests): no 4xx/5xx, no database errors (checkpoints/cron only), edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 53 not applied (WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516 stale `tst`), SQL 59 not applied, SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 9 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~180 log lines): no 4xx/5xx, no database errors, edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 53 not applied (WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516 stale `tst`), SQL 59 not applied, SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 9 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~1.3k requests): no 4xx/5xx, no database errors (checkpoints/cron only), edge functions (admin-users) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 53 not applied (WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516 stale `tst`), SQL 59 not applied, SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 9 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~20.9k requests): only 2 × 404 `rpc/set_portal_done` = SQL 59 probe; no 5xx, no database errors, edge functions (admin-users) all 200, logins clean (1 refresh-token "unexpected EOF", noise), health advisor empty; data checks clean except the known items — SQL 53 not applied (WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516 stale `tst`), SQL 59 not applied, SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 8 Dec 2026, 21:25 IST · automatic check (window 18:22–21:23 IST)
Healthy (~27k requests): only 3 × 404 `rpc/set_portal_done` (rafa 2, alpha 1) = SQL 59 probe, and 2 × `set_task_status` 400 "Balance not received yet. Share draft only" (hafsath.muyeena, 19:30 IST) = the payment rule working as intended; no 5xx, no database errors, edge functions (admin-users, push-send) all 200, logins clean, health advisor empty; data checks clean except the known items — SQL 53 not applied (WAU-1793944796085, SIGMA-1794924415055, DJANDJA-1796104519945, DIGAMMA-1796222617516 stale `tst`), SQL 59 not applied, SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 8 Dec 2026, 18:25 IST · automatic check (window 15:22–18:23 IST)
Healthy apart from known items (~46.6k requests): 10 × 404 `rpc/set_portal_done` (fathimath.shireena 7, rafa 2, digamma 1) = the app's SQL 59 probe, expected until SQL 59 is applied; 6 × `set_task_status` 400 "Pick which service" (shannon, 17:17–17:25 IST) = the known SQL 53 stale-`tst` problem (still WAU-1793944796085, DJANDJA-1796104519945, DIGAMMA-1796222617516, SIGMA-1794924415055; needs the owner); no 5xx, no other database errors, edge functions (admin-users, push-send) all 200, logins clean, health advisor empty; data checks clean (status, single-service tst, closed without closeAt, old pending transfers, missing expert links, HR keys all 0) except SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 8 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Healthy (~45k requests): only 2 × 404 `rpc/set_portal_done` (rafa, 12:32 and 13:45 IST) = the app's built-in SQL 59 probe (`portalReady`), expected until SQL 59 is applied; no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, advisors unchanged (health empty); data checks clean except the known items — SQL 53 still not applied (WAU-1793944796085, DJANDJA-1796104519945, DIGAMMA-1796222617516, SIGMA-1794924415055 stale `tst`; needs the owner), SQL 59 not applied yet, and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 8 Dec 2026, 12:25 IST · automatic check (window 09:22–12:23 IST)
Healthy (~42k requests): only 1 wrong-password 400 (noise); no 5xx, no database errors, edge functions (admin-users) all 200, logins clean, advisors unchanged (health empty); data checks clean except the known items — SQL 53 still not applied (WAU-1793944796085, DJANDJA-1796104519945, DIGAMMA-1796222617516, SIGMA-1794924415055 stale `tst`; no refusals this window; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 8 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Mostly healthy (~5k requests): no 5xx, no new database error messages, edge functions all 200, logins clean (1 wrong password, noise), advisors unchanged (health empty). **Still needs the owner — SQL 53:** 2 × `set_task_status` 400 "Pick which service of this order you are updating" (shannon 06:29 IST, sazna 07:48 IST) — the known stale-`tst` cause. Tried the forced-rollback `53_test.sql` again; the Supabase connector again asked an approval nobody was there to give (timed out after 180 s, nothing ran, nothing applied). Owner: run `docs/pending-sql/53_test.sql` (expect "TEST RESULTS" with no FAIL lines), then `53_prune_removed_service_status.sql` in the SQL Editor. Data checks: status 0, single-service tst 0, closed without closeAt 0, old pending transfers 0, missing expert links 0, HR key mismatches 0; stale `tst` still on WAU-1793944796085, DJANDJA-1796104519945, DIGAMMA-1796222617516, SIGMA-1794924415055; SAN-1794807224485 still linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 8 Dec 2026, 06:25 IST · automatic check (window 03:22–06:23 IST)
Healthy (quiet night, ~900 requests): no 4xx/5xx at all, no database errors (one "column h.created_by does not exist" at 03:23 IST was the previous health check's own query), edge functions (admin-users) all 200, logins clean, advisors unchanged (health empty); data checks clean except the known items — SQL 53 still not applied (WAU-1793944796085, DJANDJA-1796104519945, DIGAMMA-1796222617516, SIGMA-1794924415055 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 8 Dec 2026, 03:25 IST · automatic check (window 00:22–03:23 IST)
Healthy (quiet night, ~1.7k requests): no 4xx/5xx, no database errors, no edge function calls, logins clean, advisors unchanged (health empty); data checks clean except the known items — SQL 53 still not applied (WAU-1793944796085, DJANDJA-1796104519945, DIGAMMA-1796222617516, SIGMA-1794924415055 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 8 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~32.6k requests): no 4xx/5xx at all, no database errors (checkpoints/cron only), edge functions (admin-users) all 200, logins clean, advisors unchanged (health empty); data checks clean except the known items — SQL 53 still not applied (WAU-1793944796085, DJANDJA-1796104519945, DIGAMMA-1796222617516, SIGMA-1794924415055 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 7 Dec 2026, 21:25 IST · automatic check (window 18:22–21:23 IST)
Mostly healthy (~77k requests). **Database restarted unexpectedly at 19:03 IST:** Postgres logged "database system was interrupted; last known up at 18:55 IST … not properly shut down; automatic recovery in progress" and was back in about a minute; for 19:03–19:04 IST every logged-in app got 5xx (~180 × 503/520/521/522/525 for 7 users plus 12 × FATAL "not accepting connections"). No saves were lost: the 5 refused writes (app_kv × 3, patch_extra × 2 — munavvir, ishfa, dhiya) were retried by the apps and succeeded by 19:04 IST; health advisor empty. Platform event, nothing to fix in the app or database; if it happens again, owner should check Supabase → Reports (memory/CPU) for this project. Otherwise: 1 × `set_task_status` "Pick which service" (hafsath.muyeena, 19:26 IST) = the known SQL 53 problem; 1 × "column actor does not exist" was the previous health-check's own query; edge functions (admin-users) all 200; logins clean; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints, RLS initplan/duplicate index perf lints). Data checks: status 0, single-service tst 0, closed without closeAt 0, old pending transfers 0, missing expert links 0, HR key mismatches 0; still waiting on the owner — SQL 53 not applied (stale `tst` on WAU-1793944796085, DJANDJA-1796104519945, DIGAMMA-1796222617516, SIGMA-1794924415055) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 7 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
**Needs the owner — SQL 53 now blocks a 4th order:** expert shannon got 9 × `set_task_status` 400 "Pick which service of this order you are updating" on DIGAMMA-1796222617516 (16:13–17:23 IST). activity_log: digamma took LinkedIn off the order at 15:29 IST today, but `extra.tst` still holds `linkedin: PENDING`, so the order stays a combined order on the server and her CV status saves are refused — the same root cause as SIGMA-1794924415055, DJANDJA-1796104519945, WAU-1793944796085. Added DIGAMMA-1796222617516 to the repair list in `docs/pending-sql/53_prune_removed_service_status.sql` and to `53_test.sql` (new test H: shannon moves her CV after the repair). The forced-rollback test again stopped at the Supabase connector's approval question (timed out after 180 s, nothing ran), so nothing was applied and the HR-key / missing-expert-link checks could not be run this time. Owner: run `docs/pending-sql/53_test.sql` (expect "TEST RESULTS" with no FAIL lines), then `53_prune_removed_service_status.sql` in the SQL Editor.
Otherwise healthy (~77k requests): no new database error messages; one 503 (storage photos list, munavvir, 15:31 IST) and one 401 (nuha, expired token) are noise; edge functions (admin-users) all 200; logins clean; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks: status 0, single-service tst 0, closed without closeAt 0, old pending transfers 0; SAN-1794807224485 still linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 7 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
~62k requests, no 5xx. **Fixed (app, build b1796637287017):** expert ayishath.shifa kept trying to move PUT-1796447755906 (4 × `patch_extra` 403 "not open to your login" + 1 × `set_task_status` "not assigned to you", 12:47–12:50 IST; also 1 + 1 in the previous window). Root cause: the order was moved from AYISHATH SHIFA to RILWANA on 5 Dec 12:25 IST (activity_log); RLS then hides it from her, and the short refresh (`loadDelta`) never removes rows that went out of view, so a device left open kept the old copy showing her as the expert, and every refused save restored that stale copy. New `dropUnseen(ids)` in `src/app.html`: after a refused order save (`livePush` denied) or a "not assigned / not open to your login" status refusal (`setSt`), it checks (signed-in session of the same login only) which of those orders the server still returns and removes the unreadable ones from the device with a toast. No database change; no data changed. Tested in preview (headless Chrome): unreadable order removed, readable one kept, nothing removed without a session, no console errors; expert queue renders. Other database errors were health-check/dev queries (06:53–06:54 UTC check queries; 08:37 UTC "column agent does not exist" not from the API). Edge functions all 200, logins clean, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy). Ayishath must reload once (or accept the update prompt) for the fix to reach her device.

## 7 Dec 2026, 12:25 IST · automatic check (window 09:22–12:23 IST)
Healthy (~56k requests): one isolated 503 (transfers list, 10 s gateway timeout at 11:36 IST, no database error, next sync fine) is noise; 1 × `set_task_status` "not assigned to you" and 1 × `patch_extra` refusal (expert ayishath.shifa on RILWANA's PUT-1796447755906, self-healed) — one-off; no other database errors, edge functions/logins clean, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 7 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (quiet morning, ~2.2k requests): only 1 wrong-password 400 (noise); no 5xx, no database errors, edge functions (admin-users) all 200, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 7 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~560 requests): no 4xx/5xx at all, no database errors, no edge function calls/errors, logins clean, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 7 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~3.3k requests): no 4xx/5xx at all, no database errors, no edge function or login errors, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 7 Dec 2026, 00:25 IST · automatic check (window 21:22–00:23 IST)
Healthy (~14.3k requests): no 4xx/5xx at all, no database errors, edge functions clean, one refresh-token "unexpected EOF" (single, noise), advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 6 Dec 2026, 21:25 IST · automatic check (window 18:22–21:23 IST)
Healthy (~6.6k requests): no 5xx; only 1 × `set_task_status` 400 "Pick which service of this order you are updating" (20:38 IST) — the known SQL 53 cause; no other database errors (two "column does not exist" at 18:23 IST were the previous health check's own queries), logins and edge functions (admin-users) clean, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 6 Dec 2026, 18:25 IST · automatic check (window 15:22–18:23 IST)
Healthy (~6.8k requests): no 5xx; only 2 × `set_task_status` 400 "Pick which service of this order you are updating" (16:48 and 17:07 IST) — the known SQL 53 cause; no other database errors, logins and edge functions (admin-users) clean, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 6 Dec 2026, 15:25 IST · automatic check (window 12:22–15:23 IST)
Healthy (~13.7k requests): no 4xx/5xx at all (only websocket upgrades), no database errors, no auth or edge function errors, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 6 Dec 2026, 12:25 IST · automatic check (window 09:22–12:23 IST)
Healthy (~4.8k requests): no 5xx; one expired-token burst (8 REST 401s at 10:13 IST, one user, refreshed fine) is noise; no database errors, logins and edge functions clean, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 6 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy (quiet morning, ~1.2k requests): no 4xx/5xx at all, no database errors, logins and edge functions (admin-users) clean, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 6 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Healthy (quiet night, ~1.4k requests): no 4xx/5xx at all, no database errors, logins and edge functions clean, advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 6 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy (quiet night, ~1.6k requests): only 1 wrong-password 400 (noise); no 5xx, no database errors, no edge function errors; advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 6 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy (~17.4k requests): no 5xx; only 3 × `set_task_status` "This order is not assigned to you" (22:38 IST, one user) and one expired-token pair (2 × 401 at 21:37 IST, refreshed fine) — noise; no other database errors; logins/edge functions clean; advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 stale `tst`; needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 5 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy (~24.7k requests): no 4xx/5xx at all, no database errors, edge functions 200, one refresh-token "unexpected EOF" (single, noise), advisors unchanged; data checks clean except the known items — SQL 53 still not applied (DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 keep a removed service's status in `tst`; test not retried, needs the owner) and SAN-1794807224485 linked to inactive FATHIMA.HANA. Live version.txt not checked (proxy).

## 5 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
**Still open — needs the owner (no change):** SQL 53 not applied; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy (~28.3k requests): no 5xx; one user had expired-token bursts (9 × 403 `/auth/v1/user` + 8 × 401 profiles at 15:31 and 17:03 IST), refreshed fine — noise; 3 wrong-password attempts + 1 missing refresh token at 16:40 IST (one-off); no database errors; edge functions all 200; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 5 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
**Still open — needs the owner (no change):** SQL 53 not applied; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy (~29.3k requests): no 5xx; zeenath had two expired-token bursts (13 × 403 `/auth/v1/user` + 401 profiles at 13:07 and 14:10 IST), each followed by a normal sign-in — noise; 3 wrong-password attempts from two IPs (one-off); no database errors; edge functions (admin-users, push-send) all 200; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 5 Dec 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
**Still open — needs the owner (no change):** SQL 53 not applied; the forced-rollback test (repair part of `docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy (~20.3k requests): no 5xx; one expired-token burst (8 REST 401s at 11:53 IST, refreshed fine) is noise; no database errors; logins/token refreshes clean; edge functions (admin-users, push-send) all 200; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 5 Dec 2026, 09:22 IST · automatic check (window 06:22–09:22 IST)
**Still open — needs the owner (no change):** SQL 53 not applied; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy (~4.9k requests): no 4xx/5xx at all; no database errors; logins/token refreshes clean; edge functions (admin-users) all 200; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 5 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
**Still open — needs the owner (no change):** SQL 53 not applied; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy (quiet night, ~1.4k requests): no 5xx; one `set_task_status` 400 "Pick which service of this order you are updating" at 03:53 IST (single, noise — likely one of the three stale-tst orders above); no other database errors; logins/edge functions clean; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 5 Dec 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
**Still open — needs the owner (no change):** SQL 53 not applied; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy (quiet night, ~1.8k requests): no 5xx; one `set_task_status` 400 "Pick which service of this order you are updating" at 03:01 IST (single, noise); no other database errors; logins/token refreshes all 200; edge functions all 200; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 5 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
**Still open — needs the owner (no change since 4 Dec 00:25):** SQL 53 not applied; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy: no 5xx in ~27.2k requests; 4 `set_task_status` refusals (2 × "not assigned to you" in 5 s, 2 × "Balance not received yet" — business rule) and one expired-token burst (REST 401s at 23:48 IST, refreshed fine) are noise; 1 wrong password + 1 missing refresh token are noise; no other database errors; edge functions all 200; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints, known performance lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 4 Dec 2026, 21:25 IST · automatic check (window 18:22–21:23 IST)
**Still open — needs the owner (no change since 00:25):** SQL 53 not applied; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy: no 5xx in ~25.1k requests; one expired-token burst (3 × `/auth/v1/user` 403 + 2 REST 401, 19:24 IST, one user, refreshed fine) and 1 wrong password are noise; no database errors; edge functions all 200; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). No repeat of the 17:09 database restart. Live version.txt not checked (proxy).

## 4 Dec 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
**New — for the owner (not fixable from here):** the database went down for ~2 minutes at **17:09–17:12 IST** and restarted on its own. Postgres stopped answering after its 17:06 checkpoint and came back at 17:11:48 with "database system was not properly shut down; automatic recovery in progress" → recovery finished cleanly in 0.3 s, ready 17:11:49; PostgREST/pgbouncer restarted with it; Realtime re-created its replication slot at 17:16. Users saw ~80 REST 521/522/525/503 errors (17:10:45–17:12:07, sync reads only; apps retried) plus one auth refresh 500 at 17:37 ("dial error … operation was canceled", single). No shutdown/OOM message in our logs, so the cause is on the Supabase side (host restart or the instance running out of memory). No app or SQL change can fix this; if it happens again, check Supabase dashboard → Reports → Memory/CPU around that time and consider a bigger compute size. Data checks after the restart are clean (no lost/odd rows).
**Still open — needs the owner (no change since 00:25):** SQL 53 not applied; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055, WAU-1793944796085 still `PENDING` with the removed service's status in `tst`.
Otherwise healthy: ~56k requests; 14 × `/auth/v1/user` 403 + REST 401s are expired tokens after wake, refreshed fine; 3 wrong passwords from one device (noise); edge functions all 200; no database errors besides the restart; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints; health advisors empty); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, HR key differences 0; one CHI transfer dated 22 Nov is pending but was entered today, not stale) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 4 Dec 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
**Still open — needs the owner (no change since 00:25):** SQL 53 not applied. The forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055 and WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy: no 5xx in ~35.7k requests; 7 × `/auth/v1/user` 403 + 16 × REST 401 in two bursts (12:51 and 14:22 IST) are expired tokens after wake, refreshed fine (noise); 1 storage list 400 (one call) is noise; no database errors; edge functions all 200; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 4 Dec 2026, 12:25 IST · automatic check (window 09:23–12:24 IST)
**Still open — needs the owner (no change since 00:25):** SQL 53 not applied. Read-only checks and advisors ran; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055 and WAU-1793944796085 still `PENDING` with the removed service's status in `tst`. Not notified again (same item).
Otherwise healthy, including the first ~20 min after build 1675880 (expert card moves all own services): no 5xx in ~37.4k requests; only 12 × 403/401 from one Windows Chrome 109 session's expired token, refreshed fine each time (noise); no database errors; edge functions all 200 (admin-users); advisors unchanged (search_path ×4, SECURITY DEFINER executable, known performance lints); data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 4 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
**Still open — needs the owner (no change since 00:25):** SQL 53 not applied. Read-only checks ran; the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055 and WAU-1793944796085 still `PENDING` with the removed service's status in `tst`; operations/management must move them for the experts until 53 runs. Not notified again (same item).
Otherwise healthy: no 4xx/5xx in ~3.2k requests; no database errors (only checkpoints/replication LOG lines); edge functions all 200 (admin-users); auth only logins and routine token refreshes/revocations; data checks clean (status 0, single-service tst 0, missing expert links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (three stale-tst orders above; SAN-1794807224485 inactive FATHIMA.HANA). Advisors not re-run (connector blocked after the approval timeout). Live version.txt not checked (proxy).

## 4 Dec 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
**Still open — needs the owner (no change since 00:25):** SQL 53 not applied. Read-only SQL ran fine this time, but the forced-rollback test (`docs/pending-sql/53_test.sql`) again stopped at the connector's approval question (timed out after 180 s, nothing ran). DJANDJA-1796104519945, SIGMA-1794924415055 and WAU-1793944796085 are still `PENDING` with the removed service's status in `tst`. Not notified again (same item as the last two runs).
Otherwise healthy: no 4xx/5xx in 758 requests (quiet night); no database or edge-function errors; auth only logins and routine token revocations; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints — known). Other data checks not run (connector blocked after the approval timeout). Live version.txt not checked (proxy).

## 4 Dec 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
**Still open — needs the owner:** SQL 53 not applied. The forced-rollback test (`docs/pending-sql/53_test.sql`) was sent again; the Supabase connector again asked for an approval nobody was there to give and timed out after 180 s, so nothing ran. The three stale-tst orders are unchanged (all still `PENDING`, `tst` holds the removed `linkedin`/`jobportal`): DJANDJA-1796104519945 (Sazna), SIGMA-1794924415055 (Hafsath), WAU-1793944796085. Until 53 runs, operations/management must move these for the experts.
Otherwise healthy: no 4xx/5xx in ~1.3k requests (quiet night); no edge-function errors (admin-users 200); auth only routine token refreshes; 2 database errors at 00:24 IST were the previous health check's own MCP queries (mgmt-api), not the app; advisors unchanged (search_path ×4, SECURITY DEFINER executable lints — known). Other data checks not run (connector blocked after the approval timeout). Live version.txt not checked (proxy).

## 4 Dec 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
**Found:** Sazna is blocked on **DJANDJA-1796104519945** — 4 × `set_task_status` 400 "Pick which service of this order you are updating" (00:07 IST). Same root cause as SIGMA-1794924415055: the agent took LinkedIn off the order on 3 Dec 16:17 IST (activity_log), but `extra.tst` still holds `linkedin: PENDING`, so the server treats it as a combined order while the app sends no service name. Stale-tst orders now: SIGMA-1794924415055, WAU-1793944796085, DJANDJA-1796104519945.
**Not fixed — blocked again:** the forced-rollback test of SQL 53 (now also repairs DJANDJA; tests as sazna, hafsath.muyeena and agent sampi) was sent, but the Supabase connector asked for an approval nobody was there to give and timed out, so nothing ran or was applied. Test block saved as `docs/pending-sql/53_test.sql`; `docs/pending-sql/53_prune_removed_service_status.sql` updated with the third order.
**For the owner:** run 53 (test block first, then the file) in a live session, or let this scheduled task's Supabase connector run SQL without asking. Until then operations/management can move DJANDJA-1796104519945 for Sazna (and SIGMA-1794924415055 for Hafsath).
Otherwise healthy: no 5xx in ~27.4k requests; 10 wrong passwords from one device (`localhost:3000`, 22:49–22:54 IST) and 2 outside MCP query errors are noise; no edge-function errors. Other data checks and advisors not run this time (connector blocked / advisors returned Bad Gateway). Live version.txt not checked (proxy).

## 3 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy: no 5xx in ~32.5k requests; 1 `set_task_status` 400 (one click, 19:33 IST) is noise; no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 3 Dec 2026, 18:25 IST · automatic check (window 15:23–18:24 IST)
Healthy: no 5xx in ~57.8k requests (first window after the "Cloud revenue = money received" build b1796299643950, no new errors); 8 × 403/401 from one expert's expired token on `localhost:3000` and 3 `set_task_status` refusals in 8 s (one expert, saved fine on the next try at 17:07 IST) are noise; no database/edge-function errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 3 Dec 2026, 15:25 IST · automatic check (window 12:23–15:23 IST)
Healthy: no 5xx in ~70.9k requests; 18 × 401/403 in one 13 s burst at 15:01 IST (one sales session's expired token after wake) and 6 × 401 at 14:38 IST (one expert's expired token) are noise; 1 `set_task_status` refusal ("Balance not received yet", business rule, one click) and 1 SQL error from an outside MCP query (not the app) are noise; no edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 3 Dec 2026, 12:25 IST · automatic check (window 09:23–12:24 IST)
Healthy: no 5xx in ~45.4k requests; 1 auth 400 wrong password (`localhost:3000`, 11:51 IST) is noise; no database/edge-function errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 3 Dec 2026, 09:25 IST · automatic check (window 06:23–09:23 IST)
Healthy: no 4xx/5xx in ~5.2k requests, no database/edge-function/login errors (only routine token refreshes), advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 3 Dec 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 4xx/5xx in ~1k requests (quiet night), no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 3 Dec 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
Healthy: no 4xx/5xx in ~1.8k requests (quiet night), no database/edge-function/login errors (only routine token refreshes), advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 3 Dec 2026, 00:25 IST · automatic check (window 21:23–00:23 IST)
Healthy: no 5xx in ~15.8k requests; 4 wrong passwords (two devices) and 1 stale refresh token (`localhost:3000`) are noise; no database/edge-function errors; advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 2 Dec 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy: no 4xx/5xx in ~31.4k requests, no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 2 Dec 2026, 18:25 IST · automatic check (window 15:23–18:23 IST)
Healthy: no 4xx/5xx in ~59.4k requests, no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 2 Dec 2026, 15:25 IST · automatic check (window 12:23–15:23 IST)
Healthy: no 5xx in ~56.2k requests; 1 auth 400 wrong password (`localhost:3000`, 12:32 IST) is noise; no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 2 Dec 2026, 12:25 IST · automatic check (window 09:23–12:23 IST)
Healthy: no 5xx in ~44.1k requests; 1 auth 400 (stale refresh token, 11:14 IST) is noise; no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 2 Dec 2026, 09:25 IST · automatic check (window 06:22–09:23 IST)
Healthy: no 4xx/5xx in ~4.1k requests, no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 2 Dec 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 5xx in ~770 requests (quiet night); 8 × 401 in one burst at 05:36 IST (one Mac Chrome session's delta sync on an expired token after wake) are noise; no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 2 Dec 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy: no 4xx/5xx in ~1.6k requests (quiet night), no database/edge-function/login errors (the 1 ERROR at 00:24 IST was the last check's own query), advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 2 Dec 2026, 00:25 IST · automatic check (window 21:23–00:25 IST)
Healthy: no 5xx in ~17.1k requests; 2 wrong passwords (two devices, one each) are noise; no database/edge-function errors; advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 1 Dec 2026, 21:25 IST · automatic check (window 18:23–21:23 IST)
Healthy: no 5xx in ~37.2k requests, only 1 one-off `set_task_status` 400 (hafsath.muyeena, 20:38 IST, between successful saves — the known SIGMA-1794924415055 stale-tst case); no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 1 Dec 2026, 18:25 IST · automatic check (window 15:23–18:24 IST)
Healthy: no 5xx in ~30.9k requests; 1 auth 403 expired token + 1 `admin-users` 401 (same `localhost:3000` session, 16:15 IST) are noise; no database/edge-function errors; advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 1 Dec 2026, 15:25 IST · automatic check (window 12:22–15:24 IST)
Healthy: no 4xx/5xx in ~29.6k requests, no database/edge-function errors (the 1 ERROR at 12:24 IST was the last check's own query; 1 auth 500 "context canceled" on a `localhost:3000` token refresh is a client abort), advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 1 Dec 2026, 12:25 IST · automatic check (window 09:24–12:24 IST)
Healthy: no 4xx/5xx in ~47.9k requests, no database/edge-function/login errors (the 1 ERROR at 09:23 IST was the last check's own query), advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 1 Dec 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy: no 4xx/5xx in ~2.7k requests, no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 1 Dec 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 4xx/5xx in ~1.4k requests (quiet night), no database/edge-function/login errors (the 2 ERRORs at 03:23 IST were the last check's own queries), advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 1 Dec 2026, 03:25 IST · automatic check (window 00:20–03:23 IST)
Healthy: no 4xx/5xx in ~2.1k requests (quiet night), no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 1 Dec 2026, 00:25 IST · automatic check (window 21:23–00:23 IST)
Healthy: no 5xx in ~31k requests, 1 4xx (stale refresh token, `localhost:3000` page) is noise; no database/edge-function/login errors; advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 30 Nov 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy: no 5xx from the database API in ~29.7k requests; 4 wrong passwords (one iPhone), 1 auth 502 + 1 auth 500 "unexpected EOF" on token refresh (client/network aborts) are noise; no database/edge-function errors; advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 30 Nov 2026, 18:25 IST · automatic check (window 15:23–18:23 IST)
Healthy: no 4xx/5xx in ~56.2k requests, no database/edge-function errors; 1 auth 500 "context canceled" (client abort) is noise; advisors unchanged; data checks clean (status 0, single-service tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 30 Nov 2026, 15:25 IST · automatic check (window 12:23–15:23 IST)
Healthy: no 5xx in ~81k requests; 8 4xx were noise (5 wrong passwords from one iPhone, 1 stale refresh token, 1 single `deleted_rows` 401, 1 admin password reset refused as too weak — user retry); 1 auth 500 "context canceled" (client abort) and 2 database errors from ad-hoc SQL (statement timeout, `ads` relation) — not app traffic; no edge-function errors; advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 30 Nov 2026, 12:25 IST · automatic check (window 09:22–12:22 IST)
Healthy: 1 4xx (stale refresh token, `localhost:3000` page) in ~90.6k requests, no 5xx/edge-function errors; 1 auth 500 "context canceled" (client aborted a token refresh, retried fine) and 2 database errors from ad-hoc SQL (not via the API — no matching 4xx) are noise; advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 30 Nov 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Healthy: no 4xx/5xx in ~3k requests, no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 30 Nov 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 4xx/5xx in ~350 requests (quiet night), no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 30 Nov 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
Healthy: no 4xx/5xx in ~1.5k requests (quiet night), no database/edge-function/login errors (the 1 ERROR at 00:24 IST was the last check's own query), advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). Live version.txt not checked (proxy).

## 30 Nov 2026, 00:25 IST · automatic check (window 21:23–00:23 IST)
Healthy: no 5xx in ~18.9k requests, only 1 one-off `set_task_status` 400 (hafsath.muyeena, 23:27 IST — the known SIGMA-1794924415055 stale-tst case); no database/edge-function/login errors, advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA). ETA-1793816841104 is now CLOSED with `order_experts` matching — dropped from the list. Live version.txt not checked (proxy).

## 29 Nov 2026, 21:25 IST · automatic check (window 18:23–21:23 IST)
Healthy: 1 4xx (one wrong password) in ~21.5k requests, no 5xx/database/edge-function errors, advisors unchanged; data checks clean (status 0, tst 0, missing links 0, closed without closeAt 0, old pending transfers 0, HR key differences 0) except the known items (SIGMA-1794924415055 / WAU-1793944796085 stale tst — SQL 53 pending for the owner; SAN-1794807224485 inactive FATHIMA.HANA; ETA-1793816841104 expert vs wx.cv). Live version.txt not checked (proxy).

## 29 Nov 2026, 18:25 IST · automatic check (window 15:23–18:23 IST)
Healthy: no 4xx/5xx in ~23k requests, no database/edge-function/login errors, advisors unchanged; data checks clean (status mismatch 0, single-service tst mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0) except the known items: SIGMA-1794924415055 still PENDING with stale LinkedIn in `extra.tst` (SQL 53 still pending for the owner), WAU-1793944796085 same stale key, SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (`expert` ALMISHA vs `wx.cv` SHIREENA). Live version.txt not checked (proxy).

## 29 Nov 2026, 15:25 IST · automatic check (window 12:23–15:23 IST)
Healthy: no 5xx in ~21k requests, only 1 stale refresh token (`localhost:3000` page) — noise; no database/edge-function/login errors, advisors unchanged; data checks clean (status mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0) except the known items: SIGMA-1794924415055 still PENDING with stale LinkedIn in `extra.tst` (SQL 53 still pending for the owner), WAU-1793944796085 same stale key, SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (`expert` ALMISHA vs `wx.cv` SHIREENA). Live version.txt not checked (proxy).

## 29 Nov 2026, 12:25 IST · automatic check (window 09:23–12:23 IST)
Healthy: no 4xx/5xx in ~12.7k requests, no database/edge-function/login errors (the 3 at 09:23 IST were the last check's own queries), advisors unchanged; data checks clean (status mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0) except the known items: SIGMA-1794924415055 still PENDING with stale LinkedIn in `extra.tst` (SQL 53 still pending for the owner), WAU-1793944796085 same stale key, SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (`expert` ALMISHA vs `wx.cv` SHIREENA). Live version.txt not checked (proxy).

## 29 Nov 2026, 09:25 IST · automatic check (window 06:23–09:23 IST)
Healthy: no 4xx/5xx in ~3.5k requests, no database/edge-function/login errors, advisors unchanged; data checks clean (status mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0) except the known items: SIGMA-1794924415055 still PENDING with stale LinkedIn in `extra.tst` (SQL 53 still pending for the owner), WAU-1793944796085 same stale key, SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (`expert` ALMISHA vs `wx.cv` SHIREENA). Live version.txt not checked (proxy).

## 29 Nov 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 4xx/5xx in ~3.6k requests (quiet night), no database/edge-function/login errors, advisors unchanged; data checks clean (status mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0) except the known items: SIGMA-1794924415055 still PENDING with stale LinkedIn in `extra.tst` (SQL 53 still pending for the owner), WAU-1793944796085 same stale key, SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (`expert` ALMISHA vs `wx.cv` SHIREENA). Live version.txt not checked (proxy).

## 29 Nov 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
Healthy: no 4xx/5xx in ~3.8k requests (quiet night), no database/edge-function/login errors, advisors unchanged; data checks clean (status mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0) except the known items: SIGMA-1794924415055 still PENDING with stale LinkedIn in `extra.tst` (SQL 53 still pending for the owner), WAU-1793944796085 same stale key, SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (`expert` ALMISHA vs `wx.cv` SHIREENA). Live version.txt not checked (proxy).

## 29 Nov 2026, 00:25 IST · automatic check (window 21:23–00:23 IST)
Healthy: no 5xx in ~23.8k requests, only 1 weak-password rejection on a password change (`localhost:3000` page) — noise; no database/edge-function/login errors, advisors unchanged; data checks clean (status mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0) except the known items: SIGMA-1794924415055 still PENDING with stale LinkedIn in `extra.tst` (SQL 53 still pending for the owner), SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (Draft shared under `wx.cv` SHIREENA; `expert` still ALMISHA). Live version.txt not checked (proxy).

## 28 Nov 2026, 21:25 IST · automatic check (window 18:23–21:23 IST)
Healthy: no 4xx/5xx in ~16.5k requests, no database/edge-function/login errors, advisors unchanged; data checks clean (status mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0) except the known items: SIGMA-1794924415055 still stuck for Hafsath (stale LinkedIn in `extra.tst`; SQL 53 still pending for the owner — not retried, blocked twice by the connector approval prompt), WAU-1793944796085 same stale key, SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (now Draft shared under `wx.cv` SHIREENA; `expert` still ALMISHA). Live version.txt not checked (proxy).

## 28 Nov 2026, 18:25 IST · automatic check (window 15:23–18:23 IST)
Checked: ~61.7k API requests (no 4xx/5xx), database/edge-function/login logs (no errors — the 2 at 15:23 IST were the last check's own queries), advisors (unchanged), data checks (status mismatch 0, missing expert links 0, closed without closeAt 0, transfers pending > 7 days 0, HR key differences 0).
**Still open — SIGMA-1794924415055 (Hafsath) stuck at Draft shared** (overall PENDING, `extra.tst` still holds removed LinkedIn). Re-verified: only SIGMA-1794924415055 and WAU-1793944796085 carry a removed service's status. No new refusals in this window (she has stopped retrying).
**53 not tested/applied — blocked a second time.** The rollback-only test of `docs/pending-sql/53_prune_removed_service_status.sql` (repair + Hafsath saves SIGMA, Shireena saves LinkedIn on IOTA-1794075699382, agent BETA and Head of Ops remove a service, plain edit leaves tst alone; all inside one block that ends in a forced rollback) was sent, but the Supabase connector again asked for an interactive confirmation that nobody was there to give, so it timed out. Scheduled runs cannot run DDL/trigger tests while the connector asks for approval.
**For the owner:** either run 53 in a live session (the test block is ready to re-run), or allow the Supabase connector to run `execute_sql`/`apply_migration` without asking for this scheduled task. Until then ops/management can move SIGMA-1794924415055 for Hafsath. Known items unchanged: SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (CV `expert` ALMISHA vs `wx.cv` SHIREENA). Live version.txt not checked (proxy).

## 28 Nov 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
Checked: ~49.6k API requests, database/edge-function/login logs, advisors (unchanged), open-order status data.
**Found — expert stuck on SIGMA-1794924415055.** 8 refused `set_task_status` calls from hafsath.muyeena (13:49–14:18 IST): 2 × "Balance not received yet" (correct rule) and 6 × "Pick which service of this order you are updating". Root cause (proved by `activity_log`): agent SIGMA removed LinkedIn from this CV + LinkedIn order at 13:51 IST, but its entry stayed in the per-service status map (`extra.tst` = {cv: DRAFT SHARED, linkedin: PENDING}). The app now sees a CV-only order and sends no service name; the server still sees two services and refuses. The order is also stuck at Not started overall. Same stale key on WAU-1793944796085 (Job portal removed 6 Nov; overall status unaffected).
**Fix written, NOT applied:** `docs/pending-sql/53_prune_removed_service_status.sql` — a BEFORE UPDATE trigger (`trg_h_prune_tst`, runs after the guard, before keep-forward) keeps `extra.tst` to the services the order still has and recomputes the overall status (forward only), plus a one-time touch of those 2 orders. The rollback-only test run (expert save on the stuck order, normal combined save, agent and operations removing a service) could not run: the Supabase connector asked for an interactive confirmation that nobody was there to give, so nothing was executed or applied.
**For the owner:** run the test/apply of 53 in a live session (or paste the file into the SQL Editor after a quick look). Until then, Hafsath cannot move SIGMA-1794924415055 past Draft shared; ops/management can still set it. Known items unchanged: SAN-1794807224485 (inactive expert FATHIMA.HANA), ETA-1793816841104 (CV `expert` ALMISHA vs `wx.cv` SHIREENA). Other data checks not re-run this time (connector blocked after the confirmation timeout). Live version.txt not reachable from the sandbox (proxy).

## 28 Nov 2026, 12:25 IST · automatic check (window 09:23–12:23 IST)
Healthy: no 4xx/5xx in ~46.7k requests, no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign); PUT-1794637817317 `expert` ≠ `wx.cv` is the known non-defect. Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 28 Nov 2026, 09:25 IST · automatic check (window 06:23–09:23 IST)
Healthy: no 4xx/5xx in ~3.5k requests except 1 wrong password (`localhost:3000` page), no database/edge-function/login errors (1 function error was the last check's own query), advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign); PUT-1794637817317 / SIGMA-1794768910476 also show `expert` ≠ `wx.cv` but `order_experts` matches (copy of the LinkedIn expert / blank) — not a defect. Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 28 Nov 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 4xx/5xx (only 16 realtime connects — quiet night), no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 28 Nov 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
Healthy: no 5xx in ~2.7k requests (quiet night), only 1 one-off 401 from an expired token (01:35 IST); no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 28 Nov 2026, 00:25 IST · automatic check (window 21:23–00:23 IST)
Healthy: no 5xx in ~22.6k requests; only 3 wrong passwords, 1 stale refresh token, 1 one-off `set_task_status` 400 (hafsath.muyeena) and 1 one-off auth refresh timeout — noise; no database/edge-function errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). (The one HR key difference is Munavvir's 25 Nov manager punch fix for a consultant — expected.) Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 27 Nov 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy: no 4xx/5xx in ~21.9k requests except 6 one-off 401s from one expired token (18:54 IST), no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV still Not started, `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 27 Nov 2026, 18:25 IST · automatic check (window 15:23–18:23 IST)
Healthy: no 4xx/5xx in ~43.7k requests except 1 wrong password (`localhost:3000` page) and 3 one-off 401s from one expired token, no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV still Not started, `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 27 Nov 2026, 15:25 IST · automatic check (window 12:23–15:23 IST)
Healthy: no 4xx/5xx in ~41.8k requests except 1 wrong password, no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV still Not started, `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 27 Nov 2026, 12:25 IST · automatic check (window 09:23–12:23 IST)
Healthy: no 4xx/5xx in ~47.2k requests except 1 wrong password, no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV still Not started, `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 27 Nov 2026, 09:25 IST · automatic check (window 06:23–09:23 IST)
Healthy: no 4xx/5xx in ~1.4k requests (quiet morning), no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV still Not started, `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 27 Nov 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 4xx/5xx in ~230 requests (quiet night), no database/edge-function/login errors (1 subquery error was the last check's own query), advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV still Not started, `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 27 Nov 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
Healthy: no 4xx/5xx in ~2.7k requests (quiet night), no database/edge-function/login errors (1 column error was the last check's own query), advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV still Not started, `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 27 Nov 2026, 00:25 IST · automatic check (window 21:23–00:23 IST)
Healthy: no 4xx/5xx in ~20.7k requests, no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and ETA-1793816841104 (CV still Not started, `expert` ALMISHA vs `wx.cv` SHIREENA — still needs ops to reassign). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 26 Nov 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Mostly healthy: ~29k requests, 2 one-off 5xx (1 × `lookup_orders` statement timeout for muneeba at 19:26 IST — the same search runs in ~0.2 s now, 18 other calls fine; 1 × `hr_records` 555 upstream timeout for muneez at 19:48 IST), no other database/edge-function errors (1 column error was the last check's own query), logins fine (1 wrong password + 1 stale refresh token from a `localhost:3000` page — noise), advisors unchanged; data checks clean except the known SAN-1794807224485 (inactive expert FATHIMA.HANA) and **one new finding**: **ETA-1793816841104** has `expert` = ALMISHA but its CV task (`wx.cv` + `order_experts`) is FATHIMATH.SHIREENA. activity_log + edge logs: almisha claimed the CV at 10:55 IST (`claim_order`), then at 11:37 IST an old build in her browser replayed a save it had queued before the claim (refused twice at 10:40/10:54 IST) and that put `wx.cv` back to SHIREENA; her tab then kept getting refused until 11:40 IST. The current build already treats these refusals as final, so there is no code fix to make. I did not change the data because which expert should do it is an assignment call. CV is still Not started (LinkedIn is closed, by SHIREENA). **Needs ops**: reassign the CV on ETA-1793816841104 in Assign experts (to ALMISHA if she is doing it, or confirm SHIREENA). Live version.txt not reachable from the sandbox (proxy). Older owner items still open.

## 26 Nov 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy: no 5xx in ~47.7k requests, no database/edge-function errors, logins fine (3 weak-password refusals when creating a login, 1 wrong password, 1 one-off refresh timeout — noise), advisors unchanged; only 3 × `set_task_status` 400s for wau at 15:28 IST (the same mixed-login tab, before the 15:25 fix reached it); data checks clean except the known SAN-1794807224485 (open order on inactive expert FATHIMA.HANA). WAU has since entered one transfer today (t1795687698936, ₹2,970, pending) — owner to confirm it covers the 3 lost ones. Older owner items still open.

## 26 Nov 2026, 15:25 IST · automatic check (window 12:22–15:22 IST)
**Checked**: API errors (~56.8k requests, no 5xx), database errors, edge functions (no errors), logins (4 wrong passwords from a
`localhost:3000` page + 1 stale refresh token — noise), security advisors (unchanged), runbook data checks (clean except the known
SAN-1794807224485 on inactive expert FATHIMA.HANA). Live version.txt not checked (proxy).
**Found**: one Mac Chrome is used for both **wau** (agent) and **fathimath.ishfana** (expert). With a WAU tab still open, the other tab
signed in as the expert (14:37 IST); the browser shares one sign-in across tabs, so the WAU tab then sent its saves under the
expert's login. The database refused them correctly (6 × transfers RLS, 2 × orders RLS), and the app's refused-save self-heal then
**dropped them**: 3 WAU transfers (t1795684868767 at 14:51, t1795686515614 and t1795686537226 at 15:18 IST) and order
WAU-1795686690625 (15:21) were never saved. WAU re-entered one order (WAU-1795686804188, musthafa, ₹490) after signing back in;
**no WAU transfer exists after 24 Nov**. Also 3 × `set_task_status` refusals for wau at 14:37 (WAU tab trying expert work — same cause).
**Fixed** (`supabase/live.js`, build b1795686958224): every save / work-status change first checks that the browser's current sign-in
is still this tab's login. If another tab signed in as someone else, nothing is sent (changes stay in this login's on-device outbox and
save when that login signs in again) and the tab tells the person and reloads as the new login. Same-tab sign-in is unaffected.
Tested with a mocked client (same user saves; switched user sends nothing, not marked refused, tab reloads; same-tab sign-in no reload)
and both builds boot cleanly in headless Chrome.
**Needs the owner**: ask **WAU** to re-enter the 3 transfers from this afternoon (and check the second order), and to use one login per
browser (or a separate browser/profile for the expert login). Older items (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 26 Nov 2026, 12:25 IST · automatic check (window 09:23–12:23 IST)
Healthy: no 5xx in ~19.3k requests, no database/edge-function/login errors, advisors unchanged; only 10 × `order_experts` + 10 × `patch_extra` 403s for almisha on ETA-1793816841104 (10:40–11:40 IST, below threshold); data checks clean except the known SAN-1794807224485 (open order on inactive expert FATHIMA.HANA). Owner items from 25 Nov 12:25 (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 26 Nov 2026, 09:25 IST · automatic check (window 06:23–09:23 IST)
Healthy: no 4xx/5xx in ~2.2k requests except 1 wrong password, no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (open order on inactive expert FATHIMA.HANA). Live version.txt not reachable from the sandbox (proxy). Owner items from 12:25 (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 26 Nov 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 4xx/5xx in ~134 requests (quiet night), no database/edge-function/login errors, advisors unchanged; data checks clean except the known SAN-1794807224485 (open order on inactive expert FATHIMA.HANA) and Munavvir's manager-entered punch for Arifa (correct). Live version.txt not reachable from the sandbox (proxy). Owner items from 12:25 (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 26 Nov 2026, 03:25 IST · automatic check (window 00:22–03:22 IST)
Healthy: no 5xx in ~2.7k requests (quiet night), no database/edge-function/login errors, advisors unchanged; only 4 × `order_experts` + 4 × `patch_extra` 403s for the same expert as 00:25 (below threshold); data checks clean except the known SAN-1794807224485 (open order on inactive expert FATHIMA.HANA). Owner items from 12:25 (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 26 Nov 2026, 00:25 IST · automatic check (window 21:22–00:22 IST)
Healthy: no 5xx in ~30.4k requests, no database/edge-function/login errors, advisors unchanged; only 4 × `order_experts` + 4 × `patch_extra` 403s for one expert (below threshold); data checks clean except the known SAN-1794807224485 (open order on inactive expert FATHIMA.HANA) and Munavvir's manager-entered punch for Arifa (correct). Live version.txt not reachable from the sandbox (proxy). Owner items from 12:25 (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 25 Nov 2026, 21:25 IST · automatic check (window 18:22–21:22 IST)
Healthy: no 5xx in ~22.3k requests, no database/edge-function errors (1 enum error was this check's own query), logins fine (1 × 401 app_kv save — noise), advisors unchanged; almisha had 27 stale-tab refusal rounds (20:20–20:25 IST, below threshold, stopped); data checks clean except the known SAN-1794807224485 (open order on inactive expert FATHIMA.HANA). Owner items from 12:25 (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 25 Nov 2026, 18:25 IST · automatic check (window 15:22–18:22 IST)
Healthy: no 5xx, no database/edge-function errors (1 expected "Balance not received yet" refusal), logins fine (2 wrong passwords, 1 stale refresh token — noise), advisors unchanged; no stale-tab refusal loops (only 4 × 4xx in ~48.7k requests); data checks clean except the known SAN-1794807224485 (open order still on inactive expert FATHIMA.HANA). Live version.txt not reachable from the sandbox (proxy). Owner items from 12:25 (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 25 Nov 2026, 15:25 IST · automatic check (window 12:23–15:23 IST)
Healthy: no 5xx, no database/edge-function errors, logins fine, advisors unchanged; both stale-tab loops have **stopped** (MUNEEBA last refusal 12:27 IST, almisha 12:31 IST, ishfa 12:55 IST — tabs evidently reopened), traffic back to ~6–7k requests per 30 min, slowest response 0.8 s in the last half hour; data checks clean except the known SAN-1794807224485 (1 manager-entered punch fix for arifa under her own key — correct). SQL 52 not applied (no longer urgent). Live version.txt not reachable from the sandbox (proxy). Owner items from 12:25 (activity_log size, SQL 50/52, SAN expert, etc.) still open.

## 25 Nov 2026, 12:25 IST · automatic check (window 09:23–12:23 IST)
**Checked**: API errors, database errors, edge functions (no errors), logins (no failures), security advisors (unchanged: 4 mutable
search_path, SECURITY DEFINER callable lints). Runbook data checks **not run** again: the first write-test SQL triggered the
Supabase approval prompt, which timed out (read-only queries before it worked).
**Found** (no 5xx, no new database error messages)
- **Both stale-tab refusal loops are still running and MUNEEBA's got much heavier.**
  - MUNEEBA (expert): 1,330 × `order_experts` RLS refusals + 1,326 × `patch_extra` "not open to your login" on the same 6 ALPHA orders
    (+ ETA-1793816841104) from 09:55 IST, ~60 a minute since 12:00 IST, each round followed by a full refresh (9 queries).
    She sends `order_experts` even after `patch_extra` fails — only builds before 49 do that, so this is an old tab, not a bug in
    the current app.
  - ishfa (ops): 383 × PATCH orders "Operations … cannot change order status or money" (PUT-1795513709056), each with a re-upload
    of the ~0.9 MB `app_kv.puttur`; burst again from 12:00 IST. Two `app_kv` upserts took **10.2–10.6 s** in the last 25 min — the
    same strain that preceded last night's 22:34 IST crash.
- almisha: 10 refused rounds (12:12–12:22 IST), below threshold.
**Fixed**: nothing. `docs/pending-sql/52_kv_skip_same.sql` is still the right mitigation for the puttur re-uploads, but its required
`begin … rollback` test as ishfa could not run (approval timed out), so per the runbook it was not applied.
**Needs the owner (urgent)**
1. Ask **MUNEEBA** and **ishfa** to close every CRM tab/window (all browsers/devices) and open admin.skilleaze.com fresh.
2. Run `docs/pending-sql/52_kv_skip_same.sql` in the SQL Editor (or allow the Supabase connector's SQL without a prompt for this task).
3. Still open from 09:25: ~7 GB `activity_log`; SAN-1794807224485 expert; SQL 50 + ALPHA-1795272437380; consultants reading all
   enquiries via `app_kv.puttur`; database compute size.

## 25 Nov 2026, 09:25 IST · automatic check (window 06:23–09:23 IST)
**Checked**: API errors, database errors, edge functions (no errors), logins (1 wrong refresh token, a few slow `/auth/v1/user` — noise),
security advisors (unchanged: 4 mutable search_path, SECURITY DEFINER callable lints). The runbook data checks were **not run**:
the Supabase SQL tool started asking for an approval nobody was there to give, so this run stopped using it.
**Found**
- **ishfa's stale-tab loop is back and heavy** (Mac browser tab on a build from before 24 Nov 21:25 IST — it cannot update itself):
  295 × PATCH PUT-1795513709056 refused ("Operations … cannot change order status or money") from 07:09 IST, ~11 a minute since
  09:00 IST and still going. Every round also re-uploads the ~0.9 MB `app_kv.puttur` (316 uploads in 25 min) — the same pattern
  that crashed the database at 22:34 IST last night. Nothing is changed by it (the guard refuses correctly).
- **New: `activity_log` is ~7.1 GB of the 7.3 GB database.** `log_change` writes the full old + new `app_kv` row on every save;
  348 of the last 356 `puttur` saves were the identical value (151 MB of audit copies in 3 h). This is what fills the disk.
- MUNEEBA: 36 refused rounds on her 6 ALPHA orders (07:59–09:14 IST), below threshold; same stale-build loop as before.
- 1 database error "column h.owner does not exist" at 06:23 IST was this health check's own data-check query (noise).
**Prepared, not applied**: `docs/pending-sql/52_kv_skip_same.sql` — a last-running BEFORE UPDATE trigger on `app_kv` that skips
a save whose value is unchanged (no new row version, no audit copy, no realtime event; the save still returns OK; real changes
are saved and logged as before). The required `begin … rollback` test as ishfa could not run (approval prompt timed out), so per
the runbook it was not applied.
**Needs the owner (urgent)**
1. Ask **ishfa** to close every CRM tab/window on her Mac and open admin.skilleaze.com again (signing out is not enough).
   MUNEEBA the same.
2. Review and run `docs/pending-sql/52_kv_skip_same.sql` in the SQL Editor (or approve it on the next run).
3. Decide what to do with the ~7 GB `activity_log` (mostly identical `app_kv.puttur` copies) — e.g. archive/delete old
   `table_name='app_kv'` rows where `old_data->'value' = new_data->'value'`. Not done automatically: it is audit data.
4. Still open: SAN-1794807224485 expert; SQL 50 + ALPHA-1795272437380 re-set; consultants reading all enquiries via
   `app_kv.puttur`; database compute size.

## 25 Nov 2026, 06:25 IST · automatic check (window 03:23–06:23 IST)
Healthy: no 5xx, no database/edge-function errors, logins fine, advisors unchanged, data checks clean except the known SAN-1794807224485; night traffic (~440 requests); only small refusal bursts (MUNEEBA 3 rounds at 03:28 and 06:12 IST, ishfa 12 × PUT-1795513709056 05:13–05:17 IST) — below threshold. Live version.txt not reachable from the sandbox (proxy).

## 25 Nov 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
Healthy: no 5xx, no database/edge-function errors, logins fine, advisors unchanged, data checks clean except the known SAN-1794807224485; traffic down to ~5,300 requests in 3 h after the 00:25 realtime fix; only small refusal bursts (almisha 16 rounds 00:36–00:48 IST, MUNEEBA 1 round 02:19 IST) — below threshold, no fix needed. Live version.txt not reachable from the sandbox (proxy).

## 25 Nov 2026, 00:25 IST · automatic check (window 21:20–00:25 IST)
**Checked**: API errors, database errors, edge functions (no errors), logins (1 slow refresh-token 500 and 2 timeouts during the
outage below — noise), security advisors (unchanged), runbook data checks.
**Found**
- **Database crashed and restarted at 22:34–22:36 IST** ("database system was not properly shut down; automatic recovery").
  About 2 minutes of 520/521/522 errors for everyone signed in. Before it: statement timeouts from 21:33 IST and 11-second
  `app_kv` writes/reads. Load at the time was ~38,000 requests per 15 min, driven by **ishfa's refused-save loop**: ~13 uploads a
  minute of the ~0.9 MB `app_kv.puttur`, and each upload made every open app (16–20 people) download it again. After the
  restart ishfa's loop stopped (last refusal 23:53 IST) and traffic fell to ~2,000–8,000 per 15 min.
- **MUNEEBA**'s loop ran until 00:01 IST (162 × patch_extra + order_experts, same 6 ALPHA orders); no refusals since — her app now
  looks updated. **zahir**: 2 refusals at 22:37 IST only.
- **New: realtime re-subscribe loop in every app** (root cause of the high background traffic). After any single realtime drop
  (network blip, the DB restart), `subscribeAll` in `supabase/live.js` removed the old channel; supabase-js then reported that old
  channel as "CLOSED", which started another re-subscribe ~2.5 s later, and so on forever — each round a full refresh (9 queries).
  Seen in the logs: zahir 426 refreshes 22:37–23:40 IST with nobody else saving; user ed3f49e5 489 refreshes in 25 min after
  00:00 IST. Reproduced in a node test against the vendored supabase-js behaviour: one blip → 234 re-subscribes in 10 min.
- Data checks clean except the known SAN-1794807224485 (CV = FATHIMA.HANA, inactive).
**Fixed** (app, build b1795546604647): `supabase/live.js` `subscribeAll` — only the current channel may trigger a re-subscribe
(old channels' CLOSED is ignored); the unsubscribe also closes the newest channel. Tests: node simulation (old: 234 re-subscribes /
10 min after one blip; new: 2), repeated blips still reconnect once each, bundle check, live bundle loads with no script errors,
preview as Management / Head of ops / Ops manager / Sales agent / CV expert / LinkedIn expert (no script errors).
**Needs the owner**
1. The database restart (22:34 IST) was an overload, most likely memory on the current compute size. With the loops gone and this
   fix live, load should stay far lower; if it happens again, consider a bigger Supabase compute add-on (billing decision).
2. Still open: SAN-1794807224485 expert; SQL 50 + ALPHA-1795272437380 re-set (03:25 entry); consultants reading all enquiries via
   `app_kv.puttur` (15:25 entry); the 0.9 MB `app_kv.puttur` being re-downloaded by every app on each Puttur save (design item).

## 24 Nov 2026, 21:25 IST · automatic check (window 18:23–21:23 IST)
**Checked**: API errors, database errors, edge functions (no errors), logins (3 wrong passwords, ~5 slow `/auth/v1/user`
timeouts incl. one 504 at 21:15 IST — noise), security advisors (unchanged), runbook data checks.
**Found**
- The same three refused-save loops are still running, ~9,000 refused requests in the window:
  - **ishfa** 1,250 × PATCH PUT-1795513709056 ("Operations … cannot change order status", 18:30–21:22 IST, still going).
  - **zahir** 1,331 × (patch_extra + order_experts) on KAPPA-1793962857180 / KAPPA-1794467721091 (18:58–19:33 IST, every ~2.5 s);
    each round re-sends `wx = {linkedin: X, cv: X}` (X = SHIHAB / FATHIMATH.SHIREENA) — refused correctly, nothing changed.
  - **MUNEEBA** 461 × (patch_extra + order_experts) on her 6 ALPHA orders (18:36–21:16 IST).
  - **Why the earlier fixes did not reach them**: their requests show code from **before 23 Nov 18:10** (they still send
    order_experts for an order whose save was just refused — the current build never does; checked with a node test of
    `push`). zahir "opened" at 18:56 IST by signing in again in an old tab, not by reloading. The app's update check
    (`version.txt`) skips the reload while a save is pending — and in a refused-save loop a save is always pending,
    so these tabs can never update on their own.
- Data checks clean except the known SAN-1794807224485 (CV = FATHIMA.HANA, inactive) and ALPHA-1795272437380 (CV = THOIBA).
**Fixed** (app, build b1795535857202): `src/app.html` update check — if a new build is out and the save is still
pending after 3 checks (~4 min), the app saves unsaved changes to the device outbox and reloads anyway (the outbox is
restored and re-saved after the reload). Tests: unit test of the check (clean → reloads at once; stuck → reloads on the
3rd check with the outbox saved), bundle check, preview as Ops manager / CV expert / Management (no script errors).
This only helps from this build on — tabs already stuck on old code still need a manual reload.
**Needs the owner**
1. Ask **ishfa**, **zahir** and **MUNEEBA** to fully close every CRM tab/window (or the installed app) and open it
   again. Signing out and in is not enough.
2. Still open: SAN-1794807224485 expert; SQL 50 + ALPHA-1795272437380 re-set (03:25 entry); consultants reading all
   enquiries via `app_kv.puttur` (15:25 entry).

## 24 Nov 2026, 18:25 IST · automatic check (window 15:23–18:23 IST)
**Checked**: API errors, database errors, edge functions (none), logins (no failures), security advisors (unchanged),
runbook data checks.
**Found**
- **ishfa (Ops manager): 672 refused saves** on PUT-1795513709056 (16:48–18:16 IST), each `{"status":"CV SUBMITTED"}` →
  "Operations can assign experts but cannot change order status or money" (the guard was right; nothing was changed).
  RILWANA closed that order at 16:48:37 IST; ishfa's app kept sending its older status back. Each round also re-uploaded
  the ~0.9 MB `app_kv.puttur` (≈700 times), which makes every open app download it again.
  **Root cause** (reproduced in a node test of `liveRefresh`/`livePush`): when a refresh finished while a save was in
  flight, the save's success then set `_lastPushed` back to the pre-refresh copy, so the server's newer values looked
  like local edits and were re-sent on every refresh; this refusal text was also not recognised as "refused for good",
  so the self-heal never ran.
- **MUNEEBA: 486 + 484 refusals** (patch_extra + order_experts, 6 ALPHA orders, bursts 17:08–18:20 IST) — the same loop
  as in the 00:35 entry, running since at least 23 Nov 18:30 IST (~3,200 more overnight; earlier entries under-counted it).
  Request sizes show she re-sends old server values (e.g. ALPHA-1795272437380 CV = THOIBA), which matches the same
  stale-copy race. Desktop Safari (Mac).
- almisha 2 refusals (ETA-1793816841104, one round). faiza 7 × 401 at 17:52 IST (expired session, noise).
- Data checks clean except the known SAN-1794807224485 (CV = FATHIMA.HANA) and ALPHA-1795272437380 (CV = THOIBA).
**Fixed** (app, build b1795525263757):
- `src/app.html` liveRefresh: a refresh that returns while a save is running is dropped and re-loaded after the save
  (sync point not advanced, nothing lost), so a save can no longer overwrite newer server values in `_lastPushed`.
  Test: race simulation — old build re-sent the server's own change, new build sends only the real edit.
- `supabase/live.js` push: "cannot change…", "cannot be moved back", "Only the Head…", "Only HR…", "not from one of your
  agents" now count as refused for good → the app shows the saved version once and stops retrying.
  Tested: regex unit check, bundle check, preview as Ops manager / CV expert / Management (no script errors).
**Needs the owner**
1. Ask **ishfa** and **MUNEEBA** to fully close the CRM and open it again (or accept the update prompt) so they get the new build.
2. Still open: SAN-1794807224485 expert; SQL 50 + ALPHA-1795272437380 re-set (see 03:25 entry); consultants reading all
   enquiries via `app_kv.puttur` (15:25 entry).

## 24 Nov 2026, 15:25 IST · automatic check (window 12:23–15:23 IST)
**Checked**: API errors, database errors, edge functions (none), logins (2 wrong passwords, noise), security advisors
(same long-standing warnings; new `login_hr_key` from SQL 51 joins the existing SECURITY DEFINER list), runbook data checks.
**Found**
- **New: Puttur consultants re-sending other consultants' enquiries.** 189 refusals on `enquiries` ("violates row-level
  security policy (USING expression)"): nilufar 172 (14:23–14:28 IST, looping on nuha's ENQ-1795506716674),
  arifa 12, nuha 3, faiza 2 (all on nilufar's new ENQ-1795512176409, seconds after she created it).
  Root cause: every consultant's app also holds all enquiries through `app_kv.puttur` (2,365 copies), so a foreign
  enquiry can show up as "new" in a save and is upserted; RLS refuses it (correctly). The self-heal from 49 did not
  stop the loop for enquiries because it looked for them in `data.enq` instead of `data.puttur.enquiries`.
  No data was lost or changed. Not a business-rule issue.
- Other refusals low: almisha 10 (ETA-1793816841104, one round 12:56 IST), ishfa 4 (orders, one click).
- Data checks clean except the known SAN-1794807224485 (CV = FATHIMA.HANA) and ALPHA-1795272437380 (CV = THOIBA).
**Fixed** (app, build b1795514124392):
- `supabase/live.js` push: a consultant's save only ever sends enquiries whose consultant is that login (`staff_id`).
- `src/app.html` livePush heal: refused enquiries are now put back in `puttur.enquiries`, so any refusal stops after one round.
  Tested: node test of push as cse (only own enquiry sent) and manager (unchanged), heal unit test, preview as Consultant and
  Puttur manager (no script errors).
**Needs the owner**
1. Consultants can read every enquiry (names/phones) through `app_kv.puttur`, although the `enquiries` table limits them
   to their own. Decide whether that is wanted; narrowing it is a who-sees-what change, so it was not made.
2. Still open: SAN-1794807224485 expert; SQL 50 + ALPHA-1795272437380 re-set (see 03:25 entry).

## 24 Nov 2026, 12:25 IST · automatic check (window 09:20–12:23 IST)
Quiet: 16 refusals in 2 single rounds (MUNEEBA 10:26 IST, haseena 10:58 IST; 403/42501 + one "Experts can only update work status"), no 5xx, no new database or edge-function errors, logins normal, advisors unchanged.
Data checks clean except the known SAN-1794807224485 (CV = FATHIMA.HANA) and ALPHA-1795272437380 (CV = THOIBA). SQL 50 test not retried (tool needs an approval). Nothing changed; owner items from 03:25 still open.

## 24 Nov 2026, 09:25 IST · automatic check (window 06:22–09:22 IST)
Quiet: 6 refusals (MUNEEBA, 07:24 IST, one round, 403/42501), no 5xx, no new database or edge-function errors, logins normal,
advisors unchanged. Data checks clean except the known SAN-1794807224485 (CV = FATHIMA.HANA) and ALPHA-1795272437380 (CV = THOIBA).
SQL 50 rollback test sent again; the SQL tool again waited for an approval, so it did not run. Nothing changed; owner items from 03:25 still open.

## 24 Nov 2026, 06:25 IST · automatic check (window 03:22–06:22 IST)
Quiet: 11 refusals (MUNEEBA, 04:45–05:01 IST, 403/42501, stopped), no 5xx, no database/edge-function errors, logins
normal, advisors unchanged; data checks clean except the two known items (SAN-1794807224485 CV = FATHIMA.HANA;
ALPHA-1795272437380 CV = THOIBA). SQL 50 rollback test tried again, SQL tool again waited for an approval → not run.
Nothing changed; owner items from the 03:25 entry still open.

## 24 Nov 2026, 03:25 IST · automatic check (window 00:23–03:23 IST)
**Checked**: API errors, database errors (none), edge functions (admin-users all 200), logins (token refreshes
only, no failures), security advisors (same long-standing warnings, nothing new), runbook data checks (read-only
SQL worked). Live version.txt not checked (admin.skilleaze.com unreachable from the sandbox; repo = b1795450174078).
**Found**
- Quiet window. Refusals only: almisha 16 rounds (00:57–01:00 IST, then stopped) and MUNEEBA 1 round (01:31 IST),
  all 403 / 42501. Loops now stop on their own; the zahir / MUNEEBA tight loops from the last entry did not return.
- Data checks clean: status = extra.status, single-service tst = status, no CLOSED without closeAt, no pending
  transfer older than 7 days, every open assignment in wx has an order_experts row, HR person_key matches.
- **New:** SAN-1794807224485 (16 Nov, PENDING) is assigned CV = `FATHIMA.HANA`, which matches no login. Agent SAN
  typed it on 16 Nov 23:17 IST (activity_log). No expert sees this order. It could mean FATHIMATH HANA or HANA, so
  it was not changed.
- ALPHA-1795272437380 still CV = THOIBA (unchanged since last entry).
**Fixed**: nothing. SQL 50 was assembled with its rollback test and sent, but the SQL tool again stopped to ask
for an approval nobody was there to give, so it was neither tested nor applied (no change made).
**Needs the owner**
1. SAN-1794807224485: ask SAN / operations which expert was meant and re-assign it.
2. Still open from last entry: run `docs/pending-sql/50_test.sql` then 50; then re-set ALPHA-1795272437380
   (CV = HAFSATH MUYEENA, LinkedIn = THOIBA); allow the Supabase SQL tool to run writes without asking.

## 24 Nov 2026, 00:35 IST · automatic check (window 21:23–00:23 IST)
**Checked**: API errors, database errors, edge functions (none), logins (5 wrong passwords + 2 expired
refresh tokens, noise), security advisors (same long-standing warnings, nothing new). Read-only SQL worked
this time (used to trace the loops below), but the runbook data checks and the SQL 50 test could **not** be
finished: the SQL tool again asked for an approval nobody was there to give, and then could not be used.
**Found**
- One-off: ~120 × 521 (origin unreachable) for every open app at 21:31:51 IST, 1 second. Nothing to fix.
- Refused-save loops (all 403 / 42501, "not open to your login" + order_experts RLS):
  - zahir: new tab opened 22:58 IST, then a tight loop every ~2.5 s until 23:27 (691 rounds = ~9,000 requests).
    Each round re-sent KAPPA-1793962857180 and KAPPA-1794467721091 (combined orders whose CV part is open,
    LinkedIn already assigned; he can read them but not change them; refused) and DELTA-1795367164004 (his own
    order; saved but with nothing changed, only `updated_at` moved 1,382 times). Stopped by itself at 23:27.
  - MUNEEBA: high rate until ~22:30, then about one round every few minutes until 00:19. She keeps re-sending 6 ALPHA
    orders she is not assigned to (incl. ALPHA-1795272437380).
  - FATHIMATH HANA: SAN-1794034324693, 199 times, stopped 21:58. reem 6, HAFSATH MUYEENA 4 (low).
  - So the "undo refused saves" logic in the app does not stop every loop. zahir's tab was opened after the
    21:40 fix, so this happens on the current build too. The exact path that re-sends the undone records
    is **not yet found** (code read: livePush heal / liveRefresh "dirty" / outbox). Not changed blind.
- ALPHA-1795272437380 still damaged (CV = THOIBA in wx, order_experts cv = THOIBA + linkedin = THOIBA). activity_log
  shows the right value: ALPHA set CV = HAFSATH MUYEENA, LinkedIn = THOIBA at 21:22:52 IST; hafsath.muyeena's app
  overwrote it at 21:25:28 IST.
**Fixed**: nothing changed this run (no fix had a proven root cause and passing tests).
- SQL 50 reviewed again against the live functions: claim_order only inserts into order_experts, set_task_status
  only changes tst, so Take new work / status saves are not blocked by it. A ready rollback-only test is in
  `docs/pending-sql/50_test.sql` (it changes nothing).
**Needs the owner**
1. Run `docs/pending-sql/50_test.sql` in the SQL Editor (paste the body of 50 where it says). If every line matches
   the expected list, run `50_expert_keep_assignments.sql` and move it to `supabase/`.
2. After 50 is applied: ALPHA/operations set ALPHA-1795272437380 CV = HAFSATH MUYEENA (LinkedIn = THOIBA) again.
3. Ask zahir, MUNEEBA and FATHIMATH HANA to fully close the CRM tab/app and open it again.
4. Allow the Supabase connector's SQL tool to run without asking (or approve it when the check runs) — otherwise
   the data checks and database fixes cannot run unattended.

## 23 Nov 2026, 21:40 IST · automatic check (window 18:25–21:25 IST)
**Checked**: API errors, database errors (none), edge functions (none), logins (1 wrong password, noise),
security advisors (same long-standing warnings, nothing new). Data checks and live version.txt could
**not** be run: the Supabase SQL tool asked for an approval nobody was there to give, and admin.skilleaze.com
is not reachable from the check's sandbox.
**Found**
- Refused-save loops still running: MUNEEBA ~2,350 × (patch_extra + order_experts) in 3 h, still going at 21:22;
  zahir 546, reem 261, HAFSATH MUYEENA ~100, FATHIMATH HANA 9 (all 403 / 42501). MUNEEBA's tab is older than the
  18:10 fix. An app with unsaved changes never takes the update prompt, so these tabs stay on the old build.
- **Assignment overwritten (data damage)**: ALPHA-1795272437380 (CV + Cover letter + LinkedIn). Agent ALPHA set
  CV = HAFSATH MUYEENA, LinkedIn = THOIBA at 20:55 and again 21:22 IST; both times HAFSATH MUYEENA's app re-sent an
  old copy a few minutes later (20:55:58, 21:25:28 IST) and the order is now CV = THOIBA, LinkedIn missing from wx
  (order_experts still has LinkedIn = THOIBA). Cause: once the agent assigned her, the old refused save was
  suddenly allowed and went through. The database lets an expert's app rewrite who is assigned
  (patch_extra → wx, and order_experts update has `with check (true)`).
- Experts often flip their own CV assignment on/off (reem 10 orders at 11:02 IST, MUNEEBA, haseena) — same
  stale-copy pattern; these only touch their own part.
**Fixed (app, this commit)**
- "Take new work": after claim_order succeeds the pick is shown locally and never re-sent (the server already
  saved it; an expert's save of it was refused and looped).
- Refused-for-good records are removed from the device's unsaved-changes box, so they are not re-sent after a
  reload and no longer block the automatic update.
- "Close · not mine" (give back) clears the order's CV-expert field only when it is the expert's own name
  (giving back a LinkedIn part used to wipe the CV expert).
- Tested in preview (expert give back, management, agent): no script errors.
**Not done — needs the owner**
1. Run `docs/pending-sql/50_expert_keep_assignments.sql` (experts can no longer overwrite who is assigned;
   give back and Take new work still work). It was written but **not tested or applied**, because the SQL tool
   needed an approval. Test it in begin … rollback first, then move it to `supabase/50_…sql`.
2. ALPHA-1795272437380: ask ALPHA/operations to set CV = HAFSATH MUYEENA (and LinkedIn = THOIBA) again — only
   **after** HAFSATH MUYEENA has closed and reopened the app, or her old tab will overwrite it a third time.
3. Ask MUNEEBA, HAFSATH MUYEENA, FATHIMATH HANA, zahir and reem to fully close the CRM tab/app and open it again.

## 23 Nov 2026, 16:45 IST · first sweep (manual)
**Found**
- MUNEEBA: ~4,300 refused saves in 2 h. Tapping "Take this work" on the open CV part of CV + LinkedIn
  orders got "Already taken by <LinkedIn expert>" (claim_order read the copied LinkedIn name as the CV
  expert) and the app saved that answer into orders she cannot change, retrying forever.
- haseena: 17,699 refused HR saves + ~2,200 order refusals; no punch saved since 5 Nov (key mismatch).
- Reem: ~500 refused expert-link / order saves (old retry queue).
- 13 × 500 "lock not available" at 09:01 UTC while migration 48 ran (one-off).
**Fixed**
- App: refused-for-good saves are undone locally and reported once (no endless retries);
  "Already taken" is never saved.
- SQL 49: own HR records always use the login's key; claim_order ignores copied names.
**Left for owner**: none.
