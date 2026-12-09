'use strict';

/* ---------- Utilidades ---------- */
const KEY = 'ascenda-v1';
const $ = s => document.querySelector(s);
const z = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
const parseD = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseD(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffDays = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);
const today = () => ymd(new Date());
const uid = () => Math.random().toString(36).slice(2, 10);
const sum = (arr, k) => arr.reduce((t, x) => t + (+x[k] || 0), 0);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtDate = s => parseD(s).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' });
const fmtSec = s => s < 60 ? `${s}s` : (s % 60 ? `${Math.floor(s / 60)} min ${s % 60}s` : `${s / 60} min`);
const fmtClock = sec => `${z(Math.floor(sec / 60))}:${z(Math.floor(sec % 60))}`;
const timeMinus = (hhmm, h) => { const [a, b] = hhmm.split(':').map(Number); const t = ((a - h) * 60 + b + 1440) % 1440; return `${z(Math.floor(t / 60))}:${z(t % 60)}`; };
const isStandalone = () => window.navigator.standalone === true || matchMedia('(display-mode: standalone)').matches;
const norm = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const diffFromMin = m => m <= 10 ? 1 : m <= 30 ? 2 : 3;
// Lê valores digitados no padrão brasileiro ("1.500,50") ou com ponto ("23.5").
const num = s => { s = String(s ?? '').trim().replace(/[^\d.,-]/g, ''); if (s.includes(',') || /^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); return parseFloat(s); };
const fmtLong = s => parseD(s).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' });

/* Calcula a dificuldade de uma missão criada pelo usuário: pelo tempo escrito no título
   (ex.: "estudar 40 min", "1h de violão") ou pelo tempo escolhido, e sobe um nível
   para atividades que costumam exigir mais esforço. */
const TIME_RE = /(\d+(?:[.,]\d+)?)\s*(h|hr|hora|horas|min|mins|minuto|minutos)\b/i;
const HARD_WORDS = /(academia|treino|treinar|correr|corrida|musculacao|estudar|estudo|prova|banho frio|jejum|sem celular|sem acucar|sem alcool|acordar cedo|madrugar|terapia)/;
function estimateQuest(title, chosenMin) {
  const t = norm(title);
  let m = chosenMin, fromTitle = false;
  const mt = t.match(/(\d+(?:[.,]\d+)?)\s*(h|hr|hora|horas|min|mins|minuto|minutos)\b/);
  if (mt) { m = parseFloat(mt[1].replace(',', '.')) * (mt[2].startsWith('h') ? 60 : 1); fromTitle = true; }
  let d = diffFromMin(m);
  const bump = HARD_WORDS.test(t);
  if (bump) d = Math.min(3, d + 1);
  return { d, m: Math.round(m), fromTitle, bump };
}

/* ---------- Marca: ícones, logo, montanha, medalhas ---------- */
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
  trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
  bag: '<path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/>',
  lotus: '<path d="M12 20c-4 0-8-2-9-6 3 0 6 1 9 4 3-3 6-4 9-4-1 4-5 6-9 6Z"/><path d="M12 18c-2-3-2-7 0-11 2 4 2 8 0 11Z"/>',
  note: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 11h6M9 15h4"/>',
  dumbbell: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
  food: '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 11v10"/><path d="M17 21V3c-2 1-3 4-3 7h3"/>',
  book: '<path d="M3 5c3-1 6-1 9 1 3-2 6-2 9-1v14c-3-1-6-1-9 1-3-2-6-2-9-1V5Z"/><path d="M12 6v14"/>',
  phoneoff: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/><path d="M3 3l18 18"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4l2-2Z"/><path d="M10 21h4"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .8-1 1.5v.7"/><path d="M12 17h.01"/>',
  cards: '<rect x="8" y="3" width="12" height="16" rx="2"/><path d="M5 6v13a2 2 0 0 0 2 2h9"/>',
  sprout: '<path d="M12 21v-9"/><path d="M12 12c0-4-3-7-8-7 0 4 3 7 8 7Z"/><path d="M12 12c0-3 2-6 7-6 0 3-2 6-7 6Z"/>',
  wallet: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18"/><circle cx="16.5" cy="15" r="1"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  arrow: '<path d="M7 17 17 7M9 7h8v8"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  flame: '<path fill="currentColor" stroke="none" d="M12 2.5c1 4 6.5 6 6.5 11.5a6.5 6.5 0 0 1-13 0c0-3.2 2-4.6 2.3-7.6 1.9 1.1 3 3 3.1 5.1 1.2-2.4 1.6-5.8 1.1-9Z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c0-1-1-1.7-2.5-1.7s-2.5.6-2.5 1.7c0 2.4 5 1.3 5 4 0 1.1-1 1.8-2.5 1.8s-2.5-.7-2.5-1.7M12 6.5v1.3M12 16.2v1.3"/>',
  heart: '<path d="M12 20s-8-4.5-8-10a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.5-8 10-8 10Z"/>',
  money: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9.5v5M18 9.5v5"/>',
  share: '<path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  ball: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6c3 3 3 9.8 0 12.8M18.4 5.6c-3 3-3 9.8 0 12.8"/>',
};
const ic = (n, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[n] || ''}</svg>`;
const LOGO_PATHS = { back: 'M60 400 L196 196 L262 290 L236 400 Z M300 300 L360 220 L452 400 L330 400 Z', main: 'M110 400 L256 128 L402 400 L336 400 L256 250 L176 400 Z', snow: 'M256 128 L286 184 L226 184 Z' };
const logoSVG = (s = 40) => `<svg width="${s}" height="${s}" viewBox="40 100 440 320" aria-hidden="true"><path d="${LOGO_PATHS.back}" style="fill:color-mix(in srgb, var(--accent) 60%, #000)"/><path d="${LOGO_PATHS.main}" fill="var(--accent)"/><path d="${LOGO_PATHS.snow}" fill="#eef0f3"/><circle cx="380" cy="132" r="30" fill="var(--gold)"/></svg>`;

const AREA_COLOR = { sono: '#8b7cff', agua: '#3ab7ff', exercicio: '#ff7a45', mente: '#b98cff', tela: '#ff6b8a', banho: '#5fd4ff', estudo: '#4f8cff', aprender: '#2fd2c4', leitura: '#f4b740', treino: '#ff8a3d', coracao: '#ff6fae', casa: '#7bd389', grana: '#e6c34a', social: '#ffa45c', tenis: '#d4e63a', claude: '#d97757', projeto: '#ff5fa2', mundo: '#36c5a8', custom: '#9aa3ae' };
const areaColor = a => AREA_COLOR[a] || AREA_COLOR.custom;

// A trilha dos 66 dias desenhada numa montanha. Marcos a cada semana e bandeira no cume.
const TRAIL = [[60, 192], [250, 170], [110, 148], [230, 126], [140, 104], [205, 84], [160, 66], [190, 50], [180, 34]];
function trailAt(f) {
  const seg = TRAIL.slice(1).map((p, i) => Math.hypot(p[0] - TRAIL[i][0], p[1] - TRAIL[i][1])), total = seg.reduce((a, b) => a + b, 0);
  let d = clamp(f, 0, 1) * total; const pts = [TRAIL[0]];
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i]) { const t = d / seg[i], a = TRAIL[i], b = TRAIL[i + 1]; const p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; pts.push(p); return { p, pts }; }
    d -= seg[i]; pts.push(TRAIL[i + 1]);
  }
  return { p: TRAIL[TRAIL.length - 1], pts };
}
function mountainSVG(n, len) {
  const f = clamp((n - 1) / (len - 1), 0, 1), here = trailAt(f), P = a => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
  const marks = Array.from({ length: Math.floor((len - 1) / 7) }, (_, i) => { const k = (i + 1) * 7, m = trailAt((k - 1) / (len - 1)).p, ok = n >= k;
    return `<circle cx="${m[0]}" cy="${m[1]}" r="4" fill="${ok ? 'var(--accent)' : 'var(--surface)'}" stroke="${ok ? 'var(--accent)' : 'var(--muted)'}" stroke-width="1.5"/>`; }).join('');
  const ini = esc(((S.profile && S.profile.name) || '?')[0].toUpperCase());
  return `<svg class="mountain" viewBox="0 0 360 200" role="img" aria-label="Trilha: dia ${n} de ${len}">
    <circle cx="300" cy="44" r="14" fill="var(--gold)" opacity=".85"/>
    <path d="M0 200 L0 150 L50 112 L95 140 L150 84 L210 132 L262 96 L320 136 L360 116 L360 200 Z" style="fill:color-mix(in srgb, var(--accent) 10%, var(--surface-2))"/>
    <path d="M20 200 L180 30 L340 200 Z" style="fill:color-mix(in srgb, var(--accent) 24%, var(--surface-2))"/>
    <path d="M180 30 L340 200 L250 200 Z" style="fill:color-mix(in srgb, var(--accent) 16%, var(--surface-2))"/>
    <path d="M180 30 L205 57 L192 52 L180 61 L168 52 L155 57 Z" fill="var(--text)" opacity=".85"/>
    <polyline points="${P(TRAIL)}" fill="none" stroke="var(--muted)" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>
    <polyline points="${P(here.pts)}" fill="none" stroke="var(--accent)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
    ${marks}
    <path d="M180 34 V12" stroke="var(--text)" stroke-width="2"/><path d="M180 12 L197 17 L180 22 Z" fill="var(--gold)"/>
    <g transform="translate(${here.p[0].toFixed(1)} ${here.p[1].toFixed(1)})">${stickSVG({ color: "var(--text)", pack: "var(--accent)", scale: 1.15, victory: n >= len })}</g>
  </svg>`;
}
// Versão compacta: perfil de altitude do dia 1 ao cume.
function ridgeSVG(n, len) {
  const W = 300, H = 46, pts = Array.from({ length: 61 }, (_, i) => { const x = i / 60; return [x * W, H - 4 - (H - 12) * Math.pow(x, 1.25) - Math.sin(x * 19) * 2.2 * (1 - x)]; });
  const f = clamp((n - 1) / (len - 1), 0, 1), cut = Math.round(f * 60), cur = pts[cut], line = a => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
  return `<svg class="mountain mountain-mini" viewBox="0 0 ${W} ${H + 4}" preserveAspectRatio="none" style="height:50px" aria-hidden="true">
    <polygon points="0,${H + 4} ${line(pts)} ${W},${H + 4}" style="fill:color-mix(in srgb, var(--accent) 12%, var(--surface-2))"/>
    <polygon points="0,${H + 4} ${line(pts.slice(0, cut + 1))} ${cur[0]},${H + 4}" style="fill:color-mix(in srgb, var(--accent) 40%, var(--surface-2))"/>
    <polyline points="${line(pts.slice(0, cut + 1))}" fill="none" stroke="var(--accent)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>
    <circle cx="${cur[0]}" cy="${cur[1]}" r="4.5" fill="var(--accent)" stroke="var(--surface)" stroke-width="2" vector-effect="non-scaling-stroke"/>
    <path d="M${W - 2} ${pts[60][1]} V${pts[60][1] - 9}" stroke="var(--gold)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
}
const MEDAL_C = { Bronze: ['#f0b47c', '#9a5f2e'], Prata: ['#f2f5f8', '#8e99a6'], Ouro: ['#ffe082', '#c08a12'], Platina: ['#b4f5ec', '#3fa597'], Diamante: ['#c4ddff', '#4f7fd1'], Mestre: ['#ffc2dc', '#c2407a'] };
function medalSVG(rank, s = 44) {
  const [a, b] = MEDAL_C[rank.name] || MEDAL_C.Bronze, id = 'm' + uid(), idx = RANKS.indexOf(rank);
  const star = (cx, cy, r) => { const p = []; for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * .45 : r, t = Math.PI / 5 * i - Math.PI / 2; p.push(`${(cx + rr * Math.cos(t)).toFixed(1)},${(cy + rr * Math.sin(t)).toFixed(1)}`); } return `<polygon points="${p.join(' ')}" fill="#fff" opacity=".92"/>`; };
  const sym = idx <= 2 ? (idx === 0 ? star(24, 30, 7) : idx === 1 ? star(20, 30, 5.5) + star(28, 30, 5.5) : star(17, 31, 4.5) + star(24, 27, 5) + star(31, 31, 4.5))
    : idx === 3 ? '<polygon points="24,22 31,26 31,34 24,38 17,34 17,26" fill="#fff" opacity=".9"/>'
    : idx === 4 ? '<polygon points="24,21 32,29 24,39 16,29" fill="#fff" opacity=".92"/><path d="M16 29h16M24 21l-3 8 3 10 3-10-3-8" stroke="' + b + '" stroke-width="1" fill="none"/>'
    : '<path d="M15 35 L16 24 L20.5 29 L24 21 L27.5 29 L32 24 L33 35 Z" fill="#fff" opacity=".92"/>';
  return `<svg class="medal" width="${s}" height="${s}" viewBox="0 0 48 48" aria-label="${rank.name}"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
    <path d="M14 2h8l4 12h-8Z" fill="${b}"/><path d="M34 2h-8l-4 12h8Z" fill="${b}" opacity=".8"/>
    <circle cx="24" cy="30" r="15" fill="url(#${id})"/><circle cx="24" cy="30" r="12" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.2"/>${sym}</svg>`;
}

/* ---------- Comemorações ---------- */
function confetti(n = 90) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = [getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(), '#f4b740', '#ff6fae', '#6aa8ff', '#ffffff'];
  box.innerHTML = Array.from({ length: n }, () => `<i style="left:${Math.random() * 100}%;background:${cols[Math.floor(Math.random() * cols.length)]};animation-duration:${1.8 + Math.random() * 1.4}s;animation-delay:${Math.random() * .4}s;--dx:${Math.round(Math.random() * 160 - 80)}px;--rot:${Math.round(Math.random() * 720 - 360)}deg;${Math.random() < .3 ? 'border-radius:50%;width:9px;height:9px' : ''}"></i>`).join('');
  document.body.appendChild(box); setTimeout(() => box.remove(), 3800);
}
let achQueue = 0;
function achPop(a, label = "Conquista desbloqueada", suffix = " · +30 🪙") {
  const delay = 500 + achQueue++ * 3400;
  setTimeout(() => {
    const el = document.createElement('div'); el.className = 'ach-pop';
    el.innerHTML = `<div class="ai">${a.icon}</div><div><small>${label}</small><b>${esc(a.name)}</b><p class="muted small">${esc(a.desc)}${suffix}</p></div>`;
    document.body.appendChild(el); vibrate(30); setTimeout(() => { el.remove(); achQueue = Math.max(0, achQueue - 1); }, 3200);
  }, delay);
}

/* ---------- Cartão para compartilhar (stories) ---------- */
async function shareCard() {
  try { await document.fonts.load('800 80px Outfit'); } catch { }
  const W = 1080, H = 1920, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#2fd29b';
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#151a20'); bg.addColorStop(1, '#0b0d10'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W / 2, 1180, 50, W / 2, 1180, 700); glow.addColorStop(0, acc + '55'); glow.addColorStop(1, 'transparent'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.save(); g.translate(W / 2 - 110, 150); g.scale(220 / 512, 220 / 512);
  g.fillStyle = '#1d8f6a'; g.fill(new Path2D(LOGO_PATHS.back)); g.fillStyle = acc; g.fill(new Path2D(LOGO_PATHS.main)); g.fillStyle = '#eef0f3'; g.fill(new Path2D(LOGO_PATHS.snow));
  g.beginPath(); g.arc(380, 132, 30, 0, 7); g.fillStyle = '#f4b740'; g.fill(); g.restore();
  const T = (txt, y, size, col = '#eef0f3', w = 800) => { g.font = `${w} ${size}px Outfit, -apple-system, sans-serif`; g.fillStyle = col; g.textAlign = 'center'; g.fillText(txt, W / 2, y); };
  T('Ascenda', 450, 64);
  const li = levelInfo(S.xp), P = S.program, n = clamp(dayNum(today()), 1, P.length);
  T(`🔥 ${currentStreak()}`, 720, 220);
  T(currentStreak() === 1 ? 'dia de sequência' : 'dias de sequência', 810, 52, '#9aa3ae', 600);
  // Perfil da montanha
  const x0 = 120, x1 = W - 120, yb = 1320, hh = 300, f = (n - 1) / (P.length - 1);
  const pts = Array.from({ length: 61 }, (_, i) => { const x = i / 60; return [x0 + x * (x1 - x0), yb - hh * Math.pow(x, 1.25) - Math.sin(x * 19) * 14 * (1 - x)]; });
  const path = k => { g.beginPath(); g.moveTo(x0, yb); pts.slice(0, k + 1).forEach(p => g.lineTo(p[0], p[1])); g.lineTo(pts[k][0], yb); g.closePath(); };
  path(60); g.fillStyle = '#20242b'; g.fill(); const cut = Math.round(f * 60); path(cut); g.fillStyle = acc + '88'; g.fill();
  g.beginPath(); pts.slice(0, cut + 1).forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = acc; g.lineWidth = 8; g.lineJoin = 'round'; g.stroke();
  g.beginPath(); g.arc(pts[cut][0], pts[cut][1], 20, 0, 7); g.fillStyle = acc; g.fill(); g.lineWidth = 8; g.strokeStyle = '#0e1013'; g.stroke();
  g.fillStyle = '#f4b740'; g.fillRect(pts[60][0] - 3, pts[60][1] - 70, 6, 70); g.beginPath(); g.moveTo(pts[60][0], pts[60][1] - 70); g.lineTo(pts[60][0] - 50, pts[60][1] - 55); g.lineTo(pts[60][0], pts[60][1] - 40); g.fill();
  T(`Dia ${n} de ${P.length}`, 1440, 72);
  T(`Nível ${li.level} · ${rankFor(li.level).name} · ${S.stats.questsDone} missões`, 1520, 44, '#9aa3ae', 600);
  T('Suba um dia de cada vez.', 1760, 40, acc, 700);
  const blob = await new Promise(r => c.toBlob(r, 'image/png')), file = new File([blob], 'ascenda.png', { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [file] })) return await navigator.share({ files: [file] }); } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ascenda.png'; document.body.appendChild(a); a.click(); a.remove();
}

/* ---------- Tema claro/escuro ---------- */
function applyMode() {
  const m = S.mode || 'dark', light = m === 'light' || (m === 'auto' && matchMedia('(prefers-color-scheme: light)').matches);
  document.documentElement.dataset.mode = light ? 'light' : 'dark';
  const meta = document.querySelector('meta[name="theme-color"]'); if (meta) meta.content = light ? '#f3f4f7' : '#0e1013';
  try { localStorage.setItem('ascenda-mode', m); } catch { }
}

/* ---------- Estado ---------- */
function blank() {
  return {
    v: 1, profile: null, program: null,
    xp: 0, coins: 0, freezes: 1, streak: 0, bestStreak: 0, lastProcessed: null,
    days: {}, custom: [], hidden: [], order: [], ease: {}, extra: [], routineSeen: false, fin: null,
    cards: [], lastCardDate: null,
    journal: [], workouts: [], activeWorkout: null, meals: [], kcalGoal: 2000,
    focus: [], meditation: [], screen: [], booksRead: [],
    rewards: DEFAULT_REWARDS.map(r => ({ id: uid(), ...r })), redeems: [], slips: [], slipTrack: {}, rewardsV2: true,
    theme: 'esmeralda', ownedThemes: ['esmeralda'], frame: null, ownedFrames: [],
    achievements: [], stats: { questsDone: 0, penalties: 0 }, reminders: null,
    lastReview: null, installDismissed: false, lastBackup: null, easeAll: null, boostAsk: false, boostAsked: null,
    moods: {}, reading: null, readLog: [], booksDone: [], focusTopic: '', mode: 'dark', project: null, goalT: {}, why: '', planApplied: false, introStreak: 0, attrs: null, boss: null, bossWins: 0, chests: 0, vouchers: [], tennis: [],
  };
}
let S;
try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { S = blank(); }
// Missões que saíram do app somem da rotina (o histórico dos dias passados fica como estava).
S.extra = S.extra.filter(k => LIBRARY.some(L => L.k === k));
// Troca as recompensas antigas pelo catálogo novo (mantém as que você criou).
if (!S.rewards.some(r => r.tier)) { const old = ['Assistir um episódio', 'Sobremesa favorita', '🎮 1h de videogame']; S.rewards = DEFAULT_REWARDS.map(r => ({ id: uid(), ...r })).concat(S.rewards.filter(r => !old.includes(r.name))); S.rewardsV2 = true; }
function save() {
  S.bestStreak = Math.max(S.bestStreak, currentStreak());
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { toast('Não foi possível salvar'); }
}

const UI = { tab: 'hoje', sub: null, viewDate: today(), ob: { step: 0, a: { areas: CORE_AREAS.slice(), wake: '06:30' } } };

/* ---------- Níveis ---------- */
function levelInfo(xp) {
  let level = 1, need = 100, rest = xp;
  while (rest >= need) { rest -= need; level++; need = 100 + 50 * (level - 1); }
  return { level, cur: rest, need };
}
const rankFor = level => [...RANKS].reverse().find(r => level >= r.min);

/* ---------- Programa e missões ---------- */
const dayNum = d => diffDays(S.program.start, d) + 1;
const threshold = () => S.profile.hardMode ? 1 : 0.7;
const diffOf = x => x <= 3 ? 1 : x <= 7 ? 2 : 3;

// Em que parte do dia cada missão costuma ser feita (o resto fica em "durante o dia").
const SLOTS = [['manha', '☀️ Manhã'], ['dia', '🌤️ Durante o dia'], ['noite', '🌙 Noite']];
const SLOT_IX = { manha: 0, dia: 1, noite: 2 };
const SLOT_OF = {
  'sono-acordar': 'manha', 'tela-manha': 'manha', 'banho': 'manha', 'mente-meditar': 'manha', 'p-casa-cama': 'manha',
  'sono-deitar': 'noite', 'sono-telas': 'noite', 'mente-diario': 'noite', 'mente-ler': 'noite', 'p-leitura-noite': 'noite',
  'p-casa-louca': 'noite', 'p-estudo-plano': 'noite', 'p-estudo-resumo': 'noite', 'p-coracao-sentir': 'noite',
  'p-leitura-anotar': 'noite', 'f-anotar': 'noite', 'f-revisar': 'noite', 'p-leitura-game': 'noite',
};

function questsFor(d, includeHidden = false) {
  const p = S.profile, b = p.baseline, n = Math.max(1, dayNum(d));
  const wk = Math.min(10, Math.ceil(n / 7) + (S.program.weekOffset || 0));
  const w = area => ((S.ease[area] && d <= S.ease[area]) || (S.easeAll && d <= S.easeAll)) ? Math.max(1, wk - 2) : wk;
  const has = a => p.areas.includes(a);
  const list = [];
  const add = q => { q.diff = q.diff || diffOf(w(q.area)); q.xp = 10 * q.diff; q.slot = SLOT_OF[q.id] || 'dia'; list.push(q); };

  if (has('sono')) {
    add({ id: 'sono-acordar', area: 'sono', title: `Acordar às ${wakeOn(d)}` });
    add({ id: 'sono-deitar', area: 'sono', title: `Deitar até ${timeMinus(wakeOn(addDays(d, 1)), p.sleepH || 8)}` });
    if (w('sono') >= 2) add({ id: 'sono-telas', area: 'sono', title: `Sem telas ${Math.min(60, 15 + w('sono') * 5)} min antes de dormir` });
  }
  if (has('agua')) {
    const ml = Math.min(3500, b.agua + 250 * (w('agua') - 1));
    add({ id: 'agua', area: 'agua', type: 'count', target: Math.ceil(ml / 250), step: 1, title: `Beber ${(ml / 1000).toLocaleString('pt-BR')} L de água`, meta: 'copos de 250 ml' });
  }
  if (has('exercicio')) {
    const x = w('exercicio');
    const min = Math.min(60, b.ex + 5 * (x - 1));
    const wd = parseD(d).getDay(), forcaHoje = S.extra.some(k => { const L = LIBRARY.find(x => x.k === k); return L && (L.area === 'treino' || L.area === 'tenis') && (L.m || L.min >= 30) && (!L.days || L.days.includes(wd)); });
    if (!forcaHoje) add({ id: 'ex-mover', area: 'exercicio', title: `Treinar ou caminhar ${min} min`, link: 'treino', need: min, min, scal: { floor: 10, tpl: m => `Treinar ou caminhar ${m} min` } });
    const reps = Math.min(80, 10 + 5 * (x - 1));
    add({ id: 'ex-flexoes', area: 'exercicio', type: 'count', target: reps, step: 5, title: `${reps} flexões ao longo do dia`, min: 5 });
  }
  if (has('mente')) {
    const x = w('mente');
    const m = Math.min(15, 2 + x);
    add({ id: 'mente-meditar', area: 'mente', title: `Meditar ${m} min`, link: 'meditacao', need: m, min: m, scal: { floor: 2, tpl: v => `Meditar ${v} min` } });
    add({ id: 'mente-diario', area: 'mente', title: 'Escrever no diário', link: 'diario', min: 10, scal: { floor: 3, tpl: v => v <= 5 ? 'Escrever 3 linhas no diário' : 'Escrever no diário' } });
    const pg = Math.min(30, 5 + 3 * (x - 1));
    if (!S.extra.some(k => k.startsWith('leitura-'))) add({ id: 'mente-ler', area: 'mente', title: `Ler ${pg} páginas`, link: 'livros', min: Math.round(pg * 1.5), scal: { floor: 3, tpl: v => `Ler ${Math.max(2, Math.round(v / 1.5))} páginas` } });
  }
  if (has('tela')) {
    const x = w('tela');
    add({ id: 'tela-redes', area: 'tela', title: `Redes sociais: no máximo ${Math.max(15, b.tela - 10 * (x - 1))} min`, link: 'tela' });
    if (x >= 3) add({ id: 'tela-manha', area: 'tela', title: `Sem celular nos primeiros ${x >= 6 ? 60 : 30} min do dia` });
  }
  if (has('banho')) {
    add({ id: 'banho', area: 'banho', title: `Banho frio de ${fmtSec(Math.min(180, 30 + 15 * (w('banho') - 1)))}`, min: 3 });
  }
  if (S.fin) for (const q of finQuests(d, wk)) add(q);
  for (const L of LIBRARY) {
    if (!S.extra.includes(L.k)) continue;
    if (S.fin && (L.k === 'grana-gastos' || L.k === 'grana-impulso')) continue; // já cobertas pelos desafios financeiros
    if (L.days && !L.days.includes(parseD(d).getDay())) continue;
    const x = w(L.area);
    if (L.m) { const [b0, st, cap, floor] = L.m, mm = Math.min(cap, b0 + st * (x - 1));
      add({ id: 'p-' + L.k, area: L.area, title: L.tpl(mm), diff: diffFromMin(mm), min: mm, scal: { floor, tpl: L.tpl }, link: L.link, lib: true });
    } else add({ id: 'p-' + L.k, area: L.area, title: L.t, diff: L.d || diffFromMin(L.min), min: L.min, link: L.link, lib: true });
  }
  for (const c of S.custom) {
    if (c.from && d < c.from) continue;
    const e = estimateQuest(c.title, c.min || 15), q = { id: c.id, area: c.area || 'custom', title: c.title, diff: c.diff, xp: 10 * c.diff, custom: true, min: e.m, slot: c.slot || 'dia' };
    // Se o nome tem um tempo ("Violão 40 min"), a missão pode encolher trocando o número.
    if (e.fromTitle && e.m >= 15) q.scal = { floor: Math.max(10, roundMin(e.m / 3)), tpl: m => c.title.replace(TIME_RE, `${m} min`) };
    list.push(q);
  }
  if (dayRec(d).startedAt) lateStart(list, d);
  fitToDay(list, d);
  if (dayRec(d).startedAt) trimLate(list, d);
  const order = id => { const i = S.order.indexOf(id); return i < 0 ? 1e6 : i; };
  list.sort((a, b2) => SLOT_IX[a.slot] - SLOT_IX[b2.slot] || order(a.id) - order(b2.id));
  return includeHidden ? list : list.filter(q => !S.hidden.includes(q.id) && !q.dropped);
}

/* ---------- Tempo do dia ---------- */
// Tempo livre estimado: 24h - 8h de sono - trabalho (+1h de deslocamento) - 2h30 de refeições, banho e afins.
// Metade+ disso pode ir para as missões; o resto é descanso.
const workDays = () => S.profile.workDays || [1, 2, 3, 4, 5];
const workHours = () => S.profile.workHours ?? 8;
const isWorkday = d => workHours() > 0 && workDays().includes(parseD(d).getDay());
function budgetFor(working) {
  const free = (24 - ((S.profile && S.profile.sleepH) || 8) - (working && workHours() > 0 ? workHours() + 1 : 0) - 2.5) * 60;
  return clamp(Math.round(free * 0.6), 45, 240); // no máximo 4h de missões, mesmo de folga
}
const timeBudget = d => dayRec(d).startedAt ? lateBudget(d) : budgetFor(isWorkday(d));

