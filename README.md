# A Classroom Digital Twin: Device Shadow and 3D Visualization

\<p align="center">   \<strong>Cloud Computing – Final Project\</strong>\<br>   \<strong>Học kỳ 1 – Năm học 2026–2027\</strong> \</p>

## 1. Thông tin dự án

| Thông tin            | Nội dung                                                     |
| -------------------- | ------------------------------------------------------------ |
| Tên dự án            | A Classroom Digital Twin: Device Shadow and 3D Visualization |
| Môn học              | Cloud Computing                                              |
| Giảng viên hướng dẫn | Huỳnh Xuân Phụng                                             |
| Hình thức thực hiện  | Nhóm 2 người                                                      |
| Nền tảng Cloud       | Amazon Web Services (AWS)                                    |
| Khu vực triển khai   | US East (N. Virginia) – `us-east-1`                          |
| Giai đoạn            | Phase 1 – Working Prototype                                  |
| Thời gian thực hiện  | 4 tuần theo kế hoạch dự án                                   |

## 2. Giới thiệu dự án

### 2.1. Tổng quan

Dự án xây dựng một mô hình Digital Twin (bản sao kỹ thuật số) của một phòng học, trong đó các thiết bị vật lý hoặc thiết bị mô phỏng được đồng bộ trạng thái với hệ thống trên nền tảng AWS.

Hệ thống mô phỏng các thiết bị trong phòng học gồm:

- Hệ thống đèn chiếu sáng.
- Máy điều hòa không khí.
- Cảm biến nhiệt độ.
- Cảm biến độ ẩm.

Trạng thái của các thiết bị được quản lý thông qua AWS IoT Core Device Shadow. Người dùng có thể quan sát trạng thái thiết bị và thực hiện điều khiển thông qua giao diện web 3D được xây dựng bằng Three.js.

Đối với giai đoạn hiện tại, các thiết bị được mô phỏng bằng Python Simulator thay vì sử dụng phần cứng IoT thực tế. Simulator kết nối đến AWS IoT Core thông qua giao thức MQTT trên kết nối TLS.

### 2.2. Mục tiêu

Dự án hướng đến các mục tiêu:

1. Xây dựng hệ thống IoT sử dụng AWS IoT Core.
2. Tạo Thing và Named Shadow cho từng thiết bị.
3. Mô phỏng hoạt động của thiết bị và cảm biến bằng Python.
4. Đồng bộ trạng thái giữa thiết bị mô phỏng và AWS Device Shadow.
5. Sử dụng AWS Lambda để xử lý dữ liệu và yêu cầu điều khiển.
6. Sử dụng API Gateway để cung cấp API cho ứng dụng web.
7. Lưu trữ dữ liệu cảm biến bằng Amazon DynamoDB.
8. Xây dựng giao diện Digital Twin 3D bằng Three.js.
9. Tạo khả năng điều khiển thiết bị từ giao diện web và quan sát sự thay đổi trạng thái.

### 2.3. Phạm vi thực hiện

Trong giai đoạn Phase 1, dự án tập trung xây dựng một phiên bản hoạt động được (Working Prototype), chứng minh khả năng kết nối và đồng bộ giữa thiết bị mô phỏng, AWS Cloud và giao diện 3D.

Hệ thống sử dụng AWS IoT Core, Lambda, API Gateway, DynamoDB và dự kiến sử dụng S3 để triển khai giao diện web.

AWS IoT TwinMaker không được sử dụng trong dự án.

---

## 3. Kiến trúc hệ thống

### 3.1. Sơ đồ kiến trúc

```mermaid
flowchart TB
    subgraph Local["LOCAL ENVIRONMENT"]
        SIM["Python Device Simulator"]
        WEB["Three.js Web Application"]
    end

    subgraph AWS["AWS CLOUD - us-east-1"]
        IOT["AWS IoT Core"]
        SHADOW["Device Shadow - deviceState"]
        RULE["IoT Rule"]
        L1["Lambda - ProcessClassroomSensorData"]
        L2["Lambda - ClassroomDeviceAPI"]
        API["Amazon API Gateway"]
        DB[("Amazon DynamoDB")]
        S3["Amazon S3 - Planned Hosting"]
    end

    SIM <-->|MQTT over TLS| IOT
    IOT <--> SHADOW
    IOT --> RULE
    RULE --> L1
    L1 --> DB

    WEB <-->|HTTP GET / PUT| API
    API --> L2
    L2 <--> SHADOW

    S3 -.->|Future deployment| WEB
```

