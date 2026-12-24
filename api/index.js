const { handler } = require('../lib/site.js');

module.exports = async (req, res) => {
  const url = new URL(req.url, 'https://' + (req.headers.host || 'localhost'));
  const out = await handler({
    rawUrl: url.href,
    path: url.pathname,
    httpMethod: req.method,
    headers: req.headers,
    queryStringParameters: Object.fromEntries(url.searchParams)
  });
  res.statusCode = out.statusCode || 200;
  for (const [k, v] of Object.entries(out.headers || {})) res.setHeader(k, v);
  res.end(out.body || '');
};
