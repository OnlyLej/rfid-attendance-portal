import LegalPage from '../../_components/LegalPage';

// TODO: fill in before publishing
const CONTACT = '[school data protection officer and email]';
const RETENTION = '[how long records are kept, e.g. until the end of the school year]';

export const metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        ['What we collect', [
          'Student records: student ID, name, class, RFID card number, and attendance times (IN or OUT).',
          'Portal accounts: name, username, role, linked students or classes, and a hashed password.',
          'Messenger alerts: your page-scoped Messenger ID, the student IDs you submit, approval history, and language choice.',
          'Technical data: your IP address is used to detect your time zone, and the site collects usage analytics and error reports.',
        ]],
        ['Why we use it', [
          'To record attendance, show it to authorised users, verify parents, and send the alerts they ask for.',
        ]],
        ['Who processes it', [
          'Google (Apps Script and Sheets), Meta (Messenger), Cloudflare (bot server), and Vercel (website and analytics).',
          'ipapi.co receives your IP address for time zone detection. Error reports are sent to Discord.',
          'We do not sell your data or use it for advertising.',
        ]],
        ['Keeping and protecting it', [
          `Retention: ${RETENTION}`,
          'Access is limited by login and role.',
        ]],
        ['Your rights', [
          'Under the Data Privacy Act of 2012 (RA 10173), you may ask to access, correct, or delete your data, or object to its use.',
          'You may withdraw from alerts at any time in Messenger.',
          'You may complain to the National Privacy Commission.',
        ]],
        ['Contact', [CONTACT]],
      ]}
    />
  );
}
