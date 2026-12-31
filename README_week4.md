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
- Phần AWS ở mục 2 dùng client kiểm thử có chữ ký; luồng đầy đủ **trình duyệt trên S3 → API Gateway có SigV4 → Lambda → IoT Core Shadow → MQTT Simulator → phản hồi mô hình 3D** đã được kiểm thử bổ sung trong phiên `ClassroomE2E-bb5af6e3` (`31/12/2026`, `07:31:16–07:33:22 UTC`, xem `TC-20` ở mục 7).
- Vĩ tổng hợp giờ thực tế và phần việc của từng người trong worklog nhóm. Chưa có số giờ tuần 4 để đối chiếu tại đây.
- AI hỗ trợ hợp nhất mã, viết kiểm thử, chạy lệnh trên lab của Bảo, tổng hợp log, soạn báo cáo và dựng video minh họa. Kết quả AWS có thể tra trực tiếp theo thời gian và tên phiên ở trên.

## 6. Commit ngày 31/12/2026

- [59b30be](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/59b30be287dc33bedde9c550946f68af535a3ebc) · Bộ kiểm thử cục bộ
- [c97f42b](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/c97f42b8d3ae85db9a10fabda9d2fda2d836a2d6) · Giao diện chờ xác nhận trên main
- [fa6002d](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/fa6002db85b6d69c82ae2a8bb47a3811bddcc166) · Đồng bộ lại khi MQTT nối lại trên main
- [f7d3935](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/f7d3935c170748a43b1aed053ae0d30dee9608b1) · Kịch bản kiểm thử CloudShell
- [5dac105](https://github.com/MaDaiVi/FinalProject_Cloud_Computing/commit/5dac10519d96fa4f851b90ee49cbc1f16b9745ce) · Nhật ký và video

## 7. Kiểm thử tổng thể 4 tuần

Phần này tổng hợp toàn bộ kết quả kiểm thử từ **Tuần 1 đến Tuần 4** theo nguyên tắc **chỉ ghi nhận kết quả có minh chứng trong kho lưu trữ**. Mọi số liệu, trạng thái và hình ảnh dưới đây đều dẫn trực tiếp tới tệp báo cáo, ảnh chụp hoặc dòng nhật ký gốc.

### 7.1. Tổng hợp số liệu kiểm thử qua 4 tuần

| Tuần | Phiên / Môi trường kiểm thử | Số ca đạt / Tổng ca | Số liệu đo đạc đã xác minh | Tài nguyên & chi phí |
|---|---|---:|---|---|
| [Tuần 1](README_week1.md) | AWS `us-east-1` + `localhost:5173` (prototype) | 3 / 3 | 4 Things, 4 Named Shadows `deviceState`; DynamoDB quan sát 50 mẫu nhiệt độ (`27,0–31,2 °C`), 50 mẫu độ ẩm (`51,1–77,0%`) và 9 bản ghi ở đợt thử đầu | Chưa triển khai S3 hosting; chưa có log dọn tài nguyên riêng |
| [Tuần 2](README_week2.md) | CloudShell `923441810848`, phiên `ClassroomW2-61735928` (`18/12/2026`, UTC) + VS Code / CloudWatch | 6 / 6 | Đồng bộ HTTPS: đèn **368 ms** (v2→v3), máy lạnh **350 ms** (v2→v3); cảm biến `27,5 / 28,5 °C` và `62 / 63%`; CloudWatch ghi `29 °C`, `31,2 °C`, `56,1%`, `71,6%`, `52%` | Khôi phục 4 Shadow, gửi xóa 4 tài nguyên tạm; Learner Lab hiển thị `0 / 50 USD` |
| [Tuần 3](README_week3.md) | CloudShell `923441810848`, phiên `ClassroomW3-5648f958` (`20/12/2026`, UTC) + S3 Website | 5 / 5 | S3 trả HTTP `200` cho `index.html`, `app.js`, `app.css`; MQTT xác nhận `Cool` (v5→v6), `Dry` (v7→v8), `Fan` (v9→v10); CloudWatch **11 lượt gọi Lambda** (Init `523,27 ms`, warm `1,80–153,49 ms`, trung bình warm `49,31 ms`, RAM tối đa `90–91 / 256 MB`) | Xóa bucket tạm `classroom-demo-d3690992fb27` lúc `12:19:48 UTC`; lưu và xóa log group CloudWatch lúc `12:20:02 UTC` |
| [Tuần 4](README_week4.md) | CloudShell `923441810848`, phiên `ClassroomW4-82d8cb29` + phiên E2E `ClassroomE2E-bb5af6e3` (`31/12/2026`, UTC) + kiểm thử cục bộ | 6 / 6 | MQTT trực tuyến 4 lệnh: `Dry` **417 ms**, `Fan` **365 ms**, `Auto` **451 ms**, `OFF` **314 ms** (TB **386,75 ms**); `Cool` sau nối lại **238 ms**; kiểm thử cục bộ **14/14** (`0,007 s`); E2E trình duyệt S3 → API SigV4 (`403` ẩn danh / `200` có ký) → MQTT Simulator: `Light ON` **1.610 ms**, chuỗi `AC Cool 24 °C` **8.468 ms**, `AC Dry` **1.625 ms** (`5` sự kiện MQTT) | Cả hai phiên tuần 4 (`04:16:17 UTC` và `07:33:22 UTC`) đều xác nhận sạch tài nguyên: Lambda `[]`, API `[]`, DynamoDB `[]`, Logs `[]`, S3 `0`/`[]`; Learner Lab hiển thị `0 / 50 USD` |
| **Tổng 4 tuần** | **AWS Learner Lab `us-east-1` + cục bộ + trình duyệt S3** | **20 / 20** | **20/20 ca PASS** có minh chứng đầy đủ (log, ảnh chụp, video và mã SHA-256 đối chiếu) | Không còn tài nguyên tạm tồn dư sau cả hai phiên tuần 4 |

### 7.2. Ma trận Test Case kiểm thử tổng thể 4 tuần

| Mã TC | Tuần | Mục tiêu & cách kiểm tra | Kết quả mong đợi | Kết quả thực tế | Trạng thái | Minh chứng |
|---|---|---|---|---|---|---|
| `TC-01` | Tuần 1 | Kết nối 4 IoT Things và 4 Named Shadows `deviceState` qua MQTT/TLS | 4/4 thiết bị kết nối, nhận Shadow và `delta` | 4/4 thiết bị kết nối AWS IoT Core, nhận `delta` và cập nhật `reported` | ✅ PASS | [README tuần 1, mục 10.1](README_week1.md#101-kiểm-thử-kết-nối-iot) |
| `TC-02` | Tuần 1 | Điều khiển đèn (`OFF`, `30%`) và điều hòa (`ON`, `26 °C`, `cool`) từ Dashboard `localhost:5173` | Simulator nhận lệnh, cập nhật `reported`, mô hình 3D đồng bộ | Đèn và điều hòa đồng bộ trạng thái cơ bản trên Dashboard và 3D | ✅ PASS | [README tuần 1, mục 10.2–10.3](README_week1.md#102-kiểm-thử-điều-khiển-đèn) |
| `TC-03` | Tuần 1 | Lưu dữ liệu cảm biến qua IoT Rule `SaveClassroomSensorData` → Lambda → DynamoDB `ClassroomSensorHistory` | Bản ghi nhiệt độ, độ ẩm lưu trong DynamoDB | Ghi nhận 9 bản ghi ở đợt thử đầu; 50 mẫu nhiệt độ (`27,0–31,2 °C`) và 50 mẫu độ ẩm (`51,1–77,0%`) tại thời điểm báo cáo | ✅ PASS | [README tuần 1, mục 8 & 10.4](README_week1.md#kết-quả-ghi-nhận-thực-tế-ở-aws) |
| `TC-04` | Tuần 2 | Ghi và đọc `manifest.json` trên S3 bucket `classroom-twin-w1` | S3 ghi và đọc lại thành công | Ghi nhận `S3 PASS classroom-twin-w1 week2/ClassroomW2-61735928/manifest.json` | ✅ PASS | [aws.txt, dòng 6](Evidences_Week2_NguyenDangGiaBao/week2/aws.txt#L6) |
| `TC-05` | Tuần 2 | Kiểm tra xác thực API SigV4 và từ chối nhiệt độ ngoài biên (`40 °C`) | `GET` có ký trả `200`, ẩn danh `403`, `PUT` sai giá trị `400` | Trả đúng `200 signed`, `403 anonymous`, `400 signed` | ✅ PASS | [aws.txt, dòng 9–11](Evidences_Week2_NguyenDangGiaBao/week2/aws.txt#L9-L11) |
| `TC-06` | Tuần 2 | Đồng bộ Shadow đèn (`ON`, `brightness: 70`) và điều hòa (`ON`, `24 °C`, `cool`) qua HTTPS | Có `PENDING` ở v2 và `SYNC PASS` ở v3 khi `delta` biến mất | Đèn đồng bộ sau **368 ms** (v3); điều hòa đồng bộ sau **350 ms** (v3) | ✅ PASS | [aws.txt, dòng 12–21](Evidences_Week2_NguyenDangGiaBao/week2/aws.txt#L12-L21) |
| `TC-07` | Tuần 2 | Ghi và đọc 2 mẫu nhiệt độ (`27,5`, `28,5 °C`) và 2 mẫu độ ẩm (`62`, `63%`) qua Shadow & DynamoDB | Đọc lại khớp từng phiên bản v2, v3 | Cả 4 lượt trả `SENSOR PASS` khớp giá trị và phiên bản | ✅ PASS | [aws.txt, dòng 22–33](Evidences_Week2_NguyenDangGiaBao/week2/aws.txt#L22-L33) |
| `TC-08` | Tuần 2 | Đối chiếu giao diện 3D với log VS Code (nhiệt độ, độ ẩm, đèn, máy lạnh, thanh nhiệt độ) | Thông số Dashboard và trạng thái 3D khớp log Simulator | 10 ảnh chụp xác nhận đèn tắt/mở, máy lạnh xanh/xám và thanh trượt khớp log | ✅ PASS | [Ảnh 1–10 (Bảo)](Evidences_Week2_NguyenDangGiaBao/) |
| `TC-09` | Tuần 2 | Giám sát Lambda `ProcessClassroomSensorData` trên Amazon CloudWatch Logs | Log stream ghi đủ `START`, `Received event`, `Saved sensor data`, `END`, `REPORT` | 5 ảnh chụp xác nhận 2 log stream và đủ 5 thành phần bản ghi cho nhiệt độ/độ ẩm | ✅ PASS | [Ảnh 1–5 (Vĩ)](Evidences_Week2_MaDaiVi/) |
| `TC-10` | Tuần 3 | Triển khai S3 Static Website Hosting (`classroom-demo-d3690992fb27` và bucket nhóm) | `index.html`, `app.js`, `app.css` trả HTTP `200`, sau đó xóa bucket tạm | Cả 3 tệp trả `HTTP 200` lúc `12:17:18 UTC`, xóa bucket lúc `12:19:48 UTC` | ✅ PASS | [site.log, dòng 1–7](Evidences_Week3_NguyenDangGiaBao/site.log#L1-L7) |
| `TC-11` | Tuần 3 | Xác thực API (`200 / 403 / 400`) và xác minh dữ liệu cảm biến DynamoDB (`27,5 °C`, `62%`) | API phản hồi đúng mã; DynamoDB lưu đúng giá trị | `GET 200/403`, `PUT 400`, 2 dòng `DDB VERIFIED` cho `27.5` và `62` | ✅ PASS | [mqtt.log, dòng 7–11, 28–31](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L7-L11) |
| `TC-12` | Tuần 3 | Mất kết nối MQTT → giữ lệnh `Cool 24 °C` → nối lại và chuyển `Dry`, `Fan` | Giữ `OFFLINE PENDING`, nối lại nhận và xác nhận từng chế độ | `OFFLINE PENDING` (dòng 15); xác nhận `Cool` (v5→v6), `Dry` (v7→v8), `Fan` (v9→v10) | ✅ PASS | [mqtt.log, dòng 15–27](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L15-L27) |
| `TC-13` | Tuần 3 | Đối chiếu `RequestId` giữa `mqtt.log` và `cloudwatch.json` của Lambda | Cùng `RequestId` xuất hiện ở cả hai tệp, có đủ `START/END/REPORT` | Khớp `7cc496c7-566e-4773-9723-ff1bd7aac3c8` (`Classroom-AC-01 GET`, `13,34 ms`, `90 MB`) | ✅ PASS | [mqtt.log, dòng 32](Evidences_Week3_NguyenDangGiaBao/mqtt.log#L32) · [cloudwatch.json, dòng 35–38](Evidences_Week3_NguyenDangGiaBao/cloudwatch.json#L35-L38) |
| `TC-14` | Tuần 3 | Kiểm tra trực quan 4 chế độ điều hòa và trạng thái chờ xác nhận trên mô hình 3D | Hiển thị đúng màu/hiệu ứng `Cool`, `Dry`, `Fan`, `Auto` và khóa điều khiển khi `Pending` | 5 ảnh chụp xác nhận đủ 5 trạng thái (`Auto` tuần 3 mới có ảnh giao diện, đã đo MQTT ở tuần 4) | ✅ PASS | [Minh chứng tuần 3](Evidences_Week3_NguyenDangGiaBao/README.md) |
| `TC-15` | Tuần 4 | Kiểm tra S3 manifest, phân quyền API (`200 / 403`) và xử lý lỗi (`404` Thing lạ, `400` `40 °C`) | Phân biệt đúng lỗi không tồn tại (`404`), thiếu chữ ký (`403`) và sai tham số (`400`) | `S3 PASS`, `GET 200`, `Classroom-Unknown-01 404`, `anonymous 403`, `PUT AC 400` | ✅ PASS | [aws-week4.log, dòng 6–12](Evidences_Week4_NguyenDangGiaBao/aws-week4.log#L6-L12) |
| `TC-16` | Tuần 4 | Ngắt MQTT 3 giây khi gửi `Cool 24 °C`, sau đó nối lại và đọc Shadow | Giữ `OFFLINE PENDING`, nối lại nhận đúng lệnh cũ không mất | Nhận v12 và `MQTT CONFIRMED cool` ở v13 trong **238 ms** sau khi nối lại | ✅ PASS | [aws-week4.log, dòng 13–20](Evidences_Week4_NguyenDangGiaBao/aws-week4.log#L13-L20) |
| `TC-17` | Tuần 4 | Đo độ trễ xác nhận 4 lệnh điều hòa trực tuyến qua MQTT (`Dry`, `Fan`, `Auto`, `OFF`) | Mỗi lệnh nhận và xác nhận đúng 1 lần theo phiên bản tăng dần | `Dry` 417 ms (v15), `Fan` 365 ms (v17), `Auto` 451 ms (v19), `OFF` 314 ms (v21); TB **386,75 ms** | ✅ PASS | [aws-week4.log, dòng 21–36](Evidences_Week4_NguyenDangGiaBao/aws-week4.log#L21-L36) |
| `TC-18` | Tuần 4 | Bật/tắt đèn (`ON 70`, `OFF 0`), ghi cảm biến (`27,5 °C`, `62%`) và đối chiếu CloudWatch | Đèn khớp 2 trạng thái, cảm biến lưu DynamoDB, CloudWatch ghi `RequestId` | `LIGHT CONFIRMED ON 70` / `OFF 0`, `DDB VERIFIED` x2, `CLOUDWATCH 0176e7db-...` | ✅ PASS | [aws-week4.log, dòng 37–49](Evidences_Week4_NguyenDangGiaBao/aws-week4.log#L37-L49) |
| `TC-19` | Tuần 4 | Chạy bộ kiểm thử tự động cục bộ (`node tests/dashboard.mjs` & `python tests/test_shadow.py`) và kiểm tra dọn tài nguyên AWS | 10 ca JS + 4 ca Python đạt; sau khi xóa không còn tài nguyên tạm | **10/10 JS PASS**, **4/4 Python OK** (`0,007 s`); kiểm tra `04:16:17 UTC` tất cả danh sách tài nguyên đều rỗng (`[]` / `0`) | ✅ PASS | [local.txt](Evidences_Week4_NguyenDangGiaBao/local.txt#L1-L20) · [cleanup4.txt, dòng 18–32](Evidences_Week4_NguyenDangGiaBao/cleanup4.txt#L18-L32) |
| `TC-20` | Tuần 4 | Kiểm thử End-to-End trực tiếp từ trình duyệt (website S3) → API Gateway có SigV4 → Lambda → IoT Core → MQTT Simulator → phản hồi 3D trong cùng phiên `ClassroomE2E-bb5af6e3` | Trình duyệt bị chặn khi gọi ẩn danh (`403`), đọc được khi ký SigV4 (`200`), điều khiển đèn & điều hòa trên 3D đồng bộ qua MQTT thật và dọn sạch tài nguyên | Từ Edge mở S3 (`classroom-e2e-bb5af6e3`): `GET` ẩn danh trả `403`, có SigV4 trả `200`, hiển thị `API trực tuyến`, `27.5 °C`, `62 %`; bấm `Light ON` xác nhận sau **1.610 ms** (v19), chuỗi `AC ON → 24 °C → Cool` sau **8.468 ms** (v30→v34), `AC Dry` sau **1.625 ms** (v36), CloudWatch ghi `e84fc10a-...`; dọn sạch 100% tài nguyên lúc `07:33:22 UTC` | ✅ PASS | [e2e-tc20.log, dòng 19–41](Evidences_Week4_NguyenDangGiaBao/e2e-tc20.log#L19-L41) · [cleanup-tc20.txt](Evidences_Week4_NguyenDangGiaBao/cleanup-tc20.txt) · [e2e_cool.png](Evidences_Week4_NguyenDangGiaBao/e2e_cool.png) · [e2e_dry.png](Evidences_Week4_NguyenDangGiaBao/e2e_dry.png) |

### 7.3. Minh chứng hình ảnh và tệp gốc qua các tuần

#### Tuần 2 · Giao diện 3D, log Simulator (Gia Bảo) và CloudWatch Logs (Đại Vĩ)

| Minh chứng | Mô tả ngắn | Hình ảnh |
|---|---|---|
| Log Simulator & Dashboard ([1.png](Evidences_Week2_NguyenDangGiaBao/1.png), [2.png](Evidences_Week2_NguyenDangGiaBao/2.png)) | Đối chiếu nhiệt độ, độ ẩm giữa VS Code và Dashboard 3D ([xem đủ 10 ảnh](Evidences_Week2_NguyenDangGiaBao/)) | ![Dashboard tuần 2](Evidences_Week2_NguyenDangGiaBao/2.png) |
| Điều khiển đèn & điều hòa ([3.png](Evidences_Week2_NguyenDangGiaBao/3.png), [6.png](Evidences_Week2_NguyenDangGiaBao/6.png), [9.png](Evidences_Week2_NguyenDangGiaBao/9.png)) | Kiểm tra bật/tắt đèn, đổi màu máy lạnh và thanh trượt nhiệt độ | ![Điều khiển máy lạnh tuần 2](Evidences_Week2_NguyenDangGiaBao/6.png) |
| CloudWatch Log Streams ([3.png](Evidences_Week2_MaDaiVi/3.png)) | Quan sát log stream của Lambda `ProcessClassroomSensorData` ([xem đủ 5 ảnh](Evidences_Week2_MaDaiVi/)) | ![CloudWatch Log Stream tuần 2](Evidences_Week2_MaDaiVi/3.png) |
| Chi tiết sự kiện CloudWatch ([4.png](Evidences_Week2_MaDaiVi/4.png), [5.png](Evidences_Week2_MaDaiVi/5.png)) | Ghi nhận `START`, `Received event`, `Saved sensor data`, `END`, `REPORT` | ![CloudWatch Event tuần 2](Evidences_Week2_MaDaiVi/4.png) |

#### Tuần 3 · Hiệu ứng luồng khí điều hòa 3D và trạng thái chờ xác nhận

| Trạng thái | Hình ảnh minh chứng |
|---|---|
| **Cool (24 °C)** · Hạt xanh cyan di chuyển nhanh hướng xuống | ![Giao diện Cool](Evidences_Week3_NguyenDangGiaBao/cool.jpg) |
| **Pending (Đang chờ xác nhận)** · Khóa riêng điều khiển điều hòa, giữ trạng thái `reported` | ![Giao diện Pending](Evidences_Week3_NguyenDangGiaBao/pending.jpg) |
| **Dry (24 °C)** · Hạt tím nhạt di chuyển chậm | ![Giao diện Dry](Evidences_Week3_NguyenDangGiaBao/dry.jpg) |
| **Fan (24 °C)** · Hạt trắng dao động ngang | ![Giao diện Fan](Evidences_Week3_NguyenDangGiaBao/fan.jpg) |
| **Auto (24 °C)** · Hạt xanh ngọc tốc độ trung bình | ![Giao diện Auto](Evidences_Week3_NguyenDangGiaBao/auto.jpg) |

#### Tuần 4 · Nhật ký AWS, kiểm thử cục bộ, E2E trình duyệt S3, dọn tài nguyên và video demo

| Trạng thái E2E thực tế trên trình duyệt S3 (`ClassroomE2E-bb5af6e3`) | Hình ảnh minh chứng |
|---|---|
| **Light ON + AC Cool 24 °C (`14:32:49`)** · `API trực tuyến`, `27.5 °C`, `62 %`, hạt xanh cyan sau khi MQTT Simulator xác nhận `reported` | ![E2E Cool trên S3](Evidences_Week4_NguyenDangGiaBao/e2e_cool.png) |
| **Light ON + AC Dry 24 °C (`14:32:53`)** · Chuyển chế độ trực tiếp trên trình duyệt, xác nhận qua MQTT sau `1.625 ms` | ![E2E Dry trên S3](Evidences_Week4_NguyenDangGiaBao/e2e_dry.png) |

- [aws-week4.log](Evidences_Week4_NguyenDangGiaBao/aws-week4.log) — Nhật ký CloudShell ngày `31/12/2026` (`SHA-256: dec57f4cd82a14a453ae2ef7b0feb6626402e684932c5256eea07ade7ab483b1`).
- [e2e-tc20.log](Evidences_Week4_NguyenDangGiaBao/e2e-tc20.log) — Nhật ký phiên End-to-End `ClassroomE2E-bb5af6e3` (`31/12/2026`, `07:31:16–07:33:06 UTC`, `SHA-256: d19352cc9b96b01b5c3fee978721d8b285e8e5154fbf19e2fa88ae933c1509b2`).
- [local.txt](Evidences_Week4_NguyenDangGiaBao/local.txt) — Kết quả `10/10` kiểm thử JavaScript và `4/4` kiểm thử Python (`0,007 s`).
- [cleanup4.txt](Evidences_Week4_NguyenDangGiaBao/cleanup4.txt) — Xác nhận sạch tài nguyên phiên `ClassroomW4-82d8cb29` lúc `04:16:17 UTC`.
- [cleanup-tc20.txt](Evidences_Week4_NguyenDangGiaBao/cleanup-tc20.txt) — Xác nhận sạch tài nguyên phiên `ClassroomE2E-bb5af6e3` lúc `07:33:22 UTC` (`Lambda []`, `API []`, `DynamoDB []`, `Logs []`, `S3 []`).
- [demo.mp4](Evidences_Week4_NguyenDangGiaBao/demo.mp4) — Video minh họa dài 1 phút 21 giây (dùng ảnh giao diện tuần 3 và số liệu tuần 4).
- [Mục lục minh chứng tuần 4](Evidences_Week4_NguyenDangGiaBao/README.md) — Đối chiếu nhanh các tệp minh chứng với từng ca kiểm thử.

### 7.4. Tổng kết đánh giá kiểm thử 4 tuần

- **Hoàn thành `20/20` ca kiểm thử (`100% PASS` có minh chứng):** Toàn bộ các lớp của hệ thống — từ 4 IoT Things & Named Shadows (`deviceState`), giữ lệnh khi thiết bị mất mạng MQTT và tự đồng bộ lại sau khi nối lại, phân quyền API SigV4 (`200 / 403 / 404 / 400`), lưu lịch sử cảm biến DynamoDB, giám sát CloudWatch Logs, hiệu ứng 3D 4 chế độ điều hòa + trạng thái chờ xác nhận, kiểm thử tự động cục bộ `14/14`, tối ưu tạm dừng polling khi ẩn tab, đến luồng End-to-End xuyên suốt **trình duyệt trên S3 → API Gateway SigV4 → Lambda → IoT Core → MQTT Simulator → mô hình 3D (`TC-20`)** — đều đã được chạy thực tế và đối chiếu bằng ảnh chụp, nhật ký và mã băm SHA-256.
- **Tài nguyên & chi phí:** Cả hai phiên kiểm thử AWS ngày `31/12/2026` đều đã khôi phục 4 Device Shadow về trạng thái nền và xác nhận `0` tài nguyên tạm tồn dư sau khi xóa. Lưu ý cho triển khai dài hạn (Phase 2–3): thay thế phiên ký SigV4 tạm thời trên trình duyệt bằng cơ chế xác thực người dùng chuẩn (như Amazon Cognito Identity Pool) để cấp chứng chỉ tạm an toàn.
