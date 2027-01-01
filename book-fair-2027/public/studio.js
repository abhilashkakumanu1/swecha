// The certificate with its camera, photo, save and print buttons. Used by the game and the admin page.
import { h } from './common.js';
import { drawCertificate, readyToDraw } from './certificate.js';

export const readerTitle = (n) => (n >= 9 ? ['సాహితీ రత్నం', 'Gem of literature'] : n >= 5 ? ['కథా ప్రేమి', 'Story lover'] : ['పుస్తక నేస్తం', 'Friend of books']);

// info: { name, mode, title, answers, score, book }. Photos never leave this device.
// staff: someone else holds the device, so start with the back camera and offer a switch.
export function certificateStudio(info, { staff = false } = {}) {
  const both = (te, en) => [te, h('span', { class: 'en' }, en)];
  const canvas = h('canvas', { class: 'cert', width: 1080, height: 1440, role: 'img', 'aria-label': `Certificate for ${info.name}` });
  let photo = null, stream = null, left = false, facing = staff ? 'environment' : 'user';
  const draw = () => drawCertificate(canvas, { ...info, photo });
  const err = h('p', { class: 'error', role: 'alert' });

  const video = h('video', { muted: true, playsInline: true });
  const frame = document.createElement('canvas');
  const snap = h('button', { class: 'primary', onclick: takePhoto });
  const snapText = (te, en) => snap.replaceChildren(...both(te, en));
  const firstText = () => snapText('ఫోటో తీసుకోండి', staff ? 'Take a photo' : 'Take my photo');
  firstText();
  const flip = h('button', { hidden: true, onclick: async () => { facing = facing === 'user' ? 'environment' : 'user'; stopCamera(); await openCamera(); } }, ...both('కెమెరా మార్చండి', 'Switch camera'));
  function stopCamera() { stream?.getTracks().forEach((t) => t.stop()); stream = null; flip.hidden = true; }
  function live(mine, mirror) {
    if (!stream || stream !== mine) return;
    if (video.videoWidth) {
      frame.width = video.videoWidth; frame.height = video.videoHeight;
      const c = frame.getContext('2d');
      if (mirror) { c.translate(frame.width, 0); c.scale(-1, 1); } // like a selfie
      c.drawImage(video, 0, 0);
      photo = frame; draw();
    }
    requestAnimationFrame(() => live(mine, mirror));
  }
  async function openCamera() {
    snap.disabled = flip.disabled = true;
    try {
      const got = await navigator.mediaDevices.getUserMedia({ video: { facingMode: facing, width: { ideal: 1280 } } });
      if (left) return got.getTracks().forEach((t) => t.stop());
      stream = got; video.srcObject = got; await video.play();
      err.textContent = ''; snapText('క్లిక్!', 'Fit the face in the frame, then tap');
      flip.hidden = !staff;
      canvas.scrollIntoView({ block: 'start', behavior: 'smooth' });
      live(got, got.getVideoTracks()[0].getSettings().facingMode !== 'environment');
    } catch { stopCamera(); firstText(); err.textContent = 'కెమెరా తెరుచుకోలేదు. / The camera did not open. Allow camera access, or choose a photo instead.'; }
    finally { snap.disabled = flip.disabled = false; }
  }
  function takePhoto() {
    if (stream) { stopCamera(); return snapText('మళ్లీ తీసుకోండి', 'Take it again'); }
    if (!navigator.mediaDevices?.getUserMedia) return file.click(); // plain http has no live camera
    return openCamera();
  }

  const file = h('input', { type: 'file', accept: 'image/*', id: 'photo', onchange: async () => {
    if (!file.files[0]) return;
    try { const picked = await createImageBitmap(file.files[0], { imageOrientation: 'from-image' }); stopCamera(); photo = picked; err.textContent = ''; firstText(); draw(); }
    catch { err.textContent = 'ఆ ఫోటో తెరుచుకోలేదు. / That photo did not open. Try a JPG or PNG.'; }
  } });
  const picture = async () => {
    if (stream) takePhoto();
    return new File([await new Promise((r) => canvas.toBlob(r, 'image/png'))], 'book-festival-certificate.png', { type: 'image/png' });
  };
  const sheet = async (data) => { // true once the phone's own share sheet has dealt with it
    if (sessionStorage.kiosk || !navigator.canShare?.(data)) return false;
    try { await navigator.share(data); return true; } catch (e) { return e.name === 'AbortError'; }
  };
  const iPhone = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const save = async () => {
    const f = await picture();
    if (iPhone && await sheet({ files: [f] })) return; // the only way into Photos on an iPhone
    const a = h('a', { href: URL.createObjectURL(f), download: f.name });
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  // No link on purpose: the game is meant to be played at the stall
  const invite = `${staff ? 'విజయవాడ పుస్తక మహోత్సవం నుంచి మీ సర్టిఫికెట్!' : 'విజయవాడ పుస్తక మహోత్సవంలో తెలుగు పుస్తకాల ఆట ఆడాను, సర్టిఫికెట్ వచ్చింది!'} 🎉

మీరూ రండి, ఆడండి, మీ సర్టిఫికెట్ తీసుకోండి! 📚
A.P. పబ్లిక్ లైబ్రరీస్ స్టాల్, విజయవాడ పుస్తక మహోత్సవం
జనవరి 1 నుంచి 11 వరకు, డా. బి.ఆర్. అంబేడ్కర్ స్మృతి వనం, ఎం.జి. రోడ్, విజయవాడ
Come and play at the A.P. Public Libraries stall, 1 to 11 January!`;
  const share = async () => {
    const f = await picture();
    if (await sheet({ files: [f], text: invite }) || await sheet({ files: [f] })) return;
    // No share sheet here (most computers): a link cannot carry a picture, so send the text and say what to do
    err.textContent = 'సర్టిఫికెట్ సేవ్ చేసి, వాట్సాప్‌లో జోడించండి. / WhatsApp opens with a message. Save the certificate and attach it there.';
    open(`https://wa.me/?text=${encodeURIComponent(invite)}`, '_blank', 'noopener');
  };
  readyToDraw().then(draw);
  return {
    canvas, err, snap, flip,
    // Hidden on stall computers, where it would share from the stall's own accounts
    share: sessionStorage.kiosk ? '' : h('button', { class: 'share', onclick: share }, ...both('స్నేహితులతో పంచుకోండి', 'Share on WhatsApp, Instagram and more')),
    buttons: [h('div', { style: 'display:grid;position:relative' }, file, h('label', { class: 'button', htmlFor: 'photo' }, ...both('ఫోటో ఎంచుకోండి', 'Choose a photo'))),
      h('button', { class: 'ink', onclick: save }, ...both('సేవ్ చేసుకోండి', 'Save certificate')),
      h('button', { onclick: () => { if (stream) takePhoto(); print(); } }, ...both('ప్రింట్', 'Print'))],
    update: (changes) => { Object.assign(info, changes); canvas.setAttribute('aria-label', `Certificate for ${info.name}`); draw(); },
    close: () => { left = true; stopCamera(); },
  };
}
