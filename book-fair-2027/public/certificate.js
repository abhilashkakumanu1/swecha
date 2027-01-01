import { siteUrl } from './common.js';

const INK = '#1d2466', RED = '#d3223b', GREEN = '#0f7b4f', YELLOW = '#ffc21a', SKIN = '#c98a5b', WOOD = '#8a3b1e';

// Drawn in the top corners. A logo that did not load is left out rather than blocking the certificate
const logo = (file) => Object.assign(new Image(), { src: `/logos/${file}.webp` });
const LOGOS = [logo('ap-libraries'), logo('swecha-ap')];

export const readyToDraw = () => Promise.all([
  ...LOGOS.map((i) => i.decode().catch(() => {})),
  ...['Ramabhadra', 'Mandali'].flatMap((f) => ['అ', 'A'].map((c) => document.fonts.load(`40px ${f}`, c).catch(() => {}))),
]);

// p: { name, mode, title, answers, score, book, photo }. book is an entry from books.json. photo is anything drawable with width and height.
export function drawCertificate(canvas, p) {
  const c = canvas.getContext('2d'), W = 1080, H = 1440, kids = p.mode === 'kids', main = kids ? GREEN : RED;
  c.setTransform(1, 0, 0, 1, 0, 0);
  const box = (x, y, w, h, color) => { c.fillStyle = color; c.fillRect(x, y, w, h); };
  const write = (t, y, size, color, font = 'Ramabhadra', max = 840) => {
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = color;
    do c.font = `${size}px ${font}`; while (c.measureText(t).width > max && --size > 18);
    c.fillText(t, W / 2, y);
  };
  const cover = (x, y, w, h) => {
    const k = Math.max(w / p.photo.width, h / p.photo.height), sw = w / k, sh = h / k;
    c.drawImage(p.photo, (p.photo.width - sw) / 2, (p.photo.height - sh) * 0.35, sw, sh, x, y, w, h);
  };
  const spines = (x, y, heights, w = 44) => heights.forEach((ht, i) => {
    box(x + i * (w + 5), y - ht, w, ht, [RED, INK, '#f27b21', GREEN, '#8a2a6b'][i % 5]);
    box(x + i * (w + 5), y - ht + 16, w, 8, 'rgba(255,255,255,.6)'); box(x + i * (w + 5), y - 24, w, 8, 'rgba(255,255,255,.6)');
  });

  // Saree "temple" border
  box(0, 0, W, H, main); box(40, 40, W - 80, H - 80, '#fff');
  c.fillStyle = main;
  const tooth = (n, len, put) => { const s = len / n; for (let i = 0; i < n; i++) { c.beginPath(); put(i * s, s); c.fill(); } };
  tooth(25, W - 80, (o, s) => { c.moveTo(40 + o, 39); c.lineTo(40 + o + s / 2, 72); c.lineTo(40 + o + s, 39); c.moveTo(40 + o, H - 39); c.lineTo(40 + o + s / 2, H - 72); c.lineTo(40 + o + s, H - 39); });
  tooth(34, H - 80, (o, s) => { c.moveTo(39, 40 + o); c.lineTo(72, 40 + o + s / 2); c.lineTo(39, 40 + o + s); c.moveTo(W - 39, 40 + o); c.lineTo(W - 72, 40 + o + s / 2); c.lineTo(W - 39, 40 + o + s); });
  c.strokeStyle = YELLOW; c.lineWidth = 8; c.strokeRect(20, 20, W - 40, H - 40);

  LOGOS.forEach((img, i) => {
    if (!img.naturalWidth) return;
    const w = [122, 196][i], ht = (w * img.naturalHeight) / img.naturalWidth;
    c.drawImage(img, i ? W - 92 - w : 92, 158 - ht / 2, w, ht);
  });
  write('ప్రశంసా పత్రం', 150, 96, INK, 'Ramabhadra', 540);
  write('Certificate of appreciation', 228, 34, INK, 'Mandali');

  // Picture on the shelf
  const shelf = 800;
  spines(112, shelf, kids ? [190, 240, 165] : [230, 290, 200, 260]);
  spines(kids ? 826 : 777, shelf, kids ? [175, 235, 205] : [250, 205, 300, 225]);
  if (kids) { c.save(); c.translate(W / 2 * (1 - 0.63), 253); c.scale(0.63, 0.63); reader(); c.restore(); }
  else {
    const x = 335, w = 410, top = 275, arch = () => { c.beginPath(); c.moveTo(x, shelf); c.lineTo(x, top + w / 2); c.arc(x + w / 2, top + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, shelf); c.closePath(); };
    c.save(); arch(); c.fillStyle = YELLOW; c.fill(); c.clip();
    if (p.photo) cover(x, top, w, shelf - top);
    else { c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '240px Ramabhadra'; c.fillText([...new Intl.Segmenter('te', { granularity: 'grapheme' }).segment(p.name || ' ')][0].segment.toUpperCase(), W / 2, 560, 340); }
    c.restore(); arch(); c.lineWidth = 14; c.strokeStyle = INK; c.stroke();
  }
  box(95, shelf, W - 190, 20, WOOD);

  write(p.name, 895, 92, INK);
  c.font = '52px Ramabhadra';
  const tw = c.measureText(p.title[0]).width + 110;
  c.fillStyle = main; c.beginPath(); c.moveTo(W / 2 - tw / 2, 960); c.lineTo(W / 2 + tw / 2, 960); c.lineTo(W / 2 + tw / 2 - 24, 1002); c.lineTo(W / 2 + tw / 2, 1044); c.lineTo(W / 2 - tw / 2, 1044); c.lineTo(W / 2 - tw / 2 + 24, 1002); c.fill();
  write(p.title[0], 1003, 52, '#fff');
  if (!p.answers) write('తెలుగు పుస్తకాల ఆటలో ఉత్సాహంగా పాల్గొన్నందుకు', 1110, 38, INK, 'Mandali');
  else write('తెలుగు పుస్తకాల ఆటలో ఉత్సాహంగా పాల్గొని', 1088, 38, INK, 'Mandali');
  if (p.answers) write(`${p.answers} ప్రశ్నలకు సమాధానాలు ఇచ్చి, ${p.score} పాయింట్లు సాధించినందుకు`, 1136, 38, INK, 'Mandali');
  if (p.book) {
    write(`నేను చదవబోయే పుస్తకం: ${p.book.title}`, 1192, 38, main);
    if (!['జానపద కథలు', 'చందమామ పత్రిక'].includes(p.book.author)) write(`రచయిత: ${p.book.author}`, 1238, 34, main, 'Mandali');
  }
  write('37వ విజయవాడ పుస్తక మహోత్సవం, జనవరి 1-11, 2027', 1283, 32, INK, 'Mandali');
  write('A.P. Public Libraries & Swecha Andhra Pradesh', 1320, 28, INK, 'Mandali');
  write(`ఆట ఆడండి: ${siteUrl().replace(/^https?:\/\/|\/$/g, '')}`, 1353, 30, main, 'Mandali'); // Instagram drops the shared message, so the picture carries the address

  function reader() { // cartoon child with the visitor's face
    c.fillStyle = RED; c.beginPath(); c.moveTo(390, 560); c.lineTo(690, 560); c.lineTo(770, 868); c.lineTo(310, 868); c.fill();
    box(330, 780, 420, 30, YELLOW);
    c.save(); c.beginPath(); c.arc(540, 390, 185, 0, 7); c.fillStyle = SKIN; c.fill(); c.clip();
    if (p.photo) cover(355, 205, 370, 370);
    else {
      c.fillStyle = '#fff'; for (const x of [470, 610]) { c.beginPath(); c.ellipse(x, 385, 34, 26, 0, 0, 7); c.fill(); }
      c.fillStyle = '#000'; for (const x of [470, 610]) { c.beginPath(); c.arc(x, 385, 16, 0, 7); c.fill(); }
      c.strokeStyle = '#000'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(540, 440, 70, 0.25, Math.PI - 0.25); c.stroke();
    }
    c.restore();
    c.lineWidth = 12; c.strokeStyle = INK; c.beginPath(); c.arc(540, 390, 185, 0, 7); c.stroke();
    c.fillStyle = YELLOW; c.beginPath(); c.ellipse(540, 235, 205, 62, 0, 0, 7); c.fill();
    c.beginPath(); c.arc(540, 220, 150, Math.PI, 0); c.fill();
    c.strokeStyle = RED; c.lineWidth = 12; for (const d of [-70, 0, 70]) { c.beginPath(); c.moveTo(540 + d * 1.9, 270); c.quadraticCurveTo(540 + d, 170, 540, 78); c.stroke(); }
    c.fillStyle = GREEN; c.beginPath(); c.ellipse(540, 62, 20, 44, 0, 0, 7); c.fill();
    c.fillStyle = INK; c.beginPath(); c.moveTo(540, 670); c.lineTo(350, 635); c.lineTo(350, 775); c.lineTo(540, 810); c.lineTo(730, 775); c.lineTo(730, 635); c.fill();
    c.fillStyle = '#fff'; for (const d of [-1, 1]) { c.beginPath(); c.moveTo(540 + d * 6, 686); c.lineTo(540 + d * 172, 655); c.lineTo(540 + d * 172, 757); c.lineTo(540 + d * 6, 790); c.fill(); }
    c.fillStyle = SKIN; for (const x of [350, 730]) { c.beginPath(); c.arc(x, 720, 34, 0, 7); c.fill(); }
  }
}
