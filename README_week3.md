# Báo Cáo WEEK 3 – CLASSROOM DIGITAL TWIN
Mã Đại Vĩ-24110067: Làm task1 và task 2
Nguyễn Đặng Gia Bảo-24110007: Làm task 3 và 4
## TASK 1: DEPLOY FRONTEND LÊN AWS S3

### 1.1. Mục tiêu

Triển khai giao diện Classroom Digital Twin lên AWS S3 bằng Static Website Hosting, giúp người dùng có thể truy cập website thông qua một đường dẫn công khai thay vì phải chạy ứng dụng trên `localhost`.

### 1.2. Các bước thực hiện

**Bước 1: Build Frontend**
Trước khi upload giao diện lên AWS S3, cần tiến hành build project frontend để tạo ra phiên bản website đã được tối ưu và sẵn sàng triển khai.
1. Mở project Classroom-Digital-Twin bằng Visual Studio Code.
2. Mở Terminal trong VS Code bằng tổ hợp phím `Ctrl + `` hoặc chọn Terminal → New Terminal.
3. Di chuyển đến thư mục frontend bằng lệnh:
   cd frontend
4. Nếu project chưa cài đặt các thư viện cần thiết, thực hiện lệnh:
   npm install
5. Tiến hành build frontend bằng lệnh:
   npm run build
6. Chờ quá trình build hoàn tất. Nếu không xuất hiện lỗi, Vite sẽ tự động tạo thư mục dist/ bên trong thư mục frontend.
Cấu trúc thư mục sau khi build:
```text
frontend/
└── dist/
    ├── index.html
    └── assets/
        ├── index-xxxxx.js
        └── index-xxxxx.css
