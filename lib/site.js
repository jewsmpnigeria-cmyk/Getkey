const { createClient } = require('@supabase/supabase-js');
const crypto = require('crypto');

let _db;
const db = new Proxy({}, { get: (_, k) => {
  if (!_db) _db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY);
  const v = _db[k]; return typeof v === 'function' ? v.bind(_db) : v;
} });
const SITE = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : '')).replace(/\/$/, '');
const missing = ['SUPABASE_URL', 'SUPABASE_SECRET_KEY'].filter(k => !process.env[k]);
if (!SITE) missing.push('SITE_URL');
const SITE_NAME = process.env.SITE_NAME || 'Get Key';
const LV_ID = process.env.LINKVERTISE_ID || '8287561';   // public Linkvertise user id
const KEY_HOURS = 24;
// Anti-bypass token lives here (server-side only, never sent to visitors). Keep your repo PRIVATE.
const LV_TOKEN = process.env.LINKVERTISE_TOKEN || '9d11780e69a66dd44c96e219b3b9e67208c2966b70266a80279dba899e1d5af6';
const GSV = 'PKT3i8a0LTauqKLnloxVDBsc4ALYf4yqwnf6SniFS4o';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const keyOk = k => /^[a-f0-9]{24}$/.test(k);

const css = `*{box-sizing:border-box}
:root{--bg:#0b0f1a;--card:#111729;--line:#1f2a44;--txt:#f1f4fb;--mute:#8d97b5;--blue:#4d8dff}
body{margin:0;font:16px/1.6 Inter,system-ui,-apple-system,Segoe UI,sans-serif;background:radial-gradient(900px 400px at 50% -100px,#1b2a6b 0,transparent 70%),var(--bg);color:var(--txt)}
a{color:inherit;text-decoration:none}
.top{padding:14px 16px;text-align:center}.logo{font-weight:800;font-size:20px}.logo b{color:var(--blue)}
.page{max-width:640px;margin:auto;padding:8px 12px 24px;display:grid;grid-template-columns:minmax(0,1fr);gap:20px;justify-content:center}
.box{background:var(--card);border:1px solid var(--line);border-radius:22px;padding:26px 22px;text-align:center;margin:10px 0}
h1{font-size:clamp(26px,5vw,36px);margin:0 0 8px;line-height:1.2}
.sub{color:var(--mute);margin:0 0 20px}
.steps{text-align:left;max-width:420px;margin:0 auto 22px;padding:0;list-style:none;counter-reset:s}
.steps li{counter-increment:s;display:flex;gap:12px;align-items:center;margin:10px 0;color:#c9d2ee}
.steps li:before{content:counter(s);flex:none;width:28px;height:28px;border-radius:50%;background:#17284f;border:1px solid var(--blue);display:grid;place-items:center;font-weight:700;font-size:14px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;padding:16px;font:700 18px inherit;border:1px solid var(--line);background:transparent;color:var(--txt);cursor:pointer;width:100%}
.btn.p{background:var(--blue);border-color:var(--blue);color:#fff}.btn.p:active{filter:brightness(.9)}
.hint{color:var(--mute);margin:12px 0 0;font-size:14px}
pre{background:#080b14;border:1px solid var(--line);border-radius:12px;padding:16px;margin:0 0 14px;font:600 17px/1.4 ui-monospace,Menlo,Consolas,monospace;color:#9fe8b6;word-break:break-all;white-space:pre-wrap}
footer{padding:24px 16px;color:var(--mute);text-align:center}`;

