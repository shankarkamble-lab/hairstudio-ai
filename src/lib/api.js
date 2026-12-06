// All network calls go to OUR backend (/api). The browser never talks to the AI provider
// directly and never sees an API key.

async function request(path, options) {
  let res;
  try {
    res = await fetch(path, options);
  } catch {
    throw new Error('The HairStudio AI server is not running, so photos cannot be processed. You can browse every hairstyle and colour; to upload and generate, start the server with "npm start" (or "npm run dev") and open the address it prints.');
  }
  if (!(res.headers.get('content-type') || '').includes('application/json')) {
    throw new Error('The HairStudio AI server is not running at this address. You can browse hairstyles and colours; to upload and generate, start it with "npm start" and open http://localhost:8787.');
  }
  let data = null;
  try { data = await res.json(); } catch { /* non-JSON */ }
  if (!res.ok) throw new Error(data?.error || `Server error (${res.status}).`);
  return data;
}

export const getStatus = () => request('/api/status');

export const generateLook = ({ image, imageSmall, gender, look }) => request('/api/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ image, imageSmall, gender, look }),
});
