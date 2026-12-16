# PROGRESS — Tiến độ, dependencies và bàn giao

**Nguồn trạng thái thực tế duy nhất · Cập nhật: 13/12/2026**

Phân công/owners/interfaces: [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md). Contract và acceptance: [DESIGN.md](DESIGN.md). Quy trình bắt buộc: [AGENTS.md](AGENTS.md). Setup: [README.md](README.md).

## Order action buttons/dialogs — MERGED / PR37 (17/12/2026)

Vũ authorized merge when eligible. Final accepted head `59281e5`: FE27/27 PASS0FAIL0SKIP rerun before merge (`order-dialogs-fe-premerge.txt`,145s), including last route-reset fix. PR https://github.com/sel1mm/order-management/pull/37 merged normally as `62b2a993f7f7f5b532e34eeb2e8f9a64ae334ce4`; implementation `cfaf5b1`. Verified CLEAN/MERGEABLE unchanged base/head, clean tree; no configured CI checks or bypass. Post-merge main build170modules PASS, runtime diff against accepted head empty. Full suites not rerun post-merge; earlier pending/limited last-reset-test notes below superseded.

Vũ requests button presentation for marked navigation/note actions, separated detail toolbar/status, edit/cancel dialogs in USER history/detail. Branch fix/order-actions-dialogs; preserve business APIs/version/owner rules and parked features. Native dialog modal with Escape/focus restoration; edit validation/draft/errors retained, cancel requires explicit confirmation in history/detail. Navigation keeps SPA Link semantics with button classes, summary styled as button. Build170modules PASS; FE27/27 PASS0FAIL0SKIP (`order-dialogs-fe.txt`,143s), including full-App real HTTP/Mongo Chrome E2E360/390/1440 with modal-open/focus/cancel-dismiss/confirm checks. Latest build170modules/diff-check PASS after route-reset cleanup. No five-width visual/full accessibility audit claim; BE unchanged. Commit/PR pending, not merged.

## Cart direct edit / price confirmation — MERGED / PR36 (17/12/2026)

Vũ explicitly authorized merge. PR https://github.com/sel1mm/order-management/pull/36 merged normally as `069dfc5e96f8a90e7af4824632b9d37d0c1bcba4`; implementation `185ccd7`, handover `47006f2`. Verified CLEAN/MERGEABLE, unchanged accepted head/base, clean tree; no configured CI checks or bypass. Post-merge main build168modules PASS; FE/BE runtime identical to accepted head, full suites not rerun after merge. Earlier pending/unmerged notes below are historical.

Vũ requests removing update-cart/reload-price/apply-price buttons; persist valid edits directly, check latest prices on send, name changed products and require another deliberate send after review. Branch `fix/cart-direct-edit-checkout`; preserve immutable checkout recovery, server pricing/CAS and parked features. Build168modules/diff-check PASS; First FE run26PASS1FAIL (Auth server startup15s timeout; full-App price-change/no-POST E2E PASS). Second full FE27/27 PASS0FAIL0SKIP (`direct-cart-fe-2.txt`,143s), including price-GET503/no-POST, named old/new-price review without POST, actual server409 price-race/released recovery and explicit second-send success at360/390/1440. Direct quantity/note navigation persistence and existing unknown-outcome recovery PASS. Build168modules/diff-check PASS. Demo audit users/products unchanged; orders differs from old61-record SHA256 baseline, cause unverified; no demo writes/cleanup performed by this task. Tests configured to order_management_test only. No acceptance/commit/merge yet.

## Optional order features parked — MERGED / PR35 (16/12/2026)

PR https://github.com/sel1mm/order-management/pull/35 merged normally as `ccdee68570e3fe9655f3406e8bde55ccd19c0e89`, source `35ad558`; Vũ authorized merge when eligible. GitHub CLEAN/MERGEABLE, unchanged accepted head/base, no configured CI checks or bypass. Post-merge main build168modules PASS; runtime identical to accepted head, full suites not rerun post-merge. Statistics/reorder remain parked until explicit uncomment request.

Vũ requests statistics and reorder be commented out for the standard demo, retained for future explicit uncomment only; authorizes merge when eligible. Branch `fix/park-optional-order-features`; FE imports/nav/routes/actions/state and BE statistics registration commented with `PARKED BY VU`, optional implementation/tests retained. Auth marketing copy updated. FE27/27 PASS0FAIL0SKIP (including full-App HTTP/Mongo E2E and active-source disconnected-feature test); build168modules/diff-check PASS. BE62/62 PASS0FAIL0SKIP, including HTTP parked statistics unavailable with401/403 authorization retained. Demo11/30/61 SHA256 unchanged. No automatic re-enable; restore only on explicit uncomment request.

## FULL SYSTEM UI/UX REDESIGN — MERGED / PR34 (16/12/2026)

Vũ authorized merge after acceptance. PR https://github.com/sel1mm/order-management/pull/34 merged normally into main as `62e38043afe1bcd81d0f033b68aad8e7acff9229`; verified CLEAN/MERGEABLE and unchanged base/head before merge, no bypass/squash/force. Implementation `bd2beae`, handover `46b4fb6`. No configured GitHub CI checks; local evidence below. Post-merge main production build171modules PASS; runtime diff against accepted PR head empty. Full suites not rerun after merge (same accepted runtime). Earlier review/pending notes below are historical and superseded by this merged state.

Final acceptance: BE62/62, FE26/26, real BrowserRouter179/179 PASS0FAIL0SKIP at360/390/768/1024/1440; build171modules/diff-check PASS. Browser evidence outside repo `extension-4c06a14f-f99c-4971-a0aa-2fbf7b935266/report.json`, screenshots reviewed including mobile/tablet Guest copy/timeline and real-photo detail. Keyboard Enter/Tab/Escape menu, visible focus, quantity +/- and note deletion, actual clipboard exact backend code PASS. Explicit cleanup13orders/14products/2users0remaining; demo11/30/61 full-record SHA256 unchanged. No BE/API/schema/auth/context/hooks/guards/dependency/asset changes. Earlier failures/pending notes below are run history superseded by final evidence; not a WCAG or cross-browser audit. Review required, not merged.

Vũ authorizes presentation-only cross-module redesign on `feature/system-ui-redesign`, baseline main `6d9b886` (PR30/31/33 preserved). Clean/fetched/synced before starting; original owners unchanged. Keep blue/white system, typography and status palette from DESIGN; extend shared presentation tokens only. No BE/API/schema/auth/cart storage/recovery/tracking/reorder/calculation changes, no dependency/QR/placeholder modules. Acceptance pending: five-width real browser interaction and visual evidence, accessibility checks. Baseline FE26/26 PASS; first redesign FE25PASS1FAIL (Auth fixture clicked first header button, now menu disclosure; corrected semantic logout selection, not Auth logic). First five-width browser run stopped on hidden mobile navigation innerText assertion plus initial-navigation timeout; updated login readiness to actual identity link, no acceptance claim. Second FE run reached25 tests then300s runner timeout (not PASS; E2E targeted rerun running). Five-width BrowserRouter rerun running. Targeted full-App E2E PASS (Guest/USER/ADMIN, persisted outcomes); full FE rerun26/26 PASS0FAIL0SKIP (`ui-redesign-fe-final.txt`,213s). Final browser/visual gates still pending; later presentation changes require final verification. Five-width BrowserRouter166PASS3FAIL (early navigation timeouts while Vite HMR source edits occurred; not accepted), all Guest recovery/ADMIN and advanced USER flows passed. Explicit cleanup13orders/14products/2users0remaining. Visual review caught mobile-menu visibility CSS overridden by later shared .ui-button display; increased selector specificity, final stable-source browser rerun required. Latest source adds mobile direct Cart shortcut and expanded actual-note/logout fixture interactions. Latest expanded browser169PASS5FAIL: all business/direct/F5/recovery cases passed; new keyboard/menu and clipboard checks failed. Screenshot shows honest clipboard-error fallback; harness targets a background Chrome tab, so added Page.bringToFront and Runtime userGesture for real clipboard activation; rerun pending, failures not counted PASS. Final five-width auth/profile/real-photo visual cases also added; BE regression62/62 PASS0FAIL0SKIP on unchanged backend (`ui-be-regression.txt`). Expanded browser176PASS3FAIL: foreground/userGesture resolves clipboard; remaining3keyboard Enter menu cases had missing CDP carriage-return text. Corrected actual Enter event, full179-case rerun pending. Auth/profile/real JPG visual cases pass5widths; reviewed360/1024real-photo screenshots: original image intact, mobile single column/desktop split, no body overflow. Latest build171modules PASS. Browser acceptance still pending; no completion claim. Build171modules PASS; demo11/30/61 checksums unchanged. Report remains solely outside project. Prepare reviewable PR; no merge authorization for this redesign.

## GUEST ORDER EXPERIENCE — VŨ (MERGED / PR33, 16/12/2026)

Vũ explicitly authorized merge after acceptance review. PR https://github.com/sel1mm/order-management/pull/33 MERGED at `37265d647b03d038006a1787ea912f67b81b6a38`; implementation `c2b27b8`, handover `3c0420c`. Verified GitHub MERGED and origin/main; normal merge commit, no squash/force/bypass. Pre-merge GitHub CLEAN/MERGEABLE, no configured CI checks; acceptance evidence below is local DB/HTTP/browser, not a GitHub CI claim. Active BE/FE suites retained in repository. No design/dependency expansion beyond approved Guest task.

Branch `feature/guest-order-experience` from verified `origin/main` `1b63e0c`. Scope: separate Guest checkout/cart, item notes, readable order codes, customer copy; preserve PR30 advanced flows and original owners. Initial no-self-merge instruction superseded by Vũ's explicit final merge authorization. Final acceptance PASS; merged PR33. Historical PASS below remains separate from this task. Current gates: final BE acceptance rerun62/62 PASS0FAIL0SKIP (including expanded Guest ADMIN/isolation cases); new Guest HTTP/Mongo concurrency/privacy/ADMIN/USER-isolation PASS; FE state15/15 PASS; full App Guest+USER+ADMIN E2E at360/390/1440 PASS with12 persisted outcomes and explicit cleanup. Full FE26/26 PASS0FAIL0SKIP. BrowserRouter102PASS2FAIL: old harness assumed logout cleared USER cart, so close/reopen fixture retained previous cart and logout assertion contradicted new contract. Harness explicitly isolates its close/reopen fixture, verifies account-cart preservation and adds Guest F5/lost-response replay/ADMIN cases; final BrowserRouter107/107 PASS0FAIL at360/390/1440, including actual graceful Chrome close/reopen, scoped restoration, corrupted storage, USER recovery and Guest capability tracking. Evidence external `extension-3f6e0912-de2d-49fd-8558-93ec251665a0/report.json`; explicit cleanup9orders/14products/2users,0remaining. First long browser runs hit execution timeout (not PASS), reissued with adequate limits. Demo read-only audit11users/30products/61orders with unchanged SHA256 records PASS. Demo data/accounts must remain unchanged; test writes only in guarded `order_management_test`.

## ADVANCED CUSTOMER ORDER MANAGEMENT — VŨ (IN_PROGRESS)

Actual main synced ff2f65fa668051d85199233e4866f02dc5866e62 (PR29 Auth profile/validation preserved); clean baseline, branch feature/vu-advanced-order-management. Original40 tasks/history unchanged;6 advanced approved, not accepted yet. Baseline actual18 business APIs/11pages; expected final19+health/12pages (PR29 adds2 APIs/1page beyond prior report). No advanced PASS/READY claim.

| ID | Owner | State | Evidence / next gate |
|---|---|---|---|
| ADV-01 | Vũ | DONE | Scoped persistent cart; identity/storage tests, F5 and actual graceful Chrome close/reopen PASS; PR30 merged |
| ADV-02 | Vũ | DONE | Atomic batch/limits and current-price preview; Browser360/390/1440 PASS; PR30 merged |
| ADV-03 | Vũ | DONE | Sequential polling lifecycle PASS; real ADMIN confirm/reject + preserved edit draft PASS3widths; PR30 merged |
| ADV-04 | Vũ | DONE | Real Mongo ownership/snapshot/timezone/top5ties PASS; dashboard/direct/F5/filter PASS3widths; PR30 merged |
| ADV-05 | Vũ | DONE | Concurrent Mongo8→1, HTTP201/200/409/CORS, browser response-loss/F5/same-key/no-duplicate/later-additions PASS; PR30 merged |
| ADV-06 | Vũ | DONE | Truthful USER timeline4states and real terminal updates PASS; PR30 merged |

Latest regression BE59/59PASS, FE23/23PASS, BrowserRouter104/104PASS360/390/1440 (actual Chrome close/reopen + unknown POST/F5 same-key recovery included),0FAIL0SKIP in final suite runs. Recovery checkpoint0174f56 archived/verified before removal137test/evidence files. Post-cleanup build167modulesPASS, imports83files/205refs/0missing, startup/health connected200PASS; post-cleanup104/104browser PASS (graceful actual Chrome close/reopen). PR30 MERGED 16/12/2026: main252f06e, recovery0174f56, cleanup539fdba. Post-cleanup104/104PASS; local main clean/synced. Earlier pending/FAIL notes below are historical; final acceptance PASS. Earlier restored Auth tests outdated vs PR29 and provider resolver/persistence/unknown retry fixtures adapted, errors disclosed in sole report. Browser first99PASS3FAIL (owned Product fixture deleted by legacy scenario); no cleanup/merge yet. Demo remains11/30/61; actual partial unique index created safely, existing indexes retained.

## FEATURE EXTENSION — 16/12/2026 (8/8 MERGED — READY)

PR28 MERGED at `ce9e7c534c1bc01310ea5cbe50b5767505c0459c`; local/main=origin/main, working tree clean. Original32/32 + extension8/8 =40/40 MERGED, owners/history unchanged. BE56/56 FE19/19 Browser103/1030FAIL0SKIP. Post-cleanup Browser93/930FAIL0SKIP at360/390/1440 with actual HTTP/Mongo writes, explicit fixture cleanup0remaining. Build155modules/imports71files166refs0missing/audits0PASS. Acceptance recovery2530f2f, cleanup098c730. Earlier isolated blank-navigation timeout and failed pre-fix/harness runs retained in archive; final and post-cleanup matrices clean.

| ID | Original owner | State | Evidence / next gate |
|---|---|---|---|
| EXT-P01 | Thắng | MERGED | Full BE56/56 PASS0FAIL0SKIP including strict HTTP queries/auth, combined/literal search/counts/stability/date/snapshot tests |
| EXT-P02 | Thắng | MERGED | 31 valid original SVGs; full BSON snapshot demo-before-assets.ejson:11 users/30 products/61 orders; first seed exactly30 imageUrl changes, no other differences; repeat zero changes. Validator4 accept/12 reject pass. |
| EXT-P03 | Thắng | MERGED | Product list toolbars and metadata consumers |
| EXT-P04 | Thắng | MERGED | Public detail and route/cart integration |
| EXT-O01 | Vũ | MERGED | USER list filters and pagination |
| EXT-A01 | Dũng | MERGED | ADMIN customer/date/order filters and pagination |
| EXT-I01 | Dũng | MERGED | Recovered/updated suites: BE56/56 FE19/19,0FAIL0SKIP; App E2E360/390/1440; review/regression fixes verified; imports71files/166refs0missing/build155modules/audits0 |
| EXT-I02 | Dũng | MERGED | Pre-cleanup BE56/56 FE19/19 Browser103/103 all0FAIL0SKIP. Archive2530f2f; cleanup098c730; post-cleanup build/imports/auditsPASS. Post-cleanup Browser93/93PASS0FAIL0SKIP cleanup0remaining; PR28 MERGED ce9e7c5, main synced clean; READY. |

Cross-module implementation assisted by Vũ under latest approval, without owner reassignment. Contracts/design updated before acceptance; mandatory failed/skipped cases block readiness.

## Kết luận hiện tại — 13/12/2026

**32/32 MERGED (100%), mỗi owner8/8; không BLOCKED/READY/IN_PROGRESS/DONE còn lại.** PR23 ee2b784, PR24 e3a4822, PR25 03ab1ca đã xác minh GitHub và origin/main. Full regression cuối BE50/50, FE18/18 không skip, FE build pass, audits FE/BE0 vulnerabilities. Tracker rows giữ owner gốc; Vũ hỗ trợ/tiếp quản implementation và acceptance theo ngoại lệ13/12, không giả review/contribution của thành viên.

Shared handover hiện tại: Order service/API/detail base và ADMIN functions, Product API, AppRoutes/providers/Backend mounts đều có trên main03ab1ca; consumer có thể dùng sau sync. INT-03/04 đủ cả USER/ADMIN, INT-05 đã nghiệm thu. Các phần readiness/blockers/counters cũ bên dưới là **lịch sử theo thời điểm**, không ghi đè kết luận/32 task rows hiện tại. Không còn chờ exports hoặc Auth foundation.

