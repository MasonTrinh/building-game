# Building game

Một harness giúp AI biến ý tưởng game còn thô thành bản thiết kế và bản chơi thử nhỏ trên trình duyệt, dành cho người không biết làm game.

Harness ở đây là bộ quy trình, kiến thức và các vai AI kiểm tra lẫn nhau. Nó có ba nhiệm vụ:

- Bù phần kiến thức làm game mà chủ dự án chưa có.
- Chặn game làm cho có: vòng chơi nhạt, chép ý tưởng cũ, số liệu bịa.
- Cho chơi thử sớm để bỏ sớm ý tưởng dở.

**Đang ở bước 2/5.** Chưa chứng minh được harness làm ra game tốt hơn AI tự làm. Bước 4 sẽ trả lời câu này.

## Chạy web

Cần Node.js 22, không phải cài thêm gì.

```
npm start
```

Mở http://localhost:4310. Web chỉ chạy trên máy này. Tắt bằng `Ctrl + C`. Ảnh game mẫu lấy từ Wikipedia nên cần mạng mới hiện.

Chạy kiểm tra tự động:

```
npm test
```

## Trong web có gì

Mọi mục nằm ở cột trái. Bấm một mục thì các phần của nó xổ ra ngay bên dưới. Bấm phím `/` để tìm nhanh, gõ không dấu cũng được. Cuối cột trái có nút đổi nền sáng, tối và nút tạo game.

| Mục ở cột trái | Xem được gì |
|---|---|
| Tất cả game | Trang đầu, mỗi game một ảnh lớn |
| Từng game | Mỗi game có các phần hướng chơi, gameplay, cốt chuyện, hình và tiếng, chơi thử, các vai chấm, ghi chú |
| Báo cáo | Tiến độ, kết quả từng bước, quyết định đã chốt, ghi chép gốc |
| Bản đồ thể loại | 37 thể loại, chơi phối hợp, chủ đề, hình ảnh, cách kể chuyện, cấu trúc |
| Các vai | Ai làm, ai chấm, bước nào gọi vai nào |
| Hồ sơ thể loại đầy đủ | Vòng chơi, dấu hiệu nhận biết, game mẫu, lỗi hay gặp, cách làm bản thử |

## Dùng thế nào

1. Đọc `Báo cáo` để biết dự án đang tới đâu.
2. Mở game *Một luồng đèn*, vào phần `Chơi thử`, chơi rồi ghi nhận xét ngay bên cạnh.
3. Có ý tưởng mới thì bấm `Tạo game mới`. Web tạo thư mục và lưu ý tưởng.
4. Mở Claude Code trong thư mục này và nhờ làm tiếp game đó. Web chỉ để xem và ghi chú, chưa tự gọi AI.

## Quy trình làm một game

Ý tưởng → định vị thể loại → chọn hướng → vòng chơi chính → bản thử bằng hình đơn giản → chủ dự án chơi → sửa hoặc bỏ → chuyện, màn hình, hình ảnh → bản thử đầy đủ hơn → lưu.

Vòng chơi chính chưa ổn thì chưa viết chuyện dài và chưa làm hình đẹp. Bỏ một ý tưởng dở cũng là kết quả tốt, miễn là ghi lại lý do.

## Thư mục

```
BRIEF.md          Yêu cầu gốc của dự án
decisions.json    Các quyết định đã chốt
reports/          Báo cáo hiện trên web
games/            Mỗi game một thư mục
knowledge/genres/ Hồ sơ thể loại đầy đủ
research/step-1/  Nghiên cứu về thể loại, phối hợp và vai
web/              Máy chủ và giao diện web
```

Trong mỗi thư mục game, `game.json` khai báo các phần hiện ở cột trái và ảnh bìa (`cover`). Thêm file `.json` vào `knowledge/genres/` hoặc `.md` vào `reports/` là web tự hiện.

## Quy ước

- Số chưa có người chơi kiểm thì ghi là "đoán". Điều chưa mở nguồn thì ghi là "chưa kiểm".
- Học cách làm từ game thật, không chép nhân vật, hình, tên hay cốt chuyện.
- Khóa API để trong `.env`, không đưa lên git.
