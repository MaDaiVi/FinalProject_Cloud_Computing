# Minh chứng tuần 4 · Nguyễn Đặng Gia Bảo · 24110007

[Báo cáo tuần 4](../README_week4.md) · [Mục 7 · Kiểm thử tổng thể 4 tuần](../README_week4.md#7-kiểm-thử-tổng-thể-4-tuần)

## Danh sách tệp minh chứng

| Tệp | Nội dung chính | Đối chiếu trong báo cáo |
|---|---|---|
| [aws-week4.log](aws-week4.log) | Nhật ký CloudShell phiên `ClassroomW4-82d8cb29` (`31/12/2026`, `04:14:52–04:15:24 UTC`, `us-east-1`, tài khoản `923441810848`) | `TC-15`, `TC-16`, `TC-17`, `TC-18` ([Mục 2](../README_week4.md#2-quy-trình-và-kết-quả) & [Mục 7.2](../README_week4.md#72-ma-trận-test-case-kiểm-thử-tổng-thể-4-tuần)) |
| [local.txt](local.txt) | Kết quả chạy `node tests/dashboard.mjs` (`10/10 PASS`) và `python tests/test_shadow.py` (`4/4 OK`, `0,007 s`) | `TC-19` ([Kiểm thử cục bộ](../README_week4.md#kiểm-thử-cục-bộ)) |
| [cleanup4.txt](cleanup4.txt) | Kiểm tra tài nguyên còn lại lúc `04:15:51 UTC` (còn 1 log group) và xác nhận sạch tài nguyên lúc `04:16:17 UTC` (`[]` / `0`) cùng SHA-256 của `aws-week4.log` | `TC-19` ([Mục 4 · Chi phí và dọn tài nguyên](../README_week4.md#4-chi-phí-và-dọn-tài-nguyên)) |
| [demo.mp4](demo.mp4) | Video minh họa 1 phút 21 giây (ảnh giao diện tuần 3 kết hợp số liệu tuần 4) | [Mục 7.3](../README_week4.md#73-minh-chứng-hình-ảnh-và-tệp-gốc-qua-các-tuần) |

## Tra cứu nhanh dòng log trong `aws-week4.log`

| Hạng mục | Dòng log | Kết quả ghi nhận |
|---|---|---|
| Phiên & trạng thái nền 4 Shadow | [Dòng 1–5](aws-week4.log#L1-L5) | Tài khoản `923441810848`, `us-east-1`, 4 Shadow `deviceState` |
| S3 manifest, API (`200/404/403/400`) | [Dòng 6–12](aws-week4.log#L6-L12) | `S3 PASS`, `GET 200`, `404`, `403`, `PUT 400` |
| Mất kết nối MQTT & nối lại `Cool 24 °C` | [Dòng 13–20](aws-week4.log#L13-L20) | `OFFLINE PENDING`, nối lại nhận v12, xác nhận v13 (`238 ms`) |
| 4 lệnh điều hòa trực tuyến (`Dry`, `Fan`, `Auto`, `OFF`) | [Dòng 21–36](aws-week4.log#L21-L36) | `417 ms` (v15), `365 ms` (v17), `451 ms` (v19), `314 ms` (v21) — TB `386,75 ms` |
| Điều khiển đèn (`ON 70`, `OFF 0`) | [Dòng 37–44](aws-week4.log#L37-L44) | `LIGHT CONFIRMED ON 70` và `LIGHT CONFIRMED OFF 0` |
| Cảm biến DynamoDB & CloudWatch | [Dòng 45–49](aws-week4.log#L45-L49) | `27.5 °C`, `62%`, `CLOUDWATCH 0176e7db-f4b8-4878-9509-285dd72e208c` |
| Khôi phục 4 Shadow & xóa tài nguyên | [Dòng 50–59](aws-week4.log#L50-L59) | `TEST COMPLETE`, `RESTORED` x4, `DELETE REQUEST OK` x5 |