## Final BrowserRouter smoke và cleanup — 13/12/2026

- Giữ 32/32 MERGED, owners và task evidence gốc. Branch cleanup từ origin/main c81a490; không đổi API/schema/business/dependencies.
- Full-suite recovery ref: `c81a490c8508e1908561188e1a93c772327464ca`. Trước xóa chạy BE50/50 và FE18/18 zero skip + build PASS. Lượt BE đầu thiếu MONGODB_URI có2 config failures; cấu hình đúng và chạy lại toàn bộ PASS. Không giấu skip/failure.
- Chrome headless qua dev server5173, production main.jsx/BrowserRouter (không MemoryRouter): đủ9 pages, USER/ADMIN login/logout, direct URLs/reload, public/protected/role guards/NotFound,360/390/1440px không body overflow. Console exception0, network HTTP lỗi0 sau sửa favicon request404 bằng khai báo icon rỗng.
- Workflow ghi qua dev server5174 + production Backend5001 dùng đúng order_management_test: register, Product create/edit/toggle/soft-delete, cart/create/edit/cancel, ADMIN confirm/reject, ownership404, terminal read-only và history PASS; persisted3 orders CANCELLED v2/CONFIRMED v1/REJECTED v1. Chỉ ownership404 chủ đích, exception0; cleanup explicit IDs. Không test ghi demo DB.
- Sau acceptance gỡ39 files: BE/test(12), BE/test-support(1), FE/test và fixtures(21), testDatabase helper, TESTING.md, models/.gitkeep, HomePage/healthApi FE không còn route/import. Giữ Backend health, runtime64 JS/JSX files, seed/CLI, configs/lockfiles, dependency decision, năm tài liệu, local env/DB/node_modules/dist. 143→104 tracked files; không xóa lịch sử. `npm test` obsolete đã gỡ; README ghi rõ suites chỉ còn trong Git history và cách chạy worktree riêng.
- Post-cleanup build/import audit146 relative imports/64 JS/JSX files, manifests/locks/npm ls, actual dev-server BrowserRouter smoke và workflow test DB chạy lại PASS. Seed chạy lại insert-only, demo không đổi:11 users(1 ADMIN/10 USER),30 products,60 orders(PENDING25/CONFIRMED20/CANCELLED10/REJECTED5), đúng3 collections. Mandatory tests không bị thay bằng SKIP.
- FE local.env đã cấu hình API5000 ngoài Git; BE env giữ nguyên. Bản .env.example chưa commit từng chứa secret local được làm sạch sau xác minh values có trong ignored BE/.env; không đưa credentials vào commit/report.
- Cleanup PR26 https://github.com/sel1mm/order-management/pull/26 đã MERGED, merge commit `412e07198f3cd6ccfbfa850949cae61e82cd5787`, implementation `b7a4c3ac8081065a0ca3fe1489f31f00a8bd7d26`; GitHub và origin/main đã xác minh. Review diff/ownership/imports/secrets/conflicts PASS, không bypass rules hoặc giả human approval. Full tests không còn runnable tại checkout hiện tại. Kết luận READY FOR DEMO; hướng dẫn chạy/demo/accounts và giới hạn tại README; báo cáo duy nhất ngoài root.

## Checkpoint tiếp quản toàn dự án — 13/12/2026

- Vũ cấp quyền tiếp quản implementation cả bốn module, giữ owners/32 IDs; branch feature/vu-project-completion từ main7a459a8. Không rewrite source đã đạt; Auth mới PR16/17/18/20/21 được nhận thay baseline cũ.
- Xác minh remote: không PR mở; Auth/products không ahead main; Dũng còn b6c0f3a (App và INT04 tests), sẽ bảo toàn/review trước integration. PR14 đã MERGED bd0ed00; ADM-02 sẽ đồng bộ sau regression.
- MongoDB service Running, ping database order_management_test trên localhost27017=1; chỉ demo order_management và test order_management_test được phép. Không ghi dữ liệu trong bước ping.
- Giai đoạn Backend: PROD-02, ORD-02/03 và các mốc INT-03 Auth/Product/USER IN_PROGRESS trước code. Auth implementation có trên main, kiểm thử lại cùng DB test; không tạo Auth V2. Các tasks downstream được mở theo artifacts đã test trên cùng branch, không cần PR từng task.
- Kế hoạch checkpoints: Backend → FE Auth/Product/integration → USER Orders → ADMIN → seed/final T01–T22. Chỉ DONE khi đủ evidence, MERGED sau remote merge; chưa tuyên bố 32/32.
- Backend checkpoint: PROD-02/ORD-02/ORD-03 đã qua production-router HTTP/Mongo tests và review; DONE trước PR. INT-03 Auth/Product/USER đã mount, toàn INT-03 còn ADMIN. BE49/49 PASS0FAIL0SKIP trên localhost27017/order_management_test; cleanup explicit IDs. FE16/16 PASS0SKIP khi chạy --test-concurrency=1, build pass, npm ls cả hai packages/diff check pass. Lượt FE song song trước đó15pass1fail do Chrome khóa file cleanup EPERM, chạy tuần tự toàn bộ pass; không bỏ assertions.
- Phát hiện/sửa Order schema total validator dùng this.items khi update context là Query gây500 cả2 CAS; dùng Query.get('items') đúng Mongoose, targeted và full regression pass. Cart fixture resolver thêm enforce pre đúng đề nghị Thiết, hết regression AuthContext thật.
- Auth service/middleware/context/layouts tái sử dụng source Thiết; không rewrite. API Product public optional token/strict query/ADMIN writes; USER pricing batch/snapshot/ownership/CAS/full replacement và sanitize lỗi connectivity. Business startup dùng loadBusinessConfig; local .env tạo secret ngẫu nhiên ngoài Git, không in giá trị.

- PR23 MERGED ee2b78488f6cac2a4d012919701becd59ea71746, remote vérifié; PROD-02/ORD-02/03 đã bàn giao Backend. Branch tổng hợp nhận main bằng merge an toàn (squash không ff), giữ lịch sử.
- Giai đoạn FE/USER/ADMIN: PROD-03/05/07, ORD-04/05, INT-04 và ADM-03 IN_PROGRESS; dependencies source thật trên branch, tiếp quản theo ngoại lệ toàn dự án. Nhận cherry-pick b6c0f3a của Dũng thành a970d5e, giữ author/tests và mở rộng integration thật; chưa tuyên bố nghiệm thu FE.

### Nghiệm thu tích hợp trên branch tổng hợp — 13/12/2026

- PROD-03/05, ORD-04/05, ADM-03, INT-03/04 đã triển khai và qua BE50/50, FE18/18 (0FAIL0SKIP), build pass. Browser full App+providers+MemoryRouter gọi production Express routes/Mongo test thật tại360/390/1440; 9 orders persistence được assert CONFIRMED3/CANCELLED3/REJECTED3, cleanup explicit IDs. Không mock success endpoints. Fault injection test-only503/409/truncated response để kiểm retry/draft/unknown-create; fault cases không gọi là persistence E2E.
- Nhận source Dũng b6c0f3a/a970d5e giữ tác giả; cập nhật home fixture sang Thực đơn và providers thật; Cart fixture thêm API env compile vì page đã import client. Không xóa tests/validation. E2E lần đầu gặp harness logout sau role guard thiếu navbar và race DOM khi navigation/refetch; sửa wait/navigation test, toàn suite pass. Browser Chromium tự retry broken socket khiến fault không xảy ra, đổi sang truncated response để test transport ambiguity không retry app.
- T14 PASS real Mongo3 races edit/confirm, cancel/confirm, confirm/reject; T15 PASS điều phối batch-read thực Product.find, writes trước/sau read; after-read snapshots giữ30000. T16 fault503 retry,409 draft retained, POST response-truncated giữ cart và link MyOrders PASS. Auth lifecycle tests giữ late401/bootstrap503 evidence riêng. T01–T22 final consolidated audit vẫn đang làm, chưa đánh32/32.
- Seed script guard đúng localhost27017/order_management, deterministic owned IDs, preflight collisions, insert-only không overwrite/delete. Đã chạy2 lần thực:11users/30products/60orders không nhân bản; password ngẫu nhiên BE/.env ignored, không log. npm audits FE/BE0 vulnerabilities. README có commands/demo, không secrets.

- PR24 MERGED e3a4822c91070441b4445ef17f660da1cdbe9066, remote/main xác minh và branch tổng hợp đã nhận merge an toàn. Source USER/Product/ADMIN routes/pages đã bàn giao trên main; final acceptance ORD-06/PROD-07/AUTH-08/INT-05 IN_PROGRESS theo artifacts thực và ngoại lệ tiếp quản. Không còn blocker nội bộ chờ owner; không đổi owners gốc.

### Final acceptance matrix — 13/12/2026

| DESIGN IDs | Evidence thực đã chạy | Kết quả |
|---|---|---|
| T01–T03 | auth.test/authHttp + real full-App register/login/role checks; private hash/unique race/JWT, guest401 USER403 | PASS |
| T04 | projectHttp + full-App Product create/edit/toggle/delete, inactive read-only; no hard delete | PASS |
| T05–T06 | Cart units/browser fixture + full-App Cart POST/detail, DB version0, successful clear | PASS |
| T07–T08 | order validator/schema + projectHttp invalid quantities/unknown fields/injection/price409 | PASS |
| T09–T12 | projectHttp ownership404/state/version + full-App second USER404, edit/cancel/confirm/reject | PASS |
| T13 | projectHttp snapshot after price/delete + full-App historical detail after soft delete | PASS |
| T14 | projectHttp Promise.all3 CAS races real Mongo; exactly200/409, version1 | PASS |
| T15 | projectHttp controlled actual Product batch-read timing, before-read409/after-read snapshot allowed | PASS |
| T16 | Full-App test-only503/retry,409 draft retained/refetch, truncated POST response unknown-result/cart retained; Auth lifecycle tests. Fault injection explicitly not persistence proof | PASS |
| T17 | Existing Menu/Product/Auth/Cart/ADMIN browser fixtures; full-App360/390/1440 no overflow/focus; screenshots reviewed360/1440 detail, shared palette assertions | PASS |
| T18 | Full App real APIs/Mongo: register→Cart→create/edit→ADMIN confirm→USER readonly; separate cancel/reject, nine persisted outcomes asserted | PASS |
| T19–T21 | BE50/50 existing foundation retained, FE18/18, build/audits; strict contracts/id/query/version and precedence tests | PASS |
| T22 | AuthContext/layout real HTTP/Mongo browser tests: old/current401, network/bootstrap503 Retry and Cart identity | PASS |

- Không mandatory test SKIP. Phân biệt full-App MemoryRouter E2E (production components/API/Mongo) với fixture-only visual/DOM tests; chưa automation address-bar BrowserRouter hard reload trên dev server. Không tuyên bố WCAG audit hoặc deployment production. Known limits đúng DESIGN: JWT logout không revoke, cart memory-only, snapshot-at-read, Product last-write-wins, POST timeout không exactly-once.
- Seed demo actual2 runs idempotent và read-only verification: ADMIN1/USER10, FOOD15/DRINK15, PENDING25/CONFIRMED20/CANCELLED10/REJECTED5. Không demo data cleanup; test cleanup explicit IDs. Demo secrets chỉ BE/.env ignored.

## 1. Project Status

| Hạng mục | Hiện trạng |
|---|---|
| Phê duyệt thiết kế cuối cùng | Đã được Vũ phê duyệt ngày 10/12/2026, gồm mọi mặc định/trade-offs DESIGN §15 |
| Phê duyệt phân công/interfaces | Đã được Vũ phê duyệt ngày 10/12/2026; giữ nguyên32 tasks và handover |
| Project gate | **APPROVED ? 32 MERGED,0 DONE/READY/BLOCKED/IN_PROGRESS/IN_REVIEW** |
| Giai đoạn | AUTH-01/05, INT-01/02, ADM-01/02, ORD-01, CART-01/02, UI-01 và PROD-01/04/06 đã hoàn tất hoặc merge theo task rows |
| Skeleton | Đã có FE Home/404/health, BE health/config/error và scripts nền; không tính vào tiến độ nghiệp vụ |
| Tài liệu | Đã bổ sung tracker theo yêu cầu; không tính vào 32 task nghiệp vụ |
| Tổng task nghiệp vụ/implementation | **32** (bao gồm foundation và integration phục vụ nghiệp vụ) |
| Hoàn thành | **32/32** (DONE + MERGED) |
| Đã merge | **32/32** |
| Tiến độ tổng thể | **100%** — đếm task, không phải phần trăm effort |
| Đang thực hiện/review | ADM-02 DONE trên feature/admin-orders; PR chưa tạo |
| Blockers | Kh?ng implementation blocker; gi?i h?n demo/coverage c?ng khai ? final matrix |
| Branch chung/commit/PR | main tại origin; initial commit 17fbd2920519d8be1a05bef63a4c17cb8596f60b đã push, 4 feature branches đã tạo/push; chi tiết §9 |
| Cập nhật gần nhất | 13/12/2026 — đồng bộ main sau AUTH-05; ADM-02 DONE, FE 13/13/build và BE 42 pass/1 DB skip |

**Gate A đã hoàn tất (không tính task):** Vũ phê duyệt toàn bộ thiết kế/trade-offs, phân công/interfaces và32 tasks/handover. bcryptjs/jsonwebtoken được phép sử dụng, Dũng kiểm tra versions/compatibility/advisories trong INT-01 trước cài; không thêm dependency/tooling khác. Prompt triển khai ba task READY của Dũng đã nhận ngày 12/12/2026; INT-01, INT-02, ADM-01 đang IN_REVIEW trên feature/admin-orders sau test/build. Vũ giữ quyền phê duyệt merge vào main và mọi thay đổi thiết kế. Không tự merge PR hoặc làm module/shared files của người khác.

### Xác minh workflow Vũ — 12/12/2026

- Quyền triển khai liên tục riêng Vũ đã push AGENTS lên main/157739f; không cần human review nhưng vẫn phải đủ DoD và repository rules. Các dòng lịch sử chờ prompt/review không ghi đè ngoại lệ mới.
- Fetch remote: main chưa có UI-01 variables/common CSS hoặc ADM-01 constants; branch Thắng tại 5e1cf1f không tự coi là bàn giao. Không nhận branch hoặc merge PR thành viên khác.
- CART-02 source 004fd6c, handover81040d3, PR #4 OPEN/MERGEABLE; vẫn IN_REVIEW vì thiếu visual/screenshots với UI thật, đầy đủ keyboard/current-product branch acceptance. Không merge chỉ vì đã có quyền. Evidence FE10/10, BE15/15/build là lượt trước; đợt này không thay code/test hoặc chạy lại các tests đó.
- Shared OrderItemsForm/Summary/CartPage exports trên feature branch sẵn để Dũng đọc chuẩn bị INT-04, chưa mount Auth import khi AUTH-04 chưa có; không khẳng định production integration đã nghiệm thu.
- Counts từ32 rows:0 READY,25 BLOCKED,5 IN_REVIEW,0 IN_PROGRESS,2 MERGED;0 DONE. Vũ1/8=12.5%, tổng2/32=6.25%; không thay status owner khác. Không có task READY của Vũ; ORD-01 chờ ADM-01, các ORD khác theo M tracker.
- Báo cáo duy nhất bên ngoài root tại `D:\FULearning\Fall26\SDN302_B5\IMPLEMENTATION_REPORT_VU_LATEST.md`; tổng hợp lịch sử CART-01/02 trước khi xóa đúng hai báo cáo agent cũ trong project. Báo cáo không commit.

### Review dependency Vũ — PR #5 và main7020087 (12/12/2026)

- Vũ chỉ thị riêng review/merge PR #5 của ThangLDHE161053. PR OPEN/CONFLICTING tại ad8adfd; git merge-tree xác nhận conflict PROGRESS với updates Dũng, không merge/bypass hoặc ghi đè. Comment review: https://github.com/sel1mm/order-management/pull/5#issuecomment-7649059418.
- UI-01 còn khác DESIGN: font stack rút gọn thay full stack §10.3/11.1; mobile app-container padding12 thay16px §11.4. Row branch Thắng ghi chưa test mobile360/390 và chờ Dũng review main.jsx/index.html. Đề nghị Thắng đồng bộ main/bảo toàn progress, sửa đúng design và bổ sung evidence; không sửa shared CSS thay owner.
- Nhận main7020087 vào feature an toàn. ADM-01 có source nhưng status vẫn IN_PROGRESS, chưa được bàn giao nghiệm thu; PENDING/CONFIRMED palette trong constants khác DESIGN §11.5. BE tests pass không chứng minh palette đúng vì expected values hiện cũng theo source sai. ORD-01 vẫn BLOCKED, không tự sửa constants của Dũng.
- Chạy lại Node22.11.0/npm10.9.0: FE10/10 (Chrome fixture360/390/1440), BE29/29, FE build pass với VITE_API_BASE_URL process; diff check pass. Không DB writes, không install dependency, không production Auth/HTTP/E2E claim; tests chạy trên branch Vũ nhận main, không phải visual acceptance PR5.
- Không task READY của Vũ; CART-02 IN_REVIEW chờ UI-01 hợp lệ, ORD-01 chờ ADM-01 nghiệm thu; các ORD khác giữ M tracker. Giữ nguyên statuses owner khác. Counts:1 READY,25 BLOCKED,1 IN_REVIEW,3 IN_PROGRESS,2 MERGED; Vũ1/8, tổng2/32. Quyền tự merge Vũ vẫn có nhưng không thay DoD.

