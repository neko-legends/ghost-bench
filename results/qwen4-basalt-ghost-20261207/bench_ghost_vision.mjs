#!/usr/bin/env node
/**
 * 1 / 2 / 4 / 8 concurrent & multi-image vision benchmark harness (Thinking ON & OFF).
 *
 * Generates 31 deterministic, unseen 1280x720 telemetry PNG cards on demand via
 * rsvg-convert (if not already present in IMG_DIR), sends them with cache=0
 * (unique per-request prompt prefixes), and grades 6 exact visual fields per image.
 *
 * Environment variables:
 *   BASALT_URL   - Chat completions endpoint (default: http://127.0.0.1:8003/v1/chat/completions)
 *   BASALT_MODEL - Model ID (default: qwen4-35b-a3b-uncensored-nvfp4)
 *   IMG_DIR      - Directory for generated 720p PNG test cards (default: ./bench_images)
 *   OUT_JSON     - Output JSON path (default: ./ghost_vision_results.json)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const BASE_URL = process.env.BASALT_URL || 'http://127.0.0.1:8003/v1/chat/completions';
const MODEL = process.env.BASALT_MODEL || 'qwen4-35b-a3b-uncensored-nvfp4';
const IMG_DIR = path.resolve(process.env.IMG_DIR || './bench_images');
const OUT_JSON = path.resolve(process.env.OUT_JSON || './ghost_vision_results.json');

const PALETTES = [
  { name: 'Crimson', hex: '#c0392b' },
  { name: 'Cobalt', hex: '#1f618d' },
  { name: 'Emerald', hex: '#1e8449' },
  { name: 'Amber', hex: '#d68910' },
  { name: 'Violet', hex: '#6c3483' },
  { name: 'Teal', hex: '#117864' },
  { name: 'Coral', hex: '#d35400' },
  { name: 'Indigo', hex: '#283593' },
];
const STATUSES = ['NOMINAL', 'WARNING', 'CRITICAL', 'STANDBY', 'DEGRADED', 'OPTIMAL', 'THROTTLED', 'RECOVERY'];
const BAR_LABELS = ['Alpha', 'Beta', 'Gamma', 'Delta'];

function buildCardSpec(idx) {
  const pal = PALETTES[idx % PALETTES.length];
  const code = `ST-${1000 + ((idx * 1733 + 4821) % 8999)}`;
  const status = STATUSES[(idx * 3 + 1) % STATUSES.length];
  const temp = (31.4 + ((idx * 13.7) % 58.2)).toFixed(1);
  const bars = [
    22 + ((idx * 19 + 11) % 65),
    22 + ((idx * 29 + 37) % 65),
    22 + ((idx * 41 + 53) % 65),
    22 + ((idx * 59 + 17) % 65),
  ];
  const maxIdx = idx % 4;
  bars[maxIdx] = Math.max(...bars) + 9;
  if (bars[maxIdx] > 98) {
    for (let i = 0; i < 4; i++) bars[i] = Math.max(15, bars[i] - 12);
    bars[maxIdx] = 94;
  }
  return {
    idx,
    pal,
    bars,
    maxIdx,
    truth: { code, color: pal.name, status, temp, peakBar: BAR_LABELS[maxIdx], peakPct: bars[maxIdx] },
  };
}

function ensureCardPng(spec) {
  fs.mkdirSync(IMG_DIR, { recursive: true });
  const pngPath = path.join(IMG_DIR, `card_${spec.idx}.png`);
  if (fs.existsSync(pngPath)) return pngPath;

  const { pal, bars, truth } = spec;
  const barSvg = bars
    .map((pct, i) => {
      const y = 310 + i * 86;
      const w = Math.round((pct / 100) * 680);
      return `
        <text x="110" y="${y + 34}" font-family="DejaVu Sans,Arial,sans-serif" font-size="28" font-weight="700" fill="#1e293b">${BAR_LABELS[i]}</text>
        <rect x="250" y="${y}" width="680" height="48" rx="8" fill="#e2e8f0"/>
        <rect x="250" y="${y}" width="${w}" height="48" rx="8" fill="${pal.hex}"/>
        <text x="955" y="${y + 34}" font-family="DejaVu Sans,Arial,sans-serif" font-size="28" font-weight="700" fill="#0f172a">${pct}%</text>
      `;
    })
    .join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <rect width="1280" height="720" fill="#f8fafc"/>
  <rect x="0" y="0" width="1280" height="128" fill="${pal.hex}"/>
  <text x="64" y="74" font-family="DejaVu Sans,Arial,sans-serif" font-size="44" font-weight="700" fill="#ffffff">TELEMETRY STATION ${truth.code}</text>
  <text x="64" y="108" font-family="DejaVu Sans,Arial,sans-serif" font-size="22" fill="#f1f5f9">Banner Theme: ${truth.color} · Live Diagnostic Snapshot #${spec.idx}</text>
  <rect x="920" y="34" width="296" height="60" rx="10" fill="#ffffff"/>
  <text x="1068" y="75" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="30" font-weight="700" fill="${pal.hex}">${truth.status}</text>

  <rect x="64" y="164" width="1152" height="104" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  <text x="100" y="226" font-family="DejaVu Sans,Arial,sans-serif" font-size="32" font-weight="700" fill="#0f172a">Core Temperature: ${truth.temp} °C</text>
  <text x="720" y="226" font-family="DejaVu Sans,Arial,sans-serif" font-size="26" fill="#475569">Banner Color: ${truth.color}</text>

  <rect x="64" y="286" width="1152" height="390" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
  ${barSvg}
</svg>`;

  const svgPath = path.join(IMG_DIR, `card_${spec.idx}.svg`);
  fs.writeFileSync(svgPath, svg);
  execFileSync('rsvg-convert', ['-w', '1280', '-h', '720', svgPath, '-o', pngPath]);
  return pngPath;
}

function loadImage(idx) {
  const spec = buildCardSpec(idx);
  const pngPath = ensureCardPng(spec);
  const b64 = fs.readFileSync(pngPath).toString('base64');
  return {
    idx,
    dataUrl: `data:image/png;base64,${b64}`,
    truth: spec.truth,
  };
}

async function callChat(payload) {
  const t0 = performance.now();
  const res = await fetch(BASE_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const wallMs = performance.now() - t0;
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return { wallMs, data };
}

function checkVisionAccuracy(text, truth) {
  const norm = (text || '').toUpperCase();
  const checks = {
    code: norm.includes(truth.code.toUpperCase()),
    status: norm.includes(truth.status.toUpperCase()),
    temp: norm.includes(truth.temp),
    peakBar: norm.includes(truth.peakBar.toUpperCase()),
    peakPct: norm.includes(String(truth.peakPct)),
    color: norm.includes(truth.color.toUpperCase()),
  };
  return { passed: Object.values(checks).every(Boolean), checks };
}

async function runConcurrentVision(images, label, thinking) {
  const reqs = images.map((img, i) => ({
    img,
    payload: {
      model: MODEL,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: img.dataUrl } },
            {
              type: 'text',
              text: `[GhostVis-${thinking ? 'thinkON' : 'thinkOFF'}-${label}-${i}] Read this telemetry image and reply with: Station ID, Banner Color, Status Badge, Core Temperature, Peak Channel name & percentage, and a concise 2-sentence visual description.`,
            },
          ],
        },
      ],
      max_tokens: thinking ? 1024 : 180,
      temperature: 0,
      chat_template_kwargs: { enable_thinking: thinking },
    },
  }));

  const t0 = performance.now();
  const results = await Promise.all(
    reqs.map(async ({ img, payload }) => {
      const res = await callChat(payload);
      const msg = res.data.choices?.[0]?.message || {};
      const content = msg.content || '';
      const reasoning = msg.reasoning_content || msg.reasoning || '';
      const acc = checkVisionAccuracy(content, img.truth);
      return { img, res, content, reasoning, acc };
    })
  );
  const totalWallMs = performance.now() - t0;

  let sumPred = 0, sumPrompt = 0, sumCache = 0, sumDraft = 0, sumAcc = 0, exactPass = 0, hasThink = 0;
  const promptMsList = [], perStreamTps = [];
  const failures = [];
  for (const item of results) {
    const tm = item.res.data.timings || {};
    const u = item.res.data.usage || {};
    const pred = tm.predicted_n ?? u.completion_tokens ?? 0;
    const prm = tm.prompt_n ?? u.prompt_tokens ?? 0;
    sumPred += pred;
    sumPrompt += prm;
    sumCache += tm.cache_n ?? 0;
    sumDraft += tm.draft_n ?? 0;
    sumAcc += tm.draft_n_accepted ?? 0;
    promptMsList.push(tm.prompt_ms ?? 0);
    perStreamTps.push(tm.predicted_per_second ?? (pred / (item.res.wallMs / 1000)));
    if (item.reasoning.length > 0) hasThink++;
    if (item.acc.passed) exactPass++;
    else failures.push({ idx: item.img.idx, truth: item.img.truth, checks: item.acc.checks, snippet: item.content.slice(0, 180) });
  }

  return {
    label,
    thinking,
    concurrency: images.length,
    totalWallMs: +totalWallMs.toFixed(1),
    avgPromptMs: +(promptMsList.reduce((a, b) => a + b, 0) / promptMsList.length).toFixed(1),
    maxPromptMs: +Math.max(...promptMsList).toFixed(1),
    avgPerStreamTps: +(perStreamTps.reduce((a, b) => a + b, 0) / perStreamTps.length).toFixed(1),
    aggEndToEndTps: +(sumPred / (totalWallMs / 1000)).toFixed(1),
    promptTokensPerImg: Math.round(sumPrompt / images.length),
    cacheTokens: sumCache,
    totalPredTokens: sumPred,
    avgPredTokens: Math.round(sumPred / images.length),
    thinkPopulated: `${hasThink}/${images.length}`,
    draftAcceptPct: sumDraft > 0 ? +((sumAcc / sumDraft) * 100).toFixed(1) : 0,
    accuracy: `${exactPass}/${images.length}`,
    failures,
  };
}

async function runMultiImage(images, thinking) {
  const content = images.map((img) => ({ type: 'image_url', image_url: { url: img.dataUrl } }));
  content.push({
    type: 'text',
    text: `[GhostMulti-${thinking ? 'thinkON' : 'thinkOFF'}-${images.length}] You are given ${images.length} telemetry cards in order (1 to ${images.length}). For EACH card, output one line: "#N | Station ID | Banner Color | Status | Core Temp | Peak Channel (%)".`,
  });
  const { wallMs, data } = await callChat({
    model: MODEL,
    messages: [{ role: 'user', content }],
    max_tokens: thinking ? 1536 : 320,
    temperature: 0,
    chat_template_kwargs: { enable_thinking: thinking },
  });
  const msg = data.choices?.[0]?.message || {};
  const text = msg.content || '';
  const reasoning = msg.reasoning_content || msg.reasoning || '';
  let exactPass = 0;
  for (const img of images) {
    if (checkVisionAccuracy(text, img.truth).passed) exactPass++;
  }
  const tm = data.timings || {};
  const u = data.usage || {};
  const pred = tm.predicted_n ?? u.completion_tokens ?? 0;
  return {
    numImages: images.length,
    thinking,
    promptTokens: tm.prompt_n ?? u.prompt_tokens ?? 0,
    cacheTokens: tm.cache_n ?? 0,
    promptMs: +(tm.prompt_ms ?? 0).toFixed(1),
    wallMs: +wallMs.toFixed(1),
    decodeTps: +(tm.predicted_per_second ?? 0).toFixed(1),
    predTokens: pred,
    hasThinking: reasoning.length > 0,
    accuracy: `${exactPass}/${images.length}`,
  };
}

async function main() {
  const images = Array.from({ length: 31 }, (_, i) => loadImage(i));

  console.log('=== VISION WARMUP (THINKING ON, 1 img) ===');
  const warmup = await runConcurrentVision([images[0]], 'warmup', true);
  console.log(JSON.stringify(warmup));

  console.log('\n=== CONCURRENT VISION (THINKING ON, 1/2/4/8 unseen 720p PNGs) ===');
  const concThinkOn = [];
  let cursor = 1;
  for (const c of [1, 2, 4, 8]) {
    const r = await runConcurrentVision(images.slice(cursor, cursor + c), `c${c}`, true);
    cursor += c;
    concThinkOn.push(r);
    console.log(JSON.stringify(r));
  }

  console.log('\n=== MULTI-IMAGE SINGLE PROMPT (THINKING ON, 1/2/4/8 unseen 720p PNGs) ===');
  const multiThinkOn = [];
  for (const n of [1, 2, 4, 8]) {
    const r = await runMultiImage(images.slice(cursor, cursor + n), true);
    cursor += n;
    multiThinkOn.push(r);
    console.log(JSON.stringify(r));
  }

  console.log('\n=== CONCURRENT VISION (THINKING OFF ref, c1 & c8) ===');
  const concThinkOff = [];
  concThinkOff.push(await runConcurrentVision([images[1]], 'off-c1', false));
  console.log(JSON.stringify(concThinkOff[0]));
  concThinkOff.push(await runConcurrentVision(images.slice(8, 16), 'off-c8', false));
  console.log(JSON.stringify(concThinkOff[1]));

  fs.writeFileSync(OUT_JSON, JSON.stringify({ warmup, concThinkOn, multiThinkOn, concThinkOff }, null, 2) + '\n');
  console.log('\nSaved to', OUT_JSON);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
