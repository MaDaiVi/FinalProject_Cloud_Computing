# WEEK 3 – CLASSROOM DIGITAL TWIN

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

## TASK 2: TỔ CHỨC MÃ NGUỒN BACKEND

### 2.1. Mục tiêu

Tổ chức lại mã nguồn Lambda trong project để thuận tiện cho việc quản lý, chỉnh sửa, lưu trữ trên GitHub và triển khai lại khi cần thiết.

### 2.2. Các bước thực hiện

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

### 2.3. Kết quả

- Mã nguồn của hai Lambda đã được lưu trữ trong thư mục `backend/`.
- Các file được phân chia theo từng chức năng riêng biệt.
- Thuận tiện cho việc quản lý phiên bản bằng Git và GitHub.
- Có thể sử dụng lại mã nguồn để chỉnh sửa hoặc triển khai Lambda khi cần.

Lưu ý: Việc tổ chức mã nguồn trong project không tự động thay đổi mã đang chạy trên AWS Lambda. Khi có chỉnh sửa, cần triển khai phiên bản mới lên AWS.

**Ảnh minh chứng tổ chức mã nguồn Lambda vào thư mục backend/ trong repo:**

<img width="368" height="976" alt="Screenshot 2026-12-24 214720" src="https://github.com/user-attachments/assets/e5d720f4-7bc3-4e96-8bab-78454499ae5a" />

## TASK 3: HOÀN THIỆN HIỆU ỨNG ĐIỀU HÒA TRÊN MÔ HÌNH 3D

### 3.1. Mục tiêu

Cải thiện khả năng trực quan hóa hoạt động của điều hòa trên mô hình lớp học 3D. Thay vì chỉ thay đổi trạng thái ON/OFF và nhiệt độ, hệ thống được bổ sung hiệu ứng luồng khí tương ứng với từng chế độ hoạt động của điều hòa.

Chúng em sẽ tạo hệ thống hạt gió bằng THREE.Points. Các hạt sẽ xuất phát từ cửa gió điều hòa, di chuyển vào trong phòng và tự quay về vị trí ban đầu để tạo chuyển động liên tục.

### 3.2. Các chế độ hoạt động của điều hòa trên mô hình 3D

Em mở giao diện Classroom Digital Twin trên S3, kiểm tra dòng **AWS Connected** ở góc trên bên phải và xoay mô hình để nhìn rõ điều hòa phía trên bảng. Em sử dụng mục **Air Conditioner** trong bảng **Device Control** để thay đổi chế độ. Trong bốn lần thử đầu, em giữ nhiệt độ cài đặt ở 24 °C để dễ so sánh hiệu ứng luồng khí.

#### 3.2.1. Chế độ làm mát – Cool

1. Em tắt đèn trong mục **Lighting System** để các hạt luồng khí nổi rõ trên nền bảng.
2. Trong mục **Air Conditioner**, em tích chọn **Power**, kéo thanh **Temperature** đến 24 °C và chọn **Cool** trong danh sách **Mode**.
3. Em kiểm tra trạng thái **ON** và quan sát luồng khí từ cửa gió điều hòa hướng xuống khu vực bàn học.

**Kết quả quan sát.** Các hạt màu xanh cyan di chuyển nhanh từ điều hòa xuống phía dưới. Nhiệt độ phòng ở thời điểm chụp là 26,3 °C, còn 24 °C là mức nhiệt em đặt cho điều hòa.

<img width="1906" height="916" alt="Screenshot 2026-12-24 195052" src="https://github.com/user-attachments/assets/ecedb1d3-e0cb-47a7-915e-9269e8a60835" />

*Hình 3.2.1. Điều hòa hoạt động ở chế độ Cool với nhiệt độ cài đặt 24 °C.*

#### 3.2.2. Chế độ hút ẩm – Dry

1. Em bật lại đèn lớp học, giữ độ sáng ở 100% và giữ điều hòa ở trạng thái **ON**.
2. Em mở danh sách **Mode**, chuyển từ **Cool** sang **Dry** và giữ nguyên mức 24 °C.
3. Em quan sát vùng ngay dưới cửa gió, so sánh màu sắc, tốc độ và hướng di chuyển của các hạt với chế độ Cool.

**Kết quả quan sát.** Luồng khí chuyển sang màu tím nhạt. Các hạt di chuyển chậm hơn và chủ yếu đi xuống dưới. Chỉ số 74,8% trong ảnh là độ ẩm phòng tại thời điểm chụp. Để xác định độ ẩm có giảm hay không, cần theo dõi thêm dữ liệu cảm biến theo thời gian.

<img width="1917" height="911" alt="Screenshot 2026-12-24 200058" src="https://github.com/user-attachments/assets/04785f0e-f1f6-40f0-8a1f-de0257645c91" />

*Hình 3.2.2. Giao diện hiển thị Dry và hiệu ứng luồng khí mô phỏng chế độ hút ẩm.*

#### 3.2.3. Chế độ quạt – Fan

