'use client';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { OPEN_EVENT } from '../_lib/consent';

export default function LegalLinks({ className = '' }) {
  const locale = useLocale();
  return (
    <nav aria-label="Legal" className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold ${className}`}>
      <Link href={`/${locale}/tos`} className="hover:underline">Terms of Service</Link>
      <Link href={`/${locale}/privacy`} className="hover:underline">Privacy Policy</Link>
      <Link href={`/${locale}/cookies`} className="hover:underline">Cookie Policy</Link>
      <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))} className="font-semibold hover:underline">Cookie settings</button>
    </nav>
  );
}
