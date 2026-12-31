# BÁO CÁO TUẦN 3 – CLASSROOM DIGITAL TWIN — Triển khai S3 và kiểm tra kết nối MQTT
Nguyễn Đặng Gia Bảo · 24110007 · Cloud Computing · GVHD Huỳnh Xuân Phụng

## TASK 3 & 4: TỔ CHỨC MÃ NGUỒN BACKEND KIỂM THỬ 

## 1. Đưa mô hình lớp học lên S3

Tuần này, em đưa giao diện Three.js lên S3 và kiểm tra cách xử lý lệnh khi điều hòa mất kết nối.

### Website trong phiên thực hành ngày 20/12/2026

Em tạo bucket riêng tại us-east-1, bật Static Website Hosting và chọn index.html làm trang mặc định. Chính sách chỉ cho phép đọc ba tệp giao diện. Em giữ nguyên cấu hình bảo mật cấp tài khoản. Bucket mang hai nhãn Project = ClassroomDigitalTwin và Owner = 24110007.

http://classroom-demo-d3690992fb27.s3-website-us-east-1.amazonaws.com/

https://classroom-demo-d3690992fb27.s3.us-east-1.amazonaws.com/index.html

Lúc 19 giờ 17 phút 18 giây theo giờ Việt Nam, CloudShell nhận HTTP 200 cho index.html, app.js và app.css qua địa chỉ đầu tiên. Nội dung từng tệp khớp với bản đã tải lên. Trình duyệt chặn địa chỉ HTTP nên em dùng địa chỉ HTTPS của cùng bộ tệp để mở mô hình và chụp ảnh.

![Giao diện cool](Evidences_Week3_NguyenDangGiaBao/cool.jpg)

Hình 1. Giao diện S3 ở chế độ Cool. Dòng Demo cho biết giao diện đang dùng dữ liệu mẫu.

### Phạm vi của bản công khai

Bản S3 dùng dữ liệu mẫu. Em kiểm tra API có chữ ký và MQTT riêng trên CloudShell. Tuần 4 cần đo toàn bộ luồng từ thao tác trên web đến phản hồi MQTT.

## 2. Khi điều hòa mất kết nối

### Cách giao diện xử lý lệnh mới

Trước đây, nếu reported chưa có dữ liệu, giao diện có thể dùng desired để vẽ mô hình. Khi đó, máy lạnh có thể đổi màu dù thiết bị chưa nhận lệnh. Trong bản mới, mô hình lấy trạng thái từ reported. Nếu giá trị yêu cầu còn khác, giao diện giữ nguyên chế độ cũ, khóa các nút điều hòa và hiện thông báo chờ.

![Giao diện pending](Evidences_Week3_NguyenDangGiaBao/pending.jpg)

Hình 2. Khi chọn Dry trong lúc ngắt mô phỏng, mô hình vẫn giữ Cool và chờ xác nhận.

|Chế độ|Dấu hiệu trên mô hình|Kết quả kiểm tra giao diện|
|---|---|---|
|Cool|Luồng gió màu xanh dương|Màn hình hiển thị Cool và nhiệt độ đặt 24 °C.|
|Dry|Luồng gió màu cam, di chuyển chậm hơn|Sau khi kết nối lại, trạng thái đổi từ chờ sang Dry.|
|Fan|Luồng gió xanh lá, tốc độ cao hơn|Thanh nhiệt độ bị khóa. Giá trị đặt được thay bằng dấu gạch ngang.|

### Cách kiểm tra lại

Từ Cool, chọn Ngắt mô phỏng rồi đổi sang Dry. Trước khi kết nối lại, kiểm tra thông báo chờ và màu trên mô hình. Sau khi khôi phục kết nối, thử Fan và kiểm tra thanh nhiệt độ. Bốn ảnh gốc nằm trong Evidences_Week3_NguyenDangGiaBao, gồm cool.jpg, pending.jpg, dry.jpg và fan.jpg.