### Bổ sung tests CART-02 sau main2f1b00f — 12/12/2026

- Đọc lại rules/design/assignment, fetch và nhận main2f1b00f bằng merge an toàn. CART-02 IN_REVIEW → IN_PROGRESS khi bổ sung tests → IN_REVIEW, chưa DONE/MERGED.
- Browser fixture bổ sung current Product name/price + reprice warning, không mutate snapshot draft; missing/inactive/unavailable warning; products=null chưa đối chiếu không báo unavailable; disabled quantity/remove. Sửa mọi text assertions chỉ đọc root render thay body vì body chứa inline script bundle có literal strings gây false positive/negative. Assertion mới đã phát hiện lỗi harness này, sửa rồi chạy lại đầy đủ pass; không bỏ validation.
- Tests thực: FE10/10 pass (browser lặp360/390/1440 window widths), BE30/30 pass, FE build pass, diff check pass. Không HTTP/DB/Auth runtime/E2E hoặc visual/screenshots/keyboard audit claim; không dependency/DB writes.
- Thắng PR5/f03a6c0 đã sửa full font stack và mobile padding16; git merge-tree vẫn conflict PROGRESS với main2f1b00f, không nhận branch/chỉnh shared files thay owner. CART-02 còn chờ UI-01 bàn giao hợp lệ cho visual/keyboard acceptance. Comment review cũ về font/padding đã được giải quyết, không còn là blocker đó.
- Dũng foundation INT-01/02/ADM-01 hiện IN_REVIEW có source/tests; FE constants/CSS palette đã sửa đúng DESIGN. BE ORDER_STATUS_PRESENTATION vẫn khác palette DESIGN; BE test hiện kiểm enum BE/FE và palette FE/CSS nên pass không chứng minh BE palette. Không đổi status hoặc sửa constants owner khác; ORD-01 chờ ADM-01 bàn giao nghiệm thu. Không có task READY khác của Vũ.
- Counts mới từ main:1 READY,25 BLOCKED,4 IN_REVIEW,2 MERGED;0 IN_PROGRESS/DONE. Vũ1/8, tổng2/32. Source bàn giao Cart/components giữ exports, chỉ sửa fixture test và progress trong đợt này.

### Nghiệm thu CART-02 với UI-01 main630e7b0 — 12/12/2026

- Xác minh PR5 MERGED thật630e7b0, nhận shared CSS vào feature; không đổi task status của Thắng. CART-02 IN_PROGRESS trước acceptance → DONE sau review/tests, chưa MERGED trước GitHub merge.
- Thêm optional CDP evidence runner dùng Node WebSocket/Chrome cài sẵn, không dependencies: CART_TEST_EVIDENCE_DIR để lưu screenshots/results ngoài root tại D:\FULearning\Fall26\SDN302_B5\vu-cart-evidence. Render CartPage thật + shared CSS trong Auth fixture, không production Auth stub.
- Trusted keyboard CDP ở exact viewport360/390/1440: Tab table-region → quantity → remove → note → apply → menu link (skip disabled submit), focus outline visible, nhập qty4/note, Enter apply thành công; mobile ArrowRight cuộn table nội bộ, body không overflow. Visual đọc screenshots desktop/mobile, đã sửa table min-width600px tránh nghiền chữ/giá trên mobile. CDP Enter ban đầu thiếu text CR nên không activate, sửa event payload và chạy lại đủ pass.
- FE10/10 pass gồm current-product branches/snapshot/qty/note/provider tests + CDP; BE30/30, FE build, diff check pass. Không Auth runtime/Order HTTP/DB/E2E claim. Submit thật và Product fetch vẫn ORD-04; không coi build skeleton thay integration.
- Review source/diff: đúng files Vũ components/tests/progress, không secrets/generated evidence trong Git, không đổi shared CSS/routes/providers. Shared OrderItemsForm/Summary và CartPage default exports bàn giao cho Dũng ở INT-04 khi Auth thật có. Không cần human review theo quyền Vũ đã cấp.

### Xác nhận merge CART-02 — 12/12/2026

- PR4 MERGED thật8b969a7aa44f833268861d37b3b53edf6b481743, fetch xác minh remote/main; acceptance commitd50d968. Không bypass rules, không human review bắt buộc theo quyền riêng Vũ.
- CART-02 [x] MERGED; shared OrderItemsForm/Summary/CartPage và CSS trên main để Dũng nhận INT-04 khi AuthProvider thật có. Không mount production khi Auth import chưa có; submit/fetch API thuộc ORD-04.
- Counts32 rows thực:25 BLOCKED,4 IN_REVIEW,3 MERGED;0 READY/IN_PROGRESS/DONE. UI-01 PR5 merge thật nhưng row owner vẫn IN_REVIEW, không tự đánh task người khác hoàn thành. Tổng3/32=9.375%, Vũ2/8=25%.
- Sau merge kiểm tra task khác: ORD-01 chờ ADM-01 nghiệm thu (status IN_REVIEW, BE presentation palette còn lệch DESIGN); ORD-02 chờ Order/Product/Auth/Error source nghiệm thu; ORD-03..06 theo M tracker. Không có READY của Vũ, không làm thay owner khác.

### Vũ — INT-02 follow-up đang thực hiện · 13/12/2026

- Nhận origin/main bd0ed00, branch riêng fix/vu-foundation-auth-errors; fetch không có sửa ErrorHandler/AppError mới chưa bàn giao. Ngoại lệ foundation chỉ áp dụng INT-02, không triển khai Auth thay Thiết.
- IN_PROGRESS trước sửa → DONE sau review/tests: bổ sung allowlist INVALID_CREDENTIALS (401 đúng DESIGN §5.1) và DATABASE_UNAVAILABLE (503 chung theo §7.1). Giữ lịch sử MERGED của foundation; đây là sửa thiếu sót acceptance, không thêm task thứ 33.
- BE43 pass/1 Product DB skip; FE14/14 Chrome fixtures; FE build và diff --check pass. HTTP test Express5 thật xác minh 401/503/envelope; unknown/mismatched codes bị reject, raw error status503 vẫn sanitize500 (consumer phải dùng appError503 đúng code, không tin status tùy ý).
- Handover Thiết: appError(401, 'INVALID_CREDENTIALS') cho cả email/password sai; appError(503, 'DATABASE_UNAVAILABLE') khi service nhận diện DB unavailable. Không phân loại mọi lỗi DB thành503, không expose raw errors. Không sửa Auth/API/routes owner khác hoặc dependency; chưa DB runtime/Auth endpoint/E2E evidence. Chờ PR/merge để nhận code.
- PR #15 MERGED d5d374ce4ef26e58dbb60fce50d152c8fe25be4f (source732f663), GitHub và origin/main đã xác minh. Hai safe codes đã có trên main cho Thiết nhận; lỗi contract INT-02 nêu trong handover AUTH-05 đã được sửa. Mongo test reachable/evidence vẫn cần owner xác minh, không tự mở AUTH-02 hoặc đổi status task Thiết.
- ORD-02 còn BLOCKED vì AUTH-03 chưa có trên main; PROD-01 đã có. Không stub actor/middleware hoặc ghi DB. ORD-03 chờ ORD-02; ORD-04 chờ ORD-02/AUTH-04/PROD-03 và mốc INT-03/04; ORD-05/06 theo dependencies. Không còn task Vũ đủ điều kiện.
- Counts 32 rows hiện tại vẫn 12 MERGED/1 DONE/19 BLOCKED, 0 READY/IN_PROGRESS/IN_REVIEW; tổng13/32=40.625%, Vũ3/8=37.5%. Row ADM-02 owner vẫn DONE dù PR14 merge thật; đề nghị Dũng đồng bộ row/summary, không tự đổi nghiệm thu task người khác.

## 2. Team Progress Summary

| Thành viên | Module | Branch | Tổng task | DONE | MERGED | Tiến độ | Hiện tại | Task đang làm | Task READY sau prompt chung | Blocker |
|---|---|---|---:|---:|---:|---|---|---|---|---|
| Vũ | Customer Order Management | feature/user-orders | 8 | 0 | 3 | 3/8 = 37.5% | WAITING FOR DEPENDENCY | Không | Không | ORD-02 chờ AUTH-03 (PROD-01 đã có); còn lại theo M |
| Thắng | Product Management & Menu | feature/products | 8 | 0 | 4 | 4/8 = 50% | WAITING FOR DEPENDENCY | Không | Không còn task READY; PROD-02 chờ AUTH-03, PROD-03 chờ PROD-02/AUTH-04, PROD-05/07 chờ các mốc tích hợp theo M |
| Thiết | Authentication & Application Foundation | feature/auth | 8 | 0 | 7 | 7/8 = 87.5% | BLOCKED | Không | Không | Theo rows Auth và handover13/12; không tự đổi task owner khác |
| Dũng | Admin Order Management & Integration | feature/admin-orders | 8 | 1 | 3 | 4/8 = 50% | WAITING FOR DEPENDENCY | ADM-02 DONE | Không | PR ADM-02 cần GitHub CLI đăng nhập; INT-03/04 chờ artifacts từng mốc; ADM-03/INT-05 theo M |

DONE cột trên chỉ đếm trạng thái DONE; MERGED đếm riêng. Tiến độ = (DONE + MERGED) / tổng task của owner. Tổng thể cũng tính như vậy trên 32 task duy nhất. Test cases, files, shared rows, readiness và handover không được cộng thêm task. Một task chuyển DONE → MERGED chỉ đổi nhóm, không tăng số hoàn thành lần hai. Không so sánh effort giữa thành viên chỉ từ số task bằng nhau.

## 3. Task Status Convention và dependencies

| Status | Nghĩa / điều kiện |
|---|---|
| BLOCKED | Thiếu approval, interface hoặc implementation cần thiết; ghi blocker cụ thể |
| READY | Đủ điều kiện kỹ thuật để bắt đầu; **không tự cấp quyền triển khai** |
| IN_PROGRESS | Được giao task, kiểm tra dependency/source/ownership và đang triển khai |
| IN_REVIEW | Đã triển khai, đang kiểm tra hoặc chờ review; chưa đủ DoD |
| DONE | Đủ acceptance/DoD của task, tests phù hợp có evidence; chưa merge vào branch chung |
| MERGED | Đã merge thật vào branch chung, có commit/PR/evidence; artifacts đã kiểm tra có thể tiếp nhận |

- Cột checkbox duy nhất cho từng Task ID ở §4: `[ ]` cho BLOCKED/READY/IN_PROGRESS/IN_REVIEW; `[x]` chỉ cho DONE/MERGED. Khi đổi trạng thái phải cập nhật checkbox cùng lần. Không tạo checklist hoàn thành thứ hai.
- **I(tên interface): interface dependency.** Contract đã được owner/Vũ xác nhận thì có thể phát triển độc lập, dùng fixture trong test/dev có ghi rõ. Nguồn định nghĩa TASK_ASSIGNMENT §6.1–6.2; các interface contracts đã được **Vũ phê duyệt ngày 10/12/2026**, nhưng implementations chưa có. Các Task IDs ghi kèm I là bên cung cấp tương lai, không bắt chờ task đó DONE/MERGED để viết code theo interface.
- **M(Task ID): implementation dependency.** Cần đúng artifacts từ task đó đã được kiểm tra và có trong branch hiện tại, thông thường sau MERGED + đồng bộ. DONE ở branch cá nhân chưa mặc nhiên là đã bàn giao. Nếu dùng branch/commit phối hợp trước merge phải có owner đồng ý, ghi ref và kiểm tra trên branch nhận; không sửa nhãn MERGED khi chưa merge thật.
- Gate **A đã hoàn tất**. Readiness từng row xét I đã duyệt và M/source thật; không phải chuỗi chờ hoàn thành toàn module. Các dependency M không tạo vòng.
- DONE chỉ phản ánh phạm vi task: pure Model/validator/cart/UI có thể bàn giao với unit/component/browser fixture tests phù hợp, nhưng không tuyên bố API/feature thật hoàn thành bằng mock. Task API/integration/E2E cần implementation thật và DB test khi liên quan. Fixture không thay nghiệm thu đường truyền thật.
- Mỗi lần bàn giao cập nhật §5 từ task nguồn; chỉ ghi “Có thể dùng” khi source/tests/branch tiếp nhận đã được xác minh. “READY FOR INTEGRATION” không phải status mới và không được tự ghi khi chưa đủ evidence.

## 4. Detailed Task Tracking — 32 task duy nhất

**Quy ước hiện tại:** 1 READY/25 BLOCKED/4 IN_REVIEW; không task IN_PROGRESS/DONE/MERGED. INT-01/02/ADM-01 đã kiểm tra trên feature/admin-orders, đang chờ shared-owner review và merge; chưa coi là artifacts đã có trên main. DoD chung: đúng DESIGN/AGENTS, tests phù hợp task, owner review shared files, ghi evidence và giới hạn.

### 4.1. Vũ — 8 tasks

| Xong | Task ID | Owner / công việc | Dependency implementation / interface | Status | Điều kiện hoàn thành | Files/interface bàn giao | Kiểm tra thực tế | Branch / commit / PR | Blocker / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| [x] | CART-01 | Vũ — CartContext, logic giỏ và format VND | I(Cart, Auth) — AUTH-04 cung cấp Auth sau | MERGED | Một dòng/món, qty/limits/tổng, remove/clear; memory-only, identity isolation đúng; helper không fork | FE/src/contexts/CartContext.jsx; cartState.js; FE/src/utils/formatCurrency.js; useCart | 12/12/2026: FE node tests 10/10 (9 unit + 1 Chrome provider/Auth fixture); BE npm test 15/15; FE build pass; diff --check pass | main / merge 72aaeb9 / https://github.com/sel1mm/order-management/pull/3 (MERGED) | Vũ phê duyệt merge sau review/tests lại; AuthContext thật chưa có, không mount production. Session/401 thật nghiệm thu ORD-06; CART-02 đủ M(CART-01) |
| [x] | CART-02 | Vũ — OrderItemsForm/Summary và CartPage chỉnh giỏ | M(CART-01), I(Product/UI) | MERGED | Controlled draft/qty/note, summary preview phân biệt snapshot, empty/validation/keyboard/mobile; chưa coi submit tích hợp xong | FE/src/components/orders/OrderItemsForm.jsx; OrderSummary.jsx; FE/src/pages/user/CartPage.jsx và CSS colocate | 12/12/2026 FE10/10 gồm Chrome fixture 360/390/1440 window widths; BE15/15, FE build, diff check pass | main / merge8b969a7, acceptance d50d968 / https://github.com/sel1mm/order-management/pull/4 (MERGED) | UI-01 nhận từ main630e7b0; CDP viewport360/390/1440 screenshots + keyboard pass, đã review visual. Foundation UI đủ DoD; không submit/fetch API, ORD-04 mới tích hợp. Không mount routes/providers thay Dũng |
| [x] | ORD-01 | Vũ — Order Model, validator và money/snapshot rules | I(Order, Product, Error); M(ADM-01) cho status constants | MERGED | Schema/index/version, items distinct/safe integers, full replacement và validation thuần được test; không gọi đây là Order API | BE/src/models/orderModel.js; BE/src/validators/orderValidator.js; BE/test/order.test.js (phần thuần) | BE35/35, FE build pass; pure schema/validation only | main / 4bf0352 / PR #8 MERGED | Source b?n giao, kh?ng HTTP/DB/CAS integration claim. |
| [x] | ORD-02 | Vũ — USER create/list/detail Backend | M(ORD-01, PROD-01, AUTH-03, INT-02), I(Product) | MERGED | 3 endpoints create/list/detail thật; giá DB/snapshot/owner,401/403/404/409 đúng; HTTP test riêng + DB test, không cần chờ mount chung | BE/src/services/orderService.js base; BE/src/controllers/orderController.js; BE/src/routes/orderRoutes.js; BE/test/order.test.js | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / ee2b784 / PR23 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | ORD-03 | Vũ — Edit/cancel PENDING CAS Backend | M(ORD-02) | MERGED | 2 endpoints edit/cancel thật; ownership/state trước reprice, CAS/version increment, full replacement, stale409; test history và 2 edits/cancel cạnh tranh | BE/src/services/orderService.js; orderController/orderRoutes/orderValidator; BE/test/order.test.js | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / ee2b784 / PR23 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | ORD-04 | Vũ — USER orderApi + Cart submit thật | M(CART-02, ORD-02, AUTH-04, PROD-03, INT-03, INT-04), I(Order/UI) | MERGED | orderApi USER functions theo contract; create thật, chỉ clear sau201;409 giữ draft, timeout hướng MyOrders; không tự retry | FE/src/api/orderApi.js base; FE/src/pages/user/CartPage.jsx; createOrder integration | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / e3a4822 / PR24 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | ORD-05 | Vũ — MyOrders + OrderDetail base/USER | M(ORD-03, ORD-04, PROD-03, ADM-01, INT-04) | MERGED | List/detail/edit/cancel thật, snapshot/current price rõ, version đúng,404/409/draft/loading; bàn giao lượt chỉnh Detail/API/Service cho Dũng | FE/src/pages/user/MyOrdersPage.jsx; FE/src/pages/OrderDetailPage.jsx; FE/src/api/orderApi.js; CSS colocate | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / e3a4822 / PR24 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | ORD-06 | Vũ — Nghiệm thu module USER và bàn giao base | M(ORD-05, PROD-07) | MERGED | 5 APIs/UI thật; DESIGN T05–T11/T13/T16/T20/T21 phù hợp; logout/cart, build/BE tests/browser DB test; evidence + shared-file handover | BE/test/order.test.js; USER module và §5/§8 handover | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / 03ab1ca / PR25 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |

