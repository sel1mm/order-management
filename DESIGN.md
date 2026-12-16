# DESIGN — Hệ thống đặt món tại một cửa hàng

**Trạng thái: APPROVED bởi Vũ · Phiên bản 0.2 · 10/12/2026**

> Kiến trúc, stack và phạm vi được giữ nguyên theo review. Vũ đã phê duyệt toàn bộ thiết kế, scope, schema, API Contract, UI Design System, business rules và mặc định/trade-offs (§15) ngày 10/12/2026. Các từ “đề xuất/dự kiến” trong mô tả là phương án thiết kế đã duyệt, không phải implementation hiện hữu. Nghiệp vụ chưa triển khai. Phân công và shared ownership chỉ tham chiếu [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md); setup hiện tại xem [README.md](README.md). Phê duyệt tài liệu không tự động cho phép code: cần task triển khai cụ thể.

## USER order actions — modal UX approval (17/12/2026)

Vũ requests marked detail/history/cart navigation and optional note disclosure look like buttons with clear spacing. Navigation retains SPA Link semantics; native note summary remains keyboard-operable. USER edit and cancellation use native modal dialog (focus containment, Escape dismissal, focus restoration); pending-state/version/ownership validation unchanged. Destructive cancellation requires explicit modal confirmation, busy blocks dismissal, errors/drafts stay in modal. No dependency, no change to ADMIN transition rules or parked features.

## Cart UX override — direct edits / submit-time prices (16/12/2026)

Vũ approves direct persistence of valid item quantity/note edits without Update Cart. Remove Reload Price / Apply Current Price actions. On deliberate Send, fetch current products; unavailable items or changed prices stop before POST. Name changed items with old/new prices, update displayed draft totals and require another explicit Send; never auto-submit at a different price. Backend expected-total validation remains final authority for races; a definitive price409 refreshes named-price review, while uncertain POST outcomes retain immutable recovery intent. No new endpoint/dependency, no enabling parked features.

## Demo scope override — statistics/reorder parked (16/12/2026)

Vũ requests Thống kê mua hàng and Mua lại be absent from the standard demo. Integration imports/state/nav/actions and statistics HTTP registration are commented with `PARKED BY VU`; optional source and service/unit tests retained, not deleted. `/orders/statistics` renders NotFound rather than matching an order ID. Restore only on explicit Vũ uncomment request, including the original HTTP assertions. Historical approved advanced scope below remains implementation history, not permission to re-enable.

## UI/UX redesign — approved presentation scope (16/12/2026)

Latest Vũ request permits cross-module presentation updates only, based on merged PR30/31/33 implementation. Preserve §10–11 blue/white primary palette, font stack, status colors and native controls; extend shared tokens with canvas, spacing, radii and restrained shadows consistently. Responsive navigation, optional collapsed item-note editor, quantity controls, backend-code copy and clearer layouts are presentation interactions; no new business routes/API/schema/security/cart persistence/tracking/reorder/calculation changes. Verify actual interactions and visual evidence at360/390/768/1024/1440; no full WCAG claim without audit. Keep real product image URLs/fallback and original owners. Prepare review before merge.

## Guest order experience — approved scope implementation contract (16/12/2026)

- Public `POST /api/orders/guest` and `GET /api/orders/guest/:id`; `Guest-Order-Token` is a browser-generated 256-bit random capability, sent only as a header. Server stores SHA-256 only, never returns it in order DTOs. GET requires ObjectId plus matching token (404 otherwise). No Guest list/edit/cancel/reorder/statistics. Authenticated USER checkout retains existing endpoints; no input identity fields accepted.
- Guest orders have `customerType: GUEST`, no user reference; legacy missing customerType means USER. ADMIN sees Guest label and uses unchanged lifecycle/CAS. Guest idempotency is isolated by capability hash/key, separate from existing USER unique index. Same intent/key/token replays original order/code; changed payload conflicts.
- New orders receive `DH-` plus 12 uppercase random hex digits, backed by partial unique Mongo index and bounded collision retries. Legacy display fallback is `CU-` plus full ObjectId (no rewrite/backfill). ObjectId remains route identifier and is never an access credential.
- One line per Product remains (20 products, quantity 1–99). Optional item `note` is trimmed, maximum 200 characters. Incoming batch/reorder notes differing from existing line reject the entire merge; adding a plain Menu unit preserves existing line note. Checkout fingerprint includes nonempty item notes while empty notes preserve historical fingerprint compatibility.
- Guest cart scope `guest` and USER scopes never merge; explicit logout preserves account cart. Auth bootstrap cannot expose any cart until resolved. Checkout recovery is scope-specific, immutable, and retains Guest capability for safe retry after response loss. Guest current-order capability is kept in browser storage, never in URL or log.
- No demo migration, new customer fields, dependency, account or collection. Acceptance requires guarded Mongo/HTTP/browser and prior advanced regression evidence; no self-merge.

## FEATURE EXTENSION — approved implementation contract (16/12/2026)

Latest user approval extends the completed original scope; historical sections below remain unchanged. Runtime stays React/Vite/BrowserRouter + Express/Mongoose; 16 business endpoints (+ health), 3 collections; pages increase 9 → 10 with public `/products/:id`.

- Reuse Product.imageUrl, GET detail and existing CartContext. Original locally authored SVG assets under FE/public/images/products; fallback/alt/ADMIN thumbnail/form preview. Accept HTTPS or strictly safe `/images/products/<filename>.svg`; no uploads/service/new collection. Seed modifies imageUrl only on verified deterministic seed products, idempotently; never rebuild demo data.
- GET Products query allowlist: search/category/isAvailable/includeInactive/isActive/minPrice/maxPrice/page/limit. Public always active; inactive access ADMIN only. Search trimmed ≤100 chars, escaped literal case-insensitive name match; prices integer 0..10000000 with min≤max.
- Existing USER/ADMIN order lists: search/status/fromDate/toDate/page/limit. Search literal partial order ID or snapshot productName; ADMIN also current customer name/email. Dates strict YYYY-MM-DD UTC inclusive day boundaries, from≤to. Ownership/auth/CAS/snapshot pricing unchanged.
- All three lists return `{success:true,data:[],pagination:{page,limit,totalItems,totalPages}}`. Positive integer page (≤1000000), default1; limit default10 max50. Same filter for count/find, descending createdAt and _id stable tie-breaker. Empty totalPages=0; out-of-range page returns empty, FE adjusts to last valid page.
- Menu/ADMIN Products/USER MyOrders/ADMIN Orders: labeled responsive filters, clear, 300ms search debounce, stale-response ignore/cancel, reset page1, loading/error/empty, shared Pagination (hide ≤1 page). Cart and edit reconciliation explicitly retrieve all pages or required IDs, never assume default page is complete.
- Detail: guest view/login returnTo; USER quantity/add uses existing cart 1..99 and 20-line constraints; ADMIN no order actions. Unavailable readable/add disabled; inactive hidden from public; invalid/not-found/direct URL/reload handled.
- Acceptance: original full regression + extension strict queries/combined/literal/no-result/auth, pagination bounds/count/stability/reset/delete-last-row/cross-page cart, image fallback/preview/seed idempotency and detail roles/errors. Real BrowserRouter→Express→Mongo test DB at360/390/1440; production build; no mandatory FAIL/SKIP. Archive suites/evidence in Git before handover cleanup, repeat post-cleanup smoke.

## ADVANCED CUSTOMER ORDER MANAGEMENT — VŨ (approved 16/12/2026)

Baseline thực tế ff2f65f gồm PR29 Auth profile (18 business APIs, 11 pages). Advanced thêm 1 USER API và 1 page: dự kiến19 APIs + health,12 pages;3 collections,4 statuses không đổi. Sáu ADV-01..06 chỉ thuộc Vũ. Approval mới thay chính sách memory-only/polling/dashboard cũ trong phạm vi USER.

- Cart localStorage `order-management:cart:v1:<userId>`: version/items/updatedAt, preview không có thẩm quyền; hydrate synchronous chỉ verified USER, keyed provider ngăn identity flash; logout chủ động xóa đúng cart, đóng browser giữ cart. Validate IDs/1..99/20 distinct; storage lỗi fallback memory và cảnh báo. Storage event last-write-wins, không distributed lock. Reconcile Product detail theo IDs; thay giá cần acknowledgement, unavailable không checkout.
- Reorder owner detail + current Product detail, preview giá snapshot/current/delta/status; batch merge atomic, không truncation/partial mutation, không tạo/sửa đơn.
- POST orders optional UUID Idempotency-Key (legacy thiếu key không protected). SHA256 canonical validated sorted IDs/quantity/trimmed note/expected total. New201; same intent200 current DTO same ID; different409. Hidden optional fields, named partial unique userId/key index, no backfill/destructive sync. Replay trước Product lookup; only correct-index duplicate recovered. CORS hiện reflect requested headers, origin không đổi.
- Checkout immutable USER-scoped recovery record separate cart, persist before POST, manual same-key retry after unknown/F5; unknown blocks new intent unless explicit risk acknowledgement. Known validation/price/unavailability failure can release attempt. Success subtract snapshot quantities preserving later additions. Local storage not secret; denied storage only session recovery.
- USER detail polling sequential5s while PENDING, abort on hidden/unmount/id/identity; foreground refresh; bounded backoff retains last data. Draft/version independent; terminal disables save, CAS unchanged. MyOrders polling optional, not required.
- USER timeline uses shared detail state, createdAt + truthful status labels, updatedAt labeled Cập nhật lần cuối (not audit log).
- GET `/api/orders/my-orders/statistics` USER only before dynamic ID; `/orders/statistics` USER route/nav. Strict period7d/30d/90d/12m or paired custom YYYY-MM-DD≤366days; Asia/Ho_Chi_Minh inclusive start/exclusive end. Ownership/time $match first, facet status/confirmed summary/day or month series/top5 snapshot product IDs with deterministic name and stable tie ordering. No current Product lookup; zero safe. UI label Tổng giá trị đơn đã xác nhận, accessible HTML/CSS charts, no dependency.
- Acceptance: recovered regression2530f2f against advanced runtime, new unit/Mongo concurrency/index/analytics/storage/polling/timeline, real BrowserRouter360/390/1440. Mandatory FAIL/SKIP block merge; archive before cleanup and repeat all6 advanced + legacy smoke. Demo read-only except approved index, test writes only guarded test DB explicit IDs.

## VOUCHERS — approved by user (17/12/2026)

- ADMIN quản lý voucher tại `/admin/vouchers`: tạo, xem danh sách, sửa, xóa mềm và bật/tắt. Mã duy nhất, chuẩn hóa uppercase; loại giảm `PERCENT` hoặc `FIXED`; giá trị hợp lệ, ngày bắt đầu/kết thúc, giới hạn lượt dùng tùy chọn.
- Khách USER và Guest nhập mã tại giỏ. `POST /api/vouchers/validate` chỉ trả preview giảm giá cho subtotal; không giữ chỗ/lượt dùng. Khi tạo đơn, backend tự kiểm tra lại hiệu lực và tính số tiền giảm, giữ tổng phải trả tối thiểu 1 VND; client chỉ gửi mã cùng subtotal món dự kiến, không gửi discount/payable làm nguồn tin cậy.
- Một voucher cho mỗi đơn, không cộng dồn. `totalAmount` lưu số phải trả; order lưu subtotal, discount và snapshot mã/loại/giá trị voucher để lịch sử không đổi khi voucher được sửa hoặc vô hiệu hóa. Admin giới hạn lượt dùng bằng bộ đếm nguyên tử; lỗi tạo đơn phải hoàn lại lượt giữ chỗ. Lượt đã dùng không tự hoàn khi đơn bị hủy/từ chối. Xóa voucher là soft delete để giữ quan hệ lịch sử.
- Không thêm dependency. Phạm vi này bổ sung collection `vouchers`, một endpoint validate công khai và bốn endpoint ADMIN (list/create/update/soft-delete); UI tiếng Việt. Các quy định lịch sử phía dưới ghi 3 collections/16 endpoints/không giảm giá được thay thế trong scope đã duyệt này.

