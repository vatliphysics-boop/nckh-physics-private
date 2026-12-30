# Kho học liệu

Mỗi món là một học liệu dùng riêng được: một câu hỏi, một tình huống, một thẻ, một bộ số liệu, một hình. Thầy cô lọc trong trang Kho học liệu, bấm Chọn, rồi ghép thành bài dạy.

## Thêm món mới

1. Mở tệp trong `nguon/`, viết thêm **vào cuối phần của bài đó**. Mã món tính theo thứ tự trong tệp, link đã gửi cho lớp chứa mã này, nên không chèn giữa và không xoá món cũ.
2. Chạy `node --experimental-strip-types --no-warnings --import ./scripts/test-resolver.mjs scripts/kho/dung.mjs`.
3. Chạy `node --experimental-strip-types --no-warnings --import ./scripts/test-resolver.mjs --test tests/library.test.ts`. Máy soát kí hiệu hạt nhân, cân bằng phương trình, tính lại đáp số, tìm câu trùng và cách viết thuật ngữ.

Các món cách nhau một dòng trống. Dòng đầu là `bài mức trang chủ-đề`, ví dụ `23 V 107 chu-ki`: bài 23, mức Vận dụng (B Biết, H Hiểu, V Vận dụng), sách giáo khoa trang 107. Tên chủ đề nằm trong `src/lib/library/kinds.ts`.

| Tệp | Loại | Cách ghi sau dòng đầu |
|---|---|---|
| `n21.txt` … `n25.txt` | Bốn lựa chọn (dòng đầu không ghi bài) | câu hỏi, `+` đúng, ba dòng `-` sai, `=` giải thích |
| `ds.txt` | Đúng sai | câu dẫn, bốn dòng `Đ` hoặc `S` + ý có dấu chấm + ` = ` giải thích |
| `so.txt` | Trả lời ngắn | câu hỏi, `? đáp số ±lệch đơn vị \| phép tính`, `=` lời giải. Đáp số không quá bốn kí tự, có làm tròn thì đề phải nói |
| `tinh-huong.txt` | Tình huống | tên, `>` kể, các dòng `?` hỏi, `=` gợi ý |
| `tim-loi.txt` | Tìm lỗi | tên, các dòng `>` bài làm, `!` chỗ sai, `=` sửa |
| `khoi-dong.txt` | Khởi động | tên, `?` hỏi, `*` cách làm, `=` chốt |
| `tranh-luan.txt` | Tranh luận | đề tài, `+` ủng hộ, `-` phản đối, `=` điều cần kiểm chứng |
| `chuyen-ke.txt` | Chuyện lịch sử | tên, `@` năm, `>` kể, `?` hỏi, `=` gợi ý |
| `thuc-hanh.txt` | Làm thử | tên, `*` cần có, các dòng `-` bước, `?` hỏi, `=` chốt |
| `tro-choi.txt` | Trò chơi | tên, `*` luật, các dòng `-` nội dung, `=` đáp án |
| `tu-luan.txt` | Tự luận | tên, `>` đề, rồi từng ý: `? điểm \| câu hỏi`, `*` gợi ý, `=` lời giải có ghi điểm; `~ tinh kết quả \| phép tính` để máy tính lại |
| `ghep.txt` | Ghép, xếp, điền | tên, `@` kiểu (`ghep`, `xep`, `nhom`, `dien`), `>` câu lệnh, các dòng `-` nội dung (hai vế ngăn bằng `\|`; bài điền đặt từ trong `[ ]`), `!` thẻ thừa, `=` lời nhắn |
| `ra-ve.txt` | Phiếu ra về | tên, `?` hỏi, `=` thế nào là đạt |
| `nhiem-vu.txt` | Nhiệm vụ nhóm | tên, `>` sản phẩm, các dòng `-` bước, `=` cách chấm |
| `khai-niem.txt` | Thẻ khái niệm | mỗi dòng: `bài mức trang chủ-đề \| thuật ngữ \| nghĩa` |
| `bai-giang.txt` | Câu hỏi đi kèm video bài giảng | mỗi dòng: bản (`3d` hoặc `bang`), bài, trang, chủ đề, câu hỏi, gợi ý. Mỗi video là một món; không cắt video thành nhiều món |
| `mo-phong.txt` | Mô phỏng | mỗi dòng: khoá của mô phỏng (đăng kí ở `src/components/library/sims/index.tsx`), bài, mức, trang, chủ đề, hình, tên, câu hỏi trước khi chạy, gợi ý |
| `hinh.txt` | Hình minh hoạ | mỗi dòng: tên tệp, bài, trang, chủ đề, tên, câu hỏi khi chiếu |