### 4.2. Thắng — 8 tasks

| Xong | Task ID | Owner / công việc | Dependency implementation / interface | Status | Điều kiện hoàn thành | Files/interface bàn giao | Kiểm tra thực tế | Branch / commit / PR | Blocker / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| [x] | UI-01 | Thắng — Tokens và shared CSS | I(UI) | MERGED | Đúng màu/font/spacing kế thừa và bổ sung DESIGN; native controls/focus/table-scroll; visual check không phá skeleton | FE/src/styles/variables.css; global.css; common.css | 12/12: Node 22.11.0/npm 10.9.0; FE build pass trên main2f1b00f; Chrome 158 DevTools emulation 1440/360/390: font stack đúng, padding 24px desktop/16px mobile, không tràn trang, bảng cuộn ngang; app ADM-01 hiện tại không tràn ngang; diff check pass | feature/products / PR #5 (đang cập nhật sync main2f1b00f) | CSS đã sửa và kiểm tra; shared ownership: CSS Thắng, `FE/src/main.jsx`/`FE/index.html` Dũng; Dũng được yêu cầu review PR; UI product chưa có để nghiệm thu ngoài fixture/app hiện tại. |
| [x] | PROD-01 | Thắng — Product Model, validator và Service | I(Product, Error); M(INT-01, INT-02) cho test DB guard/error implementation | MERGED | Enum/price/URL/active/available; Service CRUD/soft delete, query allowlist; unit/service DB test đúng, chưa coi HTTP API xong | BE/src/models/productModel.js; BE/src/validators/productValidator.js; BE/src/services/productService.js | 12/12/2026: BE 43/43 pass, guarded MongoDB CRUD on order_management_test with explicit-ID cleanup; diff check pass | main / b621e44 / PR #9 MERGED | Handover for ORD-02. No HTTP routes/auth middleware included; PROD-02 remains blocked on AUTH-03. |
| [x] | PROD-02 | Thắng — Product routes/controller và 5 API tests | M(PROD-01, AUTH-03) | MERGED | 5 APIs thật; public/ADMIN includeInactive, invalid token401, role403, soft delete204/lặp204/PATCH inactive409; DB test | BE/src/routes/productRoutes.js; BE/src/controllers/productController.js; BE/test/product.test.js | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / ee2b784 / PR23 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | PROD-03 | Thắng — Product API client | M(PROD-02, AUTH-04), I(Product) | MERGED | list/get/create/update/delete signatures + abort/envelope/DELETE void kiểm tra với HTTP thật | FE/src/api/productApi.js | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / e3a4822 / PR24 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | PROD-04 | Thắng — ProductForm controlled | I(Product/UI); M(UI-01) cho shared styles | MERGED | Create/edit reuse, integer/enum/URL, giữ draft/lỗi/submitting, native labels/keyboard; fixture chỉ test UI | FE/src/components/products/ProductForm.jsx và CSS colocate | 12/12/2026: FE 12/12 (Cart + ProductForm + Menu browser fixtures); Chrome exact 360/390/1440; FE build pass; BE 43/43; diff check pass | main / 0318e4b / PR #10 MERGED | UI-01 shared styles are merged; ProductForm has no HTTP or page integration. |
| [x] | PROD-05 | Thắng — ProductManagement tích hợp CRUD | M(PROD-03, PROD-04, AUTH-06, INT-03, INT-04) | MERGED | Page dùng 5 APIs thật; ADMIN guard, toggle availability, soft delete confirm, inactive readonly, states/refresh | FE/src/pages/admin/ProductManagementPage.jsx và CSS | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / e3a4822 / PR24 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | PROD-06 | Thắng — Menu/ProductCard độc lập | I(Product, Cart, Auth, UI); M(UI-01) | MERGED | Render/filter/fallback/availability/callbacks đúng; public/USER/ADMIN actions và keyboard/mobile test bằng fixture ghi rõ | FE/src/pages/user/MenuPage.jsx; FE/src/components/products/ProductCard.jsx và CSS | 12/12/2026: FE 12/12; Chrome exact 360/390/1440 verify filter, active visibility, role callbacks, unavailable action, loading/error/retry/empty, image fallback, focus/no overflow; FE build pass; BE 43/43 with guarded Product CRUD DB test; diff check pass | main / 6f93941 / PR #11 MERGED | Independent props/fixture UI only; API/Auth/router integration remains with PROD-02/03/07 and Dũng. |
| [x] | PROD-07 | Thắng — Menu nối Product/Cart + nghiệm thu Product | M(PROD-05, PROD-06, CART-01, AUTH-06, INT-03, INT-04) | MERGED | Menu fetch thật, addItem thực, đúng role/availability; 5 API tests/build/browser mobile/desktop; DESIGN T04/T17/T20 | Menu/ProductManagement/ProductForm/ProductCard; BE/test/product.test.js; handover | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / 03ab1ca / PR25 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |

### 4.3. Thiết — 8 tasks

| Xong | Task ID | Owner / công việc | Dependency implementation / interface | Status | Điều kiện hoàn thành | Files/interface bàn giao | Kiểm tra thực tế | Branch / commit / PR | Blocker / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| [x] | AUTH-01 | Thiết — User Model và auth validation | I(Auth/Error) | MERGED | Email normalized unique, hash select:false, role USER/ADMIN; strict body/password72-byte; schema/validation tests | BE/src/models/userModel.js default User; BE/src/validators/authValidator.js validateRegisterInput/validateLoginInput/isValidEmail; BE/test/auth.test.js | 12/12/2026 Node22.11.0/npm10.9.0: BE npm test 15/15 và FE build chạy lại pass trước merge; diff --check pass. Chưa DB unique concurrency | main / merge 326eca7fece82a4e700723c3fdb7934e105fa05b / https://github.com/sel1mm/order-management/pull/1 (merged) | Vũ cho phép merge không cần review, Thiết xác nhận trong chat; feature/auth đã nhận origin/main. Unique DB/concurrency kiểm tra ở AUTH-02/03 khi INT-01 sẵn sàng; chưa có API/hash/JWT |
| [x] | AUTH-02 | Thiết — Register/login Service và auth env | M(AUTH-01, INT-01, INT-02), I(Auth) | MERGED | Hash/JWT thật, register USER, duplicate409/generic login401; required DB/JWT config fail an toàn; unit/service DB tests | BE/src/services/authService.js; BE/src/config/env.js; database.js; BE/.env.example; BE/test/config.test.js | BE46/46 Mongo tests pass0skip; FE build pass; remote merge verified | main / a75c45d6f0e2846b1966b00e74b156412c62e001 / https://github.com/sel1mm/order-management/pull/16 | Service/config foundation đã có trên main; INT-03 dùng loadBusinessConfig để validate startup; chưa auth routes mount |
| [x] | AUTH-03 | Thiết — Middleware actor + 3 Auth APIs | M(AUTH-02) | MERGED | register/login/me thật, requireAuth/optionalAuth/requireRole, verify algorithm/exp/User; HTTP/DB role tests | BE/src/middlewares/authMiddleware.js; BE/src/routes/authRoutes.js; authController.js; BE/test/auth.test.js | BE47/47 real HTTP/Mongo tests pass0skip; remote merge verified | main / b616eaa08a637be0e8e34578c8ba255054ca2b76 / https://github.com/sel1mm/order-management/pull/17 | authRoutes và actor middleware sẵn cho Dũng INT-03 Auth mount ngay; không đợi AUTH-08 |
| [x] | AUTH-04 | Thiết — Auth API, Axios và AuthContext | M(AUTH-03), I(Auth/Cart) | MERGED | Client thật, bootstrap states/Retry, sessionStorage, logout/header,401 current-session guard; network không tự logout | FE/src/api/authApi.js; FE/src/api/axiosClient.js; FE/src/contexts/AuthContext.jsx | AuthContext11 HTTP/Mongo checks pass; BE48/48; FE build pass; known Cart fixture regression15/16, user explicitly directed merge unchanged | main / b3f7f9ddad6623e9835ffba68abd6c60d4ca19c0 / https://github.com/sel1mm/order-management/pull/20 | Vũ qua người dùng chỉ thị merge dù không review và giữ fixture Cart nguyên; PR nêu failure rõ. AuthProvider/useAuth, api functions và session guard bàn giao INT-04; no provider wiring changed |
| [x] | AUTH-05 | Thiết — Login/Register pages | I(Auth/UI); M(UI-01) cho styling | MERGED | Controlled/label/password/confirm/validation/states và callback tests; không gọi mock là login thật | FE/src/pages/auth/LoginPage.jsx; RegisterPage.jsx và CSS | 13/12: FE14/14 (Auth callback fixture16 checks), BE42 pass/1 Product DB skip, FE build pass; browser360/390/1440 screenshots, keyboard focus visible/no overflow. Không Auth HTTP/E2E | main / 29d37312cf9fc8b30f668d7cbb7feeaccdb81b2c / https://github.com/sel1mm/order-management/pull/6 (merged) | Phạm vi controlled pages/callback đã nghiệm thu; chưa mount production hoặc login thật. AUTH-04 và INT-04 sẽ cấp callbacks API/session/user |
| [x] | AUTH-06 | Thiết — ProtectedRoute, Navbar/Layout | I(Auth/UI); M(AUTH-04, UI-01) cho runtime | MERGED | Role UX/loading/error/returnTo an toàn; Navbar logout và layouts; component/browser harness kiểm tra thực auth state | FE/src/routes/ProtectedRoute.jsx; FE/src/components/common/Navbar.jsx; FE/src/layouts/UserLayout.jsx; AdminLayout.jsx và CSS | Auth layouts12 real HTTP/Mongo checks exact360/390/1440; keyboard/screenshots pass; BE48/48; FE17pass1 knownCartFixtureFail; build pass | main / dc2c25bf4db918013a6e60a7760a3def0d1675dd / https://github.com/sel1mm/order-management/pull/21 | ProtectedRoute/Navbar/UserLayout/AdminLayout sẵn cho INT-04 Auth. BrowserRouter ngoài AuthProvider bọc CartProvider. User directed merge without review while preserving known Vũ fixture failure. |
| [x] | AUTH-07 | Thiết — CLI createAdmin | M(AUTH-02) | MERGED | CLI hash/role đúng, refuse email tồn tại, input secret không log; tests DB riêng được phép, không cấp account dev/thật | BE/scripts/createAdmin.js; tests liên quan trong BE/test/auth.test.js | Actual CLI guarded Mongo test; BE48/48 pass0skip; remote merge verified | main / 12699aa785df81c0a51dece61c2128ac47ed4a1d / https://github.com/sel1mm/order-management/pull/18 | createAdmin service/CLI đã có trên main; không provision account thật. Env ADMIN_NAME/ADMIN_EMAIL/ADMIN_PASSWORD, refuse existing USER/ADMIN |
| [x] | AUTH-08 | Thiết — Nghiệm thu Auth/Role/session | M(AUTH-03, AUTH-05, AUTH-06, AUTH-07, INT-03, INT-04) | MERGED | 3 APIs/UI thật, DESIGN T01–T03/T22; old401 không xóa phiên mới, network retry/guards/build/BE tests; bàn giao | Auth module; BE/test/auth.test.js; evidence browser và handover | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / 03ab1ca / PR25 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |

### 4.4. Dũng — 8 tasks

| Xong | Task ID | Owner / công việc | Dependency implementation / interface | Status | Điều kiện hoàn thành | Files/interface bàn giao | Kiểm tra thực tế | Branch / commit / PR | Blocker / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| [x] | INT-01 | Dũng — Auth dependency và test DB foundation | I(Auth/Error/TestDB) đã duyệt; kiểm tra versions/compatibility/advisories là phần việc của task | MERGED | Một PR manifests/lockfiles pin deps đã duyệt, npm ci/engines/check phù hợp; test DB guard và cleanup records riêng không chạm DB dev | FE/BE package.json/lockfile nếu cần; BE/test test setup tối thiểu; hướng dẫn env test | BE31/31, FE10/10 browser/shared UI, build pass; npm ci/ls/audit0; xem handover ti?p qu?n | main / 1ba3c5b / PR #7 MERGED | V? nghi?m thu theo ngo?i l?; source v? tests ?? tr?n main. Kh?ng DB write/E2E claim. |
| [x] | INT-02 | Dũng — ErrorHandler/AppError và shared state UI | I(Error/UI) | MERGED | Error allowlist/sanitize/native async/HTTP errors, unit/HTTP tests; ErrorMessage/EmptyState presentational khi dùng lại; không đổi envelope | BE/src/utils/appError.js; BE/src/middlewares/errorHandler.js; BE/test/app.test.js; FE/src/components/common/ErrorMessage.jsx; EmptyState.jsx | BE31/31, FE10/10 browser/shared UI, build pass; npm ci/ls/audit0; xem handover ti?p qu?n | main / 1ba3c5b / PR #7 MERGED | V? nghi?m thu theo ngo?i l?; source v? tests ?? tr?n main. Kh?ng DB write/E2E claim. |
| [x] | ADM-01 | Dũng — Order constants, labels, StatusBadge | I(Order/UI) | MERGED | 4 enum/labels/màu đúng DESIGN, text không chỉ màu, constants và badge tests/visual check; không cần Order Service | BE/src/constants/orderStatus.js; FE/src/constants/orderStatus.js; FE/src/components/common/StatusBadge.jsx và CSS | BE31/31, FE10/10 browser/shared UI, build pass; npm ci/ls/audit0; xem handover ti?p qu?n | main / 1ba3c5b / PR #7 MERGED | V? nghi?m thu theo ngo?i l?; source v? tests ?? tr?n main. Kh?ng DB write/E2E claim. |
| [x] | ADM-02 | Dũng — ADMIN list/filter UI độc lập | I(Order, Auth, UI); M(ADM-01) | MERGED | OrderManagement states/filter/link và ADMIN action UI contract bằng fixtures rõ ràng; chưa sửa shared Detail/API/service | FE/src/pages/admin/OrderManagementPage.jsx và CSS; FE/test/adminOrders.test.js | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / bd0ed00 / PR14 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | INT-03 | Dũng — Backend integration theo đợt | I(Auth/Product/Order/Error); M theo từng mốc §4.5 | MERGED | Bàn giao riêng Auth, Product, USER Order trước ORD-04, ADMIN Order trước nghiệm thu ADM-03; mỗi mốc HTTP/role/health regression thật; không đợi INT-05 | BE/src/routes/index.js; BE/src/app.js; BE/src/server.js; BE/test/app.test.js | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / e3a4822 / PR24 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | INT-04 | Dũng — Providers, AppRoutes và UI integration theo đợt | I(Auth/Cart/Product/Order/UI); M theo từng mốc §4.5 | MERGED | Bàn giao providers và Login/Register/Menu/Cart, MyOrders/USER Detail, ADMIN routes theo từng mốc; imports CSS/lang/title/404 và guards đúng, không import page chưa tồn tại; không đợi INT-05 | FE/src/main.jsx; App.jsx; routes/AppRoutes.jsx; FE/index.html; HomePage/NotFoundPage phối hợp | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / e3a4822 / PR24 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | ADM-03 | Dũng — 3 ADMIN APIs + Detail/API shared integration | M(ORD-06, AUTH-03, INT-02, ADM-02, INT-03, INT-04) | MERGED | Vũ xác nhận bàn giao lượt Service/API/Detail/validator; list/detail/customer projection/status CAS thật,403/404/409 và UI; tests DB riêng | BE/src/routes/adminOrderRoutes.js; adminOrderController.js; services/orderService.js; validators/orderValidator.js (phối hợp); FE/src/api/orderApi.js; pages/OrderDetailPage.jsx | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / e3a4822 / PR24 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |
| [x] | INT-05 | Dũng — Tích hợp cuối, races và nghiệm thu cả nhóm | M(ADM-03, AUTH-08, PROD-07, ORD-06) | MERGED | Mount đủ16 APIs/9 pages, race DB thật USER vs ADMIN/2ADMIN, snapshot-at-read; E2E DB test/build/BE tests/mobile/keyboard; owners cùng xác minh lỗi mình | BE/test/adminOrder.test.js; app.test.js; integration routes/providers; handover evidence của cả nhóm | 13/12: BE50/50, FE18/18 zero skip; real HTTP/Mongo and Chrome360/390/1440; build/audit pass; final matrix below | main / 03ab1ca / PR25 | V? ti?p qu?n theo ngo?i l?13/12; owner g?c gi? nguy?n. Kh?ng dependency blocker; gi?i h?n test/browser xem final checkpoint. |

