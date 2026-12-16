# Real BrowserRouter acceptance evidence

Tests use real headless Chrome CDP, Vite on5174, backend on5001 and MongoDB order_management_test. No test helper or mocked response dependency. Random dedicated fixtures are deleted only by captured IDs, with remaining-count checks in each report. No credentials, session tokens, password hashes or Chrome profiles are archived.

## Runs
- pre-fix:90 pass/3 fail. Genuine premature-pagination/debounce runtime race plus dependent create failure. Preserved before main agent fixed useProductList synchronous page reset and pending-search loading.
- post-fix-intermediate:92 pass/1 fail. Original race and create/edit/cancel pass. Retained pagination metadata was read while cards hidden during debounce; harness readiness corrected to require settled cards.
- supplement:9 pass/0 fail.24 orders pagination/count/stability, snapshot/ID/customer/date/status searches,66-product actual limit50 page2 reconciliation and persisted repricing, quantity98 overflow atomicity, admin reject.
- cart-limit-initial/setup-recheck/detail-setup/diagnostic: preserved harness setup failures. Transient loading produced empty chosen array, so no cart additions ran. Not product reset failures.
- cart-limit:1 pass/0 fail. Settled20-product setup with per-click navbar count;21st product quantity2 rejected without any row/quantity changes.
- post-fix-navigation-timeout:92 pass/1 fail; isolated blank-document navigation at360 USER available detail, with no Runtime exceptions or HTTP5xx recorded. Screenshot preserved. Do not classify as resolved solely from a subsequent clean run.
- post-fix: final resumed full matrix93 passed/0 failed. Together with supplement9/0 and cart-limit1/0, final mandatory coverage is103 passed/0 failed/0 skipped. All completed-run dedicated fixture remaining counts are0. This clean run does not erase the separately preserved isolated blank-navigation timeout.
- Stability rerun before final resumed run was interrupted by harness server restart at390px; interrupted dedicated fixtures were recovered by explicit IDs before resuming.

## Coverage
360/390/1440 guest/USER/ADMIN direct URLs and F5, available/unavailable/inactive/invalid/404 details; role guards, overflow, image fallback, detail quantity controls. Product literal search/debounce/none/reset and combined category/availability/price. Product/order pagination counts and bounds; delete last row clamps and hides pager. Cross-page cart and real create/edit/cancel/confirm/reject writes with DB checks. Image create/edit validation and preview. F5 intentionally clears memory-only cart.65 active products force actual second reconciliation page for cart and edit.24 orders prove stable pagination and combined search/date/status behavior.20-distinct and99-quantity limits tested atomically. No skip mechanism.

## Reuse
Recovery command (PowerShell, replace both example paths):

```powershell
node acceptance/browser/prepare-harnesses.mjs "D:/path/to/project" "C:/path/to/approved/temp"
node --max-old-space-size=384 --no-opt "C:/path/to/approved/temp/browserrouter-post-cleanup-smoke.mjs"
```

The preparer resolves absolute forward-slash paths, replaces every placeholder including file-URL imports for mongoose/bcrypt under BE/node_modules, and writes four runnable harnesses to external temp. Requires installed BE/FE dependencies, local MongoDB, Node22+, and Chrome at C:/Program Files/Google/Chrome/Application/chrome.exe. Harness startup reads BE/.env silently; it never prints its contents. No historical git/test fixture is imported.

Original executable harnesses are in the approved external temp directory. Archived copies have project/temp absolute paths replaced with placeholders; set these before running. Run sequentially: browserrouter-extension.mjs, browserrouter-extension-supplement.mjs, browserrouter-extension-limit.mjs. browserrouter-post-cleanup-smoke.mjs invokes the external main suite and fails if report has any failed checks. Server ports5001/5174 and test database must be free; do not run destructive BE test helpers simultaneously.
