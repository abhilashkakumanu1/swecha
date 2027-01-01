import qrcode from './vendor/qrcode.mjs';
import { PUBLIC_URL, REAL_COVERS } from './config.js';

// Phones block the camera on plain http. The offline stall laptop has no https, so only the public address is moved
if (location.protocol === 'http:' && location.host === new URL(PUBLIC_URL || location.href).host && PUBLIC_URL) location.replace(location.href.replace('http:', 'https:'));

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'class') el.className = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k in el && k !== 'list' && k !== 'form') el[k] = v;
    else el.setAttribute(k, v);
  }
  el.append(...children.flat().filter((c) => c != null && c !== false));
  return el;
}
export const siteUrl = () => (PUBLIC_URL || location.origin).replace(/\/$/, '') + '/';
export function qrImage(url) {
  const qr = qrcode(0, 'M');
  qr.addData(url); qr.make();
  return h('img', { src: 'data:image/svg+xml,' + encodeURIComponent(qr.createSvgTag({ cellSize: 8, margin: 24 })), alt: `QR code for ${url}` });
}
export const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};
export const COLORS = ['#d3223b', '#1d2466', '#0f7b4f', '#c4540a', '#8a2a6b', '#1c6ea4'];
export const realCover = (b) => (REAL_COVERS && b.cover) || null;
export const coverOf = (b) => realCover(b)
  ? h('img', { class: 'cover', src: b.cover, alt: '', onerror: (e) => e.target.replaceWith(drawnCover(b)) }) // no internet, no picture
  : drawnCover(b);
const drawnCover = (b) => h('div', { class: 'cover drawn', 'aria-hidden': 'true', style: `--c:${COLORS[b.id.length % COLORS.length]}` }, h('b', {}, b.title), h('span', {}, b.author));
export const BOARDS = { kids: ['పిల్లలు', 'Kids, up to 14'], adults: ['పెద్దలు', 'Adults, 15 and over'] };
export const boardList = (top) => top.length
  ? h('ol', { class: 'board' }, top.map((p, i) => h('li', {}, h('b', {}, String(i + 1)), h('span', {}, p.name), h('b', {}, String(p.score)))))
  : h('p', {}, 'ఈ రోజు మొదటి ఆట మీదే కావచ్చు!', h('span', { class: 'en' }, 'No games yet today. Yours can be the first.'));
export function boardTabs(data, mode = 'kids') {
  const list = h('div');
  const tabs = Object.entries(BOARDS).map(([m, [te, en]]) => h('button', { type: 'button', onclick: () => pick(m) }, te, h('span', { class: 'en' }, en)));
  function pick(m) {
    Object.keys(BOARDS).forEach((k, i) => { tabs[i].classList.toggle('chosen', k === m); tabs[i].setAttribute('aria-pressed', k === m); });
    list.replaceChildren(boardList(data[m]));
  }
  pick(mode);
  return h('div', { class: 'tabbed' }, h('div', { class: 'tabs' }, tabs), list);
}
export const logos = () => h('header', { class: 'logos' }, h('img', { src: '/logos/ap-libraries.webp', alt: 'Andhra Pradesh Public Libraries' }), h('img', { src: '/logos/swecha-ap.webp', alt: 'Swecha Andhra Pradesh' }));
export const credit = (linked = true) => {
  const link = (href, t) => (linked ? h('a', { href, target: '_blank', rel: 'noopener' }, t) : t);
  return h('footer', {}, 'Built for ', link('https://publiclibraries.ap.gov.in/', 'Andhra Pradesh Public Libraries'), ' with love by ', link('https://www.swechaap.org/', 'Swecha Andhra Pradesh'),
    h('br'), 'Free and open source. Code: ', link('https://github.com/abhilashkakumanu1/swecha/tree/main/book-fair-2027', 'github.com/abhilashkakumanu1/swecha/tree/main/book-fair-2027'));
};
export const LABELS = {
  read: { this_year: ['ఈ సంవత్సరం చదివాను', 'Yes, in the past year'], before: ['చాలా రోజుల క్రితం చదివాను', 'Yes, long ago'], never: ['ఇంకా చదవలేదు', 'Not yet'] },
  format: { print: ['ముద్రిత పుస్తకం', 'Printed book'], phone: ['ఫోన్ లేదా ట్యాబ్‌లో', 'On a phone or tablet'], audio: ['ఆడియో పుస్తకం', 'Audio book'], comic: ['బొమ్మల కథల పుస్తకం', 'Picture book or comic'] },
  barrier: { find: ['పుస్తకాలు అందుబాటులో లేవు', 'Books are hard to find'], time: ['సమయం దొరకడం లేదు', 'No time'], script: ['తెలుగు చదవడం కష్టం', 'Reading Telugu is hard'], price: ['పుస్తకాల ధర ఎక్కువ', 'Books cost too much'], choice: ['ఏది చదవాలో తెలియదు', 'Don\'t know what to pick'], none: ['నేను బాగానే చదువుతున్నాను', 'I already read a lot'] },
  library: { month: ['ఈ నెలలో', 'In the past month'], year: ['ఈ సంవత్సరంలో', 'In the past year'], long: ['సంవత్సరం కంటే ముందు', 'More than a year ago'], never: ['ఎప్పుడూ వెళ్లలేదు', 'Never'] },
  feedback: { great: ['😍 చాలా బాగుంది', 'Loved it'], ok: ['🙂 బాగుంది', 'It was good'], improve: ['🤔 ఇంకా బాగుండాలి', 'Could be better'] },
};