Câu hỏi (`n`, `ds`, `so`, `tu-luan`) kèm được hình hoặc đồ thị bằng một dòng bắt đầu bằng `~`:

- `~ hinh ba-tia`: hình có sẵn trong `public/minh-hoa`.
- `~ do t (ngày) 0..40/8 | N (10⁹ hạt) 0..8/2 | X: mu 8 8 | Y: tang 8 8 | số đo: cham 0:8 8:4.1`: hai trục, rồi các đường. `mu a T` giảm một nửa sau mỗi T, `tang a T` tăng dần tới a, `p` nối các điểm, `cham` chỉ chấm điểm. Số thập phân viết bằng dấu chấm.

Trên web, mọi câu hỏi (chọn đáp án, đúng sai, trả lời ngắn, ghép, phương trình, tìm lỗi, tự luận, khởi động, ra về) nằm chung trong Bộ câu hỏi. Mục của từng bài tính từ chủ đề của câu: xem `src/lib/library/bank.ts`. Thêm câu mới thì câu tự vào đúng mục.

## Số liệu lấy từ đâu

- `hat-nhan.txt` chỉ ghi điều đáng nhớ. Khối lượng, chu kì bán rã, tỉ lệ đồng vị do `hat-nhan.py` lấy từ bảng AME2020, NUBASE2020 và ICRP-107 (gói `radioactivedecay`, `periodictable`), ghi ra `hat-nhan.json`.
- Năng lượng trong `phuong-trinh.json` do `phuong-trinh.py` tính từ cùng bảng khối lượng.
- `so-lieu.mjs` tạo các bộ số liệu. Bộ nào do máy tính sinh ra đều ghi rõ là số liệu mô hình, không gọi là số đo.
- `dong-vi-tu-nhien.json` là danh sách hạt nhân có trong tự nhiên, dùng cho mô phỏng Bảng hạt nhân (`src/data/kho/bang-hat-nhan.json`, do `dung.mjs` ghép ra).
- Hình thẻ hạt nhân vẽ bằng `ve-hat-nhan.mjs`, cùng bộ hình với phim.

## Không đưa vào kho

Câu hỏi và số liệu của đề đo thực nghiệm (TH-A, TH-B, VL-A, VL-B). Kho mở cho mọi học sinh, nên trùng là lộ đề. `tests/library.test.ts` chặn việc này.

## Bài dạy dựng sẵn

`bai-dung-san.mjs` chia hết học liệu của từng bài cho mười hai kiểu dạy (`src/lib/library/models.ts`), mỗi kiểu ba bản, ghi ra `src/data/kho/bai-dung-san.json`. Thêm, bớt hay đổi mã món trong kho thì chạy lại sau `dung.mjs`, khoảng 40 giây:

```sh
node --experimental-strip-types --import ./scripts/test-resolver.mjs scripts/kho/bai-dung-san.mjs
```

- Món nào của bài cũng nằm trong đúng một bản. Chỉ ba video và phiếu ra về được dùng lại. Bài 25 là bài ôn nên mượn thêm món của bốn bài trước.
- Mỗi bản: một video, vài câu kiểm tra mức Biết, Hiểu trước giờ, đúng 45 phút trên lớp, chạm đủ các phần chính của bài.
- Mỗi bước nhận loại món nào, bao nhiêu món, bao nhiêu phút: xem `FRAME` ở đầu tệp. `tests/bai-dung-san.test.ts` canh các luật trên.
