'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { CONSENT_KEY, CONSENT_EVENT, OPEN_EVENT, getConsent } from '../_lib/consent';
import { detectTimezone } from '../_lib/data';

const ADSENSE = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1108552040171612';
const TEXT = {
  en: { message: 'We use essential browser storage to keep you signed in. With your consent, we also use cookies and similar technologies for advertising, analytics and time zone detection.', all: 'Accept all', essential: 'Essential only', more: 'Cookie Policy' },
  tl: { message: 'Gumagamit kami ng kailangang browser storage para manatili kang naka-sign in. Kung papayag ka, gagamit din kami ng cookies at katulad na teknolohiya para sa ads, analytics at pagtukoy ng time zone.', all: 'Tanggapin lahat', essential: 'Kailangan lang', more: 'Cookie Policy' },
};

export default function CookieConsent() {
  const locale = useLocale();
  const T = TEXT[locale] || TEXT.en;
  const [consent, setConsent] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const saved = getConsent();
    setConsent(saved);
    setOpen(!saved);
    const show = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, show);
    return () => window.removeEventListener(OPEN_EVENT, show);
  }, []);

  // Optional services start only after "Accept all"
  useEffect(() => {
    if (consent !== 'all') return;
    detectTimezone().catch(() => {});
    if (!document.querySelector(`script[src="${ADSENSE}"]`)) {
      const script = document.createElement('script');
      script.src = ADSENSE;
      script.async = true;
      script.crossOrigin = 'anonymous';
      document.head.appendChild(script);
    }
  }, [consent]);

  const choose = value => {
    try { localStorage.setItem(CONSENT_KEY, value); } catch {}
    setOpen(false);
    // Scripts already running can only be stopped by reloading
    if (consent === 'all' && value !== 'all') { window.location.reload(); return; }
    setConsent(value);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  };

  return (
    <>
      {consent === 'all' && (<><Analytics /><SpeedInsights /></>)}
      {open && (
        <div role="dialog" aria-label={T.more} className="fixed bottom-0 inset-x-0 z-[100] p-3 sm:p-4">
          <div className="max-w-3xl mx-auto rounded-2xl border border-gray-200 bg-white text-gray-700 shadow-2xl p-4 sm:flex sm:items-center sm:gap-4">
            <p className="text-xs leading-relaxed flex-1">
              {T.message}{' '}
              <Link href={`/${locale}/cookies`} className="font-bold text-sky-600 underline">{T.more}</Link>
            </p>
            <div className="flex gap-2 mt-3 sm:mt-0">
              <button onClick={() => choose('essential')} className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold border border-gray-300">{T.essential}</button>
              <button onClick={() => choose('all')} className="flex-1 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-sky-600">{T.all}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
