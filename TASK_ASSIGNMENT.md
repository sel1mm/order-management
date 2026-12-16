# TASK ASSIGNMENT — Phân công nhóm 4 người

**APPROVED bởi Vũ — phân công và interface contracts · 10/12/2026**

Đây là **nguồn phân công duy nhất**, đã được Vũ phê duyệt chính thức ngày 10/12/2026. Tiến độ thực tế chỉ theo dõi tại [PROGRESS.md](PROGRESS.md); các danh sách ở đây là deliverables và acceptance, không phải trạng thái hoàn thành. Sau khi nhận prompt triển khai chung, mỗi thành viên được thực hiện task READY thuộc module của mình, kiểm tra lại dependencies/source rồi cập nhật IN_PROGRESS; được commit/push lên đúng feature branch và chuẩn bị PR. Vũ giữ quyền phê duyệt merge vào main và mọi thay đổi thiết kế. Không tự merge PR hoặc làm module/shared files của người khác.

Contract hệ thống: [DESIGN.md](DESIGN.md). Quy tắc làm việc: [AGENTS.md](AGENTS.md). Setup skeleton: [README.md](README.md). Đường dẫn trong tài liệu đều tính từ project root.

## Full system UI/UX redesign — 16/12/2026

Vũ authorizes presentation-only work across current modules/shared FE files on `feature/system-ui-redesign`; original module ownership/contribution history stays unchanged. Preserve PR30/31/33 behavior and actual contracts; no backend/dependency/business changes. Five-width responsive, real browser/visual/keyboard and regression evidence required. Tracker: PROGRESS; sole implementation report outside root. No new merge permission assumed.

## Guest order experience — 16/12/2026

Latest Vũ request authorizes cross-module integration on `feature/guest-order-experience`: Guest checkout/cart and capability tracking, item notes, readable codes and customer copy. Original owners/history unchanged; preserve PR30 advanced behavior. Restore and retain active regression suites, run guarded DB/HTTP/browser acceptance, prepare PR only; **do not self-merge**. Contract: DESIGN Guest section; actual evidence/state: PROGRESS.

## FEATURE EXTENSION — 16/12/2026

Original 32 tasks and owners/contribution history remain unchanged. Latest user authorizes Vũ-assisted cross-module implementation/integration and PR merge on `feature/product-order-enhancements`; this is assistance, not reassignment of original ownership.

| Extension ID | Original module owner | Deliverable |
|---|---|---|
| EXT-P01 | Thắng | Product query validation/search/combined filters/server pagination |
| EXT-P02 | Thắng | Local images/fallback/ADMIN preview + safe idempotent seed image update |
| EXT-P03 | Thắng | Menu and ADMIN Product filters/pagination |
| EXT-P04 | Thắng (Dũng routing assistance) | Public tenth ProductDetail page and Cart integration |
| EXT-O01 | Vũ | USER order query/search/status/pagination + MyOrders UI |
| EXT-A01 | Dũng | ADMIN order search/customer/date/status/pagination + UI |
| EXT-I01 | Dũng (all owners regression) | Shared pagination, cross-page consumers, auth/role regression |
| EXT-I02 | Dũng (Vũ acceptance assistance) | HTTP/Mongo/BrowserRouter acceptance, test archive/cleanup/build, PR/report |

Extension total **8 tasks**, separate from original **32 completed** (combined tracker40). Contract: DESIGN FEATURE EXTENSION. No new business endpoints or collections; page count10. Vũ original responsibility remains5 USER APIs, UC04–UC08.

## ADVANCED CUSTOMER ORDER MANAGEMENT — VŨ ONLY

Branch `feature/vu-advanced-order-management` from actual main ff2f65f; all original32/extension8 owners/history unchanged. PR29 Auth work remains Thiết's contribution. Latest approval permits minimal USER shared integration, compatible schema/index, tests/cleanup/PR/merge after acceptance, no dependency or ADMIN/Product/Auth business redesign.

| Task ID | Owner | Deliverable |
|---|---|---|
| ADV-01 | Vũ | Persistent Cart |
| ADV-02 | Vũ | Reorder |
| ADV-03 | Vũ | Live Order Tracking |
| ADV-04 | Vũ | Personal Order Analytics |
| ADV-05 | Vũ | Idempotent Order Creation |
| ADV-06 | Vũ | Order Timeline |

Tracker total46 approved tasks; API/page counts reflect actual PR29 baseline: final19 business APIs+health/12pages, not stale17/11. Acceptance per DESIGN advanced contract and latest user request.

## VOUCHERS — approved by user (17/12/2026)

