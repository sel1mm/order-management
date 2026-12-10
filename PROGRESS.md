# PROGRESS — Tiến độ, dependencies và bàn giao

**Nguồn trạng thái thực tế duy nhất · Cập nhật: 10/12/2026**

Phân công/owners/interfaces: [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md). Contract và acceptance: [DESIGN.md](DESIGN.md). Quy trình bắt buộc: [AGENTS.md](AGENTS.md). Setup: [README.md](README.md).

## 1. Project Status

| Hạng mục | Hiện trạng |
|---|---|
| Phê duyệt thiết kế cuối cùng | Chờ Vũ xác nhận, gồm các trade-off DESIGN §15 |
| Phê duyệt phân công/interfaces | Chờ Vũ xác nhận TASK_ASSIGNMENT |
| Project gate | **BLOCKED BY APPROVAL** — chưa được giao implementation |
| Giai đoạn | Tài liệu và chuẩn bị review; không triển khai nghiệp vụ |
| Skeleton | Đã có FE Home/404/health, BE health/config/error và scripts nền; không tính vào tiến độ nghiệp vụ |
| Tài liệu | Đã bổ sung tracker theo yêu cầu; không tính vào 32 task nghiệp vụ |
| Tổng task nghiệp vụ/implementation | **32** (bao gồm foundation và integration phục vụ nghiệp vụ) |
| Hoàn thành | **0/32** (DONE + MERGED) |
| Đã merge | **0/32** |
| Tiến độ tổng thể | **0%** — đếm task, không phải phần trăm effort |
| Đang thực hiện/review | Không có task nghiệp vụ |
| Blockers | Approval; task cụ thể; auth dependencies chưa duyệt/cài; shared interfaces chưa xác nhận; business implementations chưa có |
| Branch chung/commit/PR | main tại origin; initial commit 17fbd2920519d8be1a05bef63a4c17cb8596f60b đã push, 4 feature branches đã tạo/push; chi tiết §9 |
| Cập nhật gần nhất | 10/12/2026 — khởi tạo tracker, chưa bàn giao nghiệp vụ |

**Gate A (không tính task):** Vũ phê duyệt thiết kế/phân công/interfaces cần dùng. Mọi task dưới đây hiện BLOCKED bởi A. Approval không tự cấp quyền code. Sau gate A, task đủ kỹ thuật có thể READY; chỉ chuyển IN_PROGRESS khi được giao cụ thể. Cài dependencies, cấp account, seed và Git operations cần quyền riêng theo AGENTS.

## 2. Team Progress Summary

| Thành viên | Module | Branch dự kiến | Tổng task | DONE | MERGED | Tiến độ | Hiện tại | Task đang làm | Tiếp theo sau approval/interface | Blocker |
|---|---|---|---:|---:|---:|---|---|---|---|---|
| Vũ | Customer Order Management | feature/user-orders | 8 | 0 | 0 | 0/8 = 0% | BLOCKED | Không | CART-01, ORD-01 | A; I(Auth/Cart/Product/Order); tích hợp cần M riêng |
| Thắng | Product Management & Menu | feature/products | 8 | 0 | 0 | 0/8 = 0% | BLOCKED | Không | UI-01, PROD-01 | A; I(Product/UI/Cart); tích hợp cần M riêng |
| Thiết | Authentication & Application Foundation | feature/auth | 8 | 0 | 0 | 0/8 = 0% | BLOCKED | Không | AUTH-01 | A; I(Auth/Error); cài auth libraries cần INT-01 |
| Dũng | Admin Order Management & Integration | feature/admin-orders | 8 | 0 | 0 | 0/8 = 0% | BLOCKED | Không | INT-01, INT-02, ADM-01 | A; dependency approval cho INT-01; I(Error/Order/UI) |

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
- **I(tên interface): interface dependency.** Contract đã được owner/Vũ xác nhận thì có thể phát triển độc lập, dùng fixture trong test/dev có ghi rõ. Nguồn định nghĩa TASK_ASSIGNMENT §6.1–6.2; hiện các I đều **dự thảo, chưa xác nhận**. Các Task IDs ghi kèm I là bên cung cấp tương lai, không bắt chờ task đó DONE/MERGED để viết code theo interface.
- **M(Task ID): implementation dependency.** Cần đúng artifacts từ task đó đã được kiểm tra và có trong branch hiện tại, thông thường sau MERGED + đồng bộ. DONE ở branch cá nhân chưa mặc nhiên là đã bàn giao. Nếu dùng branch/commit phối hợp trước merge phải có owner đồng ý, ghi ref và kiểm tra trên branch nhận; không sửa nhãn MERGED khi chưa merge thật.
- Tất cả rows §4 ngầm có dependency **A**. Cột dependency ghi phần còn lại; không phải chuỗi chờ hoàn thành toàn module. Các dependency M không tạo vòng.
- DONE chỉ phản ánh phạm vi task: pure Model/validator/cart/UI có thể bàn giao với unit/component/browser fixture tests phù hợp, nhưng không tuyên bố API/feature thật hoàn thành bằng mock. Task API/integration/E2E cần implementation thật và DB test khi liên quan. Fixture không thay nghiệm thu đường truyền thật.
- Mỗi lần bàn giao cập nhật §5 từ task nguồn; chỉ ghi “Có thể dùng” khi source/tests/branch tiếp nhận đã được xác minh. “READY FOR INTEGRATION” không phải status mới và không được tự ghi khi chưa đủ evidence.

