# Classroom Digital Twin
### A Classroom Digital Twin with AWS IoT Device Shadow and 3D Visualization

## 1. Giới thiệu dự án

**Classroom Digital Twin** là dự án mô phỏng một lớp học thông minh bằng cách kết hợp công nghệ Internet of Things (IoT), Cloud Computing và mô hình 3D.

Dự án xây dựng một lớp học ảo, trong đó các thiết bị như đèn, điều hòa và cảm biến nhiệt độ, độ ẩm được mô phỏng và quản lý thông qua AWS Cloud.

Người dùng có thể tương tác trực tiếp với mô hình lớp học 3D trên trình duyệt để bật/tắt thiết bị, điều chỉnh độ sáng đèn, nhiệt độ điều hòa và lựa chọn chế độ hoạt động. Trạng thái thiết bị được đồng bộ thông qua AWS IoT Device Shadow.

Dữ liệu cảm biến được gửi lên AWS IoT Core, xử lý bằng AWS Lambda và lưu trữ trong Amazon DynamoDB.

**Website:**  
http://classroom-digital-twin-24110067.s3-website-us-east-1.amazonaws.com

## 2. Mục tiêu dự án

Dự án được thực hiện nhằm:

- Xây dựng mô hình Digital Twin mô phỏng một lớp học thông minh.
- Kết nối các thiết bị mô phỏng với AWS IoT Core thông qua giao thức MQTT.
- Sử dụng AWS IoT Device Shadow để quản lý và đồng bộ trạng thái thiết bị.
- Xây dựng backend serverless bằng AWS Lambda và API Gateway.
- Lưu trữ lịch sử dữ liệu cảm biến bằng Amazon DynamoDB.
- Hiển thị dữ liệu và trạng thái thiết bị trên giao diện 3D sử dụng Three.js.
- Triển khai frontend lên Amazon S3 Static Website Hosting để truy cập qua Internet.

## 3. Công nghệ sử dụng

| Thành phần | Công nghệ |
|---|---|
| Frontend | HTML, CSS, JavaScript |
| 3D Visualization | Three.js |
| Frontend Build Tool | Vite |
| IoT Communication | MQTT |
| IoT Platform | AWS IoT Core |
| Device State Management | AWS IoT Device Shadow |
| Backend | Python |
| Serverless Computing | AWS Lambda |
| API | Amazon API Gateway (HTTP API) |
| Database | Amazon DynamoDB |
| Static Website Hosting | Amazon S3 |
| Logging | Amazon CloudWatch Logs |
| Development Environment | Visual Studio Code |

## 4. Kiến trúc hệ thống

Hệ thống được chia thành ba phần chính:

### 4.1. Frontend – 3D Digital Twin

Frontend được xây dựng bằng JavaScript và Three.js để mô phỏng không gian lớp học dưới dạng 3D.

Người dùng có thể:
- Quan sát mô hình lớp học.
- Theo dõi nhiệt độ và độ ẩm từ các cảm biến.
- Bật/tắt đèn và điều chỉnh độ sáng.
- Bật/tắt điều hòa và điều chỉnh nhiệt độ.
- Chọn các chế độ hoạt động của điều hòa.

Frontend được build bằng Vite và triển khai lên Amazon S3 Static Website Hosting.

### 4.2. Backend – AWS Serverless

Backend sử dụng hai hàm AWS Lambda:

**ProcessClassroomSensorData**

- Nhận dữ liệu cảm biến từ AWS IoT Rule.
- Kiểm tra dữ liệu nhận được.
- Chuyển đổi dữ liệu số sang kiểu Decimal phù hợp với DynamoDB.
- Lưu nhiệt độ, độ ẩm và thời gian ghi nhận vào bảng ClassroomSensorHistory.
- Ghi log quá trình xử lý lên CloudWatch Logs.

**ClassroomDeviceAPI**

- Cung cấp API để frontend đọc và cập nhật trạng thái thiết bị.
- Sử dụng AWS IoT Data Plane để thao tác với Device Shadow.
- Hỗ trợ hai phương thức GET và PUT.
- Kiểm tra Device ID trước khi thực hiện thao tác.
- Trả về trạng thái thiết bị dưới dạng JSON.

