# Transcript dự án Andatglobal

Ngày cập nhật: 2026-08-22

## Tổng quan

Dự án: Web/App Marketplace bán nông sản hiện đại cho thị trường Việt Nam.

Mục tiêu ban đầu:
- Kết nối nông dân, hợp tác xã, trang trại, doanh nghiệp nông nghiệp với người tiêu dùng, nhà hàng, khách sạn, siêu thị và đại lý.
- Giao diện hiện đại, tối giản, mobile-first, màu xanh lá + trắng + cam.
- Công nghệ định hướng: Next.js, React, TypeScript, Tailwind CSS, MongoDB, REST API, JWT/session auth, Docker/Nginx về sau.

Ghi chú bảo mật:
- Các token GitHub/Vercel, mật khẩu SMTP, MongoDB URI thật và app password đã được cố ý lược bỏ khỏi transcript này.
- Không lưu secret thật vào Git. File `.env.local` đã được ignore.

## Các giai đoạn đã thực hiện

### 1. Tạo giao diện marketplace

Đã xây dựng web Next.js tại:

```txt
apps/web
```

Các màn hình/chức năng chính:
- Trang chủ marketplace nông sản.
- Hero banner.
- Thanh tìm kiếm.
- Danh mục.
- Sản phẩm nổi bật.
- Flash sale/mock sections.
- Trang trại nổi bật.
- Tin tức/đánh giá.
- Footer.

Theme:
- Xanh lá, trắng, cam.
- Cảm giác nông sản sạch.
- Responsive mobile-first.

### 2. Trang chi tiết sản phẩm

Yêu cầu: khi click sản phẩm thì tới trang xem chi tiết.

Đã thêm:

```txt
apps/web/app/products/[id]/page.tsx
```

Trang chi tiết hiển thị:
- Ảnh sản phẩm.
- Giá.
- Giá cũ nếu có.
- Tồn kho.
- Xuất xứ.
- Nhà cung cấp.
- Chứng nhận.
- Mô tả/thông tin sản phẩm.
- Sản phẩm liên quan.
- Nút thêm giỏ/mua ngay.

### 3. Giỏ hàng

Đã thêm chức năng:
- Thêm sản phẩm vào giỏ.
- Xem giỏ hàng.
- Tăng/giảm số lượng.
- Xóa sản phẩm khỏi giỏ.
- Xóa toàn bộ giỏ.
- Tính tạm tính, phí giao hàng, voucher, tổng cộng.

Các file chính:

```txt
apps/web/lib/cart.ts
apps/web/components/AddToCartButton.tsx
apps/web/components/CartCount.tsx
apps/web/app/cart/page.tsx
```

### 4. Xóa khu Seller/Admin dashboard mock khỏi trang chủ

Theo yêu cầu, phần "Seller và Admin - Dashboard vận hành marketplace" đã được loại khỏi flow chính.

### 5. Trang admin quản lý sản phẩm

Đã làm trang admin để thao tác sản phẩm:

```txt
apps/web/app/admin/page.tsx
```

Chức năng:
- Xem danh sách sản phẩm.
- Thêm sản phẩm.
- Sửa sản phẩm.
- Xóa sản phẩm.
- Ẩn/hiện sản phẩm qua trạng thái.
- Reset dữ liệu mẫu.
- Tìm kiếm/lọc.
- Thống kê nhanh: tổng sản phẩm, đang bán, sắp hết hàng, giá trị kho.

### 6. Kết nối MongoDB

Ban đầu app dùng dữ liệu mock/local. Sau đó đã chuyển sang MongoDB.

Các file chính:

```txt
apps/web/lib/mongodb.ts
apps/web/lib/product-types.ts
apps/web/lib/products-repository.ts
apps/web/app/api/products/route.ts
apps/web/app/api/products/[id]/route.ts
apps/web/app/api/products/seed/route.ts
```

Các API:
- `GET /api/products`
- `POST /api/products`
- `GET /api/products/[id]`
- `PUT /api/products/[id]`
- `DELETE /api/products/[id]`
- `POST /api/products/seed`

MongoDB Atlas đã được cấu hình trong `.env.local`.

### 7. Chuyển UI sang tiếng Việt có dấu

Đã sửa các chuỗi bị lỗi mã hóa và chuyển giao diện sang tiếng Việt có dấu.

