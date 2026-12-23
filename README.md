# A Classroom Digital Twin: Device Shadow and 3D Visualization

## 1. Thông tin dự án

| Thông tin            | Nội dung                                                     |
| -------------------- | ------------------------------------------------------------ |
| Tên dự án            | A Classroom Digital Twin: Device Shadow and 3D Visualization |
| Môn học              | Cloud Computing                                              |
| Giảng viên hướng dẫn | TS.Huỳnh Xuân Phụng                                          |
| Hình thức thực hiện  | Nhóm 2 người                                                 |
| Nền tảng Cloud       | Amazon Web Services (AWS)                                    |
| Khu vực triển khai   | US East (N. Virginia) – `us-east-1`                          |
| Thời gian thực hiện  | 4 tuần theo kế hoạch dự án                                   |
| Sinh viên thực hiện  | Mã Đại Vĩ 24110067                                           |
| Sinh viên thực hiện  | Nguyễn Đặng Gia Bảo 24110007                                 |

## 2. Giới thiệu dự án
### 2.1. Tổng quan

Dự án xây dựng một mô hình Digital Twin của một phòng học, trong đó các thiết bị vật lý hoặc thiết bị mô phỏng được đồng bộ trạng thái với hệ thống trên nền tảng AWS.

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

### Kết quả ghi nhận thực tế ở AWS
Dữ liệu như là nhiệt độ và độ ẩm được gửi theo kiểu real time và ghi nhận ở DynamoDB.
Cách cụ thể để xem được dữ liệu được ghi lại này là: Vào DynamoDB ->Chọn Explore Items rồi chọn ClassroomSensorHistory->Sau đó tiếp tục nhìn vào dưới phần Table: ClassroomSensorHistory - Items returned để xem các giá trị dữ liệu được trả về. Do là độ ẩm trả ra nhiều quá không thấy được luôn phần của nhiệt độ, nên là thầy có thể check dữ liệu nhiệt độ trả về bằng cách vào Filter ->Chọn deviceId -> Chọn Equals to-> Nhập Value là Classroom-Temperature-01 và chọn Run để xem dữ liệu trả về ở phần Table: ClassroomSensorHistory.

Cụ thể các giá trị mà chúng em ghi nhận được như sau

| Thiết bị           | Số bản ghi quan sát được tại thời điểm hoàn thành readme này | Một số giá trị mẫu              |
| ------------------ | -----------------------------------------------------------: | ------------------------------- |
| Temperature Sensor |                                                           50 | 27.6, 28.5, 28.1, 27.0, 31.2 °C |
| Humidity Sensor    |                                                           50 | 76.7, 61.5, 51.1, 77.0 %        |

Đây là số bản ghi được quan sát tại một thời điểm trong quá trình thử nghiệm, cụ thể là em lấy 5 bản ghi đầu tiên để dẫn chứng số liệu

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

Do là vấn đề bảo mật nên em sẽ không commit private key, certificate, thông tin xác thực AWS hoặc các file cấu hình chứa secret lên GitHub.

## 13. Những phần chưa hoàn thành

Tại thời điểm cập nhật tài liệu, dự án vẫn đang trong giai đoạn phát triển.

| Hạng mục               | Tình trạng                 | Công việc cần làm                                |
| ---------------------- | -------------------------- | ------------------------------------------------ |
| S3 Hosting             | Chưa thực hiện             | Triển khai frontend lên S3                       |
| Backend source code    | Chưa tổ chức               | Tách và lưu mã Lambda vào repository             |
| Hiệu ứng điều hòa 3D   | Đang phát triển            | Thể hiện trực quan các chế độ                    |
| Lịch sử cảm biến       | Mới lưu DynamoDB           | Xây dựng chức năng truy vấn và hiển thị lịch sử  |
| Kiểm thử tổng thể      | Chưa hoàn thành            | Kiểm thử toàn bộ luồng từ simulator đến frontend |
| Bảo mật API            | Cần cải thiện              | Xem xét xác thực và phân quyền                   |
| Tài liệu và minh chứng | Đang bổ sung               | Hoàn thiện sơ đồ, ảnh chụp và báo cáo            |


