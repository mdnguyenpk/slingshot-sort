// Vercel serverless function. Proxies Pinball Map's machine_details endpoint
// so the api_token never reaches the browser (PinballMap's API terms require
// the token to stay server-side).
export default async function handler(req, res) {
  const { locationId } = req.query;
  if (!locationId) {
    res.status(400).json({ error: 'locationId is required' });
    return;
  }

  const token = process.env.PINBALLMAP_API_TOKEN;
  if (!token) {
    res.status(500).json({ error: 'PINBALLMAP_API_TOKEN is not configured' });
    return;
  }

  const url = `https://pinballmap.com/api/v1/locations/${encodeURIComponent(locationId)}/machine_details.json?api_token=${token}`;
  const upstream = await fetch(url);
  const data = await upstream.json();

  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=600');
  res.status(upstream.status).json(data);
}