Latest user authorization permits cross-module voucher implementation using the defaults recorded in DESIGN: admin CRUD and enable/disable, percentage/fixed discounts, validity window and optional usage limit, USER/Guest cart application and backend-priced order snapshots. Add Voucher Management page and `/admin/vouchers`, authenticated admin CRUD API plus public code validation API, and order subtotal/discount/payable snapshots. No dependency; add `vouchers` collection. Implementation status and evidence are tracked in PROGRESS; this authorization does not imply test/merge completion.

## 1. Team overview

| Thành viên | Module / branch | Frontend | Backend / API | Độ khó, khối lượng tương đối | Dependencies |
|---|---|---|---|---|---|
| **Vũ** | Customer Order Management · `feature/user-orders` | CartContext, CartPage, MyOrders, OrderDetail USER, OrderItemsForm/Summary | Order Model, USER service/controller/routes/validator; **5 APIs** | 5/5 · cao: giá, ownership, concurrency và shared order base | Actor/auth của Thiết; Product của Thắng; phối hợp ADMIN và integration với Dũng |
| **Thắng** | Product Management & Menu · `feature/products` | Menu, ProductCard, ProductManagement/Form, Product API, CSS chung | Product Model/CRUD/validator; **5 APIs** | 4.5/5 · cao: cả menu, admin form và UI nền | Cart interface của Vũ; auth/role của Thiết; route integration của Dũng |
| **Thiết** | Authentication & Application Foundation · `feature/auth` | Login/Register, AuthContext, ProtectedRoute, Axios auth, Navbar/Layout | User Model, auth/role middleware, JWT/hash, CLI ADMIN; **3 APIs** | 4.5/5 · cao: nền bảo mật và phiên dùng chung | Vũ thống nhất clear cart; Dũng tích hợp routes; Thắng cung cấp CSS chung |
| **Dũng** | Admin Order Management & Integration · `feature/admin-orders` | OrderManagement, OrderDetail ADMIN, StatusBadge, order labels, AppRoutes | ADMIN routes/controller/functions, transitions, centralized errors, integration; **3 APIs** | 4.5/5 · vừa-cao: ít endpoint hơn nhưng thêm integration/race tests | Order base của Vũ; actor Thiết; Product/Auth contracts; các owner tự sửa lỗi module |

Giữ nguyên phương án Vũ yêu cầu, không chuyển module giữa thành viên. Thắng có thêm Menu; Vũ nhận toàn bộ Cart; Thiết tập trung Auth/Foundation. Dũng điều phối tích hợp, không chịu thay toàn bộ kiểm thử của nhóm.

## 2. Phần việc của Vũ — Customer Order Management

### 2.1. Mục tiêu và chức năng

Vũ trực tiếp thực hiện module **Full-stack** từ giỏ hàng đến lưu/truy xuất/sửa/hủy đơn, bảo đảm giá từ DB, ownership và atomic updates.

- Quản lý CartContext memory-only: thêm món, cộng số lượng, sửa số lượng, bỏ dòng, clear và tổng dự kiến.
- CartPage: hiển thị draft, đối chiếu Product, ghi chú, gửi đơn và xử lý lỗi.
- MyOrdersPage: danh sách đơn riêng, loading/error/empty, xem chi tiết và hủy PENDING.
- OrderDetailPage base và mode USER: xem snapshot, sửa full replacement, hủy PENDING.
- OrderItemsForm/OrderSummary dùng chung cho Cart và edit/detail, không tự gọi HTTP.
- Service tính giá/snapshot từ Product; không tin giá hoặc userId từ FE.
- Ownership/state/version và CAS trong mọi mutation Order.

**Màn hình:** `CartPage`, `MyOrdersPage`, `OrderDetailPage` mode USER; CartContext là state dùng chung, không thêm page.

### 2.2. APIs duy nhất Vũ phụ trách

- `POST /api/orders`
- `GET /api/orders/my-orders`
- `GET /api/orders/my-orders/:id`
- `PATCH /api/orders/my-orders/:id`
- `PATCH /api/orders/my-orders/:id/cancel`

### 2.3. Files dự kiến tạo hoặc sửa

**Frontend:**
- `FE/src/contexts/CartContext.jsx`
- `FE/src/pages/user/CartPage.jsx`, `FE/src/pages/user/CartPage.css`
- `FE/src/pages/user/MyOrdersPage.jsx`, `FE/src/pages/user/MyOrdersPage.css`
- `FE/src/pages/OrderDetailPage.jsx`, `FE/src/pages/OrderDetailPage.css` — nền + USER; Dũng bổ sung theo lượt.
- `FE/src/components/orders/OrderItemsForm.jsx`, `FE/src/components/orders/OrderItemsForm.css`
- `FE/src/components/orders/OrderSummary.jsx`, `FE/src/components/orders/OrderSummary.css`
- `FE/src/api/orderApi.js` — file chung, lượt đầu tạo USER functions.
- `FE/src/utils/formatCurrency.js` — helper chung định dạng VND, Thắng/Dũng dùng lại.

