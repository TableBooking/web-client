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

## 🚀 Hướng dẫn chạy dự án

### Cách 1: Chạy song song với Mock API V2 (Cổng 4010)

1. **Khởi động Stateful Mock API:**
   ```bash
   npm run mock
   ```
   Mock API sẽ lắng nghe tại `http://127.0.0.1:4010`.

2. **Khởi động Vite Frontend:**
   ```bash
   npm run dev
   ```
   Frontend sẽ chạy tại `http://localhost:5173`. Vite đã được cấu hình tự động proxy các request `/api` sang cổng 4010.

### Cách 2: Tích hợp với API Gateway NestJS (Cổng 8080)

Khi kết nối với toàn bộ backend qua Docker Compose Gateway:
```bash
# Đổi biến môi trường VITE_API_TARGET nếu cần
VITE_API_TARGET=http://127.0.0.1:8080 npm run dev
```

---

## 🔑 Tài khoản Demo (Có sẵn trên thanh Demo Bar)

Hệ thống có thanh điều khiển trên cùng (Demo Bar) cho phép chuyển đổi 1-click giữa các vai trò mà không cần đăng xuất/đăng nhập lại:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| **Khách hàng (CUSTOMER)** | `guest@example.test` | `Demo123!` |
| **Lễ tân (STAFF)** | `staff@example.test` | `Demo123!` |
| **Quản lý (MANAGER)** | `manager@example.test` | `Demo123!` |

Ngoài ra, nút **Reset Mock** trên thanh Demo Bar hỗ trợ reset nhanh toàn bộ dữ liệu mock về trạng thái ban đầu bất cứ lúc nào.