## 1. Tổng quan, yêu cầu và phạm vi

### 1.1. Yêu cầu gốc và cách đáp ứng

| Yêu cầu gốc | Thiết kế đáp ứng |
|---|---|
| Khách đặt đồ ăn, đồ uống khi đến cửa hàng | Menu → chọn món/số lượng → giỏ → gửi đơn |
| Khách thêm, sửa, xóa thông tin đặt đồ | Thêm/xóa món trong giỏ; sửa toàn bộ nội dung đơn PENDING; hủy đơn thay hard delete |
| Nhân viên nhận và xác minh đơn | ADMIN xem danh sách/chi tiết; xác nhận hoặc từ chối |
| Nhân viên thêm, sửa, xóa món | Product CRUD; DELETE là soft delete, có ngừng bán tạm thời |

Đăng ký/đăng nhập, ownership, snapshot giá và trạng thái là phần bổ sung cần thiết để hệ thống hoàn chỉnh/an toàn, không phải nội dung được ghi chi tiết trong đề gốc. Không có giao hàng, nhiều cửa hàng hay thương mại điện tử tổng quát.

### 1.2. Phạm vi giữ nguyên — KISS

- Hai role duy nhất `USER`, `ADMIN`. Public được xem menu; USER đăng nhập mới chọn/gửi đơn và xem đơn của mình.
- USER: đăng ký, đăng nhập/đăng xuất, menu kèm thông tin món, lọc đơn giản Đồ ăn/Đồ uống, giỏ hàng, tạo đơn, xem danh sách/chi tiết, sửa và hủy PENDING.
- ADMIN: đăng nhập/đăng xuất, xem/lọc đơn theo trạng thái, xem chi tiết, xác nhận/từ chối; thêm/sửa/ngừng bán/xóa mềm món.
- **3 collections:** users, products, orders. `Product.category` là enum FOOD/DRINK; không categories collection/API.
- **4 trạng thái:** PENDING, CONFIRMED, CANCELLED, REJECTED. CONFIRMED kết thúc quy trình demo, **không có nghĩa đã thanh toán hoặc giao món**.
- **16 endpoint nghiệp vụ** (3 auth, 5 product, 5 USER order, 3 ADMIN order) và health có sẵn. Logout là thao tác client theo auth đề xuất, không endpoint revoke giả.
- **9 page components**: Login, Register, Menu, Cart, MyOrders, OrderDetail, OrderManagement, ProductManagement, NotFound. OrderDetail dùng chung cho URL USER/ADMIN với API/permission rõ ràng. ProductForm nhúng trong trang quản lý, không thêm trang create/edit riêng.
- UI tiếng Việt; field/identifier code tiếng Anh. Tiền số nguyên VND. Không thu phí/thuế/giảm giá trong phép tính demo.

### 1.3. Ngoài phạm vi

| Không làm trong scope demo | Lý do |
|---|---|
| Category CRUD/collection | Hai nhóm FOOD/DRINK đủ đề bài |
| PREPARING/COMPLETED và tracking tiến độ bếp | Đề gốc chỉ cần nhận/xác minh; 4 trạng thái đủ kiểm soát quyền sửa/hủy |
| Dashboard, thống kê doanh thu | Không phải yêu cầu |
| Upload ảnh/storage | imageUrl tùy chọn đủ trình bày |
| Product detail page riêng | Card thể hiện tên, mô tả, giá và khả dụng là đủ |
| Pagination, tìm kiếm nâng cao | Dataset demo nhỏ, danh sách đầy đủ; không cắt ngầm dữ liệu |
| Refresh token, session collection, revoke token server | Chưa cần cho demo; giới hạn auth phải được chấp nhận (§5) |
| Realtime/WebSocket/polling nền | Nút Làm mới và refetch sau mutation đủ demo |
| Lưu giỏ lên DB, multi-device sync, tự retry POST | Tăng nghiệp vụ và nguy cơ duplicate |
| Inventory, payment, delivery, voucher, loyalty, đặt bàn/QR, nhà cung cấp, ca làm, nhiều cửa hàng | Ngoài đề bài |

Không triển khai các mục ngoài phạm vi nếu chưa có yêu cầu và phê duyệt mới.

### 1.4. Assumptions và yêu cầu phi chức năng

**Giả định đã duyệt:** mọi đơn gắn tài khoản USER; nhận tại quầy bằng tên tài khoản + ID đơn, không số bàn; thanh toán/nhận món xử lý ngoài hệ thống; mọi món định giá VND nguyên dương; không tự hủy PENDING theo thời gian.

- Dễ demo, đọc và truy vết hơn tối ưu quy mô; không caching/server queues/repository.
- API bắt buộc validation, ownership, role và update có điều kiện; không chỉ bảo vệ UI.
- Màn hình dùng được ở 360px và desktop; keyboard/label/focus, trạng thái không chỉ thể hiện bằng màu.
- Mục tiêu demo local: danh sách vài chục món, vài trăm đơn. Thử nghiệm thời gian phản hồi và ghi lại máy/dataset; không cam kết SLA chưa đo.
- Browser network lỗi không được làm mất giỏ hoặc báo tạo đơn thành công giả. Dữ liệu quan trọng chỉ được cập nhật từ response thành công.
- Không sửa stack/dependency hiện tại; bcryptjs/jsonwebtoken ở §13 đã được duyệt sử dụng, chưa cài.

## 2. Vai trò, use cases và phân quyền

| Hành động | Public | USER | ADMIN |
|---|:---:|:---:|:---:|
| Xem menu active | ✓ | ✓ | ✓ |
| Đăng ký USER / đăng nhập | ✓ | Không cần khi đang đăng nhập | Không cần khi đang đăng nhập |
| Xem sản phẩm inactive | — | — | ✓, query quản trị rõ ràng |
| Tạo/sửa/xóa mềm Product | — | — | ✓ |
| Giỏ, tạo đơn | — | ✓ | — |
| Xem đơn cá nhân | — | Chỉ sở hữu | —, dùng admin endpoint |
| Sửa/hủy đơn | — | Chủ sở hữu, PENDING, đúng version | — |
| Xem tất cả đơn, xác nhận/từ chối | — | — | ✓, PENDING, đúng version |

Admin không tự tạo đơn cho khách/đổi nội dung đơn khách. Không màn hình quản lý user/role. Không tự thêm STAFF/MANAGER.

Use cases: UC01 đăng ký; UC02 login/logout; UC03 xem/lọc menu; UC04 sửa giỏ; UC05 tạo đơn; UC06 xem đơn của mình; UC07 sửa PENDING; UC08 hủy PENDING; UC09 quản lý món; UC10 xử lý đơn ADMIN. Luồng lỗi/tiền điều kiện của từng UC nằm trong API (§7), workflow (§9) và test (§12), tránh lặp tài liệu.

```mermaid
flowchart LR
  Public --> Menu
  Public --> Register[Đăng ký USER]
  Public --> Login
  User[USER] --> Menu
  User --> Cart[Giỏ và tạo đơn]
  User --> Own[Đơn của mình]
  Own --> Edit[Sửa / hủy PENDING]
  Admin[ADMIN] --> Products[Quản lý món]
  Admin --> Orders[Xem và xác minh đơn]
```

## 3. Kiến trúc và tổ chức source

### 3.1. Stack Approved — không thay đổi

| Phạm vi | Versions thực tế đọc lại từ package và lockfile |
|---|---|
| Runtime | Node **22.11.0**, BE npm **10.9.0** |
| FE | react/react-dom **18.3.1**, axios **1.22.0**, react-router-dom **7.18.7** |
| FE dev | vite **6.4.6**, @vitejs/plugin-react **4.7.0** |
| BE | express **5.3.0**, mongoose **9.13.4**, cors **2.8.6**, dotenv **18.0.10** |
| BE dev | nodemon **3.1.11**, cấu hình mặc định, không nodemon.json |

Hai package độc lập, ESM, JavaScript, CSS thuần, npm lockfile v3. FE `dev/start/build/preview`; BE `start/dev/test`. Vite Fast Refresh; nodemon restart source, `.env` cần `rs`. Không đổi stack hoặc tự nâng major/patch. `npm ci` ở đúng FE/BE; không root npm package.

```mermaid
flowchart LR
  Page[React Page: events/state] --> Api[api/*Api.js]
  Api --> Axios[axiosClient.js]
  Axios --> Route[Express Route]
  Route --> MW[Auth / role / validation middleware]
  MW --> Controller[Controller: HTTP]
  Controller --> Service[Service: business rules]
  Service --> Model[Mongoose Model]
  Model --> DB[(MongoDB)]
```

Response đi ngược lại: DB → Model → Service (plain kết quả) → Controller (status/envelope) → API function (`response.data.data`) → page setState/render. Service không nhận req/res. Controller không query DB; Route không business logic. **Không Repository** và không generic base classes.

### 3.2. Source hiện tại và phần cần bổ sung SAU phê duyệt

Hiện tại chỉ có Home/404, health API, database config, centralized error middleware và 9 tests nền; **chưa có auth hoặc nghiệp vụ**. Có `.env.example`, không đọc/đưa secret local vào tài liệu.

Các khác biệt cần thay đổi sau này, không sửa ở phase này:
- `FE/src/styles/global.css` skeleton dùng nền #f8fafc/text #1f2937/max-width 800; UI nghiệp vụ đề xuất theo mẫu §10–11, cần task UI nền tảng riêng sau duyệt.
- Axios hiện chưa có Authorization header; thêm token helpers/hookup theo §5 khi auth được duyệt.
- Error middleware hiện che toàn bộ message 4xx; cần mapping lỗi nghiệp vụ an toàn tại §8, không mở thẳng error.message.
- DB hiện optional để health hoạt động. Sau duyệt đề xuất require MONGODB_URI khi chạy business app; không coi health 200 là DB readiness.
- Routes chỉ `/` và `*`. Các routes bên dưới là dự kiến, không mô tả chúng đã tồn tại.

### 3.3. Cây FE dự kiến và trách nhiệm

```text
FE/src/
  api/axiosClient.js                 # một instance; env, timeout, auth header
  api/healthApi.js                   # giữ kiểm tra hạ tầng
  api/authApi.js                     # register, login, getMe
  api/productApi.js                  # list/get/create/update/delete Product
  api/orderApi.js                    # USER và ADMIN order APIs đặt tên rõ
  contexts/AuthContext.jsx           # user, token, auth bootstrap/logout
  contexts/CartContext.jsx           # cart dùng Menu/Cart/Navbar, không server state
  routes/AppRoutes.jsx               # URL→Page
  routes/ProtectedRoute.jsx          # pending bootstrap, role, redirect; không bảo mật BE
  layouts/UserLayout.jsx            # Navbar + outlet/container
  layouts/AdminLayout.jsx           # Navbar + navigation ngang đơn giản
  components/common/Navbar.jsx
  components/common/StatusBadge.jsx
  components/common/ErrorMessage.jsx
  components/common/EmptyState.jsx
  components/products/ProductCard.jsx
  components/products/ProductForm.jsx
  components/orders/OrderItemsForm.jsx
  components/orders/OrderSummary.jsx
  pages/auth/LoginPage.jsx
  pages/auth/RegisterPage.jsx
  pages/user/MenuPage.jsx
  pages/user/CartPage.jsx
  pages/user/MyOrdersPage.jsx
  pages/OrderDetailPage.jsx           # dùng chung, mode qua wrapper/route prop rõ ràng
  pages/admin/OrderManagementPage.jsx
  pages/admin/ProductManagementPage.jsx
  pages/NotFoundPage.jsx              # có sẵn
  constants/orderStatus.js           # label/style của 4 trạng thái
  utils/formatCurrency.js            # Intl.NumberFormat vi-VN/VND, không thư viện
  styles/variables.css               # tokens được duyệt
  styles/global.css                  # reset nhẹ, typography, container
  styles/common.css                  # buttons, controls, forms, table wrapper
  App.jsx / main.jsx
```

