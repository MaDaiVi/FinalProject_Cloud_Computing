# Minh chứng tuần 3 · Nguyễn Đặng Gia Bảo · 24110007

[Mục 5 · MQTT và CloudWatch](../README_week3.md#5-kiểm-thử-thêm-mqtt-và-theo-dõi-trên-cloudwatch) · [Quay lại mục 19](../README_week3.md#19-quy-trình-kiểm-thử-tuần-3)

## 19.1. Xác định phiên kiểm thử

Mở [mqtt.log, dòng 1–5](mqtt.log#L1-L5) và kiểm tra dòng ACCOUNT. Phiên ngày 20/12/2026 chạy tại `us-east-1`, với tag Owner `24110007`. Bốn dòng BASE ghi trạng thái ban đầu của đèn, điều hòa, cảm biến nhiệt độ và độ ẩm. Cả bốn Shadow đều có tên `deviceState`, phiên bản 4.

## 19.2. Kiểm tra S3 Static Website Hosting

| Bước đối chiếu | Kết quả ghi nhận | Minh chứng |
|---|---|---|
| Tìm dòng WEBSITE để xác định địa chỉ được kiểm tra | Bucket `classroom-demo-d3690992fb27` có địa chỉ website HTTP tại us-east-1 | [site.log, dòng 1–2](site.log#L1-L2) |
| Kiểm tra từng tệp của trang | Lúc 12:17:18, cả `index.html`, `app.js` và `app.css` đều trả về HTTP 200 | [site.log, dòng 3–5](site.log#L3-L5) |
| Đối chiếu tên bucket sau khi thử | Dòng DELETED lúc 12:19:48 ghi đúng tên bucket trên | [site.log, dòng 7](site.log#L7) |

## 19.3. Đối chiếu API, Lambda và DynamoDB

| Bước đối chiếu | Kết quả ghi nhận | Minh chứng |
|---|---|---|
| Xác định phiên và API | DDB ACTIVE ghi `ClassroomW3-5648f958`. API READY ghi cùng tên phiên và mã API `apvy7ryv6e` | [mqtt.log, dòng 7–8](mqtt.log#L7-L8) |
| So sánh hai lần đọc cùng một đèn | GET có chữ ký trả về 200, GET ẩn danh trả về 403 | [mqtt.log, dòng 9–10](mqtt.log#L9-L10) |
| So sánh hai yêu cầu PUT điều hòa | Lần đầu trả về 400, lần tiếp theo trả về 200. Log không ghi nội dung yêu cầu bị từ chối | [mqtt.log, dòng 11–13](mqtt.log#L11-L13) |
| Kiểm tra dữ liệu sau khi ghi | Hai dòng DDB VERIFIED ghi giá trị nhiệt độ 27,5 và độ ẩm 62 | [mqtt.log, dòng 28–31](mqtt.log#L28-L31) |

Để kiểm tra Lambda, tìm RequestId `7cc496c7-566e-4773-9723-ff1bd7aac3c8` ở [dòng 32 của mqtt.log](mqtt.log#L32). Cùng mã này xuất hiện trong [cloudwatch.json, dòng 35–38](cloudwatch.json#L35-L38), gồm START, GET của `Classroom-AC-01`, END và REPORT. Hai tệp cùng ghi nhận một lần đọc trạng thái điều hòa.

## 19.4. Kiểm tra giao diện và đồng bộ Device Shadow

**A. Đọc trạng thái trong từng ảnh**

Mở từng ảnh và đối chiếu ba trường Power, Temperature và Mode trong khung Air Conditioner. Số thứ tự dùng để tra ảnh, không thể hiện thời điểm chụp.

| Ảnh | Kết quả quan sát | Minh chứng |
|---|---|---|
| 1. Cool | Điều hòa ON, nhiệt độ 24 °C, Mode là Cool | [cool.jpg](cool.jpg) |
| 2. Chờ xác nhận | Bản Demo hiển thị Đang chờ xác nhận. Các điều khiển mờ đi, Mode vẫn là Cool ở 24 °C | [pending.jpg](pending.jpg) |
| 3. Dry | Điều hòa ON, nhiệt độ 24 °C, Mode là Dry | [dry.jpg](dry.jpg) |
| 4. Fan | Điều hòa ON, Mode là Fan. Dòng Temperature vẫn hiển thị 24 °C | [fan.jpg](fan.jpg) |
| 5. Auto | Điều hòa ON, nhiệt độ 24 °C, Mode là Auto | [auto.jpg](auto.jpg) |

**B. Đọc lệnh và xác nhận trong nhật ký MQTT**

Tại [dòng 15–16](mqtt.log#L15-L16), OFFLINE PENDING cho thấy `desired` yêu cầu bật Cool ở 24 °C. Lúc này `reported` chỉ có trường `welcome`, còn `delta` vẫn chứa lệnh. Dòng tiếp theo ghi MQTT CONNECT.

Với từng chế độ, tìm dòng MQTT RX rồi kiểm tra dòng MQTT CONFIRMED cùng tên. Hai cột số dưới đây là phiên bản Shadow.

| Chế độ | MQTT RX | MQTT CONFIRMED | Giờ xác nhận | Minh chứng |
|---|---:|---:|---|---|
| Cool | 5 | 6 | 12:16:58 | [Dòng 17–19](mqtt.log#L17-L19) |
| Dry | 7 | 8 | 12:16:58 | [Dòng 20–23](mqtt.log#L20-L23) |
| Fan | 9 | 10 | 12:16:59 | [Dòng 24–27](mqtt.log#L24-L27) |

[Ảnh Auto](auto.jpg) cho thấy trạng thái trên giao diện. [Nhật ký MQTT tuần 3](mqtt.log) chỉ có xác nhận cho Cool, Dry và Fan.

**C. Kiểm tra cuối phiên**

- [Dòng 33–36](mqtt.log#L33-L36) ghi TEST COMPLETE và RESTORED cho điều hòa cùng hai cảm biến.
- [Dòng 37–40](mqtt.log#L37-L40) ghi nhận yêu cầu xóa API, Lambda, bảng DynamoDB và đối tượng S3. Các dòng này chỉ xác nhận yêu cầu xóa đã được tiếp nhận.
- [Dòng 8 của site.log](site.log#L8) ghi việc lưu nhật ký và xóa nhóm log CloudWatch lúc 12:20:02.

![Giao diện cool](cool.jpg)

![Giao diện pending](pending.jpg)

![Giao diện dry](dry.jpg)

![Giao diện fan](fan.jpg)

![Giao diện auto](auto.jpg)
