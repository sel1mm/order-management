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
DEMO_PASSWORD=Abc@1234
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

`FE/public/images/products/` chứa 30 ảnh JPEG thật cho sản phẩm DEMO; tác giả, nguồn và giấy phép ghi ở bảng cuối README. SVG cũ và `fallback.svg` (vector gốc CC0 1.0) chỉ giữ để tương thích đường dẫn cũ và dự phòng khi ảnh lỗi, không thay cho ảnh chụp DEMO.

## Dữ liệu demo

Đặt `DEMO_PASSWORD` trong `BE/.env` (8–72 ký tự, tối đa 72 UTF-8 bytes), rồi chạy:

```powershell
npm run seed:demo --prefix BE
```

Seed chỉ chạy với database local `order_management`, bổ sung dữ liệu còn thiếu gồm **11 tài khoản, 30 món, 60 đơn**. Với món demo đã xác minh đúng ID, tên, mô tả và loại, seed chỉ chuyển ảnh SVG seed gốc sang JPEG local; giữ nguyên các trường khác, timestamps và lịch sử đơn. Với tài khoản DEMO đã xác minh ID/email/role, seed cập nhật password hash theo DEMO_PASSWORD; không sửa trường khác. Không xóa dữ liệu.

- **ADMIN:** `demo.0@order-management.example.test`
- **USER:** `demo.1@order-management.example.test` đến `demo.10@order-management.example.test`
- Mật khẩu DEMO local: `Abc@1234`. Truyền đúng `DEMO_PASSWORD` khi chạy seed; chạy lại sẽ cập nhật hash cả tài khoản DEMO đã tồn tại. Không commit `.env` hoặc dùng mật khẩu DEMO cho tài khoản thật.

Có thể tạo ADMIN riêng bằng `node scripts/createAdmin.js` trong thư mục `BE`, truyền `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` qua biến môi trường; script từ chối email đã tồn tại.

## Tài khoản và cập nhật DEMO local

Chỉ local `localhost:27017/order_management`, không production. Chạy `npm run seed:demo --prefix BE` với `DEMO_PASSWORD=Abc@1234` trong môi trường shell local (hoặc cấu hình local, không commit `.env`). Mật khẩu DEMO đã được chốt là **Abc@1234** (8 ký tự), thay cho đề xuất 7 ký tự để giữ nguyên validation Auth.

- ADMIN: `demo.0@order-management.example.test`.
- USER: `demo.1@order-management.example.test` đến `demo.10@order-management.example.test`.
- Seed xác minh ID cố định + email + role trước ghi; cập nhật bcrypt hash của đúng 11 tài khoản DEMO kể cả đã tồn tại. Giữ nguyên ID/name/role/email và mọi trường khác. Không dùng các tài khoản/mật khẩu công khai này cho production.
- Product tồn tại chỉ đổi `imageUrl` khi vẫn là đường dẫn SVG seed gốc và ID/name/description/category khớp; ảnh ADMIN sửa khác được giữ nguyên. Không reset giá/trạng thái/timestamps/đơn hàng. Chạy lặp với cùng mật khẩu không rehash hoặc tạo bản ghi trùng. Không xóa collection.

## Nguồn ảnh sản phẩm DEMO

30 ảnh chụp thật được tải từ Wikimedia Commons ngày 16/12/2026, lưu local tại `FE/public/images/products/`. Mỗi ảnh được resize tối đa 640px và chuyển JPEG quality82 (không thay nội dung); phiên bản chỉnh sửa tiếp tục theo giấy phép tương ứng bên dưới. Ảnh minh họa món tương ứng hoặc biến thể gần đúng: cơm gà Hải Nam, mì xào Indonesia, cơm cá kiểu cơm nị, cháo thịt kiểu Á; không phải ảnh món do cửa hàng chụp. SVG cũ chỉ giữ để tương thích dữ liệu ADMIN/đường dẫn cũ và fallback, không còn là ảnh seed mới.