## 4. Detailed Task Tracking — 32 task duy nhất

**Quy ước chung hiện tại cho mọi row:** BLOCKED bởi A; kết quả kiểm tra `Chưa chạy`; commit/PR `—`. Nhánh ghi trong từng row theo phân công; trạng thái Git thực tế xem §9, không suy ra task đã merge từ việc tạo nhánh. Files là đường dẫn từ root, không khẳng định đã tồn tại. DoD chung: đúng DESIGN/AGENTS, tests phù hợp task, error/validation/quyền nếu liên quan, owner review shared files, ghi evidence và giới hạn.

### 4.1. Vũ — 8 tasks

| Xong | Task ID | Owner / công việc | Dependency ngoài A | Status | Điều kiện hoàn thành | Files/interface bàn giao | Kiểm tra thực tế | Branch / commit / PR | Blocker / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| [ ] | CART-01 | Vũ — CartContext, logic giỏ và format VND | I(Cart, Auth) — AUTH-04 cung cấp Auth sau | BLOCKED | Một dòng/món, qty/limits/tổng, remove/clear; memory-only, identity isolation đúng; helper không fork | FE/src/contexts/CartContext.jsx; FE/src/utils/formatCurrency.js; useCart | Chưa chạy | feature/user-orders / — / — | A + I; logic thuần có thể phát triển trước Auth runtime; nghiệm thu session thật ở ORD-06 |
| [ ] | CART-02 | Vũ — OrderItemsForm/Summary và CartPage chỉnh giỏ | M(CART-01), I(Product/UI) | BLOCKED | Controlled draft/qty/note, summary preview phân biệt snapshot, empty/validation/keyboard/mobile; chưa coi submit tích hợp xong | FE/src/components/orders/OrderItemsForm.jsx; OrderSummary.jsx; FE/src/pages/user/CartPage.jsx và CSS colocate | Chưa chạy | feature/user-orders / — / — | A; chờ CART-01; dùng fixture Product chỉ cho UI, submit thật ở ORD-04 |
| [ ] | ORD-01 | Vũ — Order Model, validator và money/snapshot rules | I(Order, Product, Error); M(ADM-01) cho status constants | BLOCKED | Schema/index/version, items distinct/safe integers, full replacement và validation thuần được test; không gọi đây là Order API | BE/src/models/orderModel.js; BE/src/validators/orderValidator.js; BE/test/order.test.js (phần thuần) | Chưa chạy | feature/user-orders / — / — | A + I; chờ constants ADM-01 cho nghiệm thu, có thể viết schema/validation trước theo enum đã chốt |
| [ ] | ORD-02 | Vũ — USER create/list/detail Backend | M(ORD-01, PROD-01, AUTH-03, INT-02), I(Product) | BLOCKED | 3 endpoints create/list/detail thật; giá DB/snapshot/owner,401/403/404/409 đúng; HTTP test riêng + DB test, không cần chờ mount chung | BE/src/services/orderService.js base; BE/src/controllers/orderController.js; BE/src/routes/orderRoutes.js; BE/test/order.test.js | Chưa chạy | feature/user-orders / — / — | A; chờ Models/auth/errors thực; standalone test app không thay routes/index chung |
| [ ] | ORD-03 | Vũ — Edit/cancel PENDING CAS Backend | M(ORD-02) | BLOCKED | 2 endpoints edit/cancel thật; ownership/state trước reprice, CAS/version increment, full replacement, stale409; test history và 2 edits/cancel cạnh tranh | BE/src/services/orderService.js; orderController/orderRoutes/orderValidator; BE/test/order.test.js | Chưa chạy | feature/user-orders / — / — | A; chờ ORD-02; race với ADMIN xác nhận ở INT-05 |
| [ ] | ORD-04 | Vũ — USER orderApi + Cart submit thật | M(CART-02, ORD-02, AUTH-04, PROD-03, INT-03, INT-04), I(Order/UI) | BLOCKED | orderApi USER functions theo contract; create thật, chỉ clear sau201;409 giữ draft, timeout hướng MyOrders; không tự retry | FE/src/api/orderApi.js base; FE/src/pages/user/CartPage.jsx; createOrder integration | Chưa chạy | feature/user-orders / — / — | A; chờ API/auth providers/route thực trong branch; stub function không tính API đã tích hợp |
| [ ] | ORD-05 | Vũ — MyOrders + OrderDetail base/USER | M(ORD-03, ORD-04, PROD-03, ADM-01, INT-04) | BLOCKED | List/detail/edit/cancel thật, snapshot/current price rõ, version đúng,404/409/draft/loading; bàn giao lượt chỉnh Detail/API/Service cho Dũng | FE/src/pages/user/MyOrdersPage.jsx; FE/src/pages/OrderDetailPage.jsx; FE/src/api/orderApi.js; CSS colocate | Chưa chạy | feature/user-orders / — / — | A; chờ backend/orderApi; không giữ shared files khi đã bàn giao lượt cho Dũng |
| [ ] | ORD-06 | Vũ — Nghiệm thu module USER và bàn giao base | M(ORD-05, PROD-07) | BLOCKED | 5 APIs/UI thật; DESIGN T05–T11/T13/T16/T20/T21 phù hợp; logout/cart, build/BE tests/browser DB test; evidence + shared-file handover | BE/test/order.test.js; USER module và §5/§8 handover | Chưa chạy | feature/user-orders / — / — | A; cần Menu/Cart nối thật; race với ADMIN không đếm lại, kiểm tra ở INT-05 |

