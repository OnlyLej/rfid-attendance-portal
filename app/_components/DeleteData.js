'use client';
import { useState } from 'react';
import { Card } from './ui';

const KINDS = [['student', 'Child'], ['parent', 'Parent account'], ['messenger', 'Messenger']];

const WARNINGS = {
  student: 'the student record, attendance history, Messenger requests and parent account links',
  parent: 'this parent login',
  messenger: 'all requests and the language choice for this Messenger account',
};

export default function DeleteData({ data, darkMode, input, chip, saving, onDelete }) {
  const [kind, setKind] = useState('student');
  const [search, setSearch] = useState('');

  const rows = {
    student: () => data.students.map(s => ({ id: s.studentId, title: s.name, detail: `${s.studentId} · ${s.class}` })),
    parent: () => data.users.filter(u => u.userType === 'parent')
      .map(u => ({ id: String(u.username), title: u.fullName, detail: String(u.username) })),
    messenger: () => (data.messengers || []).map(m => ({
      id: m.psid,
      title: `Messenger …${m.psid.slice(-4)}`,
      detail: m.items.map(i => `${i.name || i.studentId} (${i.status}, code ${i.code})`).join(', ') || 'No requests',
    })),
  }[kind]();

  const q = search.trim().toLowerCase();
  const found = rows.filter(r => `${r.title} ${r.detail}`.toLowerCase().includes(q)).slice(0, 30);
  const text = darkMode ? 'text-white' : 'text-gray-900';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';

  const confirmDelete = (row) => {
    const answer = window.prompt(
      `This permanently deletes ${WARNINGS[kind]}: ${row.title}.\n\nType DELETE to confirm.`,
    );
    if (answer === 'DELETE') onDelete(kind, row.id);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {KINDS.map(([key, label]) => (
          <button key={key} className={chip(kind === key)} onClick={() => { setKind(key); setSearch(''); }}>{label}</button>
        ))}
      </div>
      <p className={`text-xs ${muted}`}>Deletion cannot be undone here.</p>
      <input className={`${input} max-w-sm`} placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} />
      {saving && <p className={`text-sm ${muted}`}>Deleting…</p>}
      {!found.length && <p className={`text-sm ${muted}`}>Nothing found</p>}
      {found.map(row => (
        <Card key={row.id} darkMode={darkMode} className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className={`text-sm font-black truncate ${text}`}>{row.title}</p>
              <p className={`text-xs ${muted}`}>{row.detail}</p>
            </div>
            <button disabled={saving} onClick={() => confirmDelete(row)}
              className="px-3 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 disabled:opacity-40 flex-shrink-0">
              Delete
            </button>
          </div>
        </Card>
      ))}
    </div>
  );
}