```

Thư mục dist/ chứa các file HTML, JavaScript và CSS đã được xử lý trong quá trình build. Đây là những file sẽ được upload lên S3 để triển khai website.

**Bước 2: Tạo S3 Bucket**
1. Truy cập AWS Management Console, tìm kiếm dịch vụ S3 và mở giao diện Amazon S3.
2. Chọn Create bucket để bắt đầu tạo bucket mới.
3. Tại phần General configuration, cấu hình các thông tin:
   - AWS Region: chọn US East (N. Virginia) us-east-1.
   - Bucket type: chọn General purpose.
   - Bucket name: nhập classroom-digital-twin-24110067.
4. Tại phần Object Ownership, giữ thiết lập mặc định ACLs disabled (recommended).
5. Tại phần Block Public Access settings for this bucket, bỏ chọn Block all public access để chuẩn bị cấu hình quyền truy cập website công khai.
6. Đánh dấu xác nhận tại mục cảnh báo về việc cho phép truy cập công khai.
7. Các cấu hình còn lại giữ mặc định.
8. Cuối cùng, nhấn Create bucket để hoàn tất.

Sau khi tạo thành công, bucket classroom-digital-twin-24110067 sẽ xuất hiện trong danh sách S3 Buckets và sẵn sàng cho các bước cấu hình Static Website Hosting tiếp theo.

**Bước 3: Bật Static Website Hosting**
1. Trong danh sách S3 Buckets, chọn bucket classroom-digital-twin-24110067 vừa tạo.
2. Chuyển sang tab Properties để mở phần cấu hình thuộc tính của bucket.
3. Cuộn xuống cuối trang, tìm mục Static website hosting.
4. Nhấn Edit để chỉnh sửa cấu hình.
5. Tại phần Static website hosting, chọn Enable để kích hoạt tính năng lưu trữ website tĩnh.
6. Tại mục Hosting type, chọn Host a static website.
7. Trong phần Index document, nhập:
   index.html
8. Giữ nguyên các thiết lập còn lại và nhấn Save changes để lưu cấu hình.

Sau khi lưu thành công, AWS S3 sẽ hiển thị thông tin Bucket website endpoint. Đây là địa chỉ dùng để truy cập website sau khi upload đầy đủ các file frontend lên bucket và cấu hình quyền truy cập phù hợp.

**Bước 4: Cấu hình quyền truy cập**
Để người dùng có thể truy cập website thông qua trình duyệt, cần cho phép truy cập công khai vào các file được lưu trữ trong S3 Bucket.
1. Mở Amazon S3 Console và chọn bucket classroom-digital-twin-24110067.
2. Chuyển đến tab Permissions.
3. Tìm mục Block public access (bucket settings) và nhấn Edit.
4. Bỏ chọn Block all public access.
5. Đánh dấu xác nhận tại mục cảnh báo rằng việc cho phép truy cập công khai có thể khiến dữ liệu trong bucket được truy cập từ bên ngoài.
6. Nhấn Save changes để lưu cấu hình.

Sau bước này, bucket đã cho phép thiết lập quyền truy cập công khai thông qua Bucket Policy.

**Bước 5: Tạo Bucket Policy cho phép đọc các file website**
Tiếp theo, cần tạo Bucket Policy để cho phép người dùng truy cập và đọc các đối tượng (Object) được lưu trong bucket.
1. Vẫn tại tab Permissions, tìm mục Bucket policy.
2. Nhấn Edit để mở trình chỉnh sửa policy.
3. Nhập nội dung JSON sau:
```text
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "PublicReadForStaticWebsite",
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::classroom-digital-twin-24110067/*"
    }
  ]
}
```
5. Nhấn Save changes để lưu Bucket Policy.

Giải thích các thành phần chính:
- Effect: Allow: Cho phép thực hiện hành động được khai báo.
- Principal: "*": Áp dụng cho tất cả người dùng, kể cả người dùng chưa đăng nhập AWS.
- Action: s3:GetObject: Cho phép đọc và tải nội dung các file trong bucket.
- Resource: Xác định phạm vi áp dụng chính sách. Dấu /* có nghĩa là áp dụng cho tất cả Object bên trong bucket.

Kết quả: Bucket đã được cấu hình quyền đọc công khai cho các file website. Nhờ đó, trình duyệt có thể tải index.html, JavaScript, CSS và các tài nguyên frontend khác khi người dùng truy cập website.

**Bước 6: Upload Frontend**

Sau khi build frontend thành công, tiến hành upload các file trong thư mục dist/ lên S3 Bucket để triển khai website.
1. Truy cập Amazon S3 Console và chọn bucket classroom-digital-twin-24110067.
2. Tại tab Objects, nhấn Upload.
3. Trong phần Files and folders, chọn Add files và Add folder để thêm các file và thư mục cần thiết.
4. Mở thư mục frontend/dist/ trên máy tính.
5. Chọn toàn bộ nội dung bên trong dist/, bao gồm:
   - File index.html.
   - Thư mục assets/ chứa các file JavaScript và CSS.
6. Kéo thả hoặc chọn các file và thư mục này để đưa vào danh sách upload trên AWS S3.
7. Kiểm tra lại danh sách file, sau đó nhấn Upload để bắt đầu tải lên.
8. Khi AWS thông báo upload thành công, nhấn Close để hoàn tất.
Sau khi upload, cấu trúc Object trong bucket cần có dạng:

```text
classroom-digital-twin-24110067/
├── index.html
└── assets/
    ├── index-uI7dl1uy.js
    └── index-y9FxosbQ.css
```

**Bước 7: Cập nhật CORS cho API Gateway**

Bổ sung địa chỉ website S3 vào danh sách Allowed Origins của API Gateway để frontend có thể gửi request đến backend.

### 7.1. Kết quả

Website được triển khai thành công trên AWS S3 và có thể truy cập thông qua địa chỉ:

**Website URL:**

http://classroom-digital-twin-24110067.s3-website-us-east-1.amazonaws.com

Các chức năng đã được kiểm tra:

- Hiển thị mô hình lớp học 3D.
- Kết nối thành công đến API Gateway.
- Hiển thị dữ liệu nhiệt độ và độ ẩm.
- Điều khiển trạng thái đèn và điều hòa.

**Ảnh minh chứng khi giao diện đã chạy thành công với Website URL trên:**

<img width="1915" height="970" alt="Screenshot 2026-12-24 222918" src="https://github.com/user-attachments/assets/abd2242d-fe7b-4dc8-9a8f-d03849b35ca9" />

## TASK 2: HOÀN THIỆN HIỆU ỨNG ĐIỀU HÒA TRÊN MÔ HÌNH 3D

### 2.1. Mục tiêu

Cải thiện khả năng trực quan hóa hoạt động của điều hòa trên mô hình lớp học 3D. Thay vì chỉ thay đổi trạng thái ON/OFF và nhiệt độ, hệ thống được bổ sung hiệu ứng luồng khí tương ứng với từng chế độ hoạt động của điều hòa.

Chúng em sẽ tạo hệ thống hạt gió bằng THREE.Points. Các hạt sẽ xuất phát từ cửa gió điều hòa, di chuyển vào trong phòng và tự quay về vị trí ban đầu để tạo chuyển động liên tục.

### 2.2. Các chế độ hoạt động

**1. Cool Mode**
- Sử dụng các hạt luồng khí màu xanh cyan.
- Luồng khí di chuyển nhanh theo hướng từ điều hòa xuống không gian lớp học.
- Mô phỏng hoạt động làm mát.

**2. Dry Mode**
- Sử dụng các hạt luồng khí màu tím nhạt.
- Chuyển động chậm hơn so với chế độ Cool.
- Luồng khí chủ yếu di chuyển theo hướng xuống dưới, mô phỏng chế độ hút ẩm.

**3. Fan Mode**
- Sử dụng các hạt luồng khí màu trắng.
- Các hạt di chuyển nhanh và dao động theo phương ngang.
- Mô phỏng hoạt động lưu thông không khí mà không tập trung vào làm lạnh.

**4. Auto Mode**
- Sử dụng các hạt luồng khí màu xanh ngọc.
- Tốc độ chuyển động ở mức trung bình.
- Hiệu ứng được sử dụng để biểu diễn chế độ tự động.

**5. OFF**
- Khi điều hòa tắt, hệ thống ẩn toàn bộ hiệu ứng luồng khí.
- Mô hình 3D không còn hiển thị các hạt chuyển động.

### 2.3. Cách triển khai
Bổ sung hệ thống tạo và chuyển động các hạt luồng khí trong mô hình 3D bằng Three.js.

Các thuộc tính của hiệu ứng được thay đổi tùy theo chế độ điều hòa, bao gồm:

- Màu sắc của hạt.
- Tốc độ chuyển động.
- Hướng di chuyển.
- Kiểu dao động của luồng khí.
- Trạng thái hiển thị khi điều hòa bật hoặc tắt.

Frontend nhận thông tin trạng thái và chế độ điều hòa từ API, sau đó cập nhật hiệu ứng tương ứng trên mô hình 3D.

### 2.4. Các hàm và thành phần được sử dụng

Để tạo hiệu ứng luồng khí cho điều hòa, hệ thống sử dụng Three.js kết hợp với cơ chế tạo và cập nhật vị trí các hạt trong không gian 3D.

Các thành phần và hàm chính được sử dụng:

**1. `THREE.BufferGeometry`**

Dùng để lưu trữ dữ liệu hình học của các hạt luồng khí. Trong đó, vị trí của từng hạt được lưu trong mảng `airflowPositions`.

**2. `THREE.Points`**

Dùng để tạo tập hợp các điểm trong không gian 3D. Mỗi điểm đại diện cho một hạt luồng khí được hiển thị trên mô hình lớp học.

**3. `airflowMaterial`**

Là vật liệu hiển thị của các hạt. Các thuộc tính như màu sắc, kích thước và độ trong suốt được điều chỉnh tùy theo chế độ hoạt động của điều hòa.

**4. `updateAirflowMode(power, mode)`**

Đây là hàm dùng để cập nhật hiệu ứng luồng khí theo trạng thái và chế độ của điều hòa.

Hàm xử lý các thông tin:
- Trạng thái bật/tắt của điều hòa (`power`).
- Chế độ hoạt động (`mode`).
- Màu sắc và kích thước hạt.
- Tốc độ chuyển động.
- Số lượng hạt được hiển thị.

Khi điều hòa ở trạng thái OFF, hiệu ứng luồng khí sẽ được ẩn. Khi điều hòa bật, các thuộc tính sẽ được cập nhật theo chế độ tương ứng.

**5. `animateAirflow(deltaTime)`**

Đây là hàm chịu trách nhiệm cập nhật vị trí các hạt theo thời gian.

Mỗi lần được gọi, hàm sẽ:
- Tính toán vị trí mới của từng hạt.
- Cập nhật chuyển động theo tốc độ và kiểu chuyển động đã thiết lập.
- Tạo dao động để mô phỏng luồng khí.
- Đưa hạt trở lại vị trí ban đầu khi di chuyển ra khỏi phạm vi hiển thị.

**6. `updateClassroomAC(power, temperature, mode)`**

Đây là hàm cập nhật trạng thái điều hòa trên mô hình 3D. Hàm nhận thông tin trạng thái, nhiệt độ và chế độ hoạt động từ frontend, sau đó cập nhật mô hình và chuyển thông tin chế độ đến `updateAirflowMode()` để thay đổi hiệu ứng luồng khí.

Ngoài ra, trong vòng lặp animation của mô hình 3D, hệ thống sử dụng `THREE.Clock` và `clock.getDelta()` để xác định khoảng thời gian giữa hai khung hình. Giá trị này được truyền vào `animateAirflow(deltaTime)` nhằm giúp chuyển động của các hạt ổn định theo thời gian.

### 2.5. Quy trình hoạt động của hiệu ứng

Quy trình cập nhật hiệu ứng luồng khí được thực hiện như sau:

**Bước 1: Nhận thông tin điều hòa**

Frontend nhận trạng thái điều hòa từ API, bao gồm trạng thái ON/OFF, nhiệt độ cài đặt và chế độ hoạt động như Cool, Dry, Fan hoặc Auto.

**Bước 2: Cập nhật mô hình 3D**

Thông tin được truyền vào hàm `updateClassroomAC(power, temperature, mode)` để cập nhật trạng thái điều hòa trên mô hình.

**Bước 3: Thiết lập hiệu ứng luồng khí**

Hàm `updateAirflowMode(power, mode)` được gọi để xác định cách hiển thị các hạt dựa trên chế độ hiện tại.

Ví dụ:
- Cool: hạt màu xanh cyan, chuyển động nhanh và hướng xuống phía không gian lớp học.
- Dry: hạt màu tím nhạt, chuyển động chậm hơn.
- Fan: hạt màu trắng, chuyển động nhanh và dao động theo phương ngang.
- Auto: hạt màu xanh ngọc, có tốc độ chuyển động trung bình.
- OFF: ẩn toàn bộ các hạt luồng khí.

**Bước 4: Cập nhật chuyển động liên tục**

Trong vòng lặp animation của Three.js, hàm `animateAirflow(deltaTime)` liên tục được gọi để cập nhật vị trí các hạt.

Các hạt di chuyển từ vị trí gần điều hòa vào không gian lớp học. Khi đi ra khỏi phạm vi hiển thị, chúng được đưa trở lại vị trí ban đầu để tiếp tục tạo hiệu ứng liên tục.

Các hạt được cập nhật trực tiếp trên mô hình 3D. Khi người dùng thay đổi chế độ điều hòa, hệ thống sẽ thay đổi hiệu ứng tương ứng mà không cần tải lại trang.

## Task3.Tổ chức mã nguồn Lambda vào thư mục backend/ trong repo

Tổ chức lại mã nguồn Lambda trong project để thuận tiện cho việc quản lý, chỉnh sửa, lưu trữ trên GitHub và triển khai lại khi cần thiết.

### 3.1. Các bước thực hiện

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

### 3.2. Kết quả

- Mã nguồn của hai Lambda đã được lưu trữ trong thư mục `backend/`.
- Các file được phân chia theo từng chức năng riêng biệt.
- Thuận tiện cho việc quản lý phiên bản bằng Git và GitHub.
- Có thể sử dụng lại mã nguồn để chỉnh sửa hoặc triển khai Lambda khi cần.

Lưu ý: Việc tổ chức mã nguồn trong project không tự động thay đổi mã đang chạy trên AWS Lambda. Khi có chỉnh sửa, cần triển khai phiên bản mới lên AWS.

**Ảnh minh chứng tổ chức mã nguồn Lambda vào thư mục backend/ trong repo:**

<img width="368" height="976" alt="Screenshot 2026-12-24 214720" src="https://github.com/user-attachments/assets/e5d720f4-7bc3-4e96-8bab-78454499ae5a" />

## Task 4.Kiểm thử các chế độ hoạt động của điều hòa trên mô hình 3D kèm theo minh chứng các hình.

Em mở giao diện Classroom Digital Twin trên S3, kiểm tra dòng **AWS Connected** ở góc trên bên phải và xoay mô hình để nhìn rõ điều hòa phía trên bảng. Em sử dụng mục **Air Conditioner** trong bảng **Device Control** để thay đổi chế độ. Trong bốn lần thử đầu, em giữ nhiệt độ cài đặt ở 24 °C để dễ so sánh hiệu ứng luồng khí.

#### 4.1. Chế độ làm mát – Cool

1. Em tắt đèn trong mục **Lighting System** để các hạt luồng khí nổi rõ trên nền bảng.
2. Trong mục **Air Conditioner**, em tích chọn **Power**, kéo thanh **Temperature** đến 24 °C và chọn **Cool** trong danh sách **Mode**.
3. Em kiểm tra trạng thái **ON** và quan sát luồng khí từ cửa gió điều hòa hướng xuống khu vực bàn học.

**Kết quả quan sát.** Các hạt màu xanh cyan di chuyển nhanh từ điều hòa xuống phía dưới. Nhiệt độ phòng ở thời điểm chụp là 26,3 °C, còn 24 °C là mức nhiệt em đặt cho điều hòa.

<img width="1906" height="916" alt="Screenshot 2026-12-24 195052" src="https://github.com/user-attachments/assets/ecedb1d3-e0cb-47a7-915e-9269e8a60835" />

*Hình 5.1. Điều hòa hoạt động ở chế độ Cool với nhiệt độ cài đặt 24 °C.*

#### 4.2. Chế độ hút ẩm – Dry

1. Em bật lại đèn lớp học, giữ độ sáng ở 100% và giữ điều hòa ở trạng thái **ON**.
2. Em mở danh sách **Mode**, chuyển từ **Cool** sang **Dry** và giữ nguyên mức 24 °C.
3. Em quan sát vùng ngay dưới cửa gió, so sánh màu sắc, tốc độ và hướng di chuyển của các hạt với chế độ Cool.

**Kết quả quan sát.** Luồng khí chuyển sang màu tím nhạt. Các hạt di chuyển chậm hơn và chủ yếu đi xuống dưới. Chỉ số 74,8% trong ảnh là độ ẩm phòng tại thời điểm chụp. Để xác định độ ẩm có giảm hay không, cần theo dõi thêm dữ liệu cảm biến theo thời gian.

<img width="1917" height="911" alt="Screenshot 2026-12-24 200058" src="https://github.com/user-attachments/assets/04785f0e-f1f6-40f0-8a1f-de0257645c91" />

*Hình 5.2. Giao diện hiển thị Dry và hiệu ứng luồng khí mô phỏng chế độ hút ẩm.*

#### 4.3. Chế độ quạt – Fan

1. Từ chế độ **Dry**, em giữ nguyên nguồn điều hòa và chọn **Fan** trong danh sách **Mode**.
2. Em kiểm tra bảng điều khiển đã hiển thị **Fan**, sau đó quan sát các hạt trước bảng và phía trên dãy bàn đầu tiên.
3. Em so sánh độ lan sang hai bên của luồng khí với hướng chuyển động ở chế độ Dry.

**Kết quả quan sát.** Các hạt chuyển sang màu trắng, di chuyển nhanh và dao động theo phương ngang. Hiệu ứng này biểu diễn sự lưu thông không khí trong lớp. Trên giao diện, thanh nhiệt độ vẫn hiển thị 24 °C.

<img width="1917" height="917" alt="Screenshot 2026-12-24 200119" src="https://github.com/user-attachments/assets/0295cfac-ec91-45c8-a790-0cf42317cedc" />

*Hình 5.3. Chế độ Fan với các hạt màu trắng lan sang hai bên.*

#### 4.4. Chế độ tự động – Auto

1. Em giữ điều hòa ở trạng thái **ON** và chuyển **Mode** từ **Fan** sang **Auto**.
2. Em kiểm tra ô **Mode** đã hiển thị **Auto** và nhiệt độ cài đặt vẫn là 24 °C.
3. Em giữ nguyên góc nhìn để so sánh hiệu ứng mới với hai chế độ Fan và Dry.

**Kết quả quan sát.** Các hạt chuyển từ màu trắng sang xanh ngọc. Tốc độ chuyển động chậm hơn Fan và nhanh hơn Dry. Phép thử này xác nhận mô hình hiển thị đúng hiệu ứng Auto. Việc tự điều chỉnh theo cảm biến cần được kiểm thử riêng.

<img width="1917" height="917" alt="Screenshot 2026-12-24 200146" src="https://github.com/user-attachments/assets/f931cf9c-3907-49d1-96e8-2cb51879ffe9" />

*Hình 5.4. Điều hòa ở chế độ Auto với hiệu ứng luồng khí màu xanh ngọc.*

#### 4.5. Tắt điều hòa – OFF

1. Để tái hiện đúng cấu hình trong ảnh, em chuyển **Mode** về **Cool** và đặt **Temperature** ở 26 °C.
2. Em bỏ chọn **Power** trong mục **Air Conditioner**, đồng thời giữ đèn lớp học ở trạng thái **ON** với độ sáng 100%.
3. Em kiểm tra nhãn **OFF** màu đỏ và quan sát khu vực phía dưới điều hòa để xác định các hạt luồng khí đã biến mất.

**Kết quả quan sát.** Mô hình ngừng hiển thị luồng khí, trong khi đèn lớp học vẫn sáng. Ô **Mode** và thanh **Temperature** vẫn giữ giá trị Cool và 26 °C. Có thể xác định điều hòa đã tắt qua ô **Power** không được chọn, nhãn **OFF** và việc không còn hạt chuyển động.

<img width="1917" height="972" alt="image" src="https://github.com/user-attachments/assets/c579a873-3ef1-4d4c-a927-4f329155dbfb" />

*Hình 5.5. Điều hòa đã tắt, đèn lớp học vẫn hoạt động.*

**Phạm vi kiểm thử.** Ảnh chụp thể hiện trạng thái nguồn, chế độ và màu của các hạt tại từng thời điểm. Tốc độ và hướng chuyển động cần được quan sát trực tiếp khi mô hình chạy. Để kiểm tra đồng bộ Device Shadow, đối chiếu lệnh đã gửi trong `desired` với trạng thái thiết bị xác nhận trong `reported` và kiểm tra phần chênh lệch `delta` như ở mục 3.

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

## TỔNG KẾT TUẦN 3

Trong tuần 3, đã hoàn thành 3 công việc chính:

1. Triển khai frontend lên AWS S3 bằng Static Website Hosting, cho phép truy cập hệ thống thông qua URL công khai.
2. Tổ chức mã nguồn hai AWS Lambda vào thư mục `backend/` để thuận tiện quản lý và phát triển.
3. Hoàn thiện hiệu ứng luồng khí cho các chế độ điều hòa trên mô hình 3D, giúp việc hiển thị hoạt động của thiết bị trực quan hơn.

Nhìn chung, các công việc trong tuần 3 đã giúp dự án hoàn thiện hơn về khả năng triển khai, quản lý mã nguồn và trải nghiệm trực quan khi sử dụng hệ thống.
