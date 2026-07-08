# TechShop — Website bán sản phẩm công nghệ

Ứng dụng thương mại điện tử full-stack xây dựng bằng Next.js (App Router) + TypeScript +
Tailwind CSS. Bao gồm: danh mục & tìm kiếm sản phẩm, giỏ hàng, đặt hàng (COD hoặc VNPay
sandbox), quản trị sản phẩm/đơn hàng, và đánh giá sản phẩm (chỉ khách đã mua mới được đánh giá).

## Công nghệ sử dụng

- **Next.js 16** (App Router, Turbopack) + React 19 + TypeScript
- **Tailwind CSS 3** cho giao diện
- **NextAuth (Credentials)** cho đăng nhập/đăng ký, mật khẩu hash bằng bcryptjs
- **node:sqlite** (SQLite tích hợp sẵn trong Node.js ≥ 22) làm cơ sở dữ liệu — không cần cài
  đặt database engine riêng, không có native binary nào cần tải về
- **Zustand** quản lý giỏ hàng (lưu localStorage)
- **VNPay sandbox** tích hợp sẵn cho thanh toán online (có thể thay bằng thông tin merchant
  thật để chạy production)

## Yêu cầu hệ thống

- Node.js **>= 22.5** (bắt buộc để có `node:sqlite`)
- npm

## Cài đặt & chạy thử

```bash
npm install
npm run seed     # Tạo database mẫu: danh mục, sản phẩm, tài khoản, 1 đơn hàng mẫu
npm run dev      # Chạy ở http://localhost:3000
```

Build & chạy production:

```bash
npm run build
npm start
```

## Tài khoản demo (sau khi chạy `npm run seed`)

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Quản trị viên | admin@techshop.vn | admin123 |
| Khách hàng | demo@techshop.vn | demo123 |

Tài khoản demo đã có sẵn 1 đơn hàng hoàn tất và vài đánh giá mẫu để bạn xem trước tính năng
review.

## Cấu trúc thư mục chính

```
src/
  app/                 Các trang (App Router) + API routes trong app/api
  components/          Component dùng chung (Navbar, ProductCard, forms...)
  lib/
    db.ts              Kết nối node:sqlite + tạo bảng
    repo.ts            Toàn bộ truy vấn CRUD (users, products, orders, reviews...)
    auth.ts            Cấu hình NextAuth
    vnpay.ts           Tạo URL thanh toán & xác thực chữ ký VNPay
  store/cart.ts         Zustand store cho giỏ hàng
scripts/seed.ts          Script tạo dữ liệu mẫu
```

## Thanh toán VNPay

Dự án tích hợp sẵn luồng thanh toán VNPay **sandbox** (dùng để demo/test, không phải tiền
thật). Để dùng:

1. Đăng ký tài khoản merchant sandbox tại https://sandbox.vnpayment.vn
2. Cập nhật file `.env`:
   ```
   VNPAY_TMN_CODE=<mã merchant của bạn>
   VNPAY_HASH_SECRET=<secret key của bạn>
   VNPAY_URL=https://sandbox.vnpayment.vn/paymentv2/vpcpay.html
   VNPAY_RETURN_URL=http://localhost:3000/api/payment/vnpay-return
   ```
3. Khi khách chọn "Thanh toán qua VNPay" ở trang checkout, hệ thống tạo URL thanh toán có
   chữ ký HMAC-SHA512 và chuyển hướng khách sang cổng VNPay. Sau khi thanh toán, VNPay redirect
   về `/api/payment/vnpay-return`, hệ thống xác thực chữ ký rồi cập nhật trạng thái đơn hàng.
4. Để chạy thật (production), chỉ cần thay `VNPAY_URL` thành URL production của VNPay và dùng
   mã merchant thật — code xử lý chữ ký giữ nguyên.

## Tính năng chính

- Trang chủ, danh mục, tìm kiếm & lọc sản phẩm theo giá/tên
- Trang chi tiết sản phẩm: thông số kỹ thuật, đánh giá & rating trung bình
- Giỏ hàng (Zustand, lưu trình duyệt), checkout, đặt hàng COD hoặc VNPay
- Trang "Đơn hàng của tôi" theo dõi trạng thái đơn
- Trang quản trị (`/admin`, chỉ role ADMIN): tổng quan doanh thu, CRUD sản phẩm, cập nhật
  trạng thái đơn hàng
- Đánh giá sản phẩm: chỉ khách đã mua sản phẩm mới được để lại đánh giá (kiểm tra ở server)

## Ghi chú

- Database là 1 file SQLite (`data/dev.db`), tạo tự động khi chạy lần đầu — phù hợp để demo,
  học tập. Muốn dùng production nên chuyển sang PostgreSQL/MySQL và ORM tương ứng.
- `NEXTAUTH_SECRET` trong `.env` là giá trị demo — **bắt buộc đổi** sang chuỗi ngẫu nhiên khi
  deploy thật (`openssl rand -base64 32`).