## 3. Kiểm thử MQTT và theo dõi trên CloudWatch

### Luồng kiểm thử trên AWS Learner Lab

Em tách hàm Lambda đã dùng ở tuần 2 thành backend/app.py. Khi chạy, backend/run.py đóng gói chính tệp này, tạo Lambda dùng LabRole và HTTP API yêu cầu chữ ký IAM. Thiết bị mô phỏng dùng MQTT qua WebSocket để đọc và cập nhật named shadow deviceState của Classroom-AC-01.

|Bước kiểm tra|Kết quả ghi trong mqtt.log|
|---|---|
|Ngắt kết nối MQTT|Sau khi ngắt, em gửi lệnh bật Cool ở 24 °C. Sau 3 giây, desired đã có lệnh, reported vẫn là giá trị mặc định và delta còn đủ ba trường.|
|Kết nối lại|Thiết bị đăng ký nhận phản hồi rồi gửi yêu cầu get để lấy lệnh còn chờ. Sau khi thiết bị ghi reported, delta biến mất ở phiên bản 6.|
|Đổi chế độ trực tuyến|Thiết bị nhận delta qua MQTT. Dry được xác nhận ở phiên bản 8, Fan ở phiên bản 10.|
|Kiểm tra quyền và dữ liệu|GET ẩn danh trả 403. Lệnh đặt 40 °C trả 400. Hai mẫu 27,5 °C và 62% đọc lại đúng từ DynamoDB.|

### Đối chiếu log và dọn tài nguyên

Trong nhóm /aws/lambda/ClassroomW3-5648f958, yêu cầu GET điều hòa có RequestId 7cc496c7-566e-4773-9723-ff1bd7aac3c8. Có thể tìm cùng mã trong mqtt.log và cloudwatch.json. Nhật ký dùng UTC, chậm hơn giờ Việt Nam 7 giờ.

Em khôi phục ba shadow đã thay đổi và gửi yêu cầu xóa API, Lambda, bảng DynamoDB cùng tệp thử. Bucket website đã được xóa lúc 19 giờ 19 phút 48 giây nên hai URL chỉ có giá trị đối chiếu. Nhóm log được xóa sau khi xuất dữ liệu. Lab hiển thị 0/50 USD, chi phí cuối kỳ cần kiểm tra lại.

### Các commit trên nhánh NguyenDangGiaBao_24110007

[be261ea](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/be261eafc14cd158d7b8807dbe5a2ff596bffb3d) — Mã Lambda, triển khai S3 và thử kết nối lại MQTT.

[3af18f2](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/3af18f22a7d9d70a2d0a49223af728b098e3ddf3) — Hiệu ứng ba chế độ và xử lý trạng thái chờ.

[b6fe6e1](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/b6fe6e13281e99b83d8022496dc26a6b46d4e1e4) — Bốn ảnh giao diện và ba tệp log gốc.

[2868284](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/28682846a1b43c657d76d9cc36864e6791099df8) — Mười ảnh của Nguyễn Đặng Gia Bảo trong week2_NguyenDangGiaBao.

[55808b4](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/55808b4e6bd60ba8805c54ec3e2d6b9875be11ae) — Năm ảnh của Mã Đại Vĩ trong week2_MaDaiVi.

### 4. Mục tiêu

Tổ chức lại mã nguồn Lambda trong project để thuận tiện cho việc quản lý, chỉnh sửa, lưu trữ trên GitHub và triển khai lại khi cần thiết.

### 4.1. Các bước thực hiện

Tạo thư mục `backend/` tại thư mục gốc của project và phân chia mã nguồn theo chức năng.

Cấu trúc sau khi tổ chức:

```text
backend/
└── lambda/
    ├── classroom_device_api/
    │   └── lambda_function.py
    │
    └── process_sensor_data/
        └── lambda_function.py
```

Hai chức năng được tổ chức như sau:

**1. classroom_device_api**

