// AI image-editing providers. Each takes the user's photo + an edit prompt and
// returns an edited photo. Only image-EDITING endpoints are used (image in,
// image out), never text-to-image, so the person in the photo is preserved.
//
// Model names change over time — every model id is configurable in .env.

export class ProviderError extends Error {
  constructor(message, status = 502) { super(message); this.status = status; }
}

const TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS || 180000);

async function call(url, init, label) {
  let res;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    if (err.name === 'TimeoutError') throw new ProviderError(`${label} took too long to respond. Please try again.`, 504);
    throw new ProviderError(`Could not reach ${label}. Check the server's internet connection.`);
  }
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = null; }
  if (!res.ok) {
    const detail = json?.error?.message || text.slice(0, 300);
    console.error(`[${label}] HTTP ${res.status}: ${detail}`);
    if (res.status === 401 || res.status === 403) throw new ProviderError(`${label} rejected the API key. Check the key in your .env file.`, 502);
    if (res.status === 429) throw new ProviderError(`${label} rate limit or quota reached. Please wait and try again.`, 429);
    if (res.status === 400 && /safety|moderation|policy|blocked/i.test(detail)) {
      throw new ProviderError('The AI service declined this photo or edit under its safety policy. Try a different photo.', 422);
    }
    throw new ProviderError(`${label} returned an error (${res.status}). ${detail ? 'Details were logged on the server.' : ''}`.trim());
  }
  if (!json) throw new ProviderError(`${label} returned an unreadable response.`);
  return json;
}

// ------------------------------------------------------------- OpenAI
// POST /v1/images/edits (multipart). Docs: https://developers.openai.com/api/reference/resources/images/methods/edit
async function openai({ imageBuffer, mimeType, prompt }) {
  const base = process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const form = new FormData();
  form.append('model', process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-sunburst');
  form.append('image[]', new Blob([imageBuffer], { type: mimeType }), `photo.${mimeType.split('/')[1]}`);
  form.append('prompt', prompt);
  form.append('size', process.env.OPENAI_IMAGE_SIZE || 'auto');
  form.append('quality', process.env.OPENAI_IMAGE_QUALITY || 'high');
  form.append('output_format', 'jpeg');
  if (process.env.OPENAI_INPUT_FIDELITY) form.append('input_fidelity', process.env.OPENAI_INPUT_FIDELITY);
  const json = await call(`${base}/images/edits`, {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.OPENAI_API_KEY}` }, body: form,
  }, 'OpenAI');
  const b64 = json?.data?.[0]?.b64_json;
  if (!b64) throw new ProviderError('OpenAI did not return an image.');
  return { b64, mimeType: 'image/jpeg' };
}

// ------------------------------------------------------------- Google Gemini
// generateContent with an inline image. Docs: https://ai.google.dev/gemini-api/docs/generate-content/image-generation
async function gemini({ imageBuffer, mimeType, prompt }) {
  const base = process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1';
  const model = process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image';
  const body = {
    contents: [{
      role: 'user',
      parts: [
        { inline_data: { mime_type: mimeType, data: imageBuffer.toString('base64') } },
        { text: prompt },
      ],
    }],
    generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
  };
  const json = await call(`${base}/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify(body),
  }, 'Google Gemini');
  const parts = json?.candidates?.[0]?.content?.parts || [];
  const img = parts.map((p) => p.inline_data || p.inlineData).find((d) => d?.data);
  if (!img) {
    const reason = json?.candidates?.[0]?.finishReason || json?.promptFeedback?.blockReason;
    if (reason && /SAFETY|PROHIBITED|BLOCK/i.test(reason)) {
      throw new ProviderError('The AI service declined this photo or edit under its safety policy. Try a different photo.', 422);
    }
    throw new ProviderError('Gemini did not return an image. Please try again.');
  }
  return { b64: img.data, mimeType: img.mime_type || img.mimeType || 'image/png' };
}

