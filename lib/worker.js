// FILE: lib/worker.js
// Headers every call to the Worker needs
export function workerHeaders(req, extra = {}) {
  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return { 'X-Proxy-Secret': process.env.WORKER_PROXY_SECRET || '', 'X-Client-IP': ip, ...extra };
}