Các trang đã rà:
- Trang chủ.
- Trang admin.
- Trang giỏ hàng.
- Trang chi tiết sản phẩm.
- Các màn auth admin.

### 8. Xác thực admin

Yêu cầu: tạo tài khoản để đăng nhập admin, có quên mật khẩu.

Đã thêm:

```txt
apps/web/lib/admin-auth.ts
apps/web/app/admin/login/page.tsx
apps/web/app/admin/register/page.tsx
apps/web/app/admin/forgot-password/page.tsx
apps/web/app/admin/reset-password/page.tsx
```

API auth:

```txt
apps/web/app/api/admin/auth/register/route.ts
apps/web/app/api/admin/auth/login/route.ts
apps/web/app/api/admin/auth/logout/route.ts
apps/web/app/api/admin/auth/me/route.ts
apps/web/app/api/admin/auth/forgot-password/route.ts
apps/web/app/api/admin/auth/reset-password/route.ts
```

Cơ chế:
- Mật khẩu hash bằng `pbkdf2`.
- Session dùng cookie `httpOnly`.
- API thêm/sửa/xóa/reset sản phẩm yêu cầu admin session.
- Quên mật khẩu tạo token reset có hạn.

### 9. SMTP Gmail cho quên mật khẩu

Yêu cầu: thêm SMTP để gửi email reset password.

Đã thêm:

```txt
apps/web/lib/email.ts
```

Đã cài:

```txt
nodemailer
@types/nodemailer
```

Biến môi trường production/local:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=...
SMTP_PASS=...
SMTP_FROM="Andatglobal <...>"
ADMIN_APPROVAL_EMAIL=...
```

Ghi chú:
- Email gửi đi dùng mật danh hiển thị `Andatglobal`.
- Một số email client vẫn có thể hiển thị email thật trong phần chi tiết header vì SMTP bắt buộc có địa chỉ gửi thật.

### 10. Duyệt role admin qua email

Yêu cầu: ai đăng ký cũng không được tự thành admin. Chỉ khi chủ hệ thống bấm Accept thì mới có role admin.

Đã chỉnh:
- Tài khoản đăng ký mới có `role: "pending"`.
- Login chỉ cho phép `role: "admin"`.
- Nếu chưa được duyệt, login báo không thể đăng nhập.
- Khi đăng ký, hệ thống gửi email duyệt tới email chủ hệ thống.
- Email duyệt có link Accept.
- Bấm Accept sẽ đổi role thành `admin` trong MongoDB.
- Token duyệt được hash, có hạn 7 ngày, dùng một lần.

Route duyệt:

```txt
apps/web/app/api/admin/auth/approve/route.ts
```

### 11. Upload ảnh sản phẩm và lưu vào MongoDB

Yêu cầu: admin tải ảnh lên và lưu được ảnh, có thể dùng MongoDB.

Đã làm:
- Trang admin có nút tải ảnh từ máy.
- Preview ảnh trước khi lưu.
- Ảnh được đọc thành `data:image/...;base64,...`.
- Lưu trực tiếp vào field `image` của sản phẩm trong MongoDB.
- Giới hạn ảnh tối đa 900KB để tránh vượt giới hạn document/API.

Ghi chú kỹ thuật:
- Cách lưu base64 trong MongoDB phù hợp demo/MVP nhỏ.
- Về production lớn nên chuyển sang Cloudinary/AWS S3, MongoDB chỉ lưu URL ảnh.

### 12. Quản lý danh mục sản phẩm

Yêu cầu: phần danh mục sản phẩm có chỗ thêm danh mục mới.

Đã thêm collection/API danh mục:

```txt
apps/web/lib/categories-repository.ts
apps/web/app/api/categories/route.ts
```

Chức năng:
- `GET /api/categories`: lấy danh mục từ MongoDB.
- `POST /api/categories`: thêm danh mục mới, yêu cầu admin.
- Trang admin có khung "Quản lý danh mục".
- Dropdown danh mục khi thêm/sửa sản phẩm lấy từ MongoDB.
- Trang chủ cũng đọc danh mục từ MongoDB.

### 13. Mobile responsive

Yêu cầu: check và xử lý mobile responsive cho đẹp.

Đã chỉnh:
- Trang chủ:
  - Hero thấp hơn trên mobile.
  - Chữ hero nhỏ/gọn hơn.
  - Grid sản phẩm 1 cột trên màn rất nhỏ, 2 cột từ điện thoại lớn.
  - Spacing gọn hơn.
- Admin:
  - Mobile dùng card list thay vì bắt kéo bảng rộng.
  - Modal thêm/sửa sản phẩm co gọn hơn.
  - Upload ảnh hiển thị đẹp hơn.
- Cart:
  - Viết lại tiếng Việt sạch.
  - Layout mobile-first.
  - Ảnh/nút số lượng/nút xóa không tràn.
- CSS:
  - Thêm helper `.break-anywhere`.
  - Thêm rule an toàn cho `img`, `video`, input/button.

### 14. GitHub

Repo:

```txt
https://github.com/VinPhong0909/Andatglobal.git
```

Branch đã push:
- `main`
- `master`

Các commit chính:

```txt
5bdba17 Build agri marketplace web app
3a70cae Merge remote-tracking branch 'origin/main'
89b84a0 Ignore Vercel local config
ac7c788 Add admin image upload and categories
d31d506 Improve mobile responsive layouts
```

Đã thêm `.gitignore` để tránh commit:
- `.env.local`
- `.env`
- `.env.*.local`
- `.next`
- `.vercel`
- `node_modules`

### 15. Vercel deploy

Project Vercel:

```txt
andatglobalwebsite
```

Production URL:

```txt
https://andatglobal.com
https://www.andatglobal.com
https://andatglobalwebsite.vercel.app
```

Vercel đã được cấu hình production env:
- MongoDB.
- SMTP.
- APP_URL.
- Admin approval email.

Đã deploy production nhiều lần bằng Vercel CLI.

### 16. Domain và DNS

Domain:

```txt
andatglobal.com
```

Đã thêm vào Vercel:
- `andatglobal.com`
- `www.andatglobal.com`

Đã verify:
- `https://andatglobal.com`: 200
- `https://www.andatglobal.com`: 200
- `https://andatglobal.com/api/products`: 200
- `https://andatglobal.com/api/categories`: 200
- `https://andatglobal.com/admin`: 200

