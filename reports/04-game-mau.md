# Game mẫu: Một luồng đèn

**Kết quả: bản 0.3 chơi được trên trình duyệt, chờ người thật chơi.** Đây là game mẫu để xem một thư mục game trông thế nào, chưa phải bài so sánh ở bước 3 và 4.

## Harness đã bắt được gì

| Bản | Lỗi tìm ra | Ai tìm | Cách xử lý |
|---|---|---|---|
| 0.1 | Luật thuyền cướp gần giống một game năm 2026 | Soi trùng lặp | Đổi luật |
| 0.1 | Nút thu hẹp đèn gần như không ảnh hưởng kết quả | Chương trình chạy nhiều ván | Cắt nút |
| 0.2 | Không cần nhìn hàng vẫn thắng 400/400 ván | Chấm luật chơi | Thuyền vào theo đợt, thuyền đồ nghề tốn đèn hơn |
| 0.2 | Thuyền chạm bến vẫn bị báo đắm | Người chơi mới | Chạm bến là tính về |
| 0.2 | Thuyền chuông không giúp gì | Chấm luật chơi | Cắt thuyền chuông |

## Bản 0.3 khi máy chơi

Mỗi cách chạy 200 lượt, tính là thắng khi qua cả bốn đêm mà không thua đêm nào.

| Cách chơi | Thắng |
|---|---|
| Đêm 1 lo đồ nghề, sau đó lo cá | 88% |
| Luôn ưu tiên thuyền cá | 80% |
| Soi thuyền sắp đắm nhất, không nhìn hàng | 68% |
| Bỏ hẳn thuyền đồ nghề | 28% |

## Chưa chắc

- Chưa có người thật nào chơi. Máy ngắm chuẩn hơn người.
- Bản 0.3 chưa được vai chấm nào xem lại.
- Trên trình duyệt, bản 0.3 mới được chạy tới đêm 2.
