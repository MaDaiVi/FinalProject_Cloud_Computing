# A Classroom Digital Twin: Device Shadow and 3D Visualization

<p align="center">
  <strong>Cloud Computing – Final Project</strong><br>
  A 3D Digital Twin Classroom powered by AWS IoT Core
</p>

---

## 1. Thông tin dự án

| Thông tin | Nội dung |
|---|---|
| Tên dự án | A Classroom Digital Twin: Device Shadow and 3D Visualization |
| Môn học | Cloud Computing |
| Giảng viên hướng dẫn | TS. Huỳnh Xuân Phụng |
| Hình thức thực hiện | Nhóm 2 sinh viên |
| Nền tảng Cloud | Amazon Web Services (AWS) |
| AWS Region | US East (N. Virginia) – `us-east-1` |
| Thời gian thực hiện | 4 tuần |
| Sinh viên thực hiện | Mã Đại Vĩ – 24110067 |
| Sinh viên thực hiện | Nguyễn Đặng Gia Bảo – 24110007 |

## 2. Giới thiệu dự án

### 2.1. Tổng quan

Classroom Digital Twin là dự án xây dựng mô hình Digital Twin cho một phòng học. Hệ thống kết hợp giữa thiết bị IoT mô phỏng, nền tảng AWS Cloud và giao diện web 3D để người dùng có thể theo dõi cũng như điều khiển các thiết bị trong phòng học.

Trong dự án, phòng học được mô phỏng với bốn thiết bị chính:

- Hệ thống đèn chiếu sáng.
- Máy điều hòa không khí.
- Cảm biến nhiệt độ.
- Cảm biến độ ẩm.

Các thiết bị được quản lý thông qua AWS IoT Core và AWS IoT Device Shadow. Người dùng có thể quan sát trạng thái thiết bị, theo dõi thông số môi trường và thực hiện các thao tác điều khiển từ giao diện web được xây dựng bằng Three.js.

Thay vì sử dụng phần cứng IoT thực tế, nhóm xây dựng Python Device Simulator để mô phỏng hoạt động của bốn thiết bị. Simulator kết nối đến AWS IoT Core thông qua MQTT over TLS, nhận lệnh điều khiển và gửi trạng thái phản hồi về AWS.

Frontend được triển khai trên Amazon S3 Static Website Hosting. Các yêu cầu điều khiển được chuyển qua Amazon API Gateway và AWS Lambda, trong khi dữ liệu cảm biến được lưu trữ trong Amazon DynamoDB.

### 2.2. Mục tiêu dự án

Dự án hướng đến các mục tiêu chính:

1. Xây dựng hệ thống IoT trên nền tảng AWS.
2. Tạo và quản lý AWS IoT Things cho các thiết bị trong phòng học.
3. Sử dụng Named Device Shadow để quản lý trạng thái `desired` và `reported`.
4. Xây dựng Python Simulator mô phỏng hoạt động của thiết bị và cảm biến.
5. Sử dụng MQTT over TLS để trao đổi dữ liệu giữa Simulator và AWS IoT Core.
6. Sử dụng AWS Lambda để xử lý dữ liệu cảm biến và yêu cầu điều khiển.
7. Xây dựng API bằng Amazon API Gateway để kết nối frontend với AWS.
8. Lưu lịch sử dữ liệu cảm biến bằng Amazon DynamoDB.
9. Theo dõi hoạt động hệ thống thông qua Amazon CloudWatch Logs.
10. Xây dựng giao diện Digital Twin 3D bằng Three.js.
11. Triển khai website lên Amazon S3 Static Website Hosting.
12. Kiểm thử khả năng đồng bộ trạng thái, xử lý mất kết nối, xác thực API và hoạt động End-to-End.

### 2.3. Phạm vi thực hiện

Trong phạm vi dự án, nhóm tập trung vào việc mô phỏng và kiểm thử kiến trúc IoT Cloud hoàn chỉnh.

Các thiết bị được mô phỏng bằng Python, không sử dụng phần cứng IoT thực tế. Hệ thống tập trung vào việc trao đổi dữ liệu giữa thiết bị mô phỏng và AWS, quản lý trạng thái bằng Device Shadow và hiển thị kết quả trên giao diện 3D.

---

## 3. Kiến trúc hệ thống

### 3.1. Sơ đồ kiến trúc tổng thể

```mermaid
flowchart TB
    subgraph LOCAL["LOCAL ENVIRONMENT"]
        SIM["Python Device Simulator"]
        WEB["Three.js Web Application"]
    end

    subgraph AWS["AWS CLOUD - us-east-1"]
        S3["Amazon S3<br/>Static Website Hosting"]
        API["Amazon API Gateway<br/>ClassroomDigitalTwinAPI"]
        LAMBDA1["AWS Lambda<br/>ClassroomDeviceAPI"]
        LAMBDA2["AWS Lambda<br/>ProcessClassroomSensorData"]
        IOT["AWS IoT Core"]
        SHADOW["AWS IoT Device Shadow<br/>Named Shadow: deviceState"]
        RULE["AWS IoT Rule<br/>SaveClassroomSensorData"]
        DB[("Amazon DynamoDB<br/>ClassroomSensorHistory")]
        CW["Amazon CloudWatch Logs"]
    end

    S3 --> WEB
    WEB <-->|HTTP GET / PUT| API
    API --> LAMBDA1
    LAMBDA1 <-->|Read / Update Shadow| SHADOW

    SIM <-->|MQTT over TLS| IOT
    IOT <--> SHADOW
    IOT --> RULE
    RULE --> LAMBDA2
    LAMBDA2 --> DB

    LAMBDA1 --> CW
    LAMBDA2 --> CW
```

### 3.2. Các thành phần chính

