# Classroom Digital Twin · Báo cáo tổng kết giai đoạn 1

**Nguyễn Đặng Gia Bảo 24110007 và Mã Đại Vĩ 24110067**  
Cloud Computing · GVHD Huỳnh Xuân Phụng

## Bài toán

Trong lớp học ảo, người dùng có thể điều khiển đèn, máy lạnh và theo dõi nhiệt độ, độ ẩm. Vấn đề khó nhất là phân biệt thao tác người dùng vừa yêu cầu với việc thiết bị đã thực hiện. Ví dụ, nếu vừa chọn Cool mà máy lạnh mất mạng, đổi ngay hiệu ứng trên mô hình sẽ khiến người xem hiểu nhầm máy đang chạy.

## Kiến trúc

```mermaid
flowchart LR
  S3[S3 Website] --> Web[Three.js]
  Web <-->|HTTPS| API[API Gateway]
  API <--> L[Lambda]
  L <-->|desired và reported| I[IoT Core · deviceState]
  I <-->|MQTT| P[Python simulator]
  L --> DB[DynamoDB]
  L --> CW[CloudWatch Logs]
```

Sơ đồ mô tả thiết kế chung. Mỗi Thing có Shadow riêng, cùng tên deviceState. Khi có lệnh, Lambda kiểm tra thiết bị và giá trị rồi cập nhật desired. Trình mô phỏng đọc chênh lệch và gửi reported. Web dùng reported để hiển thị. Với cảm biến, dữ liệu đi từ thiết bị về hệ thống để người dùng theo dõi. Shadow cho biết trạng thái hiện tại, DynamoDB lưu dữ liệu ứng dụng, còn CloudWatch giúp tra từng lần gọi hàm.

## Kết quả qua bốn tuần

| Tuần | Nội dung và minh chứng |
|---|---|
| [1](README_week1.md) | Xây dựng hạ tầng, mô hình 3D và chương trình mô phỏng thiết bị. |
| [2](README_week2.md) | Đo đồng bộ đèn 368 ms và máy lạnh 350 ms trong phiên của Bảo. Vĩ đối chiếu dữ liệu cảm biến qua log Lambda. |
| [3](README_week3.md) | Đưa giao diện lên S3, tổ chức mã Lambda, kiểm tra hiệu ứng và tình huống mất kết nối. [Nhật ký website của Bảo](Evidences_Week3_NguyenDangGiaBao/site.log). |
| [4](README_week4.md) | Kiểm tra quyền API, lệnh gửi khi ngoại tuyến, bốn trạng thái trực tuyến và dữ liệu cảm biến. Khôi phục trạng thái sau thử nghiệm. |

[Video minh họa 1 phút 21 giây](Evidences_Week4_NguyenDangGiaBao/demo.mp4) dùng ảnh chung tuần 3 và số liệu tuần 4. [Mã kiểm thử](tests/) và [bằng chứng phiên AWS](Evidences_Week4_NguyenDangGiaBao/) được lưu riêng để đối chiếu.

## Đánh giá

Trong lần thử ngày 31/12, lệnh Cool vẫn còn trong Shadow sau ba giây mất kết nối. Khi thiết bị kết nối lại, nó nhận được yêu cầu cũ mà người dùng không phải bấm lần nữa. Bốn lệnh trực tuyến mất từ 314 đến 451 ms. Chưa thể kết luận nhanh hơn hay chậm hơn tuần 2 vì tập lệnh và cách đo khác nhau.

Việc tạm dừng truy vấn khi tab bị ẩn làm giảm số yêu cầu thừa. Phiên của Bảo hiển thị 0 USD đã dùng trên hạn mức 50 USD khi kết thúc. Số liệu có thể trễ và chưa đại diện cho tổng chi phí của hai tài khoản. Chi tiết dọn tài nguyên, cách tái hiện và khai báo AI nằm trong [báo cáo tuần 4](README_week4.md).

## Giới hạn và hướng tiếp theo

Phiên tuần 4 chưa kiểm tra trực tiếp trình duyệt với API tạm yêu cầu SigV4. Trước khi triển khai lâu dài cần tích hợp xác thực web và kiểm tra toàn tuyến. Để nghiên cứu đồng bộ, có thể so sánh đọc định kỳ với nhận sự kiện MQTT trên cùng số thiết bị, lặp lại từng kịch bản mất mạng rồi đối chiếu trung vị, phân vị 95 và số lệnh chưa được xác nhận.
