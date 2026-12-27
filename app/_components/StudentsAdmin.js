'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Card } from './ui';

const BLANK = { studentId: '', name: '', class: '', cardUID: '' };

export default function StudentsAdmin({ darkMode, input, chip, onSessionError, onSaved }) {
  const [students, setStudents] = useState([]);
  const [advisory, setAdvisory] = useState(null); // classes a teacher may edit; null = admin
  const [form, setForm] = useState(null); // null = closed
  const [isNew, setIsNew] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [scanning, setScanning] = useState(false);
  const scan = useRef(null);

  const request = async body => {
    const headers = { 'X-Session-Token': sessionStorage.getItem('sessionToken'), 'Content-Type': 'application/json' };
    const res = body
      ? await fetch('/api/proxy', { method: 'POST', headers, body: JSON.stringify(body) })
      : await fetch('/api/proxy?action=portalRoster', { headers });
    const out = await res.json();
    if (!out.success && out.message?.includes('Session')) onSessionError();
    else if (!out.success) setError(out.message || 'Something went wrong');
    return out;
  };

  const load = useCallback(async () => {
    setBusy(true);
    try {
      const out = await request();
      if (out.success) {
        setStudents(out.students);
        setAdvisory(out.advisory || null);
      }
    } catch {
      setError('Could not reach the server');
    }
    setBusy(false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stopScan = () => { scan.current?.abort(); setScanning(false); };
  useEffect(() => { load(); return () => scan.current?.abort(); }, [load]);

  // Writes the scanned number the same way as the cards already in the sheet
  const format = serial => {
    const separator = students.map(s => s.cardUID.match(/[: -]/)?.[0]).find(Boolean) || '';
    return serial.toUpperCase().split(':').join(separator);
  };

  const scanCard = async () => {
    setError('');
    try {
      const reader = new window.NDEFReader();
      scan.current = new AbortController();
      await reader.scan({ signal: scan.current.signal });
      setScanning(true);
      reader.onreading = e => {
        if (!e.serialNumber) return setError('This card gave no number');
        setForm(f => f && { ...f, cardUID: format(e.serialNumber) });
        stopScan();
      };
      reader.onreadingerror = () => setError('This card could not be read by the phone');
    } catch (err) {
      setError(`NFC did not start: ${err.message}`);
    }
  };

  const open = student => {
    stopScan();
    setError('');
    setIsNew(!student);
    setForm(student ? { ...student, class: student.class.trim() } : { ...BLANK, class: advisory?.[0] || '' });
  };
  const close = () => { stopScan(); setForm(null); };

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const out = await request({ action: 'portalSaveStudent', isNew, student: form });
      if (out.success) {
        close();
        await load();
        onSaved?.();
      }
    } catch {
      setError('Could not reach the server');
    }
    setBusy(false);
  };

  const q = search.trim().toLowerCase();
  const shown = students.filter(s => [s.studentId, s.name, s.class, s.cardUID].some(v => v.toLowerCase().includes(q)));
  const classes = [...new Set(students.map(s => s.class))].filter(Boolean).sort();
  const text = darkMode ? 'text-white' : 'text-gray-900';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const button = 'px-3 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-40';

  if (advisory && !advisory.length) {
    return <p className={`text-sm ${muted}`}>You have no advisory class yet. Ask an admin to set it.</p>;
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <input className={input} placeholder="Search students" value={search} onChange={e => setSearch(e.target.value)} />
        <button onClick={() => open(null)} className={`${button} bg-sky-500 flex-shrink-0`}>New student</button>
      </div>

      {form && (
        <Card darkMode={darkMode} className="p-4">
          <form onSubmit={submit} className="space-y-3">
            <p className={`text-sm font-black ${text}`}>{isNew ? 'New student' : `Edit ${form.studentId}`}</p>
            {isNew && (
              <input required className={input} placeholder="Student ID / LRN" value={form.studentId}
                onChange={e => setForm({ ...form, studentId: e.target.value.trim() })} />
            )}
            <input required className={input} placeholder="Full name" value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })} />
            {advisory ? (
              <select required aria-label="Class" className={input} value={form.class} onChange={e => setForm({ ...form, class: e.target.value })}>
                {advisory.map(c => <option key={c} value={c} className="text-gray-900">{c}</option>)}
              </select>
            ) : (<>
              <input required className={input} placeholder="Class" list="class-list" value={form.class}
                onChange={e => setForm({ ...form, class: e.target.value })} />
              <datalist id="class-list">{classes.map(c => <option key={c} value={c} />)}</datalist>
            </>)}
            <input required className={input} placeholder="Card number" value={form.cardUID}
              onChange={e => setForm({ ...form, cardUID: e.target.value })} />
            {typeof window !== 'undefined' && 'NDEFReader' in window && (
              <button type="button" className={chip(scanning)} onClick={scanning ? stopScan : scanCard}>
                {scanning ? 'Tap the card now (cancel)' : 'Scan card with this phone'}
              </button>
            )}
            {error && <p className="text-sm font-semibold text-rose-500">{error}</p>}
            <div className="flex gap-2">
              <button disabled={busy} className={`${button} bg-emerald-600`}>{busy ? 'Saving…' : 'Save'}</button>
              <button type="button" className={`${button} bg-gray-500`} onClick={close}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      {!form && error && <p className="text-sm font-semibold text-rose-500">{error}</p>}
      {busy && !students.length && <p className={`text-sm ${muted}`}>Loading…</p>}
      {shown.slice(0, 50).map(s => (
        <Card key={s.studentId} darkMode={darkMode} className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className={`text-sm font-black truncate ${text}`}>{s.name}</p>
              <p className={`text-xs truncate ${muted}`}>{s.studentId} · {s.class} · {s.cardUID || 'no card'}</p>
            </div>
            <button onClick={() => open(s)} className={`${button} bg-sky-500`}>Edit</button>
          </div>
        </Card>
      ))}
      {shown.length > 50 && <p className={`text-xs ${muted}`}>Showing 50 of {shown.length}. Search to find others.</p>}
    </div>
  );
}
