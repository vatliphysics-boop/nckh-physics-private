# Dựng phim hoạt hình cho năm bài

Mỗi phim là một tệp kịch bản trong `phim/`: lời thoại, tiếng động, điểm dừng và hàm vẽ từng cảnh. Máy đọc lời, nghe lại lời để chọn bản rõ nhất, vẽ khung hình, trộn tiếng rồi ghi:

- `public/videos/phim/b2x.mp4`, `.jpg`, `.vi.vtt`
- `src/data/lessons/films.json`: độ dài phim và mốc dừng để web hiện câu hỏi đúng chỗ

## Sửa lời thoại

1. Mở `phim/b23.mjs`, sửa câu trong `beats`. Mỗi câu có dạng `["người nói", "lời"]`. Từ khó đọc thì thêm `{ say: "cách đọc" }`. Giọng của từng nhân vật khai báo trong `VOICES` ở đầu `giong.py`.
2. Chạy `PHIM_TOOLS=<thư mục> node scripts/phim-hoat-hinh/dung.mjs B23 giong` để nghe lại giọng và xem mốc dừng.
3. Chạy lại không có chữ `giong` để dựng cả phim. Trên máy bốn nhân, phim 7 phút mất khoảng hai phút để vẽ; đọc lại toàn bộ lời mất khoảng 20 phút, câu nào không đổi thì dùng lại bản đã đọc.

`xem.mjs` in một bảng hình để soát nhanh, `nghe-lai.py` cho máy nghe lại phim đã trộn và chỉ ra câu nào bị nhạc che mất lời.

## Hình trên web

Hình minh hoạ, infographic và mô phỏng trên web dùng chung bộ hình với phim:

- `minh-hoa.mjs` vẽ hình vào `public/minh-hoa/` và ghi lời mô tả vào `src/data/lessons/minh-hoa.json`. Chạy `PHIM_TOOLS=<thư mục> node scripts/phim-hoat-hinh/minh-hoa.mjs`. Thêm `bang ra.png` để xem tất cả trong một tấm. Hình đi kèm câu hỏi không được để lộ đáp án.
- `hinh.mjs`, `do-vat.mjs`, `nha-may.mjs` được các mô phỏng trong `src/components/lesson/sims/` gọi thẳng. Sửa một nhân vật thì phim, hình và mô phỏng đổi theo; kiểu dữ liệu nằm ở các tệp `.d.mts`.

## Cần có trong thư mục `PHIM_TOOLS`

| Đường dẫn | Nguồn |
|---|---|
| `giong/venv` | `pip install vieneu sherpa-onnx numpy scipy soundfile`. Lần chạy đầu tự tải mô hình VieNeu-TTS v3 Turbo từ Hugging Face |
| `tts/asr/` | giải nén `sherpa-onnx-zipformer-vi-int8-2025-04-20` từ trang `asr-models` |
| `film/node_modules` | `npm i @napi-rs/canvas` |
| `film/fonts` | `BVP-400/600/700.ttf` (Be Vietnam Pro), `Phudu-500/800.ttf`, `Noto-600.ttf` (Noto Sans), `NotoMath.ttf`, tải từ Google Fonts |

Máy cần có `ffmpeg`.

## Bản quyền

Giọng đọc: mô hình và các giọng có sẵn của [VieNeu-TTS v3 Turbo](https://github.com/pnnbao97/VieNeu-TTS), giấy phép Apache 2.0, có ghi nguồn ở cuối mỗi phim. Đây là giọng tổng hợp, web ghi rõ điều đó dưới mỗi phim. Nhạc, tiếng động và hình vẽ do mã trong thư mục này tạo ra. Phông chữ theo giấy phép SIL OFL.