/* ---------- Dia que começou tarde ---------- */
// Quando o dia "começa" no meio (ex.: primeiro dia, já de tarde), só entra o que ainda cabe até dormir.
const MORNING_ONLY = ['sono-acordar', 'tela-manha', 'p-casa-cama'];
const fromMin = m => `${z(Math.floor(m / 60) % 24)}:${z(Math.round(m % 60))}`;
function slotEnd(slot, d) {
  const s = S.profile.shift && shiftOf(d);
  if (slot === 'manha') return s ? toMin(s.start) : 12 * 60;
  if (slot === 'dia') return s ? toMin(s.be) : 18 * 60;
  return 24 * 60;
}
// Hora de deitar (para dormir as horas certas antes de acordar amanhã).
const bedMin = d => { const b = toMin(wakeOn(addDays(d, 1))) - (S.profile.sleepH || 8) * 60; return b < 12 * 60 ? b + 24 * 60 : b; };
function lateBudget(d) {
  const st = toMin(dayRec(d).startedAt), s = S.profile.shift && shiftOf(d), bed = bedMin(d) - 30;
  let free = 0;
  if (s) {
    if (st < toMin(s.start)) free += Math.max(0, toMin(s.start) - st - 45);   // antes do trabalho
    if (st < toMin(s.be)) free += Math.max(0, toMin(s.be) - Math.max(st, toMin(s.bs)) - 60); // intervalo (menos almoço e deslocamento)
    free += Math.max(0, bed - Math.max(st, toMin(s.end) + 20));              // depois do trabalho
  } else free = Math.max(0, bed - st - 90);
  return clamp(Math.round(free * 0.8), 20, budgetFor(isWorkday(d)));
}
// Se mesmo encolhendo não couber, tira as maiores missões que vieram de partes do dia que já passaram.
function trimLate(list, d) {
  const budget = timeBudget(d), live = () => list.filter(q => !q.dropped && !S.hidden.includes(q.id));
  let total = live().reduce((t, q) => t + (q.min || 0), 0);
  for (const q of live().filter(q => q.moved).sort((a, b) => (b.min || 0) - (a.min || 0))) {
    if (total <= budget * 1.1) break;
    q.dropped = true; total -= q.min || 0;
  }
}
function lateStart(list, d) {
  const st = toMin(dayRec(d).startedAt);
  for (const q of list) {
    if (slotEnd(q.slot, d) - st >= 30) continue;          // a parte do dia dessa missão ainda não passou
    if (MORNING_ONLY.includes(q.id)) { q.dropped = true; continue; }
    if (q.type === 'count' || !q.min) continue;           // dá para fazer a qualquer hora
    if (q.scal || q.min <= 10) { q.slot = 'noite'; q.moved = true; continue; } // vai para a noite (encolhe se precisar)
    q.dropped = true;                                     // longa demais para hoje
  }
}
const roundMin = m => m >= 10 ? Math.round(m / 5) * 5 : Math.round(m);
// Encolhe as missões que têm versão menor até caber no tempo do dia. No "dia corrido", tudo vai para a versão mínima
// e missões longas sem versão menor saem do dia.
function fitToDay(list, d) {
  const light = !!dayRec(d).light, active = list.filter(q => !S.hidden.includes(q.id));
  const budget = timeBudget(d);
  const fixed = active.filter(q => !q.scal).reduce((t, q) => t + (q.min || 0), 0);
  const flex = active.filter(q => q.scal).reduce((t, q) => t + q.min, 0);
  const f = light ? 0 : flex && fixed + flex > budget ? Math.max(0, (budget - fixed) / flex) : 1;
  for (const q of list) {
    if (light && !q.scal && (q.min || 0) >= 30) { q.dropped = true; continue; }
    if (!q.scal || f >= 1) continue;
    // No dia corrido vale até metade do mínimo normal: o importante é não zerar.
    const m = light ? Math.max(2, roundMin(q.scal.floor / 2)) : Math.max(q.scal.floor, roundMin(q.min * f));
    q.min = m; q.title = q.scal.tpl(m); q.diff = Math.min(q.diff, diffFromMin(m)); q.xp = 10 * q.diff;
    if (q.need) q.need = m;
  }
}
const dayMinutes = d => questsFor(d).reduce((t, q) => t + (q.min || 0), 0);

const dayRec = d => S.days[d] || { done: {} };
const ensureDay = d => (S.days[d] = S.days[d] || { done: {}, xp: 0 });
const isDone = (q, rec) => q.type === 'count' ? (rec.done[q.id] || 0) >= q.target : !!rec.done[q.id];
// Dias encerrados guardam uma "foto" (quantas missões havia e quantas foram feitas), para que adicionar
// ou remover missões depois não reescreva o histórico nem a sequência.
function dayStats(d) {
  const rec = dayRec(d);
  if (rec.snap && d < today()) return rec.snap;
  const qs = questsFor(d);
  return { n: qs.length, done: qs.filter(q => isDone(q, rec)).length };
}
function ratio(d) { const s = dayStats(d); return s.n ? s.done / s.n : 0; }
const currentStreak = () => S.program ? S.streak + (ratio(today()) >= threshold() ? 1 : 0) : 0;

function gain(xp, d = today()) {
  const before = levelInfo(S.xp).level;
  S.xp = Math.max(0, S.xp + xp);
  S.coins = Math.max(0, S.coins + Math.round(xp / 2));
  if (S.days[d]) S.days[d].xp = (S.days[d].xp || 0) + xp;
  const after = levelInfo(S.xp).level;
  if (after > before) setTimeout(() => celebrate(`Nível ${after}!`, `Você subiu de nível. Rank: ${rankFor(after).name}`, rankFor(after)), 150);
}

function setQuest(id, value) {
  const d = today(), rec = ensureDay(d);
  const q = questsFor(d).find(x => x.id === id);
  if (!q) return;
  const was = isDone(q, rec);
  rec.done[id] = value;
  const now = isDone(q, rec);
  if (now && !was) { gain(q.xp); addAttr(attrOfQ(q), q.xp); S.stats.questsDone++; vibrate(); UI.justDone = id; floatXP(`+${q.xp} XP`); }
  if (!now && was) { gain(-q.xp); addAttr(attrOfQ(q), -q.xp, true); S.stats.questsDone = Math.max(0, S.stats.questsDone - 1); }
  if (ratio(d) === 1 && !rec.bonus) {
    rec.bonus = true; S.coins += 25; addAttr('disc', 20); const chest = Math.random() < 0.35; if (chest) S.chests++;
    setTimeout(() => celebrate('Dia perfeito!', 'Todas as missões concluídas. +25 🪙' + (chest ? ' E caiu um baú surpresa!' : ''), null, chest), 200);
  }
  commit();
}
function completeQuest(id) {
  const q = questsFor(today()).find(x => x.id === id);
  if (q && !isDone(q, dayRec(today()))) { setQuest(id, true); toast(`Missão concluída: ${q.title}`); }
}

/* Fecha os dias que já passaram: mantém ou quebra a sequência, usa congelamentos e aplica penalidades. */
function rollover() {
  const t = today(), start = S.program.start;
  let d = S.lastProcessed && S.lastProcessed >= addDays(start, -1) ? S.lastProcessed : addDays(start, -1);
  const log = { ok: 0, frozen: 0, missed: 0 };
  // Tira a foto dos dias passados que ainda não têm uma.
  for (let x = start; x < t; x = addDays(x, 1)) { const r = ensureDay(x); if (!r.snap) r.snap = dayStats(x); }
  while (d < addDays(t, -1)) {
    d = addDays(d, 1);
    if (ratio(d) >= threshold()) { S.streak++; log.ok++; continue; }
    const rec = ensureDay(d);
    if (S.freezes > 0) { S.freezes--; rec.frozen = true; log.frozen++; continue; }
    S.bestStreak = Math.max(S.bestStreak, S.streak);
    log.lostStreak = Math.max(log.lostStreak || 0, S.streak);
    S.streak = 0; log.missed++;
    if (S.profile.hardMode) {
      S.xp = Math.max(0, S.xp - 50); S.coins = Math.max(0, S.coins - 25);
      rec.penalty = true; S.stats.penalties++;
    }
  }
  if (d >= addDays(start, -1)) S.lastProcessed = d;
  if (log.ok + log.frozen + log.missed) autoDifficulty(log);
  return log;
}

// O app ajusta a dificuldade sozinho: 3 dias seguidos abaixo de 50% → alivia por 5 dias;
// 7 dias seguidos com 100% → sugere subir um nível.
function autoDifficulty(log) {
  const t = today(), start = S.program.start, past = n => Array.from({ length: n }, (_, i) => addDays(t, -i - 1)).filter(x => x >= start);
  const l3 = past(3);
  if (l3.length === 3 && l3.every(x => ratio(x) < 0.5) && !(S.easeAll && S.easeAll >= t)) { S.easeAll = addDays(t, 4); log.eased = true; }
  const l7 = past(7);
  if (l7.length === 7 && l7.every(x => ratio(x) >= 1) && (S.program.weekOffset || 0) < 9 && (!S.boostAsked || diffDays(S.boostAsked, t) >= 7)) { S.boostAsk = true; S.boostAsked = t; }
}

function checkAchievements() {
  for (const a of ACHIEVEMENTS) {
    if (!S.achievements.includes(a.id) && a.test(S)) {
      S.achievements.push(a.id); S.coins += 30;
      achPop(a);
    }
  }
}

function commit() { checkAchievements(); bossCheck(); save(); render(); }

/* ---------- Feedback ---------- */
let toastTimer;
function toast(msg, undo) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const el = document.createElement('div'); el.className = 'toast' + (undo ? ' has-undo' : ''); el.textContent = msg;
  UI.undo = undo || null;
  if (undo) { const b = document.createElement('button'); b.textContent = 'Desfazer'; b.dataset.a = 'undo'; el.appendChild(b); }
  document.body.appendChild(el);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.remove(); UI.undo = null; }, undo ? 4000 : 2600);
}
function floatXP(txt) {
  const p = UI.tap || { x: innerWidth / 2, y: innerHeight / 2 }; UI.tap = null;
  const el = document.createElement('div'); el.className = 'float-xp'; el.textContent = txt;
  el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
  document.body.appendChild(el); setTimeout(() => el.remove(), 1000);
}
function vibrate(ms = 15) { try { navigator.vibrate && navigator.vibrate(ms); } catch { } }
function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach(t => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.25, ctx.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + t + 0.3);
      o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + 0.3);
    });
  } catch { }
}
function celebrate(title, text, rank, chest) {
  confetti(); vibrate(60);
  openModal(`<div class="center stack-lg" style="padding:12px 0">
    ${rank ? `<div class="levelup" style="position:relative;height:190px;display:grid;place-items:center"><div class="rays"></div>${medalSVG(rank, 120)}</div>` : '<div style="font-size:64px">🏆</div>'}
    <h1>${esc(title)}</h1><p class="muted">${esc(text)}</p>
    ${chest && S.chests ? `<button class="btn primary block" data-a="chest-open">🎁 Abrir o baú agora</button>` : ""}
    <button class="btn primary block" data-a="close">Continuar</button></div>`);
}

/* ---------- Modal ---------- */
function openModal(html) { $('#modal').innerHTML = `<div class="modal-bg" data-a="bg"><div class="modal" role="dialog" aria-modal="true"><div class="grabber"></div>${html}</div></div>`; }
function closeModal() { $('#modal').innerHTML = ''; }
// Caixa para digitar um valor (substitui o prompt() do navegador, que fica feio no iPhone e não aceita vírgula bem).
function askNumber(title, hint, cb, val = '') {
  UI.askCb = cb;
  openModal(`<div class="stack"><h2>${esc(title)}</h2>${hint ? `<p class="muted small">${esc(hint)}</p>` : ''}
    <input id="ask-v" type="text" inputmode="decimal" placeholder="0" value="${esc(val)}" autocomplete="off">
    <button class="btn primary block" data-a="ask-ok">Confirmar</button><button class="btn block" data-a="close">Cancelar</button></div>`);
  setTimeout(() => { const i = $('#ask-v'); if (i) i.focus(); }, 60);
}

/* ---------- Render principal ---------- */
function render() {
  document.documentElement.dataset.theme = S.theme; applyMode();
  const app = $('#app');
  if (!S.profile) { app.className = 'no-nav'; app.innerHTML = viewOnboarding(); $('#nav').innerHTML = ''; return; }
  app.className = '';
  const views = { hoje: viewHoje, ferramentas: viewTools, progresso: viewProgresso, loja: viewLoja, perfil: viewPerfil };
  const subs = { foco: viewFoco, meditacao: viewMeditacao, diario: viewDiario, treino: viewTreino, calorias: viewCalorias, livros: viewLivros, tela: viewTela, lembretes: viewLembretes, travado: viewTravado, cartas: viewCartas, config: viewConfig, missoes: viewMissoes, rotina: viewRotina, financas: viewFinancas, sos: viewSOS, metas: viewMetas, projeto: viewProjeto, tenis: viewTenis };
  app.innerHTML = UI.sub ? subs[UI.sub]() : views[UI.tab]();
  UI.justDone = null; // a animação de "concluída" roda só uma vez
  const tabs = [['hoje', 'home', 'Hoje'], ['ferramentas', 'grid', 'Ferramentas'], ['progresso', 'trend', 'Progresso'], ['loja', 'bag', 'Loja'], ['perfil', 'user', 'Perfil']];
  $('#nav').innerHTML = `<nav class="nav"><div class="nav-inner">${tabs.map(([id, icn, label]) =>
    `<button class="${UI.tab === id && !UI.sub ? 'on' : ''}" data-a="tab" data-tab="${id}"><span class="ni">${ic(icn)}</span>${label}</button>`).join('')}</div></nav>`;
}

const header = (title, back = true) => `<div class="topbar">${back ? `<button class="icon-btn" data-a="back" aria-label="Voltar">${ic('left')}</button>` : '<span></span>'}<h2>${title}</h2><span style="width:40px"></span></div>`;

/* ---------- Onboarding ---------- */
const WORK_OPTS = [[0, 'Não trabalho no momento'], [4, 'Umas 4 horas'], [6, 'Umas 6 horas'], [8, '8 horas'], [10, '10 horas ou mais']];
const OB_Q = {
  sono: { q: 'Como anda o seu sono?', o: [['mal', 'Durmo mal ou pouco', 0], ['ok', 'Mais ou menos', 1], ['bem', 'Durmo bem e regular', 2]] },
  agua: { q: 'Quanta água você bebe por dia?', o: [['1000', 'Menos de 1 litro', 0], ['1500', 'Entre 1 e 2 litros', 1], ['2000', 'Mais de 2 litros', 2]] },
  exercicio: { q: 'Com que frequência você se exercita?', o: [['10', 'Quase nunca', 0], ['15', 'De vez em quando', 1], ['25', 'Três vezes por semana ou mais', 2]] },
  mente: { q: 'Você medita, lê ou escreve com frequência?', o: [['0', 'Nunca', 0], ['1', 'Às vezes', 1], ['2', 'Quase todo dia', 2]] },
  tela: { q: 'Quanto tempo por dia em redes sociais?', o: [['60', 'Até 1 hora', 2], ['120', '2 a 3 horas', 1], ['180', '4 horas ou mais', 0]] },
  banho: { q: 'Já tomou banho frio de propósito?', o: [['0', 'Nunca', 0], ['1', 'Algumas vezes', 1], ['2', 'Faço sempre', 2]] },
};
function obSteps() {
  const a = UI.ob.a.areas;
  return ['welcome', 'name', 'areas', 'wake', 'work', ...Object.keys(OB_Q).filter(k => a.includes(k)), 'hard', 'result'];
}
function viewOnboarding() {
  const steps = obSteps(), i = UI.ob.step, s = steps[i], a = UI.ob.a;
  const bar = `<div class="steps">${steps.map((_, j) => `<span class="${j <= i ? 'on' : ''}"></span>`).join('')}</div>`;
  const nav = (ok = true, label = 'Continuar') => `<div class="row" style="margin-top:28px">${i > 0 ? '<button class="btn" data-a="ob-back">Voltar</button>' : ''}<button class="btn primary grow" data-a="ob-next" ${ok ? '' : 'disabled'}>${label}</button></div>`;
  if (s === 'welcome') return `<div class="stack-lg" style="padding-top:12vh">
    <div class="brand-hero">${logoSVG(96)}</div><h1 style="font-size:40px">Ascenda</h1>
    <p style="font-size:20px;font-weight:700;color:var(--accent)">Suba um dia de cada vez.</p>
    <p class="muted" style="font-size:17px">66 dias para reiniciar sua vida. Missões diárias que cabem no seu tempo, com XP, níveis e sequências para transformar sono, corpo, mente, estudo, leitura e dinheiro em hábitos.</p>
    <p class="muted small">Seus dados ficam só neste aparelho. Sem conta, sem mensalidade.</p>
    <button class="btn primary block" data-a="ob-next">Começar</button></div>`;
  if (s === 'name') return `${bar}<div class="stack-lg"><h1>Como podemos te chamar?</h1>
    <input id="ob-name" placeholder="Seu nome" value="${esc(a.name || '')}" autocomplete="given-name" maxlength="30">${nav()}</div>`;
  if (s === 'areas') return `${bar}<div class="stack-lg"><h1>O que você quer mudar?</h1><p class="muted">Escolha as áreas do seu programa. Dá para mudar depois.</p>
    <div>${CORE_AREAS.map(k => [k, AREAS[k]]).map(([k, v]) =>
      `<button class="option ${a.areas.includes(k) ? 'on' : ''}" data-a="ob-area" data-k="${k}">${v.icon} ${v.name}</button>`).join('')}</div>${nav(a.areas.length > 0)}</div>`;
  if (s === 'work') return `${bar}<div class="stack-lg"><h1>Quantas horas você trabalha ou estuda por dia?</h1><p class="muted">As missões vão caber no seu tempo livre. Em dias de trabalho, as maiores encolhem.</p>
    <div>${WORK_OPTS.map(([h, l]) => `<button class="option ${a.work === h ? 'on' : ''}" data-a="ob-work" data-v="${h}">${l}</button>`).join('')}</div>${nav(a.work !== undefined)}</div>`;
  if (s === 'wake') return `${bar}<div class="stack-lg"><h1>Que horas você quer acordar?</h1><p class="muted">Vamos montar o horário de dormir a partir disso (8 horas antes).</p>
    <input id="ob-wake" type="time" value="${a.wake}">${nav()}</div>`;
  if (OB_Q[s]) return `${bar}<div class="stack-lg"><h1>${OB_Q[s].q}</h1><div>${OB_Q[s].o.map(([v, label]) =>
    `<button class="option ${a[s] === v ? 'on' : ''}" data-a="ob-pick" data-k="${s}" data-v="${v}">${label}</button>`).join('')}</div>${nav(!!a[s])}</div>`;
  if (s === 'hard') return `${bar}<div class="stack-lg"><h1>Escolha a dificuldade</h1>
    <button class="option ${!a.hard ? 'on' : ''}" data-a="ob-hard" data-v="0"><b>Normal</b><br><span class="muted small">Complete 70% das missões para manter a sequência.</span></button>
    <button class="option ${a.hard ? 'on' : ''}" data-a="ob-hard" data-v="1"><b>💀 Modo Difícil</b><br><span class="muted small">Precisa completar 100%. Dia perdido custa 50 XP e 25 moedas.</span></button>${nav()}</div>`;
  if (s === 'result') {
    const scored = a.areas.filter(k => OB_Q[k]).map(k => ({ k, sc: OB_Q[k].o.find(o => o[0] === a[k])[2] }));
    const strong = scored.filter(x => x.sc === 2), weak = scored.filter(x => x.sc === 0);
    const focus = [...scored].sort((x, y) => x.sc - y.sc)[0];
    const names = arr => arr.length ? arr.map(x => `${AREAS[x.k].icon} ${AREAS[x.k].name}`).join(', ') : '—';
    return `${bar}<div class="stack-lg"><h1>Sua avaliação</h1>
      <div class="card stack"><h3>💪 Pontos fortes</h3><p class="muted">${names(strong)}</p></div>
      <div class="card stack"><h3>🕳️ Pontos cegos</h3><p class="muted">${names(weak)}</p></div>
      <div class="card stack"><h3>🎯 Comece por aqui</h3><p class="muted">${focus ? `${AREAS[focus.k].icon} ${AREAS[focus.k].name}: é onde você tem mais a ganhar nas primeiras semanas.` : '—'}</p></div>
      <div class="card stack"><h3>🗓️ Seu programa</h3><p class="muted">66 dias, com missões que ficam um pouco mais difíceis a cada semana. Acordar às ${a.wake}${a.hard ? ', no Modo Difícil' : ''}.</p></div>
      ${nav(true, 'Iniciar meu programa')}</div>`;
  }
}
function obNext() {
  const steps = obSteps(), s = steps[UI.ob.step], a = UI.ob.a;
  if (s === 'name') { a.name = $('#ob-name').value.trim(); if (!a.name) return toast('Digite seu nome'); }
  if (s === 'wake') a.wake = $('#ob-wake').value || '06:30';
  if (s === 'result') return finishOnboarding();
  UI.ob.step++; render();
}
function finishOnboarding() {
  const a = UI.ob.a, t = today();
  S.profile = {
    name: a.name, wake: a.wake, workHours: a.work ?? 8, workDays: [1, 2, 3, 4, 5], areas: a.areas, hardMode: !!a.hard, createdAt: t,
    baseline: { agua: +(a.agua || 1500), ex: +(a.exercicio || 15), tela: Math.max(30, +(a.tela || 120) - 15) },
    answers: Object.fromEntries(Object.keys(OB_Q).map(k => [k, a[k]])),
  };
  S.program = { start: t, length: 66, round: 1, weekOffset: 0 };
  S.lastProcessed = addDays(t, -1); S.lastReview = weekStart(t);
  UI.tab = 'hoje'; UI.viewDate = t;
  commit(); dailyCard();
}