### 4.2. Thắng — 8 tasks

| Xong | Task ID | Owner / công việc | Dependency ngoài A | Status | Điều kiện hoàn thành | Files/interface bàn giao | Kiểm tra thực tế | Branch / commit / PR | Blocker / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| [ ] | UI-01 | Thắng — Tokens và shared CSS | I(UI) | BLOCKED | Đúng màu/font/spacing kế thừa và bổ sung DESIGN; native controls/focus/table-scroll; visual check không phá skeleton | FE/src/styles/variables.css; global.css; common.css | Chưa chạy | feature/products / — / — | A + token approval; không đổi UI language |
| [ ] | PROD-01 | Thắng — Product Model, validator và Service | I(Product, Error); M(INT-01, INT-02) cho test DB guard/error implementation | BLOCKED | Enum/price/URL/active/available; Service CRUD/soft delete, query allowlist; unit/service DB test đúng, chưa coi HTTP API xong | BE/src/models/productModel.js; BE/src/validators/productValidator.js; BE/src/services/productService.js | Chưa chạy | feature/products / — / — | A + I; không cần Cart/Auth để viết/test service; errors nền độc lập của Dũng |
| [ ] | PROD-02 | Thắng — Product routes/controller và 5 API tests | M(PROD-01, AUTH-03) | BLOCKED | 5 APIs thật; public/ADMIN includeInactive, invalid token401, role403, soft delete204/lặp204/PATCH inactive409; DB test | BE/src/routes/productRoutes.js; BE/src/controllers/productController.js; BE/test/product.test.js | Chưa chạy | feature/products / — / — | A; chờ auth thực; test app tạm không chờ mount chung |
| [ ] | PROD-03 | Thắng — Product API client | M(PROD-02, AUTH-04), I(Product) | BLOCKED | list/get/create/update/delete signatures + abort/envelope/DELETE void kiểm tra với HTTP thật | FE/src/api/productApi.js | Chưa chạy | feature/products / — / — | A; chờ APIs và Axios auth; có thể soạn client trước theo I |
| [ ] | PROD-04 | Thắng — ProductForm controlled | I(Product/UI); M(UI-01) cho shared styles | BLOCKED | Create/edit reuse, integer/enum/URL, giữ draft/lỗi/submitting, native labels/keyboard; fixture chỉ test UI | FE/src/components/products/ProductForm.jsx và CSS colocate | Chưa chạy | feature/products / — / — | A + I; không cần đợi API để phát triển form |
| [ ] | PROD-05 | Thắng — ProductManagement tích hợp CRUD | M(PROD-03, PROD-04, AUTH-06, INT-03, INT-04) | BLOCKED | Page dùng 5 APIs thật; ADMIN guard, toggle availability, soft delete confirm, inactive readonly, states/refresh | FE/src/pages/admin/ProductManagementPage.jsx và CSS | Chưa chạy | feature/products / — / — | A; chờ API/layout/router/provider runtime |
| [ ] | PROD-06 | Thắng — Menu/ProductCard độc lập | I(Product, Cart, Auth, UI); M(UI-01) | BLOCKED | Render/filter/fallback/availability/callbacks đúng; public/USER/ADMIN actions và keyboard/mobile test bằng fixture ghi rõ | FE/src/pages/user/MenuPage.jsx; FE/src/components/products/ProductCard.jsx và CSS | Chưa chạy | feature/products / — / — | A + I; không cần CartContext implementation để viết callback UI; chưa nghiệm thu nút thêm thật |
| [ ] | PROD-07 | Thắng — Menu nối Product/Cart + nghiệm thu Product | M(PROD-05, PROD-06, CART-01, AUTH-06, INT-03, INT-04) | BLOCKED | Menu fetch thật, addItem thực, đúng role/availability; 5 API tests/build/browser mobile/desktop; DESIGN T04/T17/T20 | Menu/ProductManagement/ProductForm/ProductCard; BE/test/product.test.js; handover | Chưa chạy | feature/products / — / — | A; chờ CartContext của Vũ và runtime |