| Thành phần | Vai trò |
|---|---|
| Python Device Simulator | Mô phỏng hoạt động của bốn thiết bị IoT |
| AWS IoT Core | Quản lý kết nối và trao đổi dữ liệu MQTT |
| AWS IoT Device Shadow | Lưu trạng thái mong muốn và trạng thái thực tế của thiết bị |
| AWS IoT Rule | Nhận dữ liệu cập nhật từ Device Shadow và kích hoạt Lambda |
| AWS Lambda | Xử lý yêu cầu điều khiển và dữ liệu cảm biến |
| Amazon API Gateway | Cung cấp HTTP API cho frontend |
| Amazon DynamoDB | Lưu lịch sử dữ liệu cảm biến |
| Amazon S3 | Lưu trữ và triển khai website |
| Amazon CloudWatch | Ghi nhận log và theo dõi hoạt động Lambda |
| Three.js | Xây dựng mô hình phòng học 3D |

### 3.3. Luồng thu thập dữ liệu cảm biến

Quá trình thu thập dữ liệu nhiệt độ và độ ẩm được thực hiện như sau:

1. Python Simulator tạo dữ liệu cảm biến theo chu kỳ 30 giây.
2. Simulator gửi dữ liệu thông qua MQTT đến AWS IoT Core.
3. Thiết bị cập nhật trạng thái `reported` trong Device Shadow.
4. AWS IoT Rule `SaveClassroomSensorData` nhận thông tin cập nhật phù hợp.
5. IoT Rule kích hoạt Lambda `ProcessClassroomSensorData`.
6. Lambda xử lý dữ liệu, tạo timestamp và lưu bản ghi vào DynamoDB `ClassroomSensorHistory`.
7. CloudWatch Logs ghi lại quá trình thực thi Lambda.

Nhờ đó, dữ liệu cảm biến không chỉ được hiển thị trên Dashboard mà còn được lưu lại để phục vụ việc kiểm tra và theo dõi.

### 3.4. Luồng điều khiển thiết bị

Luồng điều khiển đèn và điều hòa hoạt động theo cơ chế Device Shadow:

1. Người dùng thao tác trên Dashboard.
2. Frontend gửi HTTP PUT đến API Gateway.
3. API Gateway chuyển yêu cầu đến Lambda `ClassroomDeviceAPI`.
4. Lambda cập nhật trạng thái `desired` trong Named Shadow.
5. AWS IoT Core phát sinh thông báo `delta` nếu `desired` khác `reported`.
6. Python Simulator nhận thông báo delta thông qua MQTT.
7. Simulator xử lý lệnh và gửi trạng thái mới vào `reported`.
8. Frontend đọc lại trạng thái Shadow.
9. Khi `desired` và `reported` khớp nhau, giao diện xác nhận lệnh đã được thực hiện và cập nhật mô hình 3D.

Một điểm quan trọng là API trả về HTTP 200 chỉ xác nhận yêu cầu đã được tiếp nhận và xử lý thành công ở phía API. Điều đó không đồng nghĩa với việc thiết bị đã thực hiện xong lệnh. Việc xác nhận được dựa trên trạng thái `reported` của Device Shadow.

### 3.5. Luồng hiển thị Digital Twin

Frontend định kỳ truy vấn trạng thái thiết bị thông qua API.

Dữ liệu nhận được được sử dụng để:

- Cập nhật nhiệt độ và độ ẩm trên Dashboard.
- Cập nhật trạng thái bật/tắt của đèn.
- Thay đổi độ sáng của hệ thống đèn.
- Hiển thị trạng thái và nhiệt độ cài đặt của điều hòa.
- Thay đổi màu sắc và hiệu ứng luồng khí theo chế độ hoạt động của điều hòa.
- Hiển thị trạng thái chờ khi lệnh điều khiển chưa được thiết bị xác nhận.

---

## 4. Công nghệ và dịch vụ sử dụng

### 4.1. AWS Services

| Dịch vụ | Chức năng |
|---|---|
| AWS IoT Core | Kết nối và quản lý thiết bị IoT |
| AWS IoT Device Shadow | Đồng bộ trạng thái thiết bị |
| AWS IoT Rules | Chuyển dữ liệu cảm biến đến Lambda |
| AWS Lambda | Xử lý API và dữ liệu cảm biến |
| Amazon API Gateway | Cung cấp API HTTP |
| Amazon DynamoDB | Lưu lịch sử cảm biến |
| Amazon S3 | Hosting frontend |
| Amazon CloudWatch Logs | Theo dõi hoạt động Lambda |

### 4.2. Công nghệ phát triển

| Công nghệ | Mục đích |
|---|---|
| Python 3.13 | Xây dựng Device Simulator và kiểm thử |
| Paho MQTT 2.2.0 | Kết nối MQTT với AWS IoT Core |
| JavaScript | Xây dựng logic frontend |
| Three.js | Dựng mô hình phòng học 3D |
| HTML5 | Xây dựng cấu trúc giao diện |
| CSS3 | Thiết kế Dashboard |
| Node.js / npm | Quản lý môi trường frontend và chạy kiểm thử |
| Vite | Build và phát triển frontend |
| AWS SDK for Python (Boto3) | Truy cập dịch vụ AWS từ Lambda |
| Git / GitHub | Quản lý source code và làm việc nhóm |

---

## 5. AWS IoT Core – Things và Device Shadow

### 5.1. Danh sách thiết bị

Hệ thống sử dụng bốn AWS IoT Things:

| Thing Name | Loại thiết bị | Chức năng |
|---|---|---|
| `Classroom-Light-01` | Lighting Device | Điều khiển đèn |
| `Classroom-AC-01` | Air Conditioner | Điều khiển điều hòa |
| `Classroom-Temperature-01` | Temperature Sensor | Đo nhiệt độ |
| `Classroom-Humidity-01` | Humidity Sensor | Đo độ ẩm |

