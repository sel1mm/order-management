# Hệ thống đặt món tại cửa hàng

Ứng dụng web quản lý đặt đồ ăn, đồ uống tại quầy cho một cửa hàng. Khách xem thực đơn và đặt món; quản trị viên quản lý sản phẩm và xử lý đơn hàng.

## Chức năng

- **Khách truy cập:** xem thực đơn có ảnh và chi tiết món, tìm tên/lọc nhóm, tình trạng, khoảng giá và phân trang; đăng ký và đăng nhập.
- **Người dùng:** thêm món vào giỏ, thay đổi số lượng, gửi đơn, tìm/lọc lịch sử theo mã đơn, tên món và trạng thái; xem chi tiết, sửa hoặc hủy đơn đang chờ xác nhận.
- **Quản trị viên:** thêm/sửa món kèm xem trước ảnh, tạm ngừng bán, xóa mềm; tìm/lọc món và đơn, kể cả tên/email khách hàng và khoảng ngày tạo; xác nhận hoặc từ chối đơn.
- Giá và tổng tiền được tính ở Backend; đơn lưu thông tin món và giá tại thời điểm đặt. Phân quyền, quyền sở hữu và kiểm tra phiên bản bảo vệ thao tác cập nhật đơn.

Đơn có 4 trạng thái: `PENDING`, `CONFIRMED`, `CANCELLED`, `REJECTED`. Giỏ hàng USER lưu riêng trong localStorage, giữ qua reload/đóng trình duyệt; đăng xuất chủ động xóa đúng giỏ của tài khoản. Giá lưu chỉ là preview, phải đối chiếu giá hiện tại trước khi gửi. Ứng dụng không bao gồm thanh toán, giao hàng hoặc quản lý tồn kho.

## Customer Order Management nâng cao

- **Giỏ bền vững:** localStorage `order-management:cart:v1:<userId>`, chỉ hydrate sau khi xác minh USER. Guest/ADMIN và tài khoản khác không được sử dụng giỏ. Storage hỏng/bị chặn không làm crash; khi không lưu được, hiển thị cảnh báo và chỉ bảo đảm trong phiên. Nhiều tab last-write-wins, không đồng bộ đa thiết bị. Product được đối chiếu bằng detail API, giá thay đổi cần bấm **Áp dụng giá hiện tại**.
- **Mua lại:** từ Đơn của tôi hoặc chi tiết USER ở cả bốn trạng thái. Preview giá cũ/hiện tại/chênh lệch, loại món không còn cung cấp; xác nhận gộp atomic vào giỏ (20 món khác nhau, 99 mỗi món), không sửa đơn cũ hoặc tự tạo đơn.
- **Theo dõi gần thời gian thực:** chi tiết USER PENDING poll tuần tự mỗi5s, dừng terminal/ẩn tab/unmount; retry có backoff tối đa30s. Không WebSocket. Polling giữ draft và version sửa độc lập; Backend CAS vẫn trả409 khi stale.
- **Timeline:** chỉ USER; thể hiện lifecycle hiện tại, createdAt và updatedAt với nhãn “Cập nhật lần cuối”, không phải audit log hoặc xác nhận thanh toán.
- **Thống kê mua hàng:** `/orders/statistics`, USER-only `GET /api/orders/my-orders/statistics?period=7d|30d|90d|12m` (mặc định30d), hoặc `period=custom&fromDate=YYYY-MM-DD&toDate=YYYY-MM-DD` tối đa366ngày. Ngày cuối được tính trọn, timezone Asia/Ho_Chi_Minh, start inclusive/end exclusive. Mongo aggregation theo ownership/ngày tạo; chỉ CONFIRMED tính giá trị/average/quantity và top5 snapshot, tên snapshot nhỏ nhất theo thứ tự Mongo khi Product đổi tên; tie quantity theo Product ID. Không dùng giá hiện tại. Average hiển thị làm tròn VND; không gọi là tiền thanh toán.
- **Chống gửi trùng:** POST `/api/orders` nhận UUIDv4 `Idempotency-Key`. Key mới201; cùng key/payload canonical200 cùng Order ID và DTO hiện tại; khác payload409. Partial unique index `user_idempotency_unique` trên `{userId:1,idempotencyKey:1}`; orders cũ không backfill. Fields key/fingerprint nội bộ không xuất DTO. Consumers cũ thiếu key vẫn hoạt động nhưng không được chống trùng.
- **Recovery checkout:** snapshot payload/key lưu riêng `order-management:checkout:v1:<userId>` trước POST, không credentials. Unknown outcome/F5 chỉ cho retry đúng yêu cầu hoặc kiểm tra Đơn của tôi; bỏ recovery cần xác nhận nguy cơ trùng. Recovery giữ qua logout nhưng chỉ đúng USER hydrate. Nếu storage bị chặn, không reload/đóng trang khi chưa xác định kết quả. Không bảo đảm dữ liệu chưa flush khi trình duyệt bị force-kill hoặc hệ điều hành crash. Đây không phải exactly-once toàn hệ thống và localStorage không phải kho bí mật. Thành công trừ số lượng đã mua, không xóa món thêm sau đó ở tab khác.

