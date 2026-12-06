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

const PROVIDERS = {
  openai: { run: openai, keyVar: 'OPENAI_API_KEY', label: 'OpenAI', model: () => process.env.OPENAI_IMAGE_MODEL || 'gpt-image-2.6-sunburst' },
  gemini: { run: gemini, keyVar: 'GEMINI_API_KEY', label: 'Google Gemini', model: () => process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image' },
};

// Picks the provider from AI_PROVIDER, or the first one that has a key.
export function activeProvider() {
  const wanted = (process.env.AI_PROVIDER || '').toLowerCase();
  if (wanted && PROVIDERS[wanted]) return process.env[PROVIDERS[wanted].keyVar] ? { id: wanted, ...PROVIDERS[wanted] } : null;
  for (const [id, p] of Object.entries(PROVIDERS)) if (process.env[p.keyVar]) return { id, ...p };
  return null;
}