/* ---------- Hoje ---------- */
function questHTML(q, rec, editable) {
  const done = isDone(q, rec), a = AREAS[q.area] || AREAS.custom, cnt = q.type === 'count', v = rec.done[q.id] || 0;
  // A linha inteira é tocável: marca a missão (ou soma no contador). O botão ↗ abre a ferramenta ligada a ela.
  const tap = editable ? (cnt ? `data-a="cnt" data-id="${q.id}" data-d="1"` : `data-a="toggle" data-id="${q.id}"`) : '';
  const right = cnt
    ? `<div class="counter">${editable ? `<button class="icon-btn sm" data-a="cnt" data-id="${q.id}" data-d="-1" aria-label="Menos">−</button>` : ''}<b>${v}/${q.target}</b>${editable ? `<button class="icon-btn sm" data-a="cnt" data-id="${q.id}" data-d="1" aria-label="Mais">+</button>` : ''}</div>`
    : `<span class="check" aria-hidden="true">${done ? '✓' : ''}</span>`;
  const meta = [DIFF[q.diff], `+${q.xp} XP`, q.min ? `${q.min} min` : '', q.meta || ''].filter(Boolean).join(' · ');
  return `<div style="--ac:${areaColor(q.area)}" class="quest d${q.diff} ${done ? 'done' : ''} ${UI.justDone === q.id ? 'just' : ''} ${editable ? 'tappable' : ''}" ${tap} ${editable ? 'role="button"' : ''}>
    <div class="q-icon">${a.icon}</div>
    <div class="grow"><div class="q-title">${esc(q.title)}</div><div class="q-meta">${meta}</div>${cnt ? `<div class="mini"><span style="width:${Math.min(100, v / q.target * 100)}%"></span></div>` : ''}</div>
    ${q.link ? `<button class="link-btn" data-a="open" data-sub="${q.link}" ${q.min ? `data-min="${q.min}"` : ''} aria-label="Abrir ferramenta">${ic("arrow")}</button>` : ''}${right}</div>`;
}
const ring = (pct, size = 96, sw = 9) => {
  const r = size / 2 - sw, c = 2 * Math.PI * r, h = size / 2;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${h}" cy="${h}" r="${r}" stroke="var(--surface-2)" stroke-width="${sw}" fill="none"/>
    <circle cx="${h}" cy="${h}" r="${r}" stroke="var(--accent)" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}" transform="rotate(-90 ${h} ${h})" style="transition:stroke-dashoffset .5s"/></svg>`;
};
function weekStrip(d) {
  const a = weekStart(d), t = today(), P = S.program, end = addDays(P.start, P.length - 1);
  const prevOk = a > P.start, nextOk = addDays(a, 7) <= end;
  return `<div class="week-nav"><button class="icon-btn sm" data-a="day" data-d="-7" ${prevOk ? '' : 'disabled'} aria-label="Semana anterior">‹</button><div class="week">${Array.from({ length: 7 }, (_, i) => {
    const x = addDays(a, i), out = x < P.start || x > end, rec = dayRec(x), r = !out && x <= t ? ratio(x) : 0;
    const st = out || x > t ? '' : x === t ? 'now' : rec.frozen ? 'fz' : r >= threshold() ? 'ok' : 'miss';
    return `<button class="wd ${x === d ? 'sel' : ''} ${st} ${out ? 'out' : ''}" ${out ? 'disabled' : `data-a="goto" data-d="${x}"`}><span>${WEEKDAYS[parseD(x).getDay()]}</span><b>${parseD(x).getDate()}</b><i><em style="width:${Math.round(r * 100)}%"></em></i></button>`;
  }).join('')}</div><button class="icon-btn sm" data-a="day" data-d="7" ${nextOk ? '' : 'disabled'} aria-label="Próxima semana">›</button></div>`;
}
function viewHoje() {
  const t = today(), d = UI.viewDate, n = dayNum(d), P = S.program;
  const qs = questsFor(d), rec = dayRec(d), done = qs.filter(q => isDone(q, rec)).length;
  const pct = qs.length ? Math.round(done / qs.length * 100) : 0;
  const li = levelInfo(S.xp), rank = rankFor(li.level), isToday = d === t;
  const hour = new Date().getHours();
  const hi = hour < 5 ? 'Boa madrugada' : hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
  const need = Math.ceil(threshold() * qs.length), left = Math.max(0, need - done);
  const status = isToday
    ? (qs.length && done === qs.length ? 'Dia perfeito! 🏆' : left ? `Faltam ${left} para manter a sequência` : 'Sequência garantida hoje ✅')
    : d < t ? (rec.frozen ? '❄️ Salvo por congelamento' : rec.penalty ? '💀 Dia perdido' : ratio(d) >= threshold() ? '✅ Sequência mantida' : 'Dia encerrado')
    : 'Prévia das missões';
  const dayLabel = isToday ? 'Hoje' : fmtDate(d);
  const mins = isToday ? dayMinutes(d) : 0, budget = timeBudget(d);
  const banners = !isToday ? '' : [
    !S.planApplied ? planCard() : '',
    dayNum(t) === 1 && hour >= 11 && !rec.startedAt && !rec.lateNo ? `<div class="card stack banner" style="border-color:var(--gold)"><h3>🌅 Começou o dia agora?</h3><p class="small">Já são ${fromMin(new Date().getHours() * 60 + new Date().getMinutes())}. Ajusto as missões <b>só de hoje</b> para o que ainda dá tempo até dormir. Amanhã volta o plano completo.</p><div class="row"><button class="btn primary grow" data-a="late-start">Ajustar hoje</button><button class="btn grow" data-a="late-no">Não precisa</button></div></div>` : '',
    rec.startedAt ? `<div class="card tight row banner"><span style="font-size:22px">🌅</span><p class="small grow">Hoje começou às ${rec.startedAt}: só entrou o que cabe até dormir.</p><button class="btn sm" data-a="late-undo">Desfazer</button></div>` : '',
    !isStandalone() && !S.installDismissed ? `<div class="card tight row banner"><span style="font-size:22px">📲</span><p class="small grow">Instale no iPhone: no Safari, toque em <b>Compartilhar</b> › <b>Adicionar à Tela de Início</b>.</p><button class="icon-btn sm" data-a="install-x" aria-label="Fechar">✕</button></div>` : '',
    S.profile.workHours === undefined ? `<div class="card stack banner"><h3>⏰ Quantas horas você trabalha por dia?</h3><p class="small muted">Para as missões caberem no seu tempo livre.</p><div class="row wrap">${WORK_OPTS.map(([h]) => `<button class="chip" data-a="set-work" data-v="${h}">${h ? h + (h === 10 ? 'h+' : 'h') : 'Não trabalho'}</button>`).join('')}</div></div>` : '',
    !S.routineSeen && !S.extra.length ? `<div class="card stack banner"><div class="row between"><h3>🌱 Monte sua rotina</h3><button class="icon-btn sm" data-a="routine-dismiss" aria-label="Fechar">✕</button></div><p class="small muted">Estudar, aprender algo novo, voltar a ler, malhar, cuidar da casa e da cabeça. Missões prontas, com dificuldade e XP definidos.</p><button class="btn primary block" data-a="open" data-sub="rotina">Ver missões prontas</button></div>` : '',
    hour >= 18 && left > 0 && S.streak >= 2 ? `<div class="card tight row banner risk"><span style="font-size:22px">🔥</span><p class="small grow">Sua sequência de <b>${S.streak} dias</b> está em jogo: faltam <b>${left}</b> ${left === 1 ? 'missão' : 'missões'}.${rec.light ? '' : ' Sem tempo? Use o Dia corrido.'}</p></div>` : '',
    S.boostAsk ? `<div class="card stack banner" style="border-color:var(--accent)"><h3>🚀 7 dias com 100%!</h3><p class="small muted">Você está pronto para missões um pouco mais desafiadoras. Quer subir um nível?</p><div class="row"><button class="btn primary grow" data-a="boost" data-v="1">Subir</button><button class="btn grow" data-a="boost" data-v="0">Agora não</button></div></div>` : '',
    S.easeAll && S.easeAll >= t ? `<div class="card tight row banner"><span style="font-size:22px">😌</span><p class="small grow">Os últimos dias foram pesados, então aliviei suas missões até ${fmtDate(S.easeAll)}: consistência primeiro.</p></div>` : '',
    ...billsDue().map(b => `<div class="card tight row banner risk"><span style="font-size:22px">🧾</span><p class="small grow"><b>${esc(b.name)}</b> (${brl(b.v)}) ${b.days < 0 ? `venceu há ${-b.days} dia(s)` : b.days === 0 ? 'vence hoje' : `vence em ${b.days} dia(s)`}</p><button class="btn sm primary" data-a="bill-pay" data-id="${b.id}">Paguei</button></div>`),
    dayNum(t) >= 7 && (!S.lastBackup || diffDays(S.lastBackup, t) >= 14) ? `<div class="card tight row banner"><span style="font-size:22px">💾</span><p class="small grow">${S.lastBackup ? `Último backup há ${diffDays(S.lastBackup, t)} dias.` : 'Você ainda não fez backup.'} Seus dados ficam só neste celular.</p><button class="btn sm primary" data-a="backup">Salvar</button></div>` : '',
  ].join('');
  const groups = SLOTS.map(([k]) => { const label = slotLabel(k, d);
    const g = qs.filter(q => q.slot === k); if (!g.length) return '';
    const gd = g.filter(q => isDone(q, rec)).length, all = gd === g.length;
    // Grupo todo concluído vira uma linha só (toque para abrir).
    if (all && !(UI.openSlots || {})[k]) return `<button class="slot-done" data-a="slot-open" data-k="${k}"><span>${label}</span><span>${ic('check')} ${gd}/${g.length} · ver</span></button>`;
    return `<div class="slot-h"><h3>${label}</h3><span class="muted small">${all ? `<button data-a="slot-open" data-k="${k}">recolher</button> · ` : ''}${gd}/${g.length}</span></div>${g.map(q => questHTML(q, rec, isToday)).join('')}`;
  }).join('');
  // "Agora": a próxima missão que faz sentido para o horário.
  const slotNow = shiftNow().slot, pending = qs.filter(q => !isDone(q, rec));
  const nq = isToday ? (pending.find(q => q.slot === slotNow) || pending[0]) : null;
  const nowCard = !nq ? '' : `<div class="now-card" style="--ac:${areaColor(nq.area)}"><div class="row between"><span class="tag">${shiftNow().working ? "Próximo" : "Agora"} · ${slotLabel(nq.slot, d)}</span><span class="muted small">${pending.length} pendente${pending.length === 1 ? '' : 's'}</span></div>
    <div class="row" style="margin-top:8px;gap:12px"><div class="q-icon">${(AREAS[nq.area] || AREAS.custom).icon}</div><div class="grow"><h3>${esc(nq.title)}</h3><p class="muted small">${DIFF[nq.diff]} · +${nq.xp} XP${nq.min ? ` · ${nq.min} min` : ''}</p></div></div>
    <div class="row" style="margin-top:12px">${nq.type === 'count' ? `<button class="btn primary grow" data-a="cnt" data-id="${nq.id}" data-d="1">＋${nq.step} (${rec.done[nq.id] || 0}/${nq.target})</button>` : `<button class="btn primary grow" data-a="toggle" data-id="${nq.id}">${ic('check')} Concluir</button>`}${nq.link ? `<button class="btn grow" data-a="open" data-sub="${nq.link}" ${nq.min ? `data-min="${nq.min}"` : ''}>Abrir ${ic('arrow')}</button>` : ''}</div></div>`;
  return `
  <div class="topbar"><div><p class="muted small">${hi}, ${esc(S.profile.name)}</p><h2>${fmtLong(t).replace(/^./, c => c.toUpperCase())}</h2></div>
    <div class="pills"><button class="pill" data-a="tab" data-tab="progresso" aria-label="Sequência">${ic("flame", "flame")} ${currentStreak()}</button><button class="pill" data-a="tab" data-tab="loja" aria-label="Moedas">${ic("coin", "coin")} ${S.coins}</button></div></div>
  ${banners}
  <div class="card hero">
    <div class="row" style="gap:16px;align-items:center">
      <div class="ring-wrap">${ring(pct)}<div class="ring-t"><b>${pct}%</b><span>${done}/${qs.length}</span></div></div>
      <div class="grow">
        <p class="muted small">${dayLabel} · dia ${clamp(n, 1, P.length)} de ${P.length}${P.round > 1 ? ` · rodada ${P.round}` : ''}</p>
        <h3 style="margin:4px 0 10px">${status}</h3>
        <div class="row between small muted"><span>Nível ${li.level} · ${rank.name}</span><span>${li.cur}/${li.need} XP</span></div>
        <div class="progress gold thin" style="margin-top:6px"><span style="width:${li.cur / li.need * 100}%"></span></div>
      </div>
    </div>
    <div class="row between small muted" style="margin-top:14px"><span>⛰️ Trilha de ${P.length} dias · faltam ${Math.max(0, P.length - n)}</span><span>❄️ ${S.freezes} · ${S.profile.hardMode ? '💀 Difícil' : `meta ${Math.round(threshold() * 100)}%`}</span></div>
    <button data-a="tab" data-tab="progresso" style="display:block;width:100%" aria-label="Ver a trilha">${ridgeSVG(clamp(n, 1, P.length), P.length)}</button>
  </div>
  ${weekStrip(d)}
  ${isToday && S.moods[t] === undefined ? `<div class="card tight mood-card"><p class="small muted">Como você está hoje?</p><div class="row">${MOODS.map((e, i) => `<button class="chip grow" data-a="mood-day" data-v="${i}" aria-label="Humor ${i + 1}">${e}</button>`).join('')}</div></div>` : ''}
  ${isToday ? `<div class="timebar"><span class="small grow">${S.profile.shift && shiftLine() ? `<b>${shiftLine()}</b><br>` : ""}⏱️ ~${mins} min de missões · ideal até ~${budget} min${isWorkday(d) ? ' (dia de trabalho)' : ' (folga)'}${mins > budget * 1.25 && !rec.light ? ' · <b style="color:var(--gold)">pesado</b>' : ''}</span><button class="btn sm ${rec.light ? 'primary' : ''}" data-a="light">${rec.light ? '😮‍💨 Dia corrido' : 'Dia corrido?'}</button></div>` : ''}
  ${isToday && rec.light ? '<p class="muted small" style="margin:6px 2px 0">Tudo na versão mínima e as missões longas saem de hoje. Fazer o mínimo também conta. 💪</p>' : ''}
  ${nowCard}
  ${groups || '<div class="card muted" style="margin-top:14px">Nenhuma missão. Adicione uma abaixo.</div>'}
  ${isToday ? `<div class="row" style="margin-top:16px"><button class="btn grow" data-a="new-quest">＋ Missão</button><button class="btn grow" data-a="open" data-sub="travado">🤔 Travado?</button></div><div class="row" style="margin-top:10px"><button class="btn grow" data-a="open" data-sub="sos">🫂 Dia ruim</button>${S.fin ? `<button class="btn grow" data-a="sp-add">💸 Gasto</button>` : ""}</div>` : `<button class="btn block" style="margin-top:16px" data-a="day-today">Voltar para hoje</button>`}
  ${isToday ? bossCard() : ""}
  ${isToday ? slipsCard() : ""}
  ${S.planApplied ? goalsCard() : ""}
  <div class="section-title"><h3>Atalhos</h3></div>
  <div class="grid-3">
    <button class="tool" data-a="open" data-sub="foco" style="--tc:#4f8cff"><span class="tic">${ic("timer")}</span><b class="small">Foco</b></button>
    <button class="tool" data-a="open" data-sub="${S.fin ? "financas" : "meditacao"}" style="--tc:${S.fin ? "#e6c34a" : "#b98cff"}"><span class="tic">${ic(S.fin ? "wallet" : "lotus")}</span><b class="small">${S.fin ? 'Finanças' : 'Meditar'}</b></button>
    <button class="tool" data-a="open" data-sub="diario" style="--tc:#ff6fae"><span class="tic">${ic("note")}</span><b class="small">Diário</b></button>
  </div>`;
}

function addQuestChooser() {
  openModal(`<div class="stack"><h2>Adicionar missão</h2>
    <button class="option" data-a="open" data-sub="rotina"><b>✨ Escolher missões prontas</b><br><span class="muted small">Estudo, leitura, treino, casa, dinheiro… com dificuldade e XP já definidos.</span></button>
    <button class="option" data-a="nq-new"><b>✍️ Criar a minha</b><br><span class="muted small">Você escreve, o app calcula a dificuldade e o XP.</span></button>
    <button class="btn block" data-a="close">Cancelar</button></div>`);
}

function nqPreview() {
  const el = $('#nq-preview'); if (!el) return;
  const e = estimateQuest($('#nq-title').value, UI.nqMin);
  const why = e.fromTitle ? `pelo tempo no nome (${e.m} min)` : `por levar cerca de ${e.m} min`;
  el.innerHTML = `<b>${DIFF[e.d]} · +${10 * e.d} XP</b><br><span class="muted small">Calculado ${why}${e.bump ? ', e um nível acima por exigir mais esforço' : ''}.</span>`;
}
function newQuestModal(edit) {
  const c = edit ? S.custom.find(x => x.id === edit) : { title: '', area: 'custom', min: 15 };
  UI.nqMin = c.min || 15; UI.nqSlot = c.slot || 'dia';
  openModal(`<div class="stack"><h2>${edit ? 'Editar missão' : 'Nova missão'}</h2>
    <input id="nq-title" placeholder="Ex.: Violão 20 min, Arrumar a cama…" value="${esc(c.title)}" maxlength="60" data-c="nq-title">
    <select id="nq-area">${Object.entries(AREAS).map(([k, v]) => `<option value="${k}" ${c.area === k ? 'selected' : ''}>${v.icon} ${v.name}</option>`).join('')}</select>
    <p class="small muted">Quanto tempo leva, mais ou menos?</p>
    <div class="row">${[[5, '5 min'], [15, '15 min'], [30, '30 min'], [60, '1 h+']].map(([m, l]) => `<button class="chip grow ${UI.nqMin === m ? 'on' : ''}" data-a="nq-min" data-v="${m}" style="justify-content:center">${l}</button>`).join('')}</div>
    <p class="small muted">Quando você costuma fazer?</p>
    <div class="row">${SLOTS.map(([k, l]) => `<button class="chip grow ${UI.nqSlot === k ? 'on' : ''}" data-a="nq-slot" data-v="${k}" style="justify-content:center">${l.split(' ')[0]} ${k === 'manha' ? 'Manhã' : k === 'dia' ? 'Dia' : 'Noite'}</button>`).join('')}</div>
    <div class="card tight" id="nq-preview"></div>
    <button class="btn primary block" data-a="nq-save" data-id="${edit || ''}">Salvar</button>
    ${edit ? `<button class="btn danger block" data-a="nq-del" data-id="${edit}">Excluir missão</button>` : ''}
    <button class="btn block" data-a="close">Cancelar</button></div>`);
  nqPreview();
}

/* ---------- Finanças ---------- */
const brl = v => { v = +v || 0; const f = Number.isInteger(v) ? 0 : 2; return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: f, maximumFractionDigits: f }); };
const round5 = v => Math.max(5, Math.round(v / 5) * 5);
const weekStart = d => { const wd = (parseD(d).getDay() + 6) % 7; return addDays(d, -wd); }; // segunda-feira
const finWeek = () => Math.min(10, Math.ceil(Math.max(1, dayNum(today())) / 7));
function finTargets(w = finWeek()) {
  const F = S.fin, M = FIN_MODES[F.mode], inc = +F.income || 0;
  const weekend = inc ? round5(inc * M.weekend) : M.def.weekend;
  let save;
  if (F.mode === 'quebrado') save = Math.min(50, 10 + 5 * (w - 1));
  else save = round5((inc ? inc * M.save / 4 : M.def.save) * (1 + 0.05 * (w - 1)));
  return { weekend, save };
}
const weekSaved = d => { const a = weekStart(d), b = addDays(a, 6); return sum(S.fin.saves.filter(x => x.date >= a && x.date <= b), 'v'); };
const weekendSpent = d => { const sat = addDays(weekStart(d), 5), sun = addDays(sat, 1); return sum(S.fin.spends.filter(x => x.date === sat || x.date === sun), 'v'); };
const debtLeft = x => Math.max(0, x.total - x.paid);
function finQuests(d, w) {
  const F = S.fin, wd = parseD(d).getDay(), T = finTargets(Math.min(10, w));
  const MIN = { anotar: 5, dividas: 10, negociar: 20, renda: 30, cortar: 10, planejar: 10, orcamento: 15, precos: 0, reserva: 5, assinaturas: 10, '48h': 0, fds: 0, 'fds-fim': 0, guardar: 5, revisar: 15, essencial: 0 };
  const q = (id, title, diff, extra = {}) => ({ id: 'f-' + id, area: 'grana', title, diff, link: 'financas', min: MIN[id] || 0, ...extra });
  const list = [q('anotar', 'Registrar os gastos do dia (ou marcar “não gastei”)', 1)];
  const tight = F.mode === 'quebrado' || F.mode === 'apertado';
  if (tight) list.push(q('essencial', 'Nada de gasto fora do essencial hoje', 2));
  const byDay = {
    quebrado: { 1: ['dividas', 'Atualizar a lista de dívidas e quanto falta', 1], 2: ['negociar', 'Tentar negociar uma dívida (app do banco, credor ou feirão oficial)', 3], 3: ['renda', '30 min buscando renda extra (bico, freela, vender algo)', 2, { scal: { floor: 15, tpl: m => `${m} min buscando renda extra (bico, freela, vender algo)` } }], 4: ['cortar', 'Cortar ou pausar um gasto que não é essencial', 2], 5: ['planejar', 'Planejar um fim de semana barato ou de graça', 1] },
    apertado: { 1: ['orcamento', 'Revisar o orçamento da semana', 1], 3: ['precos', 'Comparar preços antes de qualquer compra', 1], 5: ['planejar', 'Planejar um fim de semana barato', 1] },
    estavel: { 1: ['reserva', `Transferir ${brl(T.save)} para a reserva logo cedo`, 2], 3: ['assinaturas', 'Revisar assinaturas e gastos recorrentes', 1], 5: ['48h', 'Compra grande? Espere 48h antes de decidir', 1] },
    sobrando: { 1: ['reserva', `Transferir ${brl(T.save)} para a reserva ou investimento`, 2], 3: ['assinaturas', 'Revisar assinaturas e gastos recorrentes', 1], 5: ['48h', 'Compra grande? Espere 48h antes de decidir', 1] },
  }[F.mode][wd];
  if (byDay && !(byDay[0] === 'renda' && S.extra.includes('projeto-passo'))) list.push(q(...byDay)); // o projeto já é a renda extra
  if (wd === 6) list.push(q('fds', `Fim de semana: gastar no máximo ${brl(T.weekend)} (sábado + domingo)`, 2));
  if (wd === 0) {
    list.push(q('fds-fim', `Fechar o fim de semana abaixo de ${brl(T.weekend)}`, 2));
    list.push(q('guardar', `Meta da semana: guardar ${brl(T.save)}${F.mode === 'quebrado' ? ' (mini-reserva ou dívida)' : ''}`, F.mode === 'quebrado' ? 2 : 3));
    list.push(q('revisar', 'Revisar a semana: quanto entrou, saiu e foi pago', 1));
  }
  return list;
}
function finCheck() {
  if (!S.fin) return;
  const t = today(), wd = parseD(t).getDay(), T = finTargets();
  if (wd === 0 && weekSaved(t) >= T.save) completeQuest('f-guardar');
}

/* Contas fixas: vencem todo mês no mesmo dia. */
const monthKey = d => d.slice(0, 7);
function billDue(b, d = today()) {
  const [y, m] = d.split('-').map(Number), last = new Date(y, m, 0).getDate();
  return `${y}-${z(m)}-${z(Math.min(b.day, last))}`;
}
const billPaid = (b, d = today()) => ((S.fin.billsPaid || {})[monthKey(d)] || []).includes(b.id);
function billsDue() {
  if (!S.fin || !S.fin.bills) return [];
  const t = today();
  return S.fin.bills.filter(b => !billPaid(b)).map(b => ({ ...b, days: diffDays(t, billDue(b)) })).filter(b => b.days <= 2);
}

/* Previsão de quitação: simula mês a mês, com juros, pagando o valor mensal na dívida-foco (menor primeiro). */
function debtForecast(monthly) {
  const ds = S.fin.debts.filter(x => debtLeft(x) > 0).map(x => ({ id: x.id, b: debtLeft(x), r: (x.rate || 0) / 100 }));
  if (!ds.length || !(monthly > 0)) return null;
  const done = {};
  for (let m = 1; m <= 120; m++) {
    ds.forEach(x => { if (x.b > 0) x.b *= 1 + x.r; });
    let pay = monthly;
    for (const x of ds.filter(x => x.b > 0).sort((a, b) => a.b - b.b)) { const p = Math.min(pay, x.b); x.b -= p; pay -= p; if (x.b <= 0.01) { x.b = 0; done[x.id] = m; } if (pay <= 0) break; }
    if (ds.every(x => x.b === 0)) return { months: m, done };
  }
  return { months: null, done };
}
const monthName = n => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return d.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' }); };