### 4.3. Thiết — 8 tasks

| Xong | Task ID | Owner / công việc | Dependency ngoài A | Status | Điều kiện hoàn thành | Files/interface bàn giao | Kiểm tra thực tế | Branch / commit / PR | Blocker / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| [ ] | AUTH-01 | Thiết — User Model và auth validation | I(Auth/Error) | BLOCKED | Email normalized unique, hash select:false, role USER/ADMIN; strict body/password72-byte; schema/validation tests | BE/src/models/userModel.js; BE/src/validators/authValidator.js; BE/test/auth.test.js phần nền | Chưa chạy | feature/auth / — / — | A + I; không cần đợi ADMIN management |
| [ ] | AUTH-02 | Thiết — Register/login Service và auth env | M(AUTH-01, INT-01, INT-02), I(Auth) | BLOCKED | Hash/JWT thật, register USER, duplicate409/generic login401; required DB/JWT config fail an toàn; unit/service DB tests | BE/src/services/authService.js; BE/src/config/env.js; database.js; BE/.env.example; BE/test/config.test.js | Chưa chạy | feature/auth / — / — | A; chờ dependency auth được Vũ duyệt và Dũng tích hợp; phối hợp startup không sửa server.js thay Dũng |
| [ ] | AUTH-03 | Thiết — Middleware actor + 3 Auth APIs | M(AUTH-02) | BLOCKED | register/login/me thật, requireAuth/optionalAuth/requireRole, verify algorithm/exp/User; HTTP/DB role tests | BE/src/middlewares/authMiddleware.js; BE/src/routes/authRoutes.js; authController.js; BE/test/auth.test.js | Chưa chạy | feature/auth / — / — | A; actor không tin role/userId client; standalone HTTP tests trước mount chung |
| [ ] | AUTH-04 | Thiết — Auth API, Axios và AuthContext | M(AUTH-03), I(Auth/Cart) | BLOCKED | Client thật, bootstrap states/Retry, sessionStorage, logout/header,401 current-session guard; network không tự logout | FE/src/api/authApi.js; FE/src/api/axiosClient.js; FE/src/contexts/AuthContext.jsx | Chưa chạy | feature/auth / — / — | A; Axios skeleton có sẵn nhưng auth chưa có; không import CartContext |
| [ ] | AUTH-05 | Thiết — Login/Register pages | I(Auth/UI); M(UI-01) cho styling | BLOCKED | Controlled/label/password/confirm/validation/states và callback tests; không gọi mock là login thật | FE/src/pages/auth/LoginPage.jsx; RegisterPage.jsx và CSS | Chưa chạy | feature/auth / — / — | A + I; có thể viết UI trước AUTH-04, nghiệm thu thật ở AUTH-08 |
| [ ] | AUTH-06 | Thiết — ProtectedRoute, Navbar/Layout | I(Auth/UI); M(AUTH-04, UI-01) cho runtime | BLOCKED | Role UX/loading/error/returnTo an toàn; Navbar logout và layouts; component/browser harness kiểm tra thực auth state | FE/src/routes/ProtectedRoute.jsx; FE/src/components/common/Navbar.jsx; FE/src/layouts/UserLayout.jsx; AdminLayout.jsx và CSS | Chưa chạy | feature/auth / — / — | A; provider/router mount chung thuộc Dũng, không circular cart |
| [ ] | AUTH-07 | Thiết — CLI createAdmin | M(AUTH-02) | BLOCKED | CLI hash/role đúng, refuse email tồn tại, input secret không log; tests DB riêng được phép, không cấp account dev/thật | BE/scripts/createAdmin.js; tests liên quan trong BE/test/auth.test.js | Chưa chạy | feature/auth / — / — | A; tạo tài khoản thật cần yêu cầu provision riêng, không nằm trong task docs |
| [ ] | AUTH-08 | Thiết — Nghiệm thu Auth/Role/session | M(AUTH-03, AUTH-05, AUTH-06, AUTH-07, INT-03, INT-04) | BLOCKED | 3 APIs/UI thật, DESIGN T01–T03/T22; old401 không xóa phiên mới, network retry/guards/build/BE tests; bàn giao | Auth module; BE/test/auth.test.js; evidence browser và handover | Chưa chạy | feature/auth / — / — | A; logout-clear Cart thực được Vũ kiểm thêm ORD-06/cả nhóm INT-05, không buộc Auth chờ toàn Order |

