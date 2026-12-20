# BÁO CÁO TUẦN 3 – CLASSROOM DIGITAL TWIN — Triển khai S3 và kiểm tra kết nối MQTT
Nguyễn Đặng Gia Bảo · 24110007 · Cloud Computing · GVHD Huỳnh Xuân Phụng

## 1. Đưa mô hình lớp học lên S3

Tuần này, em đưa giao diện Three.js lên S3 và kiểm tra cách xử lý lệnh khi điều hòa mất kết nối.

### Website trong phiên thực hành ngày 20/12/2026

Em tạo bucket riêng tại us-east-1, bật Static Website Hosting và chọn index.html làm trang mặc định. Chính sách chỉ cho phép đọc ba tệp giao diện. Em giữ nguyên cấu hình bảo mật cấp tài khoản. Bucket mang hai nhãn Project = ClassroomDigitalTwin và Owner = 24110007.

http://classroom-demo-d3690992fb27.s3-website-us-east-1.amazonaws.com/

https://classroom-demo-d3690992fb27.s3.us-east-1.amazonaws.com/index.html

Lúc 19 giờ 17 phút 18 giây theo giờ Việt Nam, CloudShell nhận HTTP 200 cho index.html, app.js và app.css qua địa chỉ đầu tiên. Nội dung từng tệp khớp với bản đã tải lên. Trình duyệt chặn địa chỉ HTTP nên em dùng địa chỉ HTTPS của cùng bộ tệp để mở mô hình và chụp ảnh.

![Giao diện cool](evidence/week3/cool.jpg)

Hình 1. Giao diện S3 ở chế độ Cool. Dòng Demo cho biết giao diện đang dùng dữ liệu mẫu.

### Phạm vi của bản công khai

Bản S3 dùng dữ liệu mẫu. Em kiểm tra API có chữ ký và MQTT riêng trên CloudShell. Tuần 4 cần đo toàn bộ luồng từ thao tác trên web đến phản hồi MQTT.

## 2. Khi điều hòa mất kết nối

### Cách giao diện xử lý lệnh mới

Trước đây, nếu reported chưa có dữ liệu, giao diện có thể dùng desired để vẽ mô hình. Khi đó, máy lạnh có thể đổi màu dù thiết bị chưa nhận lệnh. Trong bản mới, mô hình lấy trạng thái từ reported. Nếu giá trị yêu cầu còn khác, giao diện giữ nguyên chế độ cũ, khóa các nút điều hòa và hiện thông báo chờ.

![Giao diện pending](evidence/week3/pending.jpg)

Hình 2. Khi chọn Dry trong lúc ngắt mô phỏng, mô hình vẫn giữ Cool và chờ xác nhận.

|Chế độ|Dấu hiệu trên mô hình|Kết quả kiểm tra giao diện|
|---|---|---|
|Cool|Luồng gió màu xanh dương|Màn hình hiển thị Cool và nhiệt độ đặt 24 °C.|
|Dry|Luồng gió màu cam, di chuyển chậm hơn|Sau khi kết nối lại, trạng thái đổi từ chờ sang Dry.|
|Fan|Luồng gió xanh lá, tốc độ cao hơn|Thanh nhiệt độ bị khóa. Giá trị đặt được thay bằng dấu gạch ngang.|

### Cách kiểm tra lại

Từ Cool, chọn Ngắt mô phỏng rồi đổi sang Dry. Trước khi kết nối lại, kiểm tra thông báo chờ và màu trên mô hình. Sau khi khôi phục kết nối, thử Fan và kiểm tra thanh nhiệt độ. Bốn ảnh gốc nằm trong evidence/week3, gồm cool.jpg, pending.jpg, dry.jpg và fan.jpg.

## 3. Kiểm thử MQTT và theo dõi trên CloudWatch

### Luồng kiểm thử trên AWS Learner Lab

Em tách hàm Lambda đã dùng ở tuần 2 thành backend/app.py. Khi chạy, backend/run.py đóng gói chính tệp này, tạo Lambda dùng LabRole và HTTP API yêu cầu chữ ký IAM. Thiết bị mô phỏng dùng MQTT qua WebSocket để đọc và cập nhật named shadow deviceState của Classroom-AC-01.

|Bước kiểm tra|Kết quả ghi trong mqtt.log|
|---|---|
|Ngắt kết nối MQTT|Sau khi ngắt, em gửi lệnh bật Cool ở 24 °C. Sau 3 giây, desired đã có lệnh, reported vẫn là giá trị mặc định và delta còn đủ ba trường.|
|Kết nối lại|Thiết bị đăng ký nhận phản hồi rồi gửi yêu cầu get để lấy lệnh còn chờ. Sau khi thiết bị ghi reported, delta biến mất ở phiên bản 6.|
|Đổi chế độ trực tuyến|Thiết bị nhận delta qua MQTT. Dry được xác nhận ở phiên bản 8, Fan ở phiên bản 10.|
|Kiểm tra quyền và dữ liệu|GET ẩn danh trả 403. Lệnh đặt 40 °C trả 400. Hai mẫu 27,5 °C và 62% đọc lại đúng từ DynamoDB.|

### Đối chiếu log và dọn tài nguyên

Trong nhóm /aws/lambda/ClassroomW3-5648f958, yêu cầu GET điều hòa có RequestId 7cc496c7-566e-4773-9723-ff1bd7aac3c8. Có thể tìm cùng mã trong mqtt.log và cloudwatch.json. Nhật ký dùng UTC, chậm hơn giờ Việt Nam 7 giờ.

Em khôi phục ba shadow đã thay đổi và gửi yêu cầu xóa API, Lambda, bảng DynamoDB cùng tệp thử. Bucket website đã được xóa lúc 19 giờ 19 phút 48 giây nên hai URL chỉ có giá trị đối chiếu. Nhóm log được xóa sau khi xuất dữ liệu. Lab hiển thị 0/50 USD, chi phí cuối kỳ cần kiểm tra lại.

### Các commit trên nhánh NguyenDangGiaBao_24110007

[be261ea](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/be261eafc14cd158d7b8807dbe5a2ff596bffb3d) — Mã Lambda, triển khai S3 và thử kết nối lại MQTT.

[3af18f2](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/3af18f22a7d9d70a2d0a49223af728b098e3ddf3) — Hiệu ứng ba chế độ và xử lý trạng thái chờ.

[b6fe6e1](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/b6fe6e13281e99b83d8022496dc26a6b46d4e1e4) — Bốn ảnh giao diện và ba tệp log gốc.

[2868284](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/28682846a1b43c657d76d9cc36864e6791099df8) — Mười ảnh của Nguyễn Đặng Gia Bảo trong week2_NguyenDangGiaBao.

[55808b4](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/55808b4e6bd60ba8805c54ec3e2d6b9875be11ae) — Năm ảnh của Mã Đại Vĩ trong week2_MaDaiVi.

AI hỗ trợ chỉnh mã, thao tác AWS, kiểm tra log và soạn báo cáo. Nhật ký giờ làm và phân công do nhóm tổng hợp riêng.