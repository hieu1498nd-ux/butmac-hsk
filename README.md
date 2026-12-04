# Bút Mặc HSK (笔墨 HSK)

Website học trực tuyến: **https://hieu1498nd-ux.github.io/butmac-hsk/**

Ứng dụng web tự học tiếng Trung theo chương trình chuẩn **HSK 2.0 (HSK 1–6 · 4.991 từ)**, tích hợp bộ từ vựng chia theo bài giáo trình chuẩn kèm âm Hán-Việt, phiên âm màu 4 thanh điệu, giấy ô vuông luyện viết `方格纸`, tập viết chữ Hán `米字格`, đọc hiểu song ngữ, nghe nói HSKK và phòng thi thử trên máy.

## Dữ liệu chuẩn HSK 2.0

| Cấp độ | Số từ HSK 2.0 | Số bài giáo trình | Tệp dữ liệu tải theo cấp |
|---|---:|---:|---|
| HSK 1 | 150 | 15 bài | `public/data/hsk-1.json` |
| HSK 2 | 147 | 15 bài | `public/data/hsk-2.json` |
| HSK 3 | 298 | 20 bài | `public/data/hsk-3.json` |
| HSK 4 | 598 | 20 bài | `public/data/hsk-4.json` |
| HSK 5 | 1.298 | 36 bài | `public/data/hsk-5.json` |
| HSK 6 | 2.500 | 40 bài | `public/data/hsk-6.json` |
| **Tổng** | **4.991** | **146 bài** | Tự động nạp theo cấp, phân trang 40 từ/trang |

Tái tạo bộ dữ liệu từ nguồn mở chuẩn HSK 2.0:

```bash
node scripts/build-hsk2-db.mjs
```

### Nguồn dữ liệu mở
- `drkameleon/complete-hsk-vocabulary` (MIT) & CC-CEDICT (CC BY-SA 4.0): danh mục từ chuẩn HSK 2.0, chữ Phồn thể, bộ thủ, phiên âm, từ loại, lượng từ và định nghĩa.
- `ph0ngp/hanviet-pinyin-wordlist` (MIT): bảng tra âm Hán-Việt theo từng chữ và phiên âm.
- Chỉ mục bài học theo Giáo trình chuẩn HSK Standard Course 1–6 (`joelypoley/hsk_standard_course_vocab`).

## Tính năng quản trị, tài khoản & bảo mật

- **Đăng ký / Đăng nhập (Google, Apple, Email)**: Bắt buộc người dùng đọc và đánh dấu đồng ý **Chính sách bảo mật (`2026-12-v1`)** trước khi tạo tài khoản; lưu vết phiên bản và thời điểm đồng ý.
- **Kích hoạt Google & Apple OAuth thật qua Firebase**: Thêm 4 GitHub Actions Secrets (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`), bật Google & Apple trong Firebase Authentication và thêm tên miền `hieu1498nd-ux.github.io` vào Authorized domains.
- **Kiểm soát lượng truy cập & hoạt động tài khoản**: Biểu đồ cột SVG hằng ngày (14 ngày), hằng tuần (8 tuần), hằng tháng (6 tháng); bảng quản lý tài khoản (khóa/mở khóa) và nhật ký thao tác thời gian thực.
- **Xếp hạng học tập & quá trình thi thử trực quan**: Bảng xếp hạng tính điểm minh bạch theo tiến độ thực, thanh tiến trình trực tiếp trong phòng thi thử và biểu đồ xu hướng điểm thi thử theo thời gian.

## Chạy cục bộ & Kiểm thử

```bash
npm install
npm run dev
npm test
npm run build
```