Chứa mã nguồn của Lambda `ClassroomDeviceAPI`, thực hiện việc lấy trạng thái thiết bị và cập nhật Device Shadow thông qua AWS IoT Core.

**2. process_sensor_data**

Chứa mã nguồn của Lambda `ProcessClassroomSensorData`, tiếp nhận dữ liệu cảm biến và lưu vào DynamoDB.

### 4.2. Kết quả

- Mã nguồn của hai Lambda đã được lưu trữ trong thư mục `backend/`.
- Các file được phân chia theo từng chức năng riêng biệt.
- Thuận tiện cho việc quản lý phiên bản bằng Git và GitHub.
- Có thể sử dụng lại mã nguồn để chỉnh sửa hoặc triển khai Lambda khi cần.

Lưu ý: Việc tổ chức mã nguồn trong project không tự động thay đổi mã đang chạy trên AWS Lambda. Khi có chỉnh sửa, cần triển khai phiên bản mới lên AWS.

**Ảnh minh chứng tổ chức mã nguồn Lambda vào thư mục backend/ trong repo:**

<img width="368" height="976" alt="Screenshot 2026-12-24 214720" src="https://github.com/user-attachments/assets/e5d720f4-7bc3-4e96-8bab-78454499ae5a" />

### 5. Các chế độ hoạt động của điều hòa trên mô hình 3D

Em mở giao diện Classroom Digital Twin trên S3, kiểm tra dòng **AWS Connected** ở góc trên bên phải và xoay mô hình để nhìn rõ điều hòa phía trên bảng. Em sử dụng mục **Air Conditioner** trong bảng **Device Control** để thay đổi chế độ. Trong bốn lần thử đầu, em giữ nhiệt độ cài đặt ở 24 °C để dễ so sánh hiệu ứng luồng khí.

#### 5.1. Chế độ làm mát – Cool

1. Em tắt đèn trong mục **Lighting System** để các hạt luồng khí nổi rõ trên nền bảng.
2. Trong mục **Air Conditioner**, em tích chọn **Power**, kéo thanh **Temperature** đến 24 °C và chọn **Cool** trong danh sách **Mode**.
3. Em kiểm tra trạng thái **ON** và quan sát luồng khí từ cửa gió điều hòa hướng xuống khu vực bàn học.

**Kết quả quan sát.** Các hạt màu xanh cyan di chuyển nhanh từ điều hòa xuống phía dưới. Nhiệt độ phòng ở thời điểm chụp là 26,3 °C, còn 24 °C là mức nhiệt em đặt cho điều hòa.

<img width="1906" height="916" alt="Screenshot 2026-12-24 195052" src="https://github.com/user-attachments/assets/ecedb1d3-e0cb-47a7-915e-9269e8a60835" />

*Hình 5.1. Điều hòa hoạt động ở chế độ Cool với nhiệt độ cài đặt 24 °C.*

#### 5.2. Chế độ hút ẩm – Dry

1. Em bật lại đèn lớp học, giữ độ sáng ở 100% và giữ điều hòa ở trạng thái **ON**.
2. Em mở danh sách **Mode**, chuyển từ **Cool** sang **Dry** và giữ nguyên mức 24 °C.
3. Em quan sát vùng ngay dưới cửa gió, so sánh màu sắc, tốc độ và hướng di chuyển của các hạt với chế độ Cool.

**Kết quả quan sát.** Luồng khí chuyển sang màu tím nhạt. Các hạt di chuyển chậm hơn và chủ yếu đi xuống dưới. Chỉ số 74,8% trong ảnh là độ ẩm phòng tại thời điểm chụp. Để xác định độ ẩm có giảm hay không, cần theo dõi thêm dữ liệu cảm biến theo thời gian.

<img width="1917" height="911" alt="Screenshot 2026-12-24 200058" src="https://github.com/user-attachments/assets/04785f0e-f1f6-40f0-8a1f-de0257645c91" />

