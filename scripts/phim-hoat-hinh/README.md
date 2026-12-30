# Dựng phim hoạt hình cho năm bài

Mỗi phim là một tệp kịch bản trong `phim/`: lời thoại, tiếng động, điểm dừng và hàm vẽ từng cảnh. Máy đọc lời, nghe lại lời để chọn bản rõ và có cảm xúc nhất, vẽ khung hình, trộn tiếng rồi ghi:

- `public/videos/phim/b2x.mp4`, `.webp`, `.vi.vtt`
- `src/data/lessons/films.json`: độ dài phim và mốc dừng để web hiện câu hỏi đúng chỗ

## Sửa lời thoại

1. Mở `phim/b23.mjs`, sửa câu trong `beats`. Mỗi câu có dạng `["người nói", "lời", { cx: "hao" }]`.
   - `say`: cách đọc cho từ khó, ví dụ `{ say: "stron-ti 90" }`. Phụ đề vẫn hiện chữ gốc.
   - `cx`: sắc thái của câu, ví dụ `hao` hào hứng, `sung` sửng sốt, `bi` bí ẩn, `treu` trêu chọc, `reo` reo mừng, `nghiem` nghiêm túc. Có 28 sắc thái, xem bảng `SAC_THAI` ở đầu `giong.py`, nghĩa tiếng Việt ghi bên cạnh. Bỏ trống là kể chuyện bình thường.
   - Giọng của từng nhân vật nằm trong `giong-mau/`, bảng mô tả ở `giong-mau/README.md`.
2. Chạy `PHIM_TOOLS=<thư mục> node scripts/phim-hoat-hinh/dung.mjs B23 giong` để đọc lời và xem mốc dừng.
3. Chạy với chữ `ve` để dựng phim từ giọng đã có, hoặc bỏ trống để làm cả hai việc.

Mỗi phim có hai tệp: `b23.mp4` cho máy tính, máy chiếu và `b23-nhe.mp4` cho điện thoại, dung lượng chưa tới một nửa. Dựng phim xong thì bản nhẹ tự làm theo; muốn làm lại riêng bản nhẹ thì chạy với chữ `nhe`.

Thu lời mất khoảng nửa phút một câu trên máy bốn nhân, cả năm phim khoảng hai giờ. Câu nào không đổi thì dùng lại bản đã thu; dừng giữa chừng rồi chạy lại thì thu tiếp từ chỗ dở.

`xem.mjs` in một bảng hình để soát nhanh, `nghe-lai.py` cho máy nghe lại phim đã trộn và chỉ ra câu nào bị nhạc che mất lời.

## Ghi đề bài trên hình

Chỗ nào video ra bài tập, ví dụ hay câu hỏi thì trên hình phải có trọn đề: đủ dữ kiện kèm đơn vị, viết thành câu, có điều phải tìm. Không ghi kiểu tóm tắt “T = 5 giờ, t = 15 giờ, còn mấy phần?”. `tests/video-problems.test.ts` kiểm tra điều này cho cả ba loại video.

Đề viết bằng hàm `de()` trong `de-bai.mjs`:

| Viết trong kịch bản | Trên hình |
|---|---|
| `{640 Bq}` | dữ kiện đã cho, tô lam, số không rời đơn vị |
| `[Tính độ phóng xạ của mẫu]` | điều phải tìm, tô đỏ |
| `<235,92,U>` | kí hiệu hạt nhân, số khối trên số proton |
| `~` | khoảng trắng không được xuống dòng |

- Phim hoạt hình: ghi đề vào `ask` ở điểm dừng. Đề dài thì thêm `tu: -2` để thẻ hiện từ câu trước, hoặc `som: 2` để hiện sớm hai giây. Thẻ che mất hình thì thêm `thu: .84` (thu cảnh nhỏ lại) hay `rong: 780` (thẻ hẹp hơn).
- Bài giảng viết bảng: ghi đề vào `de` của mục; bảng (`bang`) chỉ còn lời giải. Đề ra giữa mục thì viết `de: { khi: 2, phan: de("…") }`.
- Bài giảng 3D: ghi vào bảng `DE` đầu tệp `canh/h2x.mjs`, vẽ bằng `khungDe`, rồi gọi `may.ha` để dời hình xuống dưới khung đề.

