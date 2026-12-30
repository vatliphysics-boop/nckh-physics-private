"""Giám khảo máy: chấm từng lượt đọc để chọn lượt hợp nhất. Chỉ dùng trong lúc thu, không đi kèm sản phẩm.
  soi: độ sôi nổi 0–1 (audeering/wav2vec2-large-robust-12-ft-emotion-msp-dim; video mẫu nhóm thích đạt 0,70; hai giọng đã bỏ đạt 0,53 và 0,59)
  vui: vui hay buồn 0–1, cùng mô hình trên
  that: độ tự nhiên 1–5 (UTMOS 2022, bản SpeechMOS)
  giong: có còn là một người với mẫu giọng không 0–1 (3D-Speaker ERes2NetV2 qua sherpa-onnx)"""
import glob, json, os
import numpy as np

def boot(folder):
    global torch, feel, score, ident
    import sherpa_onnx, torch
    from transformers import Wav2Vec2Config
    from transformers.models.wav2vec2.modeling_wav2vec2 import Wav2Vec2Model, Wav2Vec2PreTrainedModel
    nn = torch.nn
    class Head(nn.Module):
        def __init__(s, c): super().__init__(); s.dense = nn.Linear(c.hidden_size, c.hidden_size); s.out_proj = nn.Linear(c.hidden_size, 3)
        def forward(s, x): return s.out_proj(torch.tanh(s.dense(x)))
    class Feel(Wav2Vec2PreTrainedModel):
        def __init__(s, c): super().__init__(c); s.wav2vec2 = Wav2Vec2Model(c); s.classifier = Head(c); s.post_init()
        def forward(s, x): return s.classifier(s.wav2vec2(x)[0].mean(1))
    where = f"{folder}/cam-xuc"; feel = Feel(Wav2Vec2Config.from_pretrained(where)); weights = torch.load(f"{where}/pytorch_model.bin", map_location="cpu"); feel.load_state_dict(weights, strict=False)
    part = feel.wav2vec2.encoder.pos_conv_embed.conv  # bản thư viện mới đổi tên hai ma trận này
    if hasattr(part, "parametrizations"):
        name = "wav2vec2.encoder.pos_conv_embed.conv.weight_"; part.parametrizations.weight.original0.data, part.parametrizations.weight.original1.data = weights[name + "g"], weights[name + "v"]
    feel.eval(); torch.hub.set_dir(f"{folder}/tu-nhien/hub")
    score = torch.hub.load(glob.glob(f"{folder}/tu-nhien/SpeechMOS-*")[0], "utmos22_strong", source="local", trust_repo=True).eval()
    ident = sherpa_onnx.SpeakerEmbeddingExtractor(sherpa_onnx.SpeakerEmbeddingExtractorConfig(model=glob.glob(f"{folder}/nguoi/3dspeaker*.onnx")[0], num_threads=2, provider="cpu"))

def flat(x): return (x / max(1e-6, np.abs(x).max()) * .7).astype(np.float32)
def who(x):
    """Dấu giọng của một đoạn 16 kHz."""
    s = ident.create_stream(); s.accept_waveform(16000, flat(x)); s.input_finished(); v = np.array(ident.compute(s)); return v / np.linalg.norm(v)
def judge(x, print_of):
    """x: đoạn tiếng 16 kHz; print_of: dấu giọng của mẫu."""
    y = flat(x)
    with torch.no_grad():
        excite, _, glad = feel(torch.tensor((y - y.mean()) / np.sqrt(y.var() + 1e-7))[None])[0].tolist(); real = float(score(torch.tensor(y)[None], 16000))
    return {"soi": round(excite, 2), "vui": round(glad, 2), "that": round(real, 2), "giong": round(float(np.dot(who(x), print_of)), 2)}