### 4.5. Mốc bàn giao INT-03/INT-04 — không thêm Task ID

Các mốc dưới đây thuộc 2 task có sẵn, **không cộng vào 32 tasks**. Hiện mọi mốc chưa bắt đầu/chưa kiểm tra/chưa bàn giao. Ghi evidence, commit và branch nhận ngay tại dòng mốc khi triển khai; status tổng task chỉ DONE khi đủ tất cả mốc. Consumer chỉ cần mốc mình dùng đã kiểm tra và hiện hữu trên branch, không phải đợi toàn task DONE. Trong dependencies ở §4, M(INT-03/04) hiểu là các mốc tương ứng bảng này, không phải mọi routes.

| Task / mốc | Implementation cần có trước mount | Bàn giao trước khi / consumer | Hiện trạng / evidence |
|---|---|---|---|
| INT-03 · Auth | AUTH-03 + INT-02 | AUTH-08; mount register/login/me, verify401 và health | Chưa có / — |
| INT-03 · Product | PROD-02 + Auth mount | PROD-05/PROD-07; public/ADMIN permissions thật | Chưa có / — |
| INT-03 · USER Orders | ORD-02, rồi bổ sung edit/cancel từ ORD-03 | **ORD-04 phải có create/list/detail mount trước khi Vũ tích hợp Order API**; ORD-05 cần đủ5 USER endpoints | Chưa có / — |
| INT-03 · ADMIN Orders | ADMIN routers/controllers từ ADM-03, Vũ bàn giao shared service | Nghiệm thu HTTP/UI ADM-03; đủ3 ADMIN endpoints, không đợi INT-05 | Chưa có / — |
| INT-04 · Auth providers/routes | AUTH-04/05/06 + UI-01 | AUTH-08; AuthProvider và Login/Register routes, ProtectedRoute | Chưa có / — |
| INT-04 · Cart provider | CART-01 + AuthProvider | ORD-04/PROD-07; AuthProvider bọc CartProvider, logout/identity test | Chưa có / — |
| INT-04 · Menu/Cart routes | PROD-06 + CART-02 + providers thực; nối API khi có | PROD-07/ORD-04; Menu tại / và Cart tại /cart | Chưa có / — |
| INT-04 · MyOrders/USER Detail | Pages từ ORD-05 + USER API mounts tương ứng | Nghiệm thu ORD-05/ORD-06; /orders và /orders/:id mode USER | Chưa có / — |
| INT-04 · ADMIN routes | ProductManagement từ PROD-05; OrderManagement/Detail ADMIN từ ADM-02/03; AUTH-06 | Nghiệm thu PROD-05 và ADM-03; /admin/products, /admin/orders, /admin/orders/:id mode ADMIN | Chưa có / — |

Dũng phối hợp từng lượt với owner: owner cung cấp exports/code theo contract, Dũng mount và test ngay khi artifact có, owner tiếp tục integration/acceptance. Consumer chưa DONE vẫn có thể cung cấp code cho mốc; không tạo vòng đòi consumer DONE trước khi mount. Không placeholder/fake endpoint hoặc import file chưa tồn tại. INT-05 chỉ nghiệm thu E2E/races/regression toàn hệ thống, không giữ lại route cần thiết tới cuối.

Mỗi mốc phải ghi source, test thật, branch/commit bàn giao và người nhận xác minh; sau sửa regression lại. Không ghi toàn INT-03/04 DONE khi mới bàn giao mốc đầu.

## 5. Shared Foundation & Handover Tracker

**I = interface contract TASK_ASSIGNMENT §6 đã được Vũ phê duyệt ngày 10/12/2026, không phải source sẵn dùng. “Chưa” ở cột kiểm tra/merge/dùng nghĩa chưa có evidence business, không phải skeleton chưa từng được kiểm tra.** Các source paths dưới đây dự kiến; những file có sẵn chỉ có behavior skeleton đã nêu. Tất cả components nghiệp vụ hiện **không sẵn sàng sử dụng**. Khi bàn giao phải ghi ref branch/commit nhận và evidence, không chỉ đổi checkbox task.

| Thành phần | Task ID | Owner | Người dùng | Interface chốt? | Implementation | Kiểm tra | Merge | Dùng được? | Source từ root / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| User Model | AUTH-01 | Thiết | Vũ, Dũng | Đã duyệt | Có trên main, MERGED | 6 auth unit/schema + 9 regression pass; FE build pass; DB unique concurrency chưa test | PR #1 / 326eca7 | Có cho Model/validation foundation sau đồng bộ; chưa runtime auth | BE/src/models/userModel.js default User; authValidator exports validateRegisterInput/validateLoginInput/isValidEmail; feature/auth đã nhận main 326eca7 |
| Auth Middleware/actor | AUTH-03 | Thiết | Vũ, Thắng, Dũng | Đã duyệt | Có trên main, MERGED | BE48/48, standalone HTTP/Mongo auth401/403/DB actor pass | PR17/b616eaa | Sẵn cho Dũng nhận và mount; chưa production E2E | requireAuth/optionalAuth/requireRole; req.actor{id,role}; default authRoutes mount /api/auth |
| AuthContext | AUTH-04 | Thiết | Vũ, Thắng, Dũng | Đã duyệt | Có trên main, MERGED | 11 browser HTTP/Mongo lifecycle checks pass; known Vũ Cart fixture fail giữ nguyên theo user | PR20/b3f7f9d | Sẵn cho Dũng nhận và mount; chưa production E2E | default AuthProvider; useAuth user/status/login/logout/retry/error; không import Cart |
| Login/Register pages | AUTH-05 | Thiết | Dũng | Đã duyệt | Có trên main, MERGED | FE14/14, callback/UI browser fixture; no Auth HTTP/DB | main / 29d37312 / PR #6 MERGED | Components available; real submit/session integration waits for AUTH-03/04 | FE/src/pages/auth/LoginPage.jsx, RegisterPage.jsx; onSubmit/user callback contract |
| Axios Client auth | AUTH-04 | Thiết | Cả nhóm | Đã duyệt | Có trên main, MERGED | HTTP real authApi + header/session-generation/late401 tests pass | PR20/b3f7f9d | Sẵn cho Dũng nhận và mount; chưa production E2E | shared axiosClient; named authApi register/login/getMe; một response interceptor, không auto retry |
| Navbar/Layout/ProtectedRoute | AUTH-06 | Thiết | Cả nhóm | Đã duyệt | Có trên main, MERGED | 12 real Auth/Cart/HTTP layout checks exact360/390/1440 pass; full FE17pass1 known fixture fail | PR21/dc2c25b | Sẵn cho Dũng nhận và mount; chưa production E2E | default Navbar/UserLayout/AdminLayout/ProtectedRoute({role,children}); BrowserRouter ngoài AuthProvider->CartProvider |
| Product Model | PROD-01 | Thắng | Vũ, Dũng | Đã duyệt | Có trên main, MERGED | BE tests 42 pass/1 DB test skipped on receiving branch | main / b621e44 / PR #9 MERGED | Available after sync; Product routes/auth still missing | BE/src/models/productModel.js; active/available/category/price |
| Product API | PROD-02, PROD-03 | Thắng | Vũ, Thắng | Đã duyệt | Chưa có | Chưa | Chưa | Không | BE/src/routes/productRoutes.js; FE/src/api/productApi.js; HTTP/client phân biệt |
| Tokens/shared CSS | UI-01 | Thắng | Cả nhóm | Đã duyệt | Có trên feature/products; PR #5 cập nhật font stack và mobile padding theo DESIGN | FE build pass; Chrome 158 DevTools visual emulation 1440/360/390 trên sync main2f1b00f; computed font/padding đúng, trang không overflow, table wrapper cuộn ngang | Chưa | Chưa (PR #5 open; Dũng được yêu cầu review main.jsx/index.html) | FE/src/styles/variables.css, global.css, common.css; integration files thuộc Dũng |
| CartContext | CART-01 | Vũ | Thắng, Thiết, Dũng | Đã duyệt | Có trên main; MERGED | Chạy lại 9 unit + Chrome provider fixture pass; chưa Auth thật | PR #3 / 72aaeb9 | Có cho foundation sau đồng bộ; chưa Auth runtime | FE/src/contexts/CartContext.jsx default CartProvider, named useCart; cartState.js; AuthProvider phải bọc CartProvider khi AUTH-04 có |
| formatCurrency | CART-01 | Vũ | Thắng, Dũng | Đã duyệt | Có trên main; MERGED | Unit vi-VN/VND chạy lại pass | PR #3 / 72aaeb9 | Có sau đồng bộ | FE/src/utils/formatCurrency.js named formatCurrency(amount); nonnegative safe integer VND |
| Order Model | ORD-01 | Vũ | Dũng | Đã duyệt | Có trên main, MERGED | BE35/35 before handover; pure schema/validation only | main / 4bf0352 / PR #8 MERGED | Available after sync; no API/DB/CAS service | BE/src/models/orderModel.js; version mapping |
| Order Service base | ORD-02, ORD-03, ORD-06 | Vũ | Dũng | Đã duyệt | Chưa có | Chưa | Chưa | Không | BE/src/services/orderService.js; cần bàn giao lượt sửa trước ADM-03 |
| Order API base | ORD-04, ORD-06 | Vũ | Dũng | Đã duyệt | Chưa có | Chưa | Chưa | Không | FE/src/api/orderApi.js; không client khác |
| OrderDetailPage base | ORD-05, ORD-06 | Vũ | Dũng | Đã duyệt | Chưa có | Chưa | Chưa | Không | FE/src/pages/OrderDetailPage.jsx; mode prop, lượt sửa được Vũ xác nhận |
| Order Status constants | ADM-01 | Dũng | Vũ, Thắng | Đã duyệt | Có trên main, MERGED | BE31/31; FE browser/shared UI tests and build pass | main / 1ba3c5b / PR #7 MERGED | Available after sync | BE/src/constants/orderStatus.js; FE/src/constants/orderStatus.js |
| StatusBadge | ADM-01 | Dũng | Vũ | Đã duyệt | Có trên main, MERGED | FE browser palette/label checks and build pass | main / 1ba3c5b / PR #7 MERGED | Available after sync | FE/src/components/common/StatusBadge.jsx; labels và palette DESIGN |
| Error Handler/AppError | INT-02 | Dũng | Thiết, Thắng, Vũ | Đã duyệt | Có trên main, MERGED | BE31/31 HTTP/unit; FE shared state browser checks pass | main / 1ba3c5b / PR #7 MERGED | Available after sync; AUTH-02 integration contract still needs review per latest handover | BE/src/middlewares/errorHandler.js; utils/appError.js; safe allowlist |
| AppRoutes | INT-04, INT-05 | Dũng | Cả nhóm | Đã duyệt | Home/404 | Chưa (business) | Chưa | Không (business) | FE/src/routes/AppRoutes.jsx; mount tăng dần exports thật |
| Backend route integration | INT-03, INT-05 | Dũng | Cả nhóm | Đã duyệt | Chỉ health | Chưa (business) | Chưa | Không (business) | BE/src/routes/index.js; app.js/server.js phối hợp Thiết |
| Provider integration | INT-04, INT-05 | Dũng | Vũ, Thiết, Thắng | Đã duyệt | Chưa Auth/Cart | Chưa | Chưa | Không | FE/src/main.jsx; App.jsx; Auth không import Cart |

Có thể viết ProductCard/ADMIN list theo I đã duyệt bằng fixture, nhưng chỉ xác nhận add-to-cart/API/Detail thật khi artifacts đã có trên branch và tests thành công. Không diễn giải cột Interface thành cột Implementation.

## 6. Readiness Checklist và thứ tự bàn giao

Bảng dưới diễn giải readiness ở §4, không thêm task/checkbox. **0 READY,19 BLOCKED,0 IN_REVIEW/IN_PROGRESS,1 DONE,12 MERGED.** Interface approval không thay M; dependencies chỉ mở sau khi artifacts đã được xác minh trên main hoặc có phối hợp/ref nhận branch rõ ràng.

| Thành viên | READY | BLOCKED và điều kiện mở khóa |
|---|---|---|
| Vũ | Không; CART-02 IN_REVIEW, CART-01 MERGED | ORD-01 chờ ADM-01; ORD-02 chờ ORD-01/PROD-01/AUTH-03/INT-02; ORD-03 chờ ORD-02; ORD-04 chờ CART-02/ORD-02/AUTH-04/PROD-03 + các mốc INT-03/04; ORD-05 chờ ORD-03/04/PROD-03/ADM-01 + INT-04; ORD-06 chờ ORD-05/PROD-07 |
| Thắng | UI-01 | PROD-01 chờ INT-01/02; PROD-02 chờ PROD-01/AUTH-03; PROD-03 chờ PROD-02/AUTH-04; PROD-04 và PROD-06 chờ UI-01; PROD-05 chờ PROD-03/04/AUTH-06 + INT-03/04; PROD-07 chờ PROD-05/06/CART-01/AUTH-06 + INT-03/04 |
| Thiết | Không; AUTH-01/05 MERGED | AUTH-02 chờ INT-02 contract/errors và Mongo test; AUTH-03/04/07 chờ AUTH-02; AUTH-06 chờ AUTH-04; AUTH-08 chờ AUTH-03/06/07 + mốc INT-03/04 |
| Dũng | Không; ADM-02 DONE | INT-03 Auth chờ AUTH-03; Product chờ PROD-02; USER Order chờ ORD-02/03; ADMIN Order chờ ADM-03. INT-04 Auth routes/providers chờ AUTH-04/06; Cart chờ AuthProvider; Menu/Cart routes chờ providers/API; USER/ADMIN pages chờ artifacts tương ứng. ADM-03 chờ ORD-06/AUTH-03/INT-03/04; INT-05 chờ ADM-03/AUTH-08/PROD-07/ORD-06 |

Readiness phụ thuộc task rows hiện tại và artifacts M thực sự đã bàn giao; interface approval không tự thay implementation dependency. ADM-02 đã DONE trên feature/admin-orders nhưng chưa merge vì chưa tạo được PR. Các mốc Auth/Product/USER Order/ADMIN Order của INT-03/04 chưa đủ implementation để mount thật; không dùng fixture thay thế API/provider.

**Đường bàn giao chính:** Thiết + Thắng → Vũ → Dũng → cả nhóm kiểm thử. Foundation INT-01/INT-02/ADM-01 của Dũng hiện đã được triển khai và kiểm tra cục bộ; đang chờ review/merge để mở khóa Auth/Models. I xác nhận độc lập với M nên không tạo vòng “ai cũng đợi người khác hoàn thành”. PROD-07 nhận CART-01, không đợi ORD-06; ORD-06 nhận PROD-07 nên không có vòng Cart/Menu nghiệm thu.

Khi task đạt DONE, owner ghi source/tests/ref, đề nghị review/merge; sau merge thật cập nhật MERGED và tracker. Consumer đồng bộ branch rồi xác minh source/test thực, mới đổi task phụ thuộc sang READY. Không suy ra readiness từ % hoàn thành module.

## 7. Quy trình bắt buộc và tránh conflict

