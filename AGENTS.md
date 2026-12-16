# AGENTS — Quy định phát triển

## Cập nhật mới nhất — loại hai file khỏi project

Theo yêu cầu tiếp theo của Vũ, IMAGE_CREDITS.md và IMPLEMENTATION_REPORT_VU_LATEST.md được chuyển ra thư mục cha, không còn trong repository. Báo cáo duy nhất được duy trì ngoài project. Thông tin tác giả/nguồn/giấy phép ảnh được giữ trong FE/public/images/products/ATTRIBUTION.txt; README trỏ tới file này. Quy định này ưu tiên hơn ghi chú lịch sử về hai file bên dưới.

## Cập nhật vị trí tài liệu — 16/12/2026

Theo yêu cầu mới nhất của Vũ, các tài liệu AGENTS.md, DESIGN.md, TASK_ASSIGNMENT.md, PROGRESS.md và IMPLEMENTATION_REPORT_VU_LATEST.md được chuyển về project root và được commit/push. Quy định này thay thế các yêu cầu lịch sử bên dưới về giữ tài liệu/báo cáo ngoài repository. README chỉ tập trung mô tả dự án, cấu hình và cách chạy; ghi công ảnh nằm trong IMAGE_CREDITS.md. Giữ main và bốn branch gốc của nhóm; chỉ xóa branch phụ khi toàn bộ commit đã được tích hợp vào main.

## Tính năng demo tùy chọn đang tắt — theo yêu cầu Vũ 16/12/2026

Thống kê mua hàng và Mua lại được comment tại các điểm tích hợp FE và route statistics BE, giữ implementation/tests để dự phòng. Không tự uncomment, nối lại route/nav/action hoặc quảng bá hai tính năng này; chỉ khôi phục khi Vũ yêu cầu rõ ràng. Không ảnh hưởng lịch sử/chi tiết/theo dõi đơn, Cart persistence hoặc checkout recovery. Tìm `PARKED BY VU` để khôi phục, bỏ route FE NotFound dành cho statistics khi bật lại và khôi phục assertions HTTP tương ứng.

## 1. Approval gate và phạm vi

- Bài tập nhóm 4 người, một cửa hàng, USER/ADMIN; ưu tiên KISS, dễ đọc, bảo trì và giải thích. Không tự mở rộng scope.
- Trước mỗi task bắt buộc đọc theo thứ tự: **AGENTS.md → [DESIGN.md](DESIGN.md) → [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md) → [PROGRESS.md](PROGRESS.md) mới nhất trên branch chung (đối chiếu branch hiện tại) → source liên quan**. Setup xem [README.md](README.md).
- Vũ đã phê duyệt thiết kế, scope, schema, API, UI, rules/trade-offs và phân công/interfaces ngày 10/12/2026. Gate approval đã gỡ; implementation chưa tồn tại. Nhiệm vụ cập nhật approval này chỉ tài liệu/Git, **không code nghiệp vụ, cài dependency, seed hoặc tạo tài khoản**.
- Sau khi nhận prompt triển khai chung, mỗi thành viên được thực hiện task READY thuộc module của mình, kiểm tra lại dependencies/source rồi cập nhật IN_PROGRESS; được commit/push lên đúng feature branch và chuẩn bị PR. Vũ giữ quyền phê duyệt merge vào main và mọi thay đổi thiết kế. Không tự merge PR hoặc làm module/shared files của người khác. Không giao agent khác khi chưa được phép.
- Không tự đổi API, schema, auth, giá, lifecycle, UI tokens hoặc refactor toàn project. Khi source khác DESIGN phải báo rõ, không sửa thiết kế để hợp thức hóa code chưa duyệt.

### Ngoại lệ chính thức dành riêng cho Agent của Vũ — 12/12/2026