API Gateway cung cấp các endpoint để frontend giao tiếp với Lambda.

### 4.3. IoT Device Simulator

Do dự án sử dụng thiết bị mô phỏng thay vì triển khai toàn bộ phần cứng thực tế, Python được sử dụng để giả lập hoạt động của các thiết bị.

Simulator kết nối AWS IoT Core thông qua MQTT và chứng chỉ TLS.

Các thiết bị được mô phỏng:

| Device ID | Chức năng |
|---|---|
| Classroom-Light-01 | Điều khiển đèn |
| Classroom-AC-01 | Điều khiển điều hòa |
| Classroom-Temperature-01 | Gửi dữ liệu nhiệt độ |
| Classroom-Humidity-01 | Gửi dữ liệu độ ẩm |

Simulator nhận các lệnh thay đổi trạng thái từ Device Shadow, sau đó cập nhật trạng thái thực tế thông qua phần `reported`.

Hai cảm biến nhiệt độ và độ ẩm gửi dữ liệu định kỳ khoảng 30 giây.

## 5. AWS Architecture

Các dịch vụ AWS được sử dụng trong dự án:

| AWS Service | Vai trò |
|---|---|
| AWS IoT Core | Tiếp nhận kết nối MQTT từ các thiết bị mô phỏng |
| AWS IoT Device Shadow | Lưu trữ và đồng bộ trạng thái thiết bị |
| AWS IoT Rules | Lọc dữ liệu cảm biến và chuyển tiếp đến Lambda |
| AWS Lambda | Xử lý dữ liệu cảm biến và API thiết bị |
| Amazon API Gateway | Cung cấp HTTP API cho frontend |
| Amazon DynamoDB | Lưu trữ lịch sử cảm biến |
| Amazon S3 | Hosting giao diện 3D |
| Amazon CloudWatch Logs | Theo dõi log thực thi Lambda |

### 5.1. AWS IoT Core

Các thiết bị được đăng ký dưới dạng Things trong AWS IoT Core.

Mỗi thiết bị sử dụng chứng chỉ riêng để xác thực kết nối MQTT.

Endpoint IoT của dự án:

`a3cjm7eb71cw86-ats.iot.us-east-1.amazonaws.com`

Named Shadow được sử dụng:

`deviceState`

### 5.2. AWS IoT Rule

Rule `SaveClassroomSensorData` được tạo để nhận dữ liệu từ các topic:

`$aws/things/+/shadow/name/deviceState/update/accepted`

Rule sử dụng câu truy vấn:

```sql
SELECT
    topic(3) AS deviceId,
    state.reported.temperature AS temperature,
    state.reported.humidity AS humidity
FROM
    '$aws/things/+/shadow/name/deviceState/update/accepted'
```

Sau khi nhận dữ liệu, Rule chuyển tiếp sự kiện đến Lambda `ProcessClassroomSensorData`.

### 5.3. Amazon DynamoDB

Bảng được sử dụng:

`ClassroomSensorHistory`

Cấu trúc khóa:

| Attribute | Type | Key |
|---|---|---|
| deviceId | String | Partition Key |
| timestamp | Number | Sort Key |

Các thuộc tính dữ liệu:

- temperature: Nhiệt độ cảm biến.
- humidity: Độ ẩm cảm biến.

Dữ liệu được lưu theo từng thiết bị và thời điểm ghi nhận.

### 5.4. Amazon API Gateway

API được sử dụng:

`ClassroomDigitalTwinAPI`

API URL:

`https://4mk5aifxoj.execute-api.us-east-1.amazonaws.com`

Các endpoint:

| Method | Endpoint | Chức năng |
|---|---|---|
| GET | /devices/{deviceId} | Lấy trạng thái Device Shadow |
| PUT | /devices/{deviceId} | Cập nhật trạng thái mong muốn |

API sử dụng stage `$default` với Auto-deploy.

CORS được cấu hình cho các origin frontend cần thiết, bao gồm localhost trong quá trình phát triển và S3 website endpoint khi triển khai.

## 6. Các chức năng đã hoàn thành

### Task 1 – Deploy Frontend lên Amazon S3

Ban đầu, giao diện được chạy trên máy local bằng Vite.