*Lưu ý: S3 hosting là thành phần dự kiến triển khai, chưa được hoàn thành tại thời điểm cập nhật README.*

### 3.2. Luồng hoạt động

**Luồng 1 – Thu thập dữ liệu cảm biến**

1. Python Simulator tạo dữ liệu nhiệt độ và độ ẩm.
2. Simulator gửi dữ liệu thông qua MQTT đến AWS IoT Core.
3. Thiết bị cập nhật trạng thái `reported` trong Device Shadow.
4. AWS IoT Rule theo dõi các thông báo cập nhật Shadow.
5. IoT Rule chuyển dữ liệu đến Lambda `ProcessClassroomSensorData`.
6. Lambda xử lý và lưu dữ liệu vào DynamoDB.

**Luồng 2 – Điều khiển thiết bị**

1. Người dùng thao tác trên Dashboard.
2. Frontend gửi HTTP PUT đến API Gateway.
3. API Gateway chuyển yêu cầu đến Lambda `ClassroomDeviceAPI`.
4. Lambda cập nhật trạng thái `desired` trong AWS IoT Device Shadow.
5. Thiết bị mô phỏng nhận thông báo `delta` qua MQTT.
6. Simulator xử lý lệnh và cập nhật trạng thái `reported`.
7. Frontend truy vấn lại Shadow để hiển thị trạng thái mới.

**Luồng 3 – Hiển thị Digital Twin**

1. Frontend truy vấn trạng thái thiết bị thông qua API.
2. Dashboard cập nhật thông số nhiệt độ, độ ẩm và trạng thái thiết bị.
3. Three.js thay đổi trạng thái hiển thị của mô hình 3D.
4. Người dùng có thể quan sát sự thay đổi trực tiếp trên mô hình phòng học.

---

## 4. Công nghệ và dịch vụ sử dụng

### 4.1. AWS Services

| Dịch vụ               | Vai trò                             | Trạng thái                     |
| --------------------- | ----------------------------------- | ------------------------------ |
| AWS IoT Core          | Quản lý thiết bị và kết nối MQTT    | Đã triển khai                  |
| AWS IoT Device Shadow | Lưu trữ trạng thái desired/reported | Đã triển khai                  |
| AWS Lambda            | Xử lý API và dữ liệu cảm biến       | Đã triển khai                  |
| Amazon API Gateway    | Cung cấp API HTTP cho frontend      | Đã triển khai                  |
| Amazon DynamoDB       | Lưu lịch sử dữ liệu cảm biến        | Đã triển khai                  |
| Amazon S3             | Hosting frontend                    | Chưa triển khai                |
| Amazon CloudWatch     | Theo dõi log và hoạt động Lambda    | Cần hoàn thiện phần minh chứng |

### 4.2. Công nghệ phát triển

| Công nghệ                  | Mục đích                                 |
| -------------------------- | ---------------------------------------- |
| Python 3.13                | Xây dựng thiết bị mô phỏng               |
| Paho MQTT 2.2.0            | Kết nối MQTT đến AWS IoT Core            |
| JavaScript                 | Xây dựng logic frontend                  |
| Three.js                   | Dựng mô hình phòng học 3D                |
| HTML5                      | Cấu trúc giao diện                       |
| CSS3                       | Thiết kế giao diện Dashboard             |
| Node.js / npm              | Quản lý và chạy môi trường frontend Vite |
| Vite 8.4.1                 | Frontend development server              |
| AWS SDK for Python (Boto3) | Truy cập AWS từ Lambda                   |
| Git / GitHub               | Quản lý source code                      |

---

## 5. AWS IoT Core – Thiết bị và Device Shadow

### 5.1. Danh sách Things

Hệ thống đã tạo 4 AWS IoT Things:

| Thing Name               | Loại thiết bị      | Chức năng           |
| ------------------------ | ------------------ | ------------------- |
| Classroom-Light-01       | Lighting Device    | Điều khiển đèn      |
| Classroom-AC-01          | Air Conditioner    | Điều khiển điều hòa |
| Classroom-Temperature-01 | Temperature Sensor | Đo nhiệt độ         |
| Classroom-Humidity-01    | Humidity Sensor    | Đo độ ẩm            |

Mỗi Thing được cấu hình:

- Một chứng chỉ X.509 riêng.
- Một IoT Policy tương ứng.
- Quyền kết nối MQTT và truy cập các topic Device Shadow cần thiết.

### 5.2. Named Shadow

Mỗi thiết bị sử dụng Named Shadow có tên:

`deviceState`

Cấu trúc dữ liệu ví dụ:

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

Trong đó:

- `desired`: Trạng thái mà hệ thống mong muốn thiết bị đạt được.
- `reported`: Trạng thái mà thiết bị báo cáo đang thực hiện.
- `delta`: Những khác biệt giữa desired và reported.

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

---

## 6. Python Device Simulator

### 6.1. Chức năng

Python Simulator được xây dựng để mô phỏng 4 thiết bị trong phòng học.

Các chức năng chính:

- Kết nối AWS IoT Core thông qua MQTT over TLS.
- Sử dụng chứng chỉ riêng cho từng thiết bị.
- Đăng ký nhận các thông báo Device Shadow.
- Nhận lệnh điều khiển thông qua topic `update/delta`.
- Cập nhật trạng thái `reported` sau khi xử lý lệnh.
- Sinh dữ liệu cảm biến nhiệt độ và độ ẩm theo chu kỳ 30 giây.

### 6.2. Cấu trúc code

```text
simulator/
├── mqtt_client.py
├── device_simulator.py
└── requirements.txt
```

### 6.3. Thư viện

File `requirements.txt`:

```text
paho-mqtt
```

Cài đặt:

```powershell
pip install -r simulator/requirements.txt
```

---

## 7. AWS Lambda và API Gateway

### 7.1. Lambda – ProcessClassroomSensorData

Chức năng:

- Nhận dữ liệu từ AWS IoT Rule.
- Đọc `deviceId`, `temperature` và `humidity`.
- Tạo timestamp theo Unix epoch milliseconds.
- Chuyển đổi số liệu sang Decimal để tương thích DynamoDB.
- Ghi dữ liệu vào bảng `ClassroomSensorHistory`.

### 7.2. Lambda – ClassroomDeviceAPI

Chức năng:

- Nhận yêu cầu GET và PUT từ API Gateway.
- Đọc trạng thái Named Shadow.
- Cập nhật desired state.
- Kiểm tra danh sách thiết bị được phép thao tác.
- Xử lý lỗi AWS SDK và trả về HTTP response dạng JSON.

### 7.3. API Gateway

Tên API:

`ClassroomDigitalTwinAPI`

Base URL hiện tại:

```text
https://4mk5aifxoj.execute-api.us-east-1.amazonaws.com
```

Các endpoint:

| Method | Endpoint              | Chức năng              |
| ------ | --------------------- | ---------------------- |
| GET    | `/devices/{deviceId}` | Đọc Device Shadow      |
| PUT    | `/devices/{deviceId}` | Cập nhật desired state |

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

API Gateway được cấu hình CORS để frontend chạy trên `http://localhost:5173` có thể gửi yêu cầu GET, PUT và OPTIONS.

---

## 8. Amazon DynamoDB – Lưu trữ dữ liệu cảm biến

Tên bảng:

`ClassroomSensorHistory`

Cấu hình:

| Thuộc tính             | Giá trị              |
| ---------------------- | -------------------- |
| Partition Key          | `deviceId` – String  |
| Sort Key               | `timestamp` – Number |
| Billing Mode           | On-demand            |
| Global Secondary Index | Chưa cấu hình        |
| DynamoDB Streams       | Chưa sử dụng         |

Ví dụ một bản ghi:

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

### Kết quả ghi nhận

Trong lần kiểm tra DynamoDB đã ghi nhận 9 bản ghi:

| Thiết bị           | Số bản ghi quan sát được | Một số giá trị mẫu              |
| ------------------ | -----------------------: | ------------------------------- |
| Temperature Sensor |                        5 | 27.6, 28.5, 28.1, 27.0, 31.2 °C |
| Humidity Sensor    |                        4 | 76.7, 61.5, 51.1, 77.0 %        |
| Tổng               |                        9 | 9 bản ghi                       |

Đây là số bản ghi được quan sát tại một thời điểm trong quá trình thử nghiệm, không phải tổng số dữ liệu của toàn bộ dự án.

---

## 9. Frontend – Three.js Digital Twin

### 9.1. Mô hình 3D

Frontend sử dụng Three.js để xây dựng mô hình phòng học với:

- Sàn và tường phòng học.
- Bảng giảng dạy.
- Bàn ghế học sinh.
- Bàn giáo viên.
- Hệ thống đèn trần.
- Máy điều hòa.
- Cảm biến nhiệt độ.
- Cảm biến độ ẩm.

Người dùng có thể quan sát mô hình và tương tác với không gian 3D.

### 9.2. Dashboard

Dashboard gồm hai khu vực chính:

**Environmental Monitoring**

- Hiển thị nhiệt độ.
- Hiển thị độ ẩm.
- Lấy dữ liệu từ AWS Device Shadow.

**Device Control**

- Bật/tắt hệ thống đèn.
- Điều chỉnh độ sáng.
- Bật/tắt điều hòa.
- Điều chỉnh nhiệt độ cài đặt.
- Chọn chế độ điều hòa: Cool, Dry, Fan, Auto.

Frontend truy vấn trạng thái thiết bị định kỳ 10 giây để cập nhật giao diện.

### 9.3. Đồng bộ mô hình 3D

Đã triển khai đồng bộ trạng thái bật/tắt và độ sáng của hệ thống đèn với mô hình 3D.

Đã triển khai đồng bộ trạng thái bật/tắt và nhiệt độ cài đặt của điều hòa.

Các hiệu ứng trực quan riêng cho từng chế độ điều hòa vẫn đang được phát triển.

---

## 10. Kết quả kiểm thử

### 10.1. Kiểm thử kết nối IoT

Kết quả quan sát:

- 4/4 thiết bị kết nối thành công đến AWS IoT Core.
- Các thiết bị nhận được trạng thái Shadow.
- Các thiết bị có thể gửi dữ liệu reported.
- Các thiết bị điều khiển nhận được thông báo delta.

### 10.2. Kiểm thử điều khiển đèn

Đã thực hiện:

1. Gửi yêu cầu PUT thay đổi đèn sang OFF.
2. Thay đổi độ sáng về 30%.
3. Kiểm tra thông báo delta trên Python Simulator.
4. Kiểm tra reported state trong AWS Device Shadow.
5. Kiểm tra sự thay đổi ánh sáng trên mô hình 3D.

Kết quả: Điều khiển đèn thông qua API và đồng bộ mô hình 3D hoạt động.

### 10.3. Kiểm thử điều hòa

Đã thực hiện yêu cầu điều khiển điều hòa:

```json
{
  "state": {
    "desired": {
      "power": "ON",
      "temperature": 26,
      "mode": "cool"
    }
  }
}
```

Kết quả quan sát:

- Simulator nhận được lệnh thay đổi nhiệt độ.
- Thiết bị cập nhật reported state.
- AWS Device Shadow ghi nhận trạng thái ON, nhiệt độ 26°C và chế độ Cool.
- Dashboard hiển thị trạng thái tương ứng.

### 10.4. Kiểm thử lưu trữ dữ liệu

- IoT Rule `SaveClassroomSensorData` hoạt động.
- Lambda `ProcessClassroomSensorData` nhận dữ liệu.
- DynamoDB ghi nhận 9 bản ghi trong lần kiểm tra đã nêu.

### 10.5. Tổng hợp kết quả

