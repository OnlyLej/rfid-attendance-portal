import LegalPage from '../../_components/LegalPage';

const CONTACT = 'lejel@lejel.xyz';

export const metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="December 2026"
      sections={[
        ['The service', [
          'This covers the RFID Attendance Portal and its Messenger attendance alerts.',
          'Alerts tell approved parents or guardians when a student taps IN or OUT.',
        ]],
        ['Who may register', [
          'Only the parent or legal guardian of the student may request alerts.',
          'Every request must be verified and approved by the school. The school may reject or remove access.',
          'Do not register a student who is not your child or ward.',
        ]],
        ['Limits of the alerts', [
          'Alerts can be delayed or missed because of internet, device, or third-party service problems.',
          'A missing or received alert is not proof of where a child is and is not a safety service.',
          'If you are worried about your child, contact the school directly.',
        ]],
        ['Privacy and cookies', [
          'Signing in or using the alerts means you agree to these terms and have read the Privacy Policy.',
          'Optional cookies are used only if you choose "Accept all". See the Cookie Policy.',
        ]],
        ['Stopping', [
          'You can disconnect a student or stop all alerts in Messenger at any time.',
        ]],
        ['Changes and contact', [
          'These terms may be updated. The date above shows the latest version.',
          `Questions: ${CONTACT}`,
        ]],
      ]}
    />
  );
}
