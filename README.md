# Hệ thống đặt món tại cửa hàng

Ứng dụng quản lý đặt đồ ăn, đồ uống tại quầy, gồm giao diện khách hàng và quản trị viên.

## Chức năng chính

- Xem thực đơn có ảnh, tìm kiếm, lọc và xem chi tiết sản phẩm.
- Đăng ký, đăng nhập, quản lý hồ sơ và đổi mật khẩu.
- Giỏ hàng lưu theo tài khoản, đặt món, mua lại, sửa hoặc hủy đơn đang chờ.
- Theo dõi trạng thái, timeline và thống kê đơn hàng cá nhân; hỗ trợ khôi phục yêu cầu đặt hàng để tránh gửi trùng.
- Quản trị sản phẩm, tình trạng bán và xác nhận hoặc từ chối đơn hàng.

Dự án không bao gồm thanh toán trực tuyến, giao hàng hoặc quản lý tồn kho.

## Công nghệ

- **Frontend:** React, React Router, Axios, Vite.
- **Backend:** Node.js, Express, Mongoose, JWT, bcryptjs.
- **Database:** MongoDB.

Yêu cầu: Node.js **22.11.0**, npm **10.9.0** và MongoDB local tại port **27017**.

## Cài đặt

Cài dependencies trong từng thư mục `BE` và `FE`:

```bash
npm ci
```

Sao chép `BE/.env.example` thành `BE/.env` và `FE/.env.example` thành `FE/.env` nếu chưa có. Không ghi đè cấu hình local đang sử dụng.

**Backend — `BE/.env`:**

```dotenv
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://localhost:27017/order_management
JWT_SECRET=<chuỗi ngẫu nhiên riêng ít nhất 32 bytes>
JWT_ISSUER=order-management
JWT_AUDIENCE=order-management-web
DEMO_PASSWORD=Abc@1234
```

**Frontend — `FE/.env`:**

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Không commit `.env` hoặc đưa secret vào biến `VITE_*`.

## Chạy ứng dụng

Bật MongoDB, sau đó mở hai terminal.

**Backend:** mở terminal tại thư mục `BE` và chạy:

```bash
npm start
```

**Frontend:** mở terminal tại thư mục `FE` và chạy:

```bash
npm run dev
```

- Website: **http://localhost:5173**
- API: **http://localhost:5000/api**

## Dữ liệu DEMO

Nếu chưa có dữ liệu DEMO, chạy trong thư mục `BE`:

```bash
npm run seed:demo
```

Seed chỉ dành cho database local `order_management`, bổ sung dữ liệu còn thiếu và không xóa dữ liệu hiện có. Chạy lại sẽ cập nhật mật khẩu tài khoản DEMO theo `DEMO_PASSWORD`; ảnh ADMIN đã tùy chỉnh được giữ nguyên.

- **ADMIN:** `demo.0@order-management.example.test`
- **USER:** `demo.1@order-management.example.test` đến `demo.10@order-management.example.test`
- **Mật khẩu DEMO:** `Abc@1234`

Không dùng tài khoản và mật khẩu DEMO cho production.

Nguồn ảnh và giấy phép sử dụng: [ATTRIBUTION.txt](FE/public/images/products/ATTRIBUTION.txt).
