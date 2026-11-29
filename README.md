# GourmetTable — Frontend Đặt Bàn Nhà Hàng (Kiến trúc Hướng sự kiện V2)

Dự án frontend cho **Hệ Thống Đặt Bàn Nhà Hàng (Restaurant Reservation System V2)**, được xây dựng theo chuẩn **Contract-First OpenAPI V2**, tương thích với kiến trúc Microservices hướng sự kiện (EDA) qua RabbitMQ, máy trạng thái (State Machine) nghiêm ngặt và Outbox pattern.

---

## 🌟 Công nghệ sử dụng

- **Core:** React 19, TypeScript, Vite
- **Routing:** React Router v7
- **Data & State Management:** TanStack React Query, Axios, Zustand
- **Styling:** Tailwind CSS, Lucide Icons, clsx, tailwind-merge
- **Validation:** React Hook Form, Zod

---

## 👥 Vai trò & Tính năng trong hệ thống

### 1. Khách hàng (`CUSTOMER`)
- **Trang chủ (`/`):** Xem thông tin nhà hàng, 2 ca cố định (Trưa 11:30 & Tối 18:00), tra cứu khả năng đáp ứng bàn trống sơ bộ theo ngày, ca và số lượng khách.
- **Tạo đặt bàn (`/bookings/new`):** Chọn ngày/ca/số lượng khách, gửi yêu cầu với header `Idempotency-Key` (UUID v4) chống double post. Xử lý phản hồi `202 QUEUED` và tự động cập nhật khi chuyển `REQUESTED`.
- **Lịch sử đặt bàn (`/bookings`):** Danh sách đặt bàn cá nhân, bộ lọc theo trạng thái (`REQUESTED`, `CONFIRMED`, `CHECKED_IN`, `SEATED`, `COMPLETED`, `CANCELLED`, `REJECTED`, `NO_SHOW`), phân trang.
- **Chi tiết đặt bàn & Timeline (`/bookings/:id`):** Xem bàn được phân bổ, trạng thái hiện tại, phiên bản tổng hợp (`aggregateVersion`).
  - Gửi **Yêu cầu hủy** (`POST /cancellation-requests`) trả về mã lệnh `202 PENDING` và theo dõi kết quả `ACCEPTED` hoặc `REJECTED` (chính sách cutoff 120 phút).
  - Tích hợp **Tracking Event Timeline** hiển thị toàn bộ lịch sử biến chuyển trạng thái từ Tracking Service.

### 2. Lễ tân (`STAFF`)
- **Bảng điều phối (`/staff/reservations`):**
  - Lọc theo ngày, ca phục vụ (`lunch` / `dinner`) và trạng thái.
  - **Duyệt bàn (`CONFIRM`):** Chọn bàn trống đang hoạt động có sức chứa $\ge$ số khách và không xung đột trong cùng ca; truyền `expectedVersion` chống ghi đè đồng thời (409 VERSION_CONFLICT).
  - **Từ chối (`REJECT`):** Bắt buộc nhập lý do từ chối.
  - **Check-in (`CHECKED_IN`):** Ghi nhận khách có mặt tại nhà hàng.
  - **Xếp chỗ (`SEATED`):** Đưa khách vào bàn phục vụ.
  - **Hoàn tất (`COMPLETED`):** Kết thúc dịch vụ bàn.
  - **Báo vắng (`NO_SHOW`):** Đánh dấu khách không đến sau thời gian chờ 15 phút.
  - Xem nhanh dòng sự kiện Tracking của từng mã đặt bàn.

### 3. Quản lý (`MANAGER`)
- **Bảng điều khiển (`/manager/dashboard`):** Thống kê tổng hợp số lượng đơn theo ngày, tỷ lệ trạng thái (Requested, Confirmed, Checked-in, Completed, Cancelled, No-show), tổng sức chứa và tỷ lệ sử dụng bàn.
- **Quản lý Bàn ăn (`/manager/tables`):** CRUD danh sách bàn, cấu hình sức chứa, phân khu vực, bật/tắt khóa bàn (có bảo vệ chống khóa bàn đang giữ chỗ).
- **Quản lý Khu vực (`/manager/areas`):** Thiết lập các khu vực sảnh chính, sân vườn, phòng VIP.
- **Cấu hình Ca phục vụ (`/manager/slots`):** Thiết lập giờ mở/đóng ca trưa và tối.
- **Quản lý Nhân sự (`/manager/staff`):** Xem danh sách lễ tân, tạo tài khoản STAFF mới, khóa/kích hoạt tài khoản nhân viên.

