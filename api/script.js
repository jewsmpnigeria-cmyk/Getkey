const { obfuscateLua } = require('../lib/obfuscate.js');

// Protected script delivery.
// - Verifies the key server-side (same check as /api/key/check) before
//   returning anything.
// - The real payload is never committed to the repo: it is read from the
//   PROTECTED_LUA environment variable (set it in Vercel, not in code).
// - The response is obfuscated (see lib/obfuscate.js) and sent with
//   no-store so it is never cached or logged by intermediaries.
// - No database or Linkvertise secret is ever included in the response.
const { createClient } = require('@supabase/supabase-js');
let _db;
const db = () => (_db || (_db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY)));
const keyOk = k => /^[a-f0-9]{24}$/.test(k);

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');

  const url = new URL(req.url, 'https://' + (req.headers.host || 'localhost'));
  const key = String(url.searchParams.get('key') || '').trim().toLowerCase();

  if (!keyOk(key)) { res.statusCode = 401; return res.end('-- invalid key'); }

  const { data } = await db().from('keys').select('expires_at').eq('key', key).maybeSingle();
  if (!data || new Date(data.expires_at) <= new Date()) {
    res.statusCode = 401; return res.end('-- invalid or expired key');
  }

  const source = process.env.PROTECTED_LUA;
  if (!source) { res.statusCode = 500; return res.end('-- PROTECTED_LUA is not configured'); }

  res.statusCode = 200;
  res.end(obfuscateLua(source));
};