Danh sách là kế hoạch, chỉ tạo file khi task cần. HomePage có sẵn không tự xóa: sau duyệt chuyển menu về `/`, health UI có thể giữ route dev riêng nếu team muốn, không tính màn hình nghiệp vụ. CSS riêng colocate `ProductCard.css`, `MenuPage.css`... import tại component tương ứng; không folder services FE. Chưa cần hooks/utils cho mọi function; chỉ `useAuth/useCart` nhỏ trong context file nếu cần, không thêm thư mục hooks rỗng.

### 3.4. Cây BE dự kiến và dependency direction

```text
BE/src/
  config/env.js, database.js         # mở rộng env auth khi được duyệt
  routes/index.js, healthRoutes.js   # giữ hiện tại, mount business routers
  routes/authRoutes.js
  routes/productRoutes.js
  routes/orderRoutes.js
  routes/adminOrderRoutes.js
  controllers/authController.js
  controllers/productController.js
  controllers/orderController.js
  controllers/adminOrderController.js
  services/authService.js
  services/productService.js
  services/orderService.js           # dùng chung nghiệp vụ order, có function ADMIN rõ ràng
  models/userModel.js                # User
  models/productModel.js             # Product
  models/orderModel.js               # Order + embedded items
  middlewares/authMiddleware.js      # xác minh token, lấy actor; named requireAuth/requireRole
  middlewares/errorHandler.js        # file duy nhất xử lý lỗi cuối
  validators/authValidator.js
  validators/productValidator.js
  validators/orderValidator.js
  constants/orderStatus.js           # enums/chuyển trạng thái BE là nguồn kiểm soát
  utils/appError.js                  # factory lỗi status + mã nội bộ an toàn, không base class
  app.js / server.js                 # giữ separation hiện tại
BE/scripts/createAdmin.js            # CLI một lần, không HTTP public; chỉ tạo khi được giao
BE/test/                            # node:test hiện có + tests nghiệp vụ
```

Route gọi middleware/controller; middleware có thể gọi authService để đọc identity, không gọi controller. Validator kiểm tra kiểu/shape/allowlist; Service kiểm tra DB/ownership/trạng thái/giá. Service truy cập Model trực tiếp; Model không import Service/HTTP. Một orderService dùng Product/User/Order khi cần, không gọi productController hoặc HTTP localhost. Constants/utils không import ngược layers. Không thêm Category files.

## 4. Database design — Approved, chưa tạo schema

### 4.1. Quy tắc chung

MongoDB ObjectId lưu reference; JSON API serialize thành chuỗi hex24. timestamps `createdAt/updatedAt` UTC ISO8601. Tiền Mongoose Number nhưng **Number.isSafeInteger**, không Decimal128/float; mọi phép nhân/cộng phải safe integer. Không tin ép kiểu tự động của Mongoose thay validation API. Strings trim theo field, không chấp nhận object có `$` thay scalar. Không trả passwordHash hay `__v` nội bộ trực tiếp.

Quy ước bảng: R=bắt buộc; O=tùy chọn. `—` không có default, phải được cấp. Các giới hạn demo đã được Vũ duyệt cùng contract.

### 4.2. users

| Field | Kiểu | R/O, default | Validation / constraint |
|---|---|---|---|
| _id | ObjectId | R, tự tạo | Primary key |
| name | String | R, — | Trim, 2–80 ký tự, không HTML render |
| email | String | R, — | Trim/lowercase, email hợp lệ, ≤254 ký tự; unique index |
| passwordHash | String | R, — | Chỉ service hash; select:false; không JSON response |
| role | String enum | R, USER | USER hoặc ADMIN; register luôn gán USER phía server |
| createdAt/updatedAt | Date | R, timestamps | Server cấp |

Unique index `{email:1}` bảo đảm hai register đồng thời không trùng; bắt E11000 →409. Không chỉ check findOne rồi insert. Không user delete/role change API trong scope, tránh orphan order. Không lưu plain password. Password request 8–72 ký tự **và ≤72 UTF-8 bytes** nếu dùng bcryptjs; không trim password âm thầm.

### 4.3. products

| Field | Kiểu | R/O, default | Validation / reference |
|---|---|---|---|
| _id | ObjectId | R, tự tạo | Primary key |
| name | String | R, — | Trim, 2–100 |
| description | String | O, '' | Trim, ≤500 |
| category | String enum | R, — | FOOD hoặc DRINK, thay collection Category |
| price | Number | R, — | Safe integer VND, 1..10,000,000 |
| imageUrl | String | O, '' | '' hoặc HTTPS URL ≤2048, không data:/javascript:; FE không HTML injection |
| isAvailable | Boolean | R, true | Còn nhận đặt tạm thời hay không |
| isActive | Boolean | R, true | Soft delete, false thì ẩn với Public/USER |
| createdAt/updatedAt | Date | R, timestamps | Server cấp |

Index `{isActive:1,category:1}` cho menu; không unique name (món có thể trùng tên, UI hiển thị ID khi quản lý). Không text index/search/pagination cho demo. `isAvailable=false` vẫn hiện menu với nhãn “Tạm ngừng bán”, không chọn được; `isActive=false` ẩn khỏi menu. Khi inactive, không thể đặt dù isAvailable=true. DELETE luôn soft delete, đặt cả isActive/isAvailable=false. Không restore API trong scope; admin có thể tạo món mới. PATCH không được đổi `_id`, timestamps hoặc isActive; ngừng bán bật/tắt bằng isAvailable. Không hard delete/cascade lịch sử.

### 4.4. orders và embedded items

| Field | Kiểu | R/O, default | Validation / reference |
|---|---|---|---|
| _id | ObjectId | R, tự tạo | ID đơn đầy đủ, không cần sequence collection |
| userId | ObjectId ref User | R, — | Lấy actor từ auth, không nhận body |
| items | Array embedded | R, — | 1..20 dòng, productId không trùng |
| items.productId | ObjectId ref Product | R, — | Product còn active + available tại lần kiểm tra menu (§6.5) |
| items.productName | String snapshot | R, — | Server copy Product.name, 2–100 |
| items.unitPrice | Number snapshot | R, — | Giá Product tại lần định giá server, integer1..10m |
| items.quantity | Number | R, — | Integer1..99; không string, bool, NaN |
| items.subtotal | Number | R, — | Server unitPrice×quantity, safe integer |
| totalAmount | Number | R, — | Sum subtotal, safe integer, >0; max19,800,000,000 theo giới hạn trên |
| status | String enum | R, PENDING | PENDING/CONFIRMED/CANCELLED/REJECTED |
| note | String | O, '' | Trim, ≤500, text thuần |
| __v | Number | R, 0 | VersionKey nội bộ; tăng sau mọi mutation order |
| createdAt/updatedAt | Date | R, timestamps | Server cấp |

Embedded item không cần `_id` riêng (`_id:false` dự kiến), không collection orderItems. API đổi `__v` thành **version** integer≥0; không lưu thêm field version trùng __v. Index `{userId:1,createdAt:-1}` và `{status:1,createdAt:-1}`; `_id` mặc định đủ CAS. Default danh sách newest first, tie-break `_id` descending. Đơn không hard delete; CANCELLED/REJECTED vẫn giữ snapshot. Product đổi tên/giá/ngừng bán không làm thay đổi đơn cũ. Reference MongoDB không phải foreign key tự enforce; service phải kiểm tra khi tạo.

### 4.5. Ví dụ documents (minh họa, không seed)

```javascript
// ObjectId/ISODate dưới đây là ký hiệu MongoDB, không phải code chạy ở phase này.
users: {
  _id: ObjectId('111111111111111111111111'), name: 'Nguyễn An',
  email: 'an@example.test', passwordHash: '<hash được sinh, không mật khẩu>',
  role: 'USER', createdAt: ISODate('2026-12-10T08:00:00Z'),
  updatedAt: ISODate('2026-12-10T08:00:00Z')
}
products: {
  _id: ObjectId('222222222222222222222222'), name: 'Trà đào',
  description: 'Trà đào lạnh', category: 'DRINK', price: 30000,
  imageUrl: '', isAvailable: true, isActive: true,
  createdAt: ISODate('2026-12-10T08:00:00Z'), updatedAt: ISODate('2026-12-10T08:00:00Z')
}
orders: {
  _id: ObjectId('333333333333333333333333'),
  userId: ObjectId('111111111111111111111111'),
  items: [{productId: ObjectId('222222222222222222222222'),
    productName: 'Trà đào', unitPrice: 30000, quantity: 2, subtotal: 60000}],
  totalAmount: 60000, status: 'PENDING', note: 'Ít đá', __v: 0,
  createdAt: ISODate('2026-12-10T08:05:00Z'), updatedAt: ISODate('2026-12-10T08:05:00Z')
}
```

```mermaid
erDiagram
  USERS ||--o{ ORDERS : places
  ORDERS ||--|{ EMBEDDED_ITEMS : contains
  PRODUCTS ||--o{ EMBEDDED_ITEMS : referenced_by
```

EMBEDDED_ITEMS chỉ là subdocument, không collection. User name/email ADMIN hiển thị bằng projection populate theo userId; không cần snapshot PII vì không có user edit/delete ở scope. Item snapshot là bắt buộc vì Product có thể thay đổi.

## 5. Authentication / authorization — Approved, chưa triển khai

### 5.1. Phương án mặc định đã được phê duyệt

**JWT Bearer HS256, hết hạn cố định 2 giờ, sessionStorage; không refresh token hoặc session collection.** Dùng bcryptjs hash password (cost dự kiến 12, đo trên máy demo) và jsonwebtoken sign/verify, Dũng kiểm tra và cài trong INT-01 sau prompt triển khai chung. Token trong sessionStorage có thể bị đánh cắp bởi XSS; logout client không revoke JWT đã cấp, token bị sao chép còn hiệu lực đến exp. Đây là giới hạn demo đã được Vũ chấp nhận, không mô tả là auth production hoàn chỉnh.

- JWT claims: `sub=userId`, `iat`, `exp`; issuer/audience cố định từ config, verify allowlist HS256, không chỉ decode. Secret BE env đủ entropy (ít nhất 32 random bytes), không FE/commit/log.
- Middleware verify token rồi authService đọc User để xác nhận tồn tại/role hiện tại. Actor `{id,role}` do server tạo, không role/userId trong body hoặc tin claims role từ client.
- Register allowlist name/email/password, reject role và field lạ 400; luôn role USER. Email normalized unique; duplicate 409. Login sai email hoặc password cùng thông báo 401 “Email hoặc mật khẩu không đúng.” Không trả hash.
- Token/sessionStorage không cache password. AuthContext bootstrap token → `/auth/me`, loading trước render protected page. 401 clear auth; 403 không tự logout. Bootstrap lỗi network/5xx: giữ token nhưng chưa công nhận identity/role, hiện lỗi + Retry, kết thúc loading và không render protected content; không xóa phiên chỉ vì lỗi kết nối. Request gắn token/generation của phiên lúc gửi: chỉ xử lý cleanup 401 nếu vẫn trùng phiên hiện tại, để response cũ đến muộn không logout tài khoản vừa đăng nhập.
- Một Axios instance, token setter clear/set default Authorization sau login/bootstrap/logout, không tạo client riêng. Dùng **một response interceptor** tại auth integration để notify AuthContext khi 401 thuộc phiên hiện tại; không auto retry hoặc unwrap data trong interceptor, không interceptor riêng từng module.
- Logout xóa token/user/cart, header; điều hướng login. Token đã cấp vẫn hợp lệ đến exp nếu bị sao chép — acceptance limitation, cần session/revocation nếu user không chấp nhận.
- Public product APIs: thiếu Authorization được phép; **có header sai/hết hạn thì 401**, không âm thầm hạ quyền thành guest; auth bootstrap phải hoàn tất trước public fetch có token cũ.
- RequireRole(USER) cho create/my-orders; ADMIN dùng admin endpoints; frontend ProtectedRoute chỉ UX.

