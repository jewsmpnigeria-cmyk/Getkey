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
:root{--bg:#070a12;--bg2:#0d1120;--card:#121831;--line:#232c4d;--txt:#f3f5fc;--mute:#95a0c4;--blue:#5b8cff;--blue2:#9d6bff;--grad:linear-gradient(135deg,var(--blue),var(--blue2))}
html,body{height:100%}
body{margin:0;font:16px/1.6 Inter,system-ui,-apple-system,Segoe UI,sans-serif;color:var(--txt);
  background:radial-gradient(900px 480px at 50% -120px,#223071 0,transparent 70%),radial-gradient(700px 400px at 100% 100%,#2a1a55 0,transparent 60%),var(--bg);
  min-height:100%;display:flex;flex-direction:column}
a{color:inherit;text-decoration:none}
.top{padding:18px 16px 6px;text-align:center}
.logo{font-weight:800;font-size:21px;letter-spacing:.2px}.logo b{background:var(--grad);-webkit-background-clip:text;background-clip:text;color:transparent}
.page{flex:1;max-width:1180px;width:100%;margin:auto;padding:8px 16px 28px;display:grid;grid-template-columns:minmax(0,1fr);gap:20px;justify-content:center}
main{display:flex;flex-direction:column;align-items:center}
.box{background:linear-gradient(180deg,var(--card),var(--bg2));border:1px solid var(--line);border-radius:24px;
  padding:36px 26px;text-align:center;margin:10px 0;max-width:460px;width:100%;box-shadow:0 20px 60px -20px rgba(0,0,0,.6)}
.badge{display:inline-flex;align-items:center;gap:6px;background:#17204a;border:1px solid var(--line);color:var(--mute);
  border-radius:999px;padding:6px 14px;font-size:13px;margin-bottom:16px}
h1{font-size:clamp(26px,6vw,34px);margin:0 0 10px;line-height:1.15}
.sub{color:var(--mute);margin:0 0 24px;font-size:15px}
.steps{text-align:left;max-width:360px;margin:0 auto 26px;padding:0;list-style:none;counter-reset:s}
.steps li{counter-increment:s;display:flex;gap:12px;align-items:center;margin:12px 0;color:#c9d2ee;font-size:15px}
.steps li:before{content:counter(s);flex:none;width:26px;height:26px;border-radius:50%;background:var(--grad);
  color:#fff;display:grid;place-items:center;font-weight:700;font-size:13px}
.btn{display:flex;align-items:center;justify-content:center;gap:8px;border-radius:14px;padding:16px;
  font:700 17px inherit;border:1px solid var(--line);background:transparent;color:var(--txt);cursor:pointer;width:100%;transition:.15s}
.btn.p{background:var(--grad);border:none;color:#fff;box-shadow:0 10px 28px -8px rgba(91,140,255,.55)}
.btn.p:active{filter:brightness(.92);transform:translateY(1px)}
.hint{color:var(--mute);margin:14px 0 0;font-size:13px}
pre{background:#05070e;border:1px solid var(--line);border-radius:14px;padding:18px;margin:0 0 16px;
  font:700 18px/1.4 ui-monospace,Menlo,Consolas,monospace;color:#9bf0b9;word-break:break-all;white-space:pre-wrap;position:relative}
.ad{display:flex;flex-direction:column;align-items:center;margin:16px 0;max-width:100%;overflow:hidden}
.ad:before{content:"Advertisement";color:var(--mute);font-size:11px;margin-bottom:6px;letter-spacing:.5px;text-transform:uppercase}
footer{padding:22px 16px;color:var(--mute);text-align:center;font-size:13px}`;

const NATIVE_AD = `<script async fetchpriority="high" data-cfasync="false" src="https://bauval.org/21/e5f321dbb6ed7e47adec06bd3538636a"></script>
<div id="container-e5f321dbb6ed7e47adec06bd3538636a"></div>`;

const layout = ({ title, desc, path, body, robots }) => `<!doctype html><html lang="en"><head><meta charset="utf-8">
${robots ? '<meta name="robots" content="noindex,nofollow">' : ''}
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="google-site-verification" content="${GSV}">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${esc(SITE + path)}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website">
<style>${css}</style>
<script data-cfasync="false" src="https://abscloud.org/1/909d104a4d42c66aeb149a1b740756db"></script>
</head><body>
<div class="top"><a class="logo" href="/">Get<b>Key</b></a></div>
<div class="page">
<main>${body}<div class="ad">${NATIVE_AD}</div></main>
</div>
<footer><small>&copy; ${new Date().getFullYear()} ${esc(SITE_NAME)}</small></footer>
<script data-cfasync="false" src="https://bauval.org/14/824f3d648b542d72f84bac5663d958c3"></script>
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
    if (process.env.DISCORD_WEBHOOK_URL) {
      const now = new Date();
      // fire-and-forget: a webhook failure should never block the user from getting their key
      fetch(process.env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ embeds: [{
          title: '🔑 New Key Generated',
          color: 0x4d8dff,
          fields: [
            { name: 'Key', value: `\`${key}\``, inline: false },
            { name: 'Expires in', value: `${KEY_HOURS}h`, inline: true }
          ],
          timestamp: now.toISOString()   // Discord renders this as the generation time, in the viewer's own timezone
        }] })
      }).catch(() => {});
    }
    return { statusCode: 302, headers: { location: '/?k=' + key, 'cache-control': 'no-store' }, body: '' };
  }

  // ---------- Loader page ----------
  if (path === '/loader') {
    const { data: gameRows } = await db.from('supported_games').select('name').order('sort_order', { ascending: true });
    const games = (gameRows || []).map(g => g.name);
    const list = games.map(g => `<li>${esc(g)}</li>`).join('') || '<li>No games listed yet</li>';
    const body = `<div class="box">
<div class="badge">⚡ Universal Loader</div>
<h1>One script. Every supported game.</h1>
<p class="sub">Safe, fast and simple &mdash; no setup needed. Just copy and run.</p>
<pre id="ld">loadstring(game:HttpGet("https://raw.githubusercontent.com/jewsmpnigeria-cmyk/Scripts/refs/heads/main/Goldhub"))()</pre>
<button class="btn p" data-copy="ld">📋 Copy Loader</button>
<p class="hint" style="margin-top:22px;text-align:left"><b style="color:var(--txt)">Supported games</b></p>
<ul style="text-align:left;color:#c9d2ee;margin:6px 0 22px;padding-left:20px;line-height:1.7">${list}</ul>
<a class="btn" href="/" style="margin-top:4px">🔑 Get Key</a>
<p class="hint">Getting a key only takes a minute &mdash; thousands already use it daily.</p>
</div>`;
    return page({ title: `Loader - ${SITE_NAME}`, desc: 'Universal loader script with supported games list.', path: '/loader', body });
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
  return page({ title: `${SITE_NAME} - Free script key (24 hours)`, desc: `Get your free ${KEY_HOURS}-hour key in just 1 step.`, path: '/', body:
    `<div class="box"><h1>Get your key</h1><p class="sub">Only 1 step &mdash; key lasts ${KEY_HOURS} hours.</p>
<a class="btn p" href="${esc(lv)}" rel="nofollow">🔑 Get Key (1 step)</a>
<p class="hint">Need a new key later? Just tap the button again.</p></div>` });
};
