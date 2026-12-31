# BÁO CÁO TUẦN 2 – CLASSROOM DIGITAL TWIN — Tích hợp Amazon CloudWatch Logs và kiểm thử đồng bộ trạng thái thiết bị trên AWS
Mã Đại Vĩ-24110067: Tích hợp Amazon CloudWatch Logs

Nguyễn Đặng Gia Bảo-24110007: kiểm thử đồng bộ trạng thái thiết bị trên AWS

## 1.Tích hợp Amazon CloudWatch Logs

Trong dự án Classroom Digital Twin, nhóm đã sử dụng Amazon CloudWatch Logs để giám sát hoạt động của AWS Lambda `ProcessClassroomSensorData`.

Khi Python Simulator gửi dữ liệu cảm biến lên AWS IoT Core, IoT Rule sẽ kích hoạt Lambda để xử lý và lưu dữ liệu vào DynamoDB. Trong quá trình này, Lambda ghi lại các thông tin như dữ liệu đầu vào, kết quả lưu dữ liệu và trạng thái thực thi. Những log này được AWS Lambda tự động chuyển đến CloudWatch Logs.

Thông qua CloudWatch, có thể theo dõi dữ liệu cảm biến được tiếp nhận, kiểm tra quá trình xử lý, phát hiện lỗi và quan sát thời gian thực thi cũng như mức sử dụng bộ nhớ của Lambda.

Kết quả kiểm thử thực tế đã xác nhận CloudWatch ghi nhận thành công các hoạt động xử lý dữ liệu từ cảm biến nhiệt độ và độ ẩm.
### 1.1.CloudWatch Logs – Giám sát hoạt động hệ thống

Trong dự án Classroom Digital Twin, Amazon CloudWatch Logs được sử dụng để theo dõi quá trình thực thi của AWS Lambda, đặc biệt là chức năng `ProcessClassroomSensorData` – chức năng tiếp nhận và lưu dữ liệu cảm biến vào DynamoDB.

**Cơ chế hoạt động**: Hệ thống hiện có hai nguồn log chính

**1.1.1.Log từ Python Simulator (VS Code)**

Simulator chạy trên máy tính cá nhân và sử dụng MQTT để kết nối với AWS IoT Core. Trong quá trình hoạt động, chương trình hiển thị các thông tin như:

```text
[Classroom-Light-01] Đã kết nối AWS IoT Core!
[Classroom-AC-01] Nhận lệnh điều khiển: {'power': 'ON'}
[SENSOR] Nhiệt độ: 29.5 °C | Độ ẩm: 65.2 %
```

Đây là log cục bộ, được hiển thị trực tiếp trên Terminal của VS Code. Các log này không tự động được gửi lên CloudWatch.

**1.1.2.Log từ AWS Lambda**

Khi Simulator gửi dữ liệu cảm biến lên AWS IoT Core, IoT Rule `SaveClassroomSensorData` sẽ tiếp nhận dữ liệu phù hợp và kích hoạt Lambda `ProcessClassroomSensorData`.

Trong quá trình xử lý, Lambda ghi lại thông tin thông qua các lệnh logging. AWS Lambda tự động chuyển các log này đến Amazon CloudWatch Logs.

Ví dụ log thực tế:

```text
Received event: {
    "deviceId": "Classroom-Temperature-01",
    "temperature": 29
}

Saved sensor data: {
    "deviceId": "Classroom-Temperature-01",
    "temperature": 29,
    "humidity": null
}
```

### 1.2.Luồng hoạt động

1. Python Simulator tạo dữ liệu nhiệt độ và độ ẩm.
2. Dữ liệu được gửi đến AWS IoT Core thông qua MQTT.
3. IoT Rule `SaveClassroomSensorData` kích hoạt Lambda khi nhận được dữ liệu phù hợp.
4. Lambda `ProcessClassroomSensorData` tiếp nhận và xử lý dữ liệu.
5. Dữ liệu cảm biến được lưu vào DynamoDB.
6. Các thông tin về quá trình thực thi Lambda được ghi nhận trên CloudWatch Logs.

### 1.3.Vai trò của CloudWatch Logs