- Vũ là trưởng nhóm/quản lý repository. Ngoại lệ này ưu tiên hơn các yêu cầu chờ human review/xác nhận merge trong tài liệu hiện tại, chỉ áp dụng cho phần việc Vũ trên `feature/user-orders`; không mở rộng cho Thắng, Thiết hoặc Dũng.
- Agent của Vũ được triển khai liên tục các task READY của Vũ theo PROGRESS và dependencies/source thật; tự sửa lỗi, test, commit/push, tạo PR vào main và merge PR của Vũ nếu repository rules cho phép, không cần human review hoặc xin xác nhận lại từng task. Không merge PR của thành viên khác, đổi protection/permissions hoặc bypass rules.
- Trước merge bắt buộc review source/diff/ownership, đạt acceptance và DoD, chạy tests phù hợp/regression, kiểm tra secrets/generated files/conflicts và bảo toàn công việc người khác. Chưa đủ DoD thì không merge; không force push/reset hard hoặc thao tác mất dữ liệu.
- Sau merge phải xác minh remote, cập nhật và push PROGRESS trên main (status/checkbox, tests, refs/PR, shared handover, tiến độ Vũ/tổng thể, dependencies/blockers), đồng bộ feature branch rồi tiếp tục task READY khác. Không dừng chỉ để hỏi quyền/đổi task/xuất báo cáo; chỉ dừng khi hoàn thành hoặc không còn việc đủ điều kiện, thiếu dependency/quyền, gặp rules/conflict/shared issue không giải quyết an toàn, lỗi kỹ thuật hoặc cần thay đổi thiết kế/dependency chưa duyệt. Không làm thay module khác hoặc giả dependency để đánh hoàn thành; không polling vô thời hạn.
- Bàn giao artifacts đúng mốc INT-03/INT-04 cho Dũng, không tự sửa shared routes/providers của Dũng. Quyền này không thay đổi thiết kế, phân công hoặc business rules.
- Chỉ duy trì một báo cáo `IMPLEMENTATION_REPORT_VU_LATEST.md` bên ngoài project root, không commit/push; cập nhật sau đợt triển khai/khi dừng, giữ lịch sử quan trọng, files/chức năng/tests/refs/interfaces/lỗi/giới hạn/blockers và điều kiện tiếp tục. Sau khi đọc, tổng hợp và xác minh báo cáo mới, được xóa đúng báo cáo tạm riêng của Vũ đã xác định; không quét/xóa Markdown hàng loạt hoặc tài liệu/source/test/báo cáo người khác.

### Ngoại lệ tiếp quản foundation do Vũ cấp — 12/12/2026

- Agent Vũ được hoàn thiện/kiểm thử/nghiệm thu/commit/push/PR/merge riêng UI-01, INT-01, INT-02, ADM-01 khi đủ DoD; không đổi phân công chính thức hoặc mở rộng module khác.
- Fetch kiểm tra handover/commits mới trước sửa, dùng branch foundation riêng, không sửa branch thành viên hoặc ghi đè công việc chưa bàn giao. Giữ tests, thiết kế/dependency policy và protection; sau merge cập nhật progress/readiness32 tasks rồi tiếp tục module Vũ.

### Ngoại lệ tiếp quản toàn dự án do Vũ cấp — 13/12/2026

- Agent Vũ được hoàn thiện toàn bộ 32 tasks/shared files của bốn module trên branch tổng hợp, cập nhật tracker theo owner gốc, test/commit/push/PR/merge theo giai đoạn khi đủ DoD; không cần hỏi lại. Quyền này thay giới hạn ownership trước đây cho phần đã bàn giao/không xung đột, không đổi phân công, thiết kế hoặc quyền thành viên khác. Không giao subagent nếu chưa được phép.
- Fetch/đối chiếu handover trước sửa, bảo toàn authorship và công việc chưa bàn giao; không reset/force push/bypass protection. Tận dụng source đạt acceptance, gom commits/PR chức năng hợp lý, DONE/MERGED theo evidence thật.
- Được cấu hình MongoDB local27017: demo `order_management`, tests `order_management_test`; khởi động service đã cài, provision seed mẫu11 users/30 products/60 orders idempotent trong đúng hai DB này. Không DB khác, drop/cleanup toàn collection hoặc ghi đè records không thuộc seed/test. Test guard `_test`, xác minh identity, cleanup explicit IDs; secrets/password demo local ngoài Git, không log. Không thêm dependency/tooling.
- Tiếp tục tới hoàn thành hoặc hết việc an toàn; mọi mandatory DB/HTTP/browser/E2E T01–T22 phải có evidence, SKIP không tính PASS. Chỉ giữ báo cáo tổng hợp ngoài root theo quy định trên.

### Ngoại lệ advanced USER do Vũ cấp — 16/12/2026

