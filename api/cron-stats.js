// Daily summary, triggered by Vercel Cron (see vercel.json -> "crons").
// Counts rows in `keys` right now: since every key expires after KEY_HOURS
// and expired ones are purged elsewhere, the row count at this instant is
// (approximately) how many distinct keys were generated in the last 24h.
// No extra logging table is used -- nothing new is stored for this.
const { createClient } = require('@supabase/supabase-js');
let _db;
const db = () => (_db || (_db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY)));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    // keep the table lean while we're here
    await db().from('keys').delete().lt('expires_at', new Date().toISOString());
    const { count } = await db().from('keys').select('*', { count: 'exact', head: true });

    if (process.env.DISCORD_WEBHOOK_URL) {
      await fetch(process.env.DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ embeds: [{
          title: '📊 Daily Key Stats',
          color: 0x9d6bff,
          fields: [{ name: 'Keys generated (last 24h)', value: String(count ?? 0), inline: true }],
          timestamp: new Date().toISOString()
        }] })
      }).catch(() => {});
    }
    res.statusCode = 200;
    res.end('ok: ' + (count ?? 0));
  } catch (e) {
    res.statusCode = 500;
    res.end('error: ' + e.message);
  }
};