### 4.4. Dũng — 8 tasks

| Xong | Task ID | Owner / công việc | Dependency ngoài A | Status | Điều kiện hoàn thành | Files/interface bàn giao | Kiểm tra thực tế | Branch / commit / PR | Blocker / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| [ ] | INT-01 | Dũng — Auth dependency và test DB foundation | I(Auth/Error/TestDB); approval riêng auth dependencies | BLOCKED | Một PR manifests/lockfiles pin deps đã duyệt, npm ci/engines/check phù hợp; test DB guard và cleanup records riêng không chạm DB dev | FE/BE package.json/lockfile nếu cần; BE/test test setup tối thiểu; hướng dẫn env test | Chưa chạy | feature/admin-orders / — / — | A + dependency approval; không thêm test framework hoặc account mặc định |
| [ ] | INT-02 | Dũng — ErrorHandler/AppError và shared state UI | I(Error/UI) | BLOCKED | Error allowlist/sanitize/native async/HTTP errors, unit/HTTP tests; ErrorMessage/EmptyState presentational khi dùng lại; không đổi envelope | BE/src/utils/appError.js; BE/src/middlewares/errorHandler.js; BE/test/app.test.js; FE/src/components/common/ErrorMessage.jsx; EmptyState.jsx | Chưa chạy | feature/admin-orders / — / — | A + I; errorHandler skeleton chưa phải business error support; có thể merge sớm không cần ADM-03 |
| [ ] | ADM-01 | Dũng — Order constants, labels, StatusBadge | I(Order/UI) | BLOCKED | 4 enum/labels/màu đúng DESIGN, text không chỉ màu, constants và badge tests/visual check; không cần Order Service | BE/src/constants/orderStatus.js; FE/src/constants/orderStatus.js; FE/src/components/common/StatusBadge.jsx và CSS | Chưa chạy | feature/admin-orders / — / — | A + I; có thể phát triển/merge sớm; styles theo tokens, không sửa global CSS |
| [ ] | ADM-02 | Dũng — ADMIN list/filter UI độc lập | I(Order, Auth, UI); M(ADM-01) | BLOCKED | OrderManagement states/filter/link và ADMIN action UI contract bằng fixtures rõ ràng; chưa sửa shared Detail/API/service | FE/src/pages/admin/OrderManagementPage.jsx và CSS | Chưa chạy | feature/admin-orders / — / — | A + I; không cần chờ Order base để viết list UI, chưa báo API integration xong |
| [ ] | INT-03 | Dũng — Backend integration theo đợt | I(Auth/Product/Order/Error); M theo từng mốc §4.5 | BLOCKED | Bàn giao riêng Auth, Product, USER Order trước ORD-04, ADMIN Order trước nghiệm thu ADM-03; mỗi mốc HTTP/role/health regression thật; không đợi INT-05 | BE/src/routes/index.js; BE/src/app.js; BE/src/server.js; BE/test/app.test.js | Chưa chạy | feature/admin-orders / — / — | A; không chờ toàn Order để mở Auth/Product; DONE đợt đầu không có nghĩa16 endpoints đã mount |
| [ ] | INT-04 | Dũng — Providers, AppRoutes và UI integration theo đợt | I(Auth/Cart/Product/Order/UI); M theo từng mốc §4.5 | BLOCKED | Bàn giao providers và Login/Register/Menu/Cart, MyOrders/USER Detail, ADMIN routes theo từng mốc; imports CSS/lang/title/404 và guards đúng, không import page chưa tồn tại; không đợi INT-05 | FE/src/main.jsx; App.jsx; routes/AppRoutes.jsx; FE/index.html; HomePage/NotFoundPage phối hợp | Chưa chạy | feature/admin-orders / — / — | A; Route chỉ đăng ký khi implementation có trong branch; không placeholder giả thành công |
| [ ] | ADM-03 | Dũng — 3 ADMIN APIs + Detail/API shared integration | M(ORD-06, AUTH-03, INT-02, ADM-02, INT-03, INT-04) | BLOCKED | Vũ xác nhận bàn giao lượt Service/API/Detail/validator; list/detail/customer projection/status CAS thật,403/404/409 và UI; tests DB riêng | BE/src/routes/adminOrderRoutes.js; adminOrderController.js; services/orderService.js; validators/orderValidator.js (phối hợp); FE/src/api/orderApi.js; pages/OrderDetailPage.jsx | Chưa chạy | feature/admin-orders / — / — | A; chưa được đụng shared order files trước bàn giao; không Service/Model V2 |
| [ ] | INT-05 | Dũng — Tích hợp cuối, races và nghiệm thu cả nhóm | M(ADM-03, AUTH-08, PROD-07, ORD-06) | BLOCKED | Mount đủ16 APIs/9 pages, race DB thật USER vs ADMIN/2ADMIN, snapshot-at-read; E2E DB test/build/BE tests/mobile/keyboard; owners cùng xác minh lỗi mình | BE/test/adminOrder.test.js; app.test.js; integration routes/providers; handover evidence của cả nhóm | Chưa chạy | feature/admin-orders / — / — | A; Dũng điều phối, không tự đánh DONE task người khác; DESIGN T12/T14–T19 và regression toàn bộ |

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

