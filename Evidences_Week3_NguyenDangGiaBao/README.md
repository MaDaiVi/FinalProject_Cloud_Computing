# Minh chứng tuần 3 · Nguyễn Đặng Gia Bảo · 24110007

[Quay lại mục 19 của báo cáo tuần 3](../README_week3.md#19-quy-trình-kiểm-thử-tuần-3)

Ngày 20/12/2026, vùng us-east-1. Các mốc thời gian trong log dùng UTC. Năm ảnh giao diện là ảnh chung của nhóm. Nhật ký AWS bên dưới thuộc phiên của Bảo.

| Mục | Tệp gốc | Dấu hiệu cần tìm |
|---|---|---|
| 19.1 · Chuẩn bị | [mqtt.log](mqtt.log#L1-L5) | ACCOUNT và BASE của bốn thiết bị |
| 19.2 · S3 | [site.log](site.log) | WEBSITE, HTTP 200 cho ba tệp và DELETED |
| 19.3 · Lambda và API | [mqtt.log](mqtt.log) và [cloudwatch.json](cloudwatch.json) | API READY, mã 200, 403, 400, hai dòng DDB VERIFIED và RequestId của Lambda |
| 19.4A · Giao diện | Năm ảnh bên dưới | Đọc trạng thái nguồn, nhiệt độ và Mode |
| 19.4B · Device Shadow | [mqtt.log](mqtt.log) | OFFLINE PENDING ở Cool, sau đó Cool 5 → 6, Dry 7 → 8, Fan 9 → 10 |
| 19.4B · Dọn tài nguyên | [mqtt.log](mqtt.log) và [site.log](site.log) | TEST COMPLETE, RESTORED, DELETE REQUEST OK và thời điểm xóa website |

## 19.4A · Ảnh theo thứ tự kiểm tra

### 1. Cool · Điều hòa bật ở 24 °C

![Cool · Điều hòa bật ở 24 °C](cool.jpg)

### 2. Đang chờ xác nhận · Bản Demo vẫn giữ Cool và làm mờ điều khiển

![Đang chờ xác nhận · Bản Demo vẫn giữ Cool và làm mờ điều khiển](pending.jpg)

### 3. Dry · Điều hòa bật ở 24 °C

![Dry · Điều hòa bật ở 24 °C](dry.jpg)

### 4. Fan · Dòng nhiệt độ vẫn hiển thị 24 °C

![Fan · Dòng nhiệt độ vẫn hiển thị 24 °C](fan.jpg)

### 5. Auto · Chỉ đối chiếu giao diện trong tuần 3

![Auto · Chỉ đối chiếu giao diện trong tuần 3](auto.jpg)

## Địa chỉ S3 tại thời điểm kiểm thử

Bucket đã được dọn. Hai địa chỉ sau được lưu để đối chiếu lịch sử.

- http://classroom-demo-d3690992fb27.s3-website-us-east-1.amazonaws.com/
- https://classroom-demo-d3690992fb27.s3.us-east-1.amazonaws.com/index.html