### 5.2. Cấp ADMIN

Đề xuất CLI `BE/scripts/createAdmin.js` chạy thủ công bởi người giữ DB: name/email/password cấp qua prompt không echo hoặc env tạm ngoài Git; hash cùng authService; cưỡng chế role ADMIN; refuse email đã tồn tại, không tự nâng USER. Không mật khẩu mặc định, không seed account thật, không public register role ADMIN, không endpoint đổi role. Script chỉ được tạo/chạy ở phase triển khai được giao. Không đặt password trong command argument có thể lưu shell history.

### 5.3. Env dự kiến và an toàn tối thiểu

Giữ PORT=5000 / CLIENT_ORIGIN=http://localhost:5173/MONGODB_URI/VITE_API_BASE_URL hiện tại; bổ sung JWT_SECRET, JWT_ISSUER, JWT_AUDIENCE khi duyệt auth; TTL 2 giờ thống nhất BE. Đề xuất yêu cầu DB URI khi chạy nghiệp vụ, giữ health liveness contract. Không tự sửa env hiện tại ở phase này. HTTPS khi deploy; local HTTP chỉ localhost. Không render HTML người dùng; React text escaping, không dangerouslySetInnerHTML. Không log Authorization/token/password/hash.

## 6. Business rules, state machine và concurrent updates

### 6.1. State machine rút gọn

```mermaid
stateDiagram-v2
  [*] --> PENDING: USER gửi đơn
  PENDING --> CONFIRMED: ADMIN xác nhận
  PENDING --> REJECTED: ADMIN từ chối
  PENDING --> CANCELLED: chủ đơn hủy
  CONFIRMED --> [*]
  REJECTED --> [*]
  CANCELLED --> [*]
```

Giữ đúng 4 trạng thái trên; CONFIRMED, REJECTED và CANCELLED là terminal trong scope demo. PENDING sửa nội dung không đổi status nhưng tăng version. Không ADMIN cancel, USER confirm, sửa CONFIRMED hoặc hồi phục CANCELLED. CONFIRMED không có nghĩa đã phục vụ/thanh toán.

### 6.2. Định giá và sửa đơn

1. Body order chỉ items `{productId,quantity}`, note, expectedTotalAmount và version khi sửa. Không nhận productName/unitPrice/subtotal/totalAmount/userId/status.
2. Service đọc một batch Product theo IDs, kiểm tra đủ món/active/available; copy name/price, tính subtotal và tổng từ DB. Reject duplicate IDs 400 thay vì tự cộng mơ hồ.
3. `expectedTotalAmount` là tổng FE đang hiển thị, **chỉ để phát hiện chênh lệch, không nguồn giá**. So với tổng BE; không khớp 409 “Giá món đã thay đổi. Vui lòng tải lại menu và kiểm tra tổng tiền.” Không lưu giá FE gửi. Giá đổi nhưng tổng tình cờ bằng nhau không được phát hiện bằng tổng; snapshot vẫn dùng từng giá DB mới (§15).
4. **Sửa PENDING là thay thế toàn bộ items và note**, định giá lại tất cả dòng theo giá DB lúc sửa, kể cả chỉ đổi note. UI phải báo rõ, hiển thị giá hiện tại trước submit. Đơn không sửa giữ nguyên snapshot lịch sử.
5. FE nhận 409 giữ draft/giỏ, refetch Product/Order thích hợp, báo người dùng xem lại, không auto-submit. Sau create thành công mới clear cart và navigate detail.

### 6.3. Ownership và atomic compare-and-set (CAS)

Mọi order mutation dùng filter DB chứa status và version, không đọc rồi ghi chỉ theo `_id`:

```javascript
// Pseudocode thiết kế, không phải implementation đã tạo.
// Service đã validate actor/input và tính items trên server.
filter = { _id: orderId, userId: actor.id, status: 'PENDING', __v: version };
update = { $set: { items, note, totalAmount }, $inc: { __v: 1 } };
// updateOne/findOneAndUpdate với runValidators:true; updatedAt phải cập nhật.
```

Cancel tương tự set CANCELLED; ADMIN filter `{_id,status:'PENDING',__v:version}` set CONFIRMED/REJECTED. `version` là số nguyên an toàn ≥0 do client gửi từ bản Order đã đọc (không phải service tự đọc version mới rồi thay input), không chấp nhận string/null/bool; Mongo atomic update bảo đảm chỉ một thao tác cùng version thắng. Không dựa riêng `optimisticConcurrency` trên `save()` để bảo vệ `findOneAndUpdate`. Không `$set:req.body`, không client update __v.

**Thứ tự sửa đơn:** sau validation shape, service lookup sơ bộ bằng `_id + userId` trước khi đọc Product/định giá: không tồn tại/khác chủ trả 404; đúng chủ nhưng status/version cũ trả 409. Sau đó mới kiểm tra Product và giá. Lookup này chỉ giúp trả lỗi đúng ngữ nghĩa, **không thay thế CAS đầy đủ khi ghi**, vì ADMIN vẫn có thể cập nhật sau lookup. Cancel và ADMIN status cũng xác định tài nguyên/quyền trước rồi ghi CAS.

Nếu matched 0: query chẩn đoán **có ownership filter** để trả 404 nếu không tồn tại/khác chủ; nếu tồn tại nhưng status/version khác 409. Không trả thông tin đơn người khác. Actor sai role 403 xảy ra trước lookup. Lần cancel/confirm lặp lại version cũ trả 409, không 200 giả; frontend refetch. ADMIN không được bỏ version dù đang PENDING.

Product admin PATCH dùng last-write-wins cho demo, giới hạn đã được Vũ chấp nhận tại §15 (không CAS Product); rủi ro hai admin sửa cùng món được nêu rõ, không nhầm với CAS đơn bắt buộc.

### 6.4. Delete và dữ liệu lịch sử

- Giỏ chỉ local: xóa dòng là bỏ draft, chưa phải Order trong DB.
- Order đã gửi không có DELETE endpoint, chỉ CANCELLED khi PENDING.
- Product DELETE soft delete kể cả chưa dùng để nhất quán; id tồn tại đã inactive vẫn 204. ID không tồn tại 404. Không JSON body với 204; productApi.deleteProduct trả void.
- Product inactive giữ reference snapshot cũ; không cascade/delete order. Không category deletion vì không collection.
- Không tự cho chọn lại món ngừng bán khi sửa đơn. Đơn PENDING cũ có món ngừng bán: giữ nguyên để ADMIN cân nhắc xác minh/từ chối; nếu USER sửa thì phải bỏ/thay món đó mới submit được.

### 6.5. Race Product/price và giới hạn tính nhất quán cần xác nhận

**Đề xuất điểm xác thực menu là kết quả một lần batch read Product trong create/edit.** Product đã ngừng bán/đổi giá **trước lần đọc này** phải được phản ánh hoặc reject. Snapshot của mỗi món lấy từ document trả về ở lần đọc. Thay đổi xảy ra sau lần đọc không sửa ngược snapshot của request đang chạy; request và thao tác ngừng bán có thể cùng thành công khi giao nhau.

Đây là giới hạn rõ ràng của thiết kế 3 collection không cross-document locking: không cam kết mọi Product vẫn active đúng tại microsecond Order commit, cũng không cam kết một batch read là multi-document transaction snapshot. ADMIN xác nhận đơn dựa order snapshot, không định giá lại hay tự reject do Product đổi sau đó. Nếu cửa hàng muốn ngừng bán có hiệu lực tuyệt đối với mọi request còn đang chạy, cần thiết kế transaction + coordination thực sự với Product writes; chỉ “đọc lại lần nữa” hoặc thêm transaction snapshot đơn thuần chưa loại bỏ race. Không giả định standalone Mongo hỗ trợ transaction, không dùng distributed lock.

| Race | Kết quả đề xuất |
|---|---|
| USER edit vs ADMIN confirm cùng version | Một CAS thắng; thao tác còn lại 409, refetch |
| USER cancel vs ADMIN confirm | Một CAS thắng; không lost update |
| Hai ADMIN confirm/reject từ dữ liệu cũ | Một thắng; còn lại 409 |
| Hai USER edit cùng version | Một thắng; còn lại 409, giữ draft để người dùng đối chiếu |
| Món dừng trước read |409 không tạo/sửa order |
| Món dừng sau read |Request đang chạy có thể dùng snapshot cũ; ADMIN quyết định nhận/từ chối |
| Giá đổi trước read |BE dùng giá mới; expectedTotal khác →409 |
| Giá đổi sau read / sau đơn được lưu |Đơn giữ snapshot đã lấy, không đổi lịch sử |

### 6.6. Giỏ và gửi đơn trùng

Đề xuất CartContext **memory-only**, chia sẻ Menu/Cart/Navbar, không collection/localStorage. Reload/tab mới mất giỏ; UI nhắc trước khi dùng, logout đổi user clear giỏ. Mỗi product chỉ một dòng, tăng số lượng trong giới hạn, tổng local chỉ dự kiến; bỏ dòng bằng nút riêng thay dùng quantity 0.

Disable nút submit khi loading; không auto retry POST. Nếu timeout mất response, **không chắc đơn chưa tạo**: giữ giỏ, hiện “Chưa xác định kết quả, kiểm tra Đơn của tôi trước khi gửi lại”, link MyOrders. Không cam kết exactly-once/idempotency key trong scope; đây là risk demo được test/giải thích.

## 7. API Contract — Approved, 16 endpoint

### 7.1. Quy ước chung áp dụng cho TẤT CẢ endpoint

Prefix `/api`. JSON request Content-Type application/json; body ≤100KB như skeleton. Timestamp ISO UTC; ID hex24; enum phân biệt hoa/thường. Validation JSON type nghiêm ngặt, reject unknown body/query keys 400, không query operator từ client. Public = không bắt buộc token, quy tắc header sai tại §5. Auth = Bearer token hợp lệ; ADMIN/USER chính xác, không tự suy quyền.

```json
{"success":true,"data":{}}
```
```json
{"success":false,"message":"Thông báo an toàn cho người dùng"}
```

List dùng `data: []`, không `{items:[]}` hoặc metadata khác. Không pagination/validation errors array trong contract này. Lỗi field gộp message có tên field dễ hiểu; nếu sau này thêm code/errors/meta phải duyệt contract. 204 không body, không envelope. API functions bóc response.data.data; deleteProduct không bóc 204. Unknown route 404, malformed JSON 400, payload quá lớn 413; transport có thể lỗi network/timeout không JSON.

Status chung:400 invalid shape/type/query/id;401 thiếu/sai/hết hạn token;403 role sai;404 resource không thấy (kể cả order khác chủ);409 business conflict/duplicate;500 unexpected đã che chi tiết. DB unavailable runtime 503 với thông báo chung sau khi implementation được giao. Không dùng 200 cho lỗi. Các endpoint protected đều kế thừa 401/403/400/500/503, không lặp ví dụ lỗi cho mỗi dòng. Chưa có API business nào được chạy/test.

### 7.2. Resource shapes dùng chung cho examples

Các tên `U`, `P`, `O`, `AO` dưới đây là ký hiệu tài liệu: khi response ghi `data: P` thì wire JSON là **object đầy đủ**, không chuỗi “P”. Dùng chung shape giúp team không tự đổi field.

