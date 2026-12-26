export const CONSENT_KEY = 'cookieConsent'; // 'all' or 'essential'
export const CONSENT_EVENT = 'cookie-consent-change';
export const OPEN_EVENT = 'cookie-settings-open';

export function getConsent() {
  try { return localStorage.getItem(CONSENT_KEY); } catch { return null; }
}
