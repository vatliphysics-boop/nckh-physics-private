# Dựng phim hoạt hình cho năm bài

Mỗi phim là một tệp kịch bản trong `phim/`: lời thoại, tiếng động, điểm dừng và hàm vẽ từng cảnh. Máy đọc lời, nghe lại lời để chọn bản rõ nhất, vẽ khung hình, trộn tiếng rồi ghi:

- `public/videos/phim/b2x.mp4`, `.jpg`, `.vi.vtt`
- `src/data/lessons/films.json`: độ dài phim và mốc dừng để web hiện câu hỏi đúng chỗ

## Sửa lời thoại

1. Mở `phim/b23.mjs`, sửa câu trong `beats`. Mỗi câu có dạng `["người nói", "lời"]`. Từ khó đọc thì thêm `{ say: "cách đọc" }`.
2. Chạy `PHIM_TOOLS=<thư mục> node scripts/phim-hoat-hinh/dung.mjs B23 giong` để nghe lại giọng và xem mốc dừng.
3. Chạy lại không có chữ `giong` để dựng cả phim. Phim 7 phút mất khoảng hai phút trên máy bốn nhân.

`xem.mjs` in một bảng hình để soát nhanh, `nghe-lai.py` kiểm tra lời có bị nhạc che không.

## Cần có trong thư mục `PHIM_TOOLS`

| Đường dẫn | Nguồn |
|---|---|
| `tts/venv` | `pip install piper-tts sherpa-onnx numpy scipy` |
| `tts/m1/` | giải nén `vits-piper-vi_VN-vais1000-medium` từ trang phát hành `tts-models` của k2-fsa/sherpa-onnx |
| `tts/asr/` | giải nén `sherpa-onnx-zipformer-vi-int8-2025-04-20` từ trang `asr-models` |
| `film/node_modules` | `npm i @napi-rs/canvas` |
| `film/fonts` | `BVP-400/600/700.ttf` (Be Vietnam Pro), `Phudu-500/800.ttf`, `Noto-600.ttf` (Noto Sans), `NotoMath.ttf`, tải từ Google Fonts |

Máy cần có `ffmpeg`.

## Bản quyền

Giọng đọc: bộ giọng VAIS-1000, giấy phép CC BY 4.0, có ghi nguồn ở cuối mỗi phim. Nhạc, tiếng động và hình vẽ do mã trong thư mục này tạo ra. Phông chữ theo giấy phép SIL OFL.