*Hình 5.2. Giao diện hiển thị Dry và hiệu ứng luồng khí mô phỏng chế độ hút ẩm.*

#### 5.3. Chế độ quạt – Fan

1. Từ chế độ **Dry**, em giữ nguyên nguồn điều hòa và chọn **Fan** trong danh sách **Mode**.
2. Em kiểm tra bảng điều khiển đã hiển thị **Fan**, sau đó quan sát các hạt trước bảng và phía trên dãy bàn đầu tiên.
3. Em so sánh độ lan sang hai bên của luồng khí với hướng chuyển động ở chế độ Dry.

**Kết quả quan sát.** Các hạt chuyển sang màu trắng, di chuyển nhanh và dao động theo phương ngang. Hiệu ứng này biểu diễn sự lưu thông không khí trong lớp. Trên giao diện, thanh nhiệt độ vẫn hiển thị 24 °C.

<img width="1917" height="917" alt="Screenshot 2026-12-24 200119" src="https://github.com/user-attachments/assets/0295cfac-ec91-45c8-a790-0cf42317cedc" />

*Hình 5.3. Chế độ Fan với các hạt màu trắng lan sang hai bên.*

#### 5.4. Chế độ tự động – Auto

1. Em giữ điều hòa ở trạng thái **ON** và chuyển **Mode** từ **Fan** sang **Auto**.
2. Em kiểm tra ô **Mode** đã hiển thị **Auto** và nhiệt độ cài đặt vẫn là 24 °C.
3. Em giữ nguyên góc nhìn để so sánh hiệu ứng mới với hai chế độ Fan và Dry.

**Kết quả quan sát.** Các hạt chuyển từ màu trắng sang xanh ngọc. Tốc độ chuyển động chậm hơn Fan và nhanh hơn Dry. Phép thử này xác nhận mô hình hiển thị đúng hiệu ứng Auto. Việc tự điều chỉnh theo cảm biến cần được kiểm thử riêng.

<img width="1917" height="917" alt="Screenshot 2026-12-24 200146" src="https://github.com/user-attachments/assets/f931cf9c-3907-49d1-96e8-2cb51879ffe9" />

*Hình 5.4. Điều hòa ở chế độ Auto với hiệu ứng luồng khí màu xanh ngọc.*

#### 5.5. Tắt điều hòa – OFF

1. Để tái hiện đúng cấu hình trong ảnh, em chuyển **Mode** về **Cool** và đặt **Temperature** ở 26 °C.
2. Em bỏ chọn **Power** trong mục **Air Conditioner**, đồng thời giữ đèn lớp học ở trạng thái **ON** với độ sáng 100%.
3. Em kiểm tra nhãn **OFF** màu đỏ và quan sát khu vực phía dưới điều hòa để xác định các hạt luồng khí đã biến mất.

**Kết quả quan sát.** Mô hình ngừng hiển thị luồng khí, trong khi đèn lớp học vẫn sáng. Ô **Mode** và thanh **Temperature** vẫn giữ giá trị Cool và 26 °C. Có thể xác định điều hòa đã tắt qua ô **Power** không được chọn, nhãn **OFF** và việc không còn hạt chuyển động.

<img width="1917" height="972" alt="image" src="https://github.com/user-attachments/assets/c579a873-3ef1-4d4c-a927-4f329155dbfb" />

*Hình 5.5. Điều hòa đã tắt, đèn lớp học vẫn hoạt động.*

**Phạm vi kiểm thử.** Ảnh chụp thể hiện trạng thái nguồn, chế độ và màu của các hạt tại từng thời điểm. Tốc độ và hướng chuyển động cần được quan sát trực tiếp khi mô hình chạy. Để kiểm tra đồng bộ Device Shadow, đối chiếu lệnh đã gửi trong `desired` với trạng thái thiết bị xác nhận trong `reported` và kiểm tra phần chênh lệch `delta` như ở mục 3.