const layout = ({ title, desc, path, body, robots }) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
${robots ? '<meta name="robots" content="noindex,nofollow">' : ''}
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="google-site-verification" content="${GSV}">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(SITE + path)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<style>${css}</style>
</head><body>
<div class="top"><a class="logo" href="/">${esc(SITE_NAME)}</a></div>
<div class="page">
<main>${body}</main>
</div>
<footer><small>&copy; ${new Date().getFullYear()} ${esc(SITE_NAME)}</small></footer>
<script>
document.addEventListener('click',function(e){var b=e.target.closest('[data-copy]');if(!b)return;
var t=document.getElementById(b.dataset.copy).textContent;
(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).catch(function(){var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();document.execCommand('copy');a.remove()});
var o=b.textContent;b.textContent='\\u2705 Copied!';setTimeout(function(){b.textContent=o},1500)});
</script>
</body></html>`;

const page = (o, code = 200) => ({ statusCode: code, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }, body: layout(o) });

exports.handler = async (event) => {
  if (missing.length) return { statusCode: 500, headers: { 'content-type': 'text/plain' },
    body: 'Missing Netlify environment variables: ' + missing.join(', ') + '\nAdd them in Vercel -> Settings -> Environment Variables and redeploy.' };
  let path; try { path = new URL(event.rawUrl).pathname; } catch { path = event.path || '/'; }
  path = (path.replace('/.netlify/functions/site', '') || '/').replace(/(.)\/$/, '$1');
  const qs = event.queryStringParameters || {};
  const purge = () => db.from('keys').delete().lt('expires_at', new Date().toISOString());

  // ---------- Your Lua script calls this ----------
  if (path === '/api/key/check') {
    const out = o => ({ statusCode: 200, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' }, body: JSON.stringify(o) });
    const k = String(qs.key || '').trim().toLowerCase();
    if (!keyOk(k)) return out({ valid: false });
    const { data } = await db.from('keys').select('expires_at').eq('key', k).maybeSingle();
    if (!data) return out({ valid: false });
    const left = Math.floor((new Date(data.expires_at) - Date.now()) / 1000);
    if (left <= 0) { await db.from('keys').delete().eq('key', k); return out({ valid: false }); }
    return out({ valid: true, expires_in: left });
  }

  // ---------- Linkvertise sends the user back here with ?hash= ----------
  if (path === '/getkey/claim') {
    const hash = String(qs.hash || '');
    let ok = false, why = hash ? '' : 'no hash received from Linkvertise';
    if (hash) {
      const url = `https://publisher.linkvertise.com/api/v1/anti_bypassing?token=${encodeURIComponent(LV_TOKEN)}&hash=${encodeURIComponent(hash)}`;
      for (const method of ['GET', 'POST']) {
        try {
          const r = await fetch(url, { method });
          const t = (await r.text()).trim();
          why = `${method} ${r.status}: ${t.slice(0, 80)}`;
          let j; try { j = JSON.parse(t); } catch (e) {}
          if ((j && j.status === true) || t.toLowerCase().replace(/[^a-z]/g, '') === 'true') { ok = true; break; }
          if (r.status < 400) break;   // a real answer (e.g. false): don't retry
        } catch (e) { why = method + ' failed: ' + e.message; }
      }
    }
    if (!ok) return page({ title: 'Verification failed', desc: '', path, robots: true, body:
      `<div class="box"><h1>Verification failed</h1><p class="sub">Finish all the Linkvertise steps first. Each link only works once.</p><a class="btn p" href="/">Try again</a>
<p class="hint">Debug: ${esc(why)} | params: ${esc(Object.keys(qs).join(', ') || 'none')}</p></div>` });
    await purge();   // drop every expired key whenever a new one is made
    const key = crypto.randomBytes(12).toString('hex');
    const { error } = await db.from('keys').insert({ key, expires_at: new Date(Date.now() + KEY_HOURS * 3600e3).toISOString() });
    if (error) return page({ title: 'Error', desc: '', path, robots: true, body: '<div class="box"><h1>Could not create key</h1><p class="sub">' + esc(error.message) + '</p></div>' }, 500);
    return { statusCode: 302, headers: { location: '/?k=' + key, 'cache-control': 'no-store' }, body: '' };
  }

  if (path === '/sitemap.xml') return { statusCode: 200, headers: { 'content-type': 'application/xml' },
    body: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${SITE}/</loc></url></urlset>` };

  // ---------- Home: show the key, or the Get Key page ----------
  const k = String(qs.k || '').trim().toLowerCase();
  if (keyOk(k)) {
    const { data } = await db.from('keys').select('expires_at').eq('key', k).maybeSingle();
    const left = data ? new Date(data.expires_at) - Date.now() : 0;
    if (left > 0) return page({ title: 'Your key', desc: '', path: '/', robots: true, body:
      `<div class="box"><h1>Your key is ready 🔑</h1><p class="sub">Copy it and paste it into the script.</p>
<pre id="kk">${esc(k)}</pre><button class="btn p" data-copy="kk">📋 Copy Key</button>
<p class="hint">Valid for about ${Math.ceil(left / 3600e3)} more hour(s).</p></div>` });
  }
  const dest = `${SITE}/getkey/claim`;
  const lv = `https://link-to.net/${LV_ID}/${Math.floor(Math.random() * 1000)}/dynamic?r=${Buffer.from(dest).toString('base64')}`;
  return page({ title: `${SITE_NAME} - Free script key (24 hours)`, desc: `Get your free ${KEY_HOURS}-hour key in a few steps.`, path: '/', body:
    `<div class="box"><h1>Get your key</h1><p class="sub">Free key, valid for ${KEY_HOURS} hours.</p>
<ol class="steps"><li>Tap <b>Get Key</b></li><li>Complete the Linkvertise steps</li><li>Copy your key and paste it in the script</li></ol>
<a class="btn p" href="${esc(lv)}" rel="nofollow">🔑 Get Key</a>
<p class="hint">Need a new key later? Just come back and do it again.</p></div>` });
};
