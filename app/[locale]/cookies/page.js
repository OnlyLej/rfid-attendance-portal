import LegalPage from '../../_components/LegalPage';

export const metadata = { title: 'Cookie Policy' };

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      updated="December 26, 2026"
      sections={[
        ['What this covers', [
          'Cookies are small files a website saves in your browser. This site also uses local storage and session storage, which work in a similar way.',
          'When you first visit, you can choose "Accept all" or "Essential only".',
        ]],
        ['Essential (always on)', [
          'Sign-in: sessionToken, userType, userInfo and loginTime keep you signed in until you log out or close the tab.',
          'Demo mode: isDemoMode and demoData, only if you open the demo.',
          'Your choices: theme, sidebarCollapsed, your selected child, language and cookieConsent.',
          'preMaintenanceUrl: a cookie used for up to 24 hours to return you to your page after maintenance.',
          'Security: our providers, such as Cloudflare, may set cookies that protect the site from abuse.',
        ]],
        ['Optional (only with "Accept all")', [
          'Google AdSense: advertising. Google and its partners may set cookies to show and measure ads.',
          'Vercel Analytics and Speed Insights: visit and performance statistics.',
          'ipapi.co: looks up your time zone from your IP address and saves it as detectedTimezone for 24 hours.',
        ]],
        ['Changing your choice', [
          'Select "Cookie settings" at the bottom of a page at any time.',
          'You can also delete cookies and site data in your browser settings.',
        ]],
        ['Contact', ['lejel@lejel.xyz']],
      ]}
    />
  );
}