Để người dùng có thể truy cập website mà không cần chạy lệnh trên máy tính, frontend được build và triển khai lên Amazon S3 Static Website Hosting.

Các công việc đã thực hiện:

1. Build frontend bằng `npm run build`.
2. Tạo S3 bucket `classroom-digital-twin-24110067`.
3. Bật Static Website Hosting.
4. Cấu hình Bucket Policy cho phép đọc các object công khai.
5. Upload `index.html` và thư mục `assets`.
6. Bổ sung S3 website origin vào CORS của API Gateway.
7. Kiểm tra website sau khi triển khai.

Website chính thức:

http://classroom-digital-twin-24110067.s3-website-us-east-1.amazonaws.com

**Ý nghĩa của việc triển khai:**

Frontend hiện được lưu trữ trên AWS S3. Người dùng chỉ cần truy cập URL để mở giao diện, không cần chạy `npm run dev` hoặc `npm run preview`.

Việc tắt VS Code hoặc máy tính không làm website S3 ngừng hoạt động.

Lưu ý: S3 Static Website Hosting sử dụng HTTP endpoint. Dự án không triển khai CloudFront để giữ cấu hình đơn giản và hạn chế chi phí.

### Task 2 – Tổ chức mã nguồn Backend

Mặc dù backend đã được triển khai và thực thi trên AWS Lambda, mã nguồn Python vẫn được lưu trữ trong project để dễ quản lý và bảo trì.

Cấu trúc:

```text
backend/
├── lambda/
│   ├── process_sensor_data/
│   │   └── lambda_function.py
│   │
│   └── classroom_device_api/
│       └── lambda_function.py
│
└── README.md
```

Ý nghĩa:

- Lưu trữ source code của từng Lambda.
- Phân chia rõ chức năng xử lý dữ liệu cảm biến và điều khiển thiết bị.
- Hỗ trợ quản lý phiên bản bằng Git/GitHub.
- Cho phép chỉnh sửa và triển khai lại Lambda khi cần.
- Giúp người khác có thể tìm hiểu cách backend hoạt động.

Các file trong `backend/` là bản mã nguồn quản lý trong project, không phải các file mà AWS Lambda tự động đọc khi đang chạy.

Khi cần cập nhật Lambda, cần đóng gói và triển khai phiên bản mã nguồn mới lên đúng hàm Lambda tương ứng.

### Task 3 – Hoàn thiện hiệu ứng điều hòa trên mô hình 3D

Ban đầu, điều hòa đã có chức năng bật/tắt và thay đổi nhiệt độ nhưng các chế độ hoạt động chưa được thể hiện rõ trên mô hình 3D.

Phần này được cải tiến bằng cách bổ sung hệ thống hạt mô phỏng luồng khí trong Three.js.

Các chế độ đã hoàn thành:

| Chế độ | Hiệu ứng trên mô hình |
|---|---|
| Cool | Hạt màu xanh cyan, mô phỏng luồng khí lạnh |
| Dry | Hạt màu tím nhạt, chuyển động chậm và rơi nhẹ |
| Fan | Hạt màu trắng, chuyển động nhanh và dao động ngang |
| Auto | Hạt màu xanh ngọc, luồng khí ở mức trung bình |

Khi điều hòa tắt, hiệu ứng luồng khí cũng được ẩn đi.

Các hiệu ứng được cập nhật dựa trên trạng thái thiết bị lấy từ AWS IoT Device Shadow.

Đây là mô phỏng trực quan nhằm giúp người dùng dễ phân biệt các chế độ, không phải mô hình tính toán vật lý chính xác của luồng khí.

## 7. Cấu trúc thư mục dự án

Cấu trúc tổng thể:

```text
Classroom-Digital-Twin/
│
├── .venv/
│
├── certificates/
│
├── simulator/
│   ├── mqtt_client.py
│   ├── device_simulator.py
│   └── requirements.txt
│
├── backend/
│   ├── lambda/
│   │   ├── process_sensor_data/
│   │   │   └── lambda_function.py
│   │   └── classroom_device_api/
│   │       └── lambda_function.py
│   └── README.md
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── src/
│   │   ├── main.js
│   │   ├── dashboard.js
│   │   └── style.css
│   └── dist/
│
├── docs/
│
├── evidences/
│
└── .gitignore
```