Agent được thực hiện liên tục ADV-01..06 riêng Vũ trên feature/vu-advanced-order-management, minimal shared USER integration/schema/index tương thích, tests/recovery/cleanup/commit/push/PR/merge sau mandatory acceptance; không cần hỏi lại từng bước. Giữ Product/Auth/ADMIN nghiệp vụ và contribution người khác. Approved localStorage persistence/idempotent checkout recovery, polling/timeline và USER aggregation dashboard thay các giới hạn cũ tương ứng. Tài liệu quản lý/báo cáo duy nhất tiếp tục ngoài repository. Không giao subagent nếu chưa được phép. Latest source/remote main là baseline, không dùng counts cũ để ghi đè PR29.

## 2. Stack và môi trường

- Node **22.11.0**, npm **10.9.0** (BE yêu cầu chính xác); hai package FE/BE độc lập, dùng npm, giữ lockfiles và engine-strict.
- FE: React/ReactDOM **18.3.1**, Axios **1.22.0**, React Router DOM **7.18.7**, Vite **6.4.6**, plugin-react **4.7.0**; JavaScript/CSS thuần.
- BE: Express **5.3.0**, Mongoose **9.13.4**, cors **2.8.6**, dotenv **18.0.10**; nodemon **3.1.11** mặc định, không nodemon.json.
- Dùng `npm ci` tại FE/BE; không tự install/upgrade/override hoặc `audit fix --force`. Vũ đã duyệt bcryptjs/jsonwebtoken; chỉ Dũng bổ sung trong INT-01 sau kiểm tra phiên bản, compatibility và security advisories khi nhận prompt triển khai. Không thêm dependency khác; chưa bổ sung ESLint, Prettier hoặc framework testing mới.
- Không TypeScript, Next/Nest, Redux/Zustand, UI framework, Repository, DI container hoặc generic base classes.

## 3. Coding conventions

- ESM, extension nội bộ rõ `.js`/`.jsx`, 2 spaces, single quotes JS, semicolons, UTF-8, final newline.
- Components/pages PascalCase `.jsx`; biến/hàm camelCase; folders lowercase. Feature files: `productApi.js`, `productRoutes.js`, `productController.js`, `productService.js`, `productModel.js`; Model `Product`.
- Components/Axios instance default export; hàm nghiệp vụ named export. Không barrel lồng nhiều cấp.
- Dùng async/await, không nuốt lỗi hoặc giả success. Comment giải thích rule/lý do. Reuse code hiện có trước khi tạo mới; không format toàn repo trong task nhỏ.

## 4. Kiến trúc

- FE pages điều phối state/events/API/loading/error; components nhận props/callbacks phù hợp. Tất cả HTTP trong `api/`, một `axiosClient.js`, không FE services trùng api.
- API functions trả `response.data.data`; DELETE204 trả void. Context chỉ Auth/Cart theo DESIGN; custom hooks chỉ khi có logic tái sử dụng thực. Effect fetch có cleanup/AbortController.
- BE **Route → Middleware → Controller → Service → Mongoose Model → MongoDB**. Route không business/query, Controller không query DB; Service không req/res; Model không HTTP.
- Validator kiểm tra shape/types/allowlist; Service xử lý DB-dependent rules; schema constraints hỗ trợ nhưng không thay validation.
- Express5 async rejection đến một `errorHandler.js`; chỉ allowlist thông báo an toàn, không expose raw errors/stack/URI.

## 5. API và security

- Contract theo DESIGN §4–8: success `{success:true,data:...}`, error `{success:false,message:...}`; list data array,204 không body. Không tự thêm errors/meta/code trên wire.
- Backend kiểm tra auth/role/owner:401 token thiếu/sai,403 role sai,404 đơn không tồn tại/khác chủ,409 business conflict. ProtectedRoute chỉ UX.
- Không tin role/userId/giá từ FE; allowlist input, không mass assignment hoặc NoSQL operators. Tiền VND và quantity dùng safe integers; Backend tính giá/snapshot.
- Order mutations atomic CAS với ID, owner khi USER, status PENDING, version client; tăng version trong cùng update. Edit lookup ownership/state/version trước định giá nhưng vẫn CAS khi ghi.
- Không hard delete lịch sử/cascade Orders; Product soft delete. Không thêm Category collection, STAFF hoặc transition ngoài scope.
- Một cơ chế auth cleanup chung:401 chỉ clear nếu request thuộc phiên hiện tại; không auto retry mutation. Bootstrap network/5xx giữ token, hiện Retry, không render protected content khi identity chưa xác minh.
- Không plaintext password, default ADMIN credentials hoặc register ADMIN. Không log token/password/hash/Authorization; `.env` và secrets không commit, VITE_* là public.
- Không ghi/xóa DB, seed hoặc cấp account ngoài task. Test có ghi chỉ dùng DB test riêng có guard, không dev/thật.