## Bài giảng viết bảng

Năm bài giảng có lời (cô giáo viết bảng, làm mẫu, dừng cho em tự làm) dùng chung bộ dựng, mã `G21` tới `G25`:

- Kịch bản: `phim/g21.mjs`…; khung bảng, cột chữ, dòng công thức: `bang.mjs`. Mỗi phần là một mục trong `muc`: `ten`, `beats` (lời), `bang` (chữ hiện theo câu thứ mấy), `hinh` (hình bên phải), `duoi` (chú thích dưới hình lớn).
- Chạy `PHIM_TOOLS=<thư mục> node scripts/phim-hoat-hinh/dung.mjs G21`; thêm chữ `ve` nếu chỉ sửa hình, giữ nguyên lời. Kết quả nằm ở `public/videos/bai-giang/b21.*`, tên và mốc các phần ghi vào `src/data/lessons/lectures.json`.
- Chữ phải dừng trước mép dưới ghi trong `COT_LON`, `BANG` của `bang.mjs`; dài hơn thì rút ngắn câu, đừng thu nhỏ chữ.
- Giáo án đã ghi độ dài từng bài giảng. Đổi lời thì chỉnh `lang` (khoảng lặng đầu và cuối mỗi mục) để độ dài không đổi.
- Dựng xong thì chạy `scripts/kho/dung.mjs` rồi `tests/lectures.test.ts`. Kho giữ mỗi bài giảng là một video trọn vẹn, có mục lục để bấm tới từng phần.

## Vẽ hình

| Tệp | Việc |
|---|---|
| `hinh.mjs` | Phép tính nhịp chuyển động và nét vẽ cơ bản |
| `khoi.mjs` | Hình khối có sáng tối: quả cầu, hộp, cụm nucleon ba chiều, nhân vật, người, nền, nhãn, thẻ công thức |
| `dung-cu.mjs` | Dụng cụ và bối cảnh: buồng tán xạ, cân, lò phản ứng, nhà máy, máy đếm, mẫu 800 hạt… |
| `de-bai.mjs` | Khung “Đề bài”, cách viết đề trọn câu |
| `canh.mjs` | Trục thời gian, thẻ câu hỏi ở điểm dừng, chuyển cảnh, phụ đề |
| `ve-minh-hoa.mjs` | Mảnh hình dùng chung cho hình minh hoạ và mô phỏng trên web |

Đường bay của hạt α tính từ lực đẩy tĩnh điện (`quyDao`), mẫu 800 hạt phân rã ngẫu nhiên theo đúng luật xác suất, số liệu năng lượng liên kết lấy từ bảng khối lượng hạt nhân. Sửa hình thì giữ những phép tính này.

## Giọng đọc

Ba tệp làm việc này:

| Tệp | Việc |
|---|---|
| `maydoc.py` | Máy đọc VoxCPM2. Nhận câu chữ, lời đạo diễn và mẫu giọng, đọc bốn lượt cùng lúc |
| `giamkhao.py` | Chấm từng lượt: độ sôi nổi, vui buồn, tự nhiên, có còn đúng người không |
| `giong.py` | Ghép hai việc trên: nghe lại chữ, chọn lượt hợp với sắc thái ghi trong kịch bản, chỉnh to nhỏ |

Không kéo giãn cao độ hay nhịp sau khi đọc, vì khâu ấy làm giọng méo. Muốn câu biểu cảm hơn thì đổi `cx`, hoặc sửa chữ và dấu câu trong kịch bản. Từ nào máy đọc sai thì thêm cách đọc vào trường `say`.

