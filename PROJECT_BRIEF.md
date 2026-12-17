# Dictation practice — project brief

## Mục tiêu

Một website luyện dictation, dự kiến deploy bằng GitHub Pages.

## Yêu cầu người dùng

- Tạo bài luyện từ link YouTube hoặc video tải lên.
- Tách lời nói thành từng câu.
- Có thể bật/tắt gợi ý.
- Tô nền xanh cho từ nhập đúng và đỏ cho từ sai.
- Phát lại audio của câu hiện tại.
- Chuyển câu trước/sau và hiện đáp án khi cần.

## Đã dựng trong bản đầu

- Giao diện responsive và luồng luyện tập dùng câu mẫu hoặc transcript dán vào.
- Chia transcript thành câu, kiểm tra từng từ, gợi ý, replay bằng giọng tổng hợp, chuyển câu và hiện đáp án.
- Xem trước video YouTube nhúng hoặc video cục bộ.

## Chưa nối

- Tự lấy transcript/phụ đề hoặc nhận dạng tiếng nói từ video.
- Phát đúng đoạn audio gốc theo timestamp câu.
- Lưu video, bài học, câu và tiến độ lên Supabase.

## Quyết định còn mở

- Chọn ngôn ngữ mặc định (đang dùng giọng đọc `en-US`).
- Với video không có phụ đề: chỉ báo thiếu phụ đề hay dùng dịch vụ nhận dạng tiếng nói (cần API key, có thể phát sinh phí).

## Triển khai dự kiến

GitHub Pages phục vụ giao diện tĩnh. Backend chạy riêng trên Supabase; dữ liệu riêng tư cần chính sách RLS. Không đặt khóa bí mật trong mã frontend. Chỉ tạo project Supabase và bật dịch vụ xử lý video sau khi chốt cách nhận transcript và chi phí phù hợp.
