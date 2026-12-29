"""Máy đọc: mô hình giọng nói mở VoxCPM2 (giấy phép Apache-2.0), chạy trên bộ xử lí thường, không cần card đồ hoạ.
Mỗi câu đưa vào kèm lời đạo diễn (nói với cảm xúc nào) và một mẫu giọng. Mẫu giọng cũng do chính máy này tạo ra từ lời tả, không phải giọng của người nào.
Đọc nhiều lượt cùng một lúc: phần đề bài chỉ tính một lần, bộ nhớ đệm cắt vừa đủ, phần khuếch tán được biên dịch, nên bốn lượt chỉ lâu gấp rưỡi một lượt."""
import contextlib, io, os, warnings
import numpy as np

os.environ.setdefault("TQDM_DISABLE", "1"); warnings.filterwarnings("ignore")
SR = 48000
model, samples, cache = None, {}, (0, 0)

def boot(folder):
    global model, torch
    import torch
    from voxcpm import VoxCPM
    torch.set_num_threads(int(os.environ.get("LUONG", os.cpu_count() or 4)))
    with contextlib.redirect_stderr(io.StringIO()), contextlib.redirect_stdout(io.StringIO()):
        model = VoxCPM(folder, zipenhancer_model_path=None, enable_denoiser=False, optimize=False, device="cpu").tts_model
    model.feat_decoder.estimator = torch.compile(model.feat_decoder.estimator, backend="inductor")

def sample(path):
    if path not in samples: samples[path] = model._encode_wav(path, padding_mode="right", trim_silence_vad=True)
    return samples[path]

def room(n, length):
    """Bộ nhớ đệm vừa đủ cho n lượt. Mặc định của mô hình dài 8192 ô, chạy trên bộ xử lí thường rất chậm."""
    global cache
    if cache[0] != n or cache[1] < length:
        length = max(length, 384); kind = model.base_lm.kv_cache.kv_cache.dtype; cache = (n, length)
        for part in (model.base_lm, model.residual_lm): part.setup_cache(n, length, "cpu", kind)

def read(text, how="", voice=None, takes=4, seed=1, guide=2.5, steps=10):
    """Trả về danh sách (âm thanh, đọc trọn câu hay không). how: lời đạo diễn. voice: tệp mẫu giọng, bỏ trống thì máy tự nghĩ ra một giọng theo lời tả."""
    with torch.inference_mode():
        torch.manual_seed(seed); m = model; kind = m.base_lm.kv_cache.kv_cache.dtype; text = " ".join(text.split()); P, D = m.patch_size, m.audio_vae.latent_dim
        ids = torch.cat([torch.LongTensor(m.text_tokenizer((f"({how})" if how else "") + text)), torch.tensor([m.audio_start_token])]); n = len(ids)
        feat, is_text, is_sound = torch.zeros((n, P, D)), torch.ones(n, dtype=torch.int32), torch.zeros(n, dtype=torch.int32)
        if voice:
            a, b, c, d = m._make_ref_prefix(sample(voice), ids.device); ids, feat, is_text, is_sound = torch.cat([a, ids]), torch.cat([b, feat]), torch.cat([c, is_text]), torch.cat([d, is_sound])
        limit = len(m.text_tokenizer(text)) * 6 + 14; room(takes, len(ids) + limit + 4)
        ids, feat, is_text, is_sound = ids[None], feat[None].to(kind), is_text[None, :, None], is_sound[None, :, None]
        sound = m.enc_to_lm_proj(m.feat_encoder(feat)); scale = m.config.lm_config.scale_emb if m.config.lm_config.use_mup else 1.
        out, kv = m.base_lm(inputs_embeds=is_text * (m.base_lm.embed_tokens(ids) * scale) + is_sound * sound, is_causal=True); m.base_lm.kv_cache.fill_caches(kv)
        out = m.fsq_layer(out) * is_sound + out * is_text; main = out[:, -1].expand(takes, -1).clone()
        out, kv = m.residual_lm(inputs_embeds=m.fusion_concat_proj(torch.cat((out, is_sound * sound), -1)), is_causal=True); m.residual_lm.kv_cache.fill_caches(kv); side = out[:, -1].expand(takes, -1).clone()
        last, pieces, ends = feat[:, -1].expand(takes, -1, -1).clone(), [], [None] * takes
        for i in range(limit):
            last = m.feat_decoder(mu=torch.cat((m.lm_to_dit_proj(main), m.res_to_dit_proj(side)), -1), patch_size=P, cond=last.transpose(1, 2).contiguous(), n_timesteps=steps, cfg_value=guide).transpose(1, 2)
            step = m.enc_to_lm_proj(m.feat_encoder(last.unsqueeze(1)))[:, 0]; pieces.append(last.unsqueeze(1))
            if i > 2:
                for k, stop in enumerate(m.stop_head(m.stop_actn(m.stop_proj(main))).argmax(-1).tolist()):
                    if stop and ends[k] is None: ends[k] = i + 1
            if all(ends): break
            main = m.fsq_layer(m.base_lm.forward_step(step, torch.tensor([m.base_lm.kv_cache.step()])).clone())
            side = m.residual_lm.forward_step(m.fusion_concat_proj(torch.cat((main, step), -1)), torch.tensor([m.residual_lm.kv_cache.step()])).clone()
        whole = torch.cat(pieces, 1); done = []
        for k, end in enumerate(ends):
            x = m.audio_vae.decode(whole[k:k + 1, :end].reshape(1, -1, D).transpose(1, 2).to(torch.float32)); done.append((np.asarray(x.reshape(-1).cpu(), dtype=np.float64), end is not None))
        return done
