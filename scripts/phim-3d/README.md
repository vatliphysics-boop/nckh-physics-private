# Năm video bài giảng hoạt hình 3D

Mỗi bài một video khoảng ba phút, kịch bản viết riêng, không cắt từ phim. Hình dựng bằng three.js, chụp từng khung bằng Chromium rồi ghép với lời, nhạc, tiếng động.

| Tệp | Việc |
|---|---|
| `loi/h21.mjs`… | Kịch bản: các cảnh, lời của người kể (`k`) và robot Rô (`r`), mốc cho hình (`cue`, `on`) |
| `canh/h21.mjs`… | Hình của từng cảnh: `ve(s, T)` cho vật thể và máy quay, `chu(p, s, T)` cho nhãn chữ |
| `do-vat.mjs` | Đồ vật dùng lại được: hạt nhân, lá vàng, Mặt Trời, cân, khối nghìn hạt, nhà máy cắt đôi, lõi lò, ổ khoá… |
| `goc.mjs` | Phần gốc: đèn, vectơ. Web dùng chung tệp này và `do-vat.mjs` cho tám mô hình xoay được trong kho |
| `khung.mjs`, `may.html` | Máy vẽ một khung hình: nền, đèn, máy quay, nhãn, chuyển cảnh |
| `truc.mjs` | Xếp câu nói và mốc hình lên trục thời gian |
| `thu-giong.mjs` | Thu lời bằng bộ giọng dùng cho phim |
| `ve.mjs` | Xem thử vài khung: `node ve.mjs H21 tap 5,20,60 xem.jpg` |
| `dung.mjs` | Dựng trọn video, bản nhẹ, ảnh bìa, phụ đề và ghi mốc từng phần vào `src/data/lessons/lectures-3d.json` |

## Sửa một video

1. Sửa lời trong `loi/`, rồi thu lại: `PHIM_TOOLS=<thư mục> node scripts/phim-3d/thu-giong.mjs H23`. Câu không đổi thì dùng bản đã thu.
2. Tính lại trục thời gian: `node scripts/phim-3d/truc.mjs H23`. Chưa thu lời thì thêm chữ `tam` để ước lượng.
3. Xem thử bằng `ve.mjs`, soát nhãn có đè lên hình không. Cảnh có bài tập, ví dụ thì trên đầu phải có khung đề ghi trọn câu (bảng `DE` đầu tệp cảnh, cách viết ở `../phim-hoat-hinh/README.md`, mục “Ghi đề bài trên hình”).
4. Dựng: `node scripts/phim-3d/dung.mjs H23`, khoảng mười phút trên máy bốn nhân. Bị ngắt giữa chừng thì chạy lại với `TIEP=1` để giữ các đoạn đã xong. Chỉ đổi tiếng thì thêm chữ `tieng`.
5. Chạy `scripts/kho/dung.mjs`, `tests/lectures.test.ts`, rồi xuất lại Word vì trong đó có số phút của video.

## Giữ đúng khoa học

- Số proton, neutron trong mỗi hạt nhân vẽ đúng từng hạt; uranium-236 vỡ thành barium-141, krypton-92 và ba neutron thì từng nucleon được theo dõi, không thêm không bớt.
- Đường bay của hạt α tính từ lực đẩy tĩnh điện. Dãy núi năng lượng liên kết lấy từ bảng khối lượng AME2020. Khối nghìn hạt phân rã theo đúng xác suất, số đếm trên hình trùng với số hạt còn lại.
- Chỗ nào vẽ không đúng tỉ lệ thì lời hoặc nhãn nói ra.
- Mọi con số trong lời ghi trong Hồ sơ kiểm chứng, mục 3. Sửa số thì tính lại và sửa cả hồ sơ.
- Giọng đọc là giọng tổng hợp, không phỏng theo người thật.