Đổi người kể chuyện: thay các tệp `giong-mau/ke*.flac`. Muốn giọng mới hẳn thì gọi `maydoc.read(câu, lời tả giọng)` không kèm mẫu, chọn lượt ưng ý làm mẫu thường, rồi dùng chính mẫu ấy đọc thêm sáu câu cảm xúc để có đủ bộ.

## Hình trên web

Hình minh hoạ, infographic và mô phỏng trên web dùng chung bộ hình với phim:

- `minh-hoa.mjs` vẽ hình vào `public/minh-hoa/` và ghi lời mô tả vào `src/data/lessons/minh-hoa.json`. Chạy `PHIM_TOOLS=<thư mục> node scripts/phim-hoat-hinh/minh-hoa.mjs`. Thêm `bang ra.png` để xem tất cả trong một tấm. Hình đi kèm câu hỏi không được để lộ đáp án.
- Các mô phỏng trong `src/components/lesson/sims/` gọi thẳng `khoi.mjs`, `dung-cu.mjs`. Sửa một nhân vật thì phim, hình và mô phỏng đổi theo; kiểu dữ liệu nằm ở các tệp `.d.mts`.

## Cần có trong thư mục `PHIM_TOOLS`

| Đường dẫn | Nguồn |
|---|---|
| `giong/venv` | `pip install sherpa-onnx numpy scipy soundfile`, dùng cho khâu trộn tiếng và nghe lại phim |
| `voxcpm/env` | Python 3.11, PyTorch 2.7 trở lên bản cho bộ xử lí thường, `transformers`, `librosa`, `sherpa-onnx`, và `pip install --no-deps voxcpm` cùng `inflect addict simplejson sortedcontainers argbind pydantic` |
| `voxcpm/model` | mọi tệp của [openbmb/VoxCPM2](https://huggingface.co/openbmb/VoxCPM2), khoảng 5 GB |
| `voxcpm/giam-khao/cam-xuc` | [audeering/wav2vec2-large-robust-12-ft-emotion-msp-dim](https://huggingface.co/audeering/wav2vec2-large-robust-12-ft-emotion-msp-dim) |
| `voxcpm/giam-khao/tu-nhien` | mã [SpeechMOS 1.2.0](https://github.com/tarepan/SpeechMOS), trọng số tự tải ở lần đầu |
| `voxcpm/giam-khao/nguoi` | `3dspeaker_speech_eres2netv2_sv_zh-cn_16k-common.onnx` từ trang `speaker-recongition-models` của sherpa-onnx |
| `tts/asr/` | giải nén `sherpa-onnx-zipformer-vi-int8-2025-04-20` từ trang `asr-models`, dùng để nghe lại từng câu |
| `tts/whisper/` | giải nén `sherpa-onnx-whisper-turbo` từ cùng trang, dùng để nghe lại lần nữa câu nào máy thứ nhất nghe lệch |
| `film/node_modules` | `npm i @napi-rs/canvas` |
| `film/fonts` | `BVP-400/600/700.ttf` (Be Vietnam Pro), `Phudu-500/800.ttf`, `Noto-600.ttf` (Noto Sans), `NotoMath.ttf`, tải từ Google Fonts |

Máy cần có `ffmpeg`.

## Bản quyền

Giọng đọc: [VoxCPM2](https://github.com/OpenBMB/VoxCPM), giấy phép Apache-2.0, có ghi nguồn ở cuối mỗi phim. Mọi giọng trong `giong-mau/` do máy tạo từ lời tả, không phải giọng của người nào và không lấy mẫu từ người thật; web ghi rõ đây là giọng tổng hợp. Các mô hình chấm điểm chỉ dùng lúc thu, không đi kèm sản phẩm; mô hình cảm xúc của audeering có giấy phép phi thương mại. Nhạc, tiếng động và hình vẽ do mã trong thư mục này tạo ra. Phông chữ theo giấy phép SIL OFL.
