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

## 5. Kiểm thử thêm MQTT và theo dõi trên CloudWatch

### Khi mất kết nối, lệnh bật điều hòa có bị mất không?

Trong phiên [ngày 20/12/2026 tại us-east-1](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L1-L5), điều hòa `Classroom-AC-01` bắt đầu ở phiên bản Shadow 4. Để kiểm tra lệnh có được giữ lại hay không, em đối chiếu trạng thái lúc mất kết nối với bản tin đầu tiên sau khi kết nối lại.

| Thời điểm UTC | Kết quả quan sát | Minh chứng |
|---|---|---|
| 12:16:58 · Đang chờ | `desired` yêu cầu bật Cool ở 24 °C. `reported` chỉ có trường `welcome`, còn `delta` vẫn giữ đủ nguồn, nhiệt độ và chế độ. | [OFFLINE PENDING](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L15) |
| 12:16:58 · Kết nối lại | Ngay sau MQTT CONNECT, thiết bị nhận đúng lệnh Cool ở 24 °C tại phiên bản 5. Nhật ký ghi xác nhận ở phiên bản 6. | [Cool, dòng 16–19](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L16-L19) |
| 12:16:58 · Chuyển sang Dry | Thiết bị nhận Dry ở phiên bản 7 và xác nhận ở phiên bản 8. | [Dry, dòng 20–23](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L20-L23) |
| 12:16:59 · Chuyển sang Fan | Thiết bị nhận Fan ở phiên bản 9 và xác nhận ở phiên bản 10. | [Fan, dòng 24–27](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L24-L27) |

Trong lần thử này, lệnh Cool vẫn còn sau khi kết nối lại. Có thể kiểm tra bằng cách so sánh ba giá trị `ON`, `24` và `cool` ở [dòng 15 và dòng 17](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L15-L17).

### Đối chiếu một yêu cầu trên CloudWatch