**I = dự thảo TASK_ASSIGNMENT §6, chưa xác nhận. “Chưa” ở cột kiểm tra/merge/dùng nghĩa chưa có evidence business, không phải skeleton chưa từng được kiểm tra.** Các source paths dưới đây dự kiến; những file có sẵn chỉ có behavior skeleton đã nêu. Tất cả components nghiệp vụ hiện **không sẵn sàng sử dụng**. Khi bàn giao phải ghi ref branch/commit nhận và evidence, không chỉ đổi checkbox task.

| Thành phần | Task ID | Owner | Người dùng | Interface chốt? | Implementation | Kiểm tra | Merge | Dùng được? | Source từ root / ghi chú |
|---|---|---|---|---|---|---|---|---|---|
| User Model | AUTH-01 | Thiết | Vũ, Dũng | Chưa | Chưa có | Chưa | Chưa | Không | BE/src/models/userModel.js; unique email/projection |
| Auth Middleware/actor | AUTH-03 | Thiết | Vũ, Thắng, Dũng | Chưa | Chưa có | Chưa | Chưa | Không | BE/src/middlewares/authMiddleware.js; actor{id,role} |
| AuthContext | AUTH-04 | Thiết | Vũ, Thắng, Dũng | Chưa | Chưa có | Chưa | Chưa | Không | FE/src/contexts/AuthContext.jsx; status/Retry/current session |
| Axios Client auth | AUTH-04 | Thiết | Cả nhóm | Chưa | Chỉ skeleton | Chưa (auth) | Chưa | Không (auth) | FE/src/api/axiosClient.js; baseURL/timeout có sẵn, auth chưa có |
| Navbar/Layout/ProtectedRoute | AUTH-06 | Thiết | Cả nhóm | Chưa | Chưa có | Chưa | Chưa | Không | FE/src/components/common/Navbar.jsx; layouts/UserLayout.jsx, AdminLayout.jsx; routes/ProtectedRoute.jsx |
| Product Model | PROD-01 | Thắng | Vũ, Dũng | Chưa | Chưa có | Chưa | Chưa | Không | BE/src/models/productModel.js; active/available/category/price |
| Product API | PROD-02, PROD-03 | Thắng | Vũ, Thắng | Chưa | Chưa có | Chưa | Chưa | Không | BE/src/routes/productRoutes.js; FE/src/api/productApi.js; HTTP/client phân biệt |
| Tokens/shared CSS | UI-01 | Thắng | Cả nhóm | Chưa | global skeleton | Chưa (UI mới) | Chưa | Không (UI mới) | FE/src/styles/variables.css, global.css, common.css |
| CartContext | CART-01 | Vũ | Thắng, Thiết, Dũng | Chưa | Chưa có | Chưa | Chưa | Không | FE/src/contexts/CartContext.jsx; Thắng chỉ addItem qua interface |
| formatCurrency | CART-01 | Vũ | Thắng, Dũng | Chưa | Chưa có | Chưa | Chưa | Không | FE/src/utils/formatCurrency.js; Intl vi-VN/VND |
| Order Model | ORD-01 | Vũ | Dũng | Chưa | Chưa có | Chưa | Chưa | Không | BE/src/models/orderModel.js; version mapping |
| Order Service base | ORD-02, ORD-03, ORD-06 | Vũ | Dũng | Chưa | Chưa có | Chưa | Chưa | Không | BE/src/services/orderService.js; cần bàn giao lượt sửa trước ADM-03 |
| Order API base | ORD-04, ORD-06 | Vũ | Dũng | Chưa | Chưa có | Chưa | Chưa | Không | FE/src/api/orderApi.js; không client khác |
| OrderDetailPage base | ORD-05, ORD-06 | Vũ | Dũng | Chưa | Chưa có | Chưa | Chưa | Không | FE/src/pages/OrderDetailPage.jsx; mode prop, lượt sửa được Vũ xác nhận |
| Order Status constants | ADM-01 | Dũng | Vũ, Thắng | Chưa | Chưa có | Chưa | Chưa | Không | BE/src/constants/orderStatus.js; FE/src/constants/orderStatus.js |
| StatusBadge | ADM-01 | Dũng | Vũ | Chưa | Chưa có | Chưa | Chưa | Không | FE/src/components/common/StatusBadge.jsx; labels và palette DESIGN |
| Error Handler/AppError | INT-02 | Dũng | Thiết, Thắng, Vũ | Chưa | Handler skeleton | Chưa (business) | Chưa | Không (business) | BE/src/middlewares/errorHandler.js; utils/appError.js; safe allowlist |
| AppRoutes | INT-04, INT-05 | Dũng | Cả nhóm | Chưa | Home/404 | Chưa (business) | Chưa | Không (business) | FE/src/routes/AppRoutes.jsx; mount tăng dần exports thật |
| Backend route integration | INT-03, INT-05 | Dũng | Cả nhóm | Chưa | Chỉ health | Chưa (business) | Chưa | Không (business) | BE/src/routes/index.js; app.js/server.js phối hợp Thiết |
| Provider integration | INT-04, INT-05 | Dũng | Vũ, Thiết, Thắng | Chưa | Chưa Auth/Cart | Chưa | Chưa | Không | FE/src/main.jsx; App.jsx; Auth không import Cart |

