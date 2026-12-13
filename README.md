# Hệ thống đặt đồ ăn, đồ uống tại một cửa hàng

Bài tập nhóm xây dựng website để khách xem menu, đặt và theo dõi đơn tại quầy; quản trị viên quản lý món và xác nhận/từ chối đơn. Mục tiêu là đáp ứng đúng đề bài, code dễ đọc, bảo trì và trình bày khi bảo vệ, không xây sản phẩm production.

**Hiện trạng (13/12/2026):** Auth/Product/USER Order Backend đã tích hợp main qua PR23. Branch tổng hợp đang nghiệm thu routes/providers, USER/ADMIN UI, ADMIN API và seed; trạng thái nghiệm thu/merge chính thức của32 tasks xem PROGRESS.md. Không coi build pass là toàn bộ nghiệm thu.

## Chạy nghiệp vụ và demo local

- BE `.env` ngoài Git: MONGODB_URI=mongodb://localhost:27017/order_management, MONGODB_TEST_URI=mongodb://localhost:27017/order_management_test; JWT_SECRET sinh ngẫu nhiên ít nhất32 bytes, JWT_ISSUER/JWT_AUDIENCE theo `.env.example`. Business startup bắt buộc DB/JWT hợp lệ. Không đưa secrets vào VITE_*.
- FE `.env` ngoài Git: VITE_API_BASE_URL=http://localhost:5000/api. Chạy `npm start --prefix BE` và `npm run dev --prefix FE` trong hai terminal.
- Seed: đặt DEMO_PASSWORD ngẫu nhiên hợp lệ trong BE/.env (không dùng password mặc định/command arguments), chạy `npm run seed:demo --prefix BE`. Script chỉ nhận local27017/order_management, insert missing-only11 users/30 products/60 orders; không overwrite/delete. Chạy lại không nhân bản. Collision ID/email dừng, không tự sửa dữ liệu thật.
- Seed accounts: demo.0@order-management.example.test là ADMIN; demo.1..10@order-management.example.test là USER. Password lấy riêng từ DEMO_PASSWORD local, không nằm trong Git hoặc output. Giỏ memory-only, reload/logout mất giỏ; CONFIRMED không nghĩa thanh toán/giao hàng.
- Regression DB thật (PowerShell): đặt MONGODB_URI/MONGODB_TEST_URI như trên và CART_TEST_CHROME trỏ Chrome đã cài; `npm test --prefix BE`; `node --test --test-concurrency=1 FE/test/*.test.js`; `npm run build --prefix FE`. Không skip mandatory DB tests khi nghiệm thu. Browser E2E dùng test DB guard, cleanup explicit IDs, không demo DB.

## 1. Chức năng chính theo thiết kế

- **Public:** xem menu và lọc FOOD/DRINK.
- **USER:** đăng ký/login/logout, giỏ món và số lượng, tạo đơn, xem đơn của mình, sửa/hủy PENDING.
- **ADMIN:** xem/lọc/chi tiết đơn, xác nhận/từ chối; thêm/sửa/tạm ngừng bán/xóa mềm Product.
- Một cửa hàng, USER/ADMIN, 3 collections users/products/orders, 4 statuses PENDING/CONFIRMED/CANCELLED/REJECTED, 16 APIs nghiệp vụ và 9 page components.
- Không payment, kho, delivery, nhiều cửa hàng, dashboard, nhân viên hoặc Category CRUD.

## 2. Technology Stack thực tế

Versions đối chiếu package.json hiện tại, không tự nâng dependency:

| Thành phần | Version |
|---|---|
| Node.js | **22.11.0** |
| npm | **10.9.0** bắt buộc tại BE, khuyến nghị dùng chung tại FE |
| ReactJS / ReactDOM | **18.3.1** |
| Axios | **1.22.0** |
| React Router DOM | **7.18.7** |
| Vite / @vitejs/plugin-react | **6.4.6 / 4.7.0** |
| Express | **5.3.0** |
| Mongoose | **9.13.4** |
| cors / dotenv | **2.8.6 / 18.0.10** |
| Nodemon (BE dev) | **3.1.11** |
| MongoDB | Local; không phải npm dependency, không pin server trong package.json |

