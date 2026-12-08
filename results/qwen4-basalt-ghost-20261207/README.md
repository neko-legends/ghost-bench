# Qwen4-35B-A3B NVFP4 + DFlash2 + Dedicated Vision on RTX PRO 4000 Blackwell SFF (70 W)

**Date:** 2026-12-07 · **Card:** Single NVIDIA RTX PRO 4000 Blackwell SFF Edition (`24,467 MiB` GDDR7, `sm_120`, **`70.00 W` TDP**) · **Port:** `:8003` (`qwen4-basalt-ghost.service`)
**Engine:** [`Maxrio9/basalt`](https://github.com/Maxrio9/basalt) (`qwen4-nvfp4-rtx5090` @ `63b439c9`, `v0.6.2`)
**Model:** [`dealignai/Qwen4-35B-A3B-UNCENSORED-NVFP4`](https://huggingface.co/dealignai/Qwen4-35B-A3B-UNCENSORED-NVFP4) + [`RadixArk/Qwen4-35B-A3B-Dflash2`](https://huggingface.co/RadixArk/Qwen4-35B-A3B-Dflash2)

---

## Charts

![RTX PRO 4000 Blackwell SFF (70 W) Text, Batch & Power Efficiency](../../docs/images/ghost-rtx4000-text-and-efficiency-20261207.svg)

![RTX PRO 4000 Blackwell SFF Dedicated Vision (Thinking ON) — 1/2/4/8 Images](../../docs/images/ghost-rtx4000-vision-thinking-on-20261207.svg)

---

## 1. Text, Batch & Prefill Throughput (`bench_qwen4.py`)

Measured with [`bench_qwen4.py`](bench_qwen4.py) (`temperature=0`, `enable_thinking=False`, `10,240/10,240` VRAM-resident experts, full `69.99 W / 70.00 W` load, `70.8 °C`, `21,678 / 24,467 MiB` VRAM):

| Workload | Prompt / Gen Tokens | Decode / Agg Speed | End-to-End | Wall Time | DFlash2 Accept | Efficiency (`70 W`) |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Prose decode (`c=1`) | `51 → 256` | **`182.2 tok/s`** | `168.3 tok/s` | `1.521 s` | `148/261` (`56.7%`) | `2.6 tok/s/W` |
| Code generation (`c=1`, Python LRU) | `56 → 320` | **`261.9 tok/s`** | `236.0 tok/s` | `1.356 s` | `244/338` (`72.2%`) | `3.7 tok/s/W` |
| Structured JSON (`c=1`, telemetry array) | `69 → 320` | **`265.8 tok/s`** | `235.0 tok/s` | `1.362 s` | `246/359` (`68.5%`) | `3.8 tok/s/W` |
| Real-file edit (`c=1`, full script rewrite) | `2,135 → 2,070` | **`393.3 tok/s`** | `356.3 tok/s` | `5.810 s` | `1,803/1,826` (**`98.7%`**) | **`5.6 tok/s/W`** |
| Cold prefill (`5,660 tok`, `cache=0`) | `5,660 → 41` | **`4,710.4 tok/s` pp** (`190.8` dec) | `28.9 tok/s` | `1.419 s` | `26/35` (`74.3%`) | **`67.3 pp/W`** |
| 4-way prose batch (`c=4`) | `4 × 256 = 1,024` | **`254.4 tok/s` agg** (`69.9/stream`) | `254.4 tok/s` | `4.024 s` | — | `3.6 tok/s/W` |
| 4-way code batch (`c=4`) | `4 × 320 = 1,280` | **`307.1 tok/s` agg** (`89.1/stream`) | `307.1 tok/s` | `4.168 s` | — | **`4.4 tok/s/W`** |
| Single `512×512` PNG vision smoke | `→ 66` | **`208.9 tok/s`** | — | `0.726 s` | — | — |

Raw JSON receipt: [`text_bench_results.json`](text_bench_results.json)

---

## 2. Dedicated 1 / 2 / 4 / 8 Simultaneous Vision (`bench_ghost_vision.mjs`)

Measured on the live `8 × 65K` elastic `int8` KV configuration (`22,236 / 24,467 MiB` VRAM, `--vision dynamic`) against **31 unseen `1280×720` PNG telemetry cards** (`cache=0` on every call; 6 exact fields graded per image: Station ID, Banner Color, Status Badge, Core Temperature, Peak Channel, Peak %):

### A. Concurrent Vision Requests (Thinking ON — `1 / 2 / 4 / 8` parallel requests)

| Concurrency | Wall Time | Time / Image | Avg ViT+Prefill | Per-Stream Decode | Aggregate E2E | Total Output Tok | Thinking Populated | DFlash2 Accept | Exact Accuracy |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | :---: | ---: | :---: |
| `c=1` (1 img) | **`2.98 s`** | `2.98 s/img` | `547.5 ms` | `239.8 tok/s` | `178.0 tok/s` | `530` | `1/1` | `55.0%` | **`1/1`** |
| `c=2` (2 imgs) | **`5.54 s`** | `2.77 s/img` | `562.9 ms` | `122.5 tok/s` | `172.1 tok/s` | `954` | `2/2` | `59.1%` | **`2/2`** |
| `c=4` (4 imgs) | **`9.75 s`** | `2.44 s/img` | `553.2 ms` | `74.3 tok/s` | `215.5 tok/s` | `2,100` | `4/4` | `68.8%` | **`4/4`** |
| `c=8` (8 imgs) | **`16.21 s`** | **`2.03 s/img`** | `561.0 ms` | `45.4 tok/s` | **`255.3 tok/s`** | `4,139` | `8/8` | **`74.7%`** | **`8/8`** |

### B. Multi-Image Single Prompt (Thinking ON — `1 / 2 / 4 / 8` unseen 720p PNGs in one call)

| Images in Prompt | Prompt Tokens | ViT + Prefill | Total Wall | Decode Speed | Output Tok (incl. thinking) | Exact Accuracy |
| --- | ---: | ---: | ---: | ---: | ---: | :---: |
| `1 img` | `954` | `0.57 s` | **`2.35 s`** | `234.1 tok/s` | `369` | **`1/1`** |
| `2 imgs` | `1,836` | `0.98 s` | **`3.33 s`** | `271.7 tok/s` | `543` | **`2/2`** |
| `4 imgs` | `3,600` | `1.82 s` | **`4.80 s`** | `252.9 tok/s` | `589` | **`4/4`** |
| `8 imgs` | `7,128` | `3.53 s` (`441 ms/img`) | **`8.39 s`** | **`268.2 tok/s`** | `975` | **`8/8`** |

### C. Concurrent Vision Reference (Thinking OFF — `c=1`, `c=4`, & `c=8`)

| Concurrency | Wall Time | Time / Image | Avg ViT+Prefill | Per-Stream Decode | Aggregate E2E | Total Output Tok | DFlash2 Accept | Exact Accuracy |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `c=1` (1 img) | **`1.12 s`** | `1.12 s/img` | `571.6 ms` | `211.5 tok/s` | `98.9 tok/s` | `111` | `63.0%` | **`1/1`** |
| `c=4` (4 imgs) | **`3.59 s`** | **`0.90 s/img`** | `562.9 ms` | `58.5 tok/s` | `113.1 tok/s` | `406` | — | **`4/4`** |
| `c=8` (8 imgs) | **`6.81 s`** | **`0.85 s/img`** | `579.6 ms` | `28.9 tok/s` | `115.5 tok/s` | `786` | `72.5%` | **`8/8`** |

Raw JSON receipt: [`ghost_vision_results.json`](ghost_vision_results.json)

---

## 3. Full Vision Accuracy Evaluation (`71` Single-Image + `32` Pair/Two-Turn)

| Mode | Vision-71 (`51` std + `20` hard) | Median Wall | P95 Wall | Median TTFT | Pairs (`16` cold + `16` two-turn) | Pairs Median Wall | Blind Text-Only Control |
| --- | :---: | ---: | ---: | ---: | :---: | ---: | :---: |
| **Thinking ON** | **`71/71` (100%)** | `0.939 s` | `1.785 s` | `0.277 s` | **`32/32` (100%)** | `0.849 s` | `2/37` (5.4%) |
| **Thinking OFF** | **`71/71` (100%)** | **`0.636 s`** | `1.327 s` | `0.294 s` | **`32/32` (100%)** | `0.749 s` | — |

Raw summary receipts: [`ov-thinking-on-summary.json`](ov-thinking-on-summary.json) · [`ov-thinking-off-summary.json`](ov-thinking-off-summary.json)

---

## 4. Single-GPU Power Efficiency Comparison (Same Qwen4-35B-A3B Prompts)

| GPU | VRAM | Power Cap | Code (`c=1`) | Batch (`c=4` / `c=8`) | File Edit (`c=1`) | Cold Prefill | Best tok/s/W | Prefill / W |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **RTX PRO 4000 Blackwell SFF** | `24 GB` | **`70 W`** | `261.9 tok/s` | `307.1 tok/s` (`c=4`) | `393.3 tok/s` | `4,710 tok/s` | **`4.4` (`c=4`) / `5.6` (edit)** | **`67.3 pp/W`** |
| **RTX 5090** | `32 GB` | `400 W` | `792.7 tok/s` | `1,052.7 tok/s` (`c=4`) | `1,283.2 tok/s` | `12,017 tok/s` | `2.6` (`c=4`) / `3.2` (edit) | `30.0 pp/W` |
| **Radeon AI PRO R9700** (Radiance) | `32 GB` | `210 W` | `193.9 tok/s` | `686.5 tok/s` (`c=8`) | — | `9,330 tok/s` | `3.3` (`c=8`) | `44.4 pp/W` |
| **RTX 3090** | `24 GB` | `280 W` | `392.0 tok/s` | — | `815.0 tok/s` | `2,948 tok/s` | `1.4` (`c=1`) / `2.9` (edit) | `10.5 pp/W` |

*Caveat:* RTX PRO 4000 SFF, RTX 5090, and RTX 3090 ran the identical Basalt `bench_qwen4.py` harness on `Qwen4-35B-A3B-UNCENSORED-NVFP4 + DFlash2`; the Radeon AI PRO R9700 numbers are from Radiance `v2.6.0` on `Qwen4-35B-A3B-Radiance-IQR-V4` (MTP depth 2).
