# BÁO CÁO TUẦN 2 – CLASSROOM DIGITAL TWIN — Kiểm thử đồng bộ trạng thái thiết bị trên AWS
Nguyễn Đặng Gia Bảo · 24110007 · Cloud Computing · GVHD Huỳnh Xuân Phụng

## 1. Mục tiêu và môi trường thực hành

Ở tuần 1, bốn thiết bị đã có mặt trong AWS IoT Core. Khi đọc lại từng shadow, em thấy cả bốn chỉ có giá trị mặc định welcome. Vì vậy, câu hỏi cần kiểm tra trong tuần này là làm sao biết thiết bị đã thực hiện lệnh khi API vừa trả về thành công.

Em dùng CloudShell để gửi lệnh, mô phỏng phản hồi của thiết bị và đọc lại kết quả. Phiên kiểm thử diễn ra từ 11 giờ 19 phút 56 giây đến 11 giờ 20 phút 20 giây ngày 18/12/2026 theo giờ Việt Nam. Nhật ký gốc dùng giờ UTC.

|Thành phần|Cấu hình trong lần chạy|
|---|---|
|AWS Learner Lab|Tài khoản 923441810848, vùng us-east-1. Lambda dùng LabRole có sẵn.|
|Nhãn tài nguyên|Project = ClassroomDigitalTwin, Owner = 24110007.|
|AWS IoT Core|Mỗi Thing có một named shadow tên deviceState. Tên Thing xác định thiết bị cần đọc hoặc điều khiển.|
|API Gateway và Lambda|HTTP API chuyển yêu cầu GET và PUT trên /devices/{deviceId} đến Lambda để đọc hoặc cập nhật shadow.|
|S3 và DynamoDB|Bucket classroom-twin-w1 lưu tệp mô tả thử nghiệm. Bảng ClassroomW2-61735928 lưu lịch sử cảm biến.|

### Cách xác định thiết bị đã thực hiện lệnh

Ví dụ, khi bật đèn ở độ sáng 70%, Lambda ghi lệnh vào desired. Lúc này, GET đã trả về mã 200 nhưng phần delta vẫn chứa lệnh bật đèn. Nếu giao diện lập tức hiển thị đèn sáng, người dùng có thể hiểu nhầm rằng thiết bị đã phản hồi.

Chương trình mô phỏng tiếp tục ghi trạng thái đã thực hiện vào reported. Em đọc lại shadow và kiểm tra hai điều kiện cùng lúc. Các trường vừa gửi phải khớp với reported và phần chênh lệch delta phải biến mất. Đây là thời điểm kết thúc phép đo.

## 2. Kết quả kiểm thử và minh chứng

### Điều khiển thiết bị và đọc cảm biến

|Thiết bị|Dữ liệu gửi thử|Kết quả đọc lại|
|---|---|---|
|Đèn|Bật, độ sáng 70%|Có delta ở phiên bản 2. Đồng bộ ở phiên bản 3 sau 368 ms.|
|Điều hòa|Bật chế độ làm mát, đặt 24 °C|Có delta ở phiên bản 2. Đồng bộ ở phiên bản 3 sau 350 ms.|
|Nhiệt độ|27,5 °C rồi 28,5 °C|Hai mẫu khớp với dữ liệu đọc lại ở phiên bản 2 và 3.|
|Độ ẩm|62% rồi 63%|Hai mẫu khớp với dữ liệu đọc lại ở phiên bản 2 và 3.|

Mỗi thiết bị điều khiển được đo một lần. Thời gian trên bao gồm các lần gọi API, bước mô phỏng xác nhận qua HTTPS và lần đọc lại cuối cùng. Chưa đủ mẫu để kết luận điều hòa phản hồi nhanh hơn đèn.

Với cảm biến, shadow cho biết giá trị mới nhất. DynamoDB lưu riêng từng mẫu theo mã thiết bị và phiên bản. Chẳng hạn, sau khi nhiệt độ tăng lên 28,5 °C, mẫu 27,5 °C vẫn có thể được tra theo phiên bản trước đó.

### Kiểm tra quyền truy cập và dữ liệu đầu vào

Cùng một yêu cầu đọc đèn, API trả 200 khi có chữ ký AWS và 403 khi gửi ẩn danh. Lệnh đặt điều hòa ở 40 °C có chữ ký nhưng bị từ chối với mã 400 vì vượt khoảng 16–30 °C do chương trình quy định. Tệp manifest.json trên S3 cũng được ghi và đọc lại thành công.

### Kết thúc phiên và hướng làm tiếp

Log ghi nhận cả bốn shadow đã khôi phục dữ liệu ban đầu, số phiên bản vẫn tăng. AWS đã nhận yêu cầu xóa API, Lambda, bảng thử và tệp S3. Learner Lab hiển thị 0 USD trên hạn mức 50 USD khi kết thúc phiên. Chi phí cuối kỳ cần đối chiếu lại.

Tuần 3 sẽ kiểm tra luồng từ Three.js đến thiết bị mô phỏng qua MQTT, nhất là khi thiết bị mất kết nối. Giao diện cần giữ trạng thái chờ cho đến khi nhận được xác nhận. Phiên này mới kiểm tra phía AWS bằng Python qua HTTPS.

### Mã nguồn và nhật ký ngày 18/12/2026

[f9e9ac2](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/f9e9ac211ebc6e704a5a363b78df6f9ec80ef0cd) — Hướng dẫn chạy và mã SHA-256 của log trong evidence/week2.

[9fa4dc7](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/9fa4dc76ab978cfcebc27ef6173faeae27b11652) — Mã kiểm thử check.py và nhật ký CloudShell aws.txt.

AI hỗ trợ viết mã, thao tác trên AWS, đối chiếu log và soạn báo cáo. Vĩ tổng hợp giờ làm và phân công trong báo cáo nhóm.