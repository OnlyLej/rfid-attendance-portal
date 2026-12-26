import privacyHtml from '../../_lib/privacyHtml';
import LegalLinks from '../../_components/LegalLinks';
import './privacy.css';

export const metadata = { title: 'Privacy Policy' };

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-white text-gray-600 px-5 py-10">
      <article className="privacy-policy max-w-2xl mx-auto" dangerouslySetInnerHTML={{ __html: privacyHtml }} />
      <footer className="mt-10 text-gray-400"><LegalLinks /></footer>
    </main>
  );
}
