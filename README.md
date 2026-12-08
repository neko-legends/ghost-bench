<h1 align="center">👻 ghost-bench</h1>

<p align="center">
  <b>Single NVIDIA RTX PRO 4000 Blackwell SFF (24 GB, 70 W) · every flag, workaround, and receipt, dated.</b><br>
  Sibling of <a href="https://github.com/neko-legends/5090-bench"><code>5090-bench</code></a> and <a href="https://github.com/neko-legends/spark-bench"><code>spark-bench</code></a>. Reproducible configs, scripts, and benchmarks for serving <b>Qwen4-35B-A3B NVFP4 + DFlash2 + Vision</b> inside a single-slot <b>70 W / 24 GB</b> SFF power &amp; VRAM envelope.
</p>

<p align="center">
  <img alt="GPU: RTX PRO 4000 Blackwell SFF 24 GB (70 W)" src="https://img.shields.io/badge/GPU-RTX%20PRO%204000%20SFF%2024%20GB%20(70%20W)-76b900">
  <img alt="live: Qwen4-35B-A3B NVFP4 + DFlash2" src="https://img.shields.io/badge/live-Qwen4--35B--A3B%20NVFP4%20%2B%20DFlash2-16a34a">
  <img alt="efficiency: 4.4 tok/s/W c4 code · 5.6 tok/s/W edit" src="https://img.shields.io/badge/efficiency-4.4%20tok%2Fs%2FW%20(c4)%20%C2%B7%20393%20tok%2Fs%20edit-2563eb">
  <img alt="vision: 8 concurrent 720p imgs (100% exact) · 71/71 + 32/32" src="https://img.shields.io/badge/vision-8--way%20concurrent%20%C2%B7%20100%25%20exact-0d9488">
  <img alt="updated 2026-12-07" src="https://img.shields.io/badge/updated-2026--12--07-8a8984">
</p>

## 🧭 Lanes

One low-profile 70 W Blackwell SFF workstation card (`24,467 MiB` GDDR7, `sm_120`, `70.00 W` TDP — no external power connector). Click a lane to jump to its charts, setup notes, and raw receipts.

