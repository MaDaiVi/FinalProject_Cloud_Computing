# Lambda và kiểm thử tuần 3

Tại thư mục gốc, chạy `python3 -m pip install --target deps awsiotsdk` rồi `PYTHONPATH=deps python3 backend/run.py` trong CloudShell us-east-1. Chỉ chạy khi bốn shadow đang ở trạng thái mặc định và không có tiến trình khác ghi dữ liệu. Script đóng gói app.py vào Lambda dùng LabRole, tạo API IAM, kiểm thử và dọn tài nguyên tạm.

Sau khi build giao diện vào site/ với index.html, app.js và app.css, chạy `python3 backend/site.py` nếu được phép công khai riêng ba tệp này. Dùng Ctrl+C để dọn sớm.