MongoDB local từng được probe chỉ đọc ở bản **8.3.2** trong kiểm tra nền tảng, không phải yêu cầu bắt buộc phiên bản server hoặc kết quả kiểm tra lại hiện tại. JavaScript ESM/CSS thuần, hai package độc lập, không root package/workspaces. Auth libraries bcryptjs/jsonwebtoken đã được duyệt sử dụng nhưng chưa có trong manifests; Dũng kiểm tra versions/compatibility/advisories trước khi bổ sung ở INT-01. Không thêm dependency khác, ESLint/Prettier hoặc framework testing mới.

## 3. Thành viên

| Thành viên | Module | Branch |
|---|---|---|
| Vũ | Customer Order Management | `feature/user-orders` |
| Thắng | Product Management & Menu | `feature/products` |
| Thiết | Authentication & Application Foundation | `feature/auth` |
| Dũng | Admin Order Management & Integration | `feature/admin-orders` |

Nguồn phân công/file ownership/interfaces/acceptance: **[TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md)**, đã được Vũ phê duyệt. Thứ tự tích hợp **Thiết + Thắng → Vũ → Dũng → cả nhóm kiểm thử**; được phát triển song song theo contract.

## 4. Cấu trúc project và tài liệu

```text
PROJECT_ROOT/
├── README.md              # giới thiệu và setup hiện tại
├── AGENTS.md              # quy định phát triển/approval gate
├── DESIGN.md              # hệ thống, schema, API, UI, tests
├── TASK_ASSIGNMENT.md     # phân công, interfaces, owners, acceptance
├── PROGRESS.md            # tiến độ thực tế, dependency và bàn giao
├── FE/                    # React/Vite package
│   ├── src/               # hiện Home/404, routes, API health, CSS
│   ├── .env.example
│   ├── package.json
│   └── package-lock.json
└── BE/                    # Express/Mongoose package
    ├── src/               # startup/config/health layers/error handler
    ├── test/              # node:test nền tảng
    ├── .env.example
    ├── package.json
    └── package-lock.json
```

- [AGENTS.md](AGENTS.md): bắt buộc đọc trước task, coding/security/testing/collaboration.
- [DESIGN.md](DESIGN.md): scope, database, business, API Contract, pages, UI và acceptance.
- [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md): phạm vi mỗi người, shared owners, thứ tự merge và phần việc Vũ.
- [PROGRESS.md](PROGRESS.md): nguồn theo dõi tiến độ thực tế duy nhất, Task IDs, dependencies, readiness và trạng thái bàn giao giữa các thành viên. Hiện 0/32 nghiệp vụ; approval gate đã gỡ, 6 READY/26 BLOCKED theo implementation dependencies; không coi interface đã duyệt là implementation đã có.
- Cây file nghiệp vụ trong tài liệu là **dự kiến**, chỉ tạo khi thực hiện task đã giao.

## 5. Prerequisites

- Node.js **22.11.0**, npm **10.9.0**; kiểm tra `node --version`, `npm --version`. FE/BE có .nvmrc, engines và .npmrc engine-strict; giữ exact versions và lockfiles.
- MongoDB local đang chạy nếu cấu hình URI. Skeleton có thể chạy không DB; khi triển khai nghiệp vụ sẽ yêu cầu URI/kết nối hợp lệ theo thiết kế sau approval.
- Mỗi thành viên dùng DB local riêng; test DB riêng với guard. Không dùng test ghi trên DB dev/thật.
- Hai terminal cho FE và BE, thực thi npm bên trong package, không tại root.

## 6. Cài đặt và chạy skeleton (PowerShell)

### 6.1. Backend — terminal 1

Từ project root:

```powershell
cd BE
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

Hoặc `npm start` để chạy Node không watch. `npm run dev` dùng nodemon mặc định, không nodemon.json. Lưu source sẽ restart; sửa .env thì gõ `rs` hoặc restart thủ công. Không ghi đè .env đã có.

**Các biến BE đang thực sự hỗ trợ:**

| Biến | Default | Quy tắc |
|---|---|---|
| PORT | 5000 | Integer 1..65535 |
| CLIENT_ORIGIN | http://localhost:5173 | Origin HTTP(S) chính xác, không path/query/fragment, trailing slash hoặc credential |
| MONGODB_URI | Trống | Khi có phải dùng mongodb:// hoặc mongodb+srv://; driver kiểm tra/kết nối thực |

Ví dụ local không credential, tự chọn database dev của mình trong `.env`:

```dotenv
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/food_order_vu_dev
```

Đổi tên DB cho từng thành viên. Đây là cấu hình ví dụ, không lệnh seed/tạo account hoặc thao tác DB.

- Không URI/trống: skeleton cảnh báo, bỏ kết nối DB và vẫn mở HTTP.
- Có URI: kết nối thành công trước listen. Timeout selection cấu hình 5000ms (tổng startup có thể lâu hơn do DNS/driver); lỗi thì thoát mã1, không listen hoặc log URI/driver error nhạy cảm.
- Business phase dự kiến bắt buộc URI/kết nối; chưa thay behavior skeleton ở task docs.
- SIGINT/SIGTERM: dừng HTTP rồi Mongoose, giới hạn shutdown10 giây. Kill process cưỡng bức trên Windows không tương đương graceful signal.

### 6.2. Frontend — terminal 2

Từ project root:

```powershell
cd FE
npm ci
if (-not (Test-Path .env)) { Copy-Item .env.example .env }
npm run dev
```

**Biến FE hiện hỗ trợ:**

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

FE yêu cầu biến này; thiếu thì Axios client báo lỗi cấu hình. Một Axios instance, timeout10 giây. `VITE_*` là public trong bundle, không chứa secret. Thay .env cần restart dev server hoặc build lại.

Mở **http://localhost:5173**, nhấn **Kiểm tra Backend** trên Home skeleton. Vite strictPort: port5173 bận thì báo lỗi, không tự chuyển port. Đã có Fast Refresh qua plugin React, không thêm nodemon/reload package cho FE. Compatible JSX/CSS changes thường cập nhật giữ state, một số thay đổi vẫn reload toàn trang.

### 6.3. Health và CORS

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

Khi chưa cấu hình DB, ví dụ:

```json
{"success":true,"data":{"status":"ok","database":"not_configured"}}
```

Health là **liveness**, luôn200 khi xử lý được request, không cam kết DB readiness. database có thể not_configured/connected/disconnected/connecting/disconnecting/unknown. Khi DB mất kết nối sau startup, health200 không chứng minh nghiệp vụ hoạt động.

CORS chỉ cho CLIENT_ORIGIN chính xác. Origin khác không có header cấp quyền browser nhưng có thể vẫn nhận HTTP response; CORS không phải auth hoặc ngăn mọi client. JSON body limit100KB; error response được sanitize.

### 6.4. Build/test/preview hiện có

Trong **BE**:

```powershell
npm test
npm start
```

`npm test` dùng node --test; các unit/HTTP tests không cần MongoDB. Integration tests cần đặt `MONGODB_TEST_URI` riêng trong terminal, trỏ tới database có tên kết thúc bằng `_test` hoặc `-test`, khác database của `MONGODB_URI`. Guard từ chối URI thiếu/sai hậu tố hoặc trùng database dev. Cleanup cần xác nhận đúng tên test database và chỉ xóa danh sách ObjectId records do test tạo; không drop database/collection. Ví dụ an toàn không có credential: `mongodb://127.0.0.1:27017/food_order_vu_test`.

Trong **FE**:

```powershell
npm run build
npm run preview
```

Preview ở **http://localhost:4173** (strictPort). Muốn gọi API từ preview: đổi BE CLIENT_ORIGIN sang `http://localhost:4173` và restart BE; đổi lại5173 khi dùng dev. Production static hosting cần SPA fallback về index.html cho client routes. Chưa có FE test runner, lint/format scripts hoặc production deployment procedure.

Không commit node_modules/dist/.env/log/coverage. `npm ci` và build tái tạo artifacts; không xóa lockfiles hoặc dùng audit fix --force.

## 7. Đã có và dự kiến