```json
{
  "U": {"id":"111111111111111111111111","name":"Nguyễn An","email":"an@example.test","role":"USER"},
  "P": {"id":"222222222222222222222222","name":"Trà đào","description":"Trà đào lạnh","category":"DRINK","price":30000,"imageUrl":"","isAvailable":true,"isActive":true,"createdAt":"2026-12-10T08:00:00.000Z","updatedAt":"2026-12-10T08:00:00.000Z"},
  "O": {"id":"333333333333333333333333","userId":"111111111111111111111111","items":[{"productId":"222222222222222222222222","productName":"Trà đào","unitPrice":30000,"quantity":2,"subtotal":60000}],"totalAmount":60000,"status":"PENDING","note":"Ít đá","version":0,"createdAt":"2026-12-10T08:05:00.000Z","updatedAt":"2026-12-10T08:05:00.000Z"}
}
```

`AO` = O + `customer: {id,name,email}` lấy User projection, không nhét full User/hash. Order USER response không có customer. Không expose `_id`, `__v` trên API nghiệp vụ, dùng id/version. Health giữ contract hiện tại, không cần đổi.

### 7.3. Authentication (3)

| Method / URL / người dùng FE | Request example và validation | Response example / status / lỗi |
|---|---|---|
| **POST /api/auth/register** · Public · RegisterPage.handleRegister | Body `{"name":"Nguyễn An","email":"an@example.test","password":"<mật khẩu tự chọn hợp lệ>"}`; name/email/password theo §4; không role |201 `{success:true,data:U}`; không tự login, redirect login.400 invalid/field role,409 email trùng;500/503. Không trả token/hash |
| **POST /api/auth/login** · Public · LoginPage.handleLogin | Body `{"email":"an@example.test","password":"<mật khẩu người dùng>"}`; email/password required strings đúng giới hạn; không params/query |200 `{success:true,data:{user:U,token:"<JWT>",expiresIn:7200}}`;401 chung email/password sai,400 malformed;500/503. Không đăng nhập ADMIN bằng endpoint riêng |
| **GET /api/auth/me** · Auth USER/ADMIN · AuthContext bootstrap | Header Authorization Bearer, không body/query/params |200 `{success:true,data:U}` (role có thể ADMIN);401 token sai/user đã không tồn tại;500/503. Không passwordHash |

Logout không HTTP request: clear sessionStorage/header/auth/cart và redirect `/login`. Nếu chọn session/revocation thay thế phải cập nhật contract trước khi thêm POST logout. Ví dụ password trong tài liệu là placeholder, không account mặc định/seed.

### 7.4. Product (5)

| Method / URL / role | Request example, validation & business rules | Response / status / FE consumer |
|---|---|---|
| **GET /api/products** · Public, optional auth | `GET /api/products?category=DRINK`; optional category FOOD/DRINK. `includeInactive=true` chỉ ADMIN; thiếu/false mặc định active-only. USER/Public gửi true→403 (Public chưa login→401); giá trị khác true/false→400. Không có isAvailable filter trong v0.1 |200 `{success:true,data:[P]}`; không có món→[]. Active includes unavailable với nhãn.400 query;401 optional token sai;403 query quản trị sai quyền. MenuPage.loadProducts; ProductManagementPage.loadProducts dùng includeInactive=true |
| **GET /api/products/:id** · Public, optional auth | `GET /api/products/222222222222222222222222`; không query/body; id hex24. Public/USER chỉ active; ADMIN token hợp lệ xem cả inactive |200 `{success:true,data:P}`;404 missing/inactive với public/USER,400 bad id. ProductManagementPage.handleEdit lấy bản mới trước điền form; Menu không cần request detail riêng |
| **POST /api/products** · Auth ADMIN | Body `{"name":"Trà đào","description":"Trà đào lạnh","category":"DRINK","price":30000,"imageUrl":"","isAvailable":true}`; name/category/price required, các field optional theo defaults§4, cấm isActive/id/timestamps |201 `{success:true,data:P}`;400 validation,401/403. ProductForm→ProductManagementPage.handleCreateProduct; refetch/update list và reset form |
| **PATCH /api/products/:id** · Auth ADMIN | Body ví dụ `{"price":35000,"isAvailable":false}`; allowlist name/description/category/price/imageUrl/isAvailable; ít nhất1 field; cùng validation create; không nhận isActive. Không edit inactive |200 `{success:true,data:P_mới}`;404 missing,409 inactive,400 invalid. ProductForm.handleSubmit→page.handleUpdateProduct; toggle unavailable dùng cùng endpoint |
| **DELETE /api/products/:id** · Auth ADMIN | `DELETE /api/products/222222222222222222222222`, không body/query; confirm UI trước. Soft delete, không cascade |204 **body trống**; lần lặp với ID tồn tại vẫn 204;404 nonexistent,400 bad id. ProductManagementPage.handleDeleteProduct; refetch list. Không tuyên bố xóa DB thật |

Public active-only được lọc trong Service query DB, không trả mọi món rồi lọc FE. includeInactive không phải quyền do boolean client tự cấp; require ADMIN từ actor. Admin list gồm active/inactive, form inactive read-only. Thống nhất DELETE “Xóa khỏi menu” và isAvailable=false “Tạm ngừng bán”, không dùng hai nhãn lẫn nhau.

### 7.5. USER Orders (5)

Tất cả Auth **USER**, quyền sở hữu từ actor; không body userId/status/giá snapshot. `:id` hợp lệ chưa đủ để được xem. Paths my-orders được đăng ký trước route động nếu sau này thêm `/orders/:id`.

| Method / URL / FE consumer | Request example / validation / business rules | Response / status / lỗi |
|---|---|---|
| **POST /api/orders** · CartPage.handlePlaceOrder | `{"items":[{"productId":"222222222222222222222222","quantity":2}],"note":"Ít đá","expectedTotalAmount":60000}`; items1..20, distinct IDs, qty1..99, note≤500, expectedTotalAmount positive safe integer. Service giá/khả dụng theo §6; không query/params |201 `{success:true,data:O}`.400 empty/quantity/unknown price fields;409 missing/inactive/unavailable món hoặc total mismatch;401/403;500/503. Clear cart chỉ khi thành công |
| **GET /api/orders/my-orders** · MyOrdersPage.loadMyOrders | Không body/query; server `{userId:actor.id}` sort createdAt desc/_id desc |200 `{success:true,data:[O]}` hoặc[];401/403. Không toàn bộ store orders |
| **GET /api/orders/my-orders/:id** · OrderDetailPage.loadOrder mode USER | `GET /api/orders/my-orders/333333333333333333333333`; không body/query |200 `{success:true,data:O}`;404 missing/khác chủ cùng response;400 bad id;401/403 |
| **PATCH /api/orders/my-orders/:id** · OrderDetailPage.handleSaveOrder | `{"items":[{"productId":"222222222222222222222222","quantity":3}],"note":"Ít đá","expectedTotalAmount":90000,"version":0}`. Đầy đủ items+note+expectedTotalAmount+version; note có thể ''. Full replacement, reprice mọi dòng; chỉ chủ/PENDING/version khớp |200 `{success:true,data:O_mới}` total90000/version1, createdAt giữ nguyên.409 stale/state/product/price;404 missing/khác chủ;400 invalid;401/403. Thành công exit edit, set order từ response |
| **PATCH /api/orders/my-orders/:id/cancel** · MyOrdersPage hoặc OrderDetailPage.handleCancelOrder | `{"version":0}`; confirm trước; chủ/PENDING/CAS, không note/items/query |200 `{success:true,data:O_cancelled}` status CANCELLED/version1.409 không PENDING/stale/lặp;404 missing/khác chủ;400 bad version;401/403 |

Không hard-delete Order. Request sửa luôn yêu cầu version và toàn bộ draft, không tùy ý PATCH price/status. Danh sách có thể hiện nút hủy; edit chỉ ở detail để giảm duplicate form.

### 7.6. ADMIN Orders (3)

Tất cả Auth **ADMIN**. GET trả AO, không password/hash. Không xác nhận bằng Product update hay USER order endpoint.

| Method / URL / FE consumer | Request example / validation / rules | Response / status / lỗi |
|---|---|---|
| **GET /api/admin/orders** · OrderManagementPage.loadOrders | `GET /api/admin/orders?status=PENDING`; status optional một trong4; không pagination/search/body, sort newest |200 `{success:true,data:[AO]}` hoặc[];400 invalid status/query,401/403 |
| **GET /api/admin/orders/:id** · OrderDetailPage.loadOrder mode ADMIN | `GET /api/admin/orders/333333333333333333333333`; id hex24, không query/body |200 `{success:true,data:AO}`;404 missing,400 bad id,401/403 |
| **PATCH /api/admin/orders/:id/status** · OrderDetailPage.handleUpdateStatus | `{"status":"CONFIRMED","version":0}` hoặc status REJECTED; không các field khác. Chỉ PENDING→CONFIRMED/REJECTED, CAS. Không reprice đơn |200 `{success:true,data:AO_mới}` status đích/version1.400 malformed hoặc target ngoài CONFIRMED/REJECTED;409 currentstate/version conflict;404 missing;401/403. Refetch/update detail, disable actions không PENDING |

### 7.7. Ví dụ lỗi thống nhất và truy vết

```http
PATCH /api/orders/my-orders/333333333333333333333333
Authorization: Bearer <USER token>
Content-Type: application/json

{"items":[{"productId":"222222222222222222222222","quantity":3}],"note":"","expectedTotalAmount":90000,"version":0}
```

Nếu ADMIN đã xác nhận: HTTP 409 `{"success":false,"message":"Đơn đã thay đổi hoặc không còn chờ xác nhận. Vui lòng tải lại."}`. Nếu ID thuộc USER khác: HTTP 404 `{"success":false,"message":"Không tìm thấy đơn hàng."}`. Lỗi request qty 0: HTTP 400 `{"success":false,"message":"quantity phải là số nguyên từ 1 đến 99."}`. Không response.stack/URI/token.

Các success examples ở bảng kết hợp resource shape§7.2 là ví dụ wire contract cho từng endpoint; P_mới/O_mới/AO_mới giữ cùng shape, chỉ các field đã nêu thay đổi. FE không tự đoán object khác nhau theo endpoint.

## 8. Validation, errors và security boundaries

| Nhóm | Frontend UX | Backend bắt buộc |
|---|---|---|
| Auth | required, email, name/password length; confirmPassword local | normalize email, limits, hash, unique, không role injection; không lưu confirmPassword |
| Product | controlled form, category select, integer price, URL báo lỗi | allowlist, strict types, safe integer, HTTPS URL, ADMIN, không isActive mutation |
| Cart/Order | qty input string khi đang gõ; chỉ chuyển số lúc validate/submit; min/max; preview tổng | items nonempty/distinct, qty Number integer, Product states, giá DB, owner/status/CAS |
| Status | chỉ hiện action hợp lệ, confirm dialog | require ADMIN/USER, filter status/version atomic |
| Query/id | chọn enum và ID từ data | hex24, enum, chỉ query cho phép; reject object/operator |

Validator chỉ syntax/shape; service mới kiểm tra business. Mongoose runValidators hỗ trợ constraints nhưng không thay service/atomic conditions. Duplicate email 409; validation 400; order conflict 409; thiếu/khác chủ 404; role 403; không login 401. Lỗi DB 503/500 sanitize; không echo body/password/token, không trả raw Mongoose/Mongo errors.

Đề xuất `appError(status, internalCode)` factory + allowlist message trong error handler (VD ORDER_CONFLICT/PRODUCT_UNAVAILABLE/EMAIL_EXISTS); trường code **không đưa ra wire v0.1**. Không mở bất kỳ error.message bên ngoài allowlist. Controller không catch mọi lỗi rồi 200; Express5 tự forward async rejection. Chỉ catch khi mapping duplicate/CAS hoặc cleanup có ý nghĩa.

Bảo mật cơ bản: bảo vệ mọi write, projection User, không mass assignment, không NoSQL injection, React escaped text, link ảnh external không tải bằng BE (tránh SSRF), URL ảnh không data/javascript; ảnh external có thể tracking, khuyến nghị nguồn ảnh team tin cậy. CORS exact origin không phải auth; `Authorization` cho browser preflight. Password hash cost dự kiến12, cần đo tốc độ máy demo. Rate limiting login cần nếu public deployment; đề xuất dependency sau duyệt, không tự coi app hiện tại đủ chống brute force. Không test ghi lên DB dev/thật; chỉ DB test riêng có guard.

