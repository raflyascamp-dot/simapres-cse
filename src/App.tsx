import React, { Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { GuestPortal } from './components/guest/GuestPortal';
import { TopNavBar } from './components/layout/TopNavBar';
import { AchievementDetailModal } from './components/shared/AchievementDetailModal';
import { AuthModal } from './components/shared/AuthModal';
import { ToastContainer } from './components/shared/StatusBadge';
import { StudentPortfolioModal } from './components/shared/StudentPortfolioModal';

const MahasiswaDashboard = lazy(() =>
  import('./components/mahasiswa/MahasiswaDashboard').then((m) => ({
    default: m.MahasiswaDashboard,
  }))
);
const DosenDashboard = lazy(() =>
  import('./components/dosen/DosenDashboard').then((m) => ({
    default: m.DosenDashboard,
  }))
);
const AdminDashboard = lazy(() =>
  import('./components/admin/AdminDashboard').then((m) => ({
    default: m.AdminDashboard,
  }))
);

const DashboardFallback: React.FC = () => (
  <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
    <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm font-semibold text-slate-500">
      Memuat ruang kerja SIMPRESTASI PILKOM...
    </div>
  </div>
);

const AppWorkspace: React.FC = () => {
  const { role } = useApp();

  const handleNavigateGuestSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] text-slate-900">
      <TopNavBar onNavigateGuestSection={handleNavigateGuestSection} />

      <div className="flex-1">
        {role === 'guest' && <GuestPortal />}
        {role !== 'guest' && (
          <Suspense fallback={<DashboardFallback />}>
            {role === 'mahasiswa' && <MahasiswaDashboard />}
            {role === 'dosen' && <DosenDashboard />}
            {role === 'admin' && <AdminDashboard />}
          </Suspense>
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500">
        <p className="font-bold text-slate-700">
          SIMPRESTASI PILKOM (CSE Champions) — Program Studi Pendidikan Ilmu Komputer
        </p>
        <p className="mt-1">
          Fakultas Pendidikan Matematika dan Ilmu Pengetahuan Alam • Universitas Pendidikan Indonesia
        </p>
      </footer>

      {/* Global Overlays */}
      <AchievementDetailModal />
      <StudentPortfolioModal />
      <AuthModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppWorkspace />
    </AppProvider>
  );
}

export default App;