function finExtrasHTML() {
  const F = S.fin, t = today(), bills = F.bills || [];
  // Gastos do mês por categoria
  const mk = monthKey(t), ms = F.spends.filter(x => monthKey(x.date) === mk);
  const cats = SPEND_CATS.map(c => ({ c, v: sum(ms.filter(x => x.cat === c), 'v') })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
  const max = Math.max(1, ...cats.map(x => x.v));
  const fc = F.monthly ? debtForecast(F.monthly) : null;
  const totalLeft = F.debts.reduce((s, x) => s + debtLeft(x), 0);
  return `
  ${totalLeft > 0 ? `<div class="card stack" style="margin-top:10px"><h3>🗓️ Quando fico livre?</h3>
    ${F.monthly ? (fc && fc.months ? `<p>Pagando <b>${brl(F.monthly)}</b> por mês, você quita tudo em <b>~${fc.months} ${fc.months === 1 ? 'mês' : 'meses'}</b> (${monthName(fc.months)}).</p>
      ${F.debts.filter(x => fc.done[x.id]).map(x => `<div class="row between small"><span>${esc(x.name)}</span><span class="muted">${monthName(fc.done[x.id])}</span></div>`).join('')}`
      : `<p class="small" style="color:var(--gold)">Com ${brl(F.monthly)} por mês os juros crescem mais rápido que o pagamento. Vale tentar negociar um desconto ou parcelamento sem juros.</p>`) : '<p class="small muted">Diga quanto consegue pagar por mês, somando todas as dívidas, e o app calcula quando você fica livre.</p>'}
    <button class="btn sm" data-a="fin-monthly">${F.monthly ? 'Mudar valor mensal' : 'Definir quanto posso pagar'}</button></div>` : ''}
  <div class="section-title"><h3>🧾 Contas fixas</h3><button class="btn sm" data-a="bill-add">＋ Conta</button></div>
  <div class="card">${bills.map(b => { const paid = billPaid(b), days = diffDays(t, billDue(b));
    return `<div class="list-item"><div class="grow"><b class="small">${esc(b.name)}</b><p class="muted small">${brl(b.v)} · todo dia ${b.day}${paid ? ' · ✅ paga este mês' : days < 0 ? ` · <span style="color:var(--danger)">atrasada</span>` : days <= 2 ? ' · vence logo' : ''}</p></div>
      ${paid ? '' : `<button class="btn sm primary" data-a="bill-pay" data-id="${b.id}">Paguei</button>`}<button class="btn sm" data-a="bill-del" data-id="${b.id}">✕</button></div>`; }).join('') || '<p class="muted small">Aluguel, luz, internet, parcela do acordo… O app avisa na tela Hoje 2 dias antes de vencer.</p>'}</div>
  <div class="section-title"><h3>📊 Gastos do mês</h3><b class="small">${brl(sum(ms, 'v'))}</b></div>
  <div class="card stack">${cats.map(x => `<div><div class="row between small"><span>${x.c}</span><b>${brl(x.v)}</b></div><div class="progress thin" style="margin-top:4px"><span style="width:${x.v / max * 100}%"></span></div></div>`).join('') || '<p class="muted small">Registre seus gastos para ver para onde o dinheiro vai.</p>'}</div>`;
}

function viewFinancas() {
  if (!S.fin || UI.finSetup) {
    const sel = UI.finMode || (S.fin && S.fin.mode);
    return `${header('Finanças')}
    <h2 style="margin-bottom:6px">Como está sua situação hoje?</h2>
    <p class="muted small" style="margin-bottom:14px">Sem julgamento. As metas e desafios se ajustam a isso, e você pode mudar quando a situação melhorar.</p>
    ${Object.entries(FIN_MODES).map(([k, M]) => `<button class="option ${sel === k ? 'on' : ''}" data-a="fin-mode" data-v="${k}"><b>${M.icon} ${M.name}</b><br><span class="muted small">${M.desc}</span></button>`).join('')}
    <div class="card stack" style="margin-top:14px"><label class="small muted">Quanto entra por mês, mais ou menos? (opcional)</label>
      <input id="fin-income" type="text" inputmode="decimal" autocomplete="off" placeholder="Ex.: 2500" value="${S.fin && S.fin.income ? S.fin.income : ''}">
      <p class="muted small">Serve só para calcular metas do seu tamanho. Fica salvo apenas no seu celular.</p></div>
    <button class="btn primary block" style="margin-top:14px" data-a="fin-start" ${sel ? '' : 'disabled'}>${S.fin ? 'Salvar' : 'Começar'}</button>
    ${S.fin ? '<button class="btn block" style="margin-top:10px" data-a="fin-cancel">Cancelar</button>' : ''}`;
  }
  const F = S.fin, M = FIN_MODES[F.mode], t = today(), T = finTargets();
  const saved = weekSaved(t), spentWknd = weekendSpent(t);
  const todaySp = F.spends.filter(x => x.date === t), noSpend = F.noSpend.includes(t);
  const debts = [...F.debts].sort((a, b) => (debtLeft(a) === 0) - (debtLeft(b) === 0) || debtLeft(a) - debtLeft(b));
  const totalLeft = sum(F.debts.map(x => ({ v: debtLeft(x) })), 'v'), totalAll = sum(F.debts, 'total');
  const focus = debts.find(x => debtLeft(x) > 0);
  const allPaid = F.debts.length > 0 && totalLeft === 0;
  return `${header('Finanças')}
  <div class="card row between"><div><p class="muted small">Sua situação</p><h3>${M.icon} ${M.name}</h3></div><button class="btn sm" data-a="fin-edit">Mudar</button></div>
  ${allPaid && F.mode === 'quebrado' ? `<div class="card stack" style="margin-top:12px;border-color:var(--accent)"><h3>🎉 Você quitou todas as dívidas!</h3><p class="small muted">Que tal passar para o modo de guardar dinheiro? As metas sobem conforme você melhora.</p><button class="btn primary block" data-a="fin-upgrade">Passar para o modo Apertado/Guardar</button></div>` : ''}
  <div class="section-title"><h3>Esta semana</h3><span class="muted small">metas de ${brl(T.save)} e ${brl(T.weekend)}</span></div>
  <div class="card stack">
    <div class="row between small"><span>🐷 Guardar ${F.mode === 'quebrado' ? '(mini-reserva ou dívida)' : ''}</span><b>${brl(saved)} / ${brl(T.save)}</b></div>
    <div class="progress"><span style="width:${clamp(saved / T.save * 100, 0, 100)}%"></span></div>
    <button class="btn sm" data-a="fin-save">＋ Guardei dinheiro</button>
    <div class="row between small" style="margin-top:8px"><span>🎉 Fim de semana (sáb + dom)</span><b>${brl(spentWknd)} / ${brl(T.weekend)}</b></div>
    <div class="progress ${spentWknd > T.weekend ? 'gold' : ''}"><span style="width:${clamp(spentWknd / T.weekend * 100, 0, 100)}%"></span></div>
    <p class="muted small">${spentWknd > T.weekend ? 'Passou do limite. Tudo bem: semana que vem tem outra chance.' : 'Os gastos de sábado e domingo entram aqui automaticamente.'}</p>
  </div>
  <div class="section-title"><h3>Gastos de hoje</h3><b class="small">${brl(sum(todaySp, 'v'))}</b></div>
  <div class="card">
    ${todaySp.map(x => `<div class="list-item"><div class="grow"><b class="small">${esc(x.cat)}</b>${x.note ? `<p class="muted small">${esc(x.note)}</p>` : ''}</div><b>${brl(x.v)}</b><button class="btn sm" data-a="sp-del" data-id="${x.id}">✕</button></div>`).join('') || `<p class="muted small">${noSpend ? '✅ Você marcou que não gastou nada hoje.' : 'Nada registrado ainda.'}</p>`}
    <div class="row" style="margin-top:10px"><button class="btn primary grow" data-a="sp-add">＋ Gasto</button>${todaySp.length || noSpend ? '' : '<button class="btn grow" data-a="sp-none">Não gastei nada</button>'}</div>
  </div>
  <div class="section-title"><h3>💳 Dívidas</h3><button class="btn sm" data-a="debt-add">＋ Dívida</button></div>
  ${F.debts.length ? `<div class="card stack"><div class="row between small"><span>Falta pagar</span><b>${brl(totalLeft)}</b></div>
    <div class="progress"><span style="width:${totalAll ? (1 - totalLeft / totalAll) * 100 : 0}%"></span></div><p class="muted small">${brl(totalAll - totalLeft)} já pagos de ${brl(totalAll)}</p></div>
    ${debts.map(x => { const left = debtLeft(x); return `<div class="card stack" style="margin-top:10px;${x === focus ? 'border-color:var(--accent)' : ''}">
      <div class="row between"><div><b>${esc(x.name)}</b>${x === focus ? ' <span class="chip on" style="padding:2px 8px;font-size:11px">foque nesta</span>' : ''}${left === 0 ? ' ✅' : ''}<p class="muted small">Falta ${brl(left)} de ${brl(x.total)}${x.rate ? ` · juros ${x.rate}% ao mês` : ''}</p></div></div>
      <div class="progress"><span style="width:${x.total ? (x.paid / x.total) * 100 : 0}%"></span></div>
      <div class="row">${left > 0 ? `<button class="btn sm primary" data-a="debt-pay" data-id="${x.id}">Paguei</button>` : ''}<button class="btn sm" data-a="debt-del" data-id="${x.id}">Excluir</button></div></div>`; }).join('')}
    <p class="muted small" style="margin-top:8px">“Foque nesta” = a menor dívida (método bola de neve): pague o mínimo nas outras e jogue o que sobrar nela. Quitar a primeira rápido dá ânimo para as próximas.</p>`
    : `<div class="card"><p class="muted small">${F.mode === 'quebrado' ? 'Cadastre suas dívidas para ver quanto falta e qual atacar primeiro.' : 'Nenhuma dívida cadastrada. 🙌'}</p></div>`}
  ${finExtrasHTML()}
  ${F.mode === 'quebrado' ? `<div class="section-title"><h3>🧭 Plano para se reerguer</h3><span class="muted small">${F.steps.length}/${RECOVERY_STEPS.length}</span></div>
  <div class="card">${RECOVERY_STEPS.map((st, i) => { const ok = F.steps.includes(i); return `<div class="list-item" style="align-items:flex-start"><button class="check" style="${ok ? 'background:var(--accent);border-color:var(--accent)' : ''}" data-a="fin-step" data-i="${i}">${ok ? '✓' : ''}</button><div class="grow" style="${ok ? 'opacity:.6' : ''}"><b class="small">${i + 1}. ${esc(st.t)}</b><p class="muted small">${esc(st.d)}</p></div></div>`; }).join('')}</div>`
  : `<div class="card stack" style="margin-top:14px"><h3>💡 Dica</h3><p class="small muted">${F.mode === 'apertado' ? 'Guarde assim que o dinheiro entrar, não com o que sobrar no fim do mês. Mesmo pouco, o hábito importa mais que o valor.' : 'Primeiro uma reserva de emergência (de 3 a 6 meses dos seus gastos). Depois, metas maiores. Suas metas sobem um pouco a cada semana.'}</p></div>`}
  <p class="muted small center" style="margin-top:16px">O Ascenda ajuda a organizar e criar hábitos. Não é aconselhamento financeiro profissional.</p>`;
}

/* ---------- Montar rotina (missões prontas) ---------- */
function viewRotina() {
  const recs = LIBRARY.filter(L => L.rec);
  const allOn = recs.every(L => S.extra.includes(L.k));
  const wk = Math.min(10, Math.ceil(Math.max(1, dayNum(today())) / 7) + (S.program.weekOffset || 0));
  const item = L => {
    const on = S.extra.includes(L.k);
    const mm = L.m ? Math.min(L.m[2], L.m[0] + L.m[1] * (wk - 1)) : L.min, d = L.m ? diffFromMin(mm) : (L.d || diffFromMin(L.min));
    const when = L.days ? L.days.map(x => WEEKDAYS[x]).join(', ') : 'todo dia';
    const dur = mm ? ` · ~${mm} min${L.m ? ' (encolhe em dia cheio)' : ''}` : '';
    return `<div class="list-item"><div class="grow"><b class="small">${esc(L.m ? L.tpl(mm) : L.t)}</b><p class="muted" style="font-size:12px">${DIFF[d]} · +${10 * d} XP${dur} · ${when}${L.rec ? ' · ⭐ recomendada' : ''}</p></div>
      <button class="btn sm ${on ? '' : 'primary'}" data-a="lib-toggle" data-k="${L.k}">${on ? 'Remover' : 'Adicionar'}</button></div>`;
  };
  return `${header('Montar rotina')}
  <div class="card stack">
    <h3>🌱 Pacote recomeço</h3>
    <p class="muted small">Para uma fase nova, com mais tempo para você: estudar, aprender algo, voltar a ler, malhar, cuidar da cabeça, cozinhar e organizar o dinheiro. São ${recs.length} missões que ficam um pouco mais difíceis a cada semana.</p>
    <button class="btn ${allOn ? '' : 'primary'} block" data-a="lib-rec" ${allOn ? 'disabled' : ''}>${allOn ? '✅ Pacote adicionado' : 'Adicionar pacote recomeço'}</button>
  </div>
  <p class="muted small" style="margin:14px 0 4px">Ou escolha uma por uma. A dificuldade e o XP já vêm definidos. Hoje: <b>${questsFor(today()).length}</b> missões, ~${dayMinutes(today())} min (o ideal para hoje é até ~${timeBudget(today())} min). Missões grandes encolhem sozinhas nos dias de trabalho.</p>
  <button class="card row" style="width:100%;text-align:left;margin-top:14px" data-a="open" data-sub="financas"><span style="font-size:28px">💰</span><div class="grow"><b>Desafios financeiros</b><p class="muted small">${S.fin ? 'Ativos · ' + FIN_MODES[S.fin.mode].name : 'Metas de guardar, limite de fim de semana e plano para sair das dívidas'}</p></div><span class="muted">›</span></button>
  ${LIB_GROUPS.map(g => `<div class="section-title"><h3>${AREAS[g].icon} ${AREAS[g].name}</h3></div><div class="card">${LIBRARY.filter(L => L.area === g).map(item).join('')}</div>`).join('')}`;
}

/* ---------- Carta diária ---------- */
function drawCard() {
  const weights = { comum: 60, raro: 25, epico: 11, lendario: 4 };
  const pool = CARDS.filter(c => !S.cards.includes(c.id));
  const from = pool.length ? pool : CARDS;
  let roll = Math.random() * from.reduce((t, c) => t + weights[c.r], 0);
  for (const c of from) { roll -= weights[c.r]; if (roll <= 0) return c; }
  return from[0];
}
function dailyCard() {
  if (!S.profile || S.lastCardDate === today()) return;
  const c = drawCard(), isNew = !S.cards.includes(c.id);
  S.lastCardDate = today();
  if (isNew) { S.cards.push(c.id); S.coins += 5; }
  commit();
  openModal(`<div class="stack-lg"><p class="muted center small">Sua carta de hoje${isNew ? ' · nova! +5 🪙' : ''}</p>${cardHTML(c)}
    <button class="btn primary block" data-a="close">Bora</button></div>`);
}
const cardHTML = c => `<div class="mcard ${c.r}"><div class="row between small"><b>${c.cat}</b><span class="muted">${RARITY[c.r]}</span></div>
  <p class="quote">“${esc(c.text)}”</p><p class="muted small">#${z(c.id)} · Ascenda</p></div>`;

/* ---------- Ferramentas ---------- */
function viewTools() {
  const tools = [
    ['foco', 'timer', '#4f8cff', 'Timer de foco', 'Pomodoro e blocos de foco'],
    ['meditacao', 'lotus', '#b98cff', 'Meditação', 'Respiração guiada'],
    ['diario', 'note', '#ff6fae', 'Diário', 'Escreva ou dite'],
    ['treino', 'dumbbell', '#ff8a3d', 'Treino', 'Treinos prontos e registro'],
    ['livros', 'book', '#f4b740', 'Livros', S.reading ? `Lendo: ${S.reading.t}` : 'Livro atual e resumos'],
    ['financas', 'wallet', '#e6c34a', 'Finanças', S.fin ? FIN_MODES[S.fin.mode].name : 'Dívidas e metas'],
    ['tela', 'phoneoff', '#ff6b8a', 'Tempo de tela', 'Registro e detox'],
    ['rotina', 'sprout', '#2fd29b', 'Montar rotina', 'Missões prontas'],
    ['lembretes', 'bell', '#3ab7ff', 'Lembretes', 'Notificações e alarmes'],
    ['sos', 'heart', '#ff6fae', 'Dia ruim', 'Apoio rápido'],
    ['tenis', 'ball', '#d4e63a', 'Diário de tênis', S.tennis.length ? `${S.tennis.length} registros` : 'Jogos, placar e evolução'],
    ['travado', 'help', '#9aa3ae', 'Travado?', 'Destrave um hábito'],
    ['cartas', 'cards', '#a98bff', 'Cartas', `${S.cards.length}/${CARDS.length} coletadas`],
  ];
  return `${header('Ferramentas', false)}<div class="grid">${tools.map(([id, icn, col, n, d]) =>
    `<button class="tool" data-a="open" data-sub="${id}" style="--tc:${col}"><span class="tic">${ic(icn)}</span><b>${n}</b><span class="muted small">${esc(d)}</span></button>`).join('')}</div>`;
}

/* Timer de foco */
const T = { foco: null, med: null, tick: null };
function viewFoco() {
  const f = T.foco || { total: 25 * 60, left: 25 * 60, running: false, phase: 'Foco', preset: 25 };
  T.foco = f;
  const r = 104, c = 2 * Math.PI * r, frac = f.left / f.total;
  const todayMin = sum(S.focus.filter(x => x.date === today()), 'min');
  return `${header('Timer de foco')}
  <div class="row wrap" style="justify-content:center">${[[25, 'Pomodoro 25'], [50, 'Foco 50'], [90, 'Profundo 90'], [60, 'Detox 60']].map(([m, l]) =>
    `<button class="chip ${f.preset === m ? 'on' : ''}" data-a="foco-preset" data-m="${m}" ${f.running ? 'disabled' : ''}>${l}</button>`).join('')}</div>
  <div class="timer-ring"><svg width="240" height="240"><circle cx="120" cy="120" r="${r}" stroke="var(--surface-2)" stroke-width="12" fill="none"/>
    <circle id="ring" cx="120" cy="120" r="${r}" stroke="var(--accent)" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - frac)}"/></svg>
    <div class="t"><div class="center"><div id="tclock">${fmtClock(f.left)}</div><div class="muted small" style="font-size:14px;font-weight:600">${f.phase}</div></div></div></div>
  <div class="row"><button class="btn primary grow" data-a="foco-toggle">${f.running ? 'Pausar' : f.left < f.total ? 'Continuar' : 'Iniciar'}</button><button class="btn" data-a="foco-reset">Zerar</button></div>
  <input id="f-topic" list="f-topics" data-c="f-topic" value="${esc(S.focusTopic)}" placeholder="O que você vai estudar? (opcional)" maxlength="40" style="margin-top:14px"><datalist id="f-topics">${[...new Set(S.focus.map(x => x.topic).filter(Boolean))].map(x => `<option value="${esc(x)}">`).join("")}</datalist>
  <div class="card tight row" style="margin-top:16px"><span>📊</span><p class="grow small">Hoje: <b>${todayMin} min</b> de foco · Total: <b>${sum(S.focus, 'min')} min</b></p></div>
  <p class="muted small" style="margin-top:12px">Dica: ative o modo Foco do iPhone (Central de Controle) enquanto o timer roda. O timer continua contando mesmo se você sair do app.</p>`;
}
function focoTick() {
  const f = T.foco; if (!f || !f.running) return;
  f.left = Math.max(0, Math.round((f.endAt - Date.now()) / 1000));
  const el = $('#tclock'); if (el) el.textContent = fmtClock(f.left);
  const ring = $('#ring'); if (ring) { const c = 2 * Math.PI * 104; ring.setAttribute('stroke-dashoffset', c * (1 - f.left / f.total)); }
  if (f.left === 0) {
    f.running = false; beep(); vibrate(400);
    if (f.phase === 'Foco') {
      const min = Math.round(f.total / 60);
      S.focus.push({ date: today(), min, topic: S.focusTopic || undefined }); gain(Math.round(min / 5) * 2);
      autoComplete('foco', sum(S.focus.filter(x => x.date === today()), 'min'));
      const brk = f.preset >= 50 ? 10 : 5;
      T.foco = { total: brk * 60, left: brk * 60, running: false, phase: 'Pausa', preset: f.preset };
      toast(`Bloco concluído! +${min} min de foco`);
    } else {
      T.foco = { total: f.preset * 60, left: f.preset * 60, running: false, phase: 'Foco', preset: f.preset };
      toast('Pausa encerrada. Pronto para mais um?');
    }
    commit();
  }
}

// Conclui sozinhas as missões ligadas a uma ferramenta quando os minutos feitos nela hoje alcançam o tempo da missão.
function autoComplete(link, minutesToday) {
  for (const q of questsFor(today())) if (q.link === link && q.min && minutesToday >= (q.need || q.min)) completeQuest(q.id);
}

/* Meditação */
function viewMeditacao() {
  const m = T.med || { preset: 5, left: 300, total: 300, running: false };
  T.med = m;
  return `${header('Meditação')}
  <div class="row wrap" style="justify-content:center">${[3, 5, 10, 15, 20].map(x => `<button class="chip ${m.preset === x ? 'on' : ''}" data-a="med-preset" data-m="${x}" ${m.running ? 'disabled' : ''}>${x} min</button>`).join('')}</div>
  <div class="breath" id="breath">${m.running ? 'Inspire' : 'Pronto?'}</div>
  <div class="center" style="font-size:40px;font-weight:800;font-variant-numeric:tabular-nums" id="mclock">${fmtClock(m.left)}</div>
  <p class="muted center small" style="margin:8px 0 16px">Inspire 4s · segure 4s · expire 6s</p>
  <div class="row"><button class="btn primary grow" data-a="med-toggle">${m.running ? 'Pausar' : m.left < m.total ? 'Continuar' : 'Começar'}</button><button class="btn" data-a="med-reset">Zerar</button></div>
  <div class="card tight row" style="margin-top:16px"><span>🧘</span><p class="grow small">Total meditado: <b>${sum(S.meditation, 'min')} min</b> em ${S.meditation.length} sessões</p></div>`;
}
function medTick() {
  const m = T.med; if (!m || !m.running) return;
  m.left = Math.max(0, Math.round((m.endAt - Date.now()) / 1000));
  const el = $('#mclock'); if (el) el.textContent = fmtClock(m.left);
  const b = $('#breath');
  if (b) {
    const phase = (m.total - m.left) % 14;
    const [label, scale] = phase < 4 ? ['Inspire', 1.3] : phase < 8 ? ['Segure', 1.3] : ['Expire', 0.85];
    b.textContent = label; b.style.transform = `scale(${scale})`;
  }
  if (m.left === 0) {
    m.running = false; beep(); vibrate(400);
    const min = Math.round(m.total / 60);
    S.meditation.push({ date: today(), min }); gain(min * 2);
    T.med = { preset: m.preset, left: m.total, total: m.total, running: false };
    const q = questsFor(today()).find(x => x.id === 'mente-meditar');
    const todayMin = sum(S.meditation.filter(x => x.date === today()), 'min');
    if (q && todayMin >= q.need) completeQuest('mente-meditar'); else toast(`Sessão concluída: ${min} min`);
    commit();
  }
}

/* Diário */
function viewDiario() {
  const prompt = JOURNAL_PROMPTS[(new Date().getDate()) % JOURNAL_PROMPTS.length];
  const entries = [...S.journal].sort((a, b) => b.ts - a.ts);
  return `${header('Diário')}
  <div class="card stack">
    <p class="muted small">💡 ${esc(prompt)}</p>
    <div class="row">${['😞', '😕', '😐', '🙂', '😄'].map((e, i) => `<button class="chip grow ${UI.mood === i ? 'on' : ''}" data-a="mood" data-v="${i}" style="justify-content:center;font-size:20px">${e}</button>`).join('')}</div>
    <textarea id="j-text" data-c="j-text" placeholder="Escreva aqui... (no teclado do iPhone, toque no 🎤 para ditar)">${esc(UI.jDraft || '')}</textarea>
    <button class="btn primary block" data-a="j-save">Salvar entrada</button>
  </div>
  <div class="section-title"><h3>Entradas</h3><span class="muted small">${entries.length}</span></div>
  ${entries.map(e => `<div class="card stack" style="margin-bottom:10px"><div class="row between"><b class="small">${fmtDate(e.date)} ${['😞', '😕', '😐', '🙂', '😄'][e.mood] ?? ''}</b>
    <button class="btn sm danger" data-a="j-del" data-id="${e.id}">Apagar</button></div><p style="white-space:pre-wrap">${esc(e.text)}</p></div>`).join('') || '<p class="muted">Nenhuma entrada ainda.</p>'}`;
}

/* Treino */
function viewTreino() {
  const w = S.activeWorkout;
  if (w) {
    const mins = Math.max(0, Math.round((Date.now() - w.start) / 60000));
    return `${header('Treino em andamento')}
    <div class="card row between"><div><p class="muted small">Duração</p><h2>${mins} min</h2></div><button class="btn primary" data-a="wk-finish">Finalizar</button></div>
    ${w.items.map((it, i) => `<div class="card stack" style="margin-top:12px"><div class="row between"><h3>${esc(it.n)}</h3><button class="btn sm danger" data-a="wk-rmex" data-i="${i}">Remover</button></div>
      ${it.sets.map((s, j) => `<div class="row"><span class="muted small" style="width:48px">Série ${j + 1}</span>
        <input type="number" inputmode="numeric" placeholder="reps" value="${s.r ?? ''}" data-c="wk-set" data-i="${i}" data-j="${j}" data-k="r">
        <input type="number" inputmode="decimal" placeholder="kg" value="${s.kg ?? ''}" data-c="wk-set" data-i="${i}" data-j="${j}" data-k="kg"></div>`).join('')}
      <button class="btn sm" data-a="wk-addset" data-i="${i}">＋ Série</button></div>`).join('')}
    <button class="btn block" style="margin-top:12px" data-a="wk-pick">＋ Adicionar exercício</button>
    <button class="btn danger block" style="margin-top:10px" data-a="wk-cancel">Descartar treino</button>`;
  }
  const hist = [...S.workouts].sort((a, b) => b.start - a.start);
  return `${header('Treino')}
  <button class="btn primary block" data-a="wk-start">Começar treino livre</button>
  ${plansHTML()}
  <div class="grid-3" style="margin-top:14px">
    <div class="stat"><b>${S.workouts.length}</b><span class="muted small">treinos</span></div>
    <div class="stat"><b>${sum(S.workouts, 'min')}</b><span class="muted small">minutos</span></div>
    <div class="stat"><b>${Math.round(S.workouts.reduce((t, w2) => t + w2.items.reduce((u, it) => u + it.sets.reduce((v, s) => v + (+s.r || 0) * (+s.kg || 0), 0), 0), 0))}</b><span class="muted small">kg de volume</span></div>
  </div>
  <div class="section-title"><h3>Histórico</h3></div>
  ${hist.map(h => `<div class="card stack" style="margin-bottom:10px"><div class="row between"><b>${fmtDate(h.date)} · ${h.min} min</b><button class="btn sm danger" data-a="wk-del" data-id="${h.id}">Apagar</button></div>
    <p class="muted small">${h.items.map(it => `${esc(it.n)} (${it.sets.length}x)`).join(' · ') || 'Sem exercícios'}</p></div>`).join('') || '<p class="muted">Nenhum treino registrado.</p>'}`;
}
function exercisePicker(q = '', eq = 'todos') {
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const nq = norm(q);
  const list = EXERCISES.filter(e => (!nq || norm(e.n + ' ' + e.m).includes(nq)) && (eq === 'todos' || (eq === 'nenhum' ? e.e === 'nenhum' : e.e !== 'nenhum')));
  return `<div class="stack"><h2>Exercícios</h2>
    <input id="ex-q" placeholder="Buscar por nome ou músculo" value="${esc(q)}" data-c="ex-search">
    <div class="row">${[['todos', 'Todos'], ['nenhum', 'Sem equipamento'], ['equip', 'Com equipamento']].map(([k, l]) => `<button class="chip ${eq === k ? 'on' : ''}" data-a="ex-eq" data-v="${k}">${l}</button>`).join('')}</div>
    <div id="ex-list">${list.map(e => `<div class="list-item" data-a="wk-add" data-n="${esc(e.n)}"><div class="grow"><b>${esc(e.n)}</b><p class="muted small">${e.m} · ${e.e === 'nenhum' ? 'sem equipamento' : e.e}</p></div><span>＋</span></div>`).join('') || '<p class="muted">Nada encontrado.</p>'}
    ${q ? `<div class="list-item" data-a="wk-add" data-n="${esc(q)}"><div class="grow"><b>Adicionar “${esc(q)}”</b><p class="muted small">exercício personalizado</p></div><span>＋</span></div>` : ''}</div>
    <button class="btn block" data-a="close">Fechar</button></div>`;
}

/* Calorias */
function viewCalorias() {
  const d = UI.calDate || today();
  const meals = S.meals.filter(m => m.date === d);
  const tot = k => Math.round(meals.reduce((t, m) => t + m[k] * m.q, 0));
  const kc = tot('k'), pct = clamp(kc / S.kcalGoal * 100, 0, 100);
  return `${header('Calorias')}
  <div class="day-nav"><button class="icon-btn" data-a="cal-day" data-d="-1">‹</button><h3>${d === today() ? 'Hoje' : fmtDate(d)}</h3><button class="icon-btn" data-a="cal-day" data-d="1" ${d >= today() ? 'disabled style="opacity:.3"' : ''}>›</button></div>
  <div class="card stack">
    <div class="row between"><div><h1>${kc}</h1><p class="muted small">de ${S.kcalGoal} kcal · restam ${Math.max(0, S.kcalGoal - kc)}</p></div><button class="btn sm" data-a="cal-goal">Meta</button></div>
    <div class="progress ${kc > S.kcalGoal ? 'gold' : ''}"><span style="width:${pct}%"></span></div>
    <div class="grid-3"><div class="stat"><b>${tot('p')}g</b><span class="muted small">proteína</span></div><div class="stat"><b>${tot('c')}g</b><span class="muted small">carboidrato</span></div><div class="stat"><b>${tot('f')}g</b><span class="muted small">gordura</span></div></div>
  </div>
  <div class="row" style="margin-top:12px"><button class="btn primary grow" data-a="food-pick">＋ Alimento</button><button class="btn grow" data-a="food-custom">＋ Personalizado</button></div>
  <div class="section-title"><h3>Refeições</h3></div>
  <div class="card">${meals.map(m => `<div class="list-item"><div class="grow"><b>${esc(m.n)}</b><p class="muted small">${m.q !== 1 ? `${m.q}x · ` : ''}${Math.round(m.k * m.q)} kcal · P ${Math.round(m.p * m.q)} · C ${Math.round(m.c * m.q)} · G ${Math.round(m.f * m.q)}</p></div><button class="btn sm danger" data-a="food-del" data-id="${m.id}">✕</button></div>`).join('') || '<p class="muted">Nada registrado neste dia.</p>'}</div>`;
}
function foodPicker(q = '') {
  const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const list = FOODS.filter(f => !q || norm(f.n).includes(norm(q)));
  return `<div class="stack"><h2>Adicionar alimento</h2>
    <input id="food-q" placeholder="Buscar alimento" value="${esc(q)}" data-c="food-search">
    <div class="row">${[0.5, 1, 1.5, 2].map(x => `<button class="chip grow ${(UI.foodQ || 1) === x ? 'on' : ''}" data-a="food-q" data-v="${x}" style="justify-content:center">${x}x</button>`).join('')}</div>
    <div id="food-list">${list.map((f, i) => `<div class="list-item" data-a="food-add" data-i="${FOODS.indexOf(f)}"><div class="grow"><b>${esc(f.n)}</b><p class="muted small">${f.k} kcal · P ${f.p} · C ${f.c} · G ${f.f}</p></div><span>＋</span></div>`).join('') || '<p class="muted">Nada encontrado. Use “Personalizado”.</p>'}</div>
    <button class="btn block" data-a="close">Fechar</button></div>`;
}

/* Livros */
function viewLivros() {
  return `${header('Livros')}${readingHTML()}<div class="section-title"><h3>Resumos</h3></div><p class="muted small" style="margin-bottom:12px">As ideias principais de livros sobre hábitos e mente, resumidas em poucos minutos.</p>
  ${BOOKS.map((b, i) => `<button class="card row" style="width:100%;text-align:left;margin-bottom:10px" data-a="book" data-i="${i}">
    <span style="font-size:28px">${S.booksRead.includes(i) ? '✅' : '📘'}</span><div class="grow"><b>${esc(b.t)}</b><p class="muted small">${esc(b.a)} · ${b.ideas.length} ideias</p></div><span class="muted">›</span></button>`).join('')}`;
}

/* Tempo de tela */
function viewTela() {
  const t = today(), cur = S.screen.find(x => x.date === t);
  const days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
  const vals = days.map(d => (S.screen.find(x => x.date === d) || {}).min || 0);
  const max = Math.max(60, ...vals);
  const limQ = questsFor(t).find(q => q.id === 'tela-redes');
  return `${header('Tempo de tela')}
  <div class="card stack"><h3>Quanto tempo de redes sociais hoje?</h3>
    <p class="muted small">Veja em Ajustes › Tempo de Uso no iPhone e registre aqui.</p>
    <div class="row"><input id="scr-min" type="number" inputmode="numeric" placeholder="minutos" value="${cur ? cur.min : ''}"><button class="btn primary" data-a="scr-save">Salvar</button></div>
    ${limQ ? `<p class="small muted">Meta de hoje: no máximo ${limQ.title.match(/\d+/)[0]} min.</p>` : ''}</div>
  <div class="section-title"><h3>Últimos 14 dias</h3><span class="muted small">média ${Math.round(vals.reduce((a, b) => a + b, 0) / (vals.filter(Boolean).length || 1))} min</span></div>
  <div class="card"><div class="bars">${vals.map(v => `<span class="${v ? '' : 'zero'}" style="height:${v / max * 100}%"></span>`).join('')}</div></div>
  <button class="btn block" style="margin-top:12px" data-a="detox">📵 Começar detox de 60 min</button>
  <div class="card stack" style="margin-top:12px"><h3>🔒 Bloquear apps no iPhone</h3>
    <p class="small muted">Um app web não consegue bloquear outros apps, mas o iPhone faz isso de graça:</p>
    <p class="small">1. Ajustes › Tempo de Uso › <b>Limites de Apps</b> › Adicionar Limite.<br>2. Escolha “Redes Sociais” e defina o tempo da sua meta.<br>3. Em <b>Tempo Inativo</b>, agende o horário de dormir para bloquear tudo à noite.<br>4. Use um código do Tempo de Uso que só outra pessoa saiba, se quiser o “modo difícil”.</p></div>`;
}

/* Lembretes (.ics para o Calendário) */
function defaultReminders() {
  const p = S.profile, sh = p.shift;
  if (sh) return [
    { id: 'r1', on: true, label: '☀️ Acordar: banho e água', time: p.wake },
    { id: 'r2', on: true, label: '🎾 Intervalo: treino ou tênis', time: '12:45' },
    { id: 'r3', on: true, label: '🤖 Estudo do Claude e projeto', time: '14:30' },
    { id: 'r4', on: true, label: '🌍 Aprender algo sobre o mundo', time: '16:00' },
    { id: 'r5', on: true, label: '📖 Ler antes do videogame', time: '21:20' },
    { id: 'r6', on: true, label: '🌙 Desligar as telas', time: timeMinus(p.wake, (p.sleepH || 8) + 0.5) },
  ];
  return [
    { id: 'r1', on: true, label: '☀️ Acordar e começar o dia', time: p.wake },
    { id: 'r2', on: p.areas.includes('agua'), label: '💧 Beber água', time: '10:00' },
    { id: 'r3', on: p.areas.includes('agua'), label: '💧 Beber água', time: '15:00' },
    { id: 'r4', on: p.areas.includes('exercicio'), label: '💪 Hora do treino', time: '18:30' },
    { id: 'r5', on: p.areas.includes('mente'), label: '📓 Diário e meditação', time: '21:30' },
    { id: 'r6', on: p.areas.includes('sono'), label: '🌙 Desligar as telas', time: timeMinus(p.wake, 9) },
  ];
}
function viewLembretes() {
  S.reminders = S.reminders || defaultReminders();
  return `${header('Lembretes')}
  <p class="muted" style="margin-bottom:14px">Apps web no iPhone não conseguem agendar notificações sozinhos. A solução: gerar eventos diários com alarme no app Calendário do iPhone.</p>
  <div class="card">${S.reminders.map(r => `<div class="list-item">
    <label class="switch"><input type="checkbox" ${r.on ? 'checked' : ''} data-c="rem-on" data-id="${r.id}"><span></span></label>
    <input class="grow" value="${esc(r.label)}" data-c="rem-label" data-id="${r.id}" style="padding:8px 10px">
    <input type="time" value="${r.time}" data-c="rem-time" data-id="${r.id}" style="width:110px;padding:8px"></div>`).join('')}</div>
  <button class="btn sm" style="margin-top:10px" data-a="rem-add">＋ Lembrete</button>
  <button class="btn primary block" style="margin-top:16px" data-a="rem-export">Adicionar ao Calendário</button>
  <p class="muted small" style="margin-top:10px">Abre um arquivo de calendário: toque em <b>Adicionar tudo</b>. Se você usa o app instalado na tela de início e nada acontecer, abra o Ascenda pelo Safari e faça isso por lá.</p>
  <div class="card stack" style="margin-top:16px"><h3>🔔 Notificações de verdade (grátis)</h3>
    <p class="small muted">O app Atalhos do iPhone manda notificações no horário que você quiser:</p>
    <p class="small">1. Abra o app <b>Atalhos</b> › aba <b>Automação</b> › <b>＋</b> › <b>Horário do Dia</b>.<br>2. Escolha o horário (ex.: 18:30) e <b>Diariamente</b>. Marque <b>Executar Imediatamente</b>.<br>3. Adicione a ação <b>Mostrar Notificação</b> e escreva, por exemplo: “💪 Hora do treino. Abra o Ascenda”.<br>4. Repita para cada lembrete (acordar, água, diário…).</p>
    <p class="small muted">Dica: crie um para as 21h: “🔥 Já fechou suas missões de hoje?”.</p></div>`;
}
function exportICS() {
  const on = S.reminders.filter(r => r.on && r.time);
  if (!on.length) return toast('Ative pelo menos um lembrete');
  const d = today().replace(/-/g, '');
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ascenda//PT-BR', 'CALSCALE:GREGORIAN'];
  for (const r of on) {
    const t = r.time.replace(':', '') + '00';
    lines.push('BEGIN:VEVENT', `UID:${r.id}-${d}@ascenda`, `DTSTAMP:${d}T000000Z`, `DTSTART:${d}T${t}`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY',
      `SUMMARY:${r.label.replace(/[,;]/g, ' ')}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${r.label.replace(/[,;]/g, ' ')}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
  }
  lines.push('END:VCALENDAR');
  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'ascenda-lembretes.ics';
  document.body.appendChild(a); a.click(); a.remove();
}

/* Travado num hábito? */
function viewTravado() {
  const st = UI.stuck || (UI.stuck = { step: 0 });
  const qs = questsFor(today());
  if (st.step === 0) return `${header('Travado num hábito?')}<p class="muted" style="margin-bottom:14px">Qual missão está difícil de cumprir?</p>
    ${qs.map(q => `<button class="option" data-a="stuck-q" data-id="${q.id}">${(AREAS[q.area] || AREAS.custom).icon} ${esc(q.title)}</button>`).join('')}`;
  const q = qs.find(x => x.id === st.q) || { title: '', area: 'custom' };
  if (st.step === 1) return `${header('Travado num hábito?')}<p class="muted" style="margin-bottom:14px">O que mais atrapalha em “${esc(q.title)}”?</p>
    ${[['esqueco', '🤷 Eu esqueço'], ['dificil', '🏔️ Está difícil demais'], ['tempo', '⏳ Não tenho tempo'], ['motivacao', '🫠 Falta motivação']].map(([k, l]) => `<button class="option" data-a="stuck-r" data-v="${k}">${l}</button>`).join('')}
    <button class="btn block" style="margin-top:14px" data-a="stuck-reset">Voltar</button>`;
  const fixes = {
    esqueco: { t: 'Crie um gatilho', d: 'Amarre o hábito a algo que você já faz: “depois de escovar os dentes, eu…”. E coloque um lembrete no horário certo.', b: `<button class="btn primary block" data-a="open" data-sub="lembretes">Criar lembrete</button>` },
    dificil: { t: 'Diminua o tamanho', d: 'Vamos baixar a dificuldade desta área por 7 dias. Consistência primeiro, intensidade depois.', b: `<button class="btn primary block" data-a="stuck-ease" data-area="${q.area}">Facilitar por 7 dias</button>` },
    tempo: { t: 'Versão de 2 minutos', d: 'Faça só os primeiros 2 minutos. Calce o tênis, abra o livro, encha a garrafa. Começar é o que importa.', b: `<button class="btn primary block" data-a="stuck-2min">Começar 2 minutos agora</button>` },
    motivacao: { t: 'Não espere a vontade', d: 'A motivação vem depois da ação, não antes. Comece por 5 minutos com o timer — se quiser parar depois, tudo bem.', b: `<button class="btn primary block" data-a="stuck-5min">Timer de 5 minutos</button>` },
  }[st.r];
  return `${header('Travado num hábito?')}<div class="card stack"><p class="muted small">${esc(q.title)}</p><h2>${fixes.t}</h2><p>${fixes.d}</p>${fixes.b}</div>
    <button class="btn block" style="margin-top:12px" data-a="stuck-reset">Recomeçar</button>`;
}

/* Cartas */
function viewCartas() {
  return `${header('Cartas')}<p class="muted" style="margin-bottom:14px">Uma carta nova por dia ao abrir o app. ${S.cards.length}/${CARDS.length} coletadas.</p>
  ${CARD_CATS.map(cat => `<div class="section-title"><h3>${cat}</h3></div><div class="grid-3">${CARDS.filter(c => c.cat === cat).map(c =>
    S.cards.includes(c.id) ? `<button class="mini-card mcard ${c.r}" style="min-height:92px;padding:10px" data-a="card" data-id="${c.id}">${esc(c.text.slice(0, 48))}${c.text.length > 48 ? '…' : ''}</button>` : `<div class="mini-card locked">🔒</div>`).join('')}</div>`).join('')}`;
}

/* ---------- Horário pessoal (turno dividido) ---------- */
const toMin = hhmm => { const [a, b] = String(hhmm || '0:0').split(':').map(Number); return a * 60 + b; };
const shortH = hhmm => { const [a, b] = hhmm.split(':').map(Number); return b ? `${a}h${z(b)}` : `${a}h`; };
// Horário de acordar do dia (a quarta pode ser mais cedo).
const wakeOn = d => { const p = S.profile, w = p.wakeBy && p.wakeBy[parseD(d).getDay()]; return w || p.wake; };
function shiftOf(d) {
  const sh = S.profile.shift; if (!sh || !isWorkday(d)) return null;
  return { start: parseD(d).getDay() === 3 && sh.wedStart ? sh.wedStart : sh.start, bs: sh.breakStart, be: sh.breakEnd, end: sh.end };
}
// Em que parte do dia estamos e se é horário de trabalho.
function shiftNow() {
  const t = today(), now = new Date().getHours() * 60 + new Date().getMinutes(), s = shiftOf(t);
  if (!s) { const h = Math.floor(now / 60); return { slot: h < 11 ? 'manha' : h < 18 ? 'dia' : 'noite', working: false }; }
  if (now < toMin(s.start)) return { slot: 'manha', working: false };
  if (now < toMin(s.bs)) return { slot: 'dia', working: true, until: s.bs };
  if (now < toMin(s.be)) return { slot: 'dia', working: false, left: toMin(s.be) - now };
  if (now < toMin(s.end)) return { slot: 'noite', working: true, until: s.end };
  return { slot: 'noite', working: false };
}
function slotLabel(k, d) {
  const s = shiftOf(d);
  if (!s) return SLOTS.find(x => x[0] === k)[1];
  return { manha: `☀️ Antes do trabalho`, dia: `🌤️ Intervalo · ${shortH(s.bs)}–${shortH(s.be)}`, noite: `🌙 Depois das ${shortH(s.end)}` }[k];
}
function shiftLine() {
  const n = shiftNow();
  if (n.working) return `💼 No trabalho até ${shortH(n.until)}${n.until === S.profile.shift.breakStart ? ' · depois, intervalo para as missões' : ''}`;
  if (n.left) return `🌤️ Intervalo: ${Math.floor(n.left / 60)}h${z(n.left % 60)} livres até ${shortH(S.profile.shift.breakEnd)}`;
  return '';
}

/* ---------- Projeto de renda extra ---------- */
const nextStep = () => { const p = S.project; if (!p) return 'escolher o projeto'; const s = p.steps.find(x => !x.done); return s ? s.t : 'projeto concluído 🎉'; };
function viewProjeto() {
  const p = S.project || (S.project = { name: 'Vender algo no Instagram', steps: PROJECT_STEPS.map(t => ({ t, done: false })), notes: '' });
  const done = p.steps.filter(x => x.done).length, left = p.steps.length - done;
  const daysLeft = Math.max(0, S.program.length - dayNum(today()) + 1), pace = left ? Math.max(1, Math.floor(daysLeft / left)) : 0;
  return `${header('Projeto extra')}
  <div class="card stack" style="border-color:color-mix(in srgb, ${areaColor('projeto')} 50%, var(--line))">
    <p class="muted small">🚀 Até o dia ${S.program.length}: terminar, vendendo bem ou não</p>
    <input id="pj-name" value="${esc(p.name)}" data-c="pj-name" maxlength="60" style="font-weight:700;font-size:18px">
    <div class="row between small"><span>${done}/${p.steps.length} passos</span><b>${Math.round(done / p.steps.length * 100)}%</b></div>
    <div class="progress"><span style="width:${done / p.steps.length * 100}%;background:${areaColor('projeto')}"></span></div>
    <p class="small muted">${left ? `Faltam ${daysLeft} dias e ${left} passos: <b>um passo a cada ${pace} dia(s)</b> e você termina no prazo.` : '🎉 Projeto lançado! Isso é mais do que a maioria faz.'}</p>
  </div>
  <div class="section-title"><h3>Passos</h3><span class="muted small">toque para marcar</span></div>
  <div class="card">${p.steps.map((s, i) => { const isNext = !s.done && p.steps.findIndex(x => !x.done) === i;
    return `<div class="list-item" data-a="pj-step" data-i="${i}" style="cursor:pointer;${s.done ? 'opacity:.55' : ''}"><span class="check" style="${s.done ? 'background:var(--accent);border-color:var(--accent)' : ''}">${s.done ? '✓' : ''}</span><div class="grow"><b class="small" style="${s.done ? 'text-decoration:line-through' : ''}">${i + 1}. ${esc(s.t)}</b>${isNext ? '<p class="small" style="color:var(--accent)">← próximo passo</p>' : ''}</div></div>`; }).join('')}</div>
  <div class="section-title"><h3>Anotações e ideias</h3></div>
  <textarea id="pj-notes" data-c="pj-notes" placeholder="Ideias de produto, preço, nome, posts, o que o Claude sugeriu…">${esc(p.notes)}</textarea>
  <p class="muted small" style="margin-top:10px">💡 Use o Claude em cada passo: peça ideias de produto, textos dos posts, preço, legenda, roteiro de vídeo. O objetivo é terminar, não acertar de primeira.</p>`;
}

/* ---------- Metas do dia 66 ---------- */
function goalsData() {
  const P = S.program, st = P.start, t = today(), days = Object.entries(S.days).filter(([d]) => d >= st && d <= t);
  const count = ids => days.filter(([, r]) => ids.some(id => r.done && r.done[id])).length;
  const T = (id, def) => (S.goalT && S.goalT[id]) || def;
  const g = [
    { id: 'disc', icon: '🧠', t: 'Disciplina: dias na meta', cur: days.filter(([d]) => d < t && (ratio(d) >= threshold() || dayRec(d).frozen)).length, target: T('disc', 50), unit: 'dias' },
    { id: 'forca', icon: '💪', t: 'Mais forte: treinos de força', cur: count(['p-tenis-forca', 'p-treino-forca']), target: T('forca', 26), unit: 'treinos' },
    { id: 'tenis', icon: '🎾', t: 'Tênis: vezes que jogou', cur: count(['p-tenis-jogar']), target: T('tenis', 18), unit: 'jogos' },
    { id: 'ler', icon: '📚', t: 'Ler mais: páginas lidas', cur: sum(S.readLog.filter(x => x.date >= st), 'p'), target: T('ler', 600), unit: 'páginas' },
    { id: 'proj', icon: '🚀', t: `Projeto: ${S.project ? S.project.name : 'renda extra'}`, cur: S.project ? S.project.steps.filter(x => x.done).length : 0, target: S.project ? S.project.steps.length : PROJECT_STEPS.length, unit: 'passos', fixed: true, sub: 'projeto' },
  ];
  g.push({ id: 'pod', icon: '💨', t: 'Dias seguidos sem pod', cur: cleanDays('pod'), target: T('pod', 30), unit: 'dias' });
  if (S.fin && S.fin.debts.length) { const tot = sum(S.fin.debts, 'total'), paid = sum(S.fin.debts, 'paid'); g.push({ id: 'divida', icon: '💳', t: 'Dívidas pagas', cur: Math.round(paid), target: Math.round(tot), unit: 'R$', fixed: true, money: true, sub: 'financas' }); }
  return g;
}
const goalVal = (x, v) => x.money ? brl(v) : `${v}`;
function goalsCard() {
  const g = goalsData(), daysLeft = Math.max(0, S.program.length - dayNum(today()) + 1);
  return `<button class="card" style="width:100%;text-align:left;margin-top:18px" data-a="open" data-sub="metas">
    <div class="row between"><h3>🎯 Metas do dia ${S.program.length}</h3><span class="muted small">faltam ${daysLeft} dias ›</span></div>
    <div class="stack" style="margin-top:10px">${g.map(x => `<div><div class="row between small"><span>${x.icon} ${esc(x.t)}</span><b>${Math.min(100, Math.round(x.cur / x.target * 100))}%</b></div><div class="progress thin" style="margin-top:4px"><span style="width:${Math.min(100, x.cur / x.target * 100)}%"></span></div></div>`).join('')}</div></button>`;
}
function viewMetas() {
  const g = goalsData(), n = clamp(dayNum(today()), 1, S.program.length), frac = n / S.program.length;
  return `${header('Metas do dia ' + S.program.length)}
  <div class="card stack"><h3>✍️ Seu porquê</h3><p class="small muted">Por que você está fazendo isso? Escreva com as suas palavras. Ele aparece quando o dia estiver difícil.</p>
    <textarea id="why" data-c="why" placeholder="Ex.: Quero me sentir forte, disciplinado e no controle da minha vida de novo…" style="min-height:90px">${esc(S.why)}</textarea></div>
  ${g.map(x => { const pct = Math.min(100, x.cur / x.target * 100), onTrack = pct >= frac * 100 * 0.9;
    return `<div class="card stack" style="margin-top:12px"><div class="row between"><h3>${x.icon} ${esc(x.t)}</h3>${x.fixed ? (x.sub ? `<button class="btn sm" data-a="open" data-sub="${x.sub}">Abrir</button>` : '') : `<button class="btn sm" data-a="goal-edit" data-id="${x.id}">Meta</button>`}</div>
      <div class="row between small"><span>${goalVal(x, x.cur)} de ${goalVal(x, x.target)} ${x.money ? '' : x.unit}</span><b>${Math.round(pct)}%</b></div>
      <div class="progress"><span style="width:${pct}%"></span></div>
      <p class="small ${onTrack ? '' : 'muted'}" style="${onTrack ? 'color:var(--accent)' : ''}">${pct >= 100 ? '🏆 Meta batida!' : onTrack ? '✅ No ritmo para o dia ' + S.program.length : `Para chegar lá: ~${x.money ? brl(Math.ceil((x.target - x.cur) / Math.max(1, S.program.length - n + 1) * 7)) : Math.ceil((x.target - x.cur) / Math.max(1, S.program.length - n + 1) * 7)} ${x.money ? '' : x.unit} por semana`}</p></div>`; }).join('')}
  <div class="card tight row" style="margin-top:12px"><span style="font-size:22px">🎮</span><p class="small grow">E o videogame continua: ele é recompensa, não culpa. Tem “1h de videogame” na Loja para gastar suas moedas.</p></div>`;
}

/* ---------- Plano personalizado ---------- */
// O plano não guarda nenhum dado pessoal no código: horários, renda e dívida são digitados no celular
// e ficam só no aparelho, como o resto dos dados.
function planCard() {
  return `<div class="card stack banner" style="border-color:var(--accent)">
    <div class="row between"><h3>🎯 Seu plano personalizado</h3><button class="icon-btn sm" data-a="plan-skip" aria-label="Fechar">✕</button></div>
    <p class="small">Para quem trabalha em <b>turno dividido</b>: as missões grandes vão para o intervalo, e à noite fica só o leve.</p>
    <p class="small muted">• Força para o tênis (seg/qua/sex) e jogar tênis (ter/qui/sáb)<br>• Aprender sobre o Claude (seg a sex) e uma coisa sobre o mundo por dia<br>• Projeto de renda extra passo a passo até o dia 66<br>• Ler antes do videogame, receita nova na quarta, cozinhar no fim de semana<br>• Finanças no modo recuperação de dívidas</p>
    <p class="small muted">Você informa seus horários, a renda e a dívida no próximo passo. Fica tudo só neste celular.</p>
    <button class="btn primary block" data-a="plan-apply">Montar meu plano</button></div>`;
}
function planForm() {
  const p = S.profile, sh = p.shift || {}, F = S.fin || {};
  const tm = (id, label, v) => `<div class="row"><label class="small grow" for="${id}">${label}</label><input id="${id}" type="time" value="${v}" style="width:120px"></div>`;
  openModal(`<div class="stack"><h2>Seu plano</h2><p class="small muted">Ajuste com os seus horários reais. Dá para mudar depois em Configurações › Meu horário.</p>
    ${tm('pl-wake', 'Acordar', p.wake || '06:00')}${tm('pl-wakewed', 'Acordar na quarta', (p.wakeBy || {})[3] || p.wake || '06:00')}
    ${tm('pl-start', 'Entrada no trabalho', sh.start || '08:00')}${tm('pl-wed', 'Entrada na quarta', sh.wedStart || sh.start || '08:00')}
    ${tm('pl-bs', 'Intervalo começa', sh.breakStart || '12:00')}${tm('pl-be', 'Volta ao trabalho', sh.breakEnd || '14:00')}${tm('pl-end', 'Saída', sh.end || '18:00')}
    <p class="small muted">Horas de sono</p><div class="row">${[6.5, 7, 7.5, 8].map(h => `<button class="chip grow ${(UI.plSleep || p.sleepH || 7) === h ? 'on' : ''}" data-a="pl-sleep" data-v="${h}" style="justify-content:center">${String(h).replace('.', ',')}h</button>`).join('')}</div>
    <input id="pl-inc" type="text" inputmode="decimal" autocomplete="off" placeholder="Renda mensal mínima (R$, opcional)" value="${F.income || ''}">
    <input id="pl-debt" type="text" inputmode="decimal" autocomplete="off" placeholder="Total das dívidas (R$, opcional)" ${F.debts && F.debts.length ? 'disabled value="Já cadastradas em Finanças"' : ''}>
    <button class="btn primary block" data-a="plan-save">Aplicar plano</button><button class="btn block" data-a="close">Cancelar</button></div>`);
}
function applyPlan(v) {
  const p = S.profile;
  const hours = (toMin(v.bs) - toMin(v.start) + toMin(v.end) - toMin(v.be)) / 60;
  Object.assign(p, { wake: v.wake, wakeBy: { 3: v.wakeWed }, sleepH: v.sleep, workHours: Math.round(hours), workDays: p.workDays || [1, 2, 3, 4, 5], shift: { start: v.start, wedStart: v.wed, breakStart: v.bs, breakEnd: v.be, end: v.end } });
  const remove = ['treino-forca', 'estudo-bloco', 'aprender-pratica', 'leitura-noite'];
  const add = ['tenis-forca', 'tenis-jogar', 'tenis-mob', 'claude-estudo', 'projeto-passo', 'mundo-algo', 'leitura-game', 'casa-cozinhar', 'casa-receita'];
  S.extra = [...new Set(S.extra.filter(k => !remove.includes(k)).concat(add))];
  S.project = S.project || { name: 'Vender algo no Instagram', steps: PROJECT_STEPS.map(t => ({ t, done: false })), notes: '' };
  if (!S.fin) S.fin = { mode: 'quebrado', income: 0, debts: [], spends: [], saves: [], noSpend: [], steps: [] };
  if (v.income > 0) S.fin.income = v.income;
  if (v.debt > 0 && !S.fin.debts.length) S.fin.debts.push({ id: uid(), name: 'Dívidas (total; divida por credor depois)', total: v.debt, paid: 0, rate: 0 });
  if (!S.rewards.some(r => r.name.includes('videogame'))) S.rewards.unshift({ id: uid(), name: '🎮 1h de videogame', price: 40 });
  S.focusTopic = S.focusTopic || 'Claude';
  S.reminders = null; S.routineSeen = true; S.planApplied = true;
}

/* Dia ruim: apoio rápido para dias emocionalmente pesados. */
function viewSOS() {
  const rec = dayRec(today());
  return `${header('Dia ruim')}
  <div class="card stack center" style="padding:22px 16px"><div style="font-size:52px">🫂</div><h2>Tá tudo bem não estar bem</h2>
    <p class="muted">Dias assim passam. Hoje o objetivo é só atravessar o dia com o mínimo, sem se cobrar.</p>
    ${S.why ? `<div class="card tight" style="text-align:left"><p class="small muted">Seu porquê:</p><p style="font-style:italic">“${esc(S.why)}”</p></div>` : ""}
    ${rec.light ? '<p class="small" style="color:var(--accent)">✅ Dia corrido ativado: suas missões estão na versão mínima.</p>' : ''}</div>
  <div class="section-title"><h3>Faça uma coisa de cada vez</h3></div>
  <button class="option" data-a="open" data-sub="meditacao" data-min="2"><b>🌬️ Respirar 2 minutos</b><br><span class="muted small">Respiração guiada. Acalma o corpo, e a cabeça vem junto.</span></button>
  <a class="option" href="sms:" style="color:inherit;text-decoration:none"><b>💬 Mandar mensagem para alguém</b><br><span class="muted small">Um amigo, alguém da família. Não precisa explicar nada: “oi, saudade, bora conversar?”</span></a>
  <button class="option" data-a="open" data-sub="diario"><b>📓 Botar pra fora no diário</b><br><span class="muted small">Escrever o que está sentindo tira o peso da cabeça.</span></button>
  <div class="option"><b>🚶 Sair 10 minutos</b><br><span class="muted small">Dar uma volta no quarteirão, pegar sol ou ar. Mudar de ambiente ajuda.</span></div>
  <div class="option"><b>💧 Água, comida e banho</b><br><span class="muted small">O básico conta. Corpo cuidado aguenta melhor o dia.</span></div>
  <div class="card stack" style="margin-top:16px;border-color:color-mix(in srgb, var(--danger) 50%, var(--line))">
    <h3>Precisa conversar com alguém agora?</h3>
    <p class="small muted">O CVV atende de graça, 24 horas, com sigilo. Se você estiver pensando em se machucar, ligue ou procure ajuda: você não precisa passar por isso sozinho.</p>
    <a class="btn primary block" href="tel:188" style="text-decoration:none">📞 Ligar 188 (CVV)</a>
    <a class="btn block" href="https://cvv.org.br" target="_blank" rel="noopener" style="text-decoration:none">Conversar por chat no site do CVV</a>
    <p class="small muted">Em emergência, ligue 192 (SAMU).</p>
  </div>`;
}

/* Humor do dia (um toque na Home) */
const MOODS = ['😞', '😕', '😐', '🙂', '😄'];
function moodHTML() {
  const t = today(), days = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13));
  const vals = days.map(d => S.moods[d]);
  if (!vals.some(v => v !== undefined)) return '';
  // Compara o humor em dias com e sem treino e com e sem o horário de dormir cumprido.
  const all = Object.keys(S.moods);
  const did = (d, ids) => { const rec = dayRec(d); return ids.some(id => rec.done[id]) || (ids.includes('treino') && S.workouts.some(w => w.date === d)); };
  const cmp = (ids, label) => {
    const yes = all.filter(d => did(d, ids)).map(d => S.moods[d]), no = all.filter(d => !did(d, ids)).map(d => S.moods[d]);
    if (yes.length < 3 || no.length < 3) return '';
    const a = yes.reduce((x, y) => x + y, 0) / yes.length, b = no.reduce((x, y) => x + y, 0) / no.length;
    if (Math.abs(a - b) < 0.4) return '';
    return `<p class="small">${a > b ? '📈' : '📉'} Nos dias em que você ${label}, seu humor fica <b>${a > b ? 'melhor' : 'pior'}</b> (${MOODS[Math.round(a)]} contra ${MOODS[Math.round(b)]}).</p>`;
  };
  const ins = cmp(['ex-mover', 'p-treino-forca', 'treino'], 'treina') + cmp(['sono-deitar'], 'dorme no horário') + cmp(['p-coracao-conversar', 'p-social-sair', 'social'], 'conversa ou sai com alguém');
  return `<div class="section-title"><h3>Humor</h3><span class="muted small">últimos 14 dias</span></div>
  <div class="card stack"><div class="bars mood">${vals.map(v => `<span class="${v === undefined ? 'zero' : ''}" style="height:${v === undefined ? 4 : 20 + v * 20}%" title="${v === undefined ? '' : MOODS[v]}"></span>`).join('')}</div>
  ${ins || '<p class="muted small">Registre o humor por mais alguns dias para ver o que te faz bem.</p>'}</div>`;
}

/* Livro atual (leitura de verdade) */
const pagesToday = () => sum(S.readLog.filter(x => x.date === today()), 'p');
function readingHTML() {
  const r = S.reading;
  if (!r) return `<div class="card stack"><h3>📖 Lendo agora</h3><p class="small muted">Cadastre o livro que você está lendo e acompanhe as páginas até o fim. As missões de leitura se completam sozinhas.</p><button class="btn primary block" data-a="read-new">Começar um livro</button>
    ${S.booksDone.length ? `<p class="small muted">Livros terminados: ${S.booksDone.map(b => esc(b.t)).join(', ')}</p>` : ''}</div>`;
  const pct = Math.round(r.cur / r.pages * 100);
  return `<div class="card stack"><div class="row between"><div><p class="muted small">📖 Lendo agora</p><h3>${esc(r.t)}</h3></div><button class="btn sm" data-a="read-drop">Trocar</button></div>
    <div class="row between small"><span>Página ${r.cur} de ${r.pages}</span><b>${pct}%</b></div><div class="progress"><span style="width:${pct}%"></span></div>
    <p class="small muted">Hoje: ${pagesToday()} páginas${S.booksDone.length ? ` · ${S.booksDone.length} livro(s) terminado(s)` : ''}</p>
    <button class="btn primary block" data-a="read-page">Atualizar página</button></div>`;
}
function readCheck() {
  const p = pagesToday();
  for (const q of questsFor(today())) { const m = q.title.match(/^Ler (\d+) páginas/); if (m && p >= +m[1]) completeQuest(q.id); }
}

/* Treinos prontos */
function plansHTML() {
  const next = WORKOUT_PLANS.filter(p => p.where === (UI.planWhere || (S.extra.includes('tenis-forca') ? 'tenis' : 'casa')));
  const idx = S.workouts.filter(w => w.plan && w.plan.startsWith(UI.planWhere || (S.extra.includes('tenis-forca') ? 'tenis' : 'casa'))).length % 3;
  return `<div class="section-title"><h3>Treinos prontos</h3></div>
  <div class="row" style="margin-bottom:10px">${[['tenis', '🎾 Tênis'], ['casa', '🏠 Casa'], ['academia', '🏋️ Academia']].map(([k, l]) => `<button class="chip grow ${(UI.planWhere || (S.extra.includes('tenis-forca') ? 'tenis' : 'casa')) === k ? 'on' : ''}" data-a="plan-where" data-v="${k}" style="justify-content:center">${l}</button>`).join('')}</div>
  ${next.map((p, i) => `<div class="card stack" style="margin-bottom:10px;${i === idx ? 'border-color:var(--accent)' : ''}"><div class="row between"><b>${esc(p.name)}</b>${i === idx ? '<span class="chip on" style="padding:2px 8px;font-size:11px">próximo</span>' : ''}</div>
    <p class="muted small">${p.ex.map(e => `${esc(e[0])} ${e[1]}×${e[2]}`).join(' · ')}</p>
    <div class="row"><button class="btn sm grow" data-a="plan-go" data-id="${p.id}" data-short="1">⚡ Curto ~20 min</button><button class="btn sm primary grow" data-a="plan-go" data-id="${p.id}">Completo ~40 min</button></div></div>`).join('')}`;
}

/* Backup: no iPhone abre a folha de compartilhar (salvar em Arquivos, mandar no WhatsApp…); senão baixa o arquivo. */
async function doBackup() {
  const name = `ascenda-backup-${today()}.json`, data = JSON.stringify(S);
  try {
    const f = new File([data], name, { type: 'application/json' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      await navigator.share({ files: [f], title: 'Backup do Ascenda' });
      S.lastBackup = today(); commit(); return toast('💾 Backup salvo');
    }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  S.lastBackup = today(); commit();
}

/* ---------- Progresso ---------- */
function viewProgresso() {
  const t = today(), P = S.program, nToday = clamp(dayNum(t), 1, P.length), li = levelInfo(S.xp);
  const heat = Array.from({ length: P.length }, (_, i) => {
    const d = addDays(P.start, i), r = d <= t ? ratio(d) : 0, rec = dayRec(d);
    const cls = d > t ? 'future' : rec.frozen ? 'fz' : r >= threshold() ? 'l3' : r >= 0.4 ? 'l2' : r > 0 ? 'l1' : '';
    return `<span class="${cls} ${d === t ? 'today' : ''}" title="Dia ${i + 1}"></span>`;
  }).join('');
  const last = Array.from({ length: 14 }, (_, i) => addDays(t, i - 13)).filter(d => d >= P.start);
  const libAreas = [...new Set(LIBRARY.filter(L => S.extra.includes(L.k)).map(L => L.area))];
  const areaStats = S.profile.areas.concat(libAreas, S.custom.length ? ['custom'] : []).map(a => {
    let tot = 0, ok = 0;
    for (let i = 0; i < nToday; i++) {
      const d = addDays(P.start, i), rec = dayRec(d);
      for (const q of questsFor(d)) if ((q.area === a) || (a === 'custom' && q.custom)) { tot++; if (isDone(q, rec)) ok++; }
    }
    return { a, pct: tot ? Math.round(ok / tot * 100) : 0 };
  });
  const xpDays = last.map(d => dayRec(d).xp || 0);
  const nextMark = Math.min(P.length, Math.ceil(nToday / 7) * 7 === nToday ? nToday + 7 : Math.ceil(nToday / 7) * 7);
  return `${header('Progresso', false)}
  <div class="card" style="padding:14px 14px 12px">
    <div class="row between"><div><p class="muted small">Sua trilha</p><h3>Dia ${nToday} de ${P.length}</h3></div><button class="btn sm" data-a="share">${ic('share')} Compartilhar</button></div>
    ${mountainSVG(nToday, P.length)}
    <div class="mt-legend small muted"><span>${nToday >= P.length ? '🏁 Cume alcançado!' : `Próximo marco: dia ${nextMark}`}</span><span>⛳ faltam ${Math.max(0, P.length - nToday)} dias</span></div>
  </div>
  <div class="grid" style="margin-top:12px">
    <div class="stat"><b>${li.level}</b><span class="muted small">nível</span></div>
    <div class="stat"><b>${S.xp}</b><span class="muted small">XP total</span></div>
    <div class="stat"><b>🔥 ${currentStreak()}</b><span class="muted small">sequência</span></div>
    <div class="stat"><b>${Math.max(S.bestStreak, currentStreak())}</b><span class="muted small">melhor sequência</span></div>
    <div class="stat"><b>${S.stats.questsDone}</b><span class="muted small">missões feitas</span></div>
    <div class="stat"><b>${S.achievements.length}/${ACHIEVEMENTS.length}</b><span class="muted small">conquistas</span></div>
  </div>
  <div class="section-title"><h3>Mapa dos ${P.length} dias</h3><span class="muted small">dia ${nToday}</span></div>
  <div class="card"><div class="heat">${heat}</div><p class="muted small" style="margin-top:10px">Verde forte = sequência mantida · azul = congelado</p></div>
  <div class="section-title"><h3>Conclusão por dia</h3><span class="muted small">últimos 14 dias</span></div>
  <div class="card">${barChart(last, last.map(d => Math.round(ratio(d) * 100)), { max: 100, goal: Math.round(threshold() * 100), unit: '%' })}</div>
  <div class="section-title"><h3>XP por dia</h3></div>
  <div class="card">${barChart(last, xpDays, { color: 'var(--gold)', unit: ' XP' })}</div>
  <div class="section-title"><h3>Por área</h3></div>
  <div class="card stack">${areaStats.map(s => `<div><div class="row between small"><span>${AREAS[s.a].icon} ${AREAS[s.a].name}</span><b>${s.pct}%</b></div><div class="progress" style="margin-top:6px"><span style="width:${s.pct}%;background:${areaColor(s.a)}"></span></div></div>`).join('')}</div>
  ${moodHTML()}
  ${(() => { const tp = {}; S.focus.forEach(x => { if (x.topic) tp[x.topic] = (tp[x.topic] || 0) + x.min; }); const arr = Object.entries(tp).sort((a, b) => b[1] - a[1]); if (!arr.length) return ''; const mx = arr[0][1];
    return `<div class="section-title"><h3>Foco por assunto</h3></div><div class="card stack">${arr.map(([k, v]) => `<div><div class="row between small"><span>🎓 ${esc(k)}</span><b>${v >= 60 ? `${Math.floor(v / 60)}h${v % 60 ? ' ' + (v % 60) + 'min' : ''}` : v + ' min'}</b></div><div class="progress thin" style="margin-top:4px"><span style="width:${v / mx * 100}%"></span></div></div>`).join('')}</div>`; })()}
  <div class="section-title"><h3>Ferramentas</h3></div>
  <div class="grid">
    <div class="stat"><b>${sum(S.focus, 'min')}</b><span class="muted small">min de foco</span></div>
    <div class="stat"><b>${sum(S.meditation, 'min')}</b><span class="muted small">min meditados</span></div>
    <div class="stat"><b>${S.workouts.length}</b><span class="muted small">treinos</span></div>
    <div class="stat"><b>${S.journal.length}</b><span class="muted small">entradas no diário</span></div>
    <div class="stat"><b>${S.booksRead.length}</b><span class="muted small">livros lidos</span></div>
    <div class="stat"><b>${S.stats.penalties}</b><span class="muted small">penalidades</span></div>
  </div>`;
}

// Gráfico de barras com dia da semana embaixo, linha de meta e valor ao tocar.
function barChart(days, vals, { max, goal, color, unit = '' } = {}) {
  const t = today(), mx = max || Math.max(10, ...vals);
  return `<div class="chart">${goal ? `<div class="goal" style="bottom:calc(${goal / mx * 120}px + 22px)"><b>meta ${goal}${unit}</b></div>` : ''}
    <div class="bars">${vals.map((v, i) => `<span class="${v ? '' : 'zero'}" style="height:${Math.max(2, v / mx * 100)}%;${color && v ? `background:${color}` : ''}" data-a="bar" data-t="${esc(fmtDate(days[i]))}: ${v}${unit}"></span>`).join('')}</div>
    <div class="labels">${days.map(d => `<span class="${d === t ? 't' : ''}">${'DSTQQSS'[parseD(d).getDay()]}</span>`).join('')}</div></div>`;
}

/* ---------- Atributos do personagem ---------- */
const attrOf = area => (ATTRS.find(a => a.areas.includes(area)) || ATTRS.find(a => a.id === 'disc')).id;
// Algumas missões alimentam um atributo diferente da área (força para o tênis conta como Força).
const QUEST_ATTR = { 'p-tenis-forca': 'forca', 'p-treino-forca': 'forca' };
const attrOfQ = q => QUEST_ATTR[q.id] || attrOf(q.area);
function attrLevel(xp) { let L = 1, need = 60, rest = xp; while (rest >= need) { rest -= need; L++; need = 60 + 30 * (L - 1); } return { L, cur: rest, need }; }
function ensureAttrs() {
  if (S.attrs) return;
  // Primeira vez: calcula a partir do histórico.
  S.attrs = Object.fromEntries(ATTRS.map(a => [a.id, 0]));
  try {
    for (const d of Object.keys(S.days)) { const rec = dayRec(d); for (const q of questsFor(d)) if (isDone(q, rec)) S.attrs[attrOfQ(q)] += q.xp; if (rec.bonus) S.attrs.disc += 20; }
    if (S.project) S.attrs.grana += 25 * S.project.steps.filter(x => x.done).length;
  } catch { }
}
function addAttr(id, xp, silent) {
  ensureAttrs();
  const a = ATTRS.find(x => x.id === id), before = attrLevel(S.attrs[id]).L;
  S.attrs[id] = Math.max(0, (S.attrs[id] || 0) + xp);
  const after = attrLevel(S.attrs[id]).L;
  if (!silent && after > before) achPop({ icon: a.icon, name: `${a.name} nível ${after}`, desc: 'Seu personagem ficou mais forte' }, 'Atributo subiu', '');
}
// Radar hexagonal com o nível de cada atributo.
function radarSVG() {
  ensureAttrs();
  const lv = ATTRS.map(a => attrLevel(S.attrs[a.id]).L), mx = Math.max(5, ...lv) + 1, cx = 130, cy = 112, R = 78;
  const pt = (i, r) => { const t = -Math.PI / 2 + i * Math.PI / 3; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
  const ring = f => ATTRS.map((_, i) => pt(i, R * f).map(v => v.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="0 0 260 228" style="width:100%;max-width:340px;display:block;margin:0 auto" role="img" aria-label="Atributos">
    ${[.25, .5, .75, 1].map(f => `<polygon points="${ring(f)}" fill="none" stroke="var(--line)" stroke-width="1"/>`).join('')}
    ${ATTRS.map((_, i) => { const p = pt(i, R); return `<line x1="${cx}" y1="${cy}" x2="${p[0]}" y2="${p[1]}" stroke="var(--line)"/>`; }).join('')}
    <polygon points="${ATTRS.map((_, i) => pt(i, R * Math.max(.08, lv[i] / mx)).map(v => v.toFixed(1)).join(',')).join(' ')}" style="fill:color-mix(in srgb, var(--accent) 30%, transparent)" stroke="var(--accent)" stroke-width="2.5" stroke-linejoin="round"/>
    ${ATTRS.map((a, i) => { const p = pt(i, R + 24); return `<text x="${p[0]}" y="${p[1] - 2}" text-anchor="middle" font-size="16">${a.icon}</text><text x="${p[0]}" y="${p[1] + 14}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--text)" font-family="Outfit, sans-serif">${lv[i]}</text>`; }).join('')}
  </svg>`;
}
function attrsCard() {
  ensureAttrs();
  return `<div class="card" style="margin-top:12px"><div class="row between"><h3>⚔️ Seu personagem</h3><span class="muted small">sobe com as missões</span></div>
    ${radarSVG()}
    <div class="stack" style="margin-top:4px">${ATTRS.map(a => { const l = attrLevel(S.attrs[a.id]);
      return `<div><div class="row between small"><span>${a.icon} ${a.name}</span><span class="muted">nível <b style="color:var(--text)">${l.L}</b> · ${l.cur}/${l.need}</span></div><div class="progress thin" style="margin-top:4px"><span style="width:${l.cur / l.need * 100}%;background:${a.color}"></span></div></div>`; }).join('')}</div></div>`;
}

/* ---------- Chefão da semana ---------- */
const inWeek = () => { const a = weekStart(today()); return [a, addDays(a, 6)]; };
const daysIn = (a, b) => Object.keys(S.days).filter(d => d >= a && d <= b);
const countDone = (ids, a, b) => daysIn(a, b).filter(d => ids.some(id => dayRec(d).done[id])).length;
const BOSSES = {
  tenis: { attr: 'tenis', icon: '🎾', t: 'Jogar tênis 3 vezes', target: 3, prog: (a, b) => Math.max(countDone(['p-tenis-jogar'], a, b), new Set(S.tennis.filter(x => x.date >= a && x.date <= b).map(x => x.date)).size), ok: () => S.extra.includes('tenis-jogar') || S.tennis.length },
  forca: { attr: 'forca', icon: '💪', t: 'Fazer 3 treinos de força', target: 3, prog: (a, b) => countDone(['p-tenis-forca', 'p-treino-forca', 'ex-mover'], a, b) },
  ler: { attr: 'saber', icon: '📚', t: 'Ler 70 páginas', target: 70, prog: (a, b) => sum(S.readLog.filter(x => x.date >= a && x.date <= b), 'p'), ok: () => !!S.reading },
  saber: { attr: 'saber', icon: '🌍', t: 'Aprender algo novo em 5 dias', target: 5, prog: (a, b) => countDone(['p-mundo-algo', 'p-claude-estudo', 'p-estudo-bloco'], a, b), ok: () => S.extra.some(k => ['mundo-algo', 'claude-estudo', 'estudo-bloco'].includes(k)) },
  projeto: { attr: 'grana', icon: '🚀', t: 'Avançar 2 passos no projeto', target: 2, prog: (a, b) => S.project ? S.project.steps.filter(x => x.done && x.at >= a && x.at <= b).length : 0, ok: () => !!S.project && S.project.steps.some(x => !x.done) },
  diario: { attr: 'mente', icon: '📓', t: 'Escrever no diário em 4 dias', target: 4, prog: (a, b) => new Set(S.journal.filter(x => x.date >= a && x.date <= b).map(x => x.date).concat(daysIn(a, b).filter(d => dayRec(d).done['mente-diario']))).size },
  pod: { attr: 'mente', icon: '💨', t: 'Semana inteira sem pod', target: 7, prog: (a, b) => S.slips.some(x => x.type === 'pod' && x.date >= a && x.date <= b) ? -1 : Math.min(7, diffDays(a, today()) + 1), ok: () => S.slipTrack && S.slipTrack.pod },
  disc: { attr: 'disc', icon: '🔥', t: 'Fechar 5 dias na meta', target: 5, prog: (a, b) => daysIn(a, b).filter(d => ratio(d) >= threshold()).length },
};
function pickBoss() {
  ensureAttrs();
  const order = [...ATTRS].sort((x, y) => S.attrs[x.id] - S.attrs[y.id]).map(a => a.id), last = S.boss && S.boss.key;
  for (const at of order) { const k = Object.keys(BOSSES).find(k => BOSSES[k].attr === at && k !== last && (!BOSSES[k].ok || BOSSES[k].ok())); if (k) return k; }
  return last === 'disc' ? 'forca' : 'disc';
}
function bossNow() {
  if (!S.program) return null;
  const [a] = inWeek();
  if (!S.boss || S.boss.week !== a) S.boss = { week: a, key: pickBoss(), won: false };
  return S.boss;
}
function bossCheck() {
  const B = bossNow(); if (!B || B.won) return;
  const D = BOSSES[B.key], [a, b] = inWeek();
  if (D.prog(a, b) >= D.target && (B.key !== 'pod' || today() === b)) {
    B.won = true; S.bossWins = (S.bossWins || 0) + 1; S.coins += 150; S.chests++; gain(80); addAttr(D.attr, 50, true);
    setTimeout(() => celebrate('Chefão derrotado! 👹', `${D.t}. +150 🪙, +80 XP e um baú surpresa.`, null, true), 250);
  }
}
function bossCard() {
  const B = bossNow(); if (!B) return '';
  const D = BOSSES[B.key], [a, b] = inWeek(), p = D.prog(a, b), left = diffDays(today(), b);
  const failed = p < 0, pct = failed ? 0 : Math.min(100, p / D.target * 100);
  return `<div class="boss ${B.won ? 'won' : ''}"><span class="bi">${B.won ? '🏆' : '👹'}</span><div class="grow">
    <div class="row between"><b class="small">Chefão da semana</b><span class="muted small">${B.won ? 'derrotado!' : failed ? 'escapou desta vez' : left ? `${left} dia${left > 1 ? 's' : ''} restante${left > 1 ? 's' : ''}` : 'último dia'}</span></div>
    <p class="small">${D.icon} ${D.t}</p>
    <div class="progress thin" style="margin-top:6px"><span style="width:${pct}%;background:${B.won ? 'var(--gold)' : 'var(--hard)'}"></span></div>
    <p class="muted small" style="margin-top:4px">${B.won ? '+150 🪙 e um baú já foram para você' : failed ? 'Semana que vem tem outro.' : `${p}/${D.target} · prêmio: 150 🪙 + baú`}</p></div></div>`;
}

/* ---------- Baú surpresa ---------- */
function openChest() {
  if (!S.chests) return;
  S.chests--;
  const r = Math.random(); let loot;
  if (r < 0.05) { S.coins += 300; loot = { icon: '💎', t: 'Prêmio máximo: 300 moedas!' }; }
  else if (r < 0.30) { const pool = S.rewards.filter(x => x.tier && x.tier <= 2), v = pool[Math.floor(Math.random() * pool.length)] || { icon: '🎮', name: '1 hora de videogame' }; S.vouchers.push({ id: uid(), icon: v.icon, name: v.name }); loot = { icon: v.icon, t: `Vale grátis: ${v.name}`, sub: 'Fica guardado na Loja para usar quando quiser.' }; }
  else if (r < 0.40 && S.freezes < SHOP.maxFreezes) { S.freezes++; loot = { icon: '❄️', t: 'Um congelamento de sequência' }; }
  else { const c = 30 + Math.round(Math.random() * 9) * 10; S.coins += c; loot = { icon: '🪙', t: `${c} moedas` }; }
  commit(); confetti(60);
  openModal(`<div class="center stack-lg" style="padding:10px 0"><div class="chest-open">🎁</div><div style="font-size:56px">${loot.icon}</div><h2>${esc(loot.t)}</h2>${loot.sub ? `<p class="muted small">${loot.sub}</p>` : ''}
    ${S.chests ? `<button class="btn primary block" data-a="chest-open">Abrir outro (${S.chests})</button>` : ''}<button class="btn block" data-a="close">Fechar</button></div>`);
}

/* ---------- Diário de tênis ---------- */
function viewTenis() {
  const L = [...S.tennis].sort((a, b) => b.ts - a.ts), games = L.filter(x => x.kind === 'jogo'), wins = games.filter(x => x.res === 'V').length;
  let streak = 0; for (const g of games) { if (g.res === 'V') streak++; else break; }
  const month = L.filter(x => x.date.slice(0, 7) === today().slice(0, 7)).length;
  const tips = L.filter(x => x.bad).slice(0, 3);
  const lv = attrLevel((S.attrs || {}).tenis || 0);
  return `${header('Diário de tênis')}
  <div class="card stack" style="background:linear-gradient(150deg, color-mix(in srgb, #d4e63a 14%, var(--surface)), var(--surface) 65%)">
    <div class="row between"><div><p class="muted small">Atributo Tênis</p><h2>🎾 Nível ${lv.L}</h2></div><button class="btn primary" data-a="tn-new">＋ Registrar</button></div>
    <div class="progress thin"><span style="width:${lv.cur / lv.need * 100}%;background:#d4e63a"></span></div>
    <div class="grid-3"><div class="stat center"><b>${games.length}</b><span class="muted small">jogos</span></div><div class="stat center"><b>${games.length ? Math.round(wins / games.length * 100) : 0}%</b><span class="muted small">vitórias</span></div><div class="stat center"><b>${month}</b><span class="muted small">este mês</span></div></div>
    ${games.length ? `<div class="row" style="gap:4px;flex-wrap:wrap">${games.slice(0, 12).reverse().map(g => `<span class="res ${g.res}">${g.res}</span>`).join('')}${streak >= 2 ? `<span class="small" style="margin-left:6px">🔥 ${streak} vitórias seguidas</span>` : ''}</div>` : ''}
  </div>
  ${tips.length ? `<div class="section-title"><h3>Para melhorar</h3><span class="muted small">das últimas sessões</span></div><div class="card">${tips.map(x => `<div class="list-item"><span>🎯</span><p class="small grow">${esc(x.bad)}</p></div>`).join('')}</div>` : ''}
  <div class="section-title"><h3>Histórico</h3><span class="muted small">${L.length}</span></div>
  ${L.map(x => `<div class="card stack" style="margin-bottom:10px"><div class="row between"><b>${x.kind === 'jogo' ? `${x.res === 'V' ? '✅ Vitória' : '❌ Derrota'}${x.opp ? ' contra ' + esc(x.opp) : ''}` : x.kind === 'treino' ? '🏋️ Treino de tênis' : '🎾 Bate-bola'}</b><button class="btn sm danger" data-a="tn-del" data-id="${x.id}">✕</button></div>
    <p class="muted small">${fmtDate(x.date)}${x.score ? ' · ' + esc(x.score) : ''}</p>${x.good ? `<p class="small">👍 ${esc(x.good)}</p>` : ''}${x.bad ? `<p class="small">🎯 ${esc(x.bad)}</p>` : ''}</div>`).join('') || '<p class="muted">Registre seu primeiro jogo ou treino. Anotar o que melhorar é o que faz o jogo evoluir.</p>'}`;
}
function tennisModal() {
  const f = UI.tn || (UI.tn = { kind: 'jogo', res: 'V' });
  openModal(`<div class="stack"><h2>🎾 Registrar</h2>
    <div class="row">${[['jogo', 'Jogo'], ['treino', 'Treino'], ['bate', 'Bate-bola']].map(([k, l]) => `<button class="chip grow ${f.kind === k ? 'on' : ''}" data-a="tn-kind" data-v="${k}" style="justify-content:center">${l}</button>`).join('')}</div>
    ${f.kind === 'jogo' ? `<div class="row">${[['V', '✅ Venci'], ['D', '❌ Perdi']].map(([k, l]) => `<button class="chip grow ${f.res === k ? 'on' : ''}" data-a="tn-res" data-v="${k}" style="justify-content:center">${l}</button>`).join('')}</div>
    <input id="tn-opp" placeholder="Contra quem? (opcional)" maxlength="40" value="${esc(f.opp || '')}"><input id="tn-score" placeholder="Placar, ex.: 6-4 3-6 7-5 (opcional)" maxlength="40" value="${esc(f.score || '')}">` : ''}
    <input id="tn-good" placeholder="O que foi bem? (opcional)" maxlength="100" value="${esc(f.good || '')}">
    <input id="tn-bad" placeholder="O que melhorar? (ex.: segundo saque)" maxlength="100" value="${esc(f.bad || '')}">
    <button class="btn primary block" data-a="tn-save">Salvar</button><button class="btn block" data-a="close">Cancelar</button></div>`);
}
const tnKeep = () => { const f = UI.tn; ['opp', 'score', 'good', 'bad'].forEach(k => { const el = $('#tn-' + k); if (el) f[k] = el.value; }); };

/* ---------- Deslizes (pod, bebida) ---------- */
const slipTrack = type => (S.slipTrack[type] = S.slipTrack[type] || { since: today(), paid: [] });
const slipsOn = (type, d) => sum(S.slips.filter(x => x.type === type && x.date === d), 'n');
function cleanDays(type) {
  const last = S.slips.filter(x => x.type === type).map(x => x.date).sort().pop();
  return diffDays(last || slipTrack(type).since, today());
}
const slipCost = (type, n) => { const c0 = slipsOn(type, today()); let t = 0; for (let k = c0 + 1; k <= c0 + n; k++) t += SLIPS[type].cost(k); return t; };
function registerSlip(type, n) {
  const cost = slipCost(type, n), lost = cleanDays(type), e = { id: uid(), date: today(), type, n, cost, prevPaid: slipTrack(type).paid };
  S.coins = Math.max(0, S.coins - cost); S.slips.push(e); slipTrack(type).paid = [];
  commit();
  toast(`${SLIPS[type].icon} −${cost} moedas.${lost >= 2 ? ` Seus ${lost} dias limpos continuam valendo: recomeça agora.` : ' Recomeça agora.'}`, () => {
    S.slips = S.slips.filter(x => x.id !== e.id); S.coins += cost; slipTrack(type).paid = e.prevPaid; commit();
  });
}
// Bônus por dias limpos (1, 3, 7, 14, 30, 60), pagos uma vez por sequência.
function cleanBonuses() {
  for (const type of Object.keys(SLIPS)) {
    const d = cleanDays(type), tr = slipTrack(type);
    for (const [m, bonus] of CLEAN_MILESTONES) if (d >= m && !tr.paid.includes(m)) {
      tr.paid.push(m); S.coins += bonus;
      achPop({ icon: SLIPS[type].icon, name: `${m} ${m === 1 ? 'dia' : 'dias'} ${SLIPS[type].clean}!`, desc: `Bônus de ${bonus} moedas` }, "Dias limpos", "");
    }
  }
}
function slipsCard() {
  return `<div class="card" style="margin-top:18px"><div class="row between"><h3>🚭 Largando</h3><span class="muted small">deslize custa moedas</span></div>
    ${Object.entries(SLIPS).map(([k, s]) => { const d = cleanDays(k), today_ = slipsOn(k, today()), next = CLEAN_MILESTONES.find(([m]) => m > d);
      return `<div class="list-item"><span style="font-size:24px">${s.icon}</span><div class="grow"><b class="display" style="font-size:18px">${d} ${d === 1 ? 'dia' : 'dias'} ${s.clean}</b>
        <p class="muted small">${today_ ? `Hoje: ${today_} ${today_ === 1 ? s.unit : s.units}` : next ? `Próximo bônus: ${next[0]} ${next[0] === 1 ? "dia" : "dias"} (+${next[1]} 🪙)` : 'Lenda. 👑'}</p></div>
        <button class="btn sm" data-a="slip-open" data-k="${k}">${s.name}</button></div>`; }).join('')}</div>`;
}
function slipModal(type, n = 1) {
  const s = SLIPS[type], c0 = slipsOn(type, today());
  UI.slip = { type, n };
  openModal(`<div class="stack"><h2>${s.icon} ${s.name}</h2>
    <p class="small muted">${c0 ? `Hoje já foram ${c0} ${c0 === 1 ? s.unit : s.units}. Cada uma a mais custa mais.` : 'Quantas?'}</p>
    <div class="row">${[1, 2, 3, 4, 5].map(k => `<button class="chip grow ${n === k ? 'on' : ''}" data-a="slip-n" data-v="${k}" style="justify-content:center">${k}${k === 5 ? '+' : ''}</button>`).join('')}</div>
    <div class="card tight center"><b class="display" style="font-size:28px;color:var(--danger)">−${slipCost(type, n)} 🪙</b><p class="small muted">Você tem ${S.coins} moedas</p></div>
    ${type === 'pod' ? '<p class="small muted">💡 Ainda com vontade? Ela costuma passar em 3 a 5 minutos. Uma respiração de 2 minutos ajuda a atravessar.</p><button class="btn block" data-a="open" data-sub="meditacao" data-min="2">🌬️ Respirar 2 min antes</button>' : ''}
    <button class="btn danger block" data-a="slip-save">Registrar</button><button class="btn block" data-a="close">Cancelar</button></div>`);
}

/* ---------- Loja ---------- */
function viewLoja() {
  const fp = SHOP.freezePrice, tiers = {};
  S.rewards.forEach(r => (tiers[r.tier || 0] = tiers[r.tier || 0] || []).push(r));
  const item = r => { const can = S.coins >= r.price, pct = Math.min(100, S.coins / r.price * 100);
    return `<div class="reward ${can ? 'can' : ''}"><span class="ri">${r.icon || '🎁'}</span><div class="grow"><b>${esc(r.name)}</b>
      ${can ? '<p class="small" style="color:var(--accent)">Disponível</p>' : `<div class="progress thin" style="margin-top:6px"><span style="width:${pct}%;background:var(--gold)"></span></div><p class="muted small">faltam ${r.price - S.coins}</p>`}</div>
      <button class="btn sm ${can ? 'primary' : ''}" data-a="rw-redeem" data-id="${r.id}" ${can ? '' : 'disabled'}>🪙 ${r.price}</button></div>`; };
  const recent = [...S.redeems].reverse().slice(0, 5);
  return `${header('Loja', false)}
  <div class="card wallet"><div><p class="muted small">Seu saldo</p><h1 class="display">${ic('coin', 'coin')} ${S.coins}</h1></div>
    <p class="muted small" style="max-width:170px;text-align:right">Ganhe com missões, dias perfeitos e dias limpos. Deslizes custam moedas.</p></div>
  ${S.chests || S.vouchers.length ? `<div class="section-title"><h3>🎁 Surpresas</h3></div><div class="card">${S.chests ? `<div class="list-item"><span class="ri" style="font-size:26px">🎁</span><div class="grow"><b>${S.chests} baú${S.chests > 1 ? "s" : ""} para abrir</b><p class="muted small">Moedas, vale grátis ou congelamento</p></div><button class="btn sm primary" data-a="chest-open">Abrir</button></div>` : ""}${S.vouchers.map(v => `<div class="list-item"><span style="font-size:22px">${v.icon || "🎟️"}</span><div class="grow"><b class="small">Vale: ${esc(v.name)}</b><p class="muted small">grátis</p></div><button class="btn sm primary" data-a="vc-use" data-id="${v.id}">Usar</button></div>`).join("")}</div>` : ""}
  ${Object.keys(tiers).sort((a, b) => (+a || 9) - (+b || 9)).map(t => `<div class="section-title"><h3>${REWARD_TIERS[t] || 'Minhas recompensas'}</h3></div><div class="card">${tiers[t].sort((a, b) => a.price - b.price).map(item).join('')}</div>`).join('')}
  <div class="row" style="margin-top:12px"><button class="btn grow" data-a="rw-add">＋ Criar recompensa</button><button class="btn grow" data-a="rw-manage">${UI.rwManage ? 'Pronto' : 'Editar'}</button></div>
  ${UI.rwManage ? `<div class="card" style="margin-top:10px">${S.rewards.map(r => `<div class="list-item"><span>${r.icon || '🎁'}</span><b class="grow small">${esc(r.name)}</b><button class="btn sm" data-a="rw-price" data-id="${r.id}">🪙 ${r.price}</button><button class="btn sm danger" data-a="rw-del" data-id="${r.id}">✕</button></div>`).join('')}</div>` : ''}
  ${recent.length ? `<div class="section-title"><h3>Últimos resgates</h3></div><div class="card">${recent.map(x => `<div class="list-item"><span>${x.icon || '🎁'}</span><div class="grow"><b class="small">${esc(x.name)}</b><p class="muted small">${fmtDate(x.date)}</p></div><span class="muted small">−${x.price}</span></div>`).join('')}</div>` : ''}
  <div class="section-title"><h3>Proteção</h3></div>
  <div class="card row"><span style="font-size:30px">❄️</span><div class="grow"><b>Congelamento</b><p class="muted small">Salva sua sequência se perder um dia. Você tem ${S.freezes}/${SHOP.maxFreezes}.</p></div>
    <button class="btn sm primary" data-a="buy-freeze" ${S.coins < fp || S.freezes >= SHOP.maxFreezes ? 'disabled' : ''}>🪙 ${fp}</button></div>
  <div class="section-title"><h3>Visual</h3></div>
  <div class="grid">${SHOP.themes.map(th => { const own = S.ownedThemes.includes(th.id);
    return `<button class="tool" data-a="theme" data-id="${th.id}" style="${S.theme === th.id ? 'border-color:var(--accent)' : ''}"><span style="width:28px;height:28px;border-radius:50%;background:${th.color}"></span><b>${th.name}</b><span class="muted small">${S.theme === th.id ? 'Em uso' : own ? 'Usar' : `🪙 ${th.price}`}</span></button>`; }).join('')}
  ${SHOP.frames.map(fr => { const own = S.ownedFrames.includes(fr.id);
    return `<button class="tool" data-a="frame" data-id="${fr.id}" style="align-items:center"><div class="avatar frame-${fr.id}" style="width:44px;height:44px;font-size:17px;border-width:3px">${esc((S.profile.name[0] || '?').toUpperCase())}</div><b>Moldura ${fr.name}</b><span class="muted small">${S.frame === fr.id ? 'Em uso' : own ? 'Usar' : `🪙 ${fr.price}`}</span></button>`; }).join('')}</div>`;
}

/* ---------- Perfil ---------- */
function viewPerfil() {
  const li = levelInfo(S.xp), rank = rankFor(li.level), frame = S.frame || rank.frame, pct = li.cur / li.need * 100;
  const unlocked = ACHIEVEMENTS.filter(a => S.achievements.includes(a.id)), locked = ACHIEVEMENTS.filter(a => !S.achievements.includes(a.id));
  const since = S.profile.createdAt ? diffDays(S.profile.createdAt, today()) + 1 : dayNum(today());
  const link = (sub, icn, col, label) => `<div class="list-item" data-a="open" data-sub="${sub}" style="cursor:pointer"><span class="tic" style="--tc:${col};width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:color-mix(in srgb, ${col} 16%, var(--surface-2));color:${col}">${ic(icn)}</span><b class="grow">${label}</b><span class="muted">${ic('right')}</span></div>`;
  return `${header('Perfil', false)}
  <div class="profile-hero">
    <div class="avatar-ring" style="--p:${pct}"><div class="avatar frame-${frame}">${esc((S.profile.name[0] || '?').toUpperCase())}</div><span class="lvl">${li.level}</span></div>
    <h2>${esc(S.profile.name)}</h2>
    <div class="row" style="justify-content:center;gap:6px">${medalSVG(rank, 26)}<span class="muted">Rank ${rank.name} · ${li.cur}/${li.need} XP</span></div>
    <div class="hero-stats">
      <div><b>${currentStreak()}</b><span>🔥 sequência</span></div>
      <div><b>${S.stats.questsDone}</b><span>✅ missões</span></div>
      <div><b>${cleanDays('pod')}</b><span>💨 sem pod</span></div>
      <div><b>${since}</b><span>📅 dias</span></div>
    </div>
  </div>
  ${attrsCard()}
  <div class="card stack" style="margin-top:12px">
    <div class="ranks">${RANKS.map(r => `<div class="rk ${li.level >= r.min ? '' : 'off'}">${medalSVG(r, r === rank ? 42 : 32)}<span>${r.name}</span><span>nv ${r.min}</span></div>`).join('')}</div>
    <button class="btn block" data-a="share">${ic('share')} Compartilhar meu progresso</button>
  </div>
  <div class="section-title"><h3>Conquistas</h3><span class="muted small">${unlocked.length}/${ACHIEVEMENTS.length}</span></div>
  <div class="ach-grid">${unlocked.map(a => `<div class="ach on"><div class="ai">${a.icon}</div><b>${a.name}</b><span>${a.desc}</span></div>`).join('')}${locked.map(a => `<div class="ach"><div class="ai">🔒</div><b>${a.name}</b><span>${a.desc}</span></div>`).join('')}</div>
  <div class="section-title"><h3>Gerenciar</h3></div>
  <div class="card">
    ${link('metas', 'trend', '#2fd29b', 'Metas do dia ' + S.program.length)}
    ${link('rotina', 'sprout', '#7bd389', 'Montar rotina')}
    ${link('missoes', 'note', '#4f8cff', 'Editar missões')}
    ${link('lembretes', 'bell', '#3ab7ff', 'Lembretes')}
    ${link('cartas', 'cards', '#a98bff', 'Coleção de cartas')}
    ${link('config', 'grid', '#9aa3ae', 'Configurações e backup')}
  </div>`;
}

function viewMissoes() {
  const qs = questsFor(today(), true);
  return `${header('Editar missões')}
  <p class="muted small" style="margin-bottom:12px">Oculte missões do programa, reordene ou crie as suas.</p>
  <div class="card">${qs.map((q, i) => { const hid = S.hidden.includes(q.id);
    return `<div class="list-item" style="${hid ? 'opacity:.45' : ''}"><span>${(AREAS[q.area] || AREAS.custom).icon}</span><div class="grow"><b class="small">${esc(q.title)}</b><p class="muted" style="font-size:12px">${q.custom ? 'Personalizada' : q.lib ? 'Pronta' : 'Programa'} · ${DIFF[q.diff]}</p></div>
      <button class="btn sm" data-a="mv" data-id="${q.id}" data-d="-1" ${i === 0 ? 'disabled' : ''}>↑</button><button class="btn sm" data-a="mv" data-id="${q.id}" data-d="1" ${i === qs.length - 1 ? 'disabled' : ''}>↓</button>
      ${q.custom ? `<button class="btn sm" data-a="nq-edit" data-id="${q.id}">✎</button>` : q.lib ? `<button class="btn sm" data-a="lib-toggle" data-k="${q.id.slice(2)}">Remover</button>` : `<button class="btn sm" data-a="hide" data-id="${q.id}">${hid ? 'Mostrar' : 'Ocultar'}</button>`}</div>`; }).join('')}</div>
  <button class="btn primary block" style="margin-top:12px" data-a="new-quest">＋ Nova missão</button>`;
}

function viewConfig() {
  const p = S.profile, P = S.program;
  return `${header('Configurações')}
  <div class="card stack">
    <label class="small muted">Nome</label><input id="cf-name" value="${esc(p.name)}" maxlength="30">
    <label class="small muted">Horário de acordar</label><input id="cf-wake" type="time" value="${p.wake}">
    <button class="btn primary block" data-a="cf-save">Salvar</button>
  </div>
  <div class="section-title"><h3>Áreas do programa</h3></div>
  <div class="card row wrap">${CORE_AREAS.map(k => [k, AREAS[k]]).map(([k, v]) => `<button class="chip ${p.areas.includes(k) ? 'on' : ''}" data-a="cf-area" data-k="${k}">${v.icon} ${v.name}</button>`).join('')}</div>
  <div class="section-title"><h3>Meu horário</h3></div>
  <div class="card stack">
    ${S.planApplied === true ? '' : '<button class="btn primary block" data-a="plan-apply">🎯 Aplicar meu plano personalizado</button>'}
    <div class="row"><label class="small muted grow">Entrada</label><input type="time" value="${(p.shift || {}).start || '08:00'}" data-c="cf-shift" data-k="start" style="width:120px"></div>
    <div class="row"><label class="small muted grow">Entrada na quarta</label><input type="time" value="${(p.shift || {}).wedStart || '08:00'}" data-c="cf-shift" data-k="wedStart" style="width:120px"></div>
    <div class="row"><label class="small muted grow">Intervalo começa</label><input type="time" value="${(p.shift || {}).breakStart || '12:00'}" data-c="cf-shift" data-k="breakStart" style="width:120px"></div>
    <div class="row"><label class="small muted grow">Volta ao trabalho</label><input type="time" value="${(p.shift || {}).breakEnd || '14:00'}" data-c="cf-shift" data-k="breakEnd" style="width:120px"></div>
    <div class="row"><label class="small muted grow">Saída</label><input type="time" value="${(p.shift || {}).end || '18:00'}" data-c="cf-shift" data-k="end" style="width:120px"></div>
    <div class="row"><label class="small muted grow">Acordar na quarta</label><input type="time" value="${(p.wakeBy || {})[3] || p.wake}" data-c="cf-wakewed" style="width:120px"></div>
    <p class="small muted">Horas de sono</p><div class="row wrap">${[6.5, 7, 7.5, 8].map(h => `<button class="chip ${(p.sleepH || 8) === h ? 'on' : ''}" data-a="cf-sleep" data-v="${h}">${String(h).replace('.', ',')}h</button>`).join('')}</div>
  </div>
  <div class="section-title"><h3>Trabalho</h3></div>
  <div class="card stack"><p class="small muted">Horas por dia</p><div class="row wrap">${WORK_OPTS.map(([h]) => `<button class="chip ${workHours() === h ? 'on' : ''}" data-a="cf-work" data-v="${h}">${h ? h + (h === 10 ? 'h+' : 'h') : 'Não trabalho'}</button>`).join('')}</div>
    <p class="small muted">Dias de trabalho</p><div class="row wrap">${[1, 2, 3, 4, 5, 6, 0].map(x => `<button class="chip ${workDays().includes(x) ? 'on' : ''}" data-a="cf-wday" data-v="${x}">${WEEKDAYS[x]}</button>`).join('')}</div>
    <p class="small muted">Tempo livre estimado para missões: ~${budgetFor(true)} min em dia de trabalho e ~${budgetFor(false)} min em dia de folga.</p></div>
  <div class="section-title"><h3>Aparência</h3></div>
  <div class="card row">${[["dark", "🌙 Escuro"], ["light", "☀️ Claro"], ["auto", "📱 Automático"]].map(([k, l]) => `<button class="chip grow ${(S.mode || "dark") === k ? "on" : ""}" data-a="mode" data-v="${k}" style="justify-content:center">${l}</button>`).join("")}</div>
  <div class="section-title"><h3>Dificuldade</h3></div>
  <div class="card row"><div class="grow"><b>💀 Modo Difícil</b><p class="muted small">Exige 100% das missões. Dia perdido: −50 XP e −25 moedas.</p></div>
    <label class="switch"><input type="checkbox" ${p.hardMode ? 'checked' : ''} data-c="cf-hard"><span></span></label></div>
  <div class="section-title"><h3>Programa</h3></div>
  <div class="card stack"><p class="small">Começou em ${fmtDate(P.start)} · rodada ${P.round} · dia ${clamp(dayNum(today()), 1, P.length)} de ${P.length}</p>
    <button class="btn block" data-a="prog-restart">Recomeçar programa do dia 1</button></div>
  <div class="section-title"><h3>Backup</h3></div>
  <div class="card stack"><p class="muted small">Seus dados ficam só neste aparelho. Faça backup de vez em quando — se apagar os dados do Safari ou trocar de celular, é assim que você recupera tudo.</p>
    <p class="small">${S.lastBackup ? `Último backup: ${fmtDate(S.lastBackup)}` : "Nenhum backup feito ainda."}</p>
    <button class="btn block" data-a="backup">💾 Fazer backup agora</button>
    <label class="btn block">⬆️ Importar backup<input type="file" accept="application/json,.json" data-c="restore" class="hidden"></label></div>
  <div class="section-title"><h3>Zona de perigo</h3></div>
  <button class="btn danger block" data-a="wipe">Apagar todos os dados</button>
  <p class="muted small center" style="margin-top:20px">Ascenda · feito para você, sem mensalidade</p>`;
}

/* ---------- Fim do programa ---------- */
function checkProgramEnd() {
  const P = S.program;
  if (!P || dayNum(today()) <= P.length || UI.endShown) return;
  UI.endShown = true;
  openModal(`<div class="center stack-lg" style="padding:12px 0"><div style="font-size:64px">👑</div><h1>Você completou ${P.length} dias!</h1>
    <p class="muted">Missões feitas: ${S.stats.questsDone} · Melhor sequência: ${S.bestStreak} · Nível ${levelInfo(S.xp).level}</p>
    <button class="btn primary block" data-a="prog-extend">Estender por mais 66 dias (nível máximo)</button>
    <button class="btn block" data-a="prog-new">Nova rodada desde a semana 1</button></div>`);
}
function newRound(offset) {
  const t = today();
  S.program = { start: t, length: 66, round: S.program.round + 1, weekOffset: offset };
  S.lastProcessed = addDays(t, -1);
  UI.viewDate = t; closeModal(); commit();
}

/* ---------- Eventos ---------- */
const actions = {
  'tab': el => { UI.tab = el.dataset.tab; UI.sub = null; UI.viewDate = today(); render(); scrollTo(0, 0); },
  'open': el => {
    UI.sub = el.dataset.sub; if (UI.sub === 'travado') UI.stuck = { step: 0 };
    if (UI.sub === 'sos' && !dayRec(today()).light) { ensureDay(today()).light = true; save(); toast('😮‍💨 Dia corrido ativado: só o mínimo hoje'); }
    // Aberto a partir de uma missão: o timer já vem com o tempo dela.
    const m = +el.dataset.min;
    if (m && UI.sub === 'foco' && !(T.foco && T.foco.running)) T.foco = { total: m * 60, left: m * 60, running: false, phase: 'Foco', preset: m };
    if (m && UI.sub === 'meditacao' && !(T.med && T.med.running)) T.med = { preset: m, total: m * 60, left: m * 60, running: false };
    closeModal(); render(); scrollTo(0, 0);
  },
  'goto': el => { UI.viewDate = el.dataset.d; render(); },
  'late-start': () => { const r = ensureDay(today()), n = new Date(); r.startedAt = fromMin(n.getHours() * 60 + n.getMinutes()); commit(); toast('🌅 Missões de hoje ajustadas ao resto do dia'); },
  'late-no': () => { ensureDay(today()).lateNo = true; commit(); },
  'late-undo': () => { const r = ensureDay(today()); delete r.startedAt; r.lateNo = true; commit(); },
  'chest-open': () => openChest(),
  'vc-use': el => { const v = S.vouchers.find(x => x.id === el.dataset.id); if (!v || !confirm(`Usar o vale “${v.name}”?`)) return; S.vouchers = S.vouchers.filter(x => x !== v); S.redeems.push({ name: v.name + ' (vale)', icon: v.icon, price: 0, date: today() }); commit(); celebrate('Aproveite! 🎉', `${v.icon || '🎟️'} ${v.name}, por conta da casa.`); },
  'tn-new': () => { UI.tn = { kind: 'jogo', res: 'V' }; tennisModal(); },
  'tn-kind': el => { tnKeep(); UI.tn.kind = el.dataset.v; tennisModal(); },
  'tn-res': el => { tnKeep(); UI.tn.res = el.dataset.v; tennisModal(); },
  'tn-save': () => {
    tnKeep(); const f = UI.tn;
    S.tennis.push({ id: uid(), date: today(), ts: Date.now(), kind: f.kind, res: f.kind === 'jogo' ? f.res : null, opp: (f.opp || '').trim(), score: (f.score || '').trim(), good: (f.good || '').trim(), bad: (f.bad || '').trim() });
    addAttr('tenis', f.kind === 'jogo' ? (f.res === 'V' ? 40 : 30) : 20); gain(20);
    UI.tn = null; closeModal(); completeQuest('p-tenis-jogar'); commit(); toast(f.kind === 'jogo' && f.res === 'V' ? '🏆 Vitória registrada! +20 XP' : '🎾 Registrado! +20 XP');
  },
  'tn-del': el => { if (confirm('Apagar este registro?')) { S.tennis = S.tennis.filter(x => x.id !== el.dataset.id); commit(); } },
  'slip-open': el => slipModal(el.dataset.k),
  'slip-n': el => slipModal(UI.slip.type, +el.dataset.v),
  'slip-save': () => { const { type, n } = UI.slip; closeModal(); registerSlip(type, n); },
  'rw-manage': () => { UI.rwManage = !UI.rwManage; render(); },
  'rw-price': el => { const r = S.rewards.find(x => x.id === el.dataset.id); askNumber(`Preço: ${r.name}`, 'Em moedas.', v => { r.price = Math.round(v); commit(); }, r.price); },
  'cf-sleep': el => { S.profile.sleepH = +el.dataset.v; commit(); },
  'plan-apply': () => { UI.plSleep = null; planForm(); },
  'pl-sleep': el => { UI.plSleep = +el.dataset.v; el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); },
  'plan-save': () => {
    const g = id => $('#' + id).value;
    applyPlan({ wake: g('pl-wake'), wakeWed: g('pl-wakewed'), start: g('pl-start'), wed: g('pl-wed'), bs: g('pl-bs'), be: g('pl-be'), end: g('pl-end'), sleep: UI.plSleep || S.profile.sleepH || 7, income: num(g('pl-inc')) || 0, debt: $('#pl-debt').disabled ? 0 : num(g('pl-debt')) || 0 });
    closeModal(); commit(); scrollTo(0, 0); celebrate('Plano aplicado! 🎯', 'Suas missões agora seguem sua rotina real. As Metas do dia 66 estão no fim da tela Hoje.');
  },
  'plan-skip': () => { if (confirm('Esconder o plano personalizado? Você pode aplicar depois em Configurações.')) { S.planApplied = 'skip'; commit(); } },
  'pj-step': el => {
    const s = S.project.steps[+el.dataset.i]; s.done = !s.done; s.at = s.done ? today() : null; addAttr('grana', s.done ? 25 : -25, !s.done);
    if (s.done) { gain(25); if (S.project.steps.every(x => x.done)) { commit(); return celebrate('Projeto lançado! 🚀', 'Você terminou o que começou. Bom ou ruim, isso é disciplina.'); } toast('🚀 Passo concluído! +25 XP'); }
    commit();
  },
  'goal-edit': el => { const g = goalsData().find(x => x.id === el.dataset.id); askNumber(`Meta: ${g.t}`, `Até o dia ${S.program.length}, em ${g.unit}.`, v => { S.goalT = S.goalT || {}; S.goalT[g.id] = Math.round(v); commit(); }, g.target); },
  'slot-open': el => { UI.openSlots = UI.openSlots || {}; UI.openSlots[el.dataset.k] = !UI.openSlots[el.dataset.k]; render(); },
  'share': () => shareCard().catch(() => toast('Não foi possível gerar a imagem')),
  'bar': el => toast(el.dataset.t),
  'mode': el => { S.mode = el.dataset.v; commit(); },
  'undo': () => { const f = UI.undo; document.querySelectorAll('.toast').forEach(t => t.remove()); UI.undo = null; if (f) f(); },
  'boost': el => { S.boostAsk = false; if (el.dataset.v === '1') { S.program.weekOffset = (S.program.weekOffset || 0) + 1; toast('🚀 Missões um nível acima. Bora!'); } commit(); },
  'mood-day': el => { S.moods[today()] = +el.dataset.v; UI.mood = +el.dataset.v; commit(); toast(+el.dataset.v <= 1 ? 'Dia difícil? Tem o botão 🫂 Dia ruim aqui embaixo.' : 'Humor registrado'); },
  'bill-add': () => openModal(`<div class="stack"><h2>Nova conta fixa</h2>
    <input id="bl-n" placeholder="Ex.: Aluguel, luz, parcela do acordo" maxlength="40">
    <input id="bl-v" type="text" inputmode="decimal" autocomplete="off" placeholder="Valor (R$)">
    <input id="bl-d" type="text" inputmode="numeric" autocomplete="off" placeholder="Dia do vencimento (1 a 31)">
    <button class="btn primary block" data-a="bill-save">Adicionar</button><button class="btn block" data-a="close">Cancelar</button></div>`),
  'bill-save': () => {
    const name = $('#bl-n').value.trim(), v = num($('#bl-v').value), day = Math.round(num($('#bl-d').value));
    if (!name || !(v > 0) || !(day >= 1 && day <= 31)) return toast('Preencha nome, valor e dia (1 a 31)');
    (S.fin.bills = S.fin.bills || []).push({ id: uid(), name, v, day }); closeModal(); commit();
  },
  'bill-pay': el => {
    const k = monthKey(today()); S.fin.billsPaid = S.fin.billsPaid || {}; (S.fin.billsPaid[k] = S.fin.billsPaid[k] || []).push(el.dataset.id);
    gain(5); commit(); toast('🧾 Conta paga. +5 XP');
  },
  'bill-del': el => { if (confirm('Excluir esta conta fixa?')) { S.fin.bills = S.fin.bills.filter(b => b.id !== el.dataset.id); commit(); } },
  'fin-monthly': () => askNumber('Quanto você consegue pagar por mês?', 'Somando todas as dívidas. Seja realista: melhor um valor pequeno que você cumpre.', v => { S.fin.monthly = v; commit(); }, S.fin.monthly || ''),
  'read-new': () => openModal(`<div class="stack"><h2>Começar um livro</h2>
    <input id="rd-t" placeholder="Nome do livro" maxlength="60">
    <input id="rd-p" type="text" inputmode="numeric" autocomplete="off" placeholder="Quantas páginas tem?">
    <button class="btn primary block" data-a="read-save">Começar</button><button class="btn block" data-a="close">Cancelar</button></div>`),
  'read-save': () => {
    const t = $('#rd-t').value.trim(), p = Math.round(num($('#rd-p').value));
    if (!t || !(p > 0)) return toast('Preencha nome e páginas');
    S.reading = { t, pages: p, cur: 0, start: today() }; closeModal(); commit();
  },
  'read-page': () => askNumber('Em que página você está?', `De ${S.reading.pages}. Última: ${S.reading.cur}.`, v => {
    const r = S.reading, p = Math.min(r.pages, Math.round(v)), delta = p - r.cur;
    if (delta > 0) { S.readLog.push({ date: today(), p: delta }); gain(Math.min(30, delta)); }
    r.cur = p;
    if (p >= r.pages) { S.booksDone.push({ t: r.t, end: today() }); S.reading = null; gain(50); commit(); readCheck(); return celebrate('Livro terminado! 📕', `Você leu “${r.t}” até o fim. +50 XP`); }
    commit(); readCheck(); if (delta > 0) toast(`📖 +${delta} páginas`);
  }),
  'read-drop': () => { if (confirm('Parar este livro e começar outro?')) { S.reading = null; commit(); } },
  'plan-where': el => { UI.planWhere = el.dataset.v; render(); },
  'plan-go': el => {
    if (S.activeWorkout && S.activeWorkout.items.length && !confirm('Substituir o treino em andamento?')) return;
    const p = WORKOUT_PLANS.find(x => x.id === el.dataset.id), short = !!el.dataset.short;
    const ex = short ? p.ex.slice(0, 4) : p.ex;
    S.activeWorkout = { start: Date.now(), plan: p.id, items: ex.map(([n, s, r]) => ({ n: typeof r === 'number' ? n : `${n} (${r})`, sets: Array.from({ length: short ? Math.min(2, s) : s }, () => ({ r: typeof r === 'number' ? r : '', kg: '' })) })) };
    commit(); scrollTo(0, 0);
  },
  'install-x': () => { S.installDismissed = true; commit(); },
  'next-card': () => { closeModal(); dailyCard(); },
  'ask-ok': () => { const v = num($('#ask-v').value); if (!(v > 0)) return toast('Digite um valor'); const cb = UI.askCb; closeModal(); cb(v); },
  'back': () => { UI.sub = null; render(); scrollTo(0, 0); },
  'close': closeModal,
  'bg': (el, e) => { if (e.target === el) closeModal(); },

  'ob-next': obNext,
  'ob-back': () => { UI.ob.step = Math.max(0, UI.ob.step - 1); render(); },
  'ob-area': el => { const a = UI.ob.a.areas, k = el.dataset.k; UI.ob.a.areas = a.includes(k) ? a.filter(x => x !== k) : [...a, k]; render(); },
  'ob-pick': el => { UI.ob.a[el.dataset.k] = el.dataset.v; render(); },
  'ob-hard': el => { UI.ob.a.hard = el.dataset.v === '1'; render(); },

  'toggle': el => { const id = el.dataset.id, on = !dayRec(today()).done[id]; setQuest(id, on); if (on) toast('✓ Missão concluída', () => setQuest(id, false)); },
  'cnt': el => {
    const q = questsFor(today()).find(x => x.id === el.dataset.id);
    const v = dayRec(today()).done[q.id] || 0;
    setQuest(q.id, clamp(v + (+el.dataset.d) * q.step, 0, q.target));
  },
  'day': el => {
    const P = S.program, d = addDays(UI.viewDate, +el.dataset.d), end = addDays(P.start, P.length - 1);
    UI.viewDate = d < P.start ? P.start : d > end ? end : d; render();
  },
  'day-today': () => { UI.viewDate = today(); render(); },
  'new-quest': addQuestChooser,
  'nq-new': () => newQuestModal(),
  'nq-edit': el => newQuestModal(el.dataset.id),
  'nq-slot': el => { UI.nqSlot = el.dataset.v; el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); },
  'nq-min': el => { UI.nqMin = +el.dataset.v; el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); nqPreview(); },
  'lib-toggle': el => { const k = el.dataset.k; S.extra = S.extra.includes(k) ? S.extra.filter(x => x !== k) : [...S.extra, k]; S.routineSeen = true; commit(); },
  'lib-rec': () => { for (const L of LIBRARY) if (L.rec && !S.extra.includes(L.k)) S.extra.push(L.k); S.routineSeen = true; commit(); toast('🌱 Pacote recomeço adicionado às missões de hoje'); },
  'routine-dismiss': () => { S.routineSeen = true; commit(); },
  'ob-work': el => { UI.ob.a.work = +el.dataset.v; render(); },
  'set-work': el => { S.profile.workHours = +el.dataset.v; S.profile.workDays = S.profile.workDays || [1, 2, 3, 4, 5]; commit(); toast('Missões ajustadas ao seu tempo'); },
  'light': () => { const r = ensureDay(today()); r.light = !r.light; commit(); toast(r.light ? '😮‍💨 Versão mínima de tudo hoje' : 'Missões normais de volta'); },
  'cf-work': el => { S.profile.workHours = +el.dataset.v; commit(); },
  'cf-wday': el => { const v = +el.dataset.v, a = workDays(); S.profile.workDays = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; commit(); },

  'fin-mode': el => { UI.finMode = el.dataset.v; render(); },
  'fin-start': () => {
    const mode = UI.finMode || (S.fin && S.fin.mode); if (!mode) return;
    const income = Math.max(0, num($('#fin-income').value) || 0);
    S.fin = Object.assign({ debts: [], spends: [], saves: [], noSpend: [], steps: [] }, S.fin || {}, { mode, income });
    UI.finSetup = false; UI.finMode = null; commit(); scrollTo(0, 0);
    toast(mode === 'quebrado' ? '🧭 Modo recuperação ativado. Um passo de cada vez.' : '💰 Desafios financeiros ativados');
  },
  'fin-edit': () => { UI.finSetup = true; UI.finMode = S.fin.mode; render(); scrollTo(0, 0); },
  'fin-cancel': () => { UI.finSetup = false; UI.finMode = null; render(); },
  'fin-upgrade': () => { UI.finSetup = true; UI.finMode = 'apertado'; render(); scrollTo(0, 0); },
  'fin-save': () => askNumber('Quanto você guardou?', 'Em reais. Vale mini-reserva, poupança ou valor separado para a dívida.', v => {
    S.fin.saves.push({ date: today(), v }); gain(10); finCheck(); commit(); toast(`🐷 ${brl(v)} guardados. +10 XP`);
  }),
  'sp-add': () => openModal(`<div class="stack"><h2>Novo gasto</h2>
    <input id="sp-v" type="text" inputmode="decimal" autocomplete="off" placeholder="Valor (R$)">
    <select id="sp-cat">${SPEND_CATS.map(c => `<option>${c}</option>`).join('')}</select>
    <input id="sp-note" placeholder="Observação (opcional)" maxlength="60">
    <button class="btn primary block" data-a="sp-save">Registrar</button><button class="btn block" data-a="close">Cancelar</button></div>`),
  'sp-save': () => {
    const v = num($('#sp-v').value); if (!(v > 0)) return toast('Digite o valor');
    S.fin.spends.push({ id: uid(), date: today(), v, cat: $('#sp-cat').value, note: $('#sp-note').value.trim() });
    S.fin.noSpend = S.fin.noSpend.filter(x => x !== today());
    closeModal(); completeQuest('f-anotar'); commit();
    const T = finTargets(), wd = parseD(today()).getDay();
    if ((wd === 6 || wd === 0) && weekendSpent(today()) > T.weekend) toast(`⚠️ Passou do limite do fim de semana (${brl(T.weekend)})`);
  },
  'sp-none': () => { S.fin.noSpend.push(today()); completeQuest('f-anotar'); commit(); toast('✅ Dia sem gastos registrado'); },
  'sp-del': el => { S.fin.spends = S.fin.spends.filter(x => x.id !== el.dataset.id); commit(); },
  'debt-add': () => openModal(`<div class="stack"><h2>Nova dívida</h2>
    <input id="db-n" placeholder="Para quem? Ex.: Cartão Nubank" maxlength="40">
    <input id="db-t" type="text" inputmode="decimal" autocomplete="off" placeholder="Quanto falta pagar (R$)">
    <input id="db-r" type="text" inputmode="decimal" autocomplete="off" placeholder="Juros ao mês em % (opcional)">
    <button class="btn primary block" data-a="debt-save">Adicionar</button><button class="btn block" data-a="close">Cancelar</button></div>`),
  'debt-save': () => {
    const name = $('#db-n').value.trim(), total = num($('#db-t').value);
    if (!name || !(total > 0)) return toast('Preencha nome e valor');
    S.fin.debts.push({ id: uid(), name, total, paid: 0, rate: num($('#db-r').value) || 0 });
    if (!S.fin.steps.includes(1)) S.fin.steps.push(1);
    closeModal(); commit();
  },
  'debt-pay': el => {
    const x = S.fin.debts.find(d => d.id === el.dataset.id);
    askNumber(`Quanto você pagou de “${x.name}”?`, `Falta ${brl(debtLeft(x))}.`, v => {
      x.paid = Math.min(x.total, x.paid + v); gain(15); addAttr('grana', 15);
      commit();
      if (debtLeft(x) === 0) celebrate('Dívida quitada! 🎉', `${x.name} está zerada. Uma a menos.`); else toast(`Pagamento registrado. +15 XP`);
    });
  },
  'debt-del': el => { if (confirm('Excluir esta dívida?')) { S.fin.debts = S.fin.debts.filter(d => d.id !== el.dataset.id); commit(); } },
  'fin-step': el => { const i = +el.dataset.i; S.fin.steps = S.fin.steps.includes(i) ? S.fin.steps.filter(x => x !== i) : [...S.fin.steps, i]; commit(); },
  'nq-save': el => {
    const title = $('#nq-title').value.trim(); if (!title) return toast('Dê um nome para a missão');
    const e = estimateQuest(title, UI.nqMin);
    const data = { title, area: $('#nq-area').value, diff: e.d, min: UI.nqMin, slot: UI.nqSlot || 'dia' };
    if (el.dataset.id) Object.assign(S.custom.find(x => x.id === el.dataset.id), data);
    else S.custom.push({ id: 'c-' + uid(), from: today(), ...data });
    closeModal(); commit();
  },
  'nq-del': el => {
    if (!confirm('Excluir esta missão?')) return;
    S.custom = S.custom.filter(x => x.id !== el.dataset.id); closeModal(); commit();
  },
  'hide': el => { const id = el.dataset.id; S.hidden = S.hidden.includes(id) ? S.hidden.filter(x => x !== id) : [...S.hidden, id]; commit(); },
  'mv': el => {
    const ids = questsFor(today(), true).map(q => q.id), i = ids.indexOf(el.dataset.id), j = i + (+el.dataset.d);
    if (j < 0 || j >= ids.length) return;
    [ids[i], ids[j]] = [ids[j], ids[i]]; S.order = ids; commit();
  },

  'foco-preset': el => { const m = +el.dataset.m; T.foco = { total: m * 60, left: m * 60, running: false, phase: 'Foco', preset: m }; render(); },
  'foco-toggle': () => { const f = T.foco; if (f.running) { f.running = false; } else { f.running = true; f.endAt = Date.now() + f.left * 1000; } render(); },
  'foco-reset': () => { const f = T.foco; T.foco = { total: f.preset * 60, left: f.preset * 60, running: false, phase: 'Foco', preset: f.preset }; render(); },
  'med-preset': el => { const m = +el.dataset.m; T.med = { preset: m, total: m * 60, left: m * 60, running: false }; render(); },
  'med-toggle': () => { const m = T.med; if (m.running) m.running = false; else { m.running = true; m.endAt = Date.now() + m.left * 1000; } render(); },
  'med-reset': () => { const m = T.med; T.med = { preset: m.preset, total: m.total, left: m.total, running: false }; render(); },

  'mood': el => { UI.jDraft = $('#j-text').value; UI.mood = +el.dataset.v; render(); },
  'j-save': () => {
    const text = $('#j-text').value.trim(); if (!text) return toast('Escreva algo primeiro');
    S.journal.push({ id: uid(), date: today(), ts: Date.now(), mood: UI.mood ?? 2, text });
    UI.jDraft = ''; UI.mood = undefined; gain(5);
    completeQuest('mente-diario'); commit(); toast('Entrada salva');
  },
  'j-del': el => { if (confirm('Apagar esta entrada?')) { S.journal = S.journal.filter(x => x.id !== el.dataset.id); commit(); } },

  'wk-start': () => { S.activeWorkout = { start: Date.now(), items: [] }; commit(); },
  'wk-pick': () => { UI.exQ = ''; UI.exEq = 'todos'; openModal(exercisePicker()); },
  'ex-eq': el => { UI.exEq = el.dataset.v; openModal(exercisePicker(UI.exQ || '', UI.exEq)); },
  'wk-add': el => { S.activeWorkout.items.push({ n: el.dataset.n, sets: [{ r: '', kg: '' }] }); closeModal(); commit(); },
  'wk-addset': el => { const it = S.activeWorkout.items[+el.dataset.i]; const l = it.sets[it.sets.length - 1] || {}; it.sets.push({ r: l.r ?? '', kg: l.kg ?? '' }); commit(); },
  'wk-rmex': el => { S.activeWorkout.items.splice(+el.dataset.i, 1); commit(); },
  'wk-cancel': () => { if (confirm('Descartar este treino?')) { S.activeWorkout = null; commit(); } },
  'wk-finish': () => {
    const w = S.activeWorkout, min = Math.max(1, Math.round((Date.now() - w.start) / 60000));
    S.workouts.push({ id: uid(), date: today(), start: w.start, min, items: w.items, plan: w.plan });
    S.activeWorkout = null; gain(Math.min(40, min));
    const before = S.stats.questsDone;
    autoComplete('treino', sum(S.workouts.filter(x => x.date === today()), 'min'));
    if (S.stats.questsDone === before) toast(`Treino salvo: ${min} min`);
    commit();
  },
  'wk-del': el => { if (confirm('Apagar este treino?')) { S.workouts = S.workouts.filter(x => x.id !== el.dataset.id); commit(); } },

  'cal-day': el => { UI.calDate = addDays(UI.calDate || today(), +el.dataset.d); render(); },
  'cal-goal': () => askNumber('Meta diária de calorias', 'Em kcal.', v => { S.kcalGoal = Math.round(v); commit(); }, S.kcalGoal),
  'food-pick': () => { UI.foodQ = 1; openModal(foodPicker()); },
  'food-q': el => { UI.foodQ = +el.dataset.v; el.parentElement.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === el)); },
  'food-add': el => { const f = FOODS[+el.dataset.i]; S.meals.push({ id: uid(), date: UI.calDate || today(), ...f, q: UI.foodQ || 1 }); closeModal(); commit(); toast(`${f.n} adicionado`); },
  'food-custom': () => openModal(`<div class="stack"><h2>Alimento personalizado</h2>
    <input id="fc-n" placeholder="Nome"><input id="fc-k" type="number" inputmode="numeric" placeholder="Calorias (kcal)">
    <div class="row"><input id="fc-p" type="number" inputmode="decimal" placeholder="Prot. g"><input id="fc-c" type="number" inputmode="decimal" placeholder="Carb. g"><input id="fc-f" type="number" inputmode="decimal" placeholder="Gord. g"></div>
    <button class="btn primary block" data-a="food-csave">Adicionar</button><button class="btn block" data-a="close">Cancelar</button></div>`),
  'food-csave': () => {
    const n = $('#fc-n').value.trim(), k = +$('#fc-k').value; if (!n || !k) return toast('Preencha nome e calorias');
    S.meals.push({ id: uid(), date: UI.calDate || today(), n, k, p: +$('#fc-p').value || 0, c: +$('#fc-c').value || 0, f: +$('#fc-f').value || 0, q: 1 });
    closeModal(); commit();
  },
  'food-del': el => { S.meals = S.meals.filter(x => x.id !== el.dataset.id); commit(); },

  'book': el => {
    const i = +el.dataset.i, b = BOOKS[i], read = S.booksRead.includes(i);
    openModal(`<div class="stack"><p class="muted small">${esc(b.a)}</p><h2>${esc(b.t)}</h2>
      ${b.ideas.map((x, j) => `<div class="card tight row" style="align-items:flex-start"><b style="color:var(--accent)">${j + 1}</b><p class="grow">${esc(x)}</p></div>`).join('')}
      <button class="btn primary block" data-a="book-read" data-i="${i}" ${read ? 'disabled' : ''}>${read ? '✅ Lido' : 'Marcar como lido (+15 XP)'}</button><button class="btn block" data-a="close">Fechar</button></div>`);
  },
  'book-read': el => { S.booksRead.push(+el.dataset.i); gain(15); closeModal(); commit(); toast('Resumo lido! +15 XP'); },

  'scr-save': () => {
    const v = $('#scr-min').value; if (v === '') return;
    S.screen = S.screen.filter(x => x.date !== today()); S.screen.push({ date: today(), min: Math.max(0, +v) });
    const q = questsFor(today()).find(x => x.id === 'tela-redes');
    if (q && +v <= +q.title.match(/\d+/)[0]) completeQuest('tela-redes'); else toast('Registrado');
    commit();
  },
  'detox': () => { T.foco = { total: 3600, left: 3600, running: true, endAt: Date.now() + 3600e3, phase: 'Foco', preset: 60 }; UI.sub = 'foco'; render(); },

  'rem-add': () => { S.reminders.push({ id: 'r' + uid(), on: true, label: '⭐ Lembrete', time: '12:00' }); commit(); },
  'rem-export': exportICS,

  'stuck-q': el => { UI.stuck = { step: 1, q: el.dataset.id }; render(); },
  'stuck-r': el => { UI.stuck.r = el.dataset.v; UI.stuck.step = 2; render(); },
  'stuck-reset': () => { UI.stuck = { step: 0 }; render(); },
  'stuck-ease': el => { S.ease[el.dataset.area] = addDays(today(), 7); UI.sub = null; UI.tab = 'hoje'; commit(); toast('Dificuldade reduzida por 7 dias'); },
  'stuck-2min': () => { T.foco = { total: 120, left: 120, running: true, endAt: Date.now() + 120e3, phase: 'Foco', preset: 2 }; UI.sub = 'foco'; render(); },
  'stuck-5min': () => { T.foco = { total: 300, left: 300, running: true, endAt: Date.now() + 300e3, phase: 'Foco', preset: 5 }; UI.sub = 'foco'; render(); },

  'card': el => openModal(`<div class="stack-lg">${cardHTML(CARDS.find(c => c.id === +el.dataset.id))}<button class="btn block" data-a="close">Fechar</button></div>`),

  'buy-freeze': () => { if (S.coins >= SHOP.freezePrice && S.freezes < SHOP.maxFreezes) { S.coins -= SHOP.freezePrice; S.freezes++; commit(); toast('❄️ Congelamento comprado'); } },
  'theme': el => {
    const th = SHOP.themes.find(x => x.id === el.dataset.id);
    if (!S.ownedThemes.includes(th.id)) { if (S.coins < th.price) return toast('Moedas insuficientes'); if (!confirm(`Comprar tema ${th.name} por ${th.price} moedas?`)) return; S.coins -= th.price; S.ownedThemes.push(th.id); }
    S.theme = th.id; commit();
  },
  'frame': el => {
    const fr = SHOP.frames.find(x => x.id === el.dataset.id);
    if (S.frame === fr.id) { S.frame = null; return commit(); }
    if (!S.ownedFrames.includes(fr.id)) { if (S.coins < fr.price) return toast('Moedas insuficientes'); if (!confirm(`Comprar moldura ${fr.name} por ${fr.price} moedas?`)) return; S.coins -= fr.price; S.ownedFrames.push(fr.id); }
    S.frame = fr.id; commit();
  },
  'rw-add': () => openModal(`<div class="stack"><h2>Nova recompensa</h2><input id="rw-n" placeholder="Ex.: Pedir uma pizza" maxlength="50">
    <input id="rw-p" type="number" inputmode="numeric" placeholder="Preço em moedas" value="100"><button class="btn primary block" data-a="rw-save">Criar</button><button class="btn block" data-a="close">Cancelar</button></div>`),
  'rw-save': () => { const n = $('#rw-n').value.trim(), p = +$('#rw-p').value; if (!n || !(p > 0)) return toast('Preencha nome e preço'); S.rewards.push({ id: uid(), icon: '🎁', name: n, price: Math.round(p) }); closeModal(); commit(); },
  'rw-redeem': el => { const r = S.rewards.find(x => x.id === el.dataset.id); if (S.coins < r.price || !confirm(`Resgatar “${r.name}” por ${r.price} moedas?`)) return; S.coins -= r.price; S.redeems.push({ name: r.name, icon: r.icon, price: r.price, date: today() }); commit(); celebrate('Aproveite! 🎉', `${r.icon || '🎁'} ${r.name}. Você mereceu.`); },
  'rw-del': el => { S.rewards = S.rewards.filter(x => x.id !== el.dataset.id); commit(); },

  'cf-save': () => { const n = $('#cf-name').value.trim(); if (n) S.profile.name = n; S.profile.wake = $('#cf-wake').value || S.profile.wake; commit(); toast('Salvo'); },
  'cf-area': el => {
    const a = S.profile.areas, k = el.dataset.k;
    if (a.includes(k) && a.length === 1) return toast('Mantenha pelo menos uma área');
    S.profile.areas = a.includes(k) ? a.filter(x => x !== k) : [...a, k];
    if (!S.profile.baseline) S.profile.baseline = { agua: 1500, ex: 15, tela: 105 };
    commit();
  },
  'prog-restart': () => { if (confirm('Recomeçar o programa do dia 1? Seu XP, moedas e conquistas continuam.')) { S.streak = 0; newRound(0); } },
  'prog-extend': () => newRound(9),
  'prog-new': () => newRound(0),
  'backup': doBackup,
  'wipe': () => { if (confirm('Apagar TODOS os dados? Isso não pode ser desfeito.') && confirm('Tem certeza mesmo?')) { localStorage.removeItem(KEY); location.reload(); } },
};

