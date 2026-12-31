// FILE: pages/api/auth.js
import { workerHeaders } from '../../lib/worker';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ success: false, message: 'Method not allowed' });
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ success: false, message: 'Username and password are required' });

  try {
    const response = await fetch(process.env.WORKER_API_URL, {
      method: 'POST',
      headers: workerHeaders(req, { 'Content-Type': 'application/json' }),
      body: JSON.stringify({ action: 'authenticateUser', username, password }),
    });
    const data = await response.json();
    if (!data.success) return res.status(401).json({ success: false, message: data.message || 'Invalid credentials' });
    const { message, sessionToken, userType, fullName } = data;
    return res.status(200).json({ success: true, message, sessionToken, userType, fullName, username: data.username });
  } catch (error) {
    console.error('Auth error:', error.message);
    return res.status(500).json({ success: false, message: 'Authentication error. Please try again.' });
  }
}
