# Báo cáo tiến độ tuần 1

**Đề tài** — A Classroom Digital Twin: Device Shadow and 3D Visualization  
**Học phần** — Cloud Computing, HK1 2026–2027  
**GVHD** — Huỳnh Xuân Phụng  
**Ngày thực hành có minh chứng** — 10/12/2026

## 1. Mục tiêu và phạm vi tuần 1

Đề tài của nhóm em là dựng một phòng học 3D, trong đó đèn và máy điều hòa có thể điều khiển từ web, còn nhiệt độ và độ ẩm được cập nhật từ hai cảm biến mô phỏng. Trong tuần đầu, em đọc README và mã nguồn của nhóm để hiểu từng phần trao đổi dữ liệu với nhau như thế nào. Sau đó em mở Learner Lab của mình, kiểm tra Region và tạo thử bucket S3 để chuẩn bị cho phần web. Báo cáo này ghi tiến độ trên Lab cá nhân đến ngày 10/12/2026. README và mã trong repo là tài liệu thiết kế dùng chung của nhóm.

Điều em cần nắm rõ trước khi chạy hệ thống là sự khác nhau giữa **lệnh người dùng vừa gửi** và **trạng thái thiết bị đã xác nhận**. Nếu người dùng bấm bật đèn trong lúc bộ mô phỏng đang tắt, hệ thống có thể lưu yêu cầu bật nhưng vẫn phải đợi thiết bị phản hồi. Đây là lý do nhóm dùng Device Shadow và cũng là tình huống em muốn kiểm tra khi chạy bộ mô phỏng.

## 2. Kiến trúc dự kiến

```mermaid
flowchart LR
    S3[Amazon S3] -.->|Triển khai ở tuần tích hợp| Web[Web Three.js]
    Web <-->|GET và PUT| API[API Gateway]
    API <--> Control[Lambda ClassroomDeviceAPI]
    Control <-->|Đọc shadow và ghi desired| IoT[IoT Core và Device Shadow]
    IoT <-->|MQTT qua TLS| Sim[Bộ mô phỏng Python]
    IoT --> Rule[IoT Rule SaveClassroomSensorData]
    Rule --> Sensor[Lambda ProcessClassroomSensorData]
    Sensor --> DB[(DynamoDB ClassroomSensorHistory)]
```

Khi người dùng bật đèn, API ghi `desired.power = "ON"`. Bộ mô phỏng nhận `delta` nếu trạng thái yêu cầu khác trạng thái hiện tại, sau đó gửi `reported.power = "ON"`. Theo thiết kế, web đọc trạng thái `reported` để cập nhật mô hình 3D sau khi thiết bị xác nhận. Khi kiểm thử ở tuần 2, em sẽ dùng tài liệu shadow và log MQTT để đối chiếu việc thiết bị nhận và thực hiện lệnh. Với cảm biến, IoT Rule chuyển dữ liệu đến Lambda để lưu lịch sử vào DynamoDB.

| Thing | Named shadow | Trường trạng thái |
| --- | --- | --- |
| `Classroom-Light-01` | `deviceState` | `power`, `brightness` |
| `Classroom-AC-01` | `deviceState` | `power`, `temperature`, `mode` |
| `Classroom-Temperature-01` | `deviceState` | `temperature` |
| `Classroom-Humidity-01` | `deviceState` | `humidity` |

Tham chiếu [README](README.md), [cấu hình bộ mô phỏng](simulator/device_simulator.py), [cấu hình MQTT](simulator/mqtt_client.py) và [dashboard](frontend/src/dashboard.js).

### Phạm vi triển khai trên Learner Lab

Kiến trúc dùng IoT Core, Lambda, API Gateway, DynamoDB và S3. Bộ mô phỏng Python dự kiến chạy trên máy cá nhân, nên thiết kế hiện tại không cần máy EC2 hay VPC riêng. Các Lambda sẽ dùng quyền `LabRole` được cấp trong Learner Lab nếu cấu hình của lớp hỗ trợ. Mỗi buổi, nhóm lưu minh chứng trước khi dọn tài nguyên và kết thúc phiên.

## 3. Thao tác trên AWS Learner Lab

### 3.1. Kiểm tra tài khoản và Region

Ngày 10/12/2026, em mở AWS Console từ Learner Lab và kiểm tra Region ở thanh trên cùng. Console hiển thị **US East (N. Virginia), mã `us-east-1`**. Em dùng Region này vì cấu hình IoT Core trong mã nhóm cũng đặt ở `us-east-1`. Ảnh 01 ghi lại Region và Account ID của phiên thực hành để khi đối chiếu kết quả có thể xác định đúng môi trường AWS.

### 3.2. Tạo bucket S3 và khai báo tag

Trong Amazon S3, em chọn **Create bucket**, đặt tên `classroom-twin-w1` và khai báo hai tag trên form tạo. Tag `Project=ClassroomDigitalTwin` giúp nhận diện tài nguyên của đề tài. Tag `Owner` ghi mã sinh viên của người thực hiện. Ảnh 02 lưu lại hai giá trị em đã nhập. Để xác nhận chúng đã được lưu, cần bổ sung ảnh mục Tags trong trang chi tiết của bucket.