**Backend:**
- `BE/src/models/orderModel.js`
- `BE/src/routes/orderRoutes.js`
- `BE/src/controllers/orderController.js`
- `BE/src/services/orderService.js` — nền + USER functions.
- `BE/src/validators/orderValidator.js`
- `BE/test/order.test.js` — test USER, tiền, ownership và race phối hợp.

### 2.4. Shared files được sửa và ranh giới

Vũ là owner chính Order Model/Service/API/Detail base, CartContext, OrderItemsForm/Summary và formatCurrency. Dũng thêm ADMIN functions trong service/API/Detail qua lượt PR riêng sau khi Vũ merge nền. Không đồng thời sửa các file này khi chưa thống nhất.

Không thuộc phạm vi Vũ: Product schema/CRUD/Menu, Auth/User/CLI ADMIN, Axios authentication, tokens/global CSS, ADMIN controller/routes và AppRoutes. Vũ đề nghị owner thay đổi qua interface/task; không sửa thay hoặc tạo bản sao.

### 2.5. Interfaces cần chốt trước

- Với Thiết: `useAuth()` trả `{user, status, login, logout}`; actor BE `{id, role}`; status bootstrap; vòng đời phiên và clear cart (xem §6.2).
- Với Thắng: `listProducts({category, includeInactive, signal} = {})`, Product DTO theo DESIGN; món unavailable/inactive và cách báo reprice.
- Cung cấp cho Thắng `useCart()` trả `{items, addItem, setQuantity, removeItem, clearCart, totalAmount, itemCount}`; `addItem(product)` chỉ nhận Product DTO, không gọi API; mỗi product một dòng.
- Với Dũng: Order DTO `id/userId/items/totalAmount/status/note/version/createdAt/updatedAt`, mode Detail `'user'/'admin'`, named functions và error mapping theo §6.1.
- Chốt props OrderItemsForm/OrderSummary để phân biệt giá hiện tại với snapshot; không reprice lịch sử khi render.

### 2.6. Việc độc lập, dependencies và thứ tự

Sau approval + task cụ thể, Vũ có thể làm độc lập Cart logic/component controlled, schema constraints, validation thuần và tests tính tiền với fixtures; không phải đợi UI/Auth xong. Integration DB thật cần Product Model và actor/auth chung, không giả test mock là integration.

Thứ tự phù hợp:
1. Chốt interfaces và fixture DTO với Thiết, Thắng, Dũng.
2. CartContext, Order Model, validator và money/snapshot rules.
3. USER service + API integration tests, CAS/error precedence.
4. CartPage + createOrder; MyOrders và Detail base/USER.
5. Bàn giao shared order base cho Dũng thêm ADMIN theo lượt.
6. Kiểm thử race, logout/cart, timeout-create và E2E với nhóm.

### 2.7. Test cases và acceptance criteria

- Cart thêm/trùng món, qty 1..99, bỏ dòng, tối đa 20 dòng, tổng dự kiến, reload mất giỏ.
- Logout/đổi user clear giỏ, bootstrap chưa xác minh không dùng giỏ phiên khác.
- Tạo đơn hợp lệ201 PENDING/version0; snapshot/tổng DB đúng; chỉ clear cart sau thành công.
- Đơn rỗng, qty sai, duplicate IDs, unknown fields, giá/userId/status injection400.
- Món thiếu/inactive/unavailable409; expectedTotal khác tổng DB409.
- USER khác chủ GET/edit/cancel404; lookup owner/state trước định giá sau validation shape.
- Edit full replacement/reprice; đúng version200 tăng version; stale/terminal409.
- Cancel pending200, lặp/stale/terminal409; không hard delete.
- Edit/cancel vs ADMIN confirm: chỉ một CAS thắng, không lost update.
- Product đổi/xóa mềm không thay snapshot đơn cũ.
- Loading/error/empty/401/409/timeout rõ; draft không mất và không auto retry POST.
- BE tests, FE build, browser desktop/mobile và role checks; ghi kết quả thật cùng giới hạn.

**Hoàn thành khi:** đủ 5 APIs, các màn hình USER dùng API thật, giá/owner/CAS đúng, không phá regression, shared files được review, có bằng chứng integration DB test và browser. Build pass không thay test nghiệp vụ.

### 2.8. Theo dõi tiến độ

Task IDs, readiness và bàn giao của Vũ xem [PROGRESS.md](PROGRESS.md), không cập nhật trạng thái tại đây.

## 3. Thắng — Product Management & Menu

