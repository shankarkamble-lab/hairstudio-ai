// HairStudio AI — secure backend (zero dependencies, Node 18+).
//
//  • Holds the AI API key. The key is never sent to the browser.
//  • Validates uploads (type by magic bytes, size) and selections (catalogue ids only).
//  • Processes photos in memory only. Nothing is written to disk or kept after the response.
//  • Serves the built React app from /dist in production.

import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

// --- Minimal .env loader (values already in the environment win) ---
const envFile = path.join(ROOT, '.env');
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m && !line.trim().startsWith('#') && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
    }
  }
}

const { buildPrompt, ValidationError } = await import('./prompt.js');
const { activeProvider, ProviderError } = await import('./providers.js');

const PORT = Number(process.env.PORT || 8787);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const MAX_BODY_BYTES = 15 * 1024 * 1024;
const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_HOUR || 30);
const DIST = path.join(ROOT, 'dist');

// --- Rate limiting (per IP, in memory) ---
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600_000);
  if (list.length >= RATE_LIMIT) { hits.set(ip, list); return true; }
  list.push(now); hits.set(ip, list);
  return false;
}
setInterval(() => { const now = Date.now(); for (const [ip, l] of hits) if (!l.some((t) => now - t < 3600_000)) hits.delete(ip); }, 600_000).unref();

// --- Image validation by file signature, not by the name or declared type ---
function sniffImage(buf) {
  if (buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (buf.length > 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}
function decodeImage(dataUrl) {
  if (typeof dataUrl !== 'string') throw new ValidationError('No photo was uploaded.');
  const m = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) throw new ValidationError('Unsupported file. Please upload a JPG, JPEG, PNG or WEBP photo.');
  const buf = Buffer.from(m[2], 'base64');
  if (buf.length > MAX_IMAGE_BYTES) throw new ValidationError('Photo is too large (max 10 MB).');
  const type = sniffImage(buf);
  if (!type) throw new ValidationError('That file is not a valid JPG, PNG or WEBP image.');
  return { buf, type };
}

// --- Helpers ---
const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'camera=(self), microphone=(), geolocation=()',
};
// The built index.html carries its script inline; allow exactly that script (by hash) and nothing else.
function scriptHashes() {
  try {
    const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
    return [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)]
      .map((m) => `'sha256-${crypto.createHash('sha256').update(m[1]).digest('base64')}'`).join(' ');
  } catch { return ''; }
}
let cspCache = null;
function csp() {
  if (!cspCache) cspCache = `default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' ${scriptHashes()}; connect-src 'self'; frame-ancestors 'none'`;
  return cspCache;
}
function send(res, status, body, headers = {}) {
  const isJson = typeof body !== 'string' && !Buffer.isBuffer(body);
  res.writeHead(status, { ...SECURITY_HEADERS, 'Content-Security-Policy': csp(), 'Cache-Control': 'no-store', ...(isJson ? { 'Content-Type': 'application/json' } : {}), ...headers });
  res.end(isJson ? JSON.stringify(body) : body);
}
function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY_BYTES) { reject(new ValidationError('Upload too large (max 10 MB).')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(new ValidationError('Malformed request.')); } });
    req.on('error', reject);
  });
}

function status() {
  const p = activeProvider();
  if (p) return { mode: 'live', provider: p.label, model: p.model() };
  return {
    mode: 'demo',
    message: 'No AI image-editing API key is configured on the server, so HairStudio AI is running in DEMO MODE. Demo mode shows the full workflow and the exact edit instructions, but does not transform your photo.',
    setup: [
      'Add the keys as environment variables on your host (Render → Environment), or in a .env file when running locally.',
      'FREE: add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN (Cloudflare Workers AI, free daily allowance). Or a paid key: OPENAI_API_KEY or GEMINI_API_KEY.',
      'Restart the server (npm run dev or npm start). The badge will switch to "AI connected".',
    ],
  };
}

// --- Routes ---
async function handleGenerate(req, res) {
  const ip = req.socket.remoteAddress || 'unknown';
  if (rateLimited(ip)) return send(res, 429, { error: 'Too many generations in the last hour. Please try again later.' });
  const body = await readJson(req);
  const { buf, type } = decodeImage(body.image);
  const small = body.imageSmall ? decodeImage(body.imageSmall) : null;
  const { prompt, summary } = buildPrompt(body.look, body.gender);
  const provider = activeProvider();
  if (!provider) {
    // DEMO MODE: no AI call is made and no transformed image is returned.
    return send(res, 200, { mode: 'demo', summary, prompt, ...status() });
  }
  const started = Date.now();
  const out = await provider.run({ imageBuffer: buf, smallBuffer: small?.type === 'image/jpeg' ? small.buf : null, mimeType: type, prompt });
  console.log(`[generate] ${provider.label} ok in ${((Date.now() - started) / 1000).toFixed(1)}s`);
  // `buf` and the result go out of scope here — nothing is persisted.
  return send(res, 200, { mode: 'live', provider: provider.label, summary, image: `data:${out.mimeType};base64,${out.b64}` });
}

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon', '.json': 'application/json' };
function serveStatic(req, res) {
  if (!fs.existsSync(DIST)) return send(res, 404, 'Frontend not built. Run "npm run build", or use "npm run dev" during development.', { 'Content-Type': 'text/plain' });
  const urlPath = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  let file = path.normalize(path.join(DIST, urlPath));
  if (!file.startsWith(DIST)) return send(res, 403, 'Forbidden', { 'Content-Type': 'text/plain' });
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, 'index.html');
  const ext = path.extname(file);
  send(res, 200, fs.readFileSync(file), {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': file.includes(`${path.sep}assets${path.sep}`) ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
}

const server = http.createServer(async (req, res) => {
  try {
    const { pathname } = new URL(req.url, 'http://x');
    if (pathname === '/api/status' && req.method === 'GET') return send(res, 200, status());
    if (pathname === '/api/generate' && req.method === 'POST') return await handleGenerate(req, res);
    if (pathname.startsWith('/api/')) return send(res, 404, { error: 'Not found.' });
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, { error: 'Method not allowed.' });
    return serveStatic(req, res);
  } catch (err) {
    if (err instanceof ValidationError) return send(res, 400, { error: err.message });
    if (err instanceof ProviderError) return send(res, err.status, { error: err.message });
    console.error('[server] unexpected error:', err);
    return send(res, 500, { error: 'Something went wrong on the server. Please try again.' });
  }
});

server.listen(PORT, () => {
  const s = status();
  console.log(`\n  HairStudio AI server → http://localhost:${PORT}`);
  console.log(s.mode === 'live' ? `  AI connected: ${s.provider} (${s.model})\n` : '  DEMO MODE — no AI key configured (see .env.example)\n');
});