Sau khi em gửi form, Console hiển thị thông báo tạo bucket thành công. Em mở tab **Objects** và thấy số lượng đối tượng là **0**, như trong Ảnh 03. Kết quả của bước này là có bucket S3 cho phần nền tảng. Khi đến tuần tích hợp, nhóm sẽ build frontend, đưa các tệp đã build lên S3 và kiểm tra trình duyệt có gọi được API từ địa chỉ web triển khai hay không.

### 3.3. Kiểm kê tài nguyên IoT Core

Em đối chiếu tên của bốn Thing với mã bộ mô phỏng vì tên Thing được dùng để tạo đường dẫn topic MQTT. Trong cấu hình của nhóm, bốn Thing dùng cùng tên shadow `deviceState`. Shadow vẫn thuộc riêng từng Thing, nên dữ liệu nhiệt độ và độ ẩm nằm ở hai Thing tương ứng.

Với mỗi Thing, quy trình dự kiến là tạo named shadow, chọn **Auto-generate** để cấp chứng chỉ riêng, rồi gắn IoT policy cho các thao tác MQTT cần thiết. Chứng chỉ xác thực thiết bị khi kết nối. Policy quy định thiết bị được phép thực hiện thao tác nào trên các topic tương ứng. Trong lần kiểm tra bổ sung trên AWS Console, danh sách Things hiển thị đủ bốn thiết bị ở mục 2. Tab Device Shadows của từng Thing hiển thị một named shadow `deviceState`, và tab Certificates hiển thị một chứng chỉ gắn kèm cho mỗi Thing. Ảnh 04–06 ghi lại danh sách Things và các tab của đèn làm minh chứng. Sau đó, em đã xác minh AWS Console hiển thị policy `ClassroomTwin-DeviceShadow` trên cả bốn chứng chỉ. Policy giới hạn kết nối vào client ID của Thing được gắn với chứng chỉ và cấp quyền đọc, cập nhật named shadow `deviceState` qua các topic MQTT tương ứng. Kết quả chạy MQTT cần được kiểm tra bằng bộ mô phỏng và lưu log riêng.

## 4. Minh chứng và nhật ký tuần 1

| Ảnh | Mốc theo tên ảnh | Nội dung có thể đối chiếu |
| --- | --- | --- |
| 01 | 10/12/2026 12:20:05 | Region và Account ID trên AWS Console |
| 02 | 10/12/2026 12:23:28 | Hai tag được nhập trên form tạo S3 |
| 03 | 10/12/2026 12:24:17 | Thông báo tạo bucket thành công và 0 object |

Ảnh gốc có thông tin tài khoản hoặc sinh viên được lưu riêng để nộp cho giảng viên. Sơ đồ và bảng cấu hình nằm trong báo cáo này. Các liên kết mã nguồn ở mục 2 trỏ tới các tệp tương ứng trên cùng nhánh Git. Giờ trong bảng lấy theo tên ảnh. Nhật ký làm việc cần ghi giờ thực tế của từng thành viên.

| Ngày | Người thực hiện | Công việc và kết quả | Thời lượng thực tế |
| --- | --- | --- | --- |
| 10/12/2026 | Người thực hành trên Lab cá nhân | Xác nhận Region, khai báo tag và tạo bucket S3. Xem Ảnh 01–03. | Chờ bổ sung từ nhật ký |

Khi tổng hợp nhật ký tuần, nhóm sẽ cộng giờ riêng cho mỗi người để đối chiếu yêu cầu tối thiểu 8 giờ/người. Tại thời điểm chốt bản này, kết quả dọn tài nguyên và chi phí Lab đang chờ minh chứng. Chi phí cuối đợt sẽ được ghi theo số thực tế trong Learner Lab. Nhóm dùng AI để tham khảo thao tác AWS, đối chiếu cấu hình và hỗ trợ diễn đạt báo cáo.

## 5. Kết quả và bước tiếp theo

Tuần 1 đã có sơ đồ kiến trúc, bảng cấu hình thiết bị theo mã nhóm và minh chứng tạo bucket S3 trên Learner Lab. Em đã đối chiếu trên Console đủ bốn Thing, bốn named shadow, một chứng chỉ trên mỗi Thing và xác nhận policy `ClassroomTwin-DeviceShadow` đã gắn vào cả bốn chứng chỉ. Ca kết nối và điều khiển thiết bị sẽ cần log chạy thực tế.

Ca kiểm thử đầu tiên ở tuần 2 là bật đèn. Em sẽ ghi thời điểm gửi `desired`, kiểm tra bộ mô phỏng có nhận `delta` hay không và đối chiếu lúc `reported` được cập nhật trên shadow. Với luồng cảm biến, em sẽ đối chiếu một số đo trong log mô phỏng với bản ghi có cùng thiết bị và thời điểm trong DynamoDB. Hai ca này cho phép kiểm tra riêng đường điều khiển thiết bị và đường lưu dữ liệu cảm biến trước khi ghép giao diện 3D.