### 3.1. Mục tiêu, chức năng và màn hình

Full-stack Product, menu public/USER, quản trị món và UI nền thống nhất theo DESIGN §10–11; không tự đổi palette/font.

- MenuPage tải/lọc FOOD/DRINK; public xem, USER thêm qua CartContext của Vũ, ADMIN có link quản trị.
- ProductCard thể hiện tên/mô tả/giá/ảnh fallback/availability, chỉ callbacks, không HTTP.
- ProductManagementPage và ProductForm create/edit/toggle availability/soft delete; confirm xóa.
- Product Model, validator, public visibility và ADMIN permission.
- variables/global/common CSS theo token đã duyệt, native controls, table-scroll và focus.

**Màn hình:** MenuPage, ProductManagementPage; ProductForm nhúng trong trang, không thêm create/edit pages.

### 3.2. APIs và files dự kiến

- `GET /api/products`
- `GET /api/products/:id`
- `POST /api/products`
- `PATCH /api/products/:id`
- `DELETE /api/products/:id`

**Frontend:**
- `FE/src/pages/user/MenuPage.jsx`, `FE/src/pages/user/MenuPage.css`
- `FE/src/components/products/ProductCard.jsx`, `FE/src/components/products/ProductCard.css`
- `FE/src/pages/admin/ProductManagementPage.jsx`, `FE/src/pages/admin/ProductManagementPage.css`
- `FE/src/components/products/ProductForm.jsx`, `FE/src/components/products/ProductForm.css`
- `FE/src/api/productApi.js`
- `FE/src/styles/variables.css`, `FE/src/styles/global.css`, `FE/src/styles/common.css`

**Backend:**
- `BE/src/models/productModel.js`
- `BE/src/routes/productRoutes.js`
- `BE/src/controllers/productController.js`
- `BE/src/services/productService.js`
- `BE/src/validators/productValidator.js`
- `BE/test/product.test.js`

### 3.3. Boundaries, interfaces và dependencies

Owner chính các files Product/Menu và CSS chung nêu trên. Không tự sửa CartContext, Auth/Axios, Order Model/Service hoặc routes integration. Không Category collection/CRUD.

- Chốt Product DTO/category/price/active/available theo DESIGN, không sửa contract riêng cho menu.
- Chốt productApi signatures (§6.1) cho Vũ và Menu.
- Dùng `addItem(product)`/`itemCount` của Vũ, không tạo giỏ riêng.
- Dùng auth user/role từ Thiết và submit401 qua cơ chế chung.
- Bàn giao shared classes cho các owner; Dũng đăng ký Menu/Product routes và imports CSS theo lượt.

Có thể làm độc lập Product schema/service/validator/tests, ProductForm và CSS bằng fixture DTO sau task được giao. API writes tích hợp cần auth ADMIN của Thiết; nút thêm cần CartContext của Vũ. Format VND dùng helper chung do Vũ sở hữu.

### 3.4. Tests, acceptance và tiến độ

- Create/update hợp lệ; giá integer, category enum, URL HTTPS, strict boolean/unknown fields.
- Guest write401, USER write403, ADMIN thành công.
- Public chỉ active; unavailable vẫn hiển thị nhưng disabled; includeInactive chỉ ADMIN.
- Public token sai/hết hạn401; detail inactive404 với Public/USER.
- Soft delete204 body rỗng, lặp204, missing404; PATCH inactive409; lịch sử Order không bị xóa.
- Menu loading/error/empty/filter/ảnh lỗi, keyboard; mobile không tràn body.
- ProductForm giữ draft khi lỗi, disable submit, thông báo/confirm rõ.
- FE build, BE tests, browser desktop/mobile và review common CSS.

**Acceptance:** đủ 5 APIs và 2 pages, Menu dùng CartContext duy nhất, Product lifecycle đúng, tokens đúng DESIGN, không phá CSS các trang khác.

Tiến độ và readiness xem [PROGRESS.md](PROGRESS.md).

## 4. Thiết — Authentication & Application Foundation

### 4.1. Mục tiêu, chức năng và màn hình

Cung cấp identity/role/token lifecycle dùng chung; không để feature tự xác thực. **Màn hình:** LoginPage, RegisterPage; Navbar/UserLayout/AdminLayout và ProtectedRoute không tính page mới.

- Register USER, normalize email, hash password, unique index và lỗi duplicate.
- Login generic error, JWT verify HS256/exp/issuer/audience, getMe.
- AuthContext bootstrap/Retry, login/logout; sessionStorage và current-session401 guard.
- Authorization middleware; actor từ DB, không tin role/userId client.
- Native auth forms, Navbar/Layout, role navigation, ProtectedRoute UX.
- CLI createAdmin, env secret và DB bắt buộc khi triển khai business theo DESIGN.