const changes = {
  'wk-set': el => { S.activeWorkout.items[+el.dataset.i].sets[+el.dataset.j][el.dataset.k] = el.value; save(); },
  'rem-on': el => { S.reminders.find(r => r.id === el.dataset.id).on = el.checked; save(); },
  'rem-label': el => { S.reminders.find(r => r.id === el.dataset.id).label = el.value; save(); },
  'rem-time': el => { S.reminders.find(r => r.id === el.dataset.id).time = el.value; save(); },
  'cf-shift': el => { S.profile.shift = Object.assign({ start: '08:00', wedStart: '08:00', breakStart: '12:00', breakEnd: '14:00', end: '18:00' }, S.profile.shift || {}, { [el.dataset.k]: el.value }); commit(); },
  'cf-wakewed': el => { S.profile.wakeBy = Object.assign({}, S.profile.wakeBy, { 3: el.value }); commit(); },
  'cf-hard': el => { S.profile.hardMode = el.checked; commit(); toast(el.checked ? '💀 Modo Difícil ativado' : 'Modo Normal'); },
  'restore': el => {
    const file = el.files[0]; if (!file) return;
    file.text().then(txt => {
      const data = JSON.parse(txt);
      if (!data.profile || !data.program) throw new Error('inválido');
      if (!confirm('Substituir os dados atuais por este backup?')) return;
      S = Object.assign(blank(), data); save(); render(); toast('Backup restaurado');
    }).catch(() => toast('Arquivo de backup inválido'));
  },
};
const inputs = {
  'nq-title': nqPreview,
  'j-text': el => { UI.jDraft = el.value; },
  'f-topic': el => { S.focusTopic = el.value.trim(); save(); },
  'pj-name': el => { S.project.name = el.value.trim() || 'Projeto'; save(); },
  'pj-notes': el => { S.project.notes = el.value; save(); },
  'why': el => { S.why = el.value; save(); },
  'ex-search': el => { UI.exQ = el.value; const html = exercisePicker(el.value, UI.exEq || 'todos'); const tmp = document.createElement('div'); tmp.innerHTML = html; $('#ex-list').innerHTML = tmp.querySelector('#ex-list').innerHTML; },
  'food-search': el => { const tmp = document.createElement('div'); tmp.innerHTML = foodPicker(el.value); $('#food-list').innerHTML = tmp.querySelector('#food-list').innerHTML; },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el || el.disabled) return;
  UI.tap = { x: e.clientX, y: e.clientY };
  const fn = actions[el.dataset.a];
  if (fn) fn(el, e);
});
document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el && changes[el.dataset.c]) changes[el.dataset.c](el); });
document.addEventListener('input', e => { const el = e.target.closest('[data-c]'); if (el && inputs[el.dataset.c]) inputs[el.dataset.c](el); });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'ob-name') obNext(); });


