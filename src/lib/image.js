// Client-side photo handling: validation, resizing and demo watermarking.
// Resizing before upload keeps requests small and fast; the original file never leaves the device unresized.

export const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const ACCEPT_ATTR = '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp';
const MAX_INPUT_BYTES = 25 * 1024 * 1024;
const MAX_EDGE = 1536;

export function validateFile(file) {
  if (!file) return 'No file selected.';
  const ext = file.name.split('.').pop().toLowerCase();
  if (!ACCEPTED_TYPES.includes(file.type) && !['jpg', 'jpeg', 'png', 'webp'].includes(ext)) {
    return 'Unsupported file type. Please use JPG, JPEG, PNG or WEBP.';
  }
  if (file.size > MAX_INPUT_BYTES) return 'This photo is larger than 25 MB. Please choose a smaller one.';
  return null;
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('This file could not be opened as an image.'));
    img.src = src;
  });
}

export async function prepareImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    if (img.naturalWidth < 256 || img.naturalHeight < 256) throw new Error('This photo is too small. Please use one at least 256×256 pixels.');
    const scale = Math.min(1, MAX_EDGE / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.round(img.naturalWidth * scale), h = Math.round(img.naturalHeight * scale);
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    // Small copy (< 512 px) for AI models that only accept small reference images.
    const ss = Math.min(1, 504 / Math.max(img.naturalWidth, img.naturalHeight));
    const sc = document.createElement('canvas');
    sc.width = Math.round(img.naturalWidth * ss); sc.height = Math.round(img.naturalHeight * ss);
    const sctx = sc.getContext('2d'); sctx.fillStyle = '#fff'; sctx.fillRect(0, 0, sc.width, sc.height);
    sctx.drawImage(img, 0, 0, sc.width, sc.height);
    return { dataUrl: canvas.toDataURL('image/jpeg', 0.92), smallDataUrl: sc.toDataURL('image/jpeg', 0.92), width: w, height: h, name: file.name };
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Demo mode: the ORIGINAL photo, visibly stamped so it can never be mistaken for an AI result.
export async function demoStamp(dataUrl) {
  const img = await loadImage(dataUrl);
  const canvas = document.createElement('canvas');
  canvas.width = img.naturalWidth; canvas.height = img.naturalHeight;
  const ctx = canvas.getContext('2d');
  ctx.filter = 'grayscale(0.6) brightness(0.8)';
  ctx.drawImage(img, 0, 0);
  ctx.filter = 'none';
  const w = canvas.width, h = canvas.height, fs = Math.max(18, Math.round(w / 16));
  ctx.fillStyle = 'rgba(76, 29, 149, 0.88)';
  ctx.fillRect(0, h / 2 - fs * 1.6, w, fs * 3.2);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `700 ${fs}px system-ui, sans-serif`;
  ctx.fillText('DEMO MODE', w / 2, h / 2 - fs * 0.55);
  ctx.font = `500 ${Math.round(fs * 0.5)}px system-ui, sans-serif`;
  ctx.fillText('No AI transformation was performed', w / 2, h / 2 + fs * 0.6);
  return canvas.toDataURL('image/jpeg', 0.9);
}

function dataUrlToBlob(dataUrl) {
  const [head, b64] = dataUrl.split(',');
  const bin = atob(b64); const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: head.match(/data:([^;]+)/)?.[1] || 'image/jpeg' });
}

// Inside a Claude artifact, downloads go through the viewer's save capability; elsewhere a normal link.
export async function downloadDataUrl(dataUrl, filename) {
  const use = window.claude?.use;
  if (use) {
    const downloads = await use('downloads').catch(() => null);
    if (downloads) { await downloads.save({ filename, data: dataUrlToBlob(dataUrl) }); return; }
  }
  const a = document.createElement('a');
  a.href = dataUrl; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
}