## 9. Pages, routing, wireframes và workflows

### 9.1. Routing/page specification

Mọi page dùng loading/error/empty rõ ràng; mutation giữ input khi lỗi, disable nút thao tác trong request; list refetch sau mutation. Không realtime. Public không đồng nghĩa mọi action đều public.

| Page / URL / role / layout | Components và state | API & actions / validation / navigation |
|---|---|---|
| LoginPage `/login` Public, UserLayout | form email/password, submitting/error, password ẩn | authApi.login; required/length; set AuthContext token/user. USER→`/`, ADMIN→`/admin/orders`. Link register; đã login redirect theo role |
| RegisterPage `/register` Public, UserLayout | name/email/password/confirmPassword, submitting/error/success | register; trim name/email, password không trim, confirm khớp;201→login kèm success; duplicate/validation giữ form. Không role select |
| MenuPage `/` Public/USER/ADMIN, UserLayout | ProductCard, categoryFilter, products/loading/error, CartContext (USER) | listProducts({category}); card mô tả/giá/ảnh/availability; USER handleAddToCart, Public→login (không tự thêm sau login), ADMIN link quản lý không có đặt món |
| CartPage `/cart` USER, UserLayout | OrderItemsForm, OrderSummary, items context/note/submitting/error, total dự kiến | listProducts để đối chiếu giá/khả dụng khi vào trang; createOrder; quantity/notes validate; remove item; empty→menu;201 clear→`/orders/:id`;409 giữ draft/review; timeout→MyOrders kiểm tra |
| MyOrdersPage `/orders` USER, UserLayout | orders/loading/error, cancellingId; StatusBadge, EmptyState | getMyOrders/cancelMyOrder; link detail, confirm cancel bằng version; refresh; empty→menu;409 refetch + message |
| OrderDetailPage `/orders/:id` USER; `/admin/orders/:id` ADMIN, layout tương ứng | order, loading/error, editMode/draft/currentProducts, saving; OrderSummary/OrderItemsForm/StatusBadge | USER getMyOrder/updateMyOrder/cancelMyOrder, listProducts chỉ khi edit. ADMIN getAdminOrder/updateOrderStatus. USER sửa/hủy chỉ PENDING; ADMIN confirm/reject chỉ PENDING;404 message không leak. Edit save set response, giữ route; cancel/status set response; back list cùng role |
| OrderManagementPage `/admin/orders` ADMIN, AdminLayout | orders/statusFilter/loading/error, StatusBadge | getAdminOrders({status}); filter enum, Làm mới, link detail; empty theo filter, lỗi retry. Không dashboard thống kê |
| ProductManagementPage `/admin/products` ADMIN, AdminLayout | products/loading/error, selectedProduct, formMode/create/edit, formValues, submitting/deleting, ProductForm | listProducts(includeInactive:true), getProduct, create/update/delete; form và table cùng trang; inactive read-only; validate§4; confirm delete; refetch và reset sau success, không redirect page |
| NotFoundPage `*` Public | heading/link, UserLayout | không API, link home; protected role mismatch hiện thông báo Không có quyền + link khu vực phù hợp (không cần ForbiddenPage riêng) |

OrderDetail mode phải do route cấu hình truyền `'user'/'admin'`, không tin URL string tùy ý để quyết định quyền. Backend vẫn kiểm tra role/ownership. Auth bootstrap loading ngăn flash trang private; redirect login với `returnTo` chỉ local allowlist, không dùng URL external để tránh open redirect.

### 9.2. Wireframes (text, chưa tạo UI)

```text
USER DESKTOP
[ Tên cửa hàng | Thực đơn | Giỏ (n) | Đơn của tôi | Tài khoản / Đăng xuất ]
[ H1 Thực đơn                         Nhóm: Tất cả / Đồ ăn / Đồ uống ]
[ loading / error + thử lại / success ]
[ Ảnh + Tên + Mô tả + Giá + +/-/Thêm ] [ Card ] [ Card ]

CART
[ H1 Giỏ hàng ]
[ Món | Giá dự kiến | Số lượng | Thành tiền | Bỏ ]
[ Ghi chú ....................................... ]
[ Tổng dự kiến       ] [ Quay lại menu ] [ Gửi đơn ]

MY ORDERS
[ H1 Đơn của tôi ] [ Làm mới ]
[ ID đơn | Ngày | Tổng snapshot | Nhãn trạng thái | Chi tiết | Hủy nếu PENDING ]

ORDER DETAIL (USER / ADMIN)
[ H1 Chi tiết đơn + full ID ] [ Nhãn ] [ Quay lại danh sách ]
[ Thời điểm; khách (ADMIN); ghi chú ]
[ Món snapshot | Đơn giá | SL | Thành tiền ] [ Tổng ]
[ USER PENDING: Sửa / Hủy ] hoặc [ ADMIN PENDING: Xác nhận / Từ chối ]
[ Edit mode: OrderItemsForm chọn món hiện tại + cảnh báo reprice + Lưu / Bỏ chỉnh sửa ]

ADMIN
[ Tên cửa hàng | Quản lý đơn | Quản lý món | Đăng xuất ]
ORDERS: [ H1 Đơn hàng ] [ Trạng thái ] [ Làm mới ]
[ ID | Khách | Ngày | Tổng | Trạng thái | Xem ]
PRODUCTS: [ H1 Quản lý món ]
[ H2 Thêm / Sửa món: tên, nhóm, giá, ảnh URL, mô tả, còn bán ]
[ Lưu ] [ Bỏ chỉnh sửa ]
[ H2 Danh sách | Tên | Nhóm | Giá | Khả dụng | Active | Sửa | Xóa khỏi menu ]

AUTH (max-width 420px)
[ H1 Đăng nhập / Đăng ký ]
[ Label ] [ Input full width ] (lặp các field)
[ error text ] [ Primary submit ] [ Link chuyển trang ]

MOBILE 360px+
[ Brand ]
[ Navigation flex-wrap, không sidebar cố định ]
[ H1 và filter xếp dọc ]
[ 1 card / dòng ]
[ Form 1 cột ]
[ Table wrapper scroll ngang bên trong, không kéo tràn cả body ]
[ Action buttons wrap, target tối thiểu44px ]
```

### 9.3. Trace từng chức năng qua file/function dự kiến

Tên function feature dùng camelCase thống nhất; route handler/controller/service có thể cùng tên, import theo file dễ grep. Tất cả dưới đây **chưa triển khai**.

| Workflow | FE events → API → BE → DB → response/state |
|---|---|
| Register/login | LoginPage.handleLogin → authApi.login → axiosClient POST /auth/login → authRoutes → authValidator → authController.login → authService.login → User lookup/hash verify/sign → controller 200 → API data → AuthContext.login → navigate. Register tương tự create User role USER,201→login |
| Menu/cart | MenuPage.loadProducts (effect có cleanup/AbortController) → productApi.listProducts → GET /products → productRoutes optionalAuth/query validator → productController.listProducts → productService.listProducts → Product.find(active) →200 array → setProducts. ProductCard.onAdd(productId) → page.handleAddToCart → CartContext.addItem, chưa HTTP |
| Tạo đơn | CartPage.handlePlaceOrder → orderApi.createOrder → POST /orders → orderRoutes requireAuth/requireRole(USER)/orderValidator → orderController.createOrder → orderService.createOrder(actor,input) → Product batch lookup + tính snapshot → Order.create →201 O → set/clearCart → navigate detail |
| Xem đơn cá nhân | MyOrdersPage.loadMyOrders → orderApi.getMyOrders → GET /orders/my-orders → orderRoutes auth USER → orderController.getMyOrders → orderService.getMyOrders(actor) → Order.find(userId) →200 array → setOrders |
| Sửa đơn | OrderDetailPage.handleStartEdit lấy menu giá mới; handleSaveOrder → orderApi.updateMyOrder(id,draft) → PATCH my-orders/:id → auth/USER/validator → orderController.updateMyOrder → orderService.updateMyOrder(actor,id,input) → Product lookup/reprice + Order CAS →200 O → setOrder, exit edit.409 giữ draft + refetch thông báo |
| Hủy | MyOrdersPage/OrderDetailPage.handleCancelOrder → confirm → orderApi.cancelMyOrder(id,version) → PATCH .../cancel → auth/USER/validator → orderController.cancelMyOrder → orderService.cancelMyOrder → Order CAS status/owner/version →200 O → update/refetch state |
| Quản lý món | ProductForm.onSubmit(values) → ProductManagementPage.handleCreateProduct/handleUpdateProduct → productApi.createProduct/updateProduct → POST/PATCH /products → productRoutes auth/ADMIN/validator → productController → productService → Product.create/findOneAndUpdate →201/200 P → reset form/refetch. Delete tương tự Product soft update →204 → void → refetch |
| ADMIN đơn | OrderManagementPage.loadOrders → orderApi.getAdminOrders → GET /admin/orders → adminOrderRoutes auth ADMIN → adminOrderController.getAdminOrders → orderService.getAdminOrders → Order.find + User projection →200 AO[] → setOrders. Detail getAdminOrder tương tự |
| Xác nhận/từ chối | OrderDetailPage.handleUpdateStatus(target) → confirm → orderApi.updateOrderStatus(id,{status,version}) → PATCH /admin/orders/:id/status → auth ADMIN/validator → adminOrderController.updateOrderStatus → orderService.updateOrderStatus → Order CAS pending/version →200 AO → setOrder;409 refetch |
| Logout/expired | Navbar.handleLogout → AuthContext.logout → clear session token/header/cart → login.401 interceptor notify context cùng cleanup; không endpoint revoke, không tự retry mutation |

## 10. UI reference analysis — dữ kiện source, không phải design system có sẵn

### 10.1. Nguồn thông số và bằng chứng

Nguồn: `D:\FULearning\Fall26\SDN302_B5\Review_React_JsonServer\Resourse`, trọng tâm `src/App.js`, `App.css`, `index.css`, `public/index.html` và manifest. Mẫu là một App quản lý học viên/khóa học dùng useState/useEffect, controlled forms, Axios trực tiếp và CSS thuần; không kế thừa nghiệp vụ mẫu, JSON Server, CRA hoặc cascade delete phía client.

Đã quan sát build có sẵn bằng Chrome 159 trên Windows ở desktop 1440×1000 và viewport mobile 390×844. Source maps của 4 file UI chính khớp source tại lần khảo sát. GET được mock từ database.json, non-GET bị chặn: bằng chứng chỉ cho rendering/selection, không phải CRUD hay live integration. Không thay đổi mẫu. Giữ kết quả đo trong §10.4 thay vì phụ thuộc artifact ở thư mục tạm.

### 10.2. Color system thực tế

| Thuộc tính | Giá trị có trong CSS/HTML mẫu | Kết luận |
|---|---|---|
| Chữ trong App | `#222` = #222222 / rgb(34,34,34) | Màu text chính khai báo |
| Link-like button tên học viên | `#145dab` / rgb(20,93,171) | Accent duy nhất rõ; **chưa phải primary button palette** |
| Border bảng | `#ccc` = #cccccc / rgb(204,204,204) | 1px solid |
| Nền th | `#eee` = #eeeeee / rgb(238,238,238) | Header bảng |
| Hàng selected | `#e2efff` / rgb(226,239,255) | Selected riêng, không có hover CSS |
| Lỗi `.error` | `#b00020` / rgb(176,0,32) | Error text |
| Body background | Không khai báo | Browser canvas thường trắng, không coi là token CSS gốc |
| Secondary text, success/warning | Không có quy chuẩn | Không suy diễn từ dependency |
| Button thường | Không set background/color/border | Browser/OS default |
| Button `.student-name` | background:none, border:0, padding:0, text-decoration:underline | Trông như link, text-align:left |
| Disabled / hover / active / focus | Disabled chỉ cursor:not-allowed; không màu/opacity; hover/active/focus không khai báo | Các effect còn lại browser default, không có palette đầy đủ |
| HTML theme-color | `#000000` | Metadata browser, không phải nền UI hay brand color |
| manifest background/theme | #ffffff / #000000 | Metadata PWA, không chứng minh CSS dùng các màu đó |