Baseline thực tế gồm PR29 Hồ sơ: **19 business APIs + health, 12 pages**, 3 collections và 4 trạng thái; không thay nghiệp vụ ADMIN/Product/Auth. Backend đợi tạo index Order trước khi listen; không dùng `syncIndexes`, không backfill đơn cũ. Mọi test ghi dữ liệu phải dùng database riêng `order_management_test`, không dùng database demo.

Source bàn giao không chứa test-only fixtures/evidence. Bộ regression và BrowserRouter harness đầy đủ được giữ trong recovery commit `0174f56`; có thể phục hồi ở worktree riêng bằng `git restore --source=0174f56 -- BE/test BE/test-support BE/src/utils/testDatabase.js FE/test acceptance`. Cấu hình `MONGODB_TEST_URI=mongodb://localhost:27017/order_management_test` và `CART_TEST_CHROME` trỏ Chrome đã cài trước khi chạy suites; không cài thêm dependency. Browser harness có các đường dẫn Windows ở đầu file cần điều chỉnh theo máy.

## Công nghệ

- **Frontend:** React 18, React Router, Axios, Vite, JavaScript/CSS.
- **Backend:** Node.js, Express 5, Mongoose, JWT, bcryptjs.
- **Database:** MongoDB với 3 collections: `users`, `products`, `orders`.
- **Môi trường:** Node.js **22.11.0**, npm **10.9.0**, MongoDB local tại port **27017**.

Source chia thành hai package độc lập: `FE/` và `BE/`.

## Cài đặt và cấu hình

Chạy từ thư mục project:

```powershell
npm ci --prefix BE
npm ci --prefix FE
```

Sao chép `BE/.env.example` thành `BE/.env` và `FE/.env.example` thành `FE/.env` nếu chưa có. Không ghi đè cấu hình local đang dùng.

Cấu hình Backend:

```dotenv
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/order_management
JWT_SECRET=<secret ngẫu nhiên riêng ít nhất 32 bytes>
JWT_ISSUER=order-management
JWT_AUDIENCE=order-management-web
DEMO_PASSWORD=<mật khẩu demo riêng>
```

Cấu hình Frontend:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Không commit `.env` hoặc đặt secrets trong biến `VITE_*`. Thay đổi cấu hình cần khởi động lại server.

## Chạy ứng dụng

Bật MongoDB, sau đó mở hai terminal tại thư mục project:

```powershell
# Backend
npm start --prefix BE
```

```powershell
# Frontend
npm run dev --prefix FE
```

- Website: **http://localhost:5173**
- API: **http://localhost:5000/api**
- Health: **http://localhost:5000/api/health**

