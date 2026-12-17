# Listen Lab — luyện dictation

Ứng dụng web tĩnh để luyện nghe chép chính tả theo từng câu. Bản hiện tại chạy trên trình duyệt, không cần cài package.

## Chạy trên máy

Mở `index.html` trong trình duyệt, hoặc chạy một web server tĩnh trong thư mục này, ví dụ:

```powershell
python -m http.server 5173
```

Sau đó mở `http://localhost:5173`.

## Đưa lên GitHub Pages

Đẩy các file trong thư mục này lên repository GitHub, rồi vào **Settings → Pages**. Chọn nhánh chứa mã nguồn và thư mục gốc (`/root`). Không cần bước build.

## Tính năng có trong bản đầu

- Nhập link YouTube để xem video nhúng; hoặc chọn video trên thiết bị để xem trước cục bộ.
- Dán bản chép lời để tự tách thành từng câu.
- Nhập đáp án, kiểm tra màu từng từ, bật/tắt gợi ý.
- Nghe câu qua giọng đọc tổng hợp có sẵn trong trình duyệt.
- Chuyển câu trước/sau, chọn câu từ danh sách, hiện/ẩn đáp án và theo dõi tiến độ trong phiên hiện tại.

## Giới hạn cần biết

Bản đầu chưa tự lấy phụ đề hay nhận dạng giọng nói từ video. YouTube chỉ được nhúng để xem; video tải lên chỉ được xem trước trên thiết bị và không được gửi lên máy chủ. Bản chép lời hiện được dán thủ công. Nút phát lại đang dùng giọng đọc tổng hợp của trình duyệt, chưa phát đúng đoạn âm thanh gốc tương ứng với câu.

Để tự tạo câu từ nội dung video và phát lại đúng câu, cần chọn cách lấy phụ đề/nhận dạng giọng nói, lưu video an toàn, rồi nối backend (ví dụ Supabase Storage và Edge Function). Chưa có project Supabase được tạo hoặc cấu hình trong workspace.
