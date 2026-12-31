# Báo cáo tuần 4 · Kiểm thử Classroom Digital Twin

**Nguyễn Đặng Gia Bảo – 24110007** · Nhóm cùng Mã Đại Vĩ – 24110067  
**AWS Learner Lab** · us-east-1 · 31/12/2026, 11:14:52–11:16:17 giờ Việt Nam

## 1. Khi thiết bị mất mạng, giao diện nên hiển thị gì?

Nếu bấm Cool lúc máy lạnh mất kết nối, một phản hồi HTTP 200 chỉ cho biết hệ thống đã nhận lệnh. Vì vậy, mô hình 3D tiếp tục hiển thị trạng thái gần nhất mà thiết bị xác nhận qua `reported`. Khi `desired` còn khác `reported`, bảng điều khiển báo “Đang chờ xác nhận” và khóa riêng thiết bị đó. Đèn vẫn dùng được khi máy lạnh đang chờ.

Nút kết nối lại trên web yêu cầu đọc lại trạng thái. Phía [trình mô phỏng](simulator/mqtt_client.py) mới là nơi xử lý MQTT. Sau mỗi lần nối lại, nó đăng ký nhận thay đổi rồi yêu cầu bản Shadow hiện tại để lấy cả lệnh đã gửi trong lúc mất mạng. Kiểm tra phiên bản giúp tránh áp dụng hai lần cùng một lệnh.

## 2. Quy trình và kết quả

Phiên CloudShell dùng LabRole và tài nguyên tạm `ClassroomW4-82d8cb29`. Bốn Thing dùng named shadow `deviceState`. [Nhật ký AWS](Evidences_Week4_NguyenDangGiaBao/aws-week4.log) ghi thời gian UTC.

| Thao tác | Kết quả thực tế | Ý nghĩa |
|---|---|---|
| Ghi và đọc manifest trên S3 | S3 PASS | Kiểm tra truy cập đối tượng |
| Đọc đèn có ký SigV4, rồi bỏ chữ ký | 200 và 403 | API thử nghiệm yêu cầu xác thực |
| Đọc Thing lạ, đặt máy lạnh 40 °C | 404 và 400 | Phân biệt sai thiết bị với sai giá trị |
| Ngắt MQTT, gửi Cool 24 °C, chờ 3 giây | Có delta, reported chưa đổi | Lệnh còn chờ |
| Nối lại và đọc Shadow | Nhận phiên bản 12, xác nhận ở 13 | Thiết bị nhận được lệnh đã bỏ lỡ |
| Bật đèn mức 70 rồi tắt về 0 | Cả hai trạng thái khớp | Mô phỏng phản hồi qua IoT Data API |
| Gửi 27,5 °C và độ ẩm 62% | Đọc lại đúng và kiểm tra DynamoDB | Kiểm tra đường dữ liệu cảm biến |

### Thời gian xác nhận máy lạnh

| Lệnh | Phiên bản xác nhận | Thời gian |
|---|---:|---:|
| Dry | 15 | 417 ms |
| Fan | 17 | 365 ms |
| Auto | 19 | 451 ms |
| OFF | 21 | 314 ms |

Trung bình bốn lệnh là **386,75 ms**, tính từ lúc bắt đầu gửi lệnh đến khi đọc lại trạng thái khớp. Mỗi lệnh chỉ chạy một lần. Riêng Cool mất 238 ms tính từ bước xử lý tin sau khi nối lại. Khoảng này không bao gồm lúc mất mạng nên được tách khỏi phép tính.

### Kiểm thử cục bộ

[10 kiểm tra JavaScript và 4 bài kiểm thử Python](Evidences_Week4_NguyenDangGiaBao/local.txt) đều đạt. Đáng chú ý, khi đang Cool và chuyển sang Dry, mô hình giữ Cool cho đến khi có xác nhận. Tải lại trang trong lúc chờ vẫn khóa đúng thiết bị. Các ca này dùng dữ liệu giả lập, chưa đo thời gian dựng hình trên trình duyệt thật.

## 3. Cách chạy lại