### 4.2. APIs và files dự kiến

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

**Frontend:**
- `FE/src/pages/auth/LoginPage.jsx`, `FE/src/pages/auth/LoginPage.css`
- `FE/src/pages/auth/RegisterPage.jsx`, `FE/src/pages/auth/RegisterPage.css`
- `FE/src/contexts/AuthContext.jsx`
- `FE/src/routes/ProtectedRoute.jsx`
- `FE/src/api/authApi.js`
- `FE/src/api/axiosClient.js` — một client, auth integration duy nhất.
- `FE/src/components/common/Navbar.jsx`, `FE/src/components/common/Navbar.css`
- `FE/src/layouts/UserLayout.jsx`, `FE/src/layouts/AdminLayout.jsx`, `FE/src/layouts/Layout.css`

**Backend và env:**
- `BE/src/models/userModel.js`
- `BE/src/routes/authRoutes.js`
- `BE/src/controllers/authController.js`
- `BE/src/services/authService.js`
- `BE/src/validators/authValidator.js`
- `BE/src/middlewares/authMiddleware.js`
- `BE/scripts/createAdmin.js`
- `BE/src/config/env.js`, `BE/src/config/database.js` — coordinated business startup changes.
- `BE/.env.example` — chỉ placeholder, không secret; không tạo tài khoản ở task docs.
- `BE/test/auth.test.js`, `BE/test/config.test.js`

### 4.3. Boundaries, interfaces và dependencies

Owner Auth/User/Axios/auth middleware/ProtectedRoute/Navbar/Layout/env auth. Không tự sửa CartContext, Product/Order logic, AppRoutes/main/App hoặc errorHandler. Các imports/provider wiring đề nghị Dũng tích hợp. Không logout API, refresh endpoint hoặc session collection.

- Cung cấp `requireAuth`, `optionalAuth`, `requireRole(role)` và `req.actor={id,role}` cho controllers; middleware đọc identity qua authService.
- Cung cấp useAuth/signatures theo §6.1; không interceptor riêng theo module.
- Với Vũ: thống nhất cart reset qua AuthContext một chiều, không circular imports (§6.2).
- Với Dũng: safe AppError allowlist, auth error401/403 và provider/router order.
- Thắng cung cấp CSS classes; Thiết không tự đổi tokens.
- Gửi dependency auth đã duyệt cho Dũng cài/pin manifests theo một PR; không cùng sửa lockfiles.

Có thể làm độc lập User/validators/auth service tests và form controlled sau approval/task; integration cần shared error mapping, providers và manifest changes đã duyệt.

### 4.4. Tests, acceptance và tiến độ

- Register role injection400, email normalized/unique kể cả concurrent; không trả hash/plaintext.
- Password 8..72 ký tự và tối đa72 UTF-8 bytes; không trim hoặc truncate âm thầm.
- Login đúng200, sai email/password401 cùng message; token wrong signature/algorithm/exp401.
- getMe/actor dựa User hiện tại; thiếu token401, role sai403; public optionalAuth header sai401.
- Logout clear header/auth/cart, không hứa revoke token server.
- 401 request phiên cũ không clear phiên mới; bootstrap network/5xx giữ token, Retry và không render protected content.
- CLI refuse email tồn tại, không nâng USER thành ADMIN, không log password/hash/token.
- Config DB/JWT thiếu hoặc sai fail rõ không lộ secret; không phá health liveness.
- BE tests, FE build, browser role navigation/keyboard và review bảo mật.

**Acceptance:** đủ 3 APIs, identity/role interface dùng được cho cả nhóm, không leaked secret, forms/guards/cleanup đúng. Script chỉ được chạy tạo account khi Vũ giao task cấp ADMIN riêng.

Tiến độ và readiness xem [PROGRESS.md](PROGRESS.md).

## 5. Dũng — Admin Order Management & Integration

### 5.1. Mục tiêu, chức năng và màn hình

Full-stack ADMIN Orders và tích hợp theo contract, không viết lại USER business. **Màn hình:** OrderManagementPage và OrderDetailPage mode ADMIN; StatusBadge và status labels dùng chung.

- List/filter ADMIN orders, customer projection, detail snapshots.
- Confirm/reject PENDING với version CAS, không reprice hoặc sửa items.
- StatusBadge/labels dùng chung USER/ADMIN.
- Centralized safe errors, route integration và provider wiring theo lượt.
- Admin/transition/concurrency tests; điều phối E2E, mỗi owner tự sửa module.

### 5.2. APIs và files dự kiến

- `GET /api/admin/orders`
- `GET /api/admin/orders/:id`
- `PATCH /api/admin/orders/:id/status`