/* ---------- Abertura animada: a sua subida ---------- */
// Quanto maior a sequência, mais alto você está na montanha e mais claro fica o céu.
// Se a sequência zerar, a animação mostra a descida de volta à base (e o recomeço).
const INTRO_TIERS = [
  { min: 0, sky: ['#070a14', '#1a2140'], sun: 70, stars: 1, msg: 'O topo começa no primeiro passo.' },
  { min: 1, sky: ['#0f1530', '#3a2f55'], sun: 48, stars: .7, msg: 'Saindo da base.' },
  { min: 3, sky: ['#2b2f5c', '#d9826e'], sun: 22, stars: .2, msg: 'Pegando ritmo.' },
  { min: 7, sky: ['#3d6ea8', '#a8d2ee'], sun: -10, clouds: 1, msg: 'Acima das nuvens.' },
  { min: 14, sky: ['#2f7fd0', '#cdeaff'], sun: -30, clouds: 1, msg: 'O cume já está à vista.' },
  { min: 30, sky: ['#c8702a', '#ffd896'], sun: -42, clouds: .6, msg: 'Território de lenda.' },
  { min: 66, sky: ['#2a1450', '#f4b740'], sun: -50, rays: 1, msg: 'No topo. Você é outra pessoa.' },
];
const introTier = s => [...INTRO_TIERS].reverse().find(t => s >= t.min);
const introPos = s => s >= 66 ? 1 : Math.min(.97, Math.sqrt(s / 66));
// Bonequinho palito com os pés na origem. walk = { begin, dur } faz pernas e braços balançarem durante a subida.
function stickSVG({ color = '#eef0f3', pack = '#2fd29b', scale = 1, walk = null, victory = false } = {}) {
  const sw = (a, ph) => walk ? `<animateTransform attributeName="transform" type="rotate" values="${ph * a} 0 0;${-ph * a} 0 0;${ph * a} 0 0" dur=".42s" begin="${walk.begin}s" repeatDur="${walk.dur}s"/>` : '';
  const bob = walk ? `<animateTransform attributeName="transform" type="translate" values="0 0;0 -1.1;0 0" dur=".21s" begin="${walk.begin}s" repeatDur="${walk.dur}s"/>` : '';
  const arm = (side, ph) => victory
    ? `<line x1="0" y1="-14" x2="${side * 5.5}" y2="-22" />`
    : `<g transform="translate(0 -14)"><g>${sw(30, ph)}<line x1="0" y1="0" x2="${side * 3.5}" y2="6.5"/></g></g>`;
  const leg = (side, ph) => `<g transform="translate(0 -7)"><g>${sw(26, ph)}<line x1="0" y1="0" x2="${side * 3.2}" y2="7"/></g></g>`;
  return `<g transform="scale(${scale})"><g>${bob}
    <g stroke="${color}" stroke-width="2.2" stroke-linecap="round" fill="none">${leg(-1, 1)}${leg(1, -1)}<line x1="0" y1="-7" x2="0" y2="-15.5"/>${arm(-1, -1)}${arm(1, 1)}</g>
    <rect x="-5.6" y="-15" width="4" height="6.5" rx="1.4" fill="${pack}"/>
    <circle cx="0" cy="-19.5" r="3.8" fill="${color}"/></g></g>`;
}
function introSVG(streak, prev) {
  const T = introTier(streak), fell = prev > 0 && streak === 0;
  const from = fell ? introPos(prev) : 0, to = introPos(streak);
  const P = a => a.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ');
  const pathOf = pts => 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L');
  // caminho do boneco: subindo da base até a posição atual, ou descendo da posição antiga até a base
  const up = trailAt(to).pts, down = trailAt(from).pts.slice().reverse();
  const motion = fell ? down : up, done = fell ? [TRAIL[0]] : up;
  const len = done.slice(1).reduce((t, p, i) => t + Math.hypot(p[0] - done[i][0], p[1] - done[i][1]), 0) || 1;
  const ini = esc(((S.profile && S.profile.name) || '?')[0].toUpperCase());
  const stars = T.stars ? Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 137) % 360}" cy="${(i * 61) % 110}" r="${i % 3 ? .8 : 1.3}" fill="#fff" opacity="${(.3 + (i % 5) / 8) * T.stars}"><animate attributeName="opacity" values="${.2 * T.stars};${.9 * T.stars};${.2 * T.stars}" dur="${2 + i % 3}s" repeatCount="indefinite"/></circle>`).join('') : '';
  const cloud = (x, y, s) => `<g opacity="${.85 * (T.clouds || 0)}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="0" rx="26" ry="9" fill="#fff"/><ellipse cx="14" cy="-6" rx="16" ry="10" fill="#fff"/><ellipse cx="-12" cy="-4" rx="13" ry="8" fill="#fff"/></g>`;
  return `<svg class="intro-svg" viewBox="0 0 360 230" role="img" aria-label="Sua subida: ${streak} dias">
    <defs><linearGradient id="isky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.sky[0]}"/><stop offset="1" stop-color="${T.sky[1]}"/></linearGradient>
      <radialGradient id="iray"><stop offset="0" stop-color="#fff3c4" stop-opacity=".9"/><stop offset="1" stop-color="#f4b740" stop-opacity="0"/></radialGradient></defs>
    <rect width="360" height="230" fill="url(#isky)"/>${stars}
    ${T.rays ? `<circle cx="180" cy="34" r="120" fill="url(#iray)" class="intro-rays"/>` : ''}
    <circle cx="292" cy="${60 + T.sun}" r="16" fill="#f4b740" class="intro-sun" style="--sy:${110 - T.sun}px"/>
    <path d="M0 230 L0 168 L50 128 L95 156 L150 100 L210 148 L262 112 L320 152 L360 132 L360 230 Z" fill="#0f1a22" opacity=".55"/>
    <g transform="translate(0 30)">
      <path d="M20 200 L180 30 L340 200 Z" fill="#1d8f6a"/><path d="M180 30 L340 200 L250 200 Z" fill="#167556"/>
      <path d="M180 30 L205 57 L192 52 L180 61 L168 52 L155 57 Z" fill="#eef0f3"/>
      ${T.clouds ? cloud(70, 120, 1) + cloud(290, 100, .8) : ''}
      <polyline points="${P(TRAIL)}" fill="none" stroke="#eef0f3" stroke-opacity=".35" stroke-width="2" stroke-dasharray="3 5" stroke-linecap="round"/>
      <polyline points="${P(done)}" fill="none" stroke="#2fd29b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" class="intro-trail" style="--len:${len.toFixed(0)}"/>
      ${streak >= 66 ? `<g class="intro-flag"><path d="M180 34 V8" stroke="#eef0f3" stroke-width="2.5"/><path d="M180 8 L202 14 L180 20 Z" fill="#f4b740"/></g>` : `<path d="M180 34 V14" stroke="#eef0f3" stroke-width="2" opacity=".5"/><path d="M180 14 L195 18 L180 22 Z" fill="#f4b740" opacity=".5"/>`}
      <g>${stickSVG({ scale: 1.25, walk: { begin: 0.35, dur: fell ? 1.3 : 1.4 }, victory: streak >= 66 })}
        <animateMotion dur="${fell ? 1.3 : 1.4}s" begin="0.35s" fill="freeze" calcMode="spline" keySplines="0.4 0 0.2 1" keyTimes="0;1" path="${pathOf(motion.length > 1 ? motion : [TRAIL[0], TRAIL[0]])}"/></g>
    </g></svg>`;
}
function startIntro() {
  const sp = $('#splash');
  if (!sp) return;
  if (!S.profile || !S.program) { setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 400); }, 300); return; }
  const streak = currentStreak(), prev = S.introStreak || 0, fell = prev > 0 && streak === 0, T = introTier(streak);
  S.introStreak = streak; save();
  sp.className = 'intro';
  sp.innerHTML = `${introSVG(streak, prev)}
    <div class="intro-txt">
      <div class="intro-num">${fell ? '↺' : `🔥 ${streak}`}</div>
      <p>${fell ? `Sua sequência de ${prev} dias zerou. Recomeço também é parte da subida.` : streak ? `${streak === 1 ? 'dia' : 'dias'} subindo · ${T.msg}` : T.msg}</p>
      <div class="intro-brand">${logoSVG(22)}<b>Ascenda</b></div>
    </div>`;
  if (streak >= 66) setTimeout(confetti, 1500);
  const end = () => { if (!sp.isConnected || sp.classList.contains('out')) return; sp.classList.add('out'); setTimeout(() => sp.remove(), 450); };
  sp.addEventListener('click', end);
  setTimeout(end, matchMedia('(prefers-reduced-motion: reduce)').matches ? 1400 : 2700);
}
/* Ao voltar para o app (ou virar o dia), processa os dias encerrados. */
let lastDay = today();
function onResume() {
  if (!S.profile) return;
  ensureAttrs();
  const log = rollover();
  if (lastDay !== today()) { lastDay = today(); UI.viewDate = today(); }
  cleanBonuses();
  if (log.missed) comebackModal(log);
  else if (log.frozen) setTimeout(() => toast(`❄️ ${log.frozen} dia(s) salvo(s) por congelamento`), 800);
  commit();
  checkProgramEnd();
  if (!$('#modal').innerHTML) weeklyReview();
  if (!$('#modal').innerHTML) dailyCard();
}