### 4. Hệ thống Thông báo (`/notifications`)
- Hộp thư In-App thông báo các sự kiện đặt bàn tự động (`BOOKING_REQUESTED`, `BOOKING_CONFIRMED`, `BOOKING_CANCELLED`,...).
- Đánh dấu đã đọc từng thông báo hoặc tất cả thông báo.
- Cài đặt tùy chọn nhận thông báo qua In-App và Email (Mailpit).

---

## Chạy với backend thật

Đặt repository cạnh Infrastructure, Auth, Gateway, Booking, Operations, Tracking và Notification. Từ thư mục Infrastructure:

```powershell
npm run platform:up
npm run platform:check
npm run platform:smoke
```

Mở **http://127.0.0.1:5174**. Compose build frontend bằng Node 24, phục vụ bằng Nginx không chạy root. `/api` proxy đến Gateway cùng origin, giữ cookie refresh HttpOnly và hỗ trợ tải lại trang SPA. Các ứng dụng trên cổng 5173/8080 được giữ nguyên.

Đăng ký CUSTOMER tại `/register`. Manager local dùng `BOOTSTRAP_MANAGER_EMAIL` / `BOOTSTRAP_MANAGER_PASSWORD` trong [settings.env](../infrastructure/generated/platform/settings.env); vào Nhân sự để tạo STAFF. Tài khoản demo của Mock API không dùng cho backend thật.

Booking được polling để theo dõi trạng thái do Operations quyết định qua RabbitMQ. Tracking cung cấp timeline thật; Notification cung cấp in-app, số chưa đọc, read/read-all và tùy chọn email/in-app. Hai tính năng bật mặc định, có thể tắt bằng `VITE_ENABLE_TRACKING=false` / `VITE_ENABLE_NOTIFICATIONS=false` khi phát triển độc lập. Bản Docker tích hợp bật cả hai và luôn dùng backend thật. Email demo xem tại **http://127.0.0.1:8025**, không gửi ra hộp thư bên ngoài.

Xem [hướng dẫn platform](../infrastructure/PLATFORM.md) để đổi port, xem log và dừng hệ thống.

## Phát triển với Vite

Yêu cầu Node.js 24.15+ thuộc nhánh 24. Khởi động backend trước. Dừng riêng web container để dành cổng 5174 cho Vite:

```powershell
# Từ Infrastructure:
docker compose --env-file .env --env-file generated/platform/compose.env -f compose.yaml -f compose.dev.yaml -f compose.platform.yaml stop web
# Từ web-client:
npm ci
npm run dev
```

Vite chạy http://localhost:5174, mặc định proxy `/api` sang http://127.0.0.1:8081. Copy [.env.example](./.env.example) thành `.env.local` để chỉnh `VITE_API_TARGET`. Frontend không kết nối trực tiếp RabbitMQ/database. Các biến `VITE_*` công khai trong bundle; không đặt mật khẩu hoặc private key ở đây.

## Chạy Mock API riêng

Mock API dùng để phát triển độc lập. Chạy hai terminal từ web-client:

```powershell
# Terminal 1:
npm run mock
# Terminal 2:
$env:VITE_USE_MOCK_API='true'
$env:VITE_API_TARGET='http://127.0.0.1:4010'
npm run dev
```

Mock chạy ở 4010, Vite ở 5174. Chỉ chế độ mock có Demo Bar, reset mock, đăng nhập nhanh và proxy `/__mock`. Đóng terminal chứa biến mock trước khi quay về backend thật. Mock có guest@example.test, staff@example.test, manager@example.test với mật khẩu Demo123!.

## Kiểm tra

```powershell
npm test
npm run build
npm run lint
```

Unit tests kiểm tra refresh cookie đồng thời, hủy phiên nếu refresh thất bại, chống lặp 401, lỗi đăng nhập, lịch, tổng unread qua nhiều trang và không giả lập read-all/preference thành công khi API lỗi. `platform:smoke` kiểm tra API qua Nginx đến đủ backend, timeline và Mailpit. Build có cảnh báo bundle lớn; lint có warning sẵn có của giao diện.

## Reservation deposits

The request form loads the server deposit policy, shows per-guest pricing and blocks submission while payment is unavailable. New booking details show a bank QR, amount/reference/account, deadline and live payment status. Transfer instructions disappear on expiry, cancellation, verification errors or reconciliation issues. Staff can confirm new reservations only after the deposit is received; Operations enforces the same rule. Legacy bookings without `depositRequired` retain the existing UI. Refund review is visible in details; outgoing refunds and bill settlement are handled by restaurant staff.