Có thể viết ProductCard/ADMIN list theo I đã duyệt bằng fixture, nhưng chỉ xác nhận add-to-cart/API/Detail thật khi artifacts đã có trên branch và tests thành công. Không diễn giải cột Interface thành cột Implementation.

## 6. Readiness Checklist và thứ tự bàn giao

Bảng dưới là **điều kiện để đổi status ở §4**, không phải nguồn checkbox/trạng thái thứ hai. Hiện không có task READY do gate A. Không có task đang triển khai. Sau khi A được gỡ, kiểm tra kỹ thuật và quyền giao task riêng trước khi hành động.

| Thành viên | Có thể bắt đầu độc lập sau A + interface được xác nhận + task cụ thể | Chỉ cần interface để viết trước (chưa nghiệm thu integration) | Đang chờ implementation / người | Điều kiện BLOCKED → READY |
|---|---|---|---|---|
| Thiết — Tasks ready to start | AUTH-01 | AUTH-05 theo I(Auth/UI); AUTH-02 có thể chuẩn bị logic trước runtime deps | AUTH-02 chờ INT-01/02 (Dũng), AUTH-01; AUTH-03→AUTH-04→AUTH-06 theo chuỗi; AUTH-05/06 cần UI-01 (Thắng); AUTH-08 chờ INT-03/04 | A/I chốt; kiểm tra artifacts M của từng row; libraries chỉ cài khi duyệt; không chờ toàn ADMIN |
| Thắng — Tasks ready to start | UI-01; PROD-01 sau error interface, chờ INT-02 để kiểm nghiệm implementation | PROD-04 và PROD-06 có thể soạn theo I; không phải đợi CartContext để viết form/card | PROD-01 chờ INT-02 (Dũng); PROD-02/03 chờ AUTH-03/04 (Thiết); PROD-05 chờ routes/providers/layout; PROD-07 chờ CART-01 (Vũ) | A/I chốt; M hiện hữu trên branch và test đúng; không buộc chờ toàn Order |
| Vũ — Tasks ready to start | CART-01; chuẩn bị ORD-01 logic/validator theo I(Order/Product/Error) | CART-02 controlled UI; ORD-01 schema/price rules; không cần Product DB để viết logic thuần | ORD-01 nghiệm thu cần ADM-01 (Dũng); CART-02 cần CART-01; ORD-02 cần PROD-01 (Thắng), AUTH-03 (Thiết), INT-02 (Dũng); FE thật cần AUTH-04/PROD-03/INT-04; ORD-06 chờ PROD-07 | A/I chốt; source M đúng branch; Cart identity runtime kiểm tra khi Auth/Provider đã có; không sửa dependency thay owner |
| Dũng — Tasks ready to start | INT-02, ADM-01; INT-01 khi dependencies được duyệt riêng | ADM-02 theo I(Order/Auth/UI), không chỉnh shared Order files | INT-03/04 nhận từng artifact theo §4.5, không đợi toàn bộ consumer DONE; ADM-03 chờ ORD-06 và quyền lượt sửa từ Vũ; INT-05 chờ modules thật | A/I chốt; gỡ M từng task; foundation độc lập được merge sớm; không đợi ADM-03 để cấp errors/constants |