### 10.3. Typography và layout thực tế

- `index.css`: body margin0, font-family `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif`; smoothing antialiased/grayscale. `code` source-code-pro, Menlo, Monaco, Consolas, 'Courier New', monospace (không nội dung code trong App).
- Không khai báo font-size/font-weight/line-height chung. h1/h2/strong/th theo browser defaults, không tuyên bố 16/32/24 là token có trong CSS. h1 chỉ text-align:center; h2 không custom. Input/select/button font:inherit. Labels flex column/gap 6px, không custom font weight.
- `.App`: max-width 1100px, margin0 auto, padding 24px, color#222; chưa global box-sizing:border-box nên max-width là content box (outer tối đa1148px).
- `section`: margin 28px 0. UI tuần tự: h1 → error/loading → bảng học viên → khóa đã đăng ký → bảng khóa học → form thêm học viên → form thêm khóa → form đăng ký. Không header nav/sidebar/cards/grid.
- Table width100%, border-collapse:collapse; th/td border 1px #ccc, padding 10px, text-align:left; header #eee. Không zebra/hover row CSS. Empty row dùng colSpan4; danh sách enrollment dùng ul/li, li margin-bottom 8px.
- Form display:flex, flex-wrap:wrap, align-items:flex-end, gap 12px; label display:flex, flex-direction:column, gap 6px. Input/select padding 8px/max-width100%/box-sizing:border-box. Button padding 8px 12px/cursor:pointer; disabled cursor:not-allowed. Không min-height/fixed width.
- Loading paragraph role=status, error paragraph role=alert, text rõ; không spinner/toast/dialog/success block. Form dùng native required/type=email, controlled fields; loading disable mutation buttons.
- Không border-radius/box-shadow token trong CSS; button/input radius/shadow/border còn browser default, không khẳng định bằng0 ở source.

### 10.4. Assets, responsive và giới hạn đã xác minh

- App không render ảnh/logo/icon nội dung. logo.svg không được dùng; favicon và logo192/logo512 chỉ là assets metadata, không phải brand UI cần sao chép.
- Không media query, CSS Grid hoặc table overflow wrapper; responsive chỉ dựa vào max-width, native block flow và form flex-wrap.
- Desktop: content 1100px, outer App 1148px vì content-box. Computed font 16px/400, h1 32px/700, h2 24px/700 là **browser defaults quan sát được**, không phải tokens authored.
- Mobile 390px: content 342px; bảng học viên rộng khoảng 410.859px, toàn trang scrollWidth khoảng 435px. Form wrap nhưng input vẫn khoảng 201px, không tự full-width. Cần sửa overflow ở UI mới.
- Click học viên hiển thị selected background #e2efff và khóa liên quan. Khi abort API, mẫu hiện Network Error cùng empty tables, cần tách trạng thái lỗi và rỗng trong hệ thống mới.
- Mẫu có label/native controls, role alert/status và nút chọn tên dùng được bàn phím. Hạn chế: HTML lang=en dù UI tiếng Việt, row chọn không có aria state, nút Delete lặp nhãn, thiếu scope/caption và xác nhận xóa. UI mới đặt lang=vi, title đúng đề tài, nhãn hành động rõ và focus-visible.
- Chưa audit screen reader, contrast toàn bộ, thiết bị mobile thật hoặc cross-browser. Không coi browser mock là E2E persistence.

### 10.5. Kế thừa / cải tiến / bổ sung mới

| Nhóm | Quyết định UI đề xuất |
|---|---|
| Kế thừa nguyên giá trị | Text#222, accent#145dab, border #ccc, tableheader #eee, selected #e2efff, error#b00020; system font stack, spacing8/10/12/24/28 |
| Kế thừa ngôn ngữ | Nền sáng đơn giản, section rõ, native controls, bảng ADMIN và form label trên input, status/error bằng text |
| Cải tiến | Mobile table scroll, controls có focus/hover/disabled chuẩn, container border-box, heading explicit, keyboard/touch, state tách page/action |
| Bổ sung mới (không gán cho mẫu) | Primary button dùng accent có sẵn, success/warning/status palette, card menu, nav, radius 4px, breakpoint640px, tokens tập trung |

## 11. UI Design System tối giản — Approved

### 11.1. Tokens dự kiến `FE/src/styles/variables.css` (chưa tạo)

| Token | Giá trị | Nguồn |
|---|---|---|
| --color-primary | #145dab | Accent mẫu, vai trò primary button là mới |
| --color-primary-hover | #104c8c | Bổ sung |
| --color-background / --color-surface | #ffffff / #ffffff | Explicit hóa canvas trắng thường thấy, bổ sung CSS |
| --color-text | #222222 | Mẫu |
| --color-text-secondary | #595959 | Bổ sung, không dùng xám quá nhạt trên trắng |
| --color-border / --color-table-header | #cccccc / #eeeeee | Mẫu |
| --color-selected | #e2efff | Mẫu |
| --color-error | #b00020 | Mẫu |
| --color-success / --color-warning | #166534 / #854d0e | Bổ sung |
| --font-family | System stack đầy đủ tại §10.3 | Mẫu |
| --font-size-base / --line-height | 16px / 1.5 | Bổ sung explicit, không claim mẫu đã khai báo |
| --spacing-sm/md/lg/section | 8px / 12px / 24px / 28px | Giá trị mẫu, tên tokens mới |
| --radius-sm | 4px | Bổ sung; không shadow mặc định, không thêm shadow token dư |

Không cần token mọi pixel: table cell10px/label gap 6px/breakpoint640px có thể khai báo đúng một chỗ common CSS. Không hardcode palette riêng tại Page. Những màu trạng thái dưới đây quản lý chung StatusBadge CSS, không cần mở rộng thành hàng chục token.

### 11.2. CSS organization

- `variables.css`: :root tokens được duyệt, import một lần trước global/common trong main.jsx.
- `global.css`: border-box tất cả phần tử, body margin0/font/text/background, heading hierarchy, links/focus, `.app-container` max-width 1100px bao gồm padding 24px. Không selector `main`/`section` rộng có margin phá layout từng page.
- `common.css`: `.ui-button`, `.ui-button--primary/secondary/danger`, `.ui-input`, `.ui-select`, `.ui-field`, `.ui-form`, `.ui-table`, `.ui-table-scroll`, `.ui-message`. Không global CSS `table/button/form` tùy ý từ module.
- CSS riêng colocate, prefix feature `.menu-page__grid`, `.product-card__image`, `.order-detail__actions`, `.product-management__form`; biến thể `--selected`, state `.is-loading` chỉ dưới scope component. Không class chung `.title/.button/.error` từ nhiều module.
- Không CSS Modules/Tailwind/CSS-in-JS/UI framework; dùng CSS thuần import quen thuộc. Owner global/tokens xem TASK_ASSIGNMENT.md, mọi thay đổi cross-module phải được team duyệt.

### 11.3. Component/styles chung vừa đủ

| Thành phần | Chuẩn thống nhất / props dự kiến |
|---|---|
| Buttons | Dùng native button + shared classes, **chưa cần Button.jsx** chỉ wrapper; type rõ, disabled/loading. Primary nền#145dab/chữ trắng, hover#104c8c; secondary nền trắng/text#222/border #ccc; danger viền/text#b00020, hover nền#fff1f2 (mới). Thêm/Lưu/Xác nhận primary; Sửa secondary; Xóa/Hủy/Từ chối danger. Mỗi nhóm action một primary nổi bật |
| Input/Select/Textarea | Native + shared classes; label liên kết id hoặc wrap; min-height 44px, padding 8px 12px, border 1px#ccc, radius 4px, font inherit. Textarea min-height 96px. Không component Input/Select nếu chỉ đổi class |
| FormField | Dùng `.ui-field` label/help/error markup trước; chỉ tách FormField.jsx nếu lặp thật sự gây lỗi liên kết aria; không framework form/schema |
| Table | Native semantic table/th scope col + CSS chung, padding 10px/header #eee/border #ccc. Wrapper overflow-x:auto, tabindex khi cần keyboard scroll có label. Không generic Table renderer với column config phức tạp |
| ProductCard | product, quantity/onAdd callback; optional image lazy/error fallback, h2/h3 phù hợp; name, desc, price, availability, action; không tự gọi API |
| ProductForm | initialValues, submitting, error, onSubmit/onCancel; controlled fields; reuse create/edit trong 1 page, không nhận Axios |
| OrderItemsForm | draftItems, products, onChange/onRemove; reuse Cart/edit pending; price source/current vs snapshot chỉ rõ qua props, không tự thay snapshot lịch sử |
| OrderSummary | items/total/note read-only snapshot hoặc preview rõ nhãn; không tự tính lại lịch sử theo Product hiện tại |
| StatusBadge | status→label+class cố định; không nhận arbitrary color; text luôn có |
| ErrorMessage | message, onRetry optional; role=alert; không lộ stack; đặt gần khu vực lỗi |
| EmptyState | message, optional action; không icon package, không coi error như rỗng |
| Loading | Native paragraph role=status/aria-live polite + chữ “Đang tải...” và disabled action, chưa cần Loading.jsx nếu 1 dòng |
| Confirm | `window.confirm` cho xóa/hủy/từ chối/xác nhận là đủ demo, browser dialog có keyboard; chưa làm ConfirmDialog custom/focus trap |
| Navbar/layout | Chung typography/palette; ADMIN navigation ngang 2 link thay sidebar/dashboard, nav wrap mobile; active aria-current=page |

### 11.4. Quy chuẩn hiển thị và responsive

- Base 16px/line-height 1.5; h1 28px/700/1.25, h2 22px/600, h3 18px/600; label 16px/500; help 14px/text-secondary; giá 16px/600, định dạng `30.000 ₫` qua Intl. Bổ sung mới để không lệ thuộc browser defaults.
- Page header h1 + action/filter flex-wrap gap 12px; section cách 28px; form gaps 12px, label gap 6px. Card border 1px#ccc/radius 4/padding 16px (mới), không shadow/gradient, image aspect 4:3 object-fit cover. Background trắng.
- Menu desktop CSS Grid `repeat(auto-fit,minmax(240px,1fr))` gap 24px; đây là CSS mới đơn giản, không kỹ thuật đã có trong mẫu. Ở ≤640px: 1 cột, padding 16px; menu card không ít hơn viewport. Form desktop có thể 2 cột bằng flex-wrap, mobile 1 cột. Auth max 420px.
- Tables giữ semantic, mobile scroll **bên trong wrapper**, body không horizontal scroll; long ID/email wrap bằng overflow-wrap:anywhere; action cell wrap buttons; full order ID copy/select được, không chỉ suffix dễ trùng.
- Hover row #f5f5f5 (bổ sung), selected #e2efff ưu tiên hơn hover; không dùng màu hover để giả quyền bấm. Button focus-visible outline 2px#145dab, offset 2px; không bỏ outline. Disabled opacity 0.6/cursor:not-allowed + label loading, không chỉ màu; control readonly không giả disabled nếu cần đọc.
- Error #b00020 trên trắng, text rõ+role alert; success #166534+role status “Đã lưu món.”; warning #854d0e để nhắc reprice/timeout, text không chỉ icon. Form lỗi gần field và thông báo chung; không toast library. Empty có hướng dẫn/link; loading không render empty cùng lúc.
- Confirm message nói rõ thao tác/đơn/món và hậu quả: “Hủy đơn ...? Không thể khôi phục.” Không nút icon-only. Primary/danger đủ contrast; mục tiêu text thường≥4.5:1, focus dễ thấy, kiểm tra bằng browser/contrast tool khi implement; không tuyên bố đã audit WCAG toàn bộ.
- 640px là breakpoint duy nhất ban đầu; desktop test 1366/1440px, mobile 360/390px. Table scroll được bàn phím, mọi action qua button/link, không chỉ clickable row. Không animation cần thiết.