- Theo dõi các sự kiện được Lambda tiếp nhận.
- Kiểm tra quá trình xử lý và lưu dữ liệu cảm biến.
- Hỗ trợ phát hiện lỗi trong quá trình thực thi.
- Cung cấp thông tin về thời gian thực thi và mức sử dụng bộ nhớ thông qua các bản ghi REPORT.
### 1.4.Kết quả kiểm thử

Đã kiểm tra trực tiếp trên CloudWatch Logs và xác nhận Lambda `ProcessClassroomSensorData` ghi nhận dữ liệu từ cả hai thiết bị cảm biến:

- `Classroom-Temperature-01`: ghi nhận các giá trị nhiệt độ như 29°C và 31.2°C.
- `Classroom-Humidity-01`: ghi nhận các giá trị độ ẩm như 56.1%, 71.6% và 52%.

Các bản ghi `Saved sensor data`, `END RequestId` và `REPORT RequestId` xuất hiện trong CloudWatch, cho thấy Lambda đã thực thi và hoàn tất các lần xử lý được kiểm tra.
## 2.Kiểm thử đồng bộ trạng thái thiết bị trên AWS
## 2.1.Mục tiêu và môi trường thực hành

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

## 2.2.Kết quả kiểm thử và minh chứng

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

## Mô tả evidences đối với mỗi folder của từng bạn:
Folder Evidences_Week2_MaDaiVi gồm 5 ảnh và Folder Evidences_Week2_NguyenDangGiaBao gồm 10 ảnh:
+ Đối với bạn Gia Bảo trong folder week2_NguyenDangGiaBao: với ảnh 2 kiểm tra thông số hiển thị trên dashboard có đang khớp với ghi log ở vscode ở ảnh 1. Qua tới ảnh 3 và 4 mô tả quá trình tắt mở của đèn đã hoạt động ổn hay chưa khi so với log ở ảnh 5 ghi nhận đèn đã tắt. Qua ảnh 6 và 7 ghi nhận tắt mở đối với máy lạnh khi mở thì màu của máy lạnh hiện màu xanh còn tắt đi thì màu hiện xám và xem kết quả ở log vscode ở ảnh 8. Qua ảnh 9 và 10 thực hiện điều khiển thanh slidebar để xem nhiệt độ có đang khớp với hiển thị trên máy lạnh hay không và phần nhiệt độ khi chỉnh có hiện đúng ở log vscode.
+ Đối với Đại Vĩ: quá trình cài đặt là sử dụng AWS Lambda với execution role LabRole đã được cấp quyền ghi log vào CloudWatch Logs. Khi Lambda ProcessClassroomSensorData được kích hoạt lần đầu, AWS tự động tạo Log Group /aws/lambda/ProcessClassroomSensorData và lưu lại thông tin thực thi. Quy trình kiểm thử gồm khởi chạy `device_simulator.py` trên VS Code và kiểm tra log để xác nhận các thiết bị đang kết nối, gửi dữ liệu. Tiếp theo, truy cập CloudWatch → Log groups → `/aws/lambda/ProcessClassroomSensorData` → Log Stream để kiểm tra các sự kiện thực thi mới nhất. Các log như `Received event` và `Saved sensor data` giúp xác nhận Lambda đã tiếp nhận và xử lý dữ liệu cảm biến. Qua kiểm thử, CloudWatch Logs ghi nhận được hoạt động của Lambda, bao gồm dữ liệu đầu vào và kết quả xử lý. Minh chứng gồm ảnh 1 và 2 là khởi chạy để kết nối AWS IT Core, đăng ký nhận Shadow topics và yêu cầu trạng thái Shadow. Sau khi thành công thì ảnh 2 hiện ra các log ghi nhận dữ liệu đã trả về thành công. Ảnh 3 là vào dịch vụ CloudWatch để truy cập Log stream quan sát được 2 cái log stream với thời gian Last event time là mới nhất như ở ảnh 3. Cuối cùng là truy cập vào từng log stream mới nhất ở ảnh 4 và 5 để ghi nhận 5 thành phần sau: Received Event, Saved sensor data, END RequestID, REPORT RequestID và Start RequestID.