**Đường bàn giao chính:** Thiết + Thắng → Vũ → Dũng → cả nhóm kiểm thử. Foundation INT-01/INT-02/ADM-01 của Dũng có thể đi trước khi được giao để tránh chặn Auth/Models. I xác nhận độc lập với M nên không tạo vòng “ai cũng đợi người khác hoàn thành”. PROD-07 nhận CART-01, không đợi ORD-06; ORD-06 nhận PROD-07 nên không có vòng Cart/Menu nghiệm thu.

Khi task đạt DONE, owner ghi source/tests/ref, đề nghị review/merge; sau merge thật cập nhật MERGED và tracker. Consumer đồng bộ branch rồi xác minh source/test thực, mới đổi task phụ thuộc sang READY. Không suy ra readiness từ % hoàn thành module.

## 7. Quy trình bắt buộc và tránh conflict

| Thời điểm | Thực hiện |
|---|---|
| Trước task | Đọc AGENTS → DESIGN → TASK_ASSIGNMENT → PROGRESS mới nhất trên branch chung; đối chiếu branch cá nhân. Xác định owner/module/branch/Task ID, approval, I/M, shared owner và source thực. Chưa sẵn sàng: báo blocker, không làm thay dependency. Đủ điều kiện + được giao: cập nhật IN_PROGRESS trước code. |
| Sau task | So contract/AGENTS; chạy tests phù hợp; ghi kết quả thật (lệnh, ngày, môi trường DB test/mock/manual, pass/fail, giới hạn); cập nhật status/checkbox, handover/shared tracker, blocker phụ thuộc và summary/tổng thể. Dừng hoặc chỉ tiếp task đã giao. |
| Quyền cập nhật | Mỗi người cập nhật task của mình; không tự đánh DONE/MERGED task người khác. Consumer có thể đề nghị đổi readiness, owner xác minh và cập nhật row của mình. Dũng điều phối summary/merge progress, không tự tuyên bố task feature xong. |
| Git/branch | Đồng bộ PROGRESS branch chung trước sửa; Git setup Phase 3 đã tạo/push main và 4 feature branches; xem §9. Việc tạo nhánh không có nghĩa task nghiệp vụ đã merge. Thay đổi chỉ ở branch cá nhân chưa là bàn giao chung. Không tự init/commit/push/merge. |
| Conflict | Chỉ sửa row/section của mình và bàn giao liên quan, không rewrite toàn file sau mỗi task. Giữ cập nhật hợp lệ của mọi người, owner cùng Dũng đối chiếu commit/tests rồi tính lại summary, không chọn một phía làm mất tiến độ. |
| Tính số | Chỉ 32 rows §4; kiểm tra ID unique, status/checkbox đồng nhất, counts theo owner và tổng. Thêm/tách task phải được thống nhất, cập nhật denominator và dependency, không tự làm đẹp %. |

## 8. Handover Log

Chỉ ghi mốc bàn giao quan trọng, không log mỗi thay đổi nhỏ. Hiện **chưa có bàn giao nghiệp vụ**; dòng khởi tạo dưới đây không làm tăng tiến độ và không được coi task DONE/MERGED.

| Ngày | Thành viên / task | Nội dung | File/interface bàn giao | Kiểm tra | Branch / commit / PR | Người nhận | Còn tồn tại |
|---|---|---|---|---|---|---|---|
| 10/12/2026 | Khởi tạo tài liệu theo yêu cầu Vũ / không Task ID nghiệp vụ | Thiết lập tracker 32 tasks, 0% | PROGRESS.md và references; chưa bàn giao business source | Kiểm tra tài liệu, không business tests | Chưa có / — / — | Vũ review; cả nhóm sau approval | A; I chưa xác nhận; implementations chưa có |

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
| Business status | Không đổi:0/32, BLOCKED BY APPROVAL; không implementation hoặc task IN_PROGRESS/DONE/MERGED |

Git workflow clone/switch/sync/PROGRESS/commit/push/PR xem README §8. Trước task dùng git fetch origin và git show origin/main:PROGRESS.md, đối chiếu source/branch nhận. Dũng điều phối integration, không tự ghi DONE task của người khác. Git quyền Phase 3 không phải quyền triển khai; chưa áp dụng branch protection tự động hoặc tạo PR bằng task này.