| Hạng mục                                | Kết quả         |
| --------------------------------------- | --------------- |
| Tạo 4 IoT Things                        | Thành công      |
| Tạo 4 Named Shadows                     | Thành công      |
| Kết nối MQTT/TLS                        | Thành công      |
| Nhận Device Shadow delta                | Thành công      |
| Cập nhật reported state                 | Thành công      |
| Ghi dữ liệu DynamoDB                    | Thành công      |
| Lambda xử lý dữ liệu cảm biến           | Thành công      |
| API Gateway GET                         | Thành công      |
| API Gateway PUT                         | Thành công      |
| Dashboard truy vấn AWS                  | Thành công      |
| Điều khiển đèn trên Dashboard           | Thành công      |
| Đồng bộ đèn với mô hình 3D              | Thành công      |
| Điều khiển điều hòa                     | Thành công      |
| Đồng bộ trạng thái điều hòa cơ bản      | Thành công      |
| Hosting frontend bằng S3                | Chưa triển khai |
| Hiệu ứng trực quan Cool/Dry/Fan/Auto    | Chưa hoàn thiện |
| Kiểm thử tổng thể và đánh giá hiệu năng | Chưa hoàn thành |

---

## 11. Cấu trúc thư mục dự án

```text
Classroom-Digital-Twin/
│
├── simulator/
│   ├── mqtt_client.py
│   ├── device_simulator.py
│   └── requirements.txt
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── src/
│       ├── main.js
│       ├── dashboard.js
│       └── style.css
│
├── backend/
│   └── (Chưa triển khai module riêng)
│
├── docs/
│   └── (Đang bổ sung tài liệu và minh chứng)
│
├── certificates/
│   └── (Chứng chỉ AWS IoT – không đưa lên GitHub)
│
├── .venv/
│   └── (Python virtual environment – không đưa lên GitHub)
│
└── .gitignore
```

**Lưu ý:** Logic backend hiện được triển khai trực tiếp trên AWS Lambda. Thư mục `backend/` chưa được sử dụng để lưu mã nguồn Lambda. Việc tổ chức mã nguồn Lambda vào repository là công việc cần bổ sung.

---

## 12. Hướng dẫn cài đặt và chạy dự án

### 12.1. Yêu cầu môi trường

- Windows 10/11.
- Python 3.13.
- Node.js và npm.
- Visual Studio Code.
- Git.
- Tài khoản AWS Academy Learner Lab.
- AWS Region `us-east-1`.

### 12.2. Clone repository

```powershell
git clone https://github.com/MaDaiVi/FinalProject_Cloud_Computing.git

cd FinalProject_Cloud_Computing
```

### 12.3. Cài đặt Python Simulator

Tạo virtual environment:

```powershell
py -3.13 -m venv .venv
```

Kích hoạt:

```powershell
.\.venv\Scripts\Activate.ps1
```

Cài thư viện:

```powershell
pip install -r simulator/requirements.txt
```

Đặt các chứng chỉ AWS IoT tương ứng vào thư mục `certificates/` theo cấu trúc mà Simulator yêu cầu.

Cập nhật AWS IoT endpoint và đường dẫn chứng chỉ trong cấu hình Simulator nếu cần.

Chạy:

```powershell
python simulator/device_simulator.py
```

### 12.4. Chạy Frontend

Mở một Terminal khác:

```powershell
cd frontend
```

Cài đặt dependencies:

```powershell
npm install
```

Chạy Vite:

```powershell
npm run dev
```

Truy cập:

```text
http://localhost:5173/
```

### 12.5. Cấu hình AWS

Để hệ thống hoạt động đầy đủ, cần có các tài nguyên AWS đã được cấu hình:

- 4 IoT Things.
- 4 IoT Certificates và Policies.
- 4 Named Shadows.
- IoT Rule `SaveClassroomSensorData`.
- Lambda `ProcessClassroomSensorData`.
- Lambda `ClassroomDeviceAPI`.
- DynamoDB `ClassroomSensorHistory`.
- API Gateway `ClassroomDigitalTwinAPI`.

Cần bảo đảm Lambda có quyền truy cập IoT Data Plane và DynamoDB thông qua IAM execution role phù hợp.

**Bảo mật:** Không commit private key, certificate, thông tin xác thực AWS hoặc các file cấu hình chứa secret lên GitHub.

---

## 13. Những phần chưa hoàn thành

Tại thời điểm cập nhật tài liệu, dự án vẫn đang trong giai đoạn phát triển.

