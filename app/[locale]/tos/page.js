import termsHtml from '../../_lib/termsHtml';
import LegalLinks from '../../_components/LegalLinks';
import '../privacy/privacy.css';

export const metadata = { title: 'Terms of Service' };

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-white text-gray-600 px-5 py-10">
      <article className="privacy-policy max-w-2xl mx-auto" dangerouslySetInnerHTML={{ __html: termsHtml }} />
      <footer className="mt-10 text-gray-400"><LegalLinks /></footer>
    </main>
  );
}