1. Từ chế độ **Dry**, em giữ nguyên nguồn điều hòa và chọn **Fan** trong danh sách **Mode**.
2. Em kiểm tra bảng điều khiển đã hiển thị **Fan**, sau đó quan sát các hạt trước bảng và phía trên dãy bàn đầu tiên.
3. Em so sánh độ lan sang hai bên của luồng khí với hướng chuyển động ở chế độ Dry.

**Kết quả quan sát.** Các hạt chuyển sang màu trắng, di chuyển nhanh và dao động theo phương ngang. Hiệu ứng này biểu diễn sự lưu thông không khí trong lớp. Trên giao diện, thanh nhiệt độ vẫn hiển thị 24 °C.

<img width="1917" height="917" alt="Screenshot 2026-12-24 200119" src="https://github.com/user-attachments/assets/0295cfac-ec91-45c8-a790-0cf42317cedc" />

*Hình 3.2.3. Chế độ Fan với các hạt màu trắng lan sang hai bên.*

#### 3.2.4. Chế độ tự động – Auto

1. Em giữ điều hòa ở trạng thái **ON** và chuyển **Mode** từ **Fan** sang **Auto**.
2. Em kiểm tra ô **Mode** đã hiển thị **Auto** và nhiệt độ cài đặt vẫn là 24 °C.
3. Em giữ nguyên góc nhìn để so sánh hiệu ứng mới với hai chế độ Fan và Dry.

**Kết quả quan sát.** Các hạt chuyển từ màu trắng sang xanh ngọc. Tốc độ chuyển động chậm hơn Fan và nhanh hơn Dry. Phép thử này xác nhận mô hình hiển thị đúng hiệu ứng Auto. Việc tự điều chỉnh theo cảm biến cần được kiểm thử riêng.

<img width="1917" height="917" alt="Screenshot 2026-12-24 200146" src="https://github.com/user-attachments/assets/f931cf9c-3907-49d1-96e8-2cb51879ffe9" />

*Hình 3.2.4. Điều hòa ở chế độ Auto với hiệu ứng luồng khí màu xanh ngọc.*

#### 3.2.5. Tắt điều hòa – OFF

1. Để tái hiện đúng cấu hình trong ảnh, em chuyển **Mode** về **Cool** và đặt **Temperature** ở 26 °C.
2. Em bỏ chọn **Power** trong mục **Air Conditioner**, đồng thời giữ đèn lớp học ở trạng thái **ON** với độ sáng 100%.
3. Em kiểm tra nhãn **OFF** màu đỏ và quan sát khu vực phía dưới điều hòa để xác định các hạt luồng khí đã biến mất.

**Kết quả quan sát.** Mô hình ngừng hiển thị luồng khí, trong khi đèn lớp học vẫn sáng. Ô **Mode** và thanh **Temperature** vẫn giữ giá trị Cool và 26 °C. Có thể xác định điều hòa đã tắt qua ô **Power** không được chọn, nhãn **OFF** và việc không còn hạt chuyển động.

<img width="1917" height="972" alt="image" src="https://github.com/user-attachments/assets/c579a873-3ef1-4d4c-a927-4f329155dbfb" />

*Hình 3.2.5. Điều hòa đã tắt, đèn lớp học vẫn hoạt động.*

**Phạm vi kiểm thử.** Ảnh chụp thể hiện trạng thái nguồn, chế độ và màu của các hạt tại từng thời điểm. Tốc độ và hướng chuyển động cần được quan sát trực tiếp khi mô hình chạy. Để kiểm tra đồng bộ Device Shadow, đối chiếu lệnh đã gửi trong `desired` với trạng thái thiết bị xác nhận trong `reported` và kiểm tra phần chênh lệch `delta`.

### 3.3. Cách triển khai
Bổ sung hệ thống tạo và chuyển động các hạt luồng khí trong mô hình 3D bằng Three.js.

Các thuộc tính của hiệu ứng được thay đổi tùy theo chế độ điều hòa, bao gồm:

- Màu sắc của hạt.
- Tốc độ chuyển động.
- Hướng di chuyển.
- Kiểu dao động của luồng khí.
- Trạng thái hiển thị khi điều hòa bật hoặc tắt.

Frontend nhận thông tin trạng thái và chế độ điều hòa từ API, sau đó cập nhật hiệu ứng tương ứng trên mô hình 3D.

### 3.4. Các hàm và thành phần được sử dụng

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

### 3.5. Quy trình hoạt động của hiệu ứng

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


## TỔNG KẾT TUẦN 3

Trong tuần 3, đã hoàn thành 3 công việc chính:

1. Triển khai frontend lên AWS S3 bằng Static Website Hosting, cho phép truy cập hệ thống thông qua URL công khai.
2. Tổ chức mã nguồn hai AWS Lambda vào thư mục `backend/` để thuận tiện quản lý và phát triển.
3. Hoàn thiện hiệu ứng luồng khí cho các chế độ điều hòa trên mô hình 3D, giúp việc hiển thị hoạt động của thiết bị trực quan hơn.

Nhìn chung, các công việc trong tuần 3 đã giúp dự án hoàn thiện hơn về khả năng triển khai, quản lý mã nguồn và trải nghiệm trực quan khi sử dụng hệ thống.
