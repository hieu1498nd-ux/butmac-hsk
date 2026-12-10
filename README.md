# Bút Mặc HSK — `butmachsk.vercel.app` (笔墨 HSK)

Website học trực tuyến chính thức: **https://butmachsk.vercel.app**

> **Lưu ý khi triển khai lần đầu:** Nếu `butmachsk.vercel.app` báo `404: DEPLOYMENT_NOT_FOUND`, mở [vercel.com/new](https://vercel.com/new), Import repo `butmac-hsk` và đặt **Project Name** là `butmachsk` rồi bấm **Deploy**. (Kho mã nguồn cũng tự động build/deploy GitHub Pages qua `.github/workflows/deploy.yml` khi push lên `main`.)

Nền tảng web tự học tiếng Trung chuẩn **HSK 3.0 (`《新HSK教程 1–4》` cho Cấp 1–4)** và **HSK 2.0 (cho Cấp 5–6)** với tổng **6.979 từ vựng**, **88 mẫu ngữ pháp**, **60 bài đọc hiểu**, **72 bài Nghe & Nói**, **60 bài Luyện viết** trên giấy ô vuông `方格纸`, tập viết `米字格`, **24 đề thi thử mô phỏng (HSK 2.0 & HSK 3.0)**, hệ thống xác thực tuân thủ pháp luật Việt Nam và bảng Quản trị Admin.

## Kho học liệu chi tiết theo cấp độ (HSK 1–6)

| Học phần | HSK 1 | HSK 2 | HSK 3 | HSK 4 | HSK 5 | HSK 6 | Tổng cộng |
|---|---:|---:|---:|---:|---:|---:|---:|
| Từ vựng (100% nghĩa Việt & Hán-Việt) | 506 | 750 | 953 | 972 | 1.298 | 2.500 | **6.979 từ** |
| Ngữ pháp & Quiz nhận diện | 15 | 15 | 15 | 15 | 14 | 14 | **88 mẫu** |
| Đọc hiểu & Câu hỏi trắc nghiệm | 10 | 10 | 10 | 10 | 10 | 10 | **60 bài** |
| Nghe & Nói (HSKK / Lặp lại / Hội thoại) | 12 | 12 | 12 | 12 | 12 | 12 | **72 bài** |
| Luyện viết (`方格纸` / `缩写` HSK 6) | 10 | 10 | 10 | 10 | 10 | 10 | **60 bài** |
| Đề thi thử mô phỏng (HSK 2.0 & 3.0) | 4 | 4 | 4 | 4 | 4 | 4 | **24 đề** |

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

## Đề thi thử mô phỏng chuẩn Hanban (24 đề · đủ 40–101 câu)

- Mỗi trình độ từ **HSK 1 đến HSK 6** có sẵn **2 đề chuẩn HSK 3.0** và **2 đề chuẩn HSK 2.0** (tổng 24 đề), tham khảo bộ đề Hanban, bộ đề mô phỏng Xanh lá và Study4.
- Đủ số lượng câu và thời lượng như phòng thi thật: HSK 1 (`40 câu · 40 phút`), HSK 2 (`60 câu · 55 phút`), HSK 3 (`80 câu · 90 phút`), HSK 4 (`100 câu · 105 phút`), HSK 5 (`100 câu · 125 phút`), HSK 6 (`101 câu · 140 phút`).
- Quy chế thi thật: xác nhận thời lượng trước khi vào phòng thi, đếm ngược tự động nộp bài, mỗi file nghe chỉ phát **1 lần duy nhất** rồi khóa xám, bảng tổng hợp toàn bộ câu hỏi (`答题卡`) đánh dấu câu đã làm/chưa làm, cảnh báo khi rời bài thi và **AI chấm phần viết theo tiêu chuẩn Hanban** (chấm cục bộ tức thì + hỗ trợ khóa Gemini API tùy chọn).

## Tính năng nổi bật

- **100% nghĩa tiếng Việt & Hán-Việt**: Toàn bộ 6.979 từ vựng HSK 1–6 đều có nghĩa tiếng Việt, âm Hán-Việt, bộ thủ, phiên âm màu 4 thanh điệu, thẻ lật bàn phím (`Space`/`←`/`→`/`S`) và bảng tập viết `米字格`.
- **Thiết lập mục tiêu & Lưu tiến trình luyện tập**: Gợi ý lộ trình 3 giai đoạn trước lần học đầu tiên (tự động vào thẳng ở các lần quay lại); tài khoản học viên được hỏi lưu tiến trình khi chuyển mục và hiển thị mục **Tiếp tục luyện tập** ngay trên trang Tổng quan.
- **Đăng nhập nhanh bằng Gmail / Apple ID**: Nhập trực tiếp tài khoản Gmail hoặc Apple ID (đồng ý Chính sách bảo mật khi đăng ký mới), hỗ trợ nâng cấp sang popup Firebase OAuth bất cứ lúc nào.
- **Phân quyền rõ ràng (Khách / Học viên / Admin)**: Tài khoản khách luyện tập tự do các kỹ năng cơ bản; chỉ tài khoản học viên và Admin được vào phòng thi thử, lưu tiến trình, xem Xếp hạng, Nhật ký học và Tiến độ; Admin có bảng quản trị riêng cùng nhật ký kiểm toán.
- **Tối ưu hiệu năng, giao diện & tuân thủ pháp lý Việt Nam**: Tải lười (code-splitting) theo từng khu vực học, chuẩn tương phản WCAG AA, giao diện giấy tuyên sáng (`#f6f1e7`) & nghiên mực tối (`#151311`) không thẻ lồng thẻ, kiểm thử tự động Vitest (`21` test) và tuân thủ Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 & NĐ 13/2023/NĐ-CP với Cookie Banner, xuất JSON và quyền tự xóa dữ liệu.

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
