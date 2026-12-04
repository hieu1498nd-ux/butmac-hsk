# Bút Mặc HSK — `butmachsk.vercel.app` (笔墨 HSK)

Website học trực tuyến chính thức: **https://butmachsk.vercel.app**

> **Lưu ý khi triển khai lần đầu:** Nếu `butmachsk.vercel.app` báo `404: DEPLOYMENT_NOT_FOUND`, mở [vercel.com/new](https://vercel.com/new), Import repo `butmac-hsk` và đặt **Project Name** là `butmachsk` rồi bấm **Deploy**.

Nền tảng web tự học tiếng Trung chuẩn **HSK 3.0 (`《新HSK教程 1–4》` cho Cấp 1–4)** và **HSK 2.0 (cho Cấp 5–6)** với tổng **6.979 từ vựng**, tích hợp bộ thiết lập mục tiêu & gợi ý lộ trình trước mỗi phần học, câu đọc Nghe & Nói phóng to nổi bật, giấy ô vuông luyện viết `方格纸`, tập viết `米字格`, **24 đề thi thử mô phỏng (HSK 2.0 & HSK 3.0)**, hệ thống xác thực tuân thủ pháp luật Việt Nam và bảng Quản trị Admin.

## Cơ sở dữ liệu Giáo trình (HSK 3.0 Cấp 1–4 & HSK 2.0 Cấp 5–6)

| Cấp độ | Chuẩn áp dụng | Giáo trình đối chiếu | Số từ | Số bài | Tệp dữ liệu |
|---|---|---|---:|---:|---|
| HSK 1 | **HSK 3.0** | `《新HSK教程 1》` | 506 | 15 bài | `public/data/hsk-1.json` |
| HSK 2 | **HSK 3.0** | `《新HSK教程 2》` | 750 | 15 bài | `public/data/hsk-2.json` |
| HSK 3 | **HSK 3.0** | `《新HSK教程 3》` | 953 | 18 bài | `public/data/hsk-3.json` |
| HSK 4 | **HSK 3.0** | `《新HSK教程 4上 & 4下》` | 972 | 20 bài | `public/data/hsk-4.json` |
| HSK 5 | HSK 2.0 | HSK Standard Course 5 | 1.298 | 36 bài | `public/data/hsk-5.json` |
| HSK 6 | HSK 2.0 | HSK Standard Course 6 | 2.500 | 40 bài | `public/data/hsk-6.json` |
| **Tổng** | **HSK 3.0 + 2.0** | **144 bài học** | **6.979** | **144 bài** | Nạp động theo cấp độ |

Tái tạo toàn bộ dữ liệu từ vựng chuẩn:

```bash
node scripts/build-curriculum-db.mjs
```

## Đề thi thử mô phỏng HSK 2.0 & HSK 3.0 (24 đề)

- Mỗi trình độ từ **HSK 1 đến HSK 6** đều có sẵn **ít nhất 2 đề chuẩn HSK 3.0** và **2 đề chuẩn HSK 2.0** (tổng 24 đề thi thử trên máy).
- Đầy đủ 3 kỹ năng Nghe (`听力`), Đọc (`阅读`) và Viết (`写作`), bấm giờ phòng thi, chấm điểm tự động và giải thích đáp án chi tiết.

## Tính năng nổi bật

- **Thiết lập mục tiêu & Gợi ý lộ trình ngoài mỗi phần học**: Người học nhập mục tiêu điểm số, số ngày và số phút/ngày → hệ thống tự sinh chương trình học 3 giai đoạn → người học xác nhận ấn **Bắt đầu học** mới mở cửa sổ học tập.
- **Nghe & Nói nổi bật dễ đọc**: Khung câu đọc phóng to nổi bật với 3 mức cỡ chữ (`Vừa / To / Rất to`), phiên âm màu 4 thanh điệu và tốc độ đọc linh hoạt (`0.72x / 0.9x / 1.0x`).
- **Tuân thủ pháp luật Việt Nam về Bảo vệ Dữ liệu Cá nhân**: Đối chiếu **Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15**, **Nghị định 13/2023/NĐ-CP**, **Luật An ninh mạng 2018** và **Nghị định 147/2024/NĐ-CP** với 3 ô xác nhận chủ động (không tích sẵn), tách biệt tùy chọn nhận thông báo, Cookie Banner và quyền tự xuất/xóa dữ liệu.
- **Phân quyền Quản trị viên (Admin RBAC)**: Trang **Quản trị Admin** riêng biệt cho phép quản lý người dùng, khóa/mở khóa, cấp/thu hồi quyền Admin, xuất dữ liệu JSON, đổi mật khẩu Admin và theo dõi nhật ký kiểm toán.

## Triển khai miễn phí trên Vercel (`https://butmachsk.vercel.app`)

Dự án đã được cấu hình sẵn tệp `vercel.json` (tối ưu Vite SPA, header bảo mật và cache dữ liệu từ vựng JSON):

1. Truy cập https://vercel.com/new và đăng nhập bằng tài khoản GitHub của bạn.
2. Chọn Import repository `butmac-hsk`.
3. Ở mục **Project Name**, đặt đúng tên **`butmachsk`** → Vercel tự động cấp đường dẫn miễn phí vĩnh viễn **`https://butmachsk.vercel.app`** kèm chứng chỉ HTTPS và tự động deploy lại mỗi khi bạn push code lên nhánh `main`.
4. Nếu kích hoạt Firebase Google/Apple OAuth, thêm `butmachsk.vercel.app` vào mục **Authorized domains** trên Firebase Console và khai báo 4 biến `VITE_FIREBASE_*` trong **Project Settings → Environment Variables** của Vercel.

## Chạy cục bộ & Kiểm thử

```bash
npm install
npm run dev
npm test
npm run build
```