Mỗi Thing được cấu hình chứng chỉ X.509 và IoT Policy riêng để xác thực kết nối, cấp quyền truy cập MQTT và các topic Device Shadow cần thiết.

### 5.2. Named Device Shadow

Mỗi thiết bị sử dụng một Named Shadow có tên:

```text
deviceState
```

Device Shadow quản lý ba thành phần trạng thái chính:

- `desired`: Trạng thái mà hệ thống mong muốn thiết bị đạt được.
- `reported`: Trạng thái thực tế do thiết bị báo cáo.
- `delta`: Những trường có sự khác biệt giữa desired và reported.

Ví dụ trạng thái của thiết bị đèn:

```json
{
  "state": {
    "desired": {
      "power": "ON",
      "brightness": 70
    },
    "reported": {
      "power": "ON",
      "brightness": 70
    }
  }
}
```

Khi hai trạng thái khớp nhau, hệ thống không còn delta tương ứng. Đây là cơ sở để xác định thiết bị đã đồng bộ thành công.

### 5.3. MQTT Topics

Các topic chính được sử dụng:

```text
$aws/things/{thingName}/shadow/name/deviceState/update
$aws/things/{thingName}/shadow/name/deviceState/update/delta
$aws/things/{thingName}/shadow/name/deviceState/update/accepted
$aws/things/{thingName}/shadow/name/deviceState/update/rejected
$aws/things/{thingName}/shadow/name/deviceState/get
$aws/things/{thingName}/shadow/name/deviceState/get/accepted
$aws/things/{thingName}/shadow/name/deviceState/get/rejected
```

Simulator đăng ký các topic cần thiết để nhận lệnh, theo dõi phản hồi và xử lý trạng thái Shadow.

---

## 6. Python Device Simulator

### 6.1. Tổng quan

Python Device Simulator được xây dựng để mô phỏng hoạt động của bốn thiết bị trong phòng học.

Thay vì phải kết nối phần cứng thật, chương trình chạy trên máy tính cá nhân và kết nối đến AWS IoT Core bằng MQTT over TLS.

### 6.2. Chức năng

Các chức năng chính:

- Kết nối AWS IoT Core bằng MQTT over TLS.
- Sử dụng chứng chỉ riêng cho từng thiết bị.
- Đăng ký nhận thông báo từ các topic Device Shadow.
- Nhận lệnh điều khiển qua topic `update/delta`.
- Xử lý trạng thái bật/tắt và độ sáng của đèn.
- Xử lý trạng thái bật/tắt, nhiệt độ và chế độ điều hòa.
- Cập nhật trạng thái `reported` sau khi thực hiện lệnh.
- Tạo dữ liệu nhiệt độ và độ ẩm theo chu kỳ 30 giây.
- Xử lý tình huống mất kết nối MQTT và kết nối lại.
- Đồng bộ lại trạng thái Shadow sau khi kết nối được khôi phục.

### 6.3. Xử lý kết nối và đồng bộ lại

Một vấn đề được kiểm tra trong quá trình phát triển là khi Simulator mất kết nối MQTT, thiết bị không thể nhận lệnh mới ngay lập tức.

Để xử lý, hệ thống sử dụng cơ chế Device Shadow. Khi thiết bị kết nối lại, Simulator có thể nhận trạng thái cần đồng bộ và tiếp tục xử lý các lệnh đang chờ.

Phần MQTT client cũng được điều chỉnh để chờ xác nhận SUBACK sau khi đăng ký topic thành công trước khi yêu cầu đọc Shadow. Điều này giúp tránh tình trạng yêu cầu Shadow quá sớm, khiến Simulator bỏ lỡ thông báo delta ở thời điểm khởi động.

### 6.4. Thư viện sử dụng

File `requirements.txt`:

```text
paho-mqtt==2.2.0
```

Cài đặt:

```powershell
pip install -r simulator/requirements.txt
```

---

## 7. AWS Lambda và API Gateway

### 7.1. Lambda – ProcessClassroomSensorData

Lambda `ProcessClassroomSensorData` có nhiệm vụ xử lý dữ liệu cảm biến được chuyển đến từ IoT Rule.

Các công việc chính:

- Nhận sự kiện từ AWS IoT Rule.
- Đọc thông tin thiết bị và dữ liệu cảm biến.
- Xử lý nhiệt độ hoặc độ ẩm.
- Tạo timestamp cho từng bản ghi.
- Chuyển đổi kiểu dữ liệu phù hợp với DynamoDB.
- Ghi dữ liệu vào bảng `ClassroomSensorHistory`.

### 7.2. Lambda – ClassroomDeviceAPI

Lambda `ClassroomDeviceAPI` xử lý các yêu cầu điều khiển và truy vấn trạng thái thiết bị từ frontend.

Các chức năng chính:

- Nhận yêu cầu GET và PUT từ API Gateway.
- Kiểm tra thiết bị được phép truy cập.
- Đọc trạng thái Named Shadow.
- Cập nhật trạng thái desired.
- Kiểm tra dữ liệu đầu vào.
- Xử lý lỗi từ AWS SDK.
- Trả về HTTP response dạng JSON.

### 7.3. Amazon API Gateway

Tên API:

```text
ClassroomDigitalTwinAPI
```

Base URL:

```text
https://4mk5aifxoj.execute-api.us-east-1.amazonaws.com
```

Các endpoint:

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | `/devices/{deviceId}` | Đọc trạng thái Device Shadow |
| PUT | `/devices/{deviceId}` | Cập nhật desired state |

Ví dụ GET:

```http
GET /devices/Classroom-Light-01
```

Ví dụ PUT:

```json
{
  "state": {
    "desired": {
      "power": "OFF",
      "brightness": 30
    }
  }
}
```

API Gateway được cấu hình CORS để frontend có thể gửi các yêu cầu cần thiết.

