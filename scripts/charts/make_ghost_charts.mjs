#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../../docs/images');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ============================================================================
// Chart 1: RTX PRO 4000 Blackwell SFF (70 W) Text, Batch & Power Efficiency
// ============================================================================
function buildTextAndEfficiencyChart() {
  const W = 1600, H = 1080;
  const barX = 430;
  const barMaxW = 920;
  const maxVal = 450;
  const scale = (v) => (v / maxVal) * barMaxW;

  const rows = [
    { label: 'Prose decode (c1)', sub: '256 tok · temp 0 · thinking OFF · 2.6 tok/s/W', val: 182.2, note: '168.3 E2E · 1.52 s wall', color: '#2563eb' },
    { label: '4-way prose batch (c4)', sub: '1,024 tok agg · 69.9 tok/s/stream · 3.6 tok/s/W', val: 254.4, note: '4.02 s wall', color: '#0284c7' },
    { label: 'Code generation (c1)', sub: '320 tok Python LRU · 72% DF2 acc · 3.7 tok/s/W', val: 261.9, note: '236.0 E2E · 1.36 s wall', color: '#0891b2' },
    { label: 'Structured JSON (c1)', sub: '320 tok telemetry array · 3.8 tok/s/W', val: 265.8, note: '235.0 E2E · 1.36 s wall', color: '#0d9488' },
    { label: '4-way code batch (c4)', sub: '1,280 tok agg · 89.1 tok/s/stream · 4.4 tok/s/W', val: 307.1, note: '4.17 s wall', color: '#16a34a' },
    { label: 'Real-file edit (c1)', sub: '2,070 tok script · 99% DF2 acc · 5.6 tok/s/W', val: 393.3, note: '356.3 E2E · 5.81 s wall', color: '#15803d' },
  ];

  const ticks = [0, 50, 100, 150, 200, 250, 300, 350, 400, 450];
  const gridTop = 192;
  const gridBottom = 745;
  const gridSvg = ticks.map((t) => {
    const x = barX + scale(t);
    return `
      <line x1="${x.toFixed(1)}" y1="${gridTop}" x2="${x.toFixed(1)}" y2="${gridBottom}" stroke="${t === 0 ? '#cbd5e1' : '#eef2f6'}" stroke-width="${t === 0 ? 2 : 1.5}"/>
      <text x="${x.toFixed(1)}" y="${gridBottom + 24}" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="15" fill="#64748b">${t}</text>
    `;
  }).join('');

  const rowsSvg = rows.map((r, i) => {
    const y = 208 + i * 88;
    const w = scale(r.val);
    const tx = barX + w + 14;
    return `
      <text x="${barX - 20}" y="${y + 22}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="20" font-weight="700" fill="#0f172a">${r.label}</text>
      <text x="${barX - 20}" y="${y + 44}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">${r.sub}</text>
      <rect x="${barX}" y="${y + 4}" width="${w.toFixed(1)}" height="42" rx="6" fill="${r.color}"/>
      <text x="${tx.toFixed(1)}" y="${y + 26}" font-family="DejaVu Sans,Arial,sans-serif" font-size="21" font-weight="700" fill="#0f172a">${r.val.toFixed(1)} tok/s</text>
      <text x="${tx.toFixed(1)}" y="${y + 44}" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">${r.note}</text>
    `;
  }).join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">RTX PRO 4000 Blackwell SFF (70 W) — Qwen4-35B-A3B Speed and Power Efficiency</title>
  <desc id="d">Single-slot 70 W RTX PRO 4000 Blackwell SFF runs Qwen4-35B-A3B-UNCENSORED-NVFP4 + DFlash2 at 182 to 393 tok/s, 307 tok/s 4-way code batch (4.4 tok/s/W), and 4,710 tok/s cold prefill with all 10,240 experts resident.</desc>
  <rect width="${W}" height="${H}" fill="#ffffff"/>

  <text x="60" y="70" font-family="DejaVu Sans,Arial,sans-serif" font-size="37" font-weight="700" fill="#0f172a">RTX PRO 4000 Blackwell SFF (70 W): Qwen4-35B-A3B NVFP4</text>
  <text x="60" y="112" font-family="DejaVu Sans,Arial,sans-serif" font-size="20" fill="#475569">dealignai/Qwen4-35B-A3B-UNCENSORED-NVFP4 + DFlash2 · Basalt 63b439c9 (sm_120) · 24 GB VRAM · 70 W SFF TDP</text>
  <text x="60" y="144" font-family="DejaVu Sans,Arial,sans-serif" font-size="17" fill="#64748b">10,240/10,240 experts 100% VRAM resident (21.2 GiB used, 2.3 GiB free) · elastic int8 KV · dynamic BF16 vision · loads in 11.2 s</text>

  ${gridSvg}
  ${rowsSvg}

  <text x="${barX + barMaxW / 2}" y="${gridBottom + 52}" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="15" font-weight="600" fill="#475569">Throughput (tokens / sec — decode for c1, aggregate end-to-end for c4)</text>

  <!-- Multi-Card Comparison Strip -->
  <rect x="60" y="832" width="1480" height="196" rx="14" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="88" y="868" font-family="DejaVu Sans,Arial,sans-serif" font-size="18" font-weight="700" fill="#0f172a">Qwen4-35B-A3B Single-GPU Comparison — Power Efficiency &amp; Prefill (Same Prompts)</text>

  <rect x="88" y="888" width="335" height="118" rx="10" fill="#ffffff" stroke="#16a34a" stroke-width="2"/>
  <text x="108" y="916" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" font-weight="700" fill="#15803d">RTX PRO 4000 SFF · 24 GB (70 W)</text>
  <text x="108" y="952" font-family="DejaVu Sans,Arial,sans-serif" font-size="26" font-weight="700" fill="#15803d">4.4 tok/s/W · 4,710 pp</text>
  <text x="108" y="982" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#475569">262 code · 307 c4 · 393 edit · 67 pp/W</text>

  <rect x="448" y="888" width="335" height="118" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="468" y="916" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" font-weight="700" fill="#475569">RTX 5090 · 32 GB (400 W cap)</text>
  <text x="468" y="952" font-family="DejaVu Sans,Arial,sans-serif" font-size="26" font-weight="700" fill="#0f172a">2.6 tok/s/W · 12,017 pp</text>
  <text x="468" y="982" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#475569">793 code · 1,053 c4 · 1,283 edit · 30 pp/W</text>

  <rect x="808" y="888" width="335" height="118" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="828" y="916" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" font-weight="700" fill="#475569">Radeon AI PRO R9700 · 32 GB (210 W)</text>
  <text x="828" y="952" font-family="DejaVu Sans,Arial,sans-serif" font-size="26" font-weight="700" fill="#0f172a">3.3 tok/s/W · 9,330 pp</text>
  <text x="828" y="982" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#475569">194 c1 · 687 c8 agg · 44 pp/W</text>

  <rect x="1168" y="888" width="344" height="118" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="1188" y="916" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" font-weight="700" fill="#475569">RTX 3090 · 24 GB (280 W cap)</text>
  <text x="1188" y="952" font-family="DejaVu Sans,Arial,sans-serif" font-size="26" font-weight="700" fill="#0f172a">1.4 tok/s/W · 2,948 pp</text>
  <text x="1188" y="982" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#475569">392 code · 815 edit · 11 pp/W (4.8G free)</text>
</svg>`;

  const svgPath = path.join(OUT_DIR, 'ghost-rtx4000-text-and-efficiency-20261207.svg');
  fs.writeFileSync(svgPath, svg);
  return svgPath;
}

// ============================================================================
// Chart 2: Dedicated Vision (Thinking ON) — 1/2/4/8 Concurrent & Multi-Image
// ============================================================================
function buildVisionChart() {
  const W = 1600, H = 1080;

  const conc = [
    { n: '1 img', wall: 2.98, prefill: 0.55, per: 239.8, agg: 178.0, tok: 530, acc: '1/1', color: '#2563eb' },
    { n: '2 imgs', wall: 5.54, prefill: 0.56, per: 122.5, agg: 172.1, tok: 954, acc: '2/2', color: '#0284c7' },
    { n: '4 imgs', wall: 9.75, prefill: 0.55, per: 74.3, agg: 215.5, tok: 2100, acc: '4/4', color: '#0d9488' },
    { n: '8 imgs', wall: 16.21, prefill: 0.56, per: 45.4, agg: 255.3, tok: 4139, acc: '8/8', color: '#16a34a' },
  ];

  const multi = [
    { n: '1 img', ptok: 954, wall: 2.35, prefill: 0.57, dec: 234.1, out: 369, acc: '1/1', color: '#2563eb' },
    { n: '2 imgs', ptok: 1836, wall: 3.33, prefill: 0.98, dec: 271.7, out: 543, acc: '2/2', color: '#0284c7' },
    { n: '4 imgs', ptok: 3600, wall: 4.80, prefill: 1.82, dec: 252.9, out: 589, acc: '4/4', color: '#0d9488' },
    { n: '8 imgs', ptok: 7128, wall: 8.39, prefill: 3.53, dec: 268.2, out: 975, acc: '8/8', color: '#16a34a' },
  ];

  const leftX = 60, panelW = 720, rightX = 820;
  const maxWallA = 18.5;
  const maxTpsB = 300;

  const panelARows = conc.map((d, i) => {
    const y = 278 + i * 74;
    const bx = leftX + 115;
    const bw = 390;
    const wallW = (d.wall / maxWallA) * bw;
    const preW = Math.max(8, (d.prefill / maxWallA) * bw);
    const perImg = (d.wall / parseInt(d.n, 10)).toFixed(2);
    return `
      <text x="${bx - 14}" y="${y + 27}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#1e293b">${d.n}</text>
      <rect x="${bx}" y="${y + 4}" width="${wallW.toFixed(1)}" height="36" rx="6" fill="${d.color}" opacity="0.28"/>
      <rect x="${bx}" y="${y + 4}" width="${preW.toFixed(1)}" height="36" rx="6" fill="${d.color}"/>
      <text x="${(bx + wallW + 12).toFixed(1)}" y="${y + 23}" font-family="DejaVu Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#0f172a">${d.wall.toFixed(2)} s wall</text>
      <text x="${(bx + wallW + 12).toFixed(1)}" y="${y + 41}" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">${perImg} s/img · ${d.acc} exact</text>
    `;
  }).join('');

  const panelBRows = conc.map((d, i) => {
    const y = 278 + i * 74;
    const bx = rightX + 115;
    const bw = 390;
    const aggW = (d.agg / maxTpsB) * bw;
    return `
      <text x="${bx - 14}" y="${y + 27}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#1e293b">${d.n}</text>
      <rect x="${bx}" y="${y + 4}" width="${aggW.toFixed(1)}" height="36" rx="6" fill="${d.color}"/>
      <text x="${(bx + aggW + 12).toFixed(1)}" y="${y + 23}" font-family="DejaVu Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#0f172a">${d.agg.toFixed(1)} tok/s</text>
      <text x="${(bx + aggW + 12).toFixed(1)}" y="${y + 41}" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">${d.per.toFixed(1)}/stream · ${d.tok.toLocaleString('en-US')} tok</text>
    `;
  }).join('');

  const maxWallC = 9.5;
  const panelCRows = multi.map((d, i) => {
    const y = 700 + i * 68;
    const bx = 330;
    const bw = 700;
    const wallW = (d.wall / maxWallC) * bw;
    const preW = (d.prefill / maxWallC) * bw;
    return `
      <text x="${bx - 20}" y="${y + 22}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#1e293b">${d.n} in 1 prompt</text>
      <text x="${bx - 20}" y="${y + 41}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">${d.ptok.toLocaleString('en-US')} prompt tok</text>
      <rect x="${bx}" y="${y + 4}" width="${wallW.toFixed(1)}" height="36" rx="6" fill="${d.color}" opacity="0.28"/>
      <rect x="${bx}" y="${y + 4}" width="${preW.toFixed(1)}" height="36" rx="6" fill="${d.color}"/>
      <text x="${(bx + wallW + 16).toFixed(1)}" y="${y + 23}" font-family="DejaVu Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#0f172a">${d.wall.toFixed(2)} s total  (ViT+prefill ${d.prefill.toFixed(2)} s)</text>
      <text x="${(bx + wallW + 16).toFixed(1)}" y="${y + 41}" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#475569">${d.dec.toFixed(1)} tok/s decode · ${d.out} tok incl. thinking · ${d.acc} exact</text>
    `;
  }).join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">RTX PRO 4000 Blackwell SFF Dedicated Vision (Thinking ON) — 1/2/4/8 Images</title>
  <desc id="d">Eight simultaneous 1280x720 PNG vision requests with thinking ON complete in 16.21 seconds (2.03 s/img, 255.3 tok/s agg, 4,139 tokens) with 100 percent exact accuracy across all 39 images tested.</desc>
  <rect width="${W}" height="${H}" fill="#ffffff"/>

  <text x="60" y="70" font-family="DejaVu Sans,Arial,sans-serif" font-size="37" font-weight="700" fill="#0f172a">Dedicated Vision on 70 W SFF (Thinking ON): 1 / 2 / 4 / 8 Images</text>
  <text x="60" y="112" font-family="DejaVu Sans,Arial,sans-serif" font-size="20" fill="#475569">RTX PRO 4000 Blackwell SFF (24 GB, 8×65K int8 KV slots) · Basalt 63b439c9 + DFlash2 · 31 unseen 1280×720 PNGs (cache=0)</text>
  <text x="60" y="144" font-family="DejaVu Sans,Arial,sans-serif" font-size="17" fill="#64748b">Every image verified on 6 fields (Station ID, Color, Status, Temp, Peak Bar, Peak %) · Thinking ON populated 100% · 39/39 exact · Thinking OFF ref: 1.12 s (c1) / 6.81 s (c8)</text>

  <!-- Panel A -->
  <rect x="${leftX}" y="182" width="${panelW}" height="408" rx="14" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="${leftX + 28}" y="220" font-family="DejaVu Sans,Arial,sans-serif" font-size="22" font-weight="700" fill="#0f172a">A. Concurrent Vision (Thinking ON) — Latency</text>
  <text x="${leftX + 28}" y="246" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">Solid = ViT+prefill (~0.56 s) · Faded = total wall incl. ~517 reasoning+reply tokens</text>
  ${panelARows}

  <!-- Panel B -->
  <rect x="${rightX}" y="182" width="${panelW}" height="408" rx="14" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="${rightX + 28}" y="220" font-family="DejaVu Sans,Arial,sans-serif" font-size="22" font-weight="700" fill="#0f172a">B. Concurrent Vision (Thinking ON) — Throughput</text>
  <text x="${rightX + 28}" y="246" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">Aggregate end-to-end tok/s (incl. ViT encode + network RTT) · DFlash2 55–74.7% acc</text>
  ${panelBRows}

  <!-- Panel C -->
  <rect x="60" y="616" width="1480" height="378" rx="14" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
  <text x="88" y="654" font-family="DejaVu Sans,Arial,sans-serif" font-size="22" font-weight="700" fill="#0f172a">C. Multi-Image Single Prompt (Thinking ON · 1 / 2 / 4 / 8 unseen 720p PNGs)</text>
  <text x="88" y="680" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">Solid = ViT + prefill (~441 ms/image at 8 imgs) · Faded = total wall time incl. reasoning + structured output · 234–272 tok/s decode</text>
  ${panelCRows}

  <text x="60" y="1038" font-family="DejaVu Sans,Arial,sans-serif" font-size="16" fill="#64748b">Measured 2026-12-07 on RTX PRO 4000 Blackwell SFF (24 GB, 70 W TDP, 8×65K int8 KV slots, 22.2 / 24.5 GiB VRAM) · Qwen4-35B-A3B-UNCENSORED-NVFP4 + DFlash2</text>
</svg>`;

  const svgPath = path.join(OUT_DIR, 'ghost-rtx4000-vision-thinking-on-20261207.svg');
  fs.writeFileSync(svgPath, svg);
  return svgPath;
}

const svgs = [buildTextAndEfficiencyChart(), buildVisionChart()];
for (const svgPath of svgs) {
  const pngPath = svgPath.replace(/\.svg$/, '.png');
  execFileSync('rsvg-convert', ['-w', '1600', '-h', '1080', svgPath, '-o', pngPath]);
  console.log('Rendered', path.basename(svgPath), '->', path.basename(pngPath));
}
