# Báo cáo tiến độ tuần 1

**Đề tài** — A Classroom Digital Twin: Device Shadow and 3D Visualization  
**Học phần** — Cloud Computing, HK1 2026–2027  
**GVHD** — Huỳnh Xuân Phụng  
**Ngày thực hành có minh chứng** — 10/12/2026

## 1. Mục tiêu

Xác định kiến trúc bản sao số của phòng học, đối chiếu tên thiết bị và dữ liệu với mã nguồn nhóm, kiểm tra môi trường AWS Academy Learner Lab và tạo bucket S3 để chuẩn bị triển khai frontend.

## 2. Kiến trúc dự kiến

```mermaid
flowchart LR
    S3[Amazon S3] -.-> Web[Web Three.js]
    Web <-->|GET và PUT| API[API Gateway]
    API <--> Control[Lambda ClassroomDeviceAPI]
    Control <-->|Đọc shadow và ghi desired| IoT[IoT Core và Device Shadow]
    IoT <-->|MQTT qua TLS| Sim[Bộ mô phỏng Python]
    IoT --> Rule[IoT Rule SaveClassroomSensorData]
    Rule --> Sensor[Lambda ProcessClassroomSensorData]
    Sensor --> DB[(DynamoDB ClassroomSensorHistory)]
```

Khi người dùng bật đèn, API ghi `desired.power = "ON"`. Bộ mô phỏng nhận `delta` nếu trạng thái yêu cầu khác trạng thái hiện tại, sau đó gửi `reported.power = "ON"`. Web đọc lại shadow để cập nhật mô hình 3D. Với cảm biến, IoT Rule chuyển dữ liệu đến Lambda để lưu lịch sử vào DynamoDB.

| Thing | Named shadow | Trường trạng thái |
| --- | --- | --- |
| `Classroom-Light-01` | `deviceState` | `power`, `brightness` |
| `Classroom-AC-01` | `deviceState` | `power`, `temperature`, `mode` |
| `Classroom-Temperature-01` | `deviceState` | `temperature` |
| `Classroom-Humidity-01` | `deviceState` | `humidity` |

Tham chiếu [README](README.md), [cấu hình bộ mô phỏng](simulator/device_simulator.py), [cấu hình MQTT](simulator/mqtt_client.py) và [dashboard](frontend/src/dashboard.js).

## 3. Thực hành AWS Learner Lab

1. **Mở Console và xác nhận Region.** Phiên thực hành ngày 10/12/2026 hiển thị US East (N. Virginia), mã `us-east-1`. Ảnh 01 ghi nhận Region và Account ID.
2. **Khai báo tag S3.** Trên form tạo bucket, nhập `Project=ClassroomDigitalTwin` và `Owner` theo mã sinh viên. Ảnh 02 ghi lại hai trường trước khi tạo. Cần bổ sung ảnh trang chi tiết để xác nhận giá trị đã lưu.
3. **Xác nhận tạo bucket.** AWS Console báo tạo thành công `classroom-twin-w1`. Tab Objects hiển thị 0 object tại thời điểm chụp. Phần triển khai web trên S3 nằm trong kế hoạch tích hợp.
4. **Chuẩn bị đăng ký thiết bị.** Theo cấu hình dùng chung, đăng ký bốn Thing, chọn named shadow `deviceState` và tạo một chứng chỉ X.509 riêng cho mỗi Thing bằng tùy chọn Auto-generate. Kết quả trên Lab cá nhân sẽ được cập nhật khi có ảnh tab Things, Shadows và Certificates. Kiểm thử MQTT cần thêm log chạy bộ mô phỏng.

## 4. Minh chứng và nhật ký

| Minh chứng | Thời điểm theo tên ảnh | Nội dung |
| --- | --- | --- |
| Ảnh 01 | 10/12/2026 12:20:05 | Account ID và Region trên Console |
| Ảnh 02 | 10/12/2026 12:23:28 | Trường Project và Owner trên form S3 |
| Ảnh 03 | 10/12/2026 12:24:17 | Tạo bucket thành công, 0 object |

Ảnh gốc giữ để nộp riêng cho giảng viên vì có thông tin tài khoản hoặc sinh viên. Các mốc trên là thời điểm theo tên ảnh. Nhật ký cần bổ sung giờ bắt đầu, giờ kết thúc, công việc và số giờ thực tế của từng thành viên để đối chiếu yêu cầu tối thiểu 8 giờ/người/tuần. Bổ sung kết quả dọn tài nguyên sau buổi cùng chi phí Lab quan sát được khi có minh chứng.

AI hỗ trợ đối chiếu README, hướng dẫn thao tác AWS và soạn báo cáo. Kết quả thực hành trên Lab được ghi theo ảnh và log của phiên thực hiện.

## 5. Mốc tuần 2

Xác minh bốn Thing, named shadow, chứng chỉ và IoT policy trên Lab. Chạy bộ mô phỏng, ghi lại một lượt điều khiển đèn từ `desired` qua `delta` đến `reported`, rồi kiểm tra số đo từ cảm biến xuất hiện trong DynamoDB. Lưu ảnh hoặc log có mốc thời gian cho từng ca kiểm thử.
