'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Nfc, Search } from 'lucide-react';
import { RouteGuard } from '../../_lib/RouteGuard';
import { useApp } from '../../_lib/AppContext';
import { useIsMobile, useDarkMode, useSidebarCollapse } from '../../_lib/usePageLayout';
import PageShell from '../../_components/PageShell';
import { Card } from '../../_components/ui';

// Card numbers are compared without colons, spaces, leading zeros or letter case
const cardKey = v => String(v || '').toUpperCase().replace(/[^0-9A-F]/g, '').replace(/^0+/, '');

async function api(body) {
  const headers = { 'X-Session-Token': sessionStorage.getItem('sessionToken'), 'Content-Type': 'application/json' };
  const res = body
    ? await fetch('/api/proxy', { method: 'POST', headers, body: JSON.stringify(body) })
    : await fetch('/api/proxy?action=portalRoster', { headers });
  return res.json();
}

function AttendanceEntry() {
  const { handleLogout } = useApp();
  const isMobile = useIsMobile();
  const [darkMode, toggleTheme] = useDarkMode();
  const [sidebarCollapsed, toggleSidebar] = useSidebarCollapse();

  const [students, setStudents] = useState([]);
  const [list, setList] = useState([]); // waiting for Save: { key, studentId, time, status }
  const [queue, setQueue] = useState([]); // waiting to upload
  const [search, setSearch] = useState('');
  const [pasted, setPasted] = useState('');
  const [status, setStatus] = useState('auto');
  const [time, setTime] = useState(''); // empty = now
  const [notify, setNotify] = useState(true);
  const [instant, setInstant] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [nfc, setNfc] = useState(false);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const stopScan = useRef(null);
  const onCard = useRef(() => {});
  const lastTap = useRef({});
  const queueRef = useRef([]);
  const busy = useRef(false);
  const retry = useRef(null);
  const storeKey = useRef('manualQueue');

  const say = (text, ok = false) => setMessages(m => [{ text, ok, id: Math.random() }, ...m].slice(0, 30));
  const fail = message => (message?.includes('Session') ? handleLogout() : say(message || 'Something went wrong'));

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const out = await api();
      if (out.success) setStudents(out.students);
      else fail(out.message);
    } catch {
      say('Could not reach the server');
    } finally {
      setLoading(false);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    load();
    setNfc('NDEFReader' in window);
    return () => stopScan.current?.abort();
  }, [load]);

  const byId = id => students.find(s => s.studentId === id);

  // Uploads run one at a time in the background, so tapping never waits for the server.
  // The queue is kept on the phone until the server confirms each entry.
  const updateQueue = next => {
    queueRef.current = next;
    setQueue(next);
    try { localStorage.setItem(storeKey.current, JSON.stringify(next)); } catch {}
  };

  const flush = async () => {
    clearTimeout(retry.current);
    if (busy.current || !queueRef.current.length) return;
    busy.current = true;
    let failed = false;
    try {
      const out = await api({ action: 'portalMarkAttendance', entries: queueRef.current.slice(0, 100) });
      if (out.success) {
        out.results.forEach(r => say(`${r.name || r.studentId}: ${r.saved ? `${r.status} saved` : r.note}`, r.saved));
        const done = new Set(out.results.map(r => r.key));
        updateQueue(queueRef.current.filter(e => !done.has(e.key)));
      } else {
        failed = true;
        fail(out.message);
      }
    } catch {
      failed = true;
      say('No connection. Will try again.');
    }
    busy.current = false;
    if (queueRef.current.length) retry.current = setTimeout(flush, failed ? 8000 : 0);
  };

  // The time is taken here, at the tap or when added to the list, not when uploaded
  const entry = studentId => ({
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    studentId,
    status,
    time: Math.floor((time ? new Date(time).getTime() : Date.now()) / 1000),
  });

  const upload = entries => {
    updateQueue([...queueRef.current, ...entries.map(e => ({ ...e, notify }))]);
    flush();
  };

  const add = ids => setList(l => [...l, ...[...new Set(ids)].filter(id => !l.some(e => e.studentId === id)).map(entry)]);
  const nextStatus = { auto: 'IN', IN: 'OUT', OUT: 'auto' };
  const clock = t => new Date(t * 1000).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' });

  useEffect(() => {
    storeKey.current = `manualQueue:${sessionStorage.getItem('username') || ''}`;
    try { updateQueue(JSON.parse(localStorage.getItem(storeKey.current)) || []); } catch {}
    flush();
    return () => clearTimeout(retry.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Kept in a ref so the NFC listener always uses the current settings
  onCard.current = serial => {
    // Ignore repeat reads while a card is still held against the phone
    if (Date.now() - lastTap.current[serial] < 3000) return;
    lastTap.current[serial] = Date.now();
    const student = students.find(s => cardKey(s.cardUID) && cardKey(s.cardUID) === cardKey(serial));
    if (!student) return say(`Card ${serial || '(no number)'} is not registered`);
    navigator.vibrate?.(100);
    const tap = entry(student.studentId);
    if (instant) upload([tap]);
    else setList(l => [...l, tap]);
    say(`${student.name} tapped ${clock(tap.time)}`, true);
  };

  const toggleScan = async () => {
    if (scanning) {
      stopScan.current?.abort();
      setScanning(false);
      return;
    }
    try {
      const reader = new window.NDEFReader();
      const controller = new AbortController();
      await reader.scan({ signal: controller.signal });
      reader.onreading = e => onCard.current(e.serialNumber);
      reader.onreadingerror = () => say('This card could not be read by the phone');
      stopScan.current = controller;
      setScanning(true);
    } catch (err) {
      say(`NFC did not start: ${err.message}. Turn on NFC and allow it for this site.`);
    }
  };

  // Accepts student IDs or card numbers, one per line or separated by commas
  const addPasted = () => {
    const values = pasted.split(/[\n,;]+/).map(v => v.trim()).filter(Boolean);
    const unknown = [];
    const ids = values.flatMap(v => {
      const match = students.find(s => s.studentId === v) || students.find(s => cardKey(s.cardUID) && cardKey(s.cardUID) === cardKey(v));
      if (!match) unknown.push(v);
      return match ? [match.studentId] : [];
    });
    add(ids);
    setPasted(unknown.join('\n'));
    say(`${ids.length} added${unknown.length ? `, ${unknown.length} not found (left in the box)` : ''}`, !unknown.length);
  };

  const q = search.trim().toLowerCase();
  const matches = q
    ? students.filter(s => [s.studentId, s.name, s.class, s.cardUID].some(v => v.toLowerCase().includes(q)))
    : [];
  const classes = [...new Set(students.map(s => s.class))].filter(Boolean).sort();

  const text = darkMode ? 'text-white' : 'text-gray-900';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const input = `w-full px-3 py-2 rounded-xl border text-sm bg-transparent ${text} ${darkMode ? 'border-white/10' : 'border-gray-200'}`;
  const button = 'px-4 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-40';
  const chip = on => `px-3 py-1.5 rounded-full text-xs font-bold ${on ? 'bg-sky-500 text-white' : `${muted} border border-gray-500/30`}`;

  return (
    <PageShell
      darkMode={darkMode} toggleTheme={toggleTheme} isMobile={isMobile}
      sidebarCollapsed={sidebarCollapsed} toggleSidebar={toggleSidebar}
      loading={loading} onRefresh={load}
    >
      <h1 className={`text-xl font-black mb-4 ${text}`}>Manual Attendance</h1>

      <Card darkMode={darkMode} className="p-4 mb-3 space-y-3">
        <div className="flex gap-2">
          {[['auto', 'Auto'], ['IN', 'IN'], ['OUT', 'OUT']].map(([value, label]) => (
            <button key={value} onClick={() => setStatus(value)} className={chip(status === value)}>{label}</button>
          ))}
        </div>
        <label className={`block text-xs ${muted}`}>
          Date and time (leave empty for now)
          <input type="datetime-local" value={time} onChange={e => setTime(e.target.value)} className={`${input} mt-1`} />
        </label>
        <label className={`flex items-center gap-2 text-sm ${text}`}>
          <input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)} />
          Alert parents (today only)
        </label>
      </Card>

      <Card darkMode={darkMode} className="p-4 mb-3 space-y-3">
        {nfc ? (
          <>
            <button onClick={toggleScan} disabled={loading} className={`${button} w-full ${scanning ? 'bg-rose-500' : 'bg-sky-500'}`}>
              <Nfc size={16} className="inline mr-2" />{scanning ? 'Stop scanning' : 'Scan cards with this phone'}
            </button>
            <label className={`flex items-center gap-2 text-sm ${text}`}>
              <input type="checkbox" checked={instant} onChange={e => setInstant(e.target.checked)} />
              Save each tap right away
            </label>
          </>
        ) : (
          <p className={`text-xs ${muted}`}>Card scanning needs Chrome on an Android phone with NFC.</p>
        )}

        <div className="relative">
          <Search size={14} className={`absolute left-3 top-3 ${muted}`} />
          <input className={`${input} pl-9`} placeholder="Search name, ID, class or card" value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        {matches.slice(0, 20).map(s => (
          <label key={s.studentId} className={`flex items-center gap-2 text-sm ${text}`}>
            <input type="checkbox" checked={list.some(e => e.studentId === s.studentId)}
              onChange={() => list.some(e => e.studentId === s.studentId) ? setList(list.filter(e => e.studentId !== s.studentId)) : add([s.studentId])} />
            {s.name} <span className={muted}>{s.studentId} · {s.class}</span>
          </label>
        ))}

        <div>
          <p className={`text-xs mb-2 ${muted}`}>Add a whole class</p>
          <div className="flex flex-wrap gap-2">
            {classes.map(c => (
              <button key={c} className={chip(false)} onClick={() => add(students.filter(s => s.class === c).map(s => s.studentId))}>{c}</button>
            ))}
          </div>
        </div>

        <textarea rows={3} className={input} placeholder="Or type student IDs / card numbers, one per line" value={pasted}
          onChange={e => setPasted(e.target.value)} />
        <button onClick={addPasted} disabled={!pasted.trim() || loading} className={`${button} bg-gray-500`}>Add to list</button>
      </Card>

      <Card darkMode={darkMode} className="p-4 mb-3 space-y-3">
        <p className={`text-sm font-black ${text}`}>List: {list.length}</p>
        {list.map(e => (
          <div key={e.key} className={`flex items-center gap-2 text-sm ${text}`}>
            <span className="flex-1 min-w-0 truncate">{byId(e.studentId)?.name || e.studentId}</span>
            <span className={`text-xs ${muted}`}>{clock(e.time)}</span>
            <button className={chip(true)} onClick={() => setList(list.map(x => x.key === e.key ? { ...x, status: nextStatus[x.status] } : x))}>
              {e.status === 'auto' ? 'Auto' : e.status}
            </button>
            <button aria-label="Remove" className={chip(false)} onClick={() => setList(list.filter(x => x.key !== e.key))}>✕</button>
          </div>
        ))}
        <div className="flex gap-2">
          <button onClick={() => { upload(list); setList([]); }} disabled={!list.length} className={`${button} bg-emerald-600`}>
            Save attendance
          </button>
          {!!list.length && <button onClick={() => setList([])} className={`${button} bg-gray-500`}>Clear</button>}
        </div>
        {!!queue.length && <p className="text-xs font-bold text-amber-500">Uploading {queue.length}… keep this page open</p>}
      </Card>

      <ul aria-live="polite" className="space-y-1">
        {messages.map(m => (
          <li key={m.id} className={`text-sm font-semibold ${m.ok ? 'text-emerald-500' : 'text-rose-500'}`}>{m.text}</li>
        ))}
      </ul>
    </PageShell>
  );
}

export default function AttendanceEntryPage() {
  return (
    <RouteGuard allowedRoles={['admin']}>
      <AttendanceEntry />
    </RouteGuard>
  );
}
