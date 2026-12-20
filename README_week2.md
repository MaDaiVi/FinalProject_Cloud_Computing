## Minh chứng tuần 2 theo thành viên

- [Nguyễn Đặng Gia Bảo · 10 ảnh](evidences/week2_NguyenDangGiaBao/)
- [Mã Đại Vĩ · 5 ảnh](evidences/week2_MaDaiVi/)


**Tích hợp Amazon CloudWatch Logs**

Trong dự án Classroom Digital Twin, nhóm đã sử dụng Amazon CloudWatch Logs để giám sát hoạt động của AWS Lambda `ProcessClassroomSensorData`.

Khi Python Simulator gửi dữ liệu cảm biến lên AWS IoT Core, IoT Rule sẽ kích hoạt Lambda để xử lý và lưu dữ liệu vào DynamoDB. Trong quá trình này, Lambda ghi lại các thông tin như dữ liệu đầu vào, kết quả lưu dữ liệu và trạng thái thực thi. Những log này được AWS Lambda tự động chuyển đến CloudWatch Logs.

Thông qua CloudWatch, có thể theo dõi dữ liệu cảm biến được tiếp nhận, kiểm tra quá trình xử lý, phát hiện lỗi và quan sát thời gian thực thi cũng như mức sử dụng bộ nhớ của Lambda.

Kết quả kiểm thử thực tế đã xác nhận CloudWatch ghi nhận thành công các hoạt động xử lý dữ liệu từ cảm biến nhiệt độ và độ ẩm.
### CloudWatch Logs – Giám sát hoạt động hệ thống

Trong dự án Classroom Digital Twin, Amazon CloudWatch Logs được sử dụng để theo dõi quá trình thực thi của AWS Lambda, đặc biệt là chức năng `ProcessClassroomSensorData` – chức năng tiếp nhận và lưu dữ liệu cảm biến vào DynamoDB.

**Cơ chế hoạt động**

Hệ thống hiện có hai nguồn log chính:

**1. Log từ Python Simulator (VS Code)**

Simulator chạy trên máy tính cá nhân và sử dụng MQTT để kết nối với AWS IoT Core. Trong quá trình hoạt động, chương trình hiển thị các thông tin như:

```text
[Classroom-Light-01] Đã kết nối AWS IoT Core!
[Classroom-AC-01] Nhận lệnh điều khiển: {'power': 'ON'}
[SENSOR] Nhiệt độ: 29.5 °C | Độ ẩm: 65.2 %
```

Đây là log cục bộ, được hiển thị trực tiếp trên Terminal của VS Code. Các log này không tự động được gửi lên CloudWatch.

**2. Log từ AWS Lambda**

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

**Luồng hoạt động**

1. Python Simulator tạo dữ liệu nhiệt độ và độ ẩm.
2. Dữ liệu được gửi đến AWS IoT Core thông qua MQTT.
3. IoT Rule `SaveClassroomSensorData` kích hoạt Lambda khi nhận được dữ liệu phù hợp.
4. Lambda `ProcessClassroomSensorData` tiếp nhận và xử lý dữ liệu.
5. Dữ liệu cảm biến được lưu vào DynamoDB.
6. Các thông tin về quá trình thực thi Lambda được ghi nhận trên CloudWatch Logs.

**Vai trò của CloudWatch Logs**

- Theo dõi các sự kiện được Lambda tiếp nhận.
- Kiểm tra quá trình xử lý và lưu dữ liệu cảm biến.
- Hỗ trợ phát hiện lỗi trong quá trình thực thi.
- Cung cấp thông tin về thời gian thực thi và mức sử dụng bộ nhớ thông qua các bản ghi REPORT.

**Kết quả kiểm thử**

Đã kiểm tra trực tiếp trên CloudWatch Logs và xác nhận Lambda `ProcessClassroomSensorData` ghi nhận dữ liệu từ cả hai thiết bị cảm biến:

- `Classroom-Temperature-01`: ghi nhận các giá trị nhiệt độ như 29°C và 31.2°C.
- `Classroom-Humidity-01`: ghi nhận các giá trị độ ẩm như 56.1%, 71.6% và 52%.

Các bản ghi `Saved sensor data`, `END RequestId` và `REPORT RequestId` xuất hiện trong CloudWatch, cho thấy Lambda đã thực thi và hoàn tất các lần xử lý được kiểm tra.
## Mô tả evidences đối với mỗi folder của từng bạn:
+ Đối với bạn Gia Bảo trong folder week2_NguyenDangGiaBao: với ảnh 2 kiểm tra thông số hiển thị trên dashboard có đang khớp với ghi log ở vscode ở ảnh 1. Qua tới ảnh 3 và 4 mô tả quá trình tắt mở của đèn đã hoạt động ổn hay chưa khi so với log ở ảnh 5 ghi nhận đèn đã tắt. Qua ảnh 6 và 7 ghi nhận tắt mở đối với máy lạnh khi mở thì màu của máy lạnh hiện màu xanh còn tắt đi thì màu hiện xám và xem kết quả ở log vscode ở ảnh 8. Qua ảnh 9 và 10 thực hiện điều khiển thanh slidebar để xem nhiệt độ có đang khớp với hiển thị trên máy lạnh hay không và phần nhiệt độ khi chỉnh có hiện đúng ở log vscode.
+ Đối với Đại Vĩ: quá trình cài đặt là sử dụng AWS Lambda với execution role LabRole đã được cấp quyền ghi log vào CloudWatch Logs. Khi Lambda ProcessClassroomSensorData được kích hoạt lần đầu, AWS tự động tạo Log Group /aws/lambda/ProcessClassroomSensorData và lưu lại thông tin thực thi. Quy trình kiểm thử gồm khởi chạy `device_simulator.py` trên VS Code và kiểm tra log để xác nhận các thiết bị đang kết nối, gửi dữ liệu. Tiếp theo, truy cập CloudWatch → Log groups → `/aws/lambda/ProcessClassroomSensorData` → Log Stream để kiểm tra các sự kiện thực thi mới nhất. Các log như `Received event` và `Saved sensor data` giúp xác nhận Lambda đã tiếp nhận và xử lý dữ liệu cảm biến. Qua kiểm thử, CloudWatch Logs ghi nhận được hoạt động của Lambda, bao gồm dữ liệu đầu vào và kết quả xử lý. Minh chứng gồm ảnh 1 và 2 là khởi chạy để kết nối AWS IT Core, đăng ký nhận Shadow topics và yêu cầu trạng thái Shadow. Sau khi thành công thì ảnh 2 hiện ra các log ghi nhận dữ liệu đã trả về thành công. Ảnh 3 là vào dịch vụ CloudWatch để truy cập Log stream quan sát được 2 cái log stream với thời gian Last event time là mới nhất như ở ảnh 3. Cuối cùng là truy cập vào từng log stream mới nhất ở ảnh 4 và 5 để ghi nhận 5 thành phần sau: Received Event, Saved sensor data, END RequestID, REPORT RequestID và Start RequestID.
