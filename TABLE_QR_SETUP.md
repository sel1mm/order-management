# Table & QR Ordering — local / Wi-Fi

## Máy tính

MongoDB giữ nguyên `mongodb://localhost:27017/order_management`. Không seed/reset để thử tính năng. BE: `npm start` trong BE; FE: `npm run dev` trong FE. Đăng nhập ADMIN → **Bàn & QR**, tạo bàn thực tế, chọn bàn → tạo QR. URL QR được lấy từ `PUBLIC_APP_URL`, hoặc `CLIENT_ORIGIN` nếu biến mới chưa cấu hình; không lấy Host header. `.env` không commit.

## Điện thoại cùng Wi-Fi

1. Máy tính/điện thoại cùng Wi-Fi; chạy `ipconfig`, chọn IPv4 của Wi-Fi đang dùng.
2. Trong **BE/.env**, giữ nguyên MONGODB_URI, đặt `HOST=0.0.0.0`, `PUBLIC_APP_URL=http://<LAN_IP>:5173`. Giữ `CLIENT_ORIGIN=http://localhost:5173`, thêm `ADDITIONAL_CLIENT_ORIGINS=http://<LAN_IP>:5173`.
3. Trong **FE/.env**, đặt `VITE_API_BASE_URL=http://<LAN_IP>:5000/api`.
4. Khởi động lại BE. Chạy FE bằng `npm run dev -- --host 0.0.0.0` trong FE.
5. Windows Firewall: cho phép Node.js trên **Private Network** hoặc rule giới hạn TCP5173/5000 trong mạng riêng. Không tắt Firewall, không mở port27017, không port forwarding.
6. ADMIN tạo/tạo lại QR theo địa chỉ mới, tải SVG hoặc In QR. Camera điện thoại quét URL → xác nhận bàn → thực đơn → giỏ → gửi đơn. ADMIN xem cùng phiên và mở từng đơn để xử lý.
7. Khi IP đổi, sửa hai cấu hình, restart và regenerate/reprint QR. Không dùng localhost cho QR trên điện thoại.

Nếu không truy cập được: mở `http://<LAN_IP>:5173` trực tiếp trên điện thoại, kiểm tra cùng Wi-Fi (không guest/AP isolation), IPv4, host, Firewall Private Network, API URL và origin CORS. Không cần deploy, tunnel, ngrok hoặc cloud. MongoDB chỉ kết nối từ BE trên máy tính.

## Quy tắc sử dụng

- ADMIN là role quản lý bàn, không thêm STAFF.
- Quét QR không tạo phiên. Checkout đầu mở phiên; các lần sau tạo đơn riêng trong cùng phiên.
- Guest chỉ giữ capability của từng đơn; không được xem các đơn khác cùng bàn.
- QR lưu SHA256; raw URL chỉ trả lúc regenerate và giữ trong bộ nhớ trang ADMIN. Reload mất QR, cần regenerate có xác nhận. QR cũ mất hiệu lực. Không có QR service bên ngoài.
- Mỗi cart/recovery được tách theo account/Guest + QR + lượt sử dụng. Đổi bàn yêu cầu xác nhận, giữ cart cũ riêng; chưa rõ kết quả đặt đơn thì phải xử lý recovery trước.
- Đóng phiên bị chặn khi còn PENDING. Sau đóng chuyển Cần vệ sinh; ADMIN xác nhận sẵn sàng để nhận lượt mới. Cart cũ không tự chuyển vào phiên mới; cần quét/xác nhận lại QR.
- CONFIRMED không có nghĩa đã thanh toán/phục vụ. Tổng giá trị dashboard không phải báo cáo thanh toán.
- QR công khai có thể bị chụp/chia sẻ; không chứng minh sự có mặt của khách.

## Standalone MongoDB và lỗi tiến trình

Checkout/close/regenerate/status được tuần tự hóa bằng atomic persistent writer lock ở document Table. Unique partial index bảo đảm một ACTIVE session/table. Request đồng thời có thể nhận thông báo bàn đang được xử lý và cần retry; không tự retry mutation.

Khóa không có TTL: lỗi DB chưa rõ kết quả hoặc crash có thể để bàn bị khóa. Đây là **fail closed**, không exactly-once đa-document. Không tự gỡ khóa hoặc reopen phiên. Khi gặp bàn kẹt, quản trị viên kỹ thuật phải dừng writes, đối chiếu Table/Session/Order và idempotency trước khi sửa từng record có kiểm soát; chưa có UI tự phục hồi crash. Không dùng script cleanup đại trà. Session rỗng có thể tồn tại sau crash giữa các writes; không gọi đây là transaction.

## Giới hạn nghiệm thu

Test automation chỉ dùng guarded `order_management_test`; không ghi demo để giả PASS. Camera điện thoại/LAN và máy in vật lý chưa kiểm thử thực tế. Các kiểm tra chưa chạy không được coi PASS; xem PROGRESS và báo cáo ngoài repository.
