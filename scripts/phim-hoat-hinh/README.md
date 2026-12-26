# Dựng phim hoạt hình cho năm bài

Mỗi phim là một tệp kịch bản trong `phim/`: lời thoại, tiếng động, điểm dừng và hàm vẽ từng cảnh. Máy đọc lời, nghe lại lời để chọn bản rõ và có cảm xúc nhất, vẽ khung hình, trộn tiếng rồi ghi:

- `public/videos/phim/b2x.mp4`, `.webp`, `.vi.vtt`
- `src/data/lessons/films.json`: độ dài phim và mốc dừng để web hiện câu hỏi đúng chỗ

## Sửa lời thoại

1. Mở `phim/b23.mjs`, sửa câu trong `beats`. Mỗi câu có dạng `["người nói", "lời", { cx: "hao" }]`.
   - `say`: cách đọc cho từ khó, ví dụ `{ say: "stron-ti 90" }`. Phụ đề vẫn hiện chữ gốc.
   - `cx`: cảm xúc của câu. `hao` hào hứng, `sung` ngạc nhiên, `hoi` câu hỏi, `bi` nhỏ giọng, `cham` chậm rãi để nhấn ý. Bỏ trống là kể bình thường. Mức lên xuống, nhịp và độ to của từng loại nằm ở `FEEL` trong `giong.py`.
   - Giọng của từng nhân vật khai báo trong `VOICES` của `giong.py`.
2. Chạy `PHIM_TOOLS=<thư mục> node scripts/phim-hoat-hinh/dung.mjs B23 giong` để đọc lời và xem mốc dừng.
3. Chạy với chữ `ve` để dựng phim từ giọng đã có, hoặc bỏ trống để làm cả hai việc.

Mỗi phim có hai tệp: `b23.mp4` cho máy tính, máy chiếu và `b23-nhe.mp4` cho điện thoại, dung lượng chưa tới một nửa. Dựng phim xong thì bản nhẹ tự làm theo; muốn làm lại riêng bản nhẹ thì chạy với chữ `nhe`.

Đọc lời mất khoảng 20 giây một câu trên máy bốn nhân. Câu nào không đổi thì dùng lại bản đã đọc; chỉ đổi cảm xúc hay nhịp thì chỉnh lại từ bản thô, không phải đọc lại từ đầu.

`xem.mjs` in một bảng hình để soát nhanh, `nghe-lai.py` cho máy nghe lại phim đã trộn và chỉ ra câu nào bị nhạc che mất lời.

## Vẽ hình

| Tệp | Việc |
|---|---|
| `hinh.mjs` | Phép tính nhịp chuyển động và nét vẽ cơ bản |
| `khoi.mjs` | Hình khối có sáng tối: quả cầu, hộp, cụm nucleon ba chiều, nhân vật, người, nền, nhãn, thẻ công thức |
| `dung-cu.mjs` | Dụng cụ và bối cảnh: buồng tán xạ, cân, lò phản ứng, nhà máy, máy đếm, mẫu 800 hạt… |
| `canh.mjs` | Trục thời gian, thẻ câu hỏi ở điểm dừng, chuyển cảnh, phụ đề |
| `ve-minh-hoa.mjs` | Mảnh hình dùng chung cho hình minh hoạ và mô phỏng trên web |

Đường bay của hạt α tính từ lực đẩy tĩnh điện (`quyDao`), mẫu 800 hạt phân rã ngẫu nhiên theo đúng luật xác suất, số liệu năng lượng liên kết lấy từ bảng khối lượng hạt nhân. Sửa hình thì giữ những phép tính này.

## Giọng đọc

`giong.py` đọc mỗi câu liền một hơi và giữ nguyên bản đọc: không kéo giãn cao độ, không ép nhịp, vì chính hai bước đó làm giọng nghe giả. Mỗi câu đọc ba lần, máy nghe lại rồi giữ bản đúng chữ nhất, hợp với cảm xúc ghi trong kịch bản. Đổi người dẫn chuyện: `GIONG_KE=giahuy` (nam trầm ấm, mặc định), `kimoanh` (nữ ấm áp), `maichi` (nữ trẻ), `tiendat` (nam sôi nổi). Từ nào máy đọc sai thì thêm cách đọc vào trường `say` của câu đó trong `phim/`.

## Hình trên web

Hình minh hoạ, infographic và mô phỏng trên web dùng chung bộ hình với phim:

- `minh-hoa.mjs` vẽ hình vào `public/minh-hoa/` và ghi lời mô tả vào `src/data/lessons/minh-hoa.json`. Chạy `PHIM_TOOLS=<thư mục> node scripts/phim-hoat-hinh/minh-hoa.mjs`. Thêm `bang ra.png` để xem tất cả trong một tấm. Hình đi kèm câu hỏi không được để lộ đáp án.
- Các mô phỏng trong `src/components/lesson/sims/` gọi thẳng `khoi.mjs`, `dung-cu.mjs`. Sửa một nhân vật thì phim, hình và mô phỏng đổi theo; kiểu dữ liệu nằm ở các tệp `.d.mts`.

## Cần có trong thư mục `PHIM_TOOLS`

| Đường dẫn | Nguồn |
|---|---|
| `giong/venv` | `pip install zerotts sherpa-onnx numpy scipy soundfile`. Lần chạy đầu tự tải mô hình ZeroTTS từ Hugging Face |
| `tts/asr/` | giải nén `sherpa-onnx-zipformer-vi-int8-2025-04-20` từ trang `asr-models`, dùng để nghe lại từng câu |
| `tts/whisper/` | giải nén `sherpa-onnx-whisper-turbo` từ cùng trang, dùng để nghe lại lần nữa câu nào máy thứ nhất nghe lệch |
| `film/node_modules` | `npm i @napi-rs/canvas` |
| `film/fonts` | `BVP-400/600/700.ttf` (Be Vietnam Pro), `Phudu-500/800.ttf`, `Noto-600.ttf` (Noto Sans), `NotoMath.ttf`, tải từ Google Fonts |

Máy cần có `ffmpeg`.

## Bản quyền

Giọng đọc: mô hình và tám giọng có sẵn của [ZeroTTS](https://huggingface.co/zeroweight-ai/ZeroTTS), giấy phép MIT, có ghi nguồn ở cuối mỗi phim. Đây là giọng tổng hợp, web ghi rõ điều đó dưới mỗi phim. Không dùng giọng của người thật làm mẫu. Nhạc, tiếng động và hình vẽ do mã trong thư mục này tạo ra. Phông chữ theo giấy phép SIL OFL.