| File JPEG | Tác giả | Nguồn / tên ảnh | Giấy phép |
|---|---|---|---|
| com-ga.jpg | Misaochan | [Hainanese chicken rice.jpg](https://commons.wikimedia.org/wiki/File:Hainanese_chicken_rice.jpg) | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| com-suon.jpg | Christopher Crouzet | [Cơm Tấm, Da Nang, Vietnam.jpg](https://commons.wikimedia.org/wiki/File:C%C6%A1m_T%E1%BA%A5m%2C_Da_Nang%2C_Vietnam.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| pho-bo.jpg | Kritzolina | [Phở bò in a German restaurant 02.jpg](https://commons.wikimedia.org/wiki/File:Ph%E1%BB%9F_b%C3%B2_in_a_German_restaurant_02.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| bun-cha.jpg | Larry | [Bún chả Hàng Mành.jpg](https://commons.wikimedia.org/wiki/File:B%C3%BAn_ch%E1%BA%A3_H%C3%A0ng_M%C3%A0nh.jpg) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| banh-mi.jpg | Andy Li | [Special Baguette (Bánh mì) - Banh Mi Ancient Saigon 2024-12-20.jpg](https://commons.wikimedia.org/wiki/File:Special_Baguette_(B%C3%A1nh_m%C3%AC)_-_Banh_Mi_Ancient_Saigon_2024-12-20.jpg) | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| mi-xao.jpg | jeff~ | [Mie Goreng in Bali.jpg](https://commons.wikimedia.org/wiki/File:Mie_Goreng_in_Bali.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| bun-bo.jpg | Minh28397 | [Bún bò Huế minh28397.jpg](https://commons.wikimedia.org/wiki/File:B%C3%BAn_b%C3%B2_Hu%E1%BA%BF_minh28397.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| com-ca.jpg | Phương Huy | [Khu ẩm thực Bến Nghé ng12th8n2023 (cơm nị cá da trơn) (1).jpg](https://commons.wikimedia.org/wiki/File:Khu_%E1%BA%A9m_th%E1%BB%B1c_B%E1%BA%BFn_Ngh%C3%A9_ng12th8n2023_(c%C6%A1m_n%E1%BB%8B_c%C3%A1_da_tr%C6%A1n)_(1).jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| goi-cuon.jpg | Phuongnhu | [Goi cuon Phuongnhu.JPG](https://commons.wikimedia.org/wiki/File:Goi_cuon_Phuongnhu.JPG) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| cha-gio.jpg | amrufm | [Cha gio.jpg](https://commons.wikimedia.org/wiki/File:Cha_gio.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| banh-cuon.jpg | Lưu Ly | [Banh cuon.jpg](https://commons.wikimedia.org/wiki/File:Banh_cuon.jpg) | [Public domain](https://commons.wikimedia.org/wiki/File:Banh_cuon.jpg) |
| xoi-ga.jpg | Yuichi Kosio | [Xôi gà.jpg](https://commons.wikimedia.org/wiki/File:X%C3%B4i_g%C3%A0.jpg) | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| chao-thit.jpg | jasonlam | [05 Pork Congee rice porridge - Congee Village House.jpg](https://commons.wikimedia.org/wiki/File:05_Pork_Congee_rice_porridge_-_Congee_Village_House.jpg) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| bun-thit-nuong.jpg | Lưu Ly | [Bun thit nuong.jpg](https://commons.wikimedia.org/wiki/File:Bun_thit_nuong.jpg) | [Public domain](https://commons.wikimedia.org/wiki/File:Bun_thit_nuong.jpg) |
| com-chay.jpg | Takeaway | [Saigon Vegetarian food.jpg](https://commons.wikimedia.org/wiki/File:Saigon_Vegetarian_food.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| tra-dao.jpg | Geoffreyrabbit | [A peach ice tea.jpg](https://commons.wikimedia.org/wiki/File:A_peach_ice_tea.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| tra-chanh.jpg | Peachyeung316 | [A Hong Kong Style Ice Lemon Tea in Cheung Chau.jpg](https://commons.wikimedia.org/wiki/File:A_Hong_Kong_Style_Ice_Lemon_Tea_in_Cheung_Chau.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| ca-phe-den.jpg | Julius Schorzman | [A small cup of coffee.JPG](https://commons.wikimedia.org/wiki/File:A_small_cup_of_coffee.JPG) | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| ca-phe-sua.jpg | Clarin | [Ca Phe Sua Da.jpg](https://commons.wikimedia.org/wiki/File:Ca_Phe_Sua_Da.jpg) | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) |
| nuoc-cam.jpg | No machine-readable author provided. Flunse assumed (based on copyright claims). | [Orange juice without any fruits.jpg](https://commons.wikimedia.org/wiki/File:Orange_juice_without_any_fruits.jpg) | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) |
| sinh-to-xoai.jpg | Vivekpat30 | [Fresh-mango-smoothie 01.jpg](https://commons.wikimedia.org/wiki/File:Fresh-mango-smoothie_01.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| tra-sen.jpg | 활빈당 | [Lotus flower tea.jpg](https://commons.wikimedia.org/wiki/File:Lotus_flower_tea.jpg) | [CC BY 2.0 kr](https://creativecommons.org/licenses/by/2.0/kr/deed.en) |
| sua-dau-nanh.jpg | LinasD | [Soy milk.jpg](https://commons.wikimedia.org/wiki/File:Soy_milk.jpg) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| nuoc-dua.jpg | The original uploader was Benjaminong at English Wikipedia . Later versions were uploaded by Ravedave at en.wikipedia . | [Coconut drink.jpg](https://commons.wikimedia.org/wiki/File:Coconut_drink.jpg) | [CC BY-SA 2.5](https://creativecommons.org/licenses/by-sa/2.5) |
| tra-sua.jpg | Howief | [Bubble Tea.png](https://commons.wikimedia.org/wiki/File:Bubble_Tea.png) | [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0) |
| cacao.jpg | MochaMilk | [Cup of Hot Chocolate.jpg](https://commons.wikimedia.org/wiki/File:Cup_of_Hot_Chocolate.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| sua-tuoi.jpg | Santeri Viinamäki | [Glass of milk.jpg](https://commons.wikimedia.org/wiki/File:Glass_of_milk.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| nuoc-chanh.jpg | User:Polylerus | [LemonadeJuly2006.JPG](https://commons.wikimedia.org/wiki/File:LemonadeJuly2006.JPG) | [CC BY-SA 3.0](http://creativecommons.org/licenses/by-sa/3.0/) |
| tra-gung.jpg | MaxixKatana | [Ginger tea in mug.jpg](https://commons.wikimedia.org/wiki/File:Ginger_tea_in_mug.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| nuoc-suoi.jpg | deavmi | [Glass of water.jpg](https://commons.wikimedia.org/wiki/File:Glass_of_water.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