| Hạng mục               | Tình trạng                 | Công việc cần làm                                |
| ---------------------- | -------------------------- | ------------------------------------------------ |
| S3 Hosting             | Chưa thực hiện             | Triển khai frontend lên S3                       |
| Backend source code    | Chưa tổ chức               | Tách và lưu mã Lambda vào repository             |
| CloudWatch             | Chưa hoàn thiện minh chứng | Tổng hợp log và theo dõi hoạt động               |
| Hiệu ứng điều hòa 3D   | Đang phát triển            | Thể hiện trực quan các chế độ                    |
| Lịch sử cảm biến       | Mới lưu DynamoDB           | Xây dựng chức năng truy vấn và hiển thị lịch sử  |
| Kiểm thử tổng thể      | Chưa hoàn thành            | Kiểm thử toàn bộ luồng từ simulator đến frontend |
| Bảo mật API            | Cần cải thiện              | Xem xét xác thực và phân quyền                   |
| Tối ưu chi phí         | Chưa có báo cáo cuối cùng  | Theo dõi và tổng hợp chi phí AWS                 |
| Tài liệu và minh chứng | Đang bổ sung               | Hoàn thiện sơ đồ, ảnh chụp và báo cáo            |

---

## 14. Hạn chế và hướng khắc phục

### 14.1. Chưa sử dụng thiết bị phần cứng thực tế

**Hạn chế:**

Các thiết bị hiện được mô phỏng bằng Python. Do đó, kết quả chưa phản ánh đầy đủ độ trễ, nhiễu và sự cố có thể xảy ra trong môi trường IoT thực tế.

**Hướng khắc phục:**

Có thể tích hợp ESP32 và các cảm biến thực tế trong giai đoạn tiếp theo để kiểm tra khả năng hoạt động với phần cứng.

### 14.2. Dữ liệu cảm biến được tạo ngẫu nhiên

**Hạn chế:**

Dữ liệu hiện tại được tạo bởi Simulator nên chưa phản ánh điều kiện nhiệt độ và độ ẩm thực tế của phòng học.

**Hướng khắc phục:**

Tích hợp cảm biến vật lý và xây dựng cơ chế kiểm tra tính hợp lệ của dữ liệu trước khi lưu trữ.

### 14.3. Chưa có cơ chế xác thực người dùng

**Hạn chế:**

API hiện tập trung vào chức năng điều khiển thiết bị và chưa xây dựng hệ thống đăng nhập, xác thực và phân quyền người dùng hoàn chỉnh.

**Hướng khắc phục:**

Có thể bổ sung cơ chế xác thực phù hợp, giới hạn quyền điều khiển và bảo vệ API.

### 14.4. Hiệu ứng 3D chưa phản ánh đầy đủ chế độ điều hòa

**Hạn chế:**

Mô hình hiện hiển thị trạng thái bật/tắt và nhiệt độ cài đặt, nhưng các chế độ Cool, Dry, Fan và Auto chưa có hiệu ứng trực quan khác biệt hoàn chỉnh.

**Hướng khắc phục:**

Xây dựng hiệu ứng luồng khí, màu sắc và chuyển động riêng cho từng chế độ bằng Three.js.

### 14.5. Chưa triển khai frontend lên môi trường Cloud

**Hạn chế:**

Frontend hiện chạy trên máy tính cá nhân bằng Vite development server.

**Hướng khắc phục:**

Triển khai frontend lên Amazon S3 để người dùng có thể truy cập từ trình duyệt mà không cần chạy development server trên máy cá nhân.

### 14.6. Chưa có báo cáo hiệu năng và chi phí đầy đủ

**Hạn chế:**

Chưa có số liệu kiểm thử dài hạn về độ trễ, thông lượng, độ ổn định và chi phí vận hành.

**Hướng khắc phục:**

Sử dụng CloudWatch để tổng hợp log và metrics, thực hiện kiểm thử trong một khoảng thời gian xác định, sau đó lập bảng tổng hợp chi phí AWS.

---

## 15. Kế hoạch phát triển tiếp theo

