import { useStudio } from '../lib/store.jsx';
import Icon from '../components/Icon.jsx';

export function Privacy() {
  const { deleteMyImages, photo, results } = useStudio();
  const items = [
    ['lock', 'Photos are not stored', 'Your photo is kept only in this browser tab\'s memory. When you click Generate, it is sent over HTTPS to the HairStudio AI server, which forwards it to the AI image-editing service and returns the result. The server never writes photos to disk, a database or logs.'],
    ['shield', 'Not used for training', 'HairStudio AI never uses your photos to train AI models. The connected AI provider processes images under its API terms; both supported providers state that API data is not used for training by default — check your provider\'s current data policy.'],
    ['key', 'API keys stay on the server', 'The AI API key lives only in the server\'s .env file. The website talks to our own /api endpoints and never sees or sends the key.'],
    ['check', 'Secure uploads', 'Only JPG, PNG and WEBP up to 10 MB are accepted. Files are checked by their actual content (file signature), not just their name, and every selection is validated against the catalogue before anything is sent to the AI.'],
    ['trash', 'Delete any time', 'Use "Delete my images" to wipe your photo and every generated image immediately. Closing or refreshing the tab also removes them. Favourites and recently viewed styles are saved in this browser only, never your photos.'],
  ];
  return (
    <section className="section container narrow">
      <span className="eyebrow">Privacy & security</span>
      <h1 className="page-title">How we handle your photos</h1>
      <div className="info-list">
        {items.map(([icon, t, d]) => <article key={t}><Icon name={icon} size={22} /><div><h3>{t}</h3><p>{d}</p></div></article>)}
      </div>
      <div className="card delete-card">
        <div><h3>Your images in this session</h3><p className="muted">{photo ? '1 uploaded photo' : 'No uploaded photo'} · {results.length} generated image{results.length === 1 ? '' : 's'}</p></div>
        <button className="btn btn-ghost btn-danger" disabled={!photo && !results.length} onClick={deleteMyImages}><Icon name="trash" /> Delete my images now</button>
      </div>
    </section>
  );
}

export function Setup() {
  const { status, refreshStatus } = useStudio();
  return (
    <section className="section container narrow">
      <span className="eyebrow">AI connection</span>
      <h1 className="page-title">Connect the AI image-editing service</h1>
      <div className={`card status-card mode-${status.mode}`}>
        <div>
          <h3>{status.mode === 'live' ? `Connected: ${status.provider}` : status.mode === 'demo' ? 'Demo mode — no AI connected' : status.mode === 'offline' ? 'Server not reachable' : 'Checking…'}</h3>
          <p className="muted">{status.mode === 'live' ? `Model: ${status.model}. Real photo transformations are enabled.` : status.message}</p>
        </div>
        <button className="btn btn-ghost btn-sm" onClick={refreshStatus}><Icon name="refresh" /> Re-check</button>
      </div>
      <div className="prose">
        <p>HairStudio AI edits your actual photo with an <strong>image-to-image editing model</strong>, so your face, skin tone, expression, clothes and background are preserved and only the hair, facial hair and brows change. Three providers are supported out of the box:</p>
        <ul>
          <li><strong>Cloudflare Workers AI — free</strong>: FLUX.2 [klein] image editing with a free daily allowance and no credit card. Create a free account at dash.cloudflare.com, copy your <em>Account ID</em> (Workers AI page), and create an API token with the <em>Workers AI</em> template.</li>
          <li><strong>OpenAI</strong> — GPT Image edits endpoint (<code>/v1/images/edits</code>). Get a key at platform.openai.com/api-keys.</li>
          <li><strong>Google Gemini</strong> — Nano Banana image editing (<code>generateContent</code>). Get a key at aistudio.google.com/apikey.</li>
        </ul>
        <h3>Add your key securely</h3>
        <ol>
          <li>On Render: open your service → <strong>Environment</strong>. Running locally: copy <code>.env.example</code> to <code>.env</code>.</li>
          <li>Free: add <code>CLOUDFLARE_ACCOUNT_ID</code> and <code>CLOUDFLARE_API_TOKEN</code>. Or a paid key: <code>OPENAI_API_KEY</code> or <code>GEMINI_API_KEY</code>.</li>
          <li>Restart the server (<code>npm run dev</code> or <code>npm start</code>) and press Re-check above.</li>
        </ol>
        <p className="muted">Keys are read only by the Node server. Never put a key in frontend code or commit <code>.env</code> to git. When deploying, set the same values as environment variables on your host.</p>
      </div>
    </section>
  );
}