1. Tại thư mục gốc, dùng Node.js 24 và Python 3.11 có paho-mqtt 2.1.0. Chạy `node tests/dashboard.mjs` và `python tests/test_shadow.py`.
2. Trong CloudShell của đúng tài khoản lab, kiểm tra LabRole, bốn Thing, tên Shadow và bucket ở đầu [run.py](backend/run.py). Dừng các trình mô phỏng khác để tránh cùng ghi Shadow. Cài `python3 -m pip install --user awsiotsdk boto3` nếu thiếu.
3. Giữ [app.py](backend/app.py) cạnh run.py. Chạy `python3 -u backend/run.py | tee aws-week4.log`. Script tạo tài nguyên có tính phí, thay đổi Shadow rồi khôi phục dữ liệu ban đầu. Không chạy trên thiết bị đang phục vụ người dùng.
4. Đối chiếu TEST COMPLETE, bốn dòng RESTORED và kiểm tra lại theo tên phiên sau khi xóa. Nếu tiến trình bị ngắt, kiểm tra thủ công trước khi chạy lại.

## 4. Chi phí và dọn tài nguyên

Giao diện lab hiển thị **0 USD đã dùng trên ngân sách 50 USD** trước và khi kết thúc phiên. Đây là số hiển thị tại thời điểm kiểm tra, có thể cập nhật trễ. Chưa có số quyết toán riêng cho cả nhóm.

Khi tab bị ẩn, [dashboard](frontend/src/dashboard.js) tạm dừng đọc định kỳ. Với 4 yêu cầu mỗi 3 giây, một giờ ẩn tab tránh được khoảng 4.800 lượt GET theo lý thuyết. Khi quay lại, trang đọc ngay dữ liệu mới. Phép tính này chưa quy đổi thành tiền.

Lần kiểm tra 04:15:51 UTC còn nhóm log Lambda được tạo muộn. Sau khi xóa, [kiểm tra lúc 04:16:17](Evidences_Week4_NguyenDangGiaBao/cleanup4.txt) cho thấy không còn API, Lambda, bảng, nhóm log hay đối tượng S3 thuộc phiên. Bốn Shadow đã khôi phục giá trị, số phiên bản vẫn tăng. Bucket và Thing có sẵn được giữ lại.

## 5. Đối soát và phạm vi

- Minh chứng tuần 2 trên main được phân theo [Bảo](Evidences_Week2_NguyenDangGiaBao/) và [Vĩ](Evidences_Week2_MaDaiVi/). Nhật ký tuần 4 trong bài này thuộc phiên lab của Bảo. Ảnh giao diện tuần 3 là ảnh chung.
- Phần AWS dùng client kiểm thử có chữ ký. Web 3D và API IAM được kiểm tra riêng. Chưa xác nhận luồng trình duyệt → API IAM → thiết bị trong cùng một phiên.
- Vĩ tổng hợp giờ thực tế và phần việc của từng người trong worklog nhóm. Chưa có số giờ tuần 4 để đối chiếu tại đây.
- AI hỗ trợ hợp nhất mã, viết kiểm thử, chạy lệnh trên lab của Bảo, tổng hợp log, soạn báo cáo và dựng video minh họa. Kết quả AWS có thể tra trực tiếp theo thời gian và tên phiên ở trên.

## 6. Commit ngày 31/12/2026

- [59b30be](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/59b30be287dc33bedde9c550946f68af535a3ebc) · Bộ kiểm thử cục bộ
- [c97f42b](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/c97f42b8d3ae85db9a10fabda9d2fda2d836a2d6) · Giao diện chờ xác nhận trên main
- [fa6002d](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/fa6002db85b6d69c82ae2a8bb47a3811bddcc166) · Đồng bộ lại khi MQTT nối lại trên main
- [f7d3935](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/f7d3935c170748a43b1aed053ae0d30dee9608b1) · Kịch bản kiểm thử CloudShell
- [5dac105](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/5dac10519d96fa4f851b90ee49cbc1f16b9745ce) · Nhật ký và video
