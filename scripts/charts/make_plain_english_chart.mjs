#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.resolve(__dirname, '../../docs/images');
fs.mkdirSync(OUT_DIR, { recursive: true });

function buildPlainEnglishChart() {
  const W = 1600, H = 980;
  const barX = 420;
  const barMaxW = 790;
  const maxSec = 10.5;
  const scale = (s) => (s / maxSec) * barMaxW;

  const groups = [
    {
      heading: '1 Image (1 person sends 1 screenshot)',
      yStart: 245,
      rows: [
        {
          title: 'Thinking OFF',
          sub: 'Fast direct answer (~85 words / 111 tok)',
          readS: 0.57,
          writeS: 0.55,
          totalS: 1.12,
          perImg: '~85 words (~111 tok)',
          writeColor: '#16a34a',
          badgeBg: '#dcfce7',
          badgeFg: '#15803d',
          badge: 'FASTEST',
        },
        {
          title: 'Thinking ON',
          sub: 'Thinks step-by-step first (~400 words / 530 tok)',
          readS: 0.55,
          writeS: 2.43,
          totalS: 2.98,
          perImg: '~400 words (~530 tok)',
          writeColor: '#f59e0b',
          badgeBg: '#fef3c7',
          badgeFg: '#b45309',
          badge: '+1.86 s for thinking',
        },
      ],
    },
    {
      heading: '4 Images at the Same Time (4 parallel requests)',
      yStart: 525,
      rows: [
        {
          title: 'Thinking OFF',
          sub: '4 direct answers (~310 words total / 406 tok)',
          readS: 2.25,
          writeS: 1.34,
          totalS: 3.59,
          perImg: '0.90 s per image',
          writeColor: '#16a34a',
          badgeBg: '#dcfce7',
          badgeFg: '#15803d',
          badge: '4 replies in 3.6 s',
        },
        {
          title: 'Thinking ON',
          sub: '4 full step-by-step answers (~1,600 words / 2,100 tok)',
          readS: 2.21,
          writeS: 7.54,
          totalS: 9.75,
          perImg: '2.44 s per image',
          writeColor: '#f59e0b',
          badgeBg: '#fef3c7',
          badgeFg: '#b45309',
          badge: '4.2× more text written',
        },
      ],
    },
  ];

  const ticks = [0, 2, 4, 6, 8, 10];
  const axisY = 794;
  const axisLabelsSvg = ticks
    .map((t) => {
      const x = barX + scale(t);
      return `<text x="${x.toFixed(1)}" y="${axisY}" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="16" font-weight="600" fill="#64748b">${t} s</text>`;
    })
    .join('');

  const sectionsSvg = groups
    .map((g) => {
      const innerGridTop = g.yStart + 36;
      const innerGridBottom = g.yStart + 216;
      const innerGrid = ticks
        .map((t) => {
          const x = barX + scale(t);
          return `<line x1="${x.toFixed(1)}" y1="${innerGridTop}" x2="${x.toFixed(1)}" y2="${innerGridBottom}" stroke="${t === 0 ? '#94a3b8' : '#e2e8f0'}" stroke-width="${t === 0 ? 2 : 1.5}" stroke-dasharray="${t === 0 ? '' : '4 4'}"/>`;
        })
        .join('');

      const rowsHtml = g.rows
        .map((r, i) => {
          const y = g.yStart + 44 + i * 102;
          const readW = scale(r.readS);
          const writeW = scale(r.writeS);
          const endX = barX + readW + writeW;
          const readLabel = readW >= 95 ? `${r.readS.toFixed(2)}s look` : '';
          const writeLabel = writeW >= 90 ? `${r.writeS.toFixed(2)}s write` : '';
          return `
            <text x="${barX - 22}" y="${y + 24}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="22" font-weight="700" fill="#0f172a">${r.title}</text>
            <text x="${barX - 22}" y="${y + 48}" text-anchor="end" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" fill="#64748b">${r.sub}</text>

            <!-- Step 1: Read image(s) -->
            <rect x="${barX}" y="${y + 4}" width="${readW.toFixed(1)}" height="48" rx="6" fill="#2563eb"/>
            ${readLabel ? `<text x="${(barX + readW / 2).toFixed(1)}" y="${y + 34}" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="15" font-weight="700" fill="#ffffff">${readLabel}</text>` : ''}

            <!-- Step 2: Write text -->
            <rect x="${(barX + readW + 3).toFixed(1)}" y="${y + 4}" width="${Math.max(4, writeW - 3).toFixed(1)}" height="48" rx="6" fill="${r.writeColor}"/>
            ${writeLabel ? `<text x="${(barX + readW + writeW / 2).toFixed(1)}" y="${y + 34}" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="15" font-weight="700" fill="#ffffff">${writeLabel}</text>` : ''}

            <!-- Total on right -->
            <text x="${(endX + 16).toFixed(1)}" y="${y + 25}" font-family="DejaVu Sans,Arial,sans-serif" font-size="24" font-weight="800" fill="#0f172a">${r.totalS.toFixed(2)} s total</text>
            <text x="${(endX + 16).toFixed(1)}" y="${y + 48}" font-family="DejaVu Sans,Arial,sans-serif" font-size="14" font-weight="600" fill="#475569">${r.readS.toFixed(2)}s look + ${r.writeS.toFixed(2)}s write · ${r.perImg}</text>
          `;
        })
        .join('');

      return `
        <rect x="44" y="${g.yStart - 16}" width="1512" height="248" rx="14" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1.5"/>
        <text x="68" y="${g.yStart + 18}" font-family="DejaVu Sans,Arial,sans-serif" font-size="21" font-weight="700" fill="#0f172a">${g.heading}</text>
        ${innerGrid}
        ${rowsHtml}
      `;
    })
    .join('');

  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t d">
  <title id="t">Plain-English Vision Speed on RTX PRO 4000 Blackwell SFF (70 W): 1 Image vs 4 Images</title>
  <desc id="d">Simple breakdown of how long the 70 W RTX PRO 4000 Blackwell SFF takes to look at 1 or 4 720p images and write the answer with Thinking OFF versus Thinking ON.</desc>
  <rect width="${W}" height="${H}" fill="#ffffff"/>

  <!-- Header -->
  <text x="52" y="68" font-family="DejaVu Sans,Arial,sans-serif" font-size="38" font-weight="800" fill="#0f172a">Vision Speed in Plain English — 70 W RTX PRO 4000 SFF</text>
  <text x="52" y="106" font-family="DejaVu Sans,Arial,sans-serif" font-size="20" fill="#475569">How long you actually wait for 1 image or 4 images at once (unseen 1280×720 screenshots, 100% accurate)</text>

  <!-- Legend -->
  <rect x="52" y="132" width="1496" height="58" rx="10" fill="#f1f5f9"/>
  <rect x="76" y="149" width="24" height="24" rx="5" fill="#2563eb"/>
  <text x="112" y="167" font-family="DejaVu Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#0f172a">Step 1: Looking at the image (~0.56 s per image)</text>

  <rect x="590" y="149" width="24" height="24" rx="5" fill="#16a34a"/>
  <text x="626" y="167" font-family="DejaVu Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#0f172a">Step 2: Writing (Thinking OFF)</text>

  <rect x="975" y="149" width="24" height="24" rx="5" fill="#f59e0b"/>
  <text x="1011" y="167" font-family="DejaVu Sans,Arial,sans-serif" font-size="17" font-weight="700" fill="#0f172a">Step 2: Thinking + Writing (Thinking ON)</text>

  <!-- Sections & axis -->
  ${sectionsSvg}
  ${axisLabelsSvg}

  <text x="${barX + barMaxW / 2}" y="${axisY + 30}" text-anchor="middle" font-family="DejaVu Sans,Arial,sans-serif" font-size="16" font-weight="700" fill="#475569">Total wait time from sending request to final answer (seconds — lower is faster)</text>

  <!-- Bottom plain-English takeaway box -->
  <rect x="44" y="848" width="1512" height="96" rx="12" fill="#eff6ff" stroke="#bfdbfe" stroke-width="1.5"/>
  <text x="72" y="885" font-family="DejaVu Sans,Arial,sans-serif" font-size="19" font-weight="700" fill="#1e3a8a">TL;DR — The simple rule of thumb:</text>
  <text x="72" y="918" font-family="DejaVu Sans,Arial,sans-serif" font-size="17" fill="#1e40af">• Looking at each 720p image ALWAYS takes ~0.56 s.  • Thinking OFF ≈ ~1 s for 1 image, ~3.6 s for 4 images.  • Thinking ON writes ~5× more text → ~3 s for 1 image, ~9.8 s for 4 images.</text>
</svg>`;

  const svgPath = path.join(OUT_DIR, 'ghost-rtx4000-vision-plain-english-20261207.svg');
  const pngPath = svgPath.replace(/\.svg$/, '.png');
  fs.writeFileSync(svgPath, svg);
  execFileSync('rsvg-convert', ['-w', '1600', '-h', '980', svgPath, '-o', pngPath]);
  console.log('Rendered', path.basename(svgPath), '->', path.basename(pngPath));
}

buildPlainEnglishChart();