| Thời điểm | Thực hiện |
|---|---|
| Trước task | Đọc AGENTS → DESIGN → TASK_ASSIGNMENT → PROGRESS mới nhất trên branch chung; đối chiếu branch cá nhân. Xác định owner/module/branch/Task ID, approval, I/M, shared owner và source thực. Chưa sẵn sàng: báo blocker, không làm thay dependency. Đủ điều kiện + được giao: cập nhật IN_PROGRESS trước code. |
| Sau task | So contract/AGENTS; chạy tests phù hợp; ghi kết quả thật (lệnh, ngày, môi trường DB test/mock/manual, pass/fail, giới hạn); cập nhật status/checkbox, handover/shared tracker, blocker phụ thuộc và summary/tổng thể. Dừng hoặc chỉ tiếp task đã giao. |
| Quyền cập nhật | Mỗi người cập nhật task của mình; không tự đánh DONE/MERGED task người khác. Consumer có thể đề nghị đổi readiness, owner xác minh và cập nhật row của mình. Dũng điều phối summary/merge progress, không tự tuyên bố task feature xong. |
| Git/branch | Đồng bộ PROGRESS branch chung trước sửa; Git setup Phase 3 đã tạo/push main và 4 feature branches; xem §9. Việc tạo nhánh không có nghĩa task nghiệp vụ đã merge. Thay đổi chỉ ở branch cá nhân chưa là bàn giao chung. Sau prompt triển khai chung được commit/push phần việc lên feature branch và chuẩn bị PR; Vũ phê duyệt merge main. |
| Conflict | Chỉ sửa row/section của mình và bàn giao liên quan, không rewrite toàn file sau mỗi task. Giữ cập nhật hợp lệ của mọi người, owner cùng Dũng đối chiếu commit/tests rồi tính lại summary, không chọn một phía làm mất tiến độ. |
| Tính số | Chỉ 32 rows §4; kiểm tra ID unique, status/checkbox đồng nhất, counts theo owner và tổng. Thêm/tách task phải được thống nhất, cập nhật denominator và dependency, không tự làm đẹp %. |

## 8. Handover Log

Chỉ ghi mốc bàn giao quan trọng, không log mỗi thay đổi nhỏ. Các dòng dưới đây ghi lại handover/merge đã xác minh; dòng khởi tạo tài liệu không tính tiến độ nghiệp vụ.

| Ngày | Thành viên / task | Nội dung | File/interface bàn giao | Kiểm tra | Branch / commit / PR | Người nhận | Còn tồn tại |
|---|---|---|---|---|---|---|---|
| 10/12/2026 | Khởi tạo tài liệu theo yêu cầu Vũ / không Task ID nghiệp vụ | Thiết lập tracker 32 tasks, 0% | PROGRESS.md và references; chưa bàn giao business source | Kiểm tra tài liệu, không business tests | Chưa có / — / — | Vũ review; cả nhóm sau approval | A; I chưa xác nhận; implementations chưa có |
| 12/12/2026 | Thiết / AUTH-01 | IN_REVIEW: User Model và strict auth input validation | default User; validateRegisterInput/validateLoginInput/isValidEmail | 6 auth unit/schema + 9 regression pass; FE build pass; Mongo ping refused, chưa DB integration | feature/auth / 87eb128 / PR #1 (draft) | Vũ review; Dũng/Vũ nhận sau review và xác minh ref | Chờ shared Model review; INT-01/02, UI-01 chưa có; chưa mount INT-03/04 |
| 12/12/2026 | Thiết / AUTH-01 merge theo phê duyệt Vũ | MERGED thật qua GitHub; không cần review theo chỉ thị mới được Thiết xác nhận | User Model, authValidator, auth.test.js | BE 15/15 và FE build chạy lại pass trước merge; remote main và branch nhận đã xác minh | main / 326eca7fece82a4e700723c3fdb7934e105fa05b / PR #1 merged | Vũ, Dũng có thể đồng bộ Model/validation foundation | Auth APIs chưa có; AUTH-02 chờ INT-01/02; AUTH-05 chờ UI-01 |
| 13/12/2026 | Thiết / AUTH-05 | MERGED: Login/Register controlled pages, validation/states/safe redirects theo UI-01 | LoginPage/RegisterPage default exports, onSubmit/user callback contract; CSS và tests | FE14/14; BE42 pass1 skip; build/diff pass; browser exact360/390/1440, keyboard focus; fixture không Auth HTTP | main / 29d37312cf9fc8b30f668d7cbb7feeaccdb81b2c / PR6 merged | Dũng nối INT-04 sau AUTH-04; Thiết nghiệm thu thật AUTH-08 | AUTH-02 thiếu errors mapping theo DESIGN và Mongo test; không giả auth integration |
| 13/12/2026 | Thiết / AUTH-02/03/04/06/07 | MERGED: service/config, actor/3 API, client/context, layouts/guards, CLI | PR16/17/18/20/21; source/exports theo tracker và handover mới | BE48/48 Mongo test0skip; FE targeted3/3, full17pass1 Cart fixture fail disclosed, build pass; screenshots/keyboard thật | main / PR16a75c45d,17b616eaa,18/12699aa,20b3f7f9d,21dc2c25b | Dũng INT-03/04; Vũ/Thắng dùng actor/client foundations | AUTH-08 chờ production Auth mounts; Vũ sửa fixture theo user; không ADMIN thật |
| 12/12/2026 | Thắng / UI-01 | IN_REVIEW sau xác minh FE build; CSS tokens/common classes đã push trên feature branch | variables.css, global.css, common.css; integration imports trong main.jsx và lang/title trong index.html | `npm run build` pass; desktop render chỉ có evidence từ commit dc53641, mobile chưa kiểm tra | feature/products / 8ca68fa (UI code dc53641) / chưa PR | Dũng review integration files theo ownership; Thiết và PROD-04/06 nhận CSS qua branch đã push | Chờ Dũng review main.jsx/index.html; chưa có browser check độc lập ở lượt này |
| 12/12/2026 | Dũng / INT-01, INT-02, ADM-01 | IN_PROGRESS: thêm order status constants/StatusBadge; AppError allowlist/error sanitization/shared UI states; test DB URI guard và cleanup record theo ObjectId sở hữu | BE/src/constants/orderStatus.js; FE/src/constants/orderStatus.js; FE/src/components/common/StatusBadge.jsx; BE/src/utils/appError.js; BE/src/middlewares/errorHandler.js; FE/src/components/common/ErrorMessage.jsx, EmptyState.jsx; BE/src/utils/testDatabase.js và tests | Chưa chạy: Node.js/npm không có trong shell; không cài được dependency/lockfile bcryptjs 3.0.3, jsonwebtoken 9.0.3; visual check chưa làm | feature/admin-orders / working tree | Vũ review các file shared; Dũng xử lý install/version verification | Cần npm install tạo lockfile, npm ci, BE tests, FE build và visual check trước DONE; không merge |
| 12/12/2026 | Thắng / UI-01 PR #5 review fixes | IN_REVIEW: đồng bộ origin/main 2f1b00f; resolve conflict PROGRESS giữ nguyên handover Thắng, Dũng và các cập nhật Vũ; sửa font stack đầy đủ/mobile padding 16px | FE/src/styles/variables.css; FE/src/styles/global.css; PROGRESS UI-01 rows; main.jsx/index.html không sửa | Node 22.11.0/npm 10.9.0; FE build pass sau sync; Chrome 158 DevTools visual checks + screenshots 1440x1000, 360x800, 390x844; font/padding, no overflow và table scroll pass; diff check pass | feature/products / PR #5 (đang cập nhật) | Shared ownership xác nhận: CSS thuộc Thắng; main.jsx/index.html thuộc Dũng; review request Dũng còn pending | Chưa merge; visual check gồm CSS probe và app ADM-01 hiện tại, chưa có product screens |
| 12/12/2026 | Dũng / INT-01, INT-02, ADM-01 | IN_REVIEW: sửa PENDING/CONFIRMED palette theo DESIGN; nghiệm thu foundation | BE deps/test DB guard/error handler/tests; FE status constants/Badge CSS/shared state components | BE npm ci/audit 0 vulnerabilities, Node 22.11.0/npm 10.9.0, npm ls pass, npm test 30/30; FE npm run build pass; browser visual check chưa khả dụng | feature/admin-orders / 25f5dfd (pushed) / PR pending (gh auth required) | Vũ review shared Order enum/UI/error foundation; cả nhóm nhận sau merge | ORD-01 vẫn BLOCKED theo M(ADM-01) đến khi merge vào main; Dũng không có quyền tự merge |
| 13/12/2026 | Dũng / ADM-02 | DONE: ADMIN order list/filter UI theo contract, hiển thị loading/error/empty và status; không nối API giả | FE/src/pages/admin/OrderManagementPage.jsx, CSS; FE/test/adminOrders.test.js và fixture | FE tests 13/13 (Chrome 360/390/1440), FE build pass; BE 42 pass/1 DB skip; diff check pass | feature/admin-orders / 07dc769; PR chưa tạo (gh CLI chưa đăng nhập) | Nhóm sau PR/merge | Chưa có ADMIN API/Auth runtime; ADM-03 cần dependencies Order/Auth và các mốc INT-03/04 |

## 9. Git repository — Phase 3

| Hạng mục | Kết quả đã xác minh |
|---|---|
| Repository | https://github.com/sel1mm/order-management.git |
| Project root | D:\FULearning\Fall26\SDN302_B5\project |
| Remote trước init | git ls-remote thành công, không refs/commits; không nested .git trong FE/BE |
| Branch chung | main; không code trực tiếp, feature PR cần review trước merge |
| Initial commit | 17fbd2920519d8be1a05bef63a4c17cb8596f60b — chore: initialize full-stack project and team documentation |
| Initial push | origin/main đã nhận; git ls-remote --heads xác nhận |
| Feature branches | feature/user-orders (Vũ), feature/products (Thắng), feature/auth (Thiết), feature/admin-orders (Dũng); local/remote đã tạo, upstream tương ứng |
| Baseline | Cả5 branches đã xác minh cùng initial commit sau initial push. Commit docs cập nhật kết quả này tiếp tục được fast-forward vào cả4 feature branches trước bàn giao; exact final refs trong Git và báo cáo ngoài project, tránh self-referential hash trong commit |
| Verification | Node22.11.0/npm10.9.0; BE npm test9/9 pass; FE build pass với VITE_API_BASE_URL=http://localhost:5000/api; npm ls --depth=0 FE/BE hợp lệ; lockfiles khớp manifests |
| Safety | 40 files ban đầu được kiểm tra/stage; không node_modules/dist/env local/dump; .npmrc và .env.example không secret; test URI giả phục vụ sanitize không phải credential thật |
| Business status | 0/32; approval đã gỡ,6 READY/26 BLOCKED; không implementation hoặc task IN_PROGRESS/DONE/MERGED |

Git workflow clone/switch/sync/PROGRESS/commit/push/PR xem README §8. Trước task dùng git fetch origin và git show origin/main:PROGRESS.md, đối chiếu source/branch nhận. Dũng điều phối integration, không tự ghi DONE task của người khác. Approval mới cho phép làm task READY sau prompt triển khai chung và commit/push feature branch/chuẩn bị PR; Vũ phê duyệt merge main. Chưa áp dụng branch protection tự động hoặc tạo PR bằng task này.

## 10. Approval handover — 10/12/2026

| Nội dung | Kết quả |
|---|---|
| Approval | Vũ duyệt DESIGN đầy đủ/trade-offs, TASK_ASSIGNMENT/interfaces, giữ32 tasks và dependency/handover |
| Dependency | Chỉ bcryptjs/jsonwebtoken, Dũng kiểm tra và bổ sung trong INT-01 sau prompt triển khai; không ESLint/Prettier/framework testing mới |
| Readiness | Dựa origin/main và source skeleton hiện tại:6 READY,26 BLOCKED,0/32 hoàn thành; không tạo implementation |
| Quyền Git | Thành viên commit/push task của mình trên feature branch/chuẩn bị PR sau prompt chung; Vũ phê duyệt merge main/thay đổi thiết kế. Lần cập nhật approval này được Vũ cho phép commit/push trực tiếp main |
| Bàn giao | Năm tài liệu approval/readiness; exact commit/push evidence trong Git và APPROVAL_REVIEW_REPORT.md ngoài root, không tự ghi hash của commit đang tạo |
| Chờ tiếp | Prompt triển khai chung; các M/source thực còn thiếu. Feature branches cần fetch/merge origin/main trước task; không tự cập nhật remote feature branches trong nhiệm vụ này |

### Bàn giao Thiết — 12/12/2026 (AUTH-01)

- Prompt triển khai đã nhận; gate APPROVED từ origin/main 82354e2. Clone riêng vì bản download không có .git, feature/auth đã merge origin/main trước code; giữ nguyên bản download.
- AUTH-01: READY → IN_PROGRESS trước code → IN_REVIEW sau tests. Chờ Vũ review shared Model; chưa DONE/MERGED. AUTH-02..08 giữ BLOCKED, không còn task READY của Thiết.
- Exports: default User; validateRegisterInput(body), validateLoginInput(body) trả object normalized mới, giữ password; lỗi Error status=400 với message cố định không chứa input. isValidEmail(email) dùng chung schema/validator. Không đổi errorHandler/AppError hoặc dependency của Dũng.
- Tests thật: npm ci FE/BE pass, manifests/locks giữ nguyên; BE npm test 15/15 gồm 6 auth unit/schema và 9 regression; FE build pass với VITE_API_BASE_URL cấu hình process; diff --check pass. Mongo read-only ping localhost:27017 ECONNREFUSED; không ghi/xóa DB hoặc tạo account. Unique DB/concurrency, hash/JWT, auth HTTP/browser/E2E chưa kiểm tra.
- Người nhận: Vũ review/merge; Dũng bàn giao INT-01 libraries/test DB guard và INT-02 AppError; Thắng bàn giao UI-01. Chưa có auth routes/providers để Dũng mount; sau AUTH-03 bàn giao INT-03 Auth; sau AUTH-04/05/06 bàn giao INT-04 Auth providers/routes.
- Ref: feature/auth / 87eb128aedba7a7b471faccfb7d3a8a7b3c2b945 đã push; Draft PR https://github.com/sel1mm/order-management/pull/1 vào main. Chưa có ref nhận hoặc merge main.
- Đề nghị Dũng cập nhật summary toàn cục sau đối chiếu: 32 rows hiện tại = 5 READY, 26 BLOCKED, 1 IN_REVIEW, 0 IN_PROGRESS/DONE/MERGED, hoàn thành 0/32. Summary ban đầu ngày 10/12 giữ để Dũng điều phối; không đổi task owner khác.

### Xác nhận merge Thiết — 12/12/2026 (AUTH-01)

- Chỉ thị mới của Thiết trong chat xác nhận phê duyệt của Vũ: merge PR #1 không cần review. Đây là ngoại lệ được cấp cho lượt merge này; không thay AGENTS/DESIGN hoặc mặc định quyền merge task khác. Không tạo review approval giả.
- PR #1 đã chuyển khỏi Draft và merge thật bằng merge commit 326eca7fece82a4e700723c3fdb7934e105fa05b; GitHub trả merged=true và git fetch xác minh commit thuộc origin/main. Source trước merge 99aac15; implementation 87eb128.
- feature/auth đã fast-forward nhận origin/main sau merge, không conflict; không chỉnh source trên main. Cập nhật tracker MERGED được thực hiện qua PR tài liệu riêng, chỉ PROGRESS.md và nằm trong yêu cầu cập nhật trạng thái của Thiết.
- Kiểm tra chạy lại trước merge: Node22.11.0/npm10.9.0; BE npm test 15/15 pass (6 auth unit/schema + 9 nền), FE npm run build pass với VITE_API_BASE_URL cấu hình process, diff --check pass. Không chạy test ghi DB; unique DB/concurrency, API/hash/JWT và UI/E2E chưa nghiệm thu.
- AUTH-01 [x] MERGED; 7 task còn lại BLOCKED. AUTH-02 đã có Model/validation nhưng thiếu INT-01 bcryptjs/jsonwebtoken/test DB guard và INT-02 AppError; AUTH-05 thiếu UI-01 variables/common CSS. Remote Dũng/Thắng vẫn d3d3ee1, source chỉ skeleton; không có ref bàn giao mới. Không còn task READY của Thiết.
- User Model/validators có thể nhận từ main/326eca7 sau đồng bộ và xác minh; actor/auth routes/provider chưa có. INT-03 Auth và INT-04 Auth providers/routes chờ exports từ các task tiếp theo, chưa mount trong lượt này.
- Counts từ 32 task rows: 5 READY, 26 BLOCKED, 1 MERGED, 0 IN_PROGRESS/IN_REVIEW/DONE; tổng nghiệm thu 1/32 = 3.125%, Thiết 1/8 = 12.5%. Đề nghị Dũng đối chiếu/cập nhật summary chung; các summary ngày 10/12 và handover trước đây là lịch sử, không phải trạng thái mới.

### Bàn giao Vũ — 12/12/2026 (CART-01)

