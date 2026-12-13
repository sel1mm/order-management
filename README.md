# Hệ thống đặt đồ ăn, đồ uống tại một cửa hàng

Website đặt món tại quầy: Public xem menu; USER quản lý giỏ và đơn của mình; ADMIN quản lý món và xác nhận/từ chối đơn. Bài tập nhóm, không phải hệ thống payment/delivery hoặc sản phẩm production.

**Hiện trạng 13/12/2026:** 32/32 tasks MERGED, giữ owner gốc; chi tiết tại [PROGRESS.md](PROGRESS.md). Source demo có 16 APIs nghiệp vụ + health, 9 page components, 3 collections `users/products/orders` và 4 trạng thái `PENDING/CONFIRMED/CANCELLED/REJECTED`.

## 1. Môi trường và dependencies

- Node **22.11.0**, npm **10.9.0**; MongoDB local chạy tại port **27017**.
- FE: React/ReactDOM 18.3.1, Axios 1.22.0, React Router DOM 7.18.7, Vite 6.4.6, plugin-react 4.7.0.
- BE: Express 5.3.0, Mongoose 9.13.4, cors 2.8.6, dotenv 18.0.10, bcryptjs 3.0.3, jsonwebtoken 9.0.3; nodemon 3.1.11.
- Hai package ESM/JavaScript độc lập; dùng `npm ci`, giữ lockfiles/engine-strict, không root package, không tự upgrade hoặc thêm dependency.

Từ project root (PowerShell):

```powershell
node --version
npm --version
npm ci --prefix BE
npm ci --prefix FE
if (-not (Test-Path BE/.env)) { Copy-Item BE/.env.example BE/.env }
if (-not (Test-Path FE/.env)) { Copy-Item FE/.env.example FE/.env }
```

Không ghi đè `.env` đang có. `.env`, `node_modules`, `dist`, secrets và logs không commit.

## 2. Cấu hình local

BE `.env`:

```dotenv
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/order_management
JWT_SECRET=
JWT_ISSUER=order-management
JWT_AUDIENCE=order-management-web
DEMO_PASSWORD=
```

Điền `JWT_SECRET` bằng secret ngẫu nhiên riêng ít nhất 32 bytes; `DEMO_PASSWORD` bằng mật khẩu demo ngẫu nhiên hợp lệ (8–72 ký tự, tối đa 72 UTF-8 bytes). Không dùng mật khẩu mặc định, không đặt password trong command arguments/history hoặc Git. Business startup yêu cầu DB/JWT hợp lệ, kết nối Mongo thành công trước listen. Cấu hình lỗi được báo an toàn, không log URI/secret.

`MONGODB_TEST_URI=mongodb://localhost:27017/order_management_test` có thể giữ trong `.env` local để dùng với suites lịch sử; không dùng DB demo cho test ghi. Cleanup source không xóa hai DB.

FE `.env`:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

`VITE_*` là public trong browser bundle, tuyệt đối không đặt secrets. Thay `.env` cần restart server hoặc build lại. CORS chỉ cho exact `CLIENT_ORIGIN`, không thay thế authentication.

## 3. Chạy website

Terminal 1, từ project root:

```powershell
npm start --prefix BE
```

Terminal 2:

```powershell
npm run dev --prefix FE
```

- Website: **http://localhost:5173** (BrowserRouter, Vite strictPort).
- API base: **http://localhost:5000/api**.
- Health: **http://localhost:5000/api/health**; kỳ vọng `data.database: "connected"`. Health là liveness, không thay thế kiểm tra nghiệp vụ.
- BE watch mode: `npm run dev --prefix BE`; sửa `.env` cần restart hoặc `rs`.
- Nếu port bận, kiểm tra tiến trình đang chạy; không kill ứng dụng của người khác.

Build và preview:

```powershell
npm run build --prefix FE
npm run preview --prefix FE
```

Preview dùng http://localhost:4173; cần đổi `CLIENT_ORIGIN` BE tương ứng rồi restart, đổi lại 5173 khi dùng dev. Static deployment phải có SPA fallback về `index.html` để direct URL/F5 hoạt động.

## 4. Dữ liệu và tài khoản demo

Sau khi cấu hình `DEMO_PASSWORD` trong `BE/.env`:

```powershell
npm run seed:demo --prefix BE
```

Seed chỉ cho Mongo local27017/database `order_management`, insert missing-only **11 users / 30 products / 60 orders**, không overwrite/delete. ID/email collision dừng để người quản lý kiểm tra; không tự sửa records khác. Chạy lại không nhân bản hoặc đổi password accounts đã có.

| Role | Email |
|---|---|
| ADMIN | `demo.0@order-management.example.test` |
| USER | `demo.1@order-management.example.test` đến `demo.10@order-management.example.test` |

Mật khẩu nằm tại **`DEMO_PASSWORD` trong `BE/.env` local**, không nằm trong repository. CLI tạo ADMIN riêng vẫn giữ tại `BE/scripts/createAdmin.js`; chạy bằng env riêng `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` và config DB/JWT, không password arguments. CLI từ chối email tồn tại, không nâng USER thành ADMIN.

## 5. Pages, workflow và giới hạn demo