**Frontend:**
- `FE/src/pages/admin/OrderManagementPage.jsx`, `FE/src/pages/admin/OrderManagementPage.css`
- `FE/src/pages/OrderDetailPage.jsx`, `FE/src/pages/OrderDetailPage.css` — chỉ phần ADMIN trong lượt được Vũ phối hợp.
- `FE/src/api/orderApi.js` — chỉ ADMIN functions, sau lượt nền của Vũ.
- `FE/src/components/common/StatusBadge.jsx`, `FE/src/components/common/StatusBadge.css`
- `FE/src/constants/orderStatus.js`
- `FE/src/components/common/ErrorMessage.jsx`, `FE/src/components/common/EmptyState.jsx` — shared presentational UI khi thực sự dùng lại.
- `FE/src/routes/AppRoutes.jsx`, `FE/src/App.jsx`, `FE/src/main.jsx` — routes/providers/styles imports theo thứ tự tích hợp.
- `FE/src/pages/NotFoundPage.jsx`, `FE/src/pages/HomePage.jsx` — chỉ phối hợp giữ/chuyển Home health, không tự xóa page hiện tại.
- `FE/index.html` — title/lang=vi sau task UI integration, không sửa ở phase tài liệu.

**Backend:**
- `BE/src/routes/adminOrderRoutes.js`
- `BE/src/controllers/adminOrderController.js`
- `BE/src/services/orderService.js` — ADMIN functions theo lượt Vũ duyệt.
- `BE/src/constants/orderStatus.js`
- `BE/src/middlewares/errorHandler.js`
- `BE/src/utils/appError.js`
- `BE/src/routes/index.js`, `BE/src/app.js`, `BE/src/server.js` — integration với Thiết về startup/auth/env.
- `BE/test/adminOrder.test.js`, `BE/test/app.test.js` — ADMIN/races/regression.
- `FE/package.json`, `FE/package-lock.json`, `BE/package.json`, `BE/package-lock.json` — chỉ người điều phối sửa khi dependency đã được Vũ duyệt.

### 5.3. Boundaries, interfaces và dependencies

Owner route/integration/error/StatusBadge/constants/common state components, không owner Order Model/Service/API/Detail base. Không sửa auth internals, CartContext, Product hoặc global CSS thay người khác. Không Model/Service V2, không client mới. ADMIN input validation có thể dùng named validator do Vũ sở hữu trong orderValidator, theo lượt được phối hợp.

- Chốt với Vũ named ADMIN functions, CAS semantics và AO DTO = Order + customer{id,name,email}.
- Với Thiết: actor/auth/role middleware, bootstrap/session status và provider order.
- Với các owner: allowlist AppError không lộ raw messages; request validators không đổi wire envelope.
- Với Thắng: status CSS dùng palette DESIGN, common classes không duplicate global styles.

Có thể làm độc lập constants/labels, OrderManagement UI controlled theo DTO, error mapping/tests thuần và integration plan. ADMIN service/API/Detail integration phải sau nền Order; E2E thật cần cả Auth/Product/Order.

### 5.4. Tests, acceptance và tiến độ

- ADMIN list/filter/detail200, USER403, guest401, projection không hash.
- PENDING → CONFIRMED/REJECTED200 và version+1; target sai400, stale/terminal409, missing404.
- Confirm/reject vs USER edit/cancel và hai ADMIN: chỉ một CAS thắng.
- Detail snapshot không reprice; action buttons chỉ khi PENDING, confirm dialog rõ.
- Sanitized400/401/403/404/409/413/500/503, native async errors đến handler chung.
- Routes đúng USER/ADMIN, 404, providers, CORS/health regression.
- E2E DB test: register/login → menu/cart → tạo/sửa → ADMIN confirm → USER không sửa; đơn khác cancel/reject.
- FE build/BE tests và browser360/390px + desktop, không body overflow; tất cả owner cùng nghiệm thu.

**Acceptance:** đủ 3 APIs và ADMIN UI thật, concurrency đúng, routes/errors nhất quán, E2E evidence ghi rõ mock/manual/DB thật; không coi integration owner là người làm thay tests feature.

Tiến độ và readiness xem [PROGRESS.md](PROGRESS.md).

## 6. Integration plan

### 6.1. Foundation interfaces phải chốt trước code

Không tạo endpoint/stub nghiệp vụ khi chưa được giao task. Signatures dưới đây đã được Vũ phê duyệt; không thay wire contract DESIGN và không có nghĩa implementation đã tồn tại:

| Interface | Signatures / cam kết | Owner |
|---|---|---|
| Auth FE | `useAuth(): {user, status, login, logout}`; status `loading/authenticated/anonymous/error`; `login({user,token,expiresIn})`, `logout()` | Thiết |
| Cart FE | `useCart(): {items,addItem,setQuantity,removeItem,clearCart,totalAmount,itemCount}`; `addItem(product)`, `setQuantity(productId,quantity)`, `removeItem(productId)`; items giữ preview Product + qty, không coi giá local là nguồn giá | Vũ |
| Auth BE | `requireAuth`, `optionalAuth`, `requireRole(role)`; `req.actor={id,role}`; controllers chuyển actor cho Service | Thiết |
| Product API | `listProducts({category,includeInactive,signal}={})`, `getProduct(id,{signal}={})`, `createProduct(input)`, `updateProduct(id,input)`, `deleteProduct(id)`; DELETE void, còn lại data | Thắng |
| USER Order API/Service names | `createOrder`, `getMyOrders`, `getMyOrder`, `updateMyOrder`, `cancelMyOrder`; API `(id,input)` khi mutation, detail `(id,{signal}={})`, list `({signal}={})`; service nhận actor trước rồi id/input, không req/res | Vũ |
| ADMIN Order API/Service names | `getAdminOrders`, `getAdminOrder`, `updateOrderStatus`; API list `({status,signal}={})`, detail `(id,{signal}={})`, mutation `(id,{status,version})`; service nhận actor trước | Dũng, phối hợp Vũ khi chạm file chung |
| DTO/version/errors | Shape và error precedence DESIGN §4–8; version client nonnegative safe integer, CAS; không raw __v/hash; AppError nội bộ không thêm code trên wire | Vũ + Dũng, Thiết review auth |
| UI/Detail | OrderDetail mode qua prop `'user'/'admin'`; callbacks/UI tách vừa đủ, không duplicate price/CAS logic; OrderItemsForm props do Vũ chốt trước Thắng/Dũng dùng | Vũ; Dũng bổ sung ADMIN |
| Shared styles | variables/global/common theo DESIGN; `.ui-*` classes; formatCurrency helper không fork | Thắng; Vũ owner helper |

### 6.2. AuthContext và CartContext không circular dependency

Phương án đơn giản: **AuthProvider bọc CartProvider**; CartContext đọc `user/status` từ AuthContext, AuthContext không import CartContext. Giỏ gắn với identity đã xác minh; khi logout/chuyển user/đang bootstrap chưa xác minh, CartProvider không expose giỏ cũ và reset state theo identity. Navbar chỉ gọi AuthContext.logout; không cần auth gọi ngược cart. Dũng wiring providers cùng Thiết/Vũ. Kiểm thử cả response401 đến muộn và logout/login user khác để không lộ giỏ phiên trước.

### 6.3. Shared file owners và conflict policy

| Files / nhóm files | Owner chính | Phối hợp và quyền sửa |
|---|---|---|
| Order Model, Service, validator, API, Detail base; CartContext/ItemsForm/Summary; formatCurrency | Vũ | Dũng thêm ADMIN functions/validation theo lượt, Vũ review |
| Product Model/API/components, Menu, variables/global/common | Thắng | Các owner chỉ dùng interface/classes; thay tokens cần Vũ duyệt thiết kế trước |
| User/Auth/Axios/middleware/ProtectedRoute/Navbar/Layout; auth env | Thiết | Các owner dùng actor/session; startup phối hợp Dũng |
| AppRoutes/main/App, routes/index/app/server integration, errorHandler/AppError, StatusBadge/status constants/common states | Dũng | Feature owner cung cấp exports; Thiết review provider/startup, Vũ review Order enums |
| FE/BE package.json và lockfiles | Dũng điều phối | Chỉ sau Vũ duyệt dependency; một người sửa mỗi lượt, không xóa lockfile để resolve |
| DESIGN/TASK_ASSIGNMENT | Vũ xác nhận, người được giao task docs cập nhật | Không đổi thiết kế để hợp thức hóa implementation chưa duyệt |
| README/AGENTS | Dũng điều phối cập nhật, Vũ review | Chỉ quy trình/setup thật; không lặp ownership chi tiết |

Conflict: người đang sửa dừng và liên hệ owner chính; hai người cùng đối chiếu diff và tests. Owner chính chịu trách nhiệm giữ contract/file sau resolve, Dũng điều phối merge nhưng không tự overwrite source người khác. Không tạo Service V2/Model V2/Axios khác. Git initialization/initial push/tạo branches được Vũ cho phép riêng trong Phase 3; không cho phép code nghiệp vụ. Repository https://github.com/sel1mm/order-management.git, main là branch chung. Sau setup, không code trực tiếp main; clone/switch/fetch/sync/commit/push/PR theo README §8, không tự merge PR khi chưa review. Dũng điều phối shared changes và progress, không tự sửa task của owner khác.

