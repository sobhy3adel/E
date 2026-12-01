import type { FeatureAnimKey } from '../data/products';

export interface FeatureControlState {
  shuffleSeed: number;
  sunProgress: number; // 0..1
  knobMinutes: number; // 5, 10, 15, 20, 30
  knobTheme: 'horizon' | 'classic';
  watermarkAlpha: number; // 0.1..0.5
}

const W = 1024;
const H = 664;

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawTopBar(
  ctx: CanvasRenderingContext2D,
  appName: string,
  badge: string,
  accent: string
) {
  ctx.fillStyle = '#090e1a';
  ctx.fillRect(0, 0, W, 68);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(0, 67, W, 1);

  // Accent dot + Title
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.arc(42, 34, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px Outfit, system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(appName, 64, 35);

  // Pill badge
  ctx.fillStyle = `${accent}26`;
  roundedRect(ctx, W - 260, 16, 226, 36, 18);
  ctx.fill();
  ctx.strokeStyle = `${accent}70`;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(badge, W - 147, 35);
}

function drawShuffleModels(
  ctx: CanvasRenderingContext2D,
  t: number,
  ctrl: FeatureControlState
) {
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT Exam Generator', 'SHUFFLE ENGINE · A–D', '#38bdf8');

  const phase = Math.floor(t / 1.8) + ctrl.shuffleSeed;
  const subT = Math.min(1, ((t % 1.8) / 0.45));
  const ease = 1 - Math.pow(1 - subT, 3);

  const models = ['A', 'B', 'C', 'D'] as const;
  const pool = ['Q1 · Matter', 'Q2 · Energy', 'Q3 · Plants', 'Q4 · Density'];
  const opts = ['A', 'B', 'C', 'D'];

  const cardW = 446;
  const cardH = 248;
  const startX = 48;
  const startY = 102;
  const gapX = 36;
  const gapY = 26;

  models.forEach((m, mIdx) => {
    const col = mIdx % 2;
    const row = Math.floor(mIdx / 2);
    const x = startX + col * (cardW + gapX);
    const y = startY + row * (cardH + gapY);

    // Card background
    ctx.fillStyle = '#0f172a';
    roundedRect(ctx, x, y, cardW, cardH, 18);
    ctx.fill();
    ctx.strokeStyle = mIdx === phase % 4 ? 'rgba(56,189,248,0.85)' : 'rgba(56,189,248,0.28)';
    ctx.lineWidth = mIdx === phase % 4 ? 2.5 : 1.5;
    ctx.stroke();

    // Header pill
    ctx.fillStyle = '#38bdf8';
    roundedRect(ctx, x + 20, y + 18, 126, 32, 8);
    ctx.fill();
    ctx.fillStyle = '#040914';
    ctx.font = '800 16px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`MODEL ${m}`, x + 83, y + 35);

    ctx.fillStyle = '#34d399';
    ctx.font = '700 14px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`KEY #${m} · SYNCED`, x + cardW - 22, y + 35);

    // Shuffled question rows
    for (let q = 0; q < 3; q++) {
      const qOrder = (q + phase + mIdx) % 4;
      const slideOffset = (1 - ease) * (q % 2 === 0 ? -18 : 18);
      const ry = y + 70 + q * 54;

      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      roundedRect(ctx, x + 20 + slideOffset, ry, cardW - 40, 42, 10);
      ctx.fill();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '700 16px Outfit, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${q + 1}. ${pool[qOrder]}`, x + 36 + slideOffset, ry + 22);

      const ansIdx = (qOrder + mIdx + phase) % 4;
      ctx.fillStyle = '#10b981';
      ctx.font = '700 15px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillText(`ANS: ${opts[ansIdx]} ✓`, x + cardW - 34 + slideOffset, ry + 22);
    }
  });
}

function drawSourcesPicker(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT Exam Generator', 'CURRICULUM BANK', '#38bdf8');

  const chips = [
    'ElMoasser Science',
    'School Book',
    'Concept 1.1',
    'Concept 1.2',
    'Unit 2 Assessment',
  ];

  // Top floating chips strip
  let cx = 48;
  chips.forEach((chip, i) => {
    const active = Math.floor(t * 1.4) % chips.length >= i;
    const bob = Math.sin(t * 2.8 + i * 0.8) * 5;
    const cw = i === 0 ? 205 : i === 4 ? 195 : 155;
    ctx.fillStyle = active ? 'rgba(56,189,248,0.22)' : 'rgba(255,255,255,0.05)';
    roundedRect(ctx, cx, 96 + bob, cw, 44, 12);
    ctx.fill();
    ctx.strokeStyle = active ? '#38bdf8' : 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = active ? '#e0f2fe' : '#94a3b8';
    ctx.font = '700 15px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(active ? `✓ ${chip}` : chip, cx + cw / 2, 119 + bob);
    cx += cw + 14;
  });

  // Counters Row
  const counters = [
    { label: 'Choose', target: 8, color: '#38bdf8' },
    { label: 'True / False', target: 5, color: '#34d399' },
    { label: 'Scientific Term', target: 4, color: '#fbbf24' },
  ];
  const countProgress = (Math.sin(t * 1.6) * 0.5 + 0.5) * 0.4 + 0.6;

  counters.forEach((c, idx) => {
    const bx = 48 + idx * 318;
    ctx.fillStyle = '#0e1628';
    roundedRect(ctx, bx, 174, 294, 92, 16);
    ctx.fill();
    ctx.strokeStyle = `${c.color}55`;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 15px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(c.label.toUpperCase(), bx + 22, 204);

    const val = Math.max(1, Math.round(c.target * countProgress));
    ctx.fillStyle = c.color;
    ctx.font = '800 32px "JetBrains Mono", monospace';
    ctx.fillText(`${val} Qs`, bx + 22, 240);
  });

  // Live English Science Card Preview
  ctx.fillStyle = '#ffffff';
  roundedRect(ctx, 48, 296, W - 96, 326, 20);
  ctx.fill();

  ctx.fillStyle = '#0284c7';
  ctx.font = '800 18px Outfit, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVE QUESTION PREVIEW · GRADE 5 SCIENCE', 84, 340);

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(84, 364, W - 168, 2);

  ctx.fillStyle = '#0f172a';
  ctx.font = '700 24px Outfit, sans-serif';
  ctx.fillText('1. All of the following are matter, except ............', 84, 412);

  const answers = [
    { txt: 'A. Air', ok: false },
    { txt: 'B. Light energy  ✓', ok: true },
    { txt: 'C. Sand grains', ok: false },
    { txt: 'D. Table salt', ok: false },
  ];

  answers.forEach((ans, i) => {
    const ax = 84 + (i % 2) * 438;
    const ay = 452 + Math.floor(i / 2) * 74;
    ctx.fillStyle = ans.ok ? '#d1fae5' : '#f1f5f9';
    roundedRect(ctx, ax, ay, 410, 56, 12);
    ctx.fill();
    if (ans.ok) {
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = ans.ok ? '#065f46' : '#334155';
    ctx.font = '700 19px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(ans.txt, ax + 20, ay + 29);
  });
}

function drawExportFormats(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT Exam Generator', '1-CLICK MULTI EXPORT', '#38bdf8');

  const cards = [
    {
      ext: 'PDF A4',
      sub: 'Print-Ready Exam + Answer Key',
      color: '#f43f5e',
      tag: '4 MODELS PACK',
    },
    {
      ext: 'DOCX',
      sub: 'Full Editable Microsoft Word',
      color: '#38bdf8',
      tag: 'CUSTOM LAYOUT',
    },
    {
      ext: 'PPTX',
      sub: 'Interactive Classroom Slides',
      color: '#f59e0b',
      tag: 'ANIMATED DECK',
    },
  ];

  const cycle = (t * 0.45) % 1;

  cards.forEach((c, idx) => {
    const floatY = Math.sin(t * 2.5 + idx * 1.1) * 12;
    const x = 56 + idx * 314;
    const y = 132 + floatY;
    const cw = 286;
    const ch = 360;

    ctx.fillStyle = '#0f172a';
    roundedRect(ctx, x, y, cw, ch, 24);
    ctx.fill();
    ctx.strokeStyle = `${c.color}88`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Icon badge
    ctx.fillStyle = `${c.color}24`;
    roundedRect(ctx, x + 88, y + 42, 110, 110, 26);
    ctx.fill();

    ctx.fillStyle = c.color;
    ctx.font = '900 32px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.ext.split(' ')[0], x + cw / 2, y + 98);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 26px Outfit, sans-serif';
    ctx.fillText(c.ext, x + cw / 2, y + 196);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 16px Outfit, sans-serif';
    ctx.fillText(c.sub, x + cw / 2, y + 232);

    // Animated Progress Bar
    const barW = 216;
    const bx = x + 35;
    const by = y + 286;
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    roundedRect(ctx, bx, by, barW, 14, 7);
    ctx.fill();

    const pct = Math.min(1, Math.max(0.15, (cycle + idx * 0.2) % 1));
    ctx.fillStyle = c.color;
    roundedRect(ctx, bx, by, barW * pct, 14, 7);
    ctx.fill();

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(`${c.tag} · ${Math.round(pct * 100)}%`, x + cw / 2, by + 34);
  });

  ctx.fillStyle = '#64748b';
  ctx.font = '700 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('ONE CLICK GENERATES ALL FORMATS SIMULTANEOUSLY', W / 2, 578);
}

function drawWatermarkBrand(
  ctx: CanvasRenderingContext2D,
  t: number,
  ctrl: FeatureControlState
) {
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT Exam Generator', 'TEACHER BRANDING', '#38bdf8');

  // Centered A4 sheet preview
  const sx = 152;
  const sy = 96;
  const sw = W - 304;
  const sh = 530;

  ctx.fillStyle = '#ffffff';
  roundedRect(ctx, sx, sy, sw, sh, 16);
  ctx.fill();

  // Header band
  ctx.fillStyle = '#0f172a';
  roundedRect(ctx, sx + 28, sy + 24, sw - 56, 78, 10);
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(sx + 28, sy + 24, 12, 78);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px Outfit, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('MR. SOBHY ADEL · SCIENCE ACADEMY', sx + 56, sy + 54);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 14px Outfit, sans-serif';
  ctx.fillText('Grade 4 · Unit 1 Assessment · Model A', sx + 56, sy + 82);

  // Skeleton questions
  for (let i = 0; i < 4; i++) {
    const qy = sy + 136 + i * 90;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(sx + 36, qy, sw - 140, 12);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx + 48, qy + 26, 220, 10);
    ctx.fillRect(sx + 340, qy + 26, 220, 10);
    ctx.fillRect(sx + 48, qy + 46, 220, 10);
    ctx.fillRect(sx + 340, qy + 46, 220, 10);
  }

  // Animated diagonal watermark sweep
  const alpha = Math.max(
    0.1,
    Math.min(0.55, ctrl.watermarkAlpha + Math.sin(t * 2.1) * 0.08)
  );
  ctx.save();
  ctx.translate(W / 2, sy + sh / 2 + 24);
  ctx.rotate(-0.34);
  ctx.fillStyle = `rgba(2, 132, 199, ${alpha.toFixed(2)})`;
  ctx.font = '900 58px Outfit, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MR. SOBHY ADEL', 0, 0);
  ctx.font = '700 22px "JetBrains Mono", monospace';
  ctx.fillText('01021322693 · PROTECTED COPY', 0, 48);
  ctx.restore();
}

