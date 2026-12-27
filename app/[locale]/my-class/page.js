'use client';
import { useState } from 'react';
import { RouteGuard } from '../../_lib/RouteGuard';
import { useApp } from '../../_lib/AppContext';
import { useIsMobile, useDarkMode, useSidebarCollapse } from '../../_lib/usePageLayout';
import PageShell from '../../_components/PageShell';
import StudentsAdmin from '../../_components/StudentsAdmin';

function MyClass() {
  const { handleLogout, fetchData, loading } = useApp();
  const isMobile = useIsMobile();
  const [darkMode, toggleTheme] = useDarkMode();
  const [sidebarCollapsed, toggleSidebar] = useSidebarCollapse();
  const [version, setVersion] = useState(0);

  const text = darkMode ? 'text-white' : 'text-gray-900';
  const muted = darkMode ? 'text-gray-400' : 'text-gray-500';
  const input = `w-full px-3 py-2 rounded-xl border text-sm bg-transparent ${text} ${darkMode ? 'border-white/10' : 'border-gray-200'}`;
  const chip = on => `px-3 py-1.5 rounded-full text-xs font-bold ${on ? 'bg-sky-500 text-white' : `${muted} border border-gray-500/30`}`;

  return (
    <PageShell
      darkMode={darkMode} toggleTheme={toggleTheme} isMobile={isMobile}
      sidebarCollapsed={sidebarCollapsed} toggleSidebar={toggleSidebar}
      loading={loading} onRefresh={() => setVersion(v => v + 1)}
    >
      <h1 className={`text-xl font-black mb-4 ${text}`}>My Class</h1>
      <StudentsAdmin key={version} darkMode={darkMode} input={input} chip={chip}
        onSessionError={handleLogout} onSaved={fetchData} />
    </PageShell>
  );
}

export default function MyClassPage() {
  return (
    <RouteGuard allowedRoles={['teacher']}>
      <MyClass />
    </RouteGuard>
  );
}