## 14. Những hạn chế hiện tại của project
Đầu tiên là Project của tụi em hiện tại có tích hợp hiển thị trạng thái bật tắt của máy lạnh nhưng chỉ dừng lại ở việc là hiển thị màu sắc thay đổi khi bật tắt thôi chứ chưa thể hiện rõ các hiệu ứng Cool, Dry, Fan và Auto của máy lạnh. Hạn chế thứ hai đó là Frontend của tụi em hiện tại chạy trên máy tính cá nhân bằng Vite development server và chưa triển khai frontend lên môi trường Cloud. Thứ ba là khi chạy project thì tụi em thấy độ trễ khi mà tương tác từ dashboard với lớp học còn khá là chậm, ví dụ như em thực hiện bật đèn thì phải khoảng 10 giây sau mới thấy rõ sự thay đổi, mặc dù ghi log theo thời gian thực ở vscode thì hiển thị ngay nhưng mà ở dao diện thì em thấy khá là chậm

## 15. Kế hoạch phát triển tiếp theo của nhóm

| Công việc                                            |
| ---------------------------------------------------- |
| Hoàn thiện mô hình 3D và hiệu ứng thiết bị           |
| Triển khai frontend lên S3                           |
| Tổ chức mã Lambda trong repository                   |
| Kiểm thử toàn bộ hệ thống                            |
| Hoàn thiện CloudWatch và đánh giá chi phí            |
| Hoàn thiện sơ đồ kiến trúc và báo cáo                |
| Chuẩn bị ảnh minh chứng và video demo tối đa 10 phút |
## 16. Quản lý chi phí AWS
Dự án ưu tiên sử dụng các dịch vụ serverless và hạn chế tài nguyên có chi phí duy trì cao.

Các lựa chọn thiết kế:

- Sử dụng AWS Lambda thay vì duy trì máy chủ backend riêng.
- Sử dụng DynamoDB On-demand để tránh phải dự đoán trước dung lượng đọc/ghi.
- Chạy Python Simulator trên máy tính cá nhân thay vì triển khai EC2.
- Hạn chế tần suất gửi dữ liệu cảm biến.
- Không sử dụng NAT Gateway, RDS hoặc EC2 trong kiến trúc hiện tại.
## 17. Kết luận

Dự án đã xây dựng được nền tảng Digital Twin cho phòng học thông qua việc tích hợp Python Device Simulator, AWS IoT Core Device Shadow, AWS Lambda, API Gateway, DynamoDB và giao diện 3D Three.js.

Các chức năng quan trọng như kết nối MQTT/TLS, đồng bộ desired/reported state, điều khiển đèn và điều hòa, thu thập dữ liệu cảm biến và lưu trữ dữ liệu trên DynamoDB đã được triển khai và kiểm tra ở mức prototype.

Tuy nhiên, hệ thống vẫn cần hoàn thiện một số thành phần như triển khai frontend lên S3, tổ chức source code backend, xây dựng hiệu ứng trực quan đầy đủ cho điều hòa, kiểm thử tổng thể, bổ sung minh chứng và đánh giá chi phí.

Mục tiêu của giai đoạn tiếp theo là hoàn thiện một hệ thống Digital Twin có thể trình diễn xuyên suốt từ thiết bị mô phỏng, AWS Cloud đến giao diện web 3D, đồng thời đáp ứng các yêu cầu báo cáo của học phần Cloud Computing.
## 18. Repository

