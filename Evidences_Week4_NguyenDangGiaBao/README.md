# Minh chứng tuần 4 · Nguyễn Đặng Gia Bảo · 24110007

[Báo cáo tuần 4](../README_week4.md) · [Mục 7 · Kiểm thử tổng thể 4 tuần](../README_week4.md#7-kiểm-thử-tổng-thể-4-tuần)

## Danh sách tệp minh chứng

| Tệp | Nội dung chính | Đối chiếu trong báo cáo |
|---|---|---|
| [aws-week4.log](aws-week4.log) | Nhật ký CloudShell phiên `ClassroomW4-82d8cb29` (`31/12/2026`, `04:14:52–04:15:24 UTC`, `us-east-1`, tài khoản `923441810848`) | `TC-15`, `TC-16`, `TC-17`, `TC-18` ([Mục 2](../README_week4.md#2-quy-trình-và-kết-quả) & [Mục 7.2](../README_week4.md#72-ma-trận-test-case-kiểm-thử-tổng-thể-4-tuần)) |
| [local.txt](local.txt) | Kết quả chạy `node tests/dashboard.mjs` (`10/10 PASS`) và `python tests/test_shadow.py` (`4/4 OK`, `0,007 s`) | `TC-19` ([Kiểm thử cục bộ](../README_week4.md#kiểm-thử-cục-bộ)) |
| [cleanup4.txt](cleanup4.txt) | Kiểm tra tài nguyên còn lại lúc `04:15:51 UTC` (còn 1 log group) và xác nhận sạch tài nguyên lúc `04:16:17 UTC` (`[]` / `0`) cùng SHA-256 của `aws-week4.log` | `TC-19` ([Mục 4 · Chi phí và dọn tài nguyên](../README_week4.md#4-chi-phí-và-dọn-tài-nguyên)) |
| [e2e-tc20.log](e2e-tc20.log) | Nhật ký End-to-End phiên `ClassroomE2E-bb5af6e3` (`31/12/2026`, `07:31:16–07:33:06 UTC`): trình duyệt S3 → API SigV4 (`403`/`200`) → Lambda → IoT Core → MQTT Simulator → 3D | `TC-20` ([Mục 7.2](../README_week4.md#72-ma-trận-test-case-kiểm-thử-tổng-thể-4-tuần)) |
| [cleanup-tc20.txt](cleanup-tc20.txt) | Xác nhận sạch tài nguyên phiên `ClassroomE2E-bb5af6e3` lúc `07:33:22 UTC` (`Lambda []`, `API []`, `DynamoDB []`, `Logs []`, `S3 []`) cùng SHA-256 của `e2e-tc20.log` | `TC-20` ([Mục 7.3](../README_week4.md#73-minh-chứng-hình-ảnh-và-tệp-gốc-qua-các-tuần)) |
| [e2e_cool.png](e2e_cool.png) · [e2e_dry.png](e2e_dry.png) | Ảnh chụp trực tiếp từ trình duyệt mở website S3 sau khi MQTT Simulator xác nhận `Light ON`, `AC Cool 24 °C` và `AC Dry 24 °C` | `TC-20` ([Mục 7.3](../README_week4.md#73-minh-chứng-hình-ảnh-và-tệp-gốc-qua-các-tuần)) |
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

## Tra cứu nhanh dòng log trong `e2e-tc20.log` (`TC-20`)

| Hạng mục | Dòng log | Kết quả ghi nhận |
|---|---|---|
| Dựng DDB, Lambda, API SigV4 + CORS & S3 Website | [Dòng 6–13](e2e-tc20.log#L6-L13) | `ClassroomE2E-bb5af6e3`, `HTTP 200` cho `index.html`, `sigv4.js`, `app.js`, `app.css` |
| Kết nối MQTT Simulator & mở trình duyệt S3 | [Dòng 16–24](e2e-tc20.log#L16-L24) | Trình duyệt gọi ẩn danh trả `HTTP_403`, gọi có SigV4 trả `HTTP_200`, hiển thị `API trực tuyến`, `27.5 °C`, `62 %` |
| Bấm `Light ON` từ trình duyệt → MQTT → 3D | [Dòng 25–27](e2e-tc20.log#L25-L27) | MQTT RX/PUBLISHED v19, trình duyệt xác nhận `ON` sau **1.610 ms** |
| Bấm `AC ON → 24 °C → Cool` từ trình duyệt → MQTT → 3D | [Dòng 28–35](e2e-tc20.log#L28-L35) | MQTT RX/PUBLISHED v30→v34, trình duyệt xác nhận `Cool` sau **8.468 ms**, lưu `e2e_cool.png` |
| Chuyển `AC Dry` từ trình duyệt → MQTT → 3D | [Dòng 36–39](e2e-tc20.log#L36-L39) | MQTT RX/PUBLISHED v36, trình duyệt xác nhận `Dry` sau **1.625 ms**, lưu `e2e_dry.png` |
| Đối chiếu CloudWatch, khôi phục & dọn tài nguyên | [Dòng 40–50](e2e-tc20.log#L40-L50) | `CLOUDWATCH e84fc10a-...`, `MQTT_EVENTS 5`, `RESTORED` x4, `DELETE REQUEST OK` x5 |

![E2E Cool trên trình duyệt S3](e2e_cool.png)

![E2E Dry trên trình duyệt S3](e2e_dry.png)
