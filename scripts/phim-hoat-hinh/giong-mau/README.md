# Mẫu giọng của các vai

Mọi giọng ở đây do máy tạo từ một câu tả giọng, không phải giọng của người nào và không lấy mẫu từ người thật. `giong.py` đưa mẫu cho máy đọc để cả phim giữ đúng một người.

- `ke.flac` là người kể chuyện lúc bình thường. `ke-hao`, `ke-sung`, `ke-bi`, `ke-buon`, `ke-treu`, `ke-nghiem` là chính giọng đó lúc hào hứng, sửng sốt, thì thầm, buồn, trêu và nghiêm túc.
- Mỗi nhân vật một tệp.

| Tệp | Vai | Giọng được tả |
|---|---|---|
| `ke` | Người kể chuyện | Nam trẻ miền Nam, sôi nổi |
| `hd` | Người hướng dẫn trong phim `public/giao-vien/huong-dan-nhanh.mp4` | Nữ trẻ miền Nam, dịu dàng |
| `tt` | Thám tử | Nam trung niên, trầm, dí dỏm |
| `bec` | Becquerel | Nam ngoài năm mươi, ấm, nhiều cảm xúc |
| `ruth` | Rutherford | Nam trung niên, sang sảng |
| `ein` | Einstein | Ông cụ dí dỏm |
| `bi` | Bi, hạt nhân phóng xạ | Bé trai tinh nghịch |
| `no` | Nơ, hạt neutron | Bé gái trong trẻo, nhanh nhẹn |
| `p`, `p2` | Hạt proton | Hai cậu bé, một cậu sôi nổi, một cậu nhút nhát |
| `an` | An, hạt α | Thiếu niên tự tin |
| `be` | Hạt β | Bé gái nói nhanh |
| `ga` | Tia γ | Nữ trẻ, điềm tĩnh |
| `u` | Uranium | Nam to lớn, kiêu ngạo |
| `fe` | Sắt | Nam trung niên, ôn hoà |
| `ks` | Kĩ sư lò phản ứng | Nam dứt khoát |
| `bs` | Bác sĩ | Nữ dịu dàng |
| `hs` | Học sinh | Nữ sinh, giàu cảm xúc |
| `xoai` | Trái xoài | Nam tròn trịa, hài hước |
| `vk` | Vi khuẩn | Giọng the thé, nghịch ngợm |
| `c14` | Carbon-14 | Bà cụ hiền |
| `da` | Đá núi lửa | Ông cụ trầm, nói chậm |
| `con` | Hạt nhân con | Em bé ngơ ngác |

Tệp 16 kHz, một kênh. Đổi giọng thì thay tệp cùng tên rồi chạy lại `dung.mjs`; câu nào dùng mẫu đã đổi sẽ tự thu lại.