### 6.4. Song song và thứ tự merge

**Thứ tự tích hợp: Thiết + Thắng → Vũ → Dũng → cả nhóm kiểm thử tích hợp.** Đây là thứ tự merge các khối phụ thuộc, không cấm phát triển song song theo interfaces/API Contract đã thống nhất. Dũng có thể chuẩn bị constants/errors và ADMIN UI trước; phần integration chung được merge theo lượt phối hợp.

1. **Gate đã gỡ:** Vũ duyệt thiết kế/trade-offs, phân công và interfaces; chờ prompt triển khai chung trước task READY.
2. **Foundation:** triển khai theo interfaces/DTO/tokens/test DB rules đã duyệt, phối hợp chi tiết nội bộ với owner. Dũng kiểm tra versions/compatibility/advisories rồi bổ sung chỉ bcryptjs/jsonwebtoken trong INT-01; không tự tạo toàn bộ cây file rỗng.
3. **Song song:** Thiết Auth/User; Thắng Product/CSS; Vũ Cart/Order core; Dũng constants/errors/ADMIN UI theo DTO. Fixtures chỉ cho test/dev đã ghi rõ, không báo backend hoàn thành.
4. **Merge nền:** Auth/actor/errors và Product; Order Model/service/API/Detail base của Vũ; providers/CSS imports/routes do Dũng tích hợp theo lượt.
5. **ADMIN:** Dũng thêm functions vào file chung sau Vũ merge và xác nhận không còn đang chỉnh. Giữ một orderService, không thêm tầng repository. Nếu cần tách UI actions nhỏ, phải có lợi thực và Vũ đồng ý, không duplicate business logic.
6. **Integration:** Thắng nối nút thêm vào CartContext; Vũ hoàn thiện create/edit; Dũng ADMIN actions; Thiết/Vũ kiểm tra session/cart. Mỗi PR đồng bộ với main sau khi team thiết lập Git theo yêu cầu.
7. **Nghiệm thu:** tests module trước, E2E/races sau; từng owner sửa lỗi của mình, cả nhóm review.

Dũng bàn giao INT-03/INT-04 theo từng mốc [PROGRESS.md §4.5](PROGRESS.md#45-mốc-bàn-giao-int-03int-04--không-thêm-task-id): mount Auth/Product; USER Order create/list/detail trước ORD-04, edit/cancel trước ORD-05; ADMIN Order trước nghiệm thu ADM-03. Providers và Login/Register/Menu/Cart routes được tích hợp sớm, MyOrders/USER Detail và ADMIN routes theo exports thực ngay trong lượt triển khai consumer. Không đợi INT-05 mới mount. Owner bàn giao code trước khi nghiệm thu task, Dũng mount/test rồi owner hoàn tất integration, tránh dependency vòng.

### 6.5. Điều kiện hoàn thành module và toàn hệ thống

Mỗi module cần API/UI đúng DESIGN, tests thực tế phù hợp, loading/error/empty, quyền/validation/CAS nếu liên quan, screenshots UI, owner review shared files và limitations công khai.

- 16 APIs được triển khai đủ, đúng owner, không thêm endpoints ngoài scope.
- 9 page components đúng routes/roles; public menu, USER chỉ đơn riêng, ADMIN đúng quyền.
- Không STAFF, Category collection/CRUD, payment, kho/delivery/dashboard/nhân viên.
- Auth/hash/CLI an toàn; không secret hoặc account mặc định trong source.
- Backend tính giá/snapshot; Order history giữ nguyên, Product soft delete.
- Order mutation owner/status/version CAS và tests concurrent DB thật.
- Logout/cart/401 cũ/bootstrap network errors đúng.
- Desktop/mobile/keyboard, shared UI labels/tokens, table scroll bên trong wrapper.
- BE `npm test`, FE `npm run build`, feature tests và browser/E2E trên DB test; báo rõ phần chưa kiểm tra.
- Không test ghi DB dev/thật, không bỏ validation để pass, không generated files/secrets trong PR.
- README phản ánh setup đã hoạt động; không tuyên bố hoàn thành nếu còn mock hoặc thiếu test.
- Vũ review/nhận bàn giao; không tự chuyển scope hoặc bắt đầu task kế tiếp.

Quyền làm việc sau approval: Sau khi nhận prompt triển khai chung, mỗi thành viên được thực hiện task READY thuộc module của mình, kiểm tra lại dependencies/source rồi cập nhật IN_PROGRESS; được commit/push lên đúng feature branch và chuẩn bị PR. Vũ giữ quyền phê duyệt merge vào main và mọi thay đổi thiết kế. Không tự merge PR hoặc làm module/shared files của người khác. Chưa bổ sung ESLint, Prettier hoặc framework testing mới.