- Public: `/`, `/login`, `/register`; URL không tồn tại hiện NotFound.
- USER: `/cart`, `/orders`, `/orders/:id`; tạo/sửa/hủy đơn PENDING của mình.
- ADMIN: `/admin/products`, `/admin/orders`, `/admin/orders/:id`; CRUD/soft-delete Product, lọc đơn, confirm/reject PENDING.
- OrderDetail dùng chung USER/ADMIN, Backend kiểm tra role/ownership và CAS status/version.
- Backend tính giá/snapshot; Product soft delete không xóa lịch sử. Sửa đơn định giá lại toàn bộ; 409 giữ draft để đối chiếu, không tự gửi lại.
- Giỏ memory-only: reload/tab mới/logout mất giỏ. Chỉ clear sau create thành công. Timeout POST chưa chắc thất bại; xem Đơn của tôi trước khi gửi lại.
- CONFIRMED là kết thúc quy trình demo, không nghĩa thanh toán/giao món.
- JWT hết hạn 2 giờ; logout client không revoke token đã sao chép. Product last-write-wins; snapshot dùng dữ liệu lần đọc server, không cross-document locking.
- Không có payment, kho, delivery, dashboard, STAFF hoặc Category collection/API.

## 6. Kiểm tra và lịch sử tests

Theo yêu cầu bàn giao source demo, test suites/fixtures/CDP harness/test-only server/helper đã được gỡ **sau** nghiệm thu. `npm test` BE và `FE/test/*` không còn trong checkout hiện tại; không coi chúng vẫn runnable.

**Full-suite recovery ref:** `c81a490c8508e1908561188e1a93c772327464ca`. Không rewrite lịch sử. Để xem/chạy tests cũ mà không ảnh hưởng source hiện tại, tạo worktree riêng:

```powershell
git worktree add --detach ../order-management-test-history c81a490c8508e1908561188e1a93c772327464ca
```

Trong worktree đó, cài bằng `npm ci --prefix BE` và `npm ci --prefix FE`; cấu hình local riêng, Chrome đã cài và **chỉ** DB `order_management_test` cho writes. PowerShell:

```powershell
$env:MONGODB_URI='mongodb://localhost:27017/order_management'
$env:MONGODB_TEST_URI='mongodb://localhost:27017/order_management_test'
$env:CART_TEST_CHROME='C:\Program Files\Google\Chrome\Application\chrome.exe'
$env:VITE_API_BASE_URL='http://localhost:5000/api'
npm test --prefix BE
node --test --test-concurrency=1 FE/test/*.test.js
npm run build --prefix FE
```

Trước cleanup: BE50/50, FE18/18, zero skips, build PASS; HTTP/Mongo ownership/CAS và full-App E2E PASS. Kiểm tra bổ sung trên Chrome/dev server **BrowserRouter thật** bao gồm 9 pages, direct URLs/reload, guards, USER/ADMIN và viewport360/390/1440; workflow ghi dùng production API/test DB, xác minh persisted cancel/confirm/reject. MemoryRouter fixtures lịch sử không thay thế kiểm tra BrowserRouter này. Bằng chứng hiện tại/ref cleanup tại PROGRESS và báo cáo bàn giao ngoài repository.

Kiểm tra source demo hiện tại:

```powershell
npm ls --prefix BE --depth=0
npm ls --prefix FE --depth=0
npm run build --prefix FE
Invoke-RestMethod http://localhost:5000/api/health
```

Sau đó kiểm tra browser login USER/ADMIN, navigation, direct URL/reload và Console/Network. Không thao tác ghi demo để chạy test; dùng DB test riêng có guard/explicit-ID cleanup.

## 7. Source và tài liệu

```text
project/
  AGENTS.md / DESIGN.md / TASK_ASSIGNMENT.md / PROGRESS.md / README.md
  BE/
    src/          # routes → middleware → controller → service → model
    scripts/      # seedDemo.js, createAdmin.js
    AUTH_DEPENDENCY_DECISION.md
    package.json / package-lock.json / .env.example / runtime configs
  FE/
    src/          # api, contexts, routes, layouts, components, 9 pages, styles
    index.html / vite.config.js
    package.json / package-lock.json / .env.example / runtime configs
```

- [AGENTS.md](AGENTS.md): quy định và các ngoại lệ đã duyệt.
- [DESIGN.md](DESIGN.md): thiết kế/API/schema/UI/rules; phần mô tả skeleton là lịch sử phase thiết kế.
- [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md): owners/interfaces/acceptance.
- [PROGRESS.md](PROGRESS.md): nguồn trạng thái duy nhất; 32/32 MERGED, evidence và handover.

## 8. Nhóm và Git workflow

Repository: https://github.com/sel1mm/order-management.git; `main` là branch tích hợp.

| Thành viên | Module | Branch |
|---|---|---|
| Vũ | Customer Orders | feature/user-orders |
| Thắng | Product/Menu | feature/products |
| Thiết | Auth/Foundation | feature/auth |
| Dũng | ADMIN Orders/Integration | feature/admin-orders |

Trước task: đọc AGENTS → DESIGN → TASK_ASSIGNMENT → PROGRESS mới nhất trên origin/main → source liên quan; fetch/đối chiếu handover, không ghi đè công việc khác. Code trên feature/fix branch; tests/review/diff/secrets trước commit/push/PR vào main. Không reset hard/force push/bypass rules. Quyền merge/ngoại lệ theo AGENTS; trạng thái MERGED cần ref merge thật. Không tự mở rộng scope/dependencies hoặc đổi thiết kế.