// ------------------------------------------------------------- Cloudflare Workers AI (free daily allowance)
// FLUX.2 [klein] image editing. Docs: https://developers.cloudflare.com/workers-ai/models/flux-2-klein-4b/
// Reference images must be smaller than 512x512, so the browser also sends a small copy (`smallBuffer`).
function jpegSize(buf) {
  let i = 2;
  while (i < buf.length - 9) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1];
    if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}
async function cloudflare({ imageBuffer, smallBuffer, prompt }) {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const model = process.env.CLOUDFLARE_IMAGE_MODEL || '@cf/black-forest-labs/flux-2-klein-4b';
  const ref = smallBuffer || imageBuffer;
  const size = jpegSize(ref) || { w: 3, h: 4 };
  const scale = 1024 / Math.max(size.w, size.h);
  const r16 = (n) => Math.max(256, Math.round((n * scale) / 16) * 16);
  const form = new FormData();
  form.append('prompt', prompt.slice(0, 2000));
  form.append('width', String(r16(size.w)));
  form.append('height', String(r16(size.h)));
  form.append('input_image_0', new Blob([ref], { type: 'image/jpeg' }), 'photo.jpg');
  let res;
  try {
    res = await fetch(`${process.env.CLOUDFLARE_BASE_URL || 'https://api.cloudflare.com/client/v4'}/accounts/${encodeURIComponent(account)}/ai/run/${model}`, {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}` }, body: form, signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    throw new ProviderError(err.name === 'TimeoutError' ? 'Cloudflare took too long to respond. Please try again.' : 'Could not reach Cloudflare.', 504);
  }
  const type = res.headers.get('content-type') || '';
  if (res.ok && type.startsWith('image/')) return { b64: Buffer.from(await res.arrayBuffer()).toString('base64'), mimeType: type };
  const text = await res.text();
  let json = null; try { json = JSON.parse(text); } catch { /* not JSON */ }
  if (!res.ok || json?.success === false) {
    const detail = json?.errors?.map((e) => e.message).join('; ') || text.slice(0, 300);
    console.error(`[Cloudflare] HTTP ${res.status}: ${detail}`);
    if (res.status === 401 || res.status === 403) throw new ProviderError('Cloudflare rejected the API token or account ID. Check them in your settings.', 502);
    if (res.status === 429 || /neuron|limit|quota/i.test(detail)) throw new ProviderError("Today's free AI allowance is used up. It resets every day at 05:30 IST — please try again later.", 429);
    if (/nsfw|safety|flagged/i.test(detail)) throw new ProviderError('The AI service declined this photo. Try a different photo.', 422);
    throw new ProviderError(`Cloudflare returned an error (${res.status}). Details were logged on the server.`);
  }
  const b64 = json?.result?.image || json?.image;
  if (!b64) throw new ProviderError('Cloudflare did not return an image. Please try again.');
  return { b64: String(b64).replace(/^data:[^,]+,/, ''), mimeType: 'image/jpeg' };
}

const PROVIDERS = {
  openai: { run: openai, keyVar: 'OPENAI_API_KEY', label: 'OpenAI', model: () => process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-sunburst' },
  gemini: { run: gemini, keyVar: 'GEMINI_API_KEY', label: 'Google Gemini', model: () => process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image' },
  cloudflare: { run: cloudflare, keyVar: 'CLOUDFLARE_API_TOKEN', extraVar: 'CLOUDFLARE_ACCOUNT_ID', label: 'Cloudflare Workers AI (free)', model: () => process.env.CLOUDFLARE_IMAGE_MODEL || '@cf/black-forest-labs/flux-2-klein-4b' },
};
const ready = (p) => !!process.env[p.keyVar] && (!p.extraVar || !!process.env[p.extraVar]);

// Picks the provider from AI_PROVIDER, or the first one that has a key.
export { jpegSize };
export function activeProvider() {
  const wanted = (process.env.AI_PROVIDER || '').toLowerCase();
  if (wanted && PROVIDERS[wanted] && ready(PROVIDERS[wanted])) return { id: wanted, ...PROVIDERS[wanted] };
  for (const [id, p] of Object.entries(PROVIDERS)) if (ready(p)) return { id, ...p };
  return null;
}