// Quando a sequência quebra: acolher e puxar de volta, em vez de punir.
function comebackModal(log) {
  const lost = log.lostStreak || 0;
  openModal(`<div class="center stack-lg" style="padding:8px 0"><div style="font-size:60px">🌅</div><h1>Bora recomeçar</h1>
    <p class="muted">${lost >= 2 ? `Sua sequência de ${lost} dias zerou.` : 'A sequência zerou.'} Isso faz parte de qualquer mudança de verdade. O que conta é voltar hoje, não ser perfeito.</p>
    ${S.why ? `<div class="card tight small" style="text-align:left"><span class="muted">Lembre do seu porquê:</span><br><i>“${esc(S.why)}”</i></div>` : ""}
    ${log.frozen ? `<p class="small muted">❄️ ${log.frozen} dia(s) foram salvos por congelamento antes disso.</p>` : ''}
    ${S.profile.hardMode ? '<p class="small" style="color:var(--danger)">💀 Modo Difícil: −50 XP e −25 moedas por dia perdido.</p>' : ''}
    <div class="card tight small" style="text-align:left">💡 Dia pesado? Toque em <b>Dia corrido</b> e faça só a versão mínima. Ainda conta.</div>
    <button class="btn primary block" data-a="next-card">Voltar hoje</button></div>`);
}