DNS đã từng cấu hình:

```txt
A @ 76.76.21.21
www CNAME andatglobal.com
```

Vercel có khuyến nghị DNS mới hơn:

```txt
A @ 216.198.79.1
A @ 64.29.17.1
www CNAME cname.vercel-dns.com
```

Ghi chú:
- Domain gốc từng không vào được do DNS cache/propagation.
- Sau khi flush DNS và verify lại, domain gốc đã trả 200.

## Các lệnh kiểm tra đã chạy nhiều lần

Build local:

```powershell
C:\Users\dongp\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe .\node_modules\next\dist\bin\next build
```

Dev server local:

```powershell
C:\Users\dongp\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe .\node_modules\next\dist\bin\next dev -p 3000
```

Deploy production:

```powershell
pnpm dlx vercel deploy --prod --yes --token <redacted>
```

Push GitHub:

```powershell
git push https://x-access-token:<redacted>@github.com/VinPhong0909/Andatglobal.git master:master master:main
```

## Trạng thái hiện tại

Website production:

```txt
https://andatglobal.com
```

Các tính năng hiện có:
- Marketplace nông sản responsive.
- Trang chủ đọc sản phẩm/danh mục từ MongoDB.
- Trang chi tiết sản phẩm.
- Giỏ hàng client-side.
- Admin quản lý sản phẩm.
- Admin upload ảnh lưu MongoDB.
- Admin thêm danh mục mới.
- Auth admin có đăng ký, đăng nhập, đăng xuất, quên mật khẩu.
- Duyệt admin qua email Accept.
- SMTP Gmail.
- MongoDB Atlas.
- Deploy Vercel.
- Domain custom đã hoạt động.

## Việc nên làm tiếp

Các việc nên cân nhắc ở giai đoạn sau:
- Chuyển lưu ảnh từ base64 MongoDB sang Cloudinary hoặc AWS S3.
- Thêm trang quản lý đơn hàng thật.
- Thêm checkout/payment thật.
- Thêm phân quyền admin chi tiết.
- Thêm pagination/search server-side cho sản phẩm.
- Thêm rate limit cho auth/API.
- Thêm logging/audit logs.
- Thêm test e2e cho admin/product/cart.
- Kết nối GitHub auto deploy với Vercel nếu chưa bật trong dashboard.
- Revoke/rotate các token đã từng gửi qua chat.
