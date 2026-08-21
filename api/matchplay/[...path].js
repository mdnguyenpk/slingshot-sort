// Vercel serverless function. Proxies Match Play's REST API so the
// api token never reaches the browser, and so CORS (which only allows
// app.matchplay.events itself) isn't a problem.
//
// Forwards GET /api/matchplay/<...path> -> https://app.matchplay.events/api/<...path>,
// passing through query params and attaching the bearer token server-side.
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const token = process.env.MATCHPLAY_API_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'MATCHPLAY_API_TOKEN is not configured' });
    return;
  }

  const { path, ...query } = req.query;
  const segments = Array.isArray(path) ? path : [path];
  const search = new URLSearchParams(query).toString();
  const url = `https://app.matchplay.events/api/${segments.map(encodeURIComponent).join('/')}${search ? `?${search}` : ''}`;

  const upstream = await fetch(url, {
    headers: { Accept: 'application/json', Authorization: `Bearer ${token}` },
  });
  const data = await upstream.text();

  // Short edge cache so a room full of viewers polling/reconnecting doesn't
  // multiply requests to Match Play - real-time updates come from the
  // websocket, this just keeps the initial/reconciliation fetch cheap.
  res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=60');
  res.setHeader('Content-Type', 'application/json');
  res.status(upstream.status).send(data);
}
