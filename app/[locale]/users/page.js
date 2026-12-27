'use client';
import { useCallback, useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { RouteGuard } from '../../_lib/RouteGuard';
import { useApp } from '../../_lib/AppContext';
import { useIsMobile, useDarkMode, useSidebarCollapse } from '../../_lib/usePageLayout';
import PageShell from '../../_components/PageShell';
import { Card, EmptyState, Skeleton } from '../../_components/ui';
import DeleteData from '../../_components/DeleteData';
import StudentsAdmin from '../../_components/StudentsAdmin';

const BLANK = { username: '', fullName: '', password: '', userType: 'parent', studentIds: [], assignedClasses: [], advisoryClasses: [] };

async function api(body) {
  const headers = { 'X-Session-Token': sessionStorage.getItem('sessionToken'), 'Content-Type': 'application/json' };
  const res = body
    ? await fetch('/api/proxy', { method: 'POST', headers, body: JSON.stringify(body) })
    : await fetch('/api/proxy?action=portalGetUsers', { headers });
  return res.json();
}

function UsersAdmin() {
  const { handleLogout } = useApp();
  const isMobile = useIsMobile();
  const [darkMode, toggleTheme] = useDarkMode();
  const [sidebarCollapsed, toggleSidebar] = useSidebarCollapse();

  const [data, setData] = useState({ users: [], students: [], classes: [], messengers: [] });
  const [tab, setTab] = useState('users');
  const [form, setForm] = useState(null); // null = closed
  const [isNew, setIsNew] = useState(true);
  const [search, setSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fail = useCallback((message) => {
    if (message?.includes('Session')) handleLogout();
    else setError(message || 'Something went wrong');
  }, [handleLogout]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const out = await api();
      if (out.success) setData(out);
      else fail(out.message);
    } catch {
      setError('Could not reach the server');
    } finally {
      setLoading(false);
    }
  }, [fail]);

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const send = async (body) => {
    setSaving(true);
    setError('');
    try {
      const out = await api(body);
      if (!out.success) return fail(out.message);
      setForm(null);
      await load();
    } catch {
      setError('Could not reach the server');
    } finally {
      setSaving(false);
    }
  };

  const open = (user) => {
    setError('');
    setStudentSearch('');
    setIsNew(!user);
    setForm(user ? { ...BLANK, ...user, username: String(user.username), password: '' } : BLANK);
  };

  const submit = (e) => {
    e.preventDefault();
    const user = {
      ...form,
      studentIds: form.userType === 'parent' ? form.studentIds : [],
      assignedClasses: form.userType === 'teacher' ? form.assignedClasses : [],
      advisoryClasses: form.userType === 'teacher' ? form.advisoryClasses : [],
    };
    if (!user.password) delete user.password;
    send({ action: 'portalSaveUser', isNew, user });
  };

  const remove = (user) => {
    if (window.confirm(`Delete ${user.fullName} (${user.username})? This cannot be undone.`)) {
      send({ action: 'portalDeleteUser', username: user.username });
    }
  };

  const toggle = (key, value) => setForm(f => ({
    ...f, [key]: f[key].includes(value) ? f[key].filter(v => v !== value) : [...f[key], value],
  }));

  const has = (values, q) => values.some(v => String(v || '').toLowerCase().includes(q.trim().toLowerCase()));
  const shown = data.users.filter(u => has([u.username, u.fullName, u.userType], search));
  const matches = studentSearch.trim()
    ? data.students.filter(s => has([s.studentId, s.name, s.class], studentSearch)).slice(0, 20)
    : [];

  const text = darkMode ? 'text-white' : 'text-gray-900';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const input = `w-full px-3 py-2 rounded-xl border text-sm bg-transparent ${text} ${darkMode ? 'border-white/10' : 'border-gray-200'}`;
  const button = 'px-3 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-40';
  const chip = (on) => `px-3 py-1.5 rounded-full text-xs font-bold ${on ? 'bg-sky-500 text-white' : `${muted} border border-gray-500/30`}`;

  return (
    <PageShell
      darkMode={darkMode} toggleTheme={toggleTheme} isMobile={isMobile}
      sidebarCollapsed={sidebarCollapsed} toggleSidebar={toggleSidebar}
      loading={loading} onRefresh={load}
    >
      <div className="flex items-center justify-between gap-3 mb-4">
        <h1 className={`text-xl font-black ${text}`}>Users</h1>
        {tab === 'users' && <button onClick={() => open(null)} className={`${button} bg-sky-500`}>New user</button>}
      </div>
      <div className="flex gap-2 mb-4">
        <button onClick={() => setTab('users')} className={chip(tab === 'users')}>Accounts</button>
        <button onClick={() => { setForm(null); setTab('students'); }} className={chip(tab === 'students')}>Students</button>
        <button onClick={() => { setForm(null); setTab('delete'); }} className={chip(tab === 'delete')}>Delete data</button>
      </div>
      {error && <p className="mb-3 text-sm font-semibold text-rose-500">{error}</p>}

      {tab === 'students' && (
        <StudentsAdmin darkMode={darkMode} input={input} chip={chip} onSessionError={handleLogout} onSaved={load} />
      )}

      {tab === 'delete' && (
        <DeleteData data={data} darkMode={darkMode} input={input} chip={chip} saving={saving}
          onDelete={(type, id) => send({ action: 'portalDeleteData', type, id })} />
      )}

      {tab === 'users' && form && (
        <Card darkMode={darkMode} className="p-4 mb-4">
          <form onSubmit={submit} className="space-y-3">
            <p className={`text-sm font-black ${text}`}>{isNew ? 'New user' : `Edit ${form.username}`}</p>
            <input required className={input} placeholder="Full name" value={form.fullName}
              onChange={e => setForm({ ...form, fullName: e.target.value })} />
            {isNew && (
              <input required minLength={2} className={input} placeholder="Username" autoCapitalize="off" value={form.username}
                onChange={e => setForm({ ...form, username: e.target.value.trim() })} />
            )}
            <input required={isNew} minLength={8} type="password" autoComplete="new-password" className={input}
              placeholder={isNew ? 'Password (min 8)' : 'New password (blank = keep)'} value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })} />
            <div className="flex gap-2">
              {['parent', 'teacher'].map(r => (
                <button type="button" key={r} className={`${chip(form.userType === r)} capitalize`}
                  onClick={() => setForm({ ...form, userType: r })}>{r}</button>
              ))}
            </div>

            {form.userType === 'teacher' ? (
              <div className="space-y-3">
                <div>
                  <p className={`text-xs mb-2 ${muted}`}>Can view logs of (none = all)</p>
                  <div className="flex flex-wrap gap-2">
                    {data.classes.map(c => (
                      <button type="button" key={c} className={chip(form.assignedClasses.includes(c))}
                        onClick={() => toggle('assignedClasses', c)}>{c}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className={`text-xs mb-2 ${muted}`}>Adviser of (can add and edit these students)</p>
                  <div className="flex flex-wrap gap-2">
                    {data.classes.map(c => (
                      <button type="button" key={c} className={chip(form.advisoryClasses.includes(c))}
                        onClick={() => toggle('advisoryClasses', c)}>{c}</button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  {form.studentIds.map(id => (
                    <button type="button" key={id} className={chip(true)} onClick={() => toggle('studentIds', id)}>
                      {data.students.find(s => s.studentId === id)?.name || id} ✕
                    </button>
                  ))}
                </div>
                <input className={input} placeholder="Search students to link" value={studentSearch}
                  onChange={e => setStudentSearch(e.target.value)} />
                {matches.map(s => (
                  <label key={s.studentId} className={`flex items-center gap-2 text-sm ${text}`}>
                    <input type="checkbox" checked={form.studentIds.includes(s.studentId)}
                      onChange={() => toggle('studentIds', s.studentId)} />
                    {s.name} <span className={muted}>{s.studentId} · {s.class}</span>
                  </label>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              <button disabled={saving} className={`${button} bg-emerald-600`}>{saving ? 'Saving…' : 'Save'}</button>
              <button type="button" className={`${button} bg-gray-500`} onClick={() => setForm(null)}>Cancel</button>
            </div>
          </form>
        </Card>
      )}

      {tab === 'users' && (<>
      <input className={`${input} max-w-sm mb-3`} placeholder="Search users" value={search} onChange={e => setSearch(e.target.value)} />

      {loading && !data.users.length ? (
        <Skeleton darkMode={darkMode} className="h-24 w-full" />
      ) : !shown.length ? (
        <EmptyState darkMode={darkMode} icon={Users} title="No users found" />
      ) : (
        <div className="space-y-2">
          {shown.map(u => (
            <Card key={u.username} darkMode={darkMode} className="p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className={`text-sm font-black truncate ${text}`}>{u.fullName}</p>
                  <p className={`text-xs truncate ${muted}`}>{u.username} · {u.userType}</p>
                </div>
                {u.userType !== 'admin' && (
                  <div className="flex gap-2 flex-shrink-0">
                    <button disabled={saving} onClick={() => open(u)} className={`${button} bg-sky-500`}>Edit</button>
                    <button disabled={saving} onClick={() => remove(u)} className={`${button} bg-rose-600`}>Delete</button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
      </>)}
    </PageShell>
  );
}

export default function UsersPage() {
  return (
    <RouteGuard allowedRoles={['admin']}>
      <UsersAdmin />
    </RouteGuard>
  );
}