| Giai đoạn          | Công việc                                            |
| ------------------ | ---------------------------------------------------- |
| Hoàn thiện Week 3  | Hoàn thiện mô hình 3D và hiệu ứng thiết bị           |
| Hoàn thiện Week 3  | Triển khai frontend lên S3                           |
| Hoàn thiện backend | Tổ chức mã Lambda trong repository                   |
| Week 4             | Kiểm thử toàn bộ hệ thống                            |
| Week 4             | Hoàn thiện CloudWatch và đánh giá chi phí            |
| Week 4             | Hoàn thiện sơ đồ kiến trúc và báo cáo                |
| Week 4             | Chuẩn bị ảnh minh chứng và video demo tối đa 10 phút |

---

## 16. Quản lý chi phí AWS

Dự án ưu tiên sử dụng các dịch vụ serverless và hạn chế tài nguyên có chi phí duy trì cao.

Các lựa chọn thiết kế:

- Sử dụng AWS Lambda thay vì duy trì máy chủ backend riêng.
- Sử dụng DynamoDB On-demand để tránh phải dự đoán trước dung lượng đọc/ghi.
- Chạy Python Simulator trên máy tính cá nhân thay vì triển khai EC2.
- Hạn chế tần suất gửi dữ liệu cảm biến.
- Không sử dụng NAT Gateway, RDS hoặc EC2 trong kiến trúc hiện tại.

**Chi phí thực tế:** Chưa có số liệu tổng kết chính thức. Chi phí cần được kiểm tra trong AWS Billing/Cost Management và đối chiếu với giới hạn của AWS Academy Learner Lab trước khi báo cáo.

Việc sử dụng Learner Lab không đồng nghĩa với việc mọi dịch vụ đều miễn phí hoặc không có giới hạn.

---

## 17. Minh chứng và tài liệu báo cáo

Các minh chứng cần được bổ sung vào thư mục `docs/`:

- Sơ đồ kiến trúc AWS.
- Ảnh chụp 4 Things trong AWS IoT Core.
- Ảnh chụp Named Shadows.
- Ảnh kết nối MQTT của Python Simulator.
- Ảnh kết quả điều khiển thiết bị.
- Ảnh DynamoDB chứa dữ liệu cảm biến.
- Ảnh cấu hình và kết quả Lambda.
- Ảnh API Gateway.
- Ảnh giao diện Digital Twin 3D.
- Ảnh kết quả kiểm thử tổng thể.
- Báo cáo chi phí AWS.

Các ảnh minh chứng cần thể hiện đúng kết quả thực tế, kèm thời điểm thực hiện và AWS Region khi phù hợp. Không đưa thông tin bí mật hoặc private key vào tài liệu công khai.

---

## 18. Kết luận

Dự án đã xây dựng được nền tảng Digital Twin cho phòng học thông qua việc tích hợp Python Device Simulator, AWS IoT Core Device Shadow, AWS Lambda, API Gateway, DynamoDB và giao diện 3D Three.js.

Các chức năng quan trọng như kết nối MQTT/TLS, đồng bộ desired/reported state, điều khiển đèn và điều hòa, thu thập dữ liệu cảm biến và lưu trữ dữ liệu trên DynamoDB đã được triển khai và kiểm tra ở mức prototype.

Tuy nhiên, hệ thống vẫn cần hoàn thiện một số thành phần như triển khai frontend lên S3, tổ chức source code backend, xây dựng hiệu ứng trực quan đầy đủ cho điều hòa, kiểm thử tổng thể, bổ sung minh chứng và đánh giá chi phí.

Mục tiêu của giai đoạn tiếp theo là hoàn thiện một hệ thống Digital Twin có thể trình diễn xuyên suốt từ thiết bị mô phỏng, AWS Cloud đến giao diện web 3D, đồng thời đáp ứng các yêu cầu báo cáo của học phần Cloud Computing.

---

## 19. Repository

GitHub: [https://github.com/MaDaiVi/FinalProject_Cloud_Computing](https://github.com/MaDaiVi/FinalProject_Cloud_Computing)

**Project:** A Classroom Digital Twin: Device Shadow and 3D Visualization

**Course:** Cloud Computing – HK1 2026–2027

**Instructor:** Huỳnh Xuân Phụng