GitHub: [https://github.com/MaDaiVi/FinalProject_Cloud_Computing](https://github.com/MaDaiVi/FinalProject_Cloud_Computing)

**Project:** A Classroom Digital Twin: Device Shadow and 3D Visualization

**Course:** Cloud Computing – HK1 2026–2027

**Instructor:** TS.Huỳnh Xuân Phụng
## 19. Quy trình kiểm thử tuần 3

Phần này hướng dẫn chạy lại ba nội dung sau tuần 2. Các kết quả dưới đây là **tiêu chí để đối chiếu**. Khi thực hành, ghi kết quả thực tế và chụp màn hình của chính phiên lab đang chạy.

### 19.1. Chuẩn bị

Dùng AWS CloudShell tại `us-east-1`. Mã tuần 3 nằm ở [phiên bản 1718aba](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/tree/1718aba84ca308a5d8770f96ef634e59bb4ceab2). Chạy trong thư mục mới để giữ nguyên bản làm việc hiện tại.

```bash
git clone -b NguyenDangGiaBao_24110007 https://github.com/MaDaiVi/FinalProject_Cloud_Computing.git twin-test-w3
cd twin-test-w3
git switch --detach 1718aba84ca308a5d8770f96ef634e59bb4ceab2
export AWS_DEFAULT_REGION=us-east-1
aws sts get-caller-identity --query Account --output text
date -u
```

Kiểm tra Account ID với hằng `ACCOUNT` trong [run.py](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/blob/1718aba/backend/run.py) và điều kiện kiểm tra tài khoản trong [site.py](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/blob/1718aba/backend/site.py). Nếu dùng Learner Lab khác, thay ID, tên bucket nền và tag Owner trong bản sao theo tài khoản của mình. Giữ nguyên kiểm tra tài khoản và dùng LabRole. Khi chụp, giữ lại Account ID, Region, thời gian và che khóa truy cập.

### 19.2. Kiểm thử S3 Static Website Hosting

**Mục tiêu.** Mở lớp học 3D bằng URL website của S3 trên một trình duyệt không đăng nhập AWS.

1. Từ thư mục `twin-test-w3`, đóng gói giao diện. Script S3 cần đúng ba tên tệp dưới đây. Dùng Node.js 22.12 trở lên và npm.

```bash
(
  set -e
  cd frontend
  npm ci
  npx --yes esbuild@0.25.12 src/main.js --bundle --format=esm --outfile=../site/app.js
  sed -e 's|/src/main.js|./app.js|' -e 's|</head>|<link rel="stylesheet" href="./app.css"></head>|' index.html > ../site/index.html
  ls -lh ../site/{index.html,app.js,app.css}
)
```

2. Khi cả ba tệp đã tạo thành công và được phép công khai giao diện, chạy `python3 backend/site.py`. Script tạo bucket tạm, đặt trang mặc định là `index.html` và cho phép đọc ba tệp trên. Không đưa khóa AWS hay chứng chỉ vào giao diện. Nếu lab chặn public policy, ghi lại lỗi và giữ nguyên bảo mật cấp tài khoản.
3. Giữ terminal mở. Sao chép URL ở dòng `WEBSITE` sang cửa sổ ẩn danh. Đối chiếu với **S3 → bucket vừa tạo → Properties → Static website hosting → Bucket website endpoint**. Dùng đúng địa chỉ HTTP do S3 cấp. Mở riêng URL object HTTPS chưa đủ để xác nhận chức năng website.
4. Tải lại trang, xoay góc nhìn và kiểm tra bảng điều khiển. Chạy phần giao diện ở mục 19.4 ngay trong phiên này trước khi dọn bucket.

**Đạt khi** log có `HTTP 200` cho từng tệp, trang hiển thị đủ mô hình và bảng điều khiển sau khi tải lại. Nếu trang trắng, mở Network để tìm tệp lỗi và kiểm tra đường dẫn JS, CSS trong `site/index.html`.

**Ảnh cần chụp:** endpoint trong Properties, log ba tệp và cửa sổ trình duyệt có thanh địa chỉ cùng mô hình 3D. Bucket tự dọn sau khoảng 20 phút. Có thể nhấn Ctrl+C sau khi chụp xong và kiểm tra dòng `DELETED`.

### 19.3. Kiểm thử triển khai lại Lambda từ backend/

**Mục tiêu.** Xác nhận có thể tạo và gọi Lambda từ [mã nguồn app.py](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/blob/1718aba/backend/app.py). Đây là hàm kiểm thử tạm, không ghi đè hai hàm đã triển khai từ Console ở tuần trước.

1. Kiểm tra bucket nền `classroom-twin-w1` và hai tag `Project`, `Owner` khớp với `TAGS` trong script. Trong IoT Core, kiểm tra bốn Thing `Classroom-Light-01`, `Classroom-AC-01`, `Classroom-Temperature-01`, `Classroom-Humidity-01` đều có named shadow `deviceState`.
2. Dừng simulator đang chạy. Chỉ thực hiện trên bộ shadow thử có trạng thái mặc định, mỗi phần chỉ chứa khóa `welcome` hoặc rỗng. Nếu gặp `non-demo state: stop`, dừng và kiểm tra dữ liệu hiện có, không xóa trạng thái để ép chạy.
3. Chạy trong thư mục gốc của bản tuần 3. Nếu terminal đầu đang chạy website, mở tab CloudShell thứ hai và vào lại `twin-test-w3`.

```bash
set -o pipefail
python3 -m pip install --target deps awsiotsdk
PYTHONPATH=deps python3 -u backend/run.py 2>&1 | tee week3-test.log
```

Script đóng gói `app.py` tại gốc ZIP, tạo Lambda Python 3.12 với handler `app.handler`, dùng LabRole và nối API Gateway có xác thực IAM. Theo dõi tên `ClassroomW3-…` và dòng `API READY` để đối chiếu đúng phiên. Các phép thử MQTT ở mục 19.4 chạy tự động trong cùng lệnh.

| Thao tác do script thực hiện | Kết quả mong đợi |
|---|---|
| Đọc trạng thái đèn bằng GET ký SigV4 | HTTP 200 |
| Gọi lại GET không ký | HTTP 403 vì API yêu cầu IAM |
| Gửi PUT đặt điều hòa 40 °C | HTTP 400 vì giá trị không hợp lệ |
| Gửi nhiệt độ 27,5 °C và độ ẩm 62% | Hai dòng `DDB VERIFIED` khớp từng thiết bị |

**Ảnh cần chụp:** thư mục backend và handler, log các mã 200/403/400, hai dòng kiểm tra DynamoDB và sự kiện CloudWatch có RequestId. Tài nguyên tạm được dọn tự động nên có thể dùng log CloudShell để đối chiếu sau khi chạy. Nếu thiếu dòng `CLOUDWATCH`, ghi rõ chưa xác minh được log.

### 19.4. Kiểm thử Cool, Dry, Fan và đồng bộ Device Shadow

**A. Quan sát trên web S3.** Khi bảng điều khiển ghi `Demo · Dữ liệu mẫu`, thao tác theo thứ tự sau. Giữ cùng góc nhìn để dễ so sánh ảnh.

| Bước | Thao tác | Kết quả cần quan sát và chụp |
|---|---|---|
| 1 | Bật điều hòa, chọn Cool, đặt 24 °C | Trạng thái COOL, gió xanh dương, nhiệt độ 24 °C |
| 2 | Chọn Ngắt mô phỏng, sau đó chọn Dry | Hiện Đang chờ xác nhận, mô hình vẫn giữ hiệu ứng Cool |
| 3 | Chọn Kết nối lại | Trạng thái chuyển sang DRY, gió màu cam và chậm hơn |
| 4 | Chọn Fan | Trạng thái FAN, gió xanh lá nhanh hơn, thanh nhiệt độ bị khóa và giá trị hiển thị dấu gạch ngang |

**B. Đối chiếu MQTT thật trên AWS.** Mở lại log từ mục 19.3. Ảnh Demo chỉ chứng minh cách giao diện phản hồi. Phép thử này dùng MQTT qua WebSocket với IAM để xác minh riêng việc đồng bộ trên `Classroom-AC-01`.

```bash
grep -E 'OFFLINE PENDING|MQTT RX|MQTT CONFIRMED|TEST COMPLETE|RESTORED|DELETE REQUEST OK|ERROR' week3-test.log
```

1. Khi thiết bị ngắt MQTT, script gửi lệnh bật Cool ở 24 °C. Sau 3 giây, kiểm tra `OFFLINE PENDING`. Lệnh mới nằm trong `desired`, `reported` chưa có mode mới và `delta` còn chứa phần chênh lệch.
2. Khi kết nối lại, thiết bị đọc shadow để lấy lệnh Cool còn chờ. Với Dry và Fan, thiết bị nhận thay đổi qua topic `$aws/things/Classroom-AC-01/shadow/name/deviceState/update/delta`.
3. Với mỗi chế độ, đối chiếu `MQTT RX` và `MQTT CONFIRMED` cùng tên chế độ. Script chỉ xác nhận khi `reported.mode` khớp lệnh và không còn `delta`. Nếu chỉ thấy RX, chưa thể kết luận thiết bị đã áp dụng lệnh.

**Ảnh cần chụp:** dòng chờ khi offline và ba cặp RX/CONFIRMED có thời gian, phiên bản shadow. Khi kết thúc, kiểm tra `TEST COMPLETE`, các dòng `RESTORED` cho thiết bị được thay đổi và `DELETE REQUEST OK`. Nếu có `RESTORE ERROR` hoặc `CLEAN ERROR`, đối chiếu với trạng thái `BASE` và kiểm tra tài nguyên tạm còn lại trước khi End Lab.

## Một số hình ảnh liên quan đến project
<img width="1897" height="945" alt="image" src="https://github.com/user-attachments/assets/02671acb-31b9-4a5e-acb4-f49cddf3cb91" />

<img width="1915" height="977" alt="image" src="https://github.com/user-attachments/assets/bc3dd2ae-d9e8-4185-bc59-774f3ad08d60" />