- Đã nhận prompt triển khai; working tree ban đầu sạch, feature/user-orders fast-forward origin/main 26b604c trước code. Fetch cuối đợt vẫn cùng ref, giữ nguyên AUTH-01 MERGED và mọi cập nhật của Thiết.
- CART-01: READY → IN_PROGRESS trước code → IN_REVIEW sau tests. Chưa DONE/MERGED vì chờ review shared Cart/helper. Không tự làm CART-02 hoặc ORD-01..06 khi M chưa được bàn giao; không còn task READY của Vũ.
- Exports: default CartProvider và named useCart() đúng interface §6; items = {productId,productName,unitPrice,quantity}[] chỉ là preview; itemCount là tổng quantity. addItem(Product DTO) chỉ USER đã xác minh, active/available, qty1..99, tối đa20 dòng; lỗi action throw đồng bộ để page catch/giữ draft. Giá dòng đang có được giữ làm preview khi thêm trùng; Backend vẫn là nguồn giá thật.
- Identity key remount trước render khi user/status đổi; anonymous/loading/error/ADMIN không expose giỏ cũ và không thêm món. Memory-only, không storage/API, Auth đọc một chiều; không tạo production Auth stub hoặc sửa main/App/routes của Dũng. AuthContext.jsx chưa có nên chưa được mount/import provider vào app thật.
- Helper named formatCurrency(amount) dùng Intl vi-VN/VND, nhận safe integer không âm. Thắng/Dũng dùng lại, không fork. cartState.js là logic thuần nội bộ để test, không CartContext thứ hai.
- Tests thật: Node22.11.0/npm10.9.0; `node --test FE/test/*.test.js` với CART_TEST_CHROME trỏ Chrome cài sẵn: 10/10 pass (9 unit + 1 headless Chrome fixture thực render CartProvider); `npm test --prefix BE`:15/15 pass; `npm run build --prefix FE` với VITE_API_BASE_URL cấu hình process pass; `git diff --check` pass. Không thêm dependency/manifests/lockfiles hoặc sửa .env.
- Browser harness chỉ resolve Auth import sang fixture trong test bundle; kiểm tra action liên tiếp, lỗi đồng bộ/draft, remove/clear, đổi user/logout/loading/error/ADMIN không stale render, quay lại user không khôi phục giỏ, không storage và fresh remount. Không gọi đây là Auth integration, reload navigation hoặc E2E thật. Test ban đầu phát hiện lỗi test helper undefined/default và config bundle fixture, đã sửa test và chạy lại toàn bộ pass, không bỏ assertion.
- Build hiện tại chỉ regression skeleton, không chứng minh CartProvider production import vì app chưa mount. Chưa test Auth runtime/401 đến muộn, full browser reload, HTTP Order/Product, DB hoặc E2E; nghiệm thu session thật ở ORD-06 và INT-04. Không ghi/xóa DB hoặc cấp account.
- Người nhận: Thắng nhận useCart/addItem và helper sau review/ref; Thiết giữ useAuth contract, không import Cart; Dũng mount AuthProvider → CartProvider khi AUTH-04 có và verify session tại mốc INT-04. Shared files khác không sửa.
- Ref: feature/user-orders / implementation 52b2a0b đã push / https://github.com/sel1mm/order-management/pull/3 (OPEN, chờ review); chưa merge/ref nhận chung. Counts đối chiếu 32 rows:4 READY,26 BLOCKED,1 IN_REVIEW,1 MERGED,0 IN_PROGRESS/DONE; hoàn thành1/32=3.125%, Vũ0/8. Summary chung ngày10/12 còn cũ, đề nghị Dũng điều phối cập nhật, không sửa trạng thái task owner khác.

### Xác nhận review/merge Vũ — 12/12/2026 (CART-01)

- Vũ trực tiếp cho phép merge PR #3 không cần thành viên khác phê duyệt nếu review/tests đạt. Review source/ownership đúng CART-01, GitHub MERGEABLE/CLEAN, local merge-tree không conflict, không CI checks hoặc review approval giả.
- Chạy lại Node22.11.0/npm10.9.0: FE10/10 (9 unit + Chrome provider/Auth fixture), BE15/15, FE build và diff --check pass. Foundation acceptance đạt theo §3/§6; Auth runtime/late401/E2E vẫn ở ORD-06/INT-04, không claim đã tích hợp.
- PR #3 MERGED thật, merge commit 72aaeb9d3effcc87f97b0a02447bc6095e7aaa80 thuộc origin/main. Cập nhật progress trực tiếp main theo chỉ thị riêng của Vũ; không code nghiệp vụ trên main.
- CART-01 [x] MERGED; CART-02 READY vì M(CART-01) đã nhận và I(Product/UI) đã duyệt. ORD-01 vẫn BLOCKED: ADM-01 source chưa có; các ORD khác giữ nguyên dependencies. Thắng có branch mới nhưng UI-01 chưa merge/không có thỏa thuận nhận branch, không lấy source thay owner.
- Counts 32 rows sau merge:5 READY,25 BLOCKED,2 MERGED,0 IN_PROGRESS/IN_REVIEW/DONE; hoàn thành2/32=6.25%, Vũ1/8=12.5%. Summary chung cũ đề nghị Dũng đối chiếu; giữ nguyên trạng thái task owner khác.

### Kiểm tra dependency Thiết — main7020087 — 12/12/2026

- Working tree sạch trước fetch; feature/auth fast-forward main702008778067554a9053de26e1ad33e788b6d5cb. AGENTS có ngoại lệ riêng Agent Vũ, không áp dụng cho Thiết. DESIGN/TASK_ASSIGNMENT không đổi.
- INT-01: source từ main09fb2d3 đã có bcryptjs3.0.3/jsonwebtoken9.0.3, lockfile, testDatabase.js, TESTING.md. npm ci trên Node22.11.0/npm10.9.0 pass, không sửa manifest/lockfile; BE npm test29/29 pass gồm test DB guard thuần, FE build pass. Đây là consumer verification, không tự đổi IN_PROGRESS/DONE/MERGED task Dũng.
- INT-02 có appError/status-code allowlist và tests trên main. Chưa đủ Auth contract: appError(401, UNAUTHENTICATED) trả “Vui lòng đăng nhập.”, chưa có message “Email hoặc mật khẩu không đúng.” theo DESIGN5.1; thử mã mới bị TypeError. appError503 bị từ chối; lỗi thường status503 đi qua errorHandler thành500, không đạt DESIGN7.1 DB unavailable503. Tên internal code do Dũng quyết định; cần mapping an toàn đúng contract, không mutate error để bypass allowlist hoặc tự tạo handler Auth thứ hai.
- Mongo read-only ping localhost27017 lần này ECONNREFUSED; không ghi/xóa DB. Không có service/HTTP DB integration evidence; AUTH-02 giữ BLOCKED, không chuyển IN_PROGRESS để viết task chưa đủ M.
- UI-01 source variables/common/global CSS có trên origin/feature/products ad8adfd571c321d5abfa9b057aaf62e083baac13; main chưa có variables/common. Row UI-01 trên main/branch Thắng vẫn READY, chưa ref bàn giao hoặc đồng ý nhận branch trước merge; AUTH-05 giữ BLOCKED. Không tự merge/nhận branch thành viên khác.
- Integration regression cần Dũng/Vũ xác minh: FE/src/App.jsx trên main7020087 thay AppRoutes bằng trang ADM-01 Visual Test, nên UI hiện tại không render routes Home/404. FE build pass không chứng minh routing regression pass. Không sửa App.jsx thuộc Dũng; không đổi DESIGN để hợp thức hóa.
- Chờ Dũng hoàn thiện INT-02 safe login401/DB503 và evidence bàn giao, Mongo test reachable; Thắng/Vũ bàn giao UI-01 trên main hoặc ref phối hợp được xác nhận. 7 tasks Auth còn BLOCKED, AUTH-01 MERGED. Chưa triển khai service/route/UI mới, không sửa task owner khác; các ghi chú thiếu source trong handover trước là lịch sử đã được xác minh lại ở đây.

### Bàn giao Vũ — 12/12/2026 (CART-02)

- Sau nhận CART-01 main/72aaeb9 và progress a845dc5, đọc lại rules/design/assignment/progress/source, CART-02 READY → IN_PROGRESS trước code → IN_REVIEW sau tests. Chưa DONE/MERGED; không có task READY khác của Vũ.
- OrderItemsForm default: {draftItems,products=null,onChange,onRemove,disabled=false}; quantity giữ string khi gõ, parent validate/apply; products null nghĩa chưa đối chiếu, array dùng hiển thị current price/availability. Không HTTP; shared native controls/classes, semantic table/labels/keyboard scroll.
- OrderSummary default: {items,totalAmount,note='',priceSource='snapshot'}; items có subtotal. Snapshot render nguyên server subtotal/total, không tự tính lại; preview có nhãn rõ.
- CartPage default: dùng useCart, controlled qty/note draft, apply quantity sau validate toàn bộ, confirm bỏ món, empty link menu, reload-memory warning. Gửi đơn disabled với thông báo chưa tích hợp, không giả success; note chỉ local page draft. ORD-04 nối Product fetch/createOrder thật sau dependencies.
- Files: tạo 6 JSX/CSS tại components/orders và pages/user/CartPage; sửa test/fixtures/cartHarness.jsx và test/cartProvider.test.js để kiểm tra page/components cùng provider. Không sửa Auth/Product/shared tokens/router/main/manifests.
- Tests: FE10/10 pass, browser fixture thật render CartPage với Auth fixture/MemoryRouter, window widths360/390/1440; qty blank invalid giữ draft, valid apply, confirm cancel/remove, empty, disabled submit, label/focus/scroll region, body no overflow trong CSS fixture; snapshot supplied totals và text escaping. BE15/15, FE build, diff --check pass. Không thêm dependency hoặc ghi DB.
- Giới hạn: chưa visual/screenshots và keyboard end-to-end audit với UI-01 thật; Chrome headless window-size không cam kết viewport chính xác trên mọi OS. Native focus + semantic checks không thay full keyboard review. CSS chỉ feature layout, không fork tokens; UI-01 chưa main nên chưa production design-system acceptance. Chưa test Product current-price UI branch đầy đủ, Auth runtime/HTTP/E2E. Build skeleton chưa mount page, test bundle có compile/render page thật.
- Ref: feature/user-orders / 004fd6c đã push / https://github.com/sel1mm/order-management/pull/4 (OPEN, chưa merge); Dũng nhận exports để chuẩn bị INT-04 khi provider thật sẵn sàng, không mount sớm Auth import thiếu. Vũ review UI shared trước DONE; không tự merge PR mới theo quyền chỉ cấp cho PR#3.
- Counts hiện tại:4 READY,25 BLOCKED,1 IN_REVIEW,2 MERGED;0 IN_PROGRESS/DONE; tổng2/32=6.25%, Vũ1/8=12.5%. ORD-01 chờ ADM-01, ORD-02 chờ Models/Auth/Error; ORD-03..06 theo tracker. Không lấy source branch Thắng khi chưa phối hợp.

### Tiếp quản foundation Vũ — 12/12/2026

- Vũ cấp ngoại lệ chỉ UI-01/INT-01/INT-02/ADM-01; dùng fix/vu-foundation-acceptance từ maine47b49d, không đổi branch/phân công owner. Fetch xác minh branch Thắng không ahead main; Dũng handover06df008 ghi đã push palettecd03ef6 và chờ Vũ review/merge. Cherry-pick đúngcd03ef6 thành893cc3c, không lấy progress cũ ghi đè cập nhật mới. Fetch lại không có ref thay đổi trong lượt sửa.
- UI-01 xác minh PR5 MERGED630e7b0 và shared tokens/native controls thật qua browser CART-02 screenshots/CDP360/390/1440 đã nghiệm thu; không triển khai lại CSS. Có thể cập nhật MERGED theo quyền tiếp quản.
- INT-01: npm ci BE trên Node22.11.0/npm10.9.0, npm ls exact bcryptjs3.0.3/jsonwebtoken9.0.3, npm audit0 vulnerabilities. Không đổi manifests/locks. Guard sửa suffix chỉ _test đúng DESIGN, reject nested/encoded-slash path; bổ sung negative tests. Cleanup explicit owned IDs/confirmation/connected DB review; không chạy ghi DB thật trong foundation acceptance.
- INT-02: review error allowlist/envelope/native async/parser/sanitize, BE HTTP/unit pass; shared ErrorMessage/EmptyState render và retry/action callbacks trong Chrome fixture pass. Không rewrite code tốt, không Auth/DB API claim.
- ADM-01: nhận palette BE đã sửa từ Dũng; test exact BE/FE/CSS + computed browser pending/confirmed palette và4 text badges pass. Không tự dịch labels hoặc thay rules.
- Tests: BE31/31, FE10/10, FE build pass; npm ci/ls/audit pass, diff check pass. Screenshot/CDP shared UI evidence ngoài root từ CART-02; fixture không phải production Auth/E2E. Các tasks đang nghiệm thu trên branch này; đánh DONE trước PR, chỉ MERGED sau xác minh remote.

### X?c minh foundation merge v? readiness32 tasks

- PR7 MERGED1ba3c5ba790cae139009a0c4ec4d214313a1479d, source D?ng893cc3c v? acceptance d3436f0; remote ?? x?c minh. UI-01 MERGED theo PR5/630e7b0, INT-01/02/ADM-01 MERGED sau nghi?m thu ngo?i l?.
- READY m?i: V? ORD-01; Th?ng PROD-01/04/06; Thi?t AUTH-02/05; D?ng ADM-02. Nh?ng tasks kh?c v?n thi?u M th?c n?n BLOCKED. Counts:7 MERGED,7 READY,18 BLOCKED;0 IN_REVIEW/IN_PROGRESS/DONE. T?ng7/32=21.875%; V?2/8,Th?ng1/8,Thi?t1/8,D?ng3/8.

### ORD-01 Vũ — foundation Order

- Nhận mainaeb8f2e sau PR7 foundation merge; M(ADM-01) đủ, READY→IN_PROGRESS trước code→DONE sau review/tests. Model/validator thuần, không API/DB integration claim.
- Tạo BE/src/models/orderModel.js (default Order), BE/src/validators/orderValidator.js (isOrderId,validateOrderInput(body,{editing}),validateOrderVersion), BE/test/order.test.js. Snapshot subdocuments _id:false; constraints distinct1..20, integer money/qty, subtotal/total consistency, indexes user/status+createdAt, __v public version mapping. Validator strict allowlist/type, no mass assignment/operators, normalized cloned IDs/note/full replacement/version.
- BE35/35 pass (4 Order tests mới), FE build pass; FE10/10 đã pass đợt foundation. diff check pass, không dependency hoặc DB writes. Chưa Product/auth routes/HTTP/CAS: ORD-02/03 sau đủ dependencies thật, không coi schema constraints thay API validation.
- Source review đúng ownership, không secrets/generated hoặc source owner khác. ORD-01 DONE chờ merge; handover Model/validator cho Dũng nhận sau merge, không tự thêm ADMIN service.

### ORD-01 merge v? readiness cu?i ??t

- PR8 MERGED4bf0352a1264155d1e4dc9a40c340f91b749cd07, source8eaca38; remote/main x?c minh. ORD-01 [x] MERGED. Model/validator b?n giao tr?n main; D?ng ch? b? sung ADMIN sau ??ng l??t Order base/API/service.
- T?nh l?i32 rows:8 MERGED,6 READY,18 BLOCKED;0 DONE/IN_REVIEW/IN_PROGRESS. V?3/8=37.5%,Th?ng1/8=12.5%,Thi?t1/8=12.5%,D?ng3/8=37.5%; t?ng8/32=25%. READY: Th?ng PROD-01/04/06,Thi?t AUTH-02/05,D?ng ADM-02. Kh?ng tri?n khai c?c task n?y ngo?i ngo?i l? foundation.
- V? kh?ng c?n READY: ORD-02 thi?u PROD-01/AUTH-03 th?t, ORD-03 ch? ORD-02, ORD-04 thi?u ORD-02/AUTH-04/PROD-03/INT-03/04, ORD-05/06 theo tracker. Kh?ng t?o dependency stub ho?c DB account.

### Đồng bộ Thiết — 13/12/2026

- Resolve conflict PROGRESS khi nhận origin/main f15b835: giữ mọi summary/status mới của owner khác và append cả hai phần handover, không chọn bỏ toàn bộ một phía. Các rows AUTH-02/05 nhận readiness mới rồi Thiết kiểm tra source lại trước code. Các blocker cũ ở main7020087 được giữ như lịch sử.
- Người dùng cấp quyền triển khai liên tục/commit/push/PR/merge task của Thiết khi đủ DoD trong chat ngày13/12; không mở phạm vi owner khác hoặc bỏ kiểm tra dependencies.

### AUTH-05 bàn giao độc lập — 13/12/2026