Giải thích:

| Folder | Mục đích |
|---|---|
| certificates | Chứa chứng chỉ và private key kết nối AWS IoT |
| simulator | Chứa chương trình giả lập thiết bị |
| backend | Chứa source code các hàm Lambda |
| frontend | Chứa mã nguồn giao diện 3D |
| docs | Tài liệu thiết kế và mô tả dự án |
| evidences | Lưu ảnh chụp màn hình minh chứng |
| .venv | Môi trường Python ảo |

Thư mục `dist/` là kết quả build của Vite. Đây là nội dung được upload lên S3.

## 8. Hướng dẫn cài đặt và chạy dự án

### 8.1. Yêu cầu môi trường

- Python 3.13
- Node.js và npm
- Visual Studio Code
- AWS Academy Learner Lab hoặc tài khoản AWS có quyền phù hợp

### 8.2. Cài đặt môi trường Python

Tại thư mục gốc:

```powershell
py -3.13 -m venv .venv
```

Kích hoạt môi trường:

```powershell
.\.venv\Scripts\Activate.ps1
```

Cài đặt các thư viện:

```powershell
pip install -r simulator/requirements.txt
```

Các chứng chỉ AWS IoT cần được đặt đúng vị trí mà chương trình simulator sử dụng.

### 8.3. Chạy Device Simulator

Mở terminal thứ nhất:

```powershell
cd C:\Classroom-Digital-Twin
.\.venv\Scripts\Activate.ps1
python simulator/device_simulator.py
```

Chương trình sẽ kết nối AWS IoT Core và bắt đầu mô phỏng các thiết bị.

Giữ terminal này hoạt động nếu muốn cảm biến tiếp tục gửi dữ liệu hoặc thiết bị tiếp tục nhận và phản hồi lệnh điều khiển.

### 8.4. Chạy Frontend ở chế độ phát triển

Mở terminal thứ hai:

```powershell
cd frontend
npm install
npm run dev
```

Truy cập:

`http://localhost:5173/`

### 8.5. Build và Preview

Build phiên bản production:

```powershell
npm run build
```

Vite tạo thư mục `dist/`.

Kiểm tra phiên bản production:

```powershell
npm run preview
```

Thông thường, địa chỉ preview là:

`http://localhost:4173/`

### 8.6. Deploy Frontend lên S3

Sau khi build thành công:

1. Mở Amazon S3 Console.
2. Chọn bucket `classroom-digital-twin-24110067`.
3. Mở mục Objects.
4. Upload nội dung bên trong thư mục `frontend/dist/`.
5. Đảm bảo `index.html` nằm ngay tại thư mục gốc của bucket.
6. Truy cập website endpoint để kiểm tra.

Website:

http://classroom-digital-twin-24110067.s3-website-us-east-1.amazonaws.com

Nếu cập nhật mã nguồn frontend, cần build lại và upload phiên bản mới lên S3.

## 9. Cách hệ thống hoạt động

### 9.1. Luồng dữ liệu cảm biến

1. Temperature và Humidity Simulator tạo dữ liệu cảm biến.
2. Simulator gửi dữ liệu thông qua MQTT đến AWS IoT Core.
3. Device Shadow được cập nhật trong phần `reported`.
4. AWS IoT Rule nhận sự kiện `update/accepted`.
5. Rule chuyển dữ liệu đến Lambda `ProcessClassroomSensorData`.
6. Lambda xử lý và lưu dữ liệu vào DynamoDB.
7. CloudWatch Logs ghi lại quá trình thực thi Lambda.

### 9.2. Luồng điều khiển thiết bị

1. Người dùng thao tác trên Dashboard 3D.
2. Frontend gửi yêu cầu PUT đến API Gateway.
3. API Gateway chuyển yêu cầu đến Lambda `ClassroomDeviceAPI`.
4. Lambda cập nhật phần `desired` của AWS IoT Device Shadow.
5. Simulator nhận thông báo `update/delta` qua MQTT.
6. Simulator xử lý lệnh và cập nhật trạng thái trong phần `reported`.
7. Frontend lấy trạng thái mới thông qua API GET.
8. Mô hình 3D cập nhật theo trạng thái thiết bị.

