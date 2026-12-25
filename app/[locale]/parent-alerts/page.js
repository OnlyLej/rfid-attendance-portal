'use client';
import { useCallback, useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import { RouteGuard } from '../../_lib/RouteGuard';
import { useApp } from '../../_lib/AppContext';
import { useIsMobile, useDarkMode, useSidebarCollapse } from '../../_lib/usePageLayout';
import PageShell from '../../_components/PageShell';
import { Card, EmptyState, Skeleton } from '../../_components/ui';

const TABS = ['pending', 'approved', 'rejected', 'removed'];

async function api(options = {}, query = '') {
  const token = sessionStorage.getItem('sessionToken');
  const res = await fetch(`/api/proxy${query}`, {
    ...options,
    headers: { 'X-Session-Token': token, 'Content-Type': 'application/json' },
  });
  return res.json();
}

function ParentAlerts() {
  const { handleLogout } = useApp();
  const isMobile = useIsMobile();
  const [darkMode, toggleTheme] = useDarkMode();
  const [sidebarCollapsed, toggleSidebar] = useSidebarCollapse();

  const [links, setLinks] = useState([]);
  const [tab, setTab] = useState('pending');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const [error, setError] = useState('');

  const fail = useCallback((message) => {
    if (message?.includes('Session')) handleLogout();
    else setError(message || 'Something went wrong');
  }, [handleLogout]);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api({}, '?action=getParentLinks');
      if (data.success) setLinks(data.links);
      else fail(data.message);
    } catch {
      setError('Could not reach the server');
    } finally {
      setLoading(false);
    }
  }, [fail]);

  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const review = async (link, decision) => {
    const who = link.name || link.studentId;
    if (!window.confirm(`Set ${who} (code ${link.code}) to "${decision}"?`)) return;
    setSaving(link.row);
    setError('');
    try {
      const data = await api({
        method: 'POST',
        body: JSON.stringify({ action: 'reviewParentLink', row: link.row, code: link.code, decision }),
      });
      if (!data.success) fail(data.message);
      await load();
    } catch {
      setError('Could not reach the server');
    } finally {
      setSaving(null);
    }
  };

  const q = search.trim().toLowerCase();
  const shown = links.filter(l => l.status === tab &&
    (!q || [l.code, l.studentId, l.name, l.class].some(v => (v || '').toLowerCase().includes(q))));

  const text = darkMode ? 'text-white' : 'text-gray-900';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const button = 'px-3 py-2 rounded-xl text-xs font-bold text-white disabled:opacity-40';

  return (
    <PageShell
      darkMode={darkMode} toggleTheme={toggleTheme} isMobile={isMobile}
      sidebarCollapsed={sidebarCollapsed} toggleSidebar={toggleSidebar}
      loading={loading} onRefresh={load}
    >
      <h1 className={`text-xl font-black mb-1 ${text}`}>Parent Alerts</h1>
      <p className={`text-sm mb-4 ${muted}`}>Check the parent&apos;s identity and code before approving.</p>

      <input
        value={search} onChange={e => setSearch(e.target.value)}
        placeholder="Search code, ID, name or class"
        className={`w-full max-w-sm mb-3 px-3 py-2 rounded-xl border text-sm bg-transparent ${text} ${darkMode ? 'border-white/10' : 'border-gray-200'}`}
      />
      <div className="flex gap-2 mb-4 flex-wrap">
        {TABS.map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize ${tab === t ? 'bg-sky-500 text-white' : muted}`}>
            {t} ({links.filter(l => l.status === t).length})
          </button>
        ))}
      </div>

      {error && <p className="mb-3 text-sm font-semibold text-rose-500">{error}</p>}

      {loading && !links.length ? (
        <Skeleton darkMode={darkMode} className="h-24 w-full" />
      ) : !shown.length ? (
        <EmptyState darkMode={darkMode} icon={BellRing} title={`No ${tab} requests`} />
      ) : (
        <div className="space-y-2">
          {shown.map(l => (
            <Card key={l.row} darkMode={darkMode} className="p-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="min-w-0">
                  <p className={`text-sm font-black ${text}`}>{l.name || 'No student has this ID'}</p>
                  <p className={`text-xs ${muted}`}>{l.studentId}{l.class ? ` · ${l.class}` : ''}</p>
                  <p className={`text-xs ${muted}`}>
                    Code <b className={text}>{l.code}</b> · {l.createdAt} · Messenger …{l.psidLast4}
                  </p>
                </div>
                <div className="flex gap-2">
                  {l.status === 'pending' && (
                    <>
                      <button disabled={saving !== null || !l.name} onClick={() => review(l, 'approved')} className={`${button} bg-emerald-600`}>Approve</button>
                      <button disabled={saving !== null} onClick={() => review(l, 'rejected')} className={`${button} bg-rose-600`}>Reject</button>
                    </>
                  )}
                  {l.status === 'approved' && (
                    <button disabled={saving !== null} onClick={() => review(l, 'removed')} className={`${button} bg-rose-600`}>Remove</button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageShell>
  );
}

export default function ParentAlertsPage() {
  return (
    <RouteGuard allowedRoles={['teacher', 'admin']}>
      <ParentAlerts />
    </RouteGuard>
  );
}