### 7.4. Kiểm soát truy cập API

Trong quá trình kiểm thử, nhóm đã kiểm tra việc phân quyền và xử lý các trường hợp đầu vào không hợp lệ.

Các kết quả HTTP được kiểm tra:

| HTTP Status | Ý nghĩa | Kết quả |
|---|---|---|
| `200` | Yêu cầu hợp lệ và được xử lý | PASS |
| `400` | Dữ liệu đầu vào không hợp lệ | PASS |
| `403` | Yêu cầu không có quyền truy cập hoặc thiếu chữ ký | PASS |
| `404` | Không tìm thấy thiết bị | PASS |

Các bài kiểm thử sử dụng yêu cầu ký SigV4 để xác thực quyền truy cập API.

---

## 8. Amazon DynamoDB – Lưu trữ dữ liệu cảm biến

Tên bảng:

```text
ClassroomSensorHistory
```

Cấu hình:

| Thuộc tính | Giá trị |
|---|---|
| Partition Key | `deviceId` – String |
| Sort Key | `timestamp` – Number |
| Billing Mode | On-demand |
| Global Secondary Index | Chưa cấu hình |
| DynamoDB Streams | Chưa sử dụng |

Ví dụ bản ghi nhiệt độ:

```json
{
  "deviceId": "Classroom-Temperature-01",
  "timestamp": 1796560000000,
  "temperature": 29.4
}
```

Ví dụ bản ghi độ ẩm:

```json
{
  "deviceId": "Classroom-Humidity-01",
  "timestamp": 1796560030000,
  "humidity": 63.7
}
```

Dữ liệu được lưu theo từng thiết bị và timestamp. Nhờ đó, nhóm có thể truy vấn lịch sử riêng của cảm biến nhiệt độ hoặc cảm biến độ ẩm.

Trong quá trình kiểm thử, nhóm đã xác nhận dữ liệu cảm biến được ghi vào DynamoDB và có thể đọc lại để đối chiếu với giá trị gửi từ Simulator.

---

## 9. Frontend – Three.js Digital Twin

### 9.1. Mô hình phòng học 3D

Frontend sử dụng Three.js để xây dựng mô hình phòng học với các thành phần:

- Sàn và tường phòng học.
- Bảng giảng dạy.
- Bàn ghế học sinh.
- Bàn giáo viên.
- Hệ thống đèn trần.
- Máy điều hòa.
- Cảm biến nhiệt độ.
- Cảm biến độ ẩm.

Mô hình 3D được kết nối với dữ liệu từ AWS để phản ánh trạng thái thiết bị trong hệ thống.

### 9.2. Dashboard

Dashboard gồm hai khu vực chính.

**Environmental Monitoring**

- Hiển thị nhiệt độ.
- Hiển thị độ ẩm.
- Cập nhật dữ liệu từ AWS.

**Device Control**

- Bật/tắt hệ thống đèn.
- Điều chỉnh độ sáng đèn.
- Bật/tắt điều hòa.
- Điều chỉnh nhiệt độ cài đặt.
- Chọn chế độ điều hòa: Cool, Dry, Fan, Auto.

### 9.3. Hiệu ứng điều hòa 3D

Hệ thống được bổ sung hiệu ứng luồng khí riêng cho từng chế độ điều hòa.

| Chế độ | Hiệu ứng hiển thị |
|---|---|
| Cool | Hạt màu xanh cyan chuyển động nhanh theo hướng xuống |
| Dry | Hạt màu tím nhạt chuyển động chậm |
| Fan | Hạt màu trắng dao động theo phương ngang |
| Auto | Hạt màu xanh ngọc chuyển động với tốc độ trung bình |
| OFF | Ẩn hiệu ứng luồng khí |

Các hiệu ứng được đồng bộ theo trạng thái điều hòa nhận được từ Device Shadow.

### 9.4. Trạng thái chờ xác nhận

Khi người dùng gửi lệnh điều khiển, giao diện không lập tức xem lệnh là hoàn tất.

Thay vào đó, hệ thống hiển thị trạng thái Pending trong thời gian chờ thiết bị phản hồi. Khi `reported` được cập nhật và khớp với `desired`, giao diện mới xác nhận lệnh thành công.

Cơ chế này giúp giao diện phản ánh đúng tình trạng của thiết bị mô phỏng, thay vì chỉ hiển thị trạng thái mà người dùng vừa yêu cầu.

### 9.5. Tối ưu cập nhật giao diện

Frontend có cơ chế tạm dừng việc polling khi tab trình duyệt bị ẩn. Khi người dùng quay lại tab, hệ thống thực hiện truy vấn dữ liệu mới.

Điều này giúp giảm số lượng request không cần thiết khi người dùng không trực tiếp quan sát Dashboard.

---

## 10. Amazon S3 – Triển khai Frontend

Frontend được build bằng Vite trước khi triển khai lên Amazon S3 Static Website Hosting.

Quy trình triển khai:

**Bước 1: Build Frontend**

```powershell
cd frontend
npm install
npm run build
```

Sau khi build thành công, Vite tạo thư mục `dist/`:

```text
frontend/
└── dist/
    ├── index.html
    └── assets/
        ├── index-xxxxx.js
        └── index-xxxxx.css
```

**Bước 2: Upload lên Amazon S3**

Upload nội dung bên trong thư mục `dist/` lên thư mục gốc của S3 bucket.

**Bước 3: Cấu hình Static Website Hosting**

Cấu hình:

- Enable Static Website Hosting.
- Index document: `index.html`.
- Thiết lập quyền truy cập phù hợp cho website.
- Kiểm tra CORS và kết nối API Gateway.

**Bước 4: Truy cập website**

Website được triển khai tại:

```text
http://classroom-digital-twin-24110067.s3-website-us-east-1.amazonaws.com
```