## 10. Một số lưu ý khi sử dụng

### 10.1. Frontend và Device Simulator là hai thành phần độc lập

Frontend đã được triển khai lên S3 nên không cần chạy Vite trên máy local để truy cập website.

Tuy nhiên, Device Simulator vẫn chạy trên máy tính cá nhân.

Do đó:

- Tắt `npm run dev`: Không ảnh hưởng website S3.
- Tắt `npm run preview`: Không ảnh hưởng website S3.
- Tắt Device Simulator: Website vẫn truy cập được nhưng dữ liệu cảm biến không tiếp tục cập nhật từ simulator và các thiết bị mô phỏng không còn nhận, phản hồi lệnh MQTT.

### 10.2. Backend Lambda hoạt động trên AWS

Hai hàm Lambda đã được triển khai lên AWS.

Chúng không phụ thuộc vào việc mở Visual Studio Code hay chạy một tiến trình backend trên máy local.

Thư mục `backend/` chỉ dùng để lưu trữ, chỉnh sửa và quản lý source code.

### 10.3. Bảo mật

Các chứng chỉ và private key của AWS IoT không được đưa lên GitHub.

Không upload các file sau lên S3 website:

- Private key.
- Certificate.
- File `.env`.
- Thông tin xác thực AWS.
- Các thông tin bí mật khác.

Bucket website được cấu hình quyền đọc công khai để phục vụ Static Website Hosting. Không cấp quyền ghi công khai cho người truy cập.

### 10.4. Chi phí AWS

Dự án sử dụng các dịch vụ AWS theo hướng tối giản.

Một số dịch vụ có thể phát sinh chi phí tùy theo số lượng request, dung lượng lưu trữ, thời gian thực thi và hạn mức tài khoản.

Không sử dụng CloudFront trong cấu hình hiện tại nhằm tránh phát sinh thêm dịch vụ và cấu hình không cần thiết.

Cần kiểm tra trạng thái AWS Academy Learner Lab và tài nguyên còn hoạt động sau mỗi lần thực hành.

## 11. Kết quả đạt được

Sau khi hoàn thành các công việc, dự án đã đạt được những kết quả chính:

- Xây dựng mô hình lớp học Digital Twin trực quan bằng Three.js.
- Mô phỏng bốn thiết bị IoT.
- Kết nối các thiết bị với AWS IoT Core bằng MQTT.
- Quản lý trạng thái thiết bị thông qua AWS IoT Device Shadow.
- Xây dựng hai hàm Lambda xử lý dữ liệu cảm biến và điều khiển thiết bị.
- Lưu dữ liệu nhiệt độ và độ ẩm vào DynamoDB.
- Theo dõi hoạt động Lambda thông qua CloudWatch Logs.
- Điều khiển đèn và điều hòa trực tiếp từ giao diện 3D.
- Hoàn thiện bốn chế độ điều hòa Cool, Dry, Fan và Auto với hiệu ứng riêng.
- Triển khai frontend lên S3 Static Website Hosting.
- Tổ chức mã nguồn frontend, backend và simulator thành các thành phần riêng biệt.

## 12. Hướng phát triển

Trong tương lai, dự án có thể được mở rộng theo các hướng:

- Tích hợp phần cứng ESP32 và cảm biến thực tế thay cho simulator.
- Bổ sung biểu đồ theo dõi lịch sử nhiệt độ và độ ẩm.
- Xây dựng chức năng cảnh báo khi nhiệt độ hoặc độ ẩm vượt ngưỡng.
- Cải thiện mô hình 3D với các hiệu ứng thiết bị trực quan hơn.
- Bổ sung xác thực người dùng và phân quyền điều khiển thiết bị.
- Tối ưu quy trình triển khai và quản lý phiên bản.

---

**Project:** Classroom Digital Twin  
**Cloud Platform:** Amazon Web Services  
**Region:** US East (N. Virginia) – `us-east-1`  
**Frontend Hosting:** Amazon S3 Static Website Hosting  
**Backend:** AWS Lambda + API Gateway  
**IoT Platform:** AWS IoT Core  
**Database:** Amazon DynamoDB