Em lấy RequestId `7cc496c7-566e-4773-9723-ff1bd7aac3c8` từ [dòng 32 của mqtt.log](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L32) rồi tìm trong [cloudwatch.json, dòng 35–38](Evidences_Week3_NguyenDangGiaBao/cloudwatch.json#L35-L38). Cả hai tệp đều ghi thao tác GET trên `Classroom-AC-01`. Mã này giúp xác định đúng lần đọc trạng thái điều hòa. Các lần xác nhận chế độ được ghi riêng trong bảng trên.

### Kiểm tra dữ liệu và kết thúc phiên

- [Nhật ký API, dòng 9–11](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L9-L11) ghi GET đèn có chữ ký trả 200, GET ẩn danh trả 403 và PUT điều hòa trả 400. Nhật ký không ghi giá trị nhiệt độ của yêu cầu bị từ chối.
- [Hai dòng DDB VERIFIED](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L28-L31) ghi giá trị 27,5 cho cảm biến nhiệt độ và 62 cho cảm biến độ ẩm.
- [Cuối nhật ký MQTT](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L33-L40), ba dòng RESTORED ghi nhận việc khôi phục điều hòa và hai cảm biến. Các dòng DELETE REQUEST OK xác nhận đã gửi yêu cầu xóa API, Lambda, bảng DynamoDB và tệp thử trên S3.
- [Nhật ký website, dòng 7–8](Evidences_Week3_NguyenDangGiaBao/site.log#L7-L8) ghi bucket đã được xóa lúc 12:19:48 UTC. Đến 12:20:02 UTC, nhật ký CloudWatch đã được lưu và nhóm log đã được xóa.

### Các commit trên nhánh NguyenDangGiaBao_24110007

[be261ea](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/be261eafc14cd158d7b8807dbe5a2ff596bffb3d) — Mã Lambda, triển khai S3 và thử kết nối lại MQTT.

[3af18f2](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/3af18f22a7d9d70a2d0a49223af728b098e3ddf3) — Hiệu ứng ba chế độ và xử lý trạng thái chờ.

[b6fe6e1](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/b6fe6e13281e99b83d8022496dc26a6b46d4e1e4) — Bốn ảnh giao diện và ba tệp log gốc.

## 6. Quy trình kiểm thử tuần 3

[Toàn bộ ảnh và nhật ký tuần 3](Evidences_Week3_NguyenDangGiaBao/README.md) được sắp theo các bước dưới đây. Thời gian trong log tính theo UTC.

### 6.1. Xác định phiên kiểm thử

Mở [mqtt.log, dòng 1–5](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L1-L5) và kiểm tra dòng ACCOUNT. Phiên ngày 20/12/2026 chạy tại `us-east-1`, với tag Owner `24110007`. Bốn dòng BASE ghi trạng thái ban đầu của đèn, điều hòa, cảm biến nhiệt độ và độ ẩm. Cả bốn Shadow đều có tên `deviceState`, phiên bản 4.

### 6.2. Kiểm tra S3 Static Website Hosting

| Bước đối chiếu | Kết quả ghi nhận | Minh chứng |
|---|---|---|
| Tìm dòng WEBSITE để xác định địa chỉ được kiểm tra | Bucket `classroom-demo-d3690992fb27` có địa chỉ website HTTP tại us-east-1 | [site.log, dòng 1–2](Evidences_Week3_NguyenDangGiaBao/site.log#L1-L2) |
| Kiểm tra từng tệp của trang | Lúc 12:17:18, cả `index.html`, `app.js` và `app.css` đều trả về HTTP 200 | [site.log, dòng 3–5](Evidences_Week3_NguyenDangGiaBao/site.log#L3-L5) |
| Đối chiếu tên bucket sau khi thử | Dòng DELETED lúc 12:19:48 ghi đúng tên bucket trên | [site.log, dòng 7](Evidences_Week3_NguyenDangGiaBao/site.log#L7) |

### 6.3. Đối chiếu API, Lambda và DynamoDB

| Bước đối chiếu | Kết quả ghi nhận | Minh chứng |
|---|---|---|
| Xác định phiên và API | DDB ACTIVE ghi `ClassroomW3-5648f958`. API READY ghi cùng tên phiên và mã API `apvy7ryv6e` | [mqtt.log, dòng 7–8](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L7-L8) |
| So sánh hai lần đọc cùng một đèn | GET có chữ ký trả về 200, GET ẩn danh trả về 403 | [mqtt.log, dòng 9–10](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L9-L10) |
| So sánh hai yêu cầu PUT điều hòa | Lần đầu trả về 400, lần tiếp theo trả về 200. Log không ghi nội dung yêu cầu bị từ chối | [mqtt.log, dòng 11–13](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L11-L13) |
| Kiểm tra dữ liệu sau khi ghi | Hai dòng DDB VERIFIED ghi giá trị nhiệt độ 27,5 và độ ẩm 62 | [mqtt.log, dòng 28–31](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L28-L31) |

Để kiểm tra Lambda, tìm RequestId `7cc496c7-566e-4773-9723-ff1bd7aac3c8` ở [dòng 32 của mqtt.log](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L32). Cùng mã này xuất hiện trong [cloudwatch.json, dòng 35–38](Evidences_Week3_NguyenDangGiaBao/cloudwatch.json#L35-L38), gồm START, GET của `Classroom-AC-01`, END và REPORT. Hai tệp cùng ghi nhận một lần đọc trạng thái điều hòa.

### 19.4. Kiểm tra giao diện và đồng bộ Device Shadow

**A. Đọc trạng thái trong từng ảnh**

Mở từng ảnh và đối chiếu ba trường Power, Temperature và Mode trong khung Air Conditioner. Số thứ tự dùng để tra ảnh, không thể hiện thời điểm chụp.

| Ảnh | Kết quả quan sát | Minh chứng |
|---|---|---|
| 1. Cool | Điều hòa ON, nhiệt độ 24 °C, Mode là Cool | [cool.jpg](Evidences_Week3_NguyenDangGiaBao/cool.jpg) |
| 2. Chờ xác nhận | Bản Demo hiển thị Đang chờ xác nhận. Các điều khiển mờ đi, Mode vẫn là Cool ở 24 °C | [pending.jpg](Evidences_Week3_NguyenDangGiaBao/pending.jpg) |
| 3. Dry | Điều hòa ON, nhiệt độ 24 °C, Mode là Dry | [dry.jpg](Evidences_Week3_NguyenDangGiaBao/dry.jpg) |
| 4. Fan | Điều hòa ON, Mode là Fan. Dòng Temperature vẫn hiển thị 24 °C | [fan.jpg](Evidences_Week3_NguyenDangGiaBao/fan.jpg) |
| 5. Auto | Điều hòa ON, nhiệt độ 24 °C, Mode là Auto | [auto.jpg](Evidences_Week3_NguyenDangGiaBao/auto.jpg) |

**B. Đọc lệnh và xác nhận trong nhật ký MQTT**

Tại [dòng 15–16](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L15-L16), OFFLINE PENDING cho thấy `desired` yêu cầu bật Cool ở 24 °C. Lúc này `reported` chỉ có trường `welcome`, còn `delta` vẫn chứa lệnh. Dòng tiếp theo ghi MQTT CONNECT.

Với từng chế độ, tìm dòng MQTT RX rồi kiểm tra dòng MQTT CONFIRMED cùng tên. Hai cột số dưới đây là phiên bản Shadow.

| Chế độ | MQTT RX | MQTT CONFIRMED | Giờ xác nhận | Minh chứng |
|---|---:|---:|---|---|
| Cool | 5 | 6 | 12:16:58 | [Dòng 17–19](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L17-L19) |
| Dry | 7 | 8 | 12:16:58 | [Dòng 20–23](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L20-L23) |
| Fan | 9 | 10 | 12:16:59 | [Dòng 24–27](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L24-L27) |

[Ảnh Auto](Evidences_Week3_NguyenDangGiaBao/auto.jpg) cho thấy trạng thái trên giao diện. [Nhật ký MQTT tuần 3](Evidences_Week3_NguyenDangGiaBao/mqtt.log) chỉ có xác nhận cho Cool, Dry và Fan.

**C. Kiểm tra cuối phiên**

- [Dòng 33–36](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L33-L36) ghi TEST COMPLETE và RESTORED cho điều hòa cùng hai cảm biến.
- [Dòng 37–40](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L37-L40) ghi nhận yêu cầu xóa API, Lambda, bảng DynamoDB và đối tượng S3. Các dòng này chỉ xác nhận yêu cầu xóa đã được tiếp nhận.
- [Dòng 8 của site.log](Evidences_Week3_NguyenDangGiaBao/site.log#L8) ghi việc lưu nhật ký và xóa nhóm log CloudWatch lúc 12:20:02.

## TỔNG KẾT TUẦN 3
Trong tuần 3, nhóm đã tập trung hoàn thiện khả năng triển khai, trực quan hóa và kiểm thử hệ thống Classroom Digital Twin. Các công việc chính đã thực hiện bao gồm:

1. **Triển khai Frontend lên AWS S3:** Hoàn thành build và đưa giao diện lên S3 bằng Static Website Hosting. Website có thể truy cập thông qua URL công khai, đồng thời đã cấu hình quyền truy cập và CORS để kết nối với API Gateway.

2. **Hoàn thiện hiệu ứng điều hòa trên mô hình 3D:** Bổ sung hiệu ứng luồng khí bằng Three.js cho các chế độ Cool, Dry, Fan và Auto. Mỗi chế độ có màu sắc, tốc độ và hướng chuyển động khác nhau. Khi điều hòa tắt, hiệu ứng luồng khí cũng được ẩn đi.

3. **Tổ chức lại mã nguồn AWS Lambda:** Đưa mã nguồn của hai Lambda `ClassroomDeviceAPI` và `ProcessClassroomSensorData` vào thư mục `backend/lambda/`, phân chia theo từng chức năng để thuận tiện cho việc quản lý, chỉnh sửa và lưu trữ trên GitHub.

4. **Kiểm thử hoạt động của hệ thống:** Tiến hành kiểm tra các chế độ điều hòa trên giao diện 3D, đối chiếu trạng thái Desired và Reported của Device Shadow, đồng thời thử nghiệm khả năng nhận lại lệnh sau khi thiết bị kết nối MQTT trở lại. Ngoài ra, nhóm cũng kiểm tra hoạt động của API Gateway, Lambda, dữ liệu lưu trong DynamoDB và nhật ký trên CloudWatch.

Nhìn chung, sau tuần 3, hệ thống Classroom Digital Twin đã có thể triển khai và truy cập thông qua website công khai, hỗ trợ điều khiển thiết bị với hiệu ứng trực quan trên mô hình 3D. Các thành phần AWS cũng đã được kiểm tra thông qua những kịch bản thực tế, giúp đánh giá khả năng kết nối, đồng bộ trạng thái và lưu trữ dữ liệu của hệ thống.
