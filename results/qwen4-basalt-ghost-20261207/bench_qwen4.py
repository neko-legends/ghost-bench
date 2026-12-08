#!/usr/bin/env python3
"""Standard Qwen4-35B-A3B Basalt text, 4-way batch, and 512x512 vision benchmark.

Usage:
  python3 results/qwen4-basalt-ghost-20261207/bench_qwen4.py [port] [label] [sample_file]

Defaults:
  port        = 8003
  label       = "RTX PRO 4000 Blackwell SFF (70W)"
  sample_file = scripts/qwen4-basalt-ghost.sh (relative to repo root)
"""
import base64
import concurrent.futures
import json
import os
import pathlib
import struct
import sys
import time
import urllib.request
import zlib

HOST = os.environ.get("BASALT_HOST", "127.0.0.1")
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else int(os.environ.get("BASALT_PORT", "8003"))
LABEL = sys.argv[2] if len(sys.argv) > 2 else "RTX PRO 4000 Blackwell SFF (70W)"
REPO_ROOT = pathlib.Path(__file__).resolve().parents[2]
SAMPLE_FILE = (
    pathlib.Path(sys.argv[3])
    if len(sys.argv) > 3
    else REPO_ROOT / "scripts" / "qwen4-basalt-ghost.sh"
)

URL = f"http://{HOST}:{PORT}/v1/chat/completions"
with urllib.request.urlopen(f"http://{HOST}:{PORT}/v1/models", timeout=10) as r:
    MODEL = json.loads(r.read())["data"][0]["id"]
print(f"=== {LABEL} ({HOST}:{PORT}, model={MODEL}) ===", flush=True)


def call(messages, max_tokens=256):
    payload = json.dumps({
        "model": MODEL,
        "messages": messages,
        "max_tokens": max_tokens,
        "temperature": 0,
        "stream": False,
        "chat_template_kwargs": {"enable_thinking": False},
    }).encode()
    req = urllib.request.Request(URL, data=payload, headers={"Content-Type": "application/json"})
    t0 = time.perf_counter()
    with urllib.request.urlopen(req, timeout=180) as resp:
        data = json.loads(resp.read())
    wall = time.perf_counter() - t0
    tm = data.get("timings", {})
    u = data.get("usage", {})
    pt = tm.get("prompt_n") or u.get("prompt_tokens", 0)
    ct = tm.get("predicted_n") or u.get("completion_tokens", 0)
    tps = tm.get("predicted_per_second") or (ct / wall if wall > 0 else 0)
    prefill = tm.get("prompt_per_second", 0)
    acc = tm.get("draft_n_accepted", 0)
    dn = tm.get("draft_n", 0)
    txt = data["choices"][0]["message"].get("content", "")
    return {
        "prompt_n": pt,
        "pred_n": ct,
        "wall_s": round(wall, 3),
        "decode_tps": round(tps, 1),
        "e2e_tps": round(ct / wall, 1),
        "prefill_tps": round(prefill, 1),
        "draft_acc": f"{acc}/{dn}",
        "snippet": txt[:80].replace("\n", " "),
    }


def make_test_png():
    w, h = 512, 512
    rows = []
    for y in range(h):
        row = bytearray([0])
        for x in range(w):
            if 176 <= x < 336 and 176 <= y < 336:
                row.extend((0, 220, 40))
            elif x < w // 2:
                row.extend((230, 30, 30))
            else:
                row.extend((30, 80, 235))
        rows.append(bytes(row))

    def chunk(tag, data):
        return (
            struct.pack(">I", len(data))
            + tag
            + data
            + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
        )

    png = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(b"".join(rows), 1))
        + chunk(b"IEND", b"")
    )
    return base64.b64encode(png).decode()


print("warmup:", call([{"role": "user", "content": "Reply with just: OK"}], 16), flush=True)
print("prose:", call([{"role": "user", "content": "Write a clear, detailed technical explanation of how NVMe command queues, PCIe lanes, and DMA work during random 4K disk reads."}], 256), flush=True)
print("code:", call([{"role": "user", "content": "Write a complete, clean Python implementation of a thread-safe LRU cache with TTL expiration and O(1) get/put using a doubly linked list and dict."}], 320), flush=True)
print("json:", call([{"role": "user", "content": "Generate a valid JSON array of 10 realistic server telemetry objects with fields: host, region, gpu_model, vram_used_mib, vram_total_mib, temp_c, power_w, status, uptime_hours."}], 320), flush=True)

src = SAMPLE_FILE.read_text()
print(
    "file_edit:",
    call(
        [{
            "role": "user",
            "content": (
                "Return the FULL bash script below unchanged EXCEPT change "
                "`PORT=\"${BASALT_PORT:-8003}\"` to `PORT=\"${BASALT_PORT:-8004}\"`. "
                f"Output only the script.\n\n```bash\n{src}\n```"
            ),
        }],
        2200,
    ),
    flush=True,
)

filler = "Distributed storage engines replicate write-ahead logs across quorum peers using Raft consensus while compacting sorted string tables asynchronously. "
long_p = "\n".join(f"[Seg {i}] {filler}" for i in range(185))
print("prefill_5.6k:", call([{"role": "user", "content": f"Give a one-sentence summary of the repeated topic:\n\n{long_p}"}], 48), flush=True)

prose_prompts = [
    "Explain how B-trees differ from LSM-trees for write-heavy databases.",
    "Describe how Linux handles a major page fault on an mmap file.",
    "Explain how GPU warp scheduling hides global memory latency.",
    "Walk through how Raft leader election guarantees split-brain safety.",
]
t0 = time.perf_counter()
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    res = [f.result() for f in [ex.submit(call, [{"role": "user", "content": f"[C4-{i}] {p}"}], 256) for i, p in enumerate(prose_prompts)]]
wall4 = time.perf_counter() - t0
tot_tok = sum(r["pred_n"] for r in res)
print("batch_c4:", {"wall_s": round(wall4, 3), "total_tok": tot_tok, "agg_e2e_tps": round(tot_tok / wall4, 1), "avg_stream_tps": round(sum(r["decode_tps"] for r in res) / len(res), 1)}, flush=True)

code_prompts = [
    "Write a Python async semaphore rate limiter with burst capacity.",
    "Write a TypeScript token bucket class with refill and tryConsume.",
    "Write a Rust ring buffer struct with push, pop, len, and wraparound indexing.",
    "Write a Go worker pool with context cancellation and buffered result channel.",
]
t0 = time.perf_counter()
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
    res = [f.result() for f in [ex.submit(call, [{"role": "user", "content": p}], 320) for p in code_prompts]]
wall_c4 = time.perf_counter() - t0
tot_code = sum(r["pred_n"] for r in res)
print("code_c4:", {"wall_s": round(wall_c4, 3), "total_tok": tot_code, "agg_e2e_tps": round(tot_code / wall_c4, 1), "avg_stream_tps": round(sum(r["decode_tps"] for r in res) / len(res), 1)}, flush=True)

png_b64 = make_test_png()
print(
    "vision_512:",
    call(
        [{
            "role": "user",
            "content": [
                {"type": "image_url", "image_url": {"url": f"data:image/png;base64,{png_b64}"}},
                {"type": "text", "text": "Describe the geometric layout and colors in this image in 2 concise sentences."},
            ],
        }],
        96,
    ),
    flush=True,
)
