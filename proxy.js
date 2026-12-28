// FILE: pages/api/proxy.js
import { workerHeaders } from '../../lib/worker';

export default async function handler(req, res) {
  if (!['GET', 'POST'].includes(req.method)) return res.status(405).json({ success: false, message: 'Method not allowed' });
  const token = req.headers['x-session-token'];

  try {
    const url = new URL(process.env.WORKER_API_URL);
    const options = { method: req.method, headers: workerHeaders(req, token ? { 'X-Session-Token': token } : {}) };

    if (req.method === 'POST') {
      const body = { ...req.body };
      if (body.action !== 'logout') {
        if (!token) return res.status(401).json({ success: false, message: 'No session token provided' });
        body.sessionToken = token;
      }
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(body);
    } else {
      if (!token && req.query.action !== 'getPublicLiveStats') {
        return res.status(401).json({ success: false, message: 'No session token provided' });
      }
      for (const [key, value] of Object.entries(req.query)) {
        if (value && key !== 'sessionToken') url.searchParams.set(key, String(value));
      }
    }

    const response = await fetch(url, options);
    const data = await response.json();
    const expired = !data.success && data.message?.includes('Session');
    return res.status(expired ? 401 : response.status).json(data);
  } catch (error) {
    console.error('Proxy error:', error.message);
    return res.status(500).json({ success: false, message: 'Internal server error' });
  }
}