## 6. UI và UX

- Theo DESIGN §10–11, phân biệt thông số kế thừa mẫu và tokens mới. Không tự đổi palette/font/framework.
- Native controls/shared classes trước wrapper components; CSS riêng colocate và prefix feature. Shared tokens/global/common chỉ sửa qua owner trong TASK_ASSIGNMENT.
- USER/ADMIN cùng status labels/palette; semantic form/table, labels, focus-visible, keyboard, table-scroll mobile; destructive actions cần confirm.
- Loading/error/empty tách biệt; giữ draft khi lỗi, disable action đang submit. Chỉ clear cart sau create thành công; timeout POST báo chưa rõ kết quả và hướng xem MyOrders trước retry.

## 7. Collaboration, Git và testing

- Ownership, branches, dependencies và thứ tự merge chỉ nằm trong [TASK_ASSIGNMENT.md](TASK_ASSIGNMENT.md). Chốt interface trước; không đồng thời ghi shared file mà chưa phối hợp, không tạo Service/Model V2 hoặc Axios thứ hai.
- [PROGRESS.md](PROGRESS.md) là nguồn tiến độ thực tế duy nhất. Trước task xác định owner/branch/Task ID, kiểm tra interface và implementation dependencies, shared ownership và source thật; READY không tự cấp quyền code. Chỉ khi được giao và đủ điều kiện mới cập nhật IN_PROGRESS trước thực hiện; thiếu điều kiện thì báo blocker, không làm thay module khác.
- Sau mỗi task ghi tests thật, status/checkbox, shared handover, blockers và counts tại PROGRESS. DONE cần DoD; MERGED cần merge thật có ref; không tự đánh hoàn thành task người khác. Đồng bộ file trước sửa, chỉ chỉnh rows liên quan, giữ cập nhật của mọi người khi conflict; Dũng điều phối tích hợp progress. Không coi branch cá nhân là đã bàn giao chung.
- Một người điều phối package.json/lockfile sau dependency approval. Không ghi đè thay đổi người khác hoặc xóa lockfile để resolve conflict.
- Repository https://github.com/sel1mm/order-management.git; `main` là branch tích hợp, không code trực tiếp. Branch cá nhân theo TASK_ASSIGNMENT; fetch và đọc `origin/main:PROGRESS.md`, đồng bộ main trước task, kiểm tra source/dependencies thật. Git setup Phase 3 được Vũ cho phép, không cấp quyền code nghiệp vụ. Quy trình clone/switch/sync/commit/push/PR xem README §8.
- Branch `feature/<module>` / `fix/<issue>`, PR vào main, không tự merge khi chưa review; PR nhỏ, ít nhất một reviewer; commits `feat(orders): ...`, `fix(auth): ...`, `test: ...`, `docs: ...`. Được commit/push phần việc đã giao trên đúng feature branch và chuẩn bị PR; Vũ phê duyệt merge main, không tự merge.
- Baseline sau implementation: BE `npm test`, FE `npm run build`; feature/role/ownership/CAS/browser/E2E tests theo DESIGN §12. Build pass không đồng nghĩa nghiệp vụ pass.
- Không bỏ validation/tests để pass; không báo đã test nếu chưa chạy. Phân biệt mock, manual, HTTP integration, DB thật và E2E; công khai giới hạn/phần chưa kiểm tra.

## 8. Definition of Done và AI Agent

- Chỉ sửa đúng files/scope được giao, đọc trước khi sửa; không tự quyết nghiệp vụ chưa rõ, không tự làm task tiếp theo.
- Hoàn thành khi contract/architecture/style/UI/validation/quyền đúng, tests phù hợp và regression không hỏng; có owner review nếu shared file.
- Báo file tạo/sửa/xóa, kết quả kiểm tra thật và phần chưa kiểm tra; không commit secret/generated files.
- Thiết kế/interfaces đã duyệt; sau nhiệm vụ approval docs/Git phải dừng, chờ prompt triển khai chung. READY là readiness kỹ thuật, không phải task đã triển khai.