| Đã có trong skeleton | Chỉ dự kiến sau approval + task |
|---|---|
| React Home/404, BrowserRouter, health API, Axios instance, global CSS | Menu/Cart/Auth/USER và ADMIN Orders, Product Management |
| Express app/server tách biệt, env/DB config, CORS, error handler, health | Models/validators/business services, JWT/hash, role/owner guards |
| BE node:test, FE build/preview scripts, nodemon dev | Script createAdmin, auth env và cài auth libraries |

**Không có tài khoản mặc định, seed hoặc script createAdmin hoạt động hiện tại.** JWT_SECRET/issuer/audience là env dự kiến, không hướng dẫn chạy như tính năng đã hỗ trợ. Không tạo account hoặc cài tooling trước xác nhận của Vũ.

Kiểm tra nền tảng trước đây ghi nhận9 tests BE pass, FE build/browser health và Mongo read-only ping; đây là kết quả lịch sử, không phải business tests hoặc được chạy lại trong lần tinh gọn docs. Phiên bản/advisory có thể thay đổi theo thời gian; không coi audit lịch sử là bảo đảm hiện tại. Phần chưa xác minh gồm CRUD/auth/race/E2E nghiệp vụ và graceful signal end-to-end POSIX.

## 8. Git workflow nhóm

Repository: **https://github.com/sel1mm/order-management.git**. `main` là branch tích hợp chung, không code trực tiếp trên main. Bốn branches theo bảng thành viên §3; không tự sửa module/shared files của owner khác. Thiết kế/interfaces đã duyệt; Sau khi nhận prompt triển khai chung, mỗi thành viên được thực hiện task READY thuộc module của mình, kiểm tra lại dependencies/source rồi cập nhật IN_PROGRESS; được commit/push lên đúng feature branch và chuẩn bị PR. Vũ giữ quyền phê duyệt merge vào main và mọi thay đổi thiết kế. Không tự merge PR hoặc làm module/shared files của người khác.

```powershell
git clone https://github.com/sel1mm/order-management.git
cd order-management
git switch feature/user-orders
```

Thay dòng switch bằng `feature/products` cho Thắng, `feature/auth` cho Thiết hoặc `feature/admin-orders` cho Dũng. Nếu local branch chưa có, dùng `git switch --track origin/<branch>` với tên branch tương ứng.

Trước task, giữ working tree sạch (không bỏ thay đổi chưa lưu), rồi:

```powershell
git fetch origin
git show origin/main:PROGRESS.md
git switch feature/user-orders
git merge origin/main
```

Đọc lại PROGRESS trên branch hiện tại, đối chiếu source và dependencies thật; remote tracker là bản chia sẻ, branch cá nhân chưa mặc nhiên là bàn giao. Khi conflict shared file, phối hợp owner; không reset/clean hoặc force push. Chỉ triển khai Task ID đã được giao sau approval.

Sau task, chạy tests, cập nhật PROGRESS dòng của mình và evidence, kiểm tra diff/secrets, stage đúng file:

```powershell
git status
git diff
git add <files-thuoc-task>
git diff --cached
git commit -m "feat(orders): describe completed task"
git push
```

Các dấu `<...>` là placeholder, thay bằng file/branch thật; không copy nguyên. Tạo Pull Request từ feature branch vào main trên GitHub, ghi Task ID, tests, limitations và shared-owner review. Vũ giữ quyền phê duyệt merge vào main; không tự merge PR. Dũng điều phối integration, không thay quyền duyệt của trưởng nhóm. Sau merge thật mới ghi MERGED có ref và đồng bộ main. Quyền push không có nghĩa quyền tự mở scope hoặc tự giao task.

## 9. Trước khi bắt đầu code

Sau khi nhận prompt triển khai chung, mỗi thành viên được thực hiện task READY thuộc module của mình, kiểm tra lại dependencies/source rồi cập nhật IN_PROGRESS; được commit/push lên đúng feature branch và chuẩn bị PR. Vũ giữ quyền phê duyệt merge vào main và mọi thay đổi thiết kế. Không tự merge PR hoặc làm module/shared files của người khác. Nhiệm vụ approval hiện tại chỉ docs/readiness/Git; dừng chờ prompt triển khai chung.