- UI-01 source nhận từ mainf15b835 (mergeUI630e7b0); task READY → IN_PROGRESS trước code → DONE sau kiểm tra. Không thay AppRoutes/App/main hoặc shared CSS, không tạo auth provider/API stub.
- Default LoginPage({onSubmit,user=null}) và RegisterPage({onSubmit,user=null}); Login onSubmit phải authenticate + cập nhật session thật rồi trả {user}, Register onSubmit phải register thật thành công. Đây là callback dependency để INT-04/Auth API nối khi AUTH-04 có. Pages không tự gọi HTTP, fixture không mount production. Exports validateCredentials/loginDestination trong LoginPage và validateRegistration trong RegisterPage; không có services/client thứ hai.
- Login/Register CSS colocation/shared ui classes và tokens; email/name normalize, password giữ nguyên/72 UTF8 bytes, confirm local không gửi, loading/error/draft/single-flight, success/role redirect/local allowlist returnTo; errors không expose raw payload.
- Tests mới FE/test/authPages.test.js + fixtures/authPagesHarness.jsx:16 callback checks, không HTTP/DB/session. Lượt đầu test đếm nhầm15/16 checks thất bại, sửa assertion16 và chạy lại pass. Visual fixture output location ban đầu gây overflow, đã ẩn output test và kiểm tra lại exact viewport360/390 không overflow; production form không chứa output đó.
- Chạy FE node --test14/14 pass; BE npm test43 tests:42 pass,1 Product DB integration SKIP vì không cấu hình test URI; FE build pass. Browser bằng agent-browser Chrome desktop1440/mobile360/390, Tab focus outline solid ở email; screenshots/HTML fixture ngoài root C:/Users/quang/Downloads/thiet-auth-evidence-2026-12-13. Chưa kiểm UI với Auth API thật; nghiệm thu AUTH-08/INT-04 sau dependencies.
- Kiểm tra lại INT-02 tại mainf15b835: vẫn chỉ UNAUTHENTICATED401 “Vui lòng đăng nhập.”, không có “Email hoặc mật khẩu không đúng.”; AppError503 bị TypeError, lỗi thường status503 qua handler trả500. Dù owner tracker ghi nghiệm thu foundation, source chưa đạt Auth contract DESIGN5.1/7.1. Mongo read-only ping13/12 ECONNREFUSED. Không sửa owner errors, không dùng bypass hoặc làm task BLOCKED.
- AUTH-02 giữ BLOCKED; AUTH-03/04/07 phụ thuộc AUTH-02, AUTH-06 chờ AUTH-04, AUTH-08 chờ các mốc INT-03/04; không còn task độc lập READY sau AUTH-05. Dũng/Vũ cần hoàn thiện mapping errors đúng DESIGN; Dũng cung cấp Mongo test integration môi trường phù hợp; UI-01 không còn blocker. Không thay trạng thái task owner khác.

### AUTH-05 merge và điều kiện tiếp tục — 13/12/2026

- PR6 (trước là draft ghi chú dependency) đã viết lại title/body theo final scope AUTH-05, review diff7 files đúng owner, chuyển ready và merge theo quyền người dùng cấp13/12. Merge commit29d37312cf9fc8b30f668d7cbb7feeaccdb81b2c, source04c8176; git fetch xác minh trên main và feature/auth fast-forward nhận. Không tự mở quyền cho task khác.
- AUTH-05 [x] MERGED, AUTH-01 MERGED; các task AUTH-02/03/04/06/07/08 BLOCKED theo dependencies thực; không còn task độc lập READY. Pages sẵn để Dũng đọc/chờ integration; chưa mount routes hoặc provider thay owner.
- Counts32 rows sau kiểm tra Thiết: {"MERGED":12,"BLOCKED":19,"READY":1}; Thiết2/8=25%. Chỉ thay rows Thiết và handover liên quan; summary chung cần Dũng đối chiếu. Các owner statuses khác giữ nguyên kể cả khi notes/summary lịch sử khác nhau.

### Thiết — AUTH-02 DONE — 13/12/2026

- Evidence: BE46/46 pass0skip với Mongo riêng27027/test URI guard; FE build pass; hash/unique race/JWT/DB503/config tests pass.
- Scope/handover: Bàn giao register/login/verifyAccessToken/getUserById; loadAuthConfig/loadBusinessConfig. INT-03 Dũng dùng loadBusinessConfig tại server business startup, giữ health liveness; chưa mount APIs..
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-02 MERGED — 13/12/2026

- Evidence: BE46/46 Mongo tests pass0skip; FE build pass; remote merge verified.
- Scope/handover: Service/config foundation đã có trên main; INT-03 dùng loadBusinessConfig để validate startup; chưa auth routes mount.
- Ref: main / a75c45d6f0e2846b1966b00e74b156412c62e001 / https://github.com/sel1mm/order-management/pull/16. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-03 IN_PROGRESS — 13/12/2026

- Evidence: AUTH-02 đã merge và nhận source thực qua PR16; config/DB/service tests pass.
- Scope/handover: Triển khai requireAuth/optionalAuth/requireRole actor và 3 auth routes/controller, standalone HTTP DB tests; integration routes thuộc Dũng.
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-03 DONE — 13/12/2026

- Evidence: BE47/47 pass0skip với guard Mongo test27027; standalone HTTP register/login/me và401/403/409/503/role live pass; FE build pass.
- Scope/handover: Bàn giao default authRoutes để mount /api/auth; requireAuth/optionalAuth/requireRole và req.actor{id,role}; Dũng mount INT-03 Auth ngay khi nhận; loadBusinessConfig startup. Không tự sửa routes/index/app/server..
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-03 MERGED — 13/12/2026

- Evidence: BE47/47 real HTTP/Mongo tests pass0skip; remote merge verified.
- Scope/handover: authRoutes và actor middleware sẵn cho Dũng INT-03 Auth mount ngay; không đợi AUTH-08.
- Ref: main / b616eaa08a637be0e8e34578c8ba255054ca2b76 / https://github.com/sel1mm/order-management/pull/17. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-04 IN_PROGRESS — 13/12/2026

- Evidence: AUTH-03 source đã merge/nhận PR17; service/API tests thật pass.
- Scope/handover: Triển khai shared Axios auth lifecycle, API client và AuthContext bootstrap/Retry/late401 guard; không import Cart hoặc sửa provider wiring.
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-04 IN_REVIEW — 13/12/2026

- Evidence: AuthContext11 real HTTP/Mongo browser checks pass; FE build pass; full FE15/16 Cart fixture resolver fails; chưa merge.
- Scope/handover: Cần Vũ hoặc phê duyệt một dòng enforce pre cho Cart fixture plugin khi AuthContext thật có; không sửa Cart source. AUTH-07 độc lập tiếp tục..
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-07 IN_PROGRESS — 13/12/2026

- Evidence: AUTH-02 đã merge PR16 và service DB tests thật pass; task CLI độc lập với AuthContext.
- Scope/handover: CLI dùng ADMIN_NAME/ADMIN_EMAIL/ADMIN_PASSWORD env tạm, refuse existing, chỉ chạy testDB riêng/guard; không cấp ADMIN thật.
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-07 DONE — 13/12/2026

- Evidence: Actual CLI Mongo test pass: hash/private input/refuse duplicate/no USER promotion; BE48/48 pass0skip; FE build pass.
- Scope/handover: createAdmin service và BE/scripts/createAdmin.js dùng env ADMIN_NAME/ADMIN_EMAIL/ADMIN_PASSWORD; không args/default credentials; chỉ test account trong DB guard riêng, không provision thật.
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-07 MERGED — 13/12/2026

- Evidence: Actual CLI guarded Mongo test; BE48/48 pass0skip; remote merge verified.
- Scope/handover: createAdmin service/CLI đã có trên main; không provision account thật. Env ADMIN_NAME/ADMIN_EMAIL/ADMIN_PASSWORD, refuse existing USER/ADMIN.
- Ref: main / 12699aa785df81c0a51dece61c2128ac47ed4a1d / https://github.com/sel1mm/order-management/pull/18. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-04 IN_REVIEW — 13/12/2026

- Evidence: Auth API/Context11 checks thực HTTP/Mongo/browser pass; FE build pass; FE regression15pass1fail do Cart fixture resolver; chưa merge.
- Scope/handover: Người dùng13/12 yêu cầu giữ nguyên FE/test/cartProvider.test.js và chờ Vũ sửa plugin authFixture thêm enforce pre. AuthContext source sẽ ở Draft PR riêng; AUTH-06 chưa READY; AUTH-08 chờ INT-03/04 Dũng.
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-04 MERGED — 13/12/2026

- Evidence: AuthContext11 HTTP/Mongo checks pass; BE48/48; FE build pass; known Cart fixture regression15/16, user explicitly directed merge unchanged.
- Scope/handover: Vũ qua người dùng chỉ thị merge dù không review và giữ fixture Cart nguyên; PR nêu failure rõ. AuthProvider/useAuth, api functions và session guard bàn giao INT-04; no provider wiring changed.
- Ref: main / b3f7f9ddad6623e9835ffba68abd6c60d4ca19c0 / https://github.com/sel1mm/order-management/pull/20. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-06 IN_PROGRESS — 13/12/2026

- Evidence: AUTH-04 source đã merge PR20; UI-01/Cart foundation trên main; useAuth real HTTP lifecycle verified.
- Scope/handover: Triển khai ProtectedRoute/Navbar/UserLayout/AdminLayout. Dũng cần AuthProvider bọc CartProvider cho Navbar count khi mount INT-04; chưa sửa routes/providers owner.
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-06 DONE — 13/12/2026

- Evidence: Auth layouts12 real HTTP/Mongo checks tại exact360/390/1440, keyboard focus/nooverflow/screenshots pass; AuthContext11checks và pages16checks pass; BE48/48; FE17pass1knownCartFixtureFail; FE build pass.
- Scope/handover: ProtectedRoute(role,children) hoặc Outlet; Navbar/UserLayout/AdminLayout. Mount BrowserRouter ngoài AuthProvider bọc CartProvider, Navbar dùng useCart. Dũng INT-04 nối authApi login callback + context.login; INT-03 dùng loadBusinessConfig. Không sửa routes/providers owner..
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-06 MERGED — 13/12/2026

- Evidence: Auth layouts12 real HTTP/Mongo checks exact360/390/1440; keyboard/screenshots pass; BE48/48; FE17pass1 knownCartFixtureFail; build pass.
- Scope/handover: ProtectedRoute/Navbar/UserLayout/AdminLayout sẵn cho INT-04 Auth. BrowserRouter ngoài AuthProvider bọc CartProvider. User directed merge without review while preserving known Vũ fixture failure..
- Ref: main / dc2c25bf4db918013a6e60a7760a3def0d1675dd / https://github.com/sel1mm/order-management/pull/21. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Thiết — AUTH-08 BLOCKED — 13/12/2026

- Evidence: AUTH-01..07 đã MERGED thực tế; standalone HTTP/DB và Auth UI fixture đã kiểm thử, chưa production integration.
- Scope/handover: Chờ Dũng mount INT-03 Auth và INT-04 Auth providers/routes, dùng loadBusinessConfig startup. Main backend chỉ health, App vẫn ADM Visual Test. Vũ giữ quyền sửa Cart fixture regression. Không còn task READY khác.
- Ref: feature/auth / commit đang chuẩn bị. Không thay task owner khác hoặc claim integration ngoài phạm vi.

### Bàn giao Auth cuối đợt Thiết — 13/12/2026

- AUTH-01/02/03/04/05/06/07 [x] MERGED thật, Thiết7/8=87.5%; AUTH-08 BLOCKED, không còn READY. Counts32 rows={"MERGED":17,"BLOCKED":14,"DONE":1}. Không đổi statuses owner khác; Dũng đối chiếu summary chung.
- Dũng INT-03: import default authRoutes tại BE/src/routes/authRoutes.js, mount /api/auth; middleware named requireAuth/optionalAuth/requireRole. Actor chỉ{id,role}, DB hiện tại. Dùng loadBusinessConfig thay loadConfig ở business startup để DB/JWT bắt buộc, giữ health liveness; không log secret. Thiết chỉ cung cấp config export, không sửa server/app/routesIndex owner.
- Dũng INT-04: giữ BrowserRouter ngoài provider; AuthProvider bọc CartProvider rồi routes. LoginPage onSubmit async gọi authApi.login(input), auth.login(result), return result; RegisterPage onSubmit=authApi.register; user prop từ useAuth. Mount UserLayout/AdminLayout/ProtectedRoute role USER/ADMIN và pages thật, không import page chưa có. Navbar dùng useCart nên cần CartProvider, export có từ CART-01 main. Guard error có Retry, loading/error không render private. Không yêu cầu AUTH-08 DONE trước mount.
- createAdmin CLI: chỉ node scripts/createAdmin.js, inputs ADMIN_NAME/ADMIN_EMAIL/ADMIN_PASSWORD env tạm ngoài Git, yêu cầu business config; refuse email existing USER/ADMIN. Chỉ test account trên isolated _test DB ở lượt này, không provision ADMIN dev/thật.
- Runtime tests dùng mongod cài sẵn port27027/data folder ngoài root, không Mongo service/development DB. Lần tạo DB test mới gặp minimum free disk threshold; dùng lại suite _test đã được guard/index, không thay threshold (lệnh param thử bị từ chối). Cleanup chỉ IDs test sở hữu; Auth fixture sửa req.originalUrl để tracking IDs, đã dọn6 records test UUID/name của fixture cũ, finish asserts zero records. Không drop DB/collection.
- Tests cuối: BE npm test48/48 pass0skip; Auth pages/context/layout targeted3/3 pass với HTTP/Mongo thật cho Context/Layout; fullFE18 tests:17pass1fail ở Vũ Cart fixture. User chọn giữ fixture không sửa, sau đó chỉ thị Vũ cho merge; PR20/21 ghi failure rõ và merge theo ngoại lệ này, không tạo approval giả hoặc báo all-pass. Fix đề xuất cho Vũ: plugin authFixture trong FE/test/cartProvider.test.js thêm enforce pre để resolver thay AuthContext thật. Source Cart/fixture giữ nguyên.
- BuildFE pass. Auth layout screenshots exact360/390/1440 và keyboard focus solid/nooverflow đã xem. Evidence ngoài root C:/Users/quang/Downloads/thiet-auth-evidence-2026-12-13. AuthContext dump-dom virtual-time harness ban đầu timeout khi giữ delayed401, đổi test harness CDP real-time; layout harness ban đầu thiếu CSS và router đặt trong keyed Cart subtree, đã sửa đúng test wiring và chạy lại.
- Chưa test production mount/E2E vì origin/main backend chỉ health, App còn ADM Visual Test; chưa đánh AUTH-08 READY/DONE/MERGED. Chờ Dũng INT-03 Auth/INT-04 Auth providers/routes; regression fixture còn Vũ tiếp nhận. Chỉnh whitespace EOF riêng helper authBrowser.js sau diff check để final diff clean, không thay semantics đã test.

## DEMO photos & password ? 16/12/2026

IN_PROGRESS on feature/demo-photos-password, baseline PR30/main252f06e. User approved Abc@1234 (8 characters) instead of Abc@123; Auth policy unchanged. 30 real Wikimedia photos downloaded/visually reviewed/optimized, credits in README. Demo DB seed twice:11users/30products/61orders unchanged counts; only11passwordHashes/30imageUrls changed, other fields/orders unchanged, second run identical. HTTP login11/11new200/old401. Final regression/browser gates running; not READY/committed yet.

DEMO photos/password final acceptance DONE: BE61/61, FE23/23, BrowserRouter104/104, photoBrowser10/10, build/diffPASS. Demo11/30/61 unchanged;30photos;11new logins200/old401. Commit pending below; not claimed merged.

DEMO maintenance handover: commit2027febb0c9dc431daede562c4a6abfd27f54280 pushed on feature/demo-photos-password; PR https://github.com/sel1mm/order-management/pull/31 OPEN, not merged. Working tree clean. All final acceptance gates PASS as above. Main PR30 history unchanged.

### DEMO maintenance ? MERGED

User authorized merge; PR31 https://github.com/sel1mm/order-management/pull/31 MERGED via merge commit b91c2f810974b43032d1f824198b8a706daaa3bf. Source commit2027febb0c9dc431daede562c4a6abfd27f54280 preserved. Local main ff-only synchronized with origin/main, working tree clean. Premerge final gates BE61/61, FE23/23, BrowserRouter104/104, photoBrowser10/10 allPASS; no GitHub checks configured (empty statusCheckRollup, not claimed CI PASS). Earlier OPEN/pending notes are historical.


## Documentation handover and branch cleanup ? 16/12/2026

User requested moving the five management/report Markdown files into project root, simplifying README to project/setup/run instructions (BE npm start, FE npm run dev), and retaining only main plus original feature/auth, feature/products, feature/user-orders, feature/admin-orders branches. This supersedes historical outside-repository documentation policy. Image source/license credits moved intact to IMAGE_CREDITS.md. No runtime/database changes. Merged auxiliary branches removed; old local feature/vu-project-completion preserved first in verified complete Git bundle at C:/Users/MY PC/AppData/Local/Temp/opencode/vu-project-completion-backup.bundle because some old commits are not direct ancestors of main. Prior deleted remote product-order-enhancements ref pruned. Documentation branch to be removed after integration.