Lưu ý: Đường dẫn website và các tài nguyên AWS có thể thay đổi theo trạng thái triển khai thực tế. Việc truy cập API vẫn cần cơ chế xác thực phù hợp.

---

## 11. Amazon CloudWatch – Giám sát hệ thống

Amazon CloudWatch Logs được sử dụng để theo dõi hoạt động của các Lambda Function.

Trong quá trình kiểm thử, nhóm đã quan sát các thông tin:

- `START RequestId`: Bắt đầu một lần thực thi Lambda.
- `Received event`: Lambda nhận dữ liệu đầu vào.
- `Saved sensor data`: Ghi dữ liệu thành công vào DynamoDB.
- `END RequestId`: Kết thúc lần thực thi.
- `REPORT RequestId`: Thông tin thời gian chạy và bộ nhớ sử dụng.

CloudWatch giúp nhóm kiểm tra quá trình xử lý dữ liệu, đối chiếu RequestId giữa các thành phần và phát hiện lỗi trong quá trình vận hành.

---

## 12. Hướng dẫn cài đặt và chạy dự án

### 12.1. Yêu cầu môi trường

- Windows 10/11.
- Python 3.13.
- Node.js và npm.
- Visual Studio Code.
- Git.
- Tài khoản AWS có quyền truy cập các dịch vụ cần thiết.
- AWS Region `us-east-1`.

### 12.2. Clone repository

```powershell
git clone https://github.com/MaDaiVi/FinalProject_Cloud_Computing.git

cd FinalProject_Cloud_Computing
```

### 12.3. Cài đặt Python Simulator

Tạo môi trường ảo:

```powershell
python -m venv .venv
```

Kích hoạt:

```powershell
.\.venv\Scripts\Activate.ps1
```

Cài đặt thư viện:

```powershell
pip install -r simulator/requirements.txt
```

### 12.4. Cấu hình AWS IoT Certificates

Simulator cần các chứng chỉ AWS IoT tương ứng với bốn Things.

Đặt các chứng chỉ và private key vào đúng vị trí mà chương trình Simulator yêu cầu.

**Lưu ý bảo mật:**

- Không đưa private key lên GitHub.
- Không công khai AWS credentials.
- Không chia sẻ các thông tin xác thực có quyền truy cập tài khoản AWS.
- Chỉ sử dụng chứng chỉ và policy phù hợp với từng thiết bị.

### 12.5. Chạy Python Simulator

Tại thư mục gốc project:

```powershell
python simulator/device_simulator.py
```

Khi chạy thành công, Simulator sẽ kết nối đến AWS IoT Core và bắt đầu mô phỏng hoạt động của các thiết bị.

### 12.6. Chạy Frontend ở môi trường local

Mở một Terminal khác:

```powershell
cd frontend
npm install
npm run dev
```

Truy cập địa chỉ Vite hiển thị trên Terminal, thông thường là:

```text
http://localhost:5173/
```

Để hệ thống hoạt động đầy đủ, cần đảm bảo Simulator đang chạy và các dịch vụ AWS liên quan đã được cấu hình.

### 12.7. Truy cập phiên bản triển khai trên S3

Có thể mở website thông qua S3 Static Website Hosting endpoint ở mục 10.

Trong quá trình kiểm thử End-to-End, nhóm đã sử dụng website S3 để kiểm tra luồng điều khiển thực tế từ trình duyệt đến MQTT Simulator.

---

## 13. Kết quả thực hiện qua 4 tuần

Dự án được triển khai theo bốn giai đoạn. Mỗi tuần tập trung vào một nhóm công việc và có kết quả kiểm thử tương ứng.

| Tuần | Nội dung thực hiện | Kết quả |
|---|---|---|
| Week 1 | Xây dựng nền tảng IoT, tạo 4 Things và Device Shadows, phát triển Simulator, API, DynamoDB và Dashboard 3D cơ bản | 4/4 thiết bị kết nối; điều khiển đèn, điều hòa và ghi dữ liệu cảm biến thành công |
| Week 2 | Kiểm tra CloudWatch Logs, đối chiếu dữ liệu Simulator với Dashboard, kiểm tra đồng bộ desired/reported và xác thực API | CloudWatch ghi nhận hoạt động Lambda; đèn đồng bộ trong 368 ms, điều hòa trong 350 ms ở các phép đo đơn lẻ |
| Week 3 | Triển khai frontend lên S3, hoàn thiện hiệu ứng điều hòa 3D, trạng thái Pending và xử lý tình huống mất kết nối MQTT | Website S3 hoạt động; các chế độ điều hòa được kiểm tra qua MQTT; giao diện có trạng thái chờ xác nhận |
| Week 4 | Kiểm thử lỗi API, phục hồi kết nối, kiểm thử tự động, đo độ trễ và kiểm thử End-to-End | Hoàn thành 20/20 test case; kiểm thử trình duyệt S3 đến Simulator thành công |

Tài liệu chi tiết từng tuần:

- [README Week 1](README_week1.md)
- [README Week 2](README_week2.md)
- [README Week 3](README_week3.md)
- [README Week 4](README_week4.md)

---

## 14. Kết quả kiểm thử tổng thể

### 14.1. Tổng hợp kết quả

Sau bốn tuần triển khai, nhóm đã hoàn thành 20 test case có minh chứng.

<details>
<summary><strong>Tổng hợp 20 test case</strong></summary>

