import LegalLinks from './LegalLinks';

export default function LegalPage({ title, updated, sections }) {
  return (
    <main className="min-h-screen bg-white text-gray-800 px-5 py-10">
      <article className="max-w-2xl mx-auto">
        <h1 className="text-2xl font-black text-gray-900">{title}</h1>
        <p className="text-xs text-gray-500 mt-1">Last updated: {updated}</p>
        {sections.map(([heading, items]) => (
          <section key={heading} className="mt-6">
            <h2 className="text-base font-black text-gray-900 mb-2">{heading}</h2>
            <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed">
              {items.map(item => <li key={item}>{item}</li>)}
            </ul>
          </section>
        ))}
      </article>
      <footer className="mt-10 text-gray-400"><LegalLinks /></footer>
    </main>
  );
}