// Resumo da semana anterior, mostrado uma vez por semana.
function weeklyReview() {
  const wk = weekStart(today());
  if (!S.lastReview) { S.lastReview = wk; save(); return; }
  if (S.lastReview >= wk) return;
  S.lastReview = wk; save();
  const a = addDays(wk, -7), days = Array.from({ length: 7 }, (_, i) => addDays(a, i)).filter(d => d >= S.program.start);
  if (days.length < 3) return;
  const kept = days.filter(d => ratio(d) >= threshold() || dayRec(d).frozen).length;
  const avg = Math.round(days.reduce((t, d) => t + ratio(d), 0) / days.length * 100);
  const xp = days.reduce((t, d) => t + (dayRec(d).xp || 0), 0), perfect = days.filter(d => dayRec(d).bonus).length;
  const st = {};
  for (const d of days) { const rec = dayRec(d); for (const q of questsFor(d)) { const s = st[q.area] = st[q.area] || { t: 0, o: 0 }; s.t++; if (isDone(q, rec)) s.o++; } }
  const areas = Object.entries(st).filter(([, s]) => s.t >= 3).map(([k, s]) => ({ k, p: Math.round(s.o / s.t * 100) })).sort((x, y) => y.p - x.p);
  const best = areas[0], worst = areas.length > 1 ? areas[areas.length - 1] : null;
  const focusMin = sum(S.focus.filter(x => x.date >= a && x.date < wk), 'min');
  const saved = S.fin ? sum(S.fin.saves.filter(x => x.date >= a && x.date < wk), 'v') : 0;
  const msg = avg >= 85 ? 'Semana forte. Mantenha o ritmo: não precisa aumentar tudo de uma vez.'
    : avg >= 60 ? 'Boa semana. Escolha uma área para caprichar nesta.'
    : 'Semana difícil acontece. Nesta, foque no mínimo e use o Dia corrido sem culpa.';
  const an = x => `${(AREAS[x.k] || AREAS.custom).icon} ${(AREAS[x.k] || AREAS.custom).name}`;
  openModal(`<div class="stack-lg"><div class="center"><div style="font-size:52px">📅</div><h1>Sua semana</h1><p class="muted small">${fmtDate(days[0])} a ${fmtDate(days[days.length - 1])}</p></div>
    <div class="grid-3"><div class="stat center"><b>${kept}/${days.length}</b><span class="muted small">dias na meta</span></div><div class="stat center"><b>${avg}%</b><span class="muted small">média</span></div><div class="stat center"><b>${xp}</b><span class="muted small">XP</span></div></div>
    <div class="card stack">
      ${best ? `<div class="row between small"><span>💪 Melhor área</span><b>${an(best)} · ${best.p}%</b></div>` : ''}
      ${worst && worst.p < best.p ? `<div class="row between small"><span>🎯 Para caprichar</span><b>${an(worst)} · ${worst.p}%</b></div>` : ''}
      ${perfect ? `<div class="row between small"><span>🏆 Dias perfeitos</span><b>${perfect}</b></div>` : ''}
      ${focusMin ? `<div class="row between small"><span>⏱️ Foco</span><b>${focusMin} min</b></div>` : ''}
      ${S.fin ? `<div class="row between small"><span>🐷 Guardado</span><b>${brl(saved)}</b></div>` : ''}
    </div>
    <p class="center">${msg}</p>
    <button class="btn primary block" data-a="next-card">Começar a semana</button></div>`);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) { onResume(); focoTick(); medTick(); } });
setInterval(() => { focoTick(); medTick(); if (S.profile && lastDay !== today()) onResume(); }, 500);

try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch { } // pede ao navegador para não apagar os dados
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });

render();
matchMedia("(prefers-color-scheme: light)").addEventListener?.("change", () => { if (S.mode === "auto") applyMode(); });

onResume();
startIntro();
