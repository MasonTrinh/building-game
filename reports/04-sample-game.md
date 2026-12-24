# Game mẫu: Một luồng đèn

**Kết quả: anh chơi bản 0.3 và thích, nhưng muốn khó hơn. Bản 0.4 thêm ba sinh vật biết di chuyển, chờ anh chơi.** Đây là game mẫu để xem một thư mục game trông thế nào, chưa phải bài so sánh ở bước 3 và 4.

## Harness đã bắt được gì

| Bản | Lỗi tìm ra | Ai tìm | Cách xử lý |
|---|---|---|---|
| 0.1 | Luật thuyền cướp gần giống một game năm 2026 | Soi trùng lặp | Đổi luật |
| 0.1 | Nút thu hẹp đèn gần như không ảnh hưởng kết quả | Chương trình chạy nhiều ván | Cắt nút |
| 0.2 | Không cần nhìn hàng vẫn thắng 400/400 ván | Chấm luật chơi | Thuyền vào theo đợt, thuyền đồ nghề tốn đèn hơn |
| 0.2 | Thuyền chạm bến vẫn bị báo đắm | Người chơi mới | Chạm bến là tính về |
| 0.3 | Đá đứng yên chưa đủ khó | Anh | Thêm cá mập, bạch tuộc, thủy quái |
| 0.2 | Thuyền chuông không giúp gì | Chấm luật chơi | Cắt thuyền chuông |

## Bản 0.4 khi máy chơi

Mỗi cách chạy 200 lượt, tính là thắng khi qua cả bốn đêm mà không thua đêm nào.

| Cách chơi | Thắng |
|---|---|
| Đêm 1 lo đồ nghề, sau đó lo cá | 67% |
| Luôn ưu tiên thuyền cá | 60% |
| Soi thuyền sắp đắm nhất, không nhìn hàng | 55% |
| Bỏ hẳn thuyền đồ nghề | 9% |

## Chưa chắc

- Bản 0.4 mới có máy chơi. Máy ngắm chuẩn hơn người.
- Bản 0.3 và 0.4 chưa được vai chấm nào xem lại.
- Ba sinh vật có vui không thì chưa biết.