Backend có chế độ theo dõi thay đổi bằng `npm run dev --prefix BE`. Build Frontend bằng `npm run build --prefix FE`. Khi triển khai static hosting, cấu hình SPA fallback về `index.html` để truy cập trực tiếp các đường dẫn hoạt động.

## Tài khoản cá nhân

Người dùng USER và ADMIN có thể mở **Hồ sơ** trên thanh điều hướng (`/profile`) để xem email/vai trò, cập nhật họ tên và đổi mật khẩu. Email và vai trò chỉ đọc; Backend lấy tài khoản từ token, không nhận userId từ form.

- `GET /api/auth/me`: xem thông tin tài khoản hiện tại.
- `PATCH /api/auth/me`: body `{ "name": "Họ tên mới" }`.
- `PATCH /api/auth/password`: body `{ "currentPassword": "...", "newPassword": "..." }`.

Hai API PATCH yêu cầu Bearer token, từ chối query và các trường body không được khai báo. Họ tên được trim, dài 2–80 đơn vị UTF-16 và không chứa ký tự điều khiển. Email được trim, chuyển chữ thường, tối đa 254 đơn vị UTF-16 và kiểm tra định dạng cơ bản. Mật khẩu dài 8–72 đơn vị UTF-16, tối đa 72 byte UTF-8, không chứa khoảng trắng (kể cả đầu/cuối, tab, xuống dòng) hoặc ký tự điều khiển. Không bắt buộc hoa/thường/số/ký tự đặc biệt. Mật khẩu không được tự động trim. Form đăng ký/đổi mật khẩu kiểm tra xác nhận trùng khớp, hiển thị lỗi theo trường và hỗ trợ ẩn/hiện mật khẩu.

Đổi mật khẩu yêu cầu mật khẩu hiện tại đúng, mật khẩu mới khác mật khẩu cũ. Mật khẩu được hash bcrypt12; cập nhật có điều kiện để ngăn hai lần đổi đồng thời dùng cùng mật khẩu cũ. User có thêm `authVersion` (mặc định 0); JWT chứa version và mọi request có xác thực kiểm tra version với database. Khi đổi mật khẩu, version tăng để vô hiệu hóa tất cả token cũ, bao gồm token cũ chưa có claim version. Không cần migrate dữ liệu hiện có. Người dùng được chuyển về đăng nhập; mật khẩu hiện tại sai trả 400 và giữ phiên. Không có giới hạn số lần đăng nhập sai.

## Hình minh họa sản phẩm

`FE/public/images/products/` chứa 30 SVG gốc theo tên món seed và `fallback.svg`, được vẽ riêng cho dự án bằng các hình vector đơn giản. Không dùng ảnh, font hoặc tài nguyên bên ngoài. Các hình này được phát hành theo CC0 1.0 (public-domain dedication); không yêu cầu ghi công. Ảnh chỉ mang tính minh họa, không phải ảnh chụp món thực tế.

## Dữ liệu demo

Đặt `DEMO_PASSWORD` trong `BE/.env` (8–72 ký tự, tối đa 72 UTF-8 bytes), rồi chạy:

```powershell
npm run seed:demo --prefix BE
```

Seed chỉ chạy với database local `order_management`, bổ sung dữ liệu còn thiếu gồm **11 tài khoản, 30 món, 60 đơn**. Với món demo đã xác minh đúng ID, tên, mô tả và loại, seed chỉ cập nhật `imageUrl` sang ảnh local; giữ nguyên các trường khác, timestamps, tài khoản và lịch sử đơn. Không xóa dữ liệu.

- **ADMIN:** `demo.0@order-management.example.test`
- **USER:** `demo.1@order-management.example.test` đến `demo.10@order-management.example.test`
- Mật khẩu xem tại `DEMO_PASSWORD` trong `BE/.env` local. Đổi biến này không đổi mật khẩu tài khoản đã seed.

Có thể tạo ADMIN riêng bằng `node scripts/createAdmin.js` trong thư mục `BE`, truyền `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` qua biến môi trường; script từ chối email đã tồn tại.