| Mã TC | Tuần | Nội dung kiểm thử | Kết quả |
|---|---|---|---|
| TC-01 | Week 1 | Kết nối 4 IoT Things và 4 Named Shadows | PASS |
| TC-02 | Week 1 | Điều khiển đèn và điều hòa từ Dashboard | PASS |
| TC-03 | Week 1 | Lưu dữ liệu cảm biến vào DynamoDB | PASS |
| TC-04 | Week 2 | Ghi và đọc manifest trên S3 | PASS |
| TC-05 | Week 2 | Kiểm tra xác thực API SigV4 và dữ liệu sai | PASS |
| TC-06 | Week 2 | Đồng bộ Shadow đèn và điều hòa | PASS |
| TC-07 | Week 2 | Ghi và đọc dữ liệu cảm biến | PASS |
| TC-08 | Week 2 | Đối chiếu Dashboard với log Simulator | PASS |
| TC-09 | Week 2 | Giám sát Lambda bằng CloudWatch Logs | PASS |
| TC-10 | Week 3 | Triển khai website trên S3 | PASS |
| TC-11 | Week 3 | Xác thực API và kiểm tra dữ liệu DynamoDB | PASS |
| TC-12 | Week 3 | Kiểm tra mất kết nối MQTT và đồng bộ lại | PASS |
| TC-13 | Week 3 | Đối chiếu RequestId giữa MQTT và CloudWatch | PASS |
| TC-14 | Week 3 | Kiểm tra 4 chế độ điều hòa và trạng thái Pending | PASS |
| TC-15 | Week 4 | Kiểm tra S3, phân quyền API và xử lý lỗi | PASS |
| TC-16 | Week 4 | Mất kết nối MQTT và khôi phục lệnh điều khiển | PASS |
| TC-17 | Week 4 | Đo độ trễ 4 lệnh điều hòa | PASS |
| TC-18 | Week 4 | Kiểm tra đèn, cảm biến và CloudWatch | PASS |
| TC-19 | Week 4 | Kiểm thử tự động và dọn tài nguyên AWS | PASS |
| TC-20 | Week 4 | Kiểm thử End-to-End từ trình duyệt S3 đến Simulator | PASS |

</details>

### 14.2. Một số kết quả đo đạc

**Đồng bộ thiết bị trong Week 2**

| Thiết bị | Thời gian đồng bộ |
|---|---:|
| Đèn | 368 ms |
| Điều hòa | 350 ms |

**Điều khiển điều hòa trong Week 4**

| Lệnh | Thời gian xác nhận |
|---|---:|
| Dry | 417 ms |
| Fan | 365 ms |
| Auto | 451 ms |
| OFF | 314 ms |
| Trung bình | 386,75 ms |

Khi kiểm tra tình huống mất kết nối MQTT, lệnh điều hòa Cool 24°C được giữ lại và xác nhận sau khi thiết bị kết nối lại với thời gian 238 ms.

**Kiểm thử tự động cục bộ**

| Nhóm kiểm thử | Kết quả |
|---|---:|
| JavaScript | 10/10 PASS |
| Python | 4/4 PASS |
| Tổng cộng | 14/14 PASS |

**Kiểm thử End-to-End – TC-20**

Nhóm đã kiểm tra luồng:

```text
Browser
   |
   v
S3 Static Website
   |
   v
API Gateway (SigV4)
   |
   v
AWS Lambda
   |
   v
AWS IoT Core / Device Shadow
   |
   v
MQTT Simulator
   |
   v
Reported State
   |
   v
3D Dashboard
```

Kết quả một số thao tác:

| Thao tác | Thời gian xác nhận |
|---|---:|
| Light ON | 1.610 ms |
| AC ON → 24°C → Cool | 8.468 ms |
| AC Dry | 1.625 ms |

Các phép đo trên là kết quả của những lần chạy kiểm thử cụ thể, không phải cam kết về độ trễ cố định của hệ thống.

### 14.3. Tổng kết

- Hoàn thành 20/20 test case, đạt 100% PASS theo bộ kiểm thử đã xây dựng.
- Bốn thiết bị IoT kết nối và đồng bộ trạng thái thông qua AWS IoT Core.
- Dữ liệu cảm biến được lưu vào DynamoDB.
- Hoạt động Lambda được theo dõi bằng CloudWatch Logs.
- Frontend được triển khai trên S3.
- Điều khiển đèn và điều hòa từ trình duyệt đến Simulator hoạt động trong kiểm thử End-to-End.
- Hệ thống xử lý được tình huống thiết bị mất kết nối MQTT và đồng bộ lại khi kết nối được khôi phục.

---

## 15. Minh chứng dự án

Các thư mục dưới đây lưu lại hình ảnh, log và kết quả kiểm thử qua từng giai đoạn.

| Thư mục | Nội dung |
|---|---|
| [Evidences_Week2_MaDaiVi](Evidences_Week2_MaDaiVi/) | Minh chứng CloudWatch Logs và hoạt động Lambda |
| [Evidences_Week2_NguyenDangGiaBao](Evidences_Week2_NguyenDangGiaBao/) | Minh chứng Dashboard, Simulator và điều khiển thiết bị |
| [Evidences_Week3_NguyenDangGiaBao](Evidences_Week3_NguyenDangGiaBao/) | Minh chứng triển khai S3, MQTT, hiệu ứng điều hòa và CloudWatch |
| [Evidences_Week4_NguyenDangGiaBao](Evidences_Week4_NguyenDangGiaBao/) | Minh chứng kiểm thử API, phục hồi kết nối, tự động hóa và End-to-End |

Các minh chứng bao gồm:

- Ảnh chụp giao diện Dashboard.
- Ảnh chụp trạng thái đèn và điều hòa.
- Ảnh hiệu ứng 3D của các chế độ điều hòa.
- Nhật ký MQTT Simulator.
- Nhật ký AWS CloudShell.
- CloudWatch Logs.
- Kết quả kiểm thử tự động.
- Kết quả kiểm thử End-to-End.
- Nhật ký xác nhận dọn dẹp tài nguyên AWS.

---

## 16. Cấu trúc thư mục dự án

Cấu trúc tổng quát của repository:

```text
Classroom-Digital-Twin/
│
├── backend/
|   └── lambda/
│     ├── ClassroomDeviceAPI/
│     └── ProcessClassroomSensorData/
|   └── app.py/
|   └── run.py/
|   └── site.py/
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── src/
│   └── dist/
│
├── simulator/
│   ├── mqtt_client.py
│   ├── device_simulator.py
│   └── requirements.txt
│
├── tests/
│   ├── dashboard.mjs
│   └── test_shadow.py
│
├── Evidences_Week2_MaDaiVi/
│
├── Evidences_Week2_NguyenDangGiaBao/
│
├── Evidences_Week3_NguyenDangGiaBao/
│
├── Evidences_Week4_NguyenDangGiaBao/
│
├── README.md
├── README_week1.md
├── README_week2.md
├── README_week3.md
└── README_week4.md

 <img width="301" height="751" alt="Classroom Digital Twin - Screenshot 1" src="https://github.com/user-attachments/assets/7223714a-77b4-47f5-91c2-8386b6ba4fbe" />

<img width="312" height="820" alt="Classroom Digital Twin - Screenshot 2" src="https://github.com/user-attachments/assets/ef4de96d-b96c-4ad0-8074-88dd753f2932" />

---

## 17. Hạn chế và hướng phát triển

Mặc dù hệ thống đã hoàn thành các chức năng và kiểm thử trong phạm vi dự án, vẫn còn một số điểm có thể cải thiện.

### 17.1. Hoàn thiện cơ chế xác thực người dùng

Trong các bài kiểm thử, nhóm đã sử dụng SigV4 để xác thực yêu cầu API. Khi triển khai dài hạn, có thể tích hợp Amazon Cognito Identity Pool hoặc cơ chế xác thực người dùng phù hợp để cấp thông tin xác thực tạm thời, thay vì sử dụng cơ chế ký request thử nghiệm trên trình duyệt.

### 17.2. Mở rộng lưu trữ và phân tích dữ liệu

Có thể bổ sung:

- Giao diện xem lịch sử nhiệt độ và độ ẩm.
- Biểu đồ dữ liệu theo thời gian.
- Cảnh báo khi nhiệt độ hoặc độ ẩm vượt ngưỡng.
- Thống kê tình trạng hoạt động của thiết bị.

### 17.3. Cải thiện hệ thống Digital Twin

Có thể tiếp tục phát triển:

- Mô hình phòng học chi tiết hơn.
- Thêm thiết bị IoT.
- Bổ sung hiệu ứng trực quan.
- Tối ưu cập nhật dữ liệu và khả năng mở rộng.
- Bổ sung cơ chế quản lý nhiều phòng học.

---

## 18. Kết luận

Sau bốn tuần thực hiện, nhóm đã hoàn thành việc xây dựng hệ thống Classroom Digital Twin với khả năng kết nối các thiết bị IoT mô phỏng đến AWS Cloud, quản lý trạng thái thông qua Device Shadow và điều khiển thiết bị từ giao diện web 3D. Mặc dù thời gian thực hiện không quá dài, nhưng trong quá trình triển khai, nhóm đã từng bước xây dựng được các thành phần cần thiết để hình thành một hệ thống tương đối hoàn chỉnh, từ mô phỏng thiết bị, xử lý dữ liệu, lưu trữ trên Cloud cho đến hiển thị và tương tác trực tiếp trên giao diện người dùng.

Hệ thống sử dụng nhiều dịch vụ của AWS như AWS IoT Core, AWS Lambda, Amazon API Gateway, Amazon DynamoDB, Amazon S3 và Amazon CloudWatch để hình thành luồng hoạt động từ thu thập dữ liệu cảm biến đến điều khiển thiết bị. Thông qua dự án này, chúng em đã có cơ hội tiếp cận và ứng dụng những dịch vụ AWS đã được học trong học phần Điện toán Đám mây vào một bài toán cụ thể. Trước đây, khi học trên lớp, chúng em chủ yếu tìm hiểu các dịch vụ thông qua tài liệu, bài giảng và những ví dụ minh họa. Tuy nhiên, khi thực sự bắt tay vào xây dựng dự án, chúng em mới có thể hiểu rõ hơn cách các dịch vụ hoạt động, cách chúng giao tiếp với nhau và vai trò của từng thành phần trong một hệ thống Cloud hoàn chỉnh. Có những kiến thức khi chỉ đọc qua lý thuyết thì khá khó hình dung, nhưng khi tự cấu hình, triển khai và kiểm tra kết quả, chúng em lại hiểu vấn đề một cách rõ ràng hơn rất nhiều.

Trong quá trình thực hiện, nhóm cũng gặp không ít khó khăn, đặc biệt là ở những phần liên quan đến kết nối MQTT, đồng bộ trạng thái giữa Device Shadow và Simulator, xử lý các yêu cầu API cũng như đảm bảo dữ liệu hiển thị trên Dashboard phản ánh đúng trạng thái của thiết bị. Có những thời điểm hệ thống đã nhận được lệnh điều khiển nhưng thiết bị mô phỏng chưa kịp phản hồi, hoặc trạng thái giữa desired và reported chưa đồng bộ như mong muốn. Để giải quyết những vấn đề này, nhóm phải kiểm tra lại từng thành phần, theo dõi log, đối chiếu dữ liệu giữa Simulator và AWS Cloud, từ đó tìm ra nguyên nhân và điều chỉnh chương trình. Những lần gặp lỗi và tự tìm cách khắc phục cũng giúp chúng em hiểu hơn về cách một hệ thống phân tán hoạt động, bởi chỉ cần một thành phần gặp vấn đề thì toàn bộ luồng xử lý có thể bị ảnh hưởng.

Một trong những kết quả mà nhóm cảm thấy có ý nghĩa nhất là đã kiểm thử được luồng hoạt động xuyên suốt từ trình duyệt đến thiết bị mô phỏng. Khi người dùng thực hiện thao tác trên giao diện 3D, hệ thống sẽ cập nhật trạng thái mong muốn (desired state), chuyển lệnh đến Simulator thông qua MQTT và nhận lại trạng thái thực tế (reported state) sau khi thiết bị xử lý xong. Nhờ cơ chế này, giao diện không chỉ đơn thuần thay đổi theo thao tác của người dùng mà còn có thể phản ánh kết quả thực tế từ thiết bị. Việc quan sát một thao tác trên trình duyệt có thể truyền qua nhiều dịch vụ AWS, đến thiết bị mô phỏng rồi quay trở lại giao diện dưới dạng trạng thái đã được đồng bộ là một trải nghiệm khá thú vị đối với nhóm. Đây cũng là phần giúp chúng em hiểu rõ hơn ý nghĩa của Digital Twin, khi mô hình trên môi trường số có thể phản ánh và tương tác với trạng thái của các thiết bị trong hệ thống.

Bên cạnh đó, việc xây dựng giao diện bằng Three.js và triển khai lên Amazon S3 cũng giúp nhóm có thêm kinh nghiệm trong việc kết hợp giữa phát triển ứng dụng web và các dịch vụ điện toán đám mây. Nhóm không chỉ dừng lại ở việc tạo ra một mô hình 3D để quan sát mà còn cố gắng kết nối mô hình đó với dữ liệu thực tế từ hệ thống, bổ sung các chức năng điều khiển và hiệu ứng trực quan để người dùng dễ dàng nhận biết trạng thái của thiết bị. Qua đó, chúng em nhận thấy một dự án Cloud Computing không chỉ cần quan tâm đến việc cấu hình các dịch vụ riêng lẻ mà còn phải chú ý đến cách các thành phần phối hợp với nhau để tạo thành một sản phẩm có thể sử dụng và kiểm thử được.

Ngoài những kiến thức chuyên môn, dự án còn giúp các thành viên rèn luyện thêm kỹ năng tìm kiếm tài liệu, đọc hiểu hướng dẫn kỹ thuật, phân tích lỗi, kiểm thử và phối hợp trong quá trình làm việc nhóm. Đặc biệt, khi làm việc với các dịch vụ AWS, không phải lúc nào giao diện cấu hình hay hướng dẫn trên tài liệu cũng giống hoàn toàn với những gì chúng em đang sử dụng. Vì vậy, nhóm phải chủ động tìm hiểu, thử nghiệm và điều chỉnh để phù hợp với môi trường triển khai thực tế. Đây là những kinh nghiệm mà chúng em nghĩ rằng sẽ rất hữu ích cho việc học tập cũng như các dự án sau này.

Nhìn chung, dự án đã giúp nhóm có cái nhìn thực tế hơn về Điện toán Đám mây và cách ứng dụng các dịch vụ Cloud vào việc xây dựng một hệ thống IoT. Những gì đạt được không chỉ nằm ở việc hoàn thành các chức năng đã đề ra hay đạt kết quả kiểm thử, mà còn ở quá trình chúng em tự tìm hiểu, tự triển khai và hiểu được cách các công nghệ kết hợp với nhau. Nếu chỉ học lý thuyết, có thể chúng em sẽ biết một dịch vụ AWS dùng để làm gì, nhưng thông qua dự án này, chúng em đã có cơ hội trực tiếp trải nghiệm việc sử dụng dịch vụ đó trong một hệ thống cụ thể.

Trong tương lai, nhóm mong muốn có thể tiếp tục phát triển dự án theo hướng thực tế hơn, chẳng hạn như tích hợp các thiết bị IoT phần cứng thật thay cho Simulator, mở rộng hệ thống để quản lý nhiều phòng học, bổ sung chức năng lưu trữ và trực quan hóa dữ liệu cảm biến theo thời gian, cũng như hoàn thiện cơ chế xác thực và phân quyền người dùng. Qua đó, hệ thống có thể tiến gần hơn đến một mô hình quản lý phòng học thông minh có khả năng ứng dụng trong thực tế.

Cuối cùng, nhóm xin chân thành cảm ơn giảng viên đã hướng dẫn, cung cấp kiến thức và tạo điều kiện để chúng em có cơ hội thực hiện dự án này. Đây là một trải nghiệm học tập có ý nghĩa, giúp chúng em củng cố những kiến thức đã học, hiểu rõ hơn về các dịch vụ AWS và có thêm kinh nghiệm khi triển khai một hệ thống từ ý tưởng ban đầu đến sản phẩm có thể vận hành và kiểm thử được.

---

## 19. Tài liệu tham khảo

1. [AWS IoT Core Developer Guide](https://docs.aws.amazon.com/iot/latest/developerguide/what-is-aws-iot.html)
2. [AWS IoT Device Shadow Service](https://docs.aws.amazon.com/iot/latest/developerguide/iot-device-shadows.html)
3. [AWS IoT MQTT Topics](https://docs.aws.amazon.com/iot/latest/developerguide/mqtt.html)
4. [AWS Lambda Developer Guide](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html)
5. [Amazon API Gateway Documentation](https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html)
6. [Amazon DynamoDB Documentation](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html)
7. [Amazon S3 Static Website Hosting](https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html)
8. [Amazon CloudWatch Logs](https://docs.aws.amazon.com/AmazonCloudWatch/latest/logs/WhatIsCloudWatchLogs.html)
9. [Paho MQTT Python Client](https://eclipse.dev/paho/files/paho.mqtt.python/html/)
10. [Three.js Documentation](https://threejs.org/docs/)
11. [Vite Documentation](https://vite.dev/guide/)

---

<p align="center">
  <strong>CLASSROOM DIGITAL TWIN</strong><br>
  Cloud Computing Final Project – 2026
</p>