function drawLabSimulations(
  ctx: CanvasRenderingContext2D,
  t: number,
  ctrl: FeatureControlState
) {
  // Smooth animated solar arc blended with manual slider if adjusted
  const autoArc = (Math.sin(t * 0.75) + 1) * 0.5;
  const p = ctrl.sunProgress >= 0 ? ctrl.sunProgress : autoArc;

  // Sky gradient shifts from dawn warm -> noon bright sky -> sunset
  const skyGrad = ctx.createLinearGradient(0, 68, 0, H);
  skyGrad.addColorStop(0, '#092242');
  skyGrad.addColorStop(0.58, '#174e84');
  skyGrad.addColorStop(1, '#0c1424');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT LAB · Sundial & Ground Temp', 'LIVE HTML5 PHYSICS', '#10b981');

  // Sun arc trajectory guide
  ctx.strokeStyle = 'rgba(251,191,36,0.28)';
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(W / 2, 470, 340, Math.PI, 0);
  ctx.stroke();
  ctx.setLineDash([]);

  // Moving Sun
  const theta = Math.PI - p * Math.PI;
  const sunX = W / 2 + Math.cos(theta) * 340;
  const sunY = 470 - Math.sin(theta) * 310;

  const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 72);
  sunGlow.addColorStop(0, 'rgba(251,191,36,0.95)');
  sunGlow.addColorStop(0.45, 'rgba(251,191,36,0.35)');
  sunGlow.addColorStop(1, 'rgba(251,191,36,0)');
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();

  // Sand/Earth Horizon Floor
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 470, W, 194);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(0, 470, W, 12);

  // Sundial Dial Plate
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.ellipse(W / 2, 530, 210, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Live Shadow Cast Away from Sun
  const shadowLen = (0.5 - p) * 380;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(W / 2, 530);
  ctx.lineTo(W / 2 + shadowLen, 538);
  ctx.stroke();

  // Vertical Gnomon Stick
  ctx.fillStyle = '#f8fafc';
  roundedRect(ctx, W / 2 - 7, 422, 14, 110, 6);
  ctx.fill();

  // Live Telemetry HUD inside Tablet Screen
  const hour = Math.round(7 + p * 10);
  const tempC = Math.round(22 + Math.sin(p * Math.PI) * 20);
  ctx.fillStyle = 'rgba(9, 14, 26, 0.86)';
  roundedRect(ctx, 44, 102, 270, 118, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,185,129,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#10b981';
  ctx.font = '800 15px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`SOLAR TIME: ${hour}:00`, 66, 134);
  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 26px "JetBrains Mono", monospace';
  ctx.fillText(`SOIL TEMP: ${tempC}°C`, 66, 174);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 13px Outfit, sans-serif';
  ctx.fillText(`Shadow length: ${Math.abs(Math.round(shadowLen / 2))} cm`, 66, 202);
}

function drawLabCurriculum(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT LAB · Science Catalog', 'GRADES 4 – 6', '#10b981');

  const cards = [
    {
      grade: 'Grade 4',
      term: 'Term 1 & Term 2',
      labs: ['Sundial Quest', 'Measuring Ground Temp', 'Butterfly Life Cycle'],
      accent: '#10b981',
    },
    {
      grade: 'Grade 5',
      term: 'Term 1 & Term 2',
      labs: ['Sound & Vibration Lab', 'How Lizards Behave', 'Food Web Balance'],
      accent: '#38bdf8',
    },
    {
      grade: 'Grade 6',
      term: 'Term 1 & Term 2',
      labs: ['Simple Electric Circuit', 'Thermal Energy Transfer', 'Water Cycle Engine'],
      accent: '#a78bfa',
    },
  ];

  const activeRow = Math.floor(t / 1.4) % 3;

  cards.forEach((c, i) => {
    const xOffset = i === activeRow ? 14 : 0;
    const y = 104 + i * 176;
    ctx.fillStyle = i === activeRow ? '#101d2e' : '#0b1220';
    roundedRect(ctx, 54 + xOffset, y, W - 108 - xOffset, 152, 20);
    ctx.fill();
    ctx.strokeStyle = i === activeRow ? c.accent : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = i === activeRow ? 2.5 : 1.5;
    ctx.stroke();

    ctx.fillStyle = c.accent;
    roundedRect(ctx, 80 + xOffset, y + 24, 150, 36, 10);
    ctx.fill();
    ctx.fillStyle = '#040914';
    ctx.font = '800 18px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(c.grade, 155 + xOffset, y + 43);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(c.term.toUpperCase(), 248 + xOffset, y + 43);

    // 3 experiment tags
    c.labs.forEach((lab, li) => {
      const lx = 80 + xOffset + li * 290;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      roundedRect(ctx, lx, y + 82, 272, 46, 10);
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 15px Outfit, sans-serif';
      ctx.fillText(`▶  ${lab}`, lx + 16, y + 106);
    });
  });
}

function drawLabOffline(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT LAB · Portable Vault', '100% OFFLINE READY', '#10b981');

  const unlockedDigits = Math.floor((t * 1.6) % 6);

  ctx.fillStyle = '#0b1524';
  roundedRect(ctx, 212, 118, W - 424, 480, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(16,185,129,0.5)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Pulse Vault Shield Circle
  const pulse = 1 + Math.sin(t * 3.5) * 0.05;
  ctx.fillStyle = 'rgba(16,185,129,0.16)';
  ctx.beginPath();
  ctx.arc(W / 2, 240, 64 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#10b981';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#10b981';
  ctx.font = '900 32px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(unlockedDigits >= 4 ? 'OPEN' : 'LOCK', W / 2, 244);

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 28px Outfit, sans-serif';
  ctx.fillText('NO INTERNET REQUIRED', W / 2, 344);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '600 17px Outfit, sans-serif';
  ctx.fillText('Runs locally from encrypted HTML5 bundles in class', W / 2, 382);

  // Passcode PIN Boxes
  for (let i = 0; i < 4; i++) {
    const px = 342 + i * 90;
    const filled = i < unlockedDigits;
    ctx.fillStyle = filled ? 'rgba(16,185,129,0.22)' : '#050912';
    roundedRect(ctx, px, 426, 72, 82, 16);
    ctx.fill();
    ctx.strokeStyle = filled ? '#10b981' : 'rgba(255,255,255,0.2)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = filled ? '#34d399' : '#475569';
    ctx.font = '900 34px "JetBrains Mono", monospace';
    ctx.fillText(filled ? '•' : '_', px + 36, 468);
  }

  ctx.fillStyle = '#10b981';
  ctx.font = '700 15px "JetBrains Mono", monospace';
  ctx.fillText('LOCAL SPEED: INSTANT 60 FPS · 0 KB/s NETWORK', W / 2, 558);
}

function drawBeakGames(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT BeAK · Classroom Arena', '5 LIVE QUIZ GAMES', '#fbbf24');

  const games = [
    { name: 'Millionaire', sub: '$1,000,000 Ladder', color: '#fbbf24' },
    { name: 'Quiz Race', sub: 'Speed Points Sprint', color: '#38bdf8' },
    { name: 'Mystery Box', sub: 'Random Surprise Vault', color: '#10b981' },
    { name: 'Double ×2', sub: '+6 Right / -3 Wrong', color: '#f43f5e' },
    { name: 'Survival', sub: '3 Lives Streak Arena', color: '#a78bfa' },
  ];

  const activeIdx = Math.floor(t / 1.3) % games.length;

  games.forEach((g, i) => {
    const col = i < 3 ? i : i - 2.5;
    const row = i < 3 ? 0 : 1;
    const x = i < 3 ? 54 + col * 314 : 210 + (i - 3) * 314;
    const bob = i === activeIdx ? -12 : Math.sin(t * 2.2 + i) * 4;
    const y = 114 + row * 250 + bob;

    ctx.fillStyle = i === activeIdx ? '#141d34' : '#0b1120';
    roundedRect(ctx, x, y, 286, 218, 22);
    ctx.fill();
    ctx.strokeStyle = i === activeIdx ? g.color : 'rgba(255,255,255,0.12)';
    ctx.lineWidth = i === activeIdx ? 3 : 1.5;
    ctx.stroke();

    ctx.fillStyle = `${g.color}28`;
    ctx.beginPath();
    ctx.arc(x + 143, y + 72, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = g.color;
    ctx.font = '900 22px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`0${i + 1}`, x + 143, y + 74);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 24px Outfit, sans-serif';
    ctx.fillText(g.name, x + 143, y + 138);

    ctx.fillStyle = g.color;
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.fillText(g.sub, x + 143, y + 174);
  });
}

function drawBeakKnob(
  ctx: CanvasRenderingContext2D,
  t: number,
  ctrl: FeatureControlState
) {
  const isHorizon = ctrl.knobTheme === 'horizon';
  ctx.fillStyle = isHorizon ? '#081024' : '#0a0d14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(
    ctx,
    'PPT BeAK · Exam Settings',
    isHorizon ? 'HORIZON PRO ENGINE' : 'CLASSIC GLASS UI',
    '#fbbf24'
  );

  // Rotary LED Knob on Left
  const kx = 290;
  const ky = 356;
  const kr = 148;

  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(kx, ky, kr, 0, Math.PI * 2);
  ctx.stroke();

  const ratio = ctrl.knobMinutes / 30;
  const sweep = -Math.PI / 2 + ratio * Math.PI * 2;
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(kx, ky, kr, -Math.PI / 2, sweep);
  ctx.stroke();

  // Inner metallic dial
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(kx, ky, kr - 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('DURATION KNOB', kx, ky - 34);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 58px "JetBrains Mono", monospace';
  ctx.fillText(`${ctrl.knobMinutes}m`, kx, ky + 18);

  // Animated Live Settings Panel on Right
  const rx = 505;
  ctx.fillStyle = isHorizon ? '#101b39' : '#121620';
  roundedRect(ctx, rx, 136, 466, 444, 24);
  ctx.fill();
  ctx.strokeStyle = isHorizon ? 'rgba(56,189,248,0.45)' : 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = '800 22px Outfit, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TEACHER CONTROLS & SECURITY', rx + 32, 184);

  const toggles = [
    { label: 'Shuffle Questions Per Student', on: true },
    { label: 'Anti-Switch Tab LockGuard', on: true },
    { label: `Theme Engine: ${isHorizon ? 'Horizon Pro' : 'Classic'}`, on: true },
    { label: 'Instant Student Score Key', on: Math.floor(t) % 2 === 0 },
  ];

  toggles.forEach((tg, i) => {
    const ty = 224 + i * 70;
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    roundedRect(ctx, rx + 30, ty, 406, 54, 12);
    ctx.fill();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 17px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(tg.label, rx + 48, ty + 28);

    // Toggle pill
    ctx.fillStyle = tg.on ? '#10b981' : '#334155';
    roundedRect(ctx, rx + 364, ty + 14, 52, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(tg.on ? rx + 402 : rx + 378, ty + 27, 9, 0, Math.PI * 2);
    ctx.fill();
  });

  // Generated Code Footer
  ctx.fillStyle = 'rgba(251,191,36,0.16)';
  roundedRect(ctx, rx + 30, 512, 406, 46, 12);
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.font = '800 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('EXAM CODE: BEAK-49  ·  READY', rx + 233, 536);
}

function drawBeakTracking(ctx: CanvasRenderingContext2D, t: number) {
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, W, H);
  drawTopBar(ctx, 'PPT BeAK · Top Ranking & Monitor', 'LIVE REPORTS & PODIUM', '#fbbf24');

  const rise = Math.min(1, (t % 3.2) / 0.85);
  const ease = 1 - Math.pow(1 - rise, 3);

  const podium = [
    { rank: '#2', name: 'Omar Tarek', pts: 910, maxH: 185, x: 165, color: '#94a3b8' },
    { rank: '#1', name: 'Sara Mohamed', pts: 980, maxH: 255, x: 407, color: '#fbbf24' },
    { rank: '#3', name: 'Mariam Khaled', pts: 860, maxH: 145, x: 649, color: '#d97706' },
  ];

  const baseY = 472;
  podium.forEach((p) => {
    const h = p.maxH * ease;
    const py = baseY - h;

    ctx.fillStyle = p.color;
    roundedRect(ctx, p.x, py, 210, h, 16);
    ctx.fill();

    if (ease > 0.35) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 21px Outfit, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(p.name, p.x + 105, py - 42);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '800 17px "JetBrains Mono", monospace';
      ctx.fillText(`${p.pts} pts · 100%`, p.x + 105, py - 16);

      ctx.fillStyle = '#040914';
      ctx.font = '900 42px Outfit, sans-serif';
      ctx.fillText(p.rank, p.x + 105, py + Math.min(62, h * 0.5));
    }
  });

  // Incoming Live Teacher Notification Strip
  const pulse = Math.sin(t * 4) * 0.5 + 0.5;
  ctx.fillStyle = `rgba(16,185,129,${0.14 + pulse * 0.08})`;
  roundedRect(ctx, 112, 514, W - 224, 96, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,211,153,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#34d399';
  ctx.font = '800 20px Outfit, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('⚡ LIVE CLASSROOM MONITOR · POPUP SENT TO SARA M.', 144, 548);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.fillText('18/20 Students Active  |  PDF Report & Certificates Exported ✓', 144, 582);
}

export class FeatureScreenRenderer {
  public readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;

  constructor() {
    this.canvas = document.createElement('canvas');
    this.canvas.width = W;
    this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d')!;
  }

  public render(
    animKey: FeatureAnimKey,
    elapsedSec: number,
    controls: FeatureControlState
  ) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, W, H);

    switch (animKey) {
      case 'shuffle-models':
        drawShuffleModels(ctx, elapsedSec, controls);
        break;
      case 'sources-picker':
        drawSourcesPicker(ctx, elapsedSec);
        break;
      case 'export-formats':
        drawExportFormats(ctx, elapsedSec);
        break;
      case 'watermark-brand':
        drawWatermarkBrand(ctx, elapsedSec, controls);
        break;
      case 'lab-simulations':
        drawLabSimulations(ctx, elapsedSec, controls);
        break;
      case 'lab-curriculum':
        drawLabCurriculum(ctx, elapsedSec);
        break;
      case 'lab-offline':
        drawLabOffline(ctx, elapsedSec);
        break;
      case 'beak-games':
        drawBeakGames(ctx, elapsedSec);
        break;
      case 'beak-knob':
        drawBeakKnob(ctx, elapsedSec, controls);
        break;
      case 'beak-tracking':
        drawBeakTracking(ctx, elapsedSec);
        break;
    }
  }
}