| | Lane | Status | Best verified numbers (70 W SFF) | Role fit |
| :-: | --- | --- | --- | --- |
| 🚀 | **[Qwen4-35B-A3B-UNCENSORED-NVFP4 · Basalt `v0.6.2` (`63b439c9`) + DFlash2](#lane-qwen4-basalt)** | 🟢 **live** since 2026-12-07 (`:8003`) | **182.2** prose · **261.9** code · **265.8** JSON · **393.3 tok/s** file edit (`356.3` E2E, 99% DF2 acc) · **307.1 tok/s** 4-way code batch (**4.4 tok/s/W**) · **4,710 tok/s** 5.6K prefill (**67 pp/W**) · **8 simultaneous 720p images** in **16.21 s** thinking ON / **6.81 s** OFF (**100% exact**) · **71/71 + 32/32** vision accuracy · **10,240/10,240 experts VRAM-resident** (`22.2 / 24.5 GiB`) · `8 × 65K` elastic `int8` KV | **Dedicated low-power vision + general text/code lane.** Highest tokens/watt in the fleet (`4.4 tok/s/W` c4 code, `67 pp/W` prefill) while holding all 10,240 experts + 8 concurrent vision slots inside 24 GB VRAM. |

---

## 📦 Lane Details

<a id="lane-qwen4-basalt"></a>

<details open>
<summary><strong>🚀 LIVE — Qwen4-35B-A3B-UNCENSORED-NVFP4 · Basalt <code>63b439c9</code> + DFlash2 (<code>:8003</code>, 182→393 tok/s, 8-way vision, 70 W SFF)</strong></summary>

**2026-12-07 — live on NVIDIA RTX PRO 4000 Blackwell SFF (`24,467 MiB`, `sm_120`, `70.00 W` TDP).** Runs [`dealignai/Qwen4-35B-A3B-UNCENSORED-NVFP4`](https://huggingface.co/dealignai/Qwen4-35B-A3B-UNCENSORED-NVFP4) + [`RadixArk/Qwen4-35B-A3B-Dflash2`](https://huggingface.co/RadixArk/Qwen4-35B-A3B-Dflash2) on [`Maxrio9/basalt`](https://github.com/Maxrio9/basalt) (`qwen4-nvfp4-rtx5090` @ `63b439c9`, `sm_120`, `v0.6.2`) using the upstream [`qwen4exp-40x256.prof`](configs/qwen4exp-40x256.prof) expert placement profile.

- **All `10,240 / 10,240` experts 100% VRAM-resident** (`18.9 GiB` weights on `cuda0` + `0.5 GiB` RAM + `20.3 GiB` host-RAM FP8 PLE n-gram table via `--ple-io ram`, loaded in **`11.2 s`**).
- **Text & batch throughput (`temperature=0`, thinking OFF, 70 W load):** **`182.2 tok/s`** prose · **`261.9 tok/s`** code · **`265.8 tok/s`** JSON · **`393.3 tok/s`** real-file edit (`99%` DFlash2 accept, `5.6 tok/s/W`) · **`254.4 tok/s`** 4-way prose batch · **`307.1 tok/s`** 4-way code batch (**`4.4 tok/s/W`**) · **`4,710.4 tok/s`** cold 5.6K prefill (**`67 pp/W`**).
- **Dedicated 8-way simultaneous vision (`8 × 65K` elastic `int8` KV slots, unseen `1280×720` PNGs, `cache=0`):**
  - **Thinking ON:** `1 img` in **`2.98 s`** (`239.8 tok/s`) · `2 imgs` in **`5.54 s`** · `4 imgs` in **`9.75 s`** · **`8 simultaneous imgs` in `16.21 s`** (`2.03 s/img`, **`255.3 tok/s` agg E2E**, `4,139` reasoning+reply tokens, `74.7%` DF2 acc, **`8/8` exact**).
  - **Multi-image single prompt (Thinking ON):** `1 / 2 / 4 / 8` unseen 720p PNGs in **`2.35 / 3.33 / 4.80 / 8.39 s`** (`7,128` prompt tok at 8 imgs, `3.53 s` ViT+prefill, `268.2 tok/s` decode, **`8/8` exact**).
  - **Thinking OFF reference:** `1 img` in **`1.12 s`** (`211.5 tok/s`) · **`8 simultaneous imgs` in `6.81 s`** (`0.85 s/img`, **`8/8` exact**).
  - **Full vision quality suite:** **`71/71` (`100%`)** single-image (`51/51` standard + `20/20` hard) + **`32/32` (`100%`)** pair/multi-turn (`16/16` cold + `16/16` two-turn) in both **Thinking ON** (`0.939 s` median, `0.277 s` TTFT; blind control `2/37`) and **Thinking OFF** (`0.636 s` median, `0.294 s` TTFT).
- **Full recipe, operator CLI & raw receipts:** **[`models/qwen4-35b-a3b-uncensored/README.md`](models/qwen4-35b-a3b-uncensored/README.md)** · **[`results/qwen4-basalt-ghost-20261207/README.md`](results/qwen4-basalt-ghost-20261207/README.md)** · [`scripts/qwen4-basalt-ghost.sh`](scripts/qwen4-basalt-ghost.sh) · [`configs/qwen4exp-40x256.prof`](configs/qwen4exp-40x256.prof) · [`text_bench_results.json`](results/qwen4-basalt-ghost-20261207/text_bench_results.json) · [`ghost_vision_results.json`](results/qwen4-basalt-ghost-20261207/ghost_vision_results.json).

<img src="docs/images/ghost-rtx4000-vision-plain-english-20261207.svg" alt="Plain-English vision speed on 70 W RTX PRO 4000 SFF: 1 image takes 1.12 s Thinking OFF or 2.98 s Thinking ON; 4 images at once take 3.59 s Thinking OFF or 9.75 s Thinking ON" width="100%">

<img src="docs/images/ghost-rtx4000-text-and-efficiency-20261207.svg" alt="RTX PRO 4000 Blackwell SFF (70 W) Qwen4-35B-A3B speed and power efficiency: 182 to 393 tok/s, 307 tok/s 4-way code batch (4.4 tok/s/W), 4,710 tok/s cold prefill" width="100%">

<img src="docs/images/ghost-rtx4000-vision-thinking-on-20261207.svg" alt="RTX PRO 4000 Blackwell SFF dedicated vision with thinking ON: 1, 2, 4, and 8 concurrent 720p images and multi-image prompts with 100 percent exact accuracy" width="100%">

</details>

---

## 🔧 What's Special About Running This on 24 GB / 70 W?

Getting **all 10,240 NVFP4 experts + DFlash2 + 8 concurrent vision slots** running smoothly on a 24 GB SFF card (instead of a 32 GB RTX 5090) took five specific adjustments — all captured in [`scripts/qwen4-basalt-ghost.sh`](scripts/qwen4-basalt-ghost.sh) and [`models/qwen4-35b-a3b-uncensored/README.md`](models/qwen4-35b-a3b-uncensored/README.md):

1. **Tight 24 GB VRAM budget (`--vram-reserve-mib 512`, `--kv int8`, `--vision dynamic`, `--max-context 65536`, `--max-running 8`):**
   - Lowering `--vram-reserve-mib` from `1024` (5090 default) to **`512`** and sizing the elastic `int8` KV pool for **`8 × 65,536`** slots lets all **`10,240/10,240`** experts stay 100% resident in VRAM (`18.9 GiB` weights + `0.6–6.9 GiB` elastic KV → **`22.2 / 24.5 GiB`** steady) with `~2.2 GiB` left for the on-demand BF16 vision tower (`--vision dynamic`) and desktop compositor.
2. **Host DDR5 RAM offload for the 20.3 GiB PLE table (`--ple-io ram`, `--ram-reserve-mib 4096`):**
   - Keeps Qwen4's 20.3 GiB FP8 Engram/PLE n-gram table in host RAM (requires **64 GB** system RAM; ~47–50 GiB total RSS) so decode never touches NVMe and never consumes VRAM.
3. **Bundled CUDA 13 runtime shared libs (`$ROOT/lib/` + `LD_LIBRARY_PATH`) for driver-only hosts:**
   - The `sm_120` Basalt binary links against `libcudart.so.13`, `libcublas.so.13`, and `libcublasLt.so.13`. On a clean SFF box with only the NVIDIA driver installed (no full CUDA 13 toolkit), placing those three runtime `.so` files in `$ROOT/lib/` and exporting `LD_LIBRARY_PATH="$ROOT/lib:${LD_LIBRARY_PATH:-}"` lets the prebuilt binary run immediately without compiling CUDA locally.
4. **Keep `basalt/tools/` alongside `bin/` and `serve/`:**
   - `basalt serve` launches `serve/server.py`, which imports `model_file` from `<basalt_root>/tools/model_file.py`. Copying only `bin/` + `serve/` to a secondary host crashes with `ModuleNotFoundError: No module named 'model_file'`. Deploy `bin/`, `serve/`, `tools/`, `data/`, and the Python `.venv` together, and run with `WorkingDirectory=$ROOT/basalt`.
5. **NVIDIA open kernel driver (`620.73.04`, CUDA 13.5 UMD) on Blackwell `sm_120`:**
   - Blackwell GPUs require the NVIDIA **open** kernel module (`nvidia-open`, driver `>= 570`, tested on `620.73.04` / Linux `7.3.6`). Video input also activates automatically when system FFmpeg (`libavformat`) is installed.

---

## 🖥️ Reference Hardware

| Component | Specification |
| --- | --- |
| **GPU** | NVIDIA RTX PRO 4000 Blackwell SFF Edition (`24,467 MiB` GDDR7, `sm_120` compute `12.0`, `70.00 W` TDP, PCIe Gen5 x8 active) |
| **CPU** | AMD Ryzen 5 9600X (6C / 12T) |
| **Motherboard** | ASRock Industrial IMB-A1003 (Mini-ITX) |
| **System RAM** | 64 GB DDR5 (`62 GiB` usable; ~`48 GiB` RSS with `--ple-io ram`) |
| **Storage** | Samsung SSD 980 PRO 2 TB NVMe |
| **OS & Driver** | Arch / Omarchy Linux (`7.3.6-11-omarchy`), NVIDIA open driver `620.73.04`, CUDA UMD `13.5` |

---

## ⚡ Quick Start

See **[`models/qwen4-35b-a3b-uncensored/README.md`](models/qwen4-35b-a3b-uncensored/README.md)** for full build, pack conversion, and CUDA runtime setup. Once `$HOME/qwen4-basalt/` is populated with the Basalt binary, `.basalt` pack, `dflash2` drafter, and [`configs/qwen4exp-40x256.prof`](configs/qwen4exp-40x256.prof):

```bash
# 1. Copy the expert placement profile into your basalt root
mkdir -p "$HOME/qwen4-basalt/configs"
cp configs/qwen4exp-40x256.prof "$HOME/qwen4-basalt/configs/"

# 2. Install serve.sh + user systemd service (defaults: :8003, 8 x 65K ctx, 512 MiB VRAM reserve)
bash scripts/qwen4-basalt-ghost.sh install

# 3. Start and wait for all 10,240 experts to load (~11 s)
bash scripts/qwen4-basalt-ghost.sh start

# 4. Run live completion + GPU telemetry check
bash scripts/qwen4-basalt-ghost.sh verify

# 5. Reproduce the text + 4-way batch + 512px vision benchmark
python3 results/qwen4-basalt-ghost-20261207/bench_qwen4.py

# 6. Reproduce the 1/2/4/8 concurrent & multi-image vision benchmark (requires rsvg-convert)
node results/qwen4-basalt-ghost-20261207/bench_ghost_vision.mjs
```

---

<details>
<summary><strong>📂 Repo layout &amp; 🙏 Credits / Upstream</strong></summary>

### Repo layout

- `configs/qwen4exp-40x256.prof` — upstream Basalt NVFP4 expert placement profile (`40 KB`)
- `models/qwen4-35b-a3b-uncensored/README.md` — full end-to-end 24 GB / 70 W setup, build/bundle steps, and troubleshooting
- `scripts/qwen4-basalt-ghost.sh` — durable operator CLI (`install`, `start`, `stop`, `restart`, `status`, `verify`, `logs`)
- `scripts/systemd/qwen4-basalt-ghost.service.example` — parameterized user systemd unit template
- `scripts/charts/make_ghost_charts.mjs` — regenerates all SVG + 1600 px PNG charts
- `results/qwen4-basalt-ghost-20261207/` — benchmark write-up, reproducible Python/Node harnesses, and raw JSON receipts
- `docs/images/` — publication charts (SVG + 1600 px PNG)

### Credits & Upstream

- **Basalt NVFP4 engine & Blackwell recipes:** **Lasse (`Maxrio9`)** & **Niklas Lenz (`Nipale-ai`)** ([`Maxrio9/basalt`](https://github.com/Maxrio9/basalt), [`Maxrio9/Qwen4-Basalt-NVFP4`](https://github.com/Maxrio9/Qwen4-Basalt-NVFP4)), building on [`jesdga95/basalt`](https://github.com/jesdga95/basalt).
- **Model checkpoint & DFlash2 drafter:** **[DealignAI](https://huggingface.co/dealignai)** ([`dealignai/Qwen4-35B-A3B-UNCENSORED-NVFP4`](https://huggingface.co/dealignai/Qwen4-35B-A3B-UNCENSORED-NVFP4)) and **[RadixArk](https://huggingface.co/RadixArk)** ([`RadixArk/Qwen4-35B-A3B-Dflash2`](https://huggingface.co/RadixArk/Qwen4-35B-A3B-Dflash2)).

</details>
