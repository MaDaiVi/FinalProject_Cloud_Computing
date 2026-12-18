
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
