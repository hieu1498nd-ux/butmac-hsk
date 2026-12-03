# Bút Mặc HSK (笔墨 HSK)

Ứng dụng web tự học tiếng Trung theo chương trình chuẩn **HSK 1–6**, lấy cảm hứng từ quy trình luyện thi và giấy ô vuông viết bài chuẩn HSK, thiết kế tối giản không AI-slop trên nền giấy tuyên sáng và nghiên mực tối.

## Tính năng chính

- **Chuyển cấp độ HSK 1–6** đồng bộ qua URL (`?lv=1&tab=overview`) hỗ trợ nút Back/Forward của trình duyệt.
- **Tổng quan & Ngày thi mục tiêu**: Lộ trình chuẩn từng cấp HSK 1–6 (CEFR A1–C2), đếm ngược ngày thi và danh sách việc cần làm theo ngày lưu tại `localStorage`.
- **Từ vựng & Tập viết chữ Hán (米字格)**: Kho từ trọng tâm 6 cấp có phiên âm màu 4 thanh điệu, đọc phát âm `zh-CN` bằng Web Speech API, chế độ thẻ lật phím tắt (`Space`, `1/2/3`, `S`) và bảng tập viết chữ Hán cảm ứng.
- **Ngữ pháp & Lỗi thường gặp**: Công thức câu chuẩn HSK 1–6, đối chiếu câu sai → câu đúng (bao gồm `语病` HSK 6) và bài kiểm tra nhanh.
- **Đọc hiểu song ngữ**: Bài đọc phân cấp HSK 1–6 với nút bật/tắt phiên âm, bật/tắt dịch từng câu, nghe đọc tùy chỉnh tốc độ và câu hỏi đọc hiểu.
- **Luyện viết trên giấy ô vuông 方格纸 (20 cột)**:
  - Ghép từ thành câu (HSK 1–4), viết đoạn 80 chữ từ 5 từ khóa (HSK 5), tóm tắt văn bản `缩写` có chế độ ẩn bài gốc (HSK 6).
  - Kiểm tra tự động lùi 2 ô đầu đoạn, dấu câu toàn góc tiếng Trung, số chữ Hán, độ phủ từ khóa, đồng hồ bấm giờ và lưu lịch sử bài làm.
- **Nghe & Nói chuẩn HSKK**: Nghe câu mẫu, thu âm nhận diện tiếng Trung (`zh-CN`) và so khớp độ chính xác chữ Hán (có chế độ nhập tay dự phòng khi trình duyệt không hỗ trợ SpeechRecognition).
- **Phòng thi thử máy tính 3 cột**: Mục lục câu kèm đánh dấu `★`, khu làm bài chỉnh cỡ chữ (`A- / A / A+`), phiếu trả lời `答题卡`, chấm điểm tự động và giải thích chi tiết.
- **Tiến độ & Sao lưu cục bộ**: Theo dõi toàn bộ 6 cấp độ và hỗ trợ xuất/nhập tệp JSON sao lưu.

## Chạy cục bộ

```bash
npm install
npm run dev
```

## Kiểm thử & Đóng gói

```bash
npm test
npm run build
```