### 11.5. Order labels/màu dùng chung

| Status | Label tiếng Việt | Text / background (bổ sung mới) | Action còn được phép |
|---|---|---|---|
| PENDING | Chờ xác nhận | #854d0e / #fef3c7 | Chủ sửa/hủy; ADMIN xác nhận/từ chối |
| CONFIRMED | Đã xác nhận | #166534 / #dcfce7 | Chỉ xem |
| CANCELLED | Khách đã hủy | #595959 / #eeeeee | Chỉ xem |
| REJECTED | Đã từ chối | #b00020 / #fff1f2 | Chỉ xem |

USER/ADMIN cùng labels, không mỗi màn tự dịch. Không dùng “Hoàn thành” cho CONFIRMED. Badge không phải button để đổi trạng thái.

## 12. Test plan và acceptance criteria — CHƯA chạy nghiệp vụ

### 12.1. Phân tầng kiểm thử

- **Unit:** `node:test` cho hàm tính tiền, validate input, allowed transitions, safe errors. Pure helpers chỉ tách nếu có lợi; không tách service thành nhiều lớp để mock. FE pure format/cart reducer (nếu dùng) có thể test JS độc lập, chưa cài test runner FE.
- **Integration:** Node test/fetch hiện có + HTTP server cổng tạm + MongoDB database **riêng cho testing**; test routes/middleware/services/Models và CAS thật. Không mock DB để kết luận atomic correctness. Guard URI/database suffix `_test`, env riêng, từ chối chạy destructive cleanup nếu không khớp allowlist. Không drop database/collection tùy tiện; cleanup chỉ records test sở hữu sau xác nhận.
- **End-to-end:** Chrome bằng checklist thủ công và evidence FE→BE→Mongo test; tooling Playwright chỉ đề xuất optional nếu team duyệt. Không coi route.fulfill/mock API là E2E persistence. Desktop/mobile screenshots trước merge UI.
- Giữ 9 test skeleton, `npm test` BE; FE `npm run build` với env. Chưa có lint/format/test scripts mới. Dữ liệu fixture test dùng tài khoản tạm trong DB test, không mật khẩu demo public trong source.

### 12.2. Test matrix / điều kiện đạt

| ID / chức năng | Level | Acceptance / kết quả mong đợi |
|---|---|---|
| T01 Register | Integration + E2E | valid 201 USER; role ADMIN injection 400; email normalized duplicate 409 kể cả 2 request cùng lúc; DB không plaintext |
| T02 Login/logout | Integration + E2E | đúng 200 token/me; sai email/password 401 cùng message; exp 401; logout xóa auth/header/cart, không tuyên bố token server revoked |
| T03 Role | Integration + E2E | USER gọi product write/admin orders 403; guest protected 401; UI không flash admin khi bootstrap |
| T04 Product | Integration + E2E | ADMIN create/edit/toggle unavailable/delete soft; unauthorized fail; inactive ẩn public nhưng ADMIN xem; invalid price 400;204 body trống |
| T05 Cart | Unit (logic) + E2E | thêm/tăng/sửa/xóa qty, 1 dòng/product; qty 0/lẻ/âm/string sai không submit; empty tổng 0 không gửi; reload mất cart có nhắc; logout clear |
| T06 Create valid | Integration + E2E DB | USER valid 201 PENDING/v0, items snapshots/tổng DB đúng; FE clear cart + detail sau success |
| T07 Invalid order | Unit + Integration | empty/duplicate IDs/>20/qty sai/unknown fields 400; Product nonexistent/inactive/unavailable 409; không tạo Order |
| T08 Price tamper | Integration | unitPrice/totalAmount/userId/status injection 400; expectedTotal giả khác giá DB 409; không lưu giá FE |
| T09 Ownership | Integration + E2E | USER A GET/PATCH/cancel đơn B 404; không leak customer/order existence; ADMIN endpoint chỉ ADMIN |
| T10 Edit pending | Integration + E2E | owner PENDING version đúng 200/version+1; full replacement/reprice cả đơn/note; status CONFIRMED edit 409; draft giữ khi fail |
| T11 Cancel | Integration + E2E | owner pending đúng 200 CANCELLED/v+1; repeat/stale 409; sau confirm 409; không Order DELETE |
| T12 ADMIN decision | Integration + E2E | PENDING→CONFIRMED hoặc REJECTED 200; version tăng; target CANCELLED/unknown 400, quyết định lại terminal 409 |
| T13 History | Integration | Product đổi tên/giá/delete không đổi Order đã lưu; chỉ edit PENDING tạo snapshot mới |
| T14 Order race | Integration DB thật | Promise.all edit vs confirm, cancel vs confirm,2 admin/stale: đúng 1 thắng 200 và còn lại 409; DB chỉ 1 transition/version increment hợp lệ |
| T15 Product/price race | Integration có điều phối thời điểm | stop/price trước menu read bị reject/định giá mới; sau read request có thể hoàn tất snapshot cũ theo §6.5. Không viết test đòi guarantee chưa thiết kế |
| T16 UI states | E2E | loading disable đúng nút, error/retry, empty không lẫn error,401 cleanup,409 giữ draft/refetch, network unknown-create hướng người dùng xem đơn |
| T17 UI consistency | Browser/manual | USER/ADMIN chung palette/labels; keyboard/focus, table scroll 360px, form usable, ảnh lỗi fallback, mobile/desktop không body overflow |
| T18 Full path | E2E Mongo test | register/login → tạo đơn→sửa→ADMIN xác nhận→USER không sửa được; DB snapshot/owner/status/version đúng; một đơn khác cancel/reject |
| T19 Regression | Existing tests/build | 9 test nền không bị bỏ qua; FE build/BE syntax pass, không import lỗi; env thiếu hiển thị/dừng rõ |
| T20 Contract boundaries | Integration | Public Product không token thành công; có token sai/hết hạn 401. DELETE Product lặp 204, PATCH inactive 409. version thiếu/string/âm/lẻ 400; unknown fields/nested fields/query keys 400 |
| T21 Error precedence | Integration | PATCH đơn khác chủ với shape hợp lệ nhưng giá lệch/món unavailable vẫn 404; đúng chủ terminal 409 trước định giá. Shape sai 400 có thể xảy ra trước ownership lookup, không leak nội dung đơn |
| T22 Auth races/bootstrap | E2E | 401 của request phiên cũ không xóa phiên/giỏ mới; bootstrap network 503 có Retry, không công nhận identity và không logout token chỉ vì network |

Definition of Done cho mỗi module: đúng API/role/rules/UI, tests phù hợp có evidence, không TODO bảo mật ảnh hưởng chức năng, không phá regression, cập nhật tài liệu **chỉ khi thay đổi đã duyệt**, PR report file/check/limits. T01–T22 là kế hoạch; tests nền tảng không được coi đã chạy lại trong phase tài liệu.

## 13. Dependency và tooling

- Vũ đã duyệt sử dụng bcryptjs và jsonwebtoken. Các versions từng đề xuất **3.0.3** / **9.0.2** không thay thế kiểm tra hiện tại: Dũng kiểm tra phiên bản, compatibility/engines và security advisories trong INT-01 trước khi pin/cài trên Node 22.11.0. Hiện chưa có trong package.json; không thêm dependency khác.
- Ưu tiên node:test/fetch của BE, FE build và browser checklist; chưa thêm test framework FE.
- Chưa bổ sung ESLint, Prettier hoặc framework testing mới theo quyết định Vũ; EditorConfig cũng chưa được giao. Không tạo config/scripts hoặc format toàn project.
- Không thay versions stack hiện tại hoặc cài dependency qua task tài liệu. Một người điều phối manifests/lockfiles theo [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md).

## 14. Ownership và triển khai nhóm

Nguồn phân công duy nhất: [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md), gồm module, branch, file owners, interfaces, tests và thứ tự merge. Tiến độ thực tế, Task IDs, readiness và bàn giao chỉ theo dõi tại [PROGRESS.md](PROGRESS.md); không suy ra implementation đã tồn tại chỉ từ interface hoặc tài liệu. Không suy ra quyền sửa file chỉ vì có quyền truy cập workspace. Quy tắc làm việc/Git/Definition of Done xem [AGENTS.md](AGENTS.md).

## 15. Phê duyệt cuối cùng và giới hạn

Stack, kiến trúc và scope được giữ nguyên; không cần quyết định lại. Vũ đã phê duyệt **gói mặc định** sau cùng phân công/interfaces trong TASK_ASSIGNMENT ngày 10/12/2026:

| Nhóm quyết định | Mặc định đã phê duyệt | Giới hạn cần chấp nhận |
|---|---|---|
| Authentication | JWT Bearer 2 giờ, sessionStorage, bcryptjs/jsonwebtoken; CLI tạo ADMIN, không default password | XSS có thể lấy token; logout chỉ local, không revoke token đã cấp; không refresh token/session collection |
| Nhận món | Tại quầy, full ID đơn + tên khách | Không số bàn hoặc hệ thống mã đơn khác |
| Sửa/giá | PENDING full replacement, reprice mọi dòng từ DB; expectedTotalAmount chỉ kiểm tra tổng | Kể cả chỉ đổi note cũng định giá lại; tổng không đổi có thể che thay đổi từng dòng; đơn không sửa giữ snapshot |
| Product race | Snapshot-at-read như §6.5 | Request giao nhau với đổi giá/ngừng bán có thể hoàn tất với dữ liệu đã đọc; không có guarantee commit-time xuyên collection |
| Ảnh/Cart | HTTPS URL tùy chọn; CartContext memory-only | Ảnh external có thể lỗi/tracking; reload mất giỏ, logout/đổi tài khoản clear giỏ |
| Môi trường | UI tiếng Việt, code/API tiếng Anh; MongoDB local riêng, test DB riêng | Kết nối DB hợp lệ bắt buộc khi triển khai nghiệp vụ; skeleton hiện tại vẫn cho phép thiếu URI |
| Test và giới hạn demo | BE node:test, FE build, browser; dataset nhỏ; không tự retry POST | Timeout create chưa xác định kết quả, cần kiểm tra MyOrders trước retry; Product admin edits last-write-wins; không pagination |

Vũ đã chấp nhận các trade-offs trên. Thay đổi thiết kế tiếp theo cần Vũ phê duyệt trước; không tự đổi implementation rồi sửa tài liệu cho khớp.

**Quyền triển khai:** phân công/interfaces và hai auth libraries đã duyệt; cài do Dũng thực hiện trong INT-01 sau kiểm tra. Chờ prompt triển khai chung trước khi bắt đầu task READY thuộc module; commit/push feature branch và chuẩn bị PR được phép, Vũ phê duyệt merge main.

**Trạng thái source:** chỉ skeleton/health, chưa auth, Product, Cart hoặc Order. Test matrix §12 là kế hoạch, không phải kết quả pass. Chỉ bắt đầu task READY sau prompt triển khai chung; readiness và blockers implementation xem PROGRESS.


## DEMO media/password maintenance ? 16/12/2026

User-approved narrow maintenance after PR30:30real licensed Internet photographs stored as local JPEGs, existing imageUrl field retained. Local safe image paths now allow svg/jpg/jpeg/png/webp consistently in schema/validator/form/renderer; HTTPS restrictions and fallback unchanged. No business/API/schema-field changes. Exact legacy seed SVG paths migrate only for verified seed Product identity; ADMIN-custom paths preserved. Verified local seed accounts update bcrypt12hash only. Production seed refused. User selected8-character Abc@1234 instead of7-character Abc@123; Auth8?72policy/JWT/roles unchanged. Per-photo author/source/license and resized-JPEG changes documented in repository README.
