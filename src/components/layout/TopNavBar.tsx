import React, { useState } from 'react';
import {
  ArrowsClockwise,
  ChalkboardTeacher,
  Eye,
  GraduationCap,
  List,
  ShieldCheck,
  SignIn,
  SignOut,
  Student,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type { Role } from '../../types/simprestasi';
import { CustomSelect } from '../shared/CustomSelect';

interface TopNavBarProps {
  onNavigateGuestSection?: (sectionId: string) => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({ onNavigateGuestSection }) => {
  const {
    db,
    role,
    currentStudent,
    currentLecturerId,
    setRole,
    setCurrentStudentId,
    setCurrentLecturerId,
    openAuthModal,
    logout,
    resetDemoData,
    openPortfolio,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const roles: { id: Role; label: string; icon: React.ReactNode }[] = [
    { id: 'guest', label: 'Guest', icon: <Eye size={15} aria-hidden="true" /> },
    { id: 'mahasiswa', label: 'Mahasiswa', icon: <Student size={15} aria-hidden="true" /> },
    {
      id: 'dosen',
      label: 'Dosbim',
      icon: <ChalkboardTeacher size={15} aria-hidden="true" />,
    },
    { id: 'admin', label: 'Admin Prodi', icon: <ShieldCheck size={15} aria-hidden="true" /> },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      {/* Top thin campus accent bar */}
      <div className="flex h-1 w-full">
        <div className="w-2/3 bg-gradient-to-r from-[#072B82] via-[#0B46C6] to-[#2DD4BF]" />
        <div className="w-1/3 bg-[#BE123C]" />
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
        {/* Brand: Logo Only (Clean) */}
        <div className="flex shrink-0 items-center">
          <button
            type="button"
            onClick={() => {
              setRole('guest');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Beranda SIMPRESTASI PILKOM — CSE UPI"
            className="flex items-center rounded-full transition-transform hover:scale-105"
          >
            <img
              src="/cse-logo.png"
              alt="CSE Computer Science Education"
              className="h-10 w-10 rounded-full shadow-xs sm:h-11 sm:w-11"
            />
          </button>
        </div>

        {/* Guest quick section links on desktop */}
        {role === 'guest' && onNavigateGuestSection && (
          <nav aria-label="Navigasi publik" className="hidden items-center gap-1 lg:flex">
            {[
              { id: 'hall-of-fame', label: 'Hall of Fame' },
              { id: 'direktori-mahasiswa', label: 'Portofolio' },
              { id: 'info-lomba', label: 'Info Lomba' },
            ].map((nav) => (
              <button
                key={nav.id}
                type="button"
                onClick={() => onNavigateGuestSection(nav.id)}
                className="whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0B46C6]"
              >
                {nav.label}
              </button>
            ))}
          </nav>
        )}

        {/* Right Controls: Quick Role Switcher + Account Selector + Auth */}
        <div className="hidden items-center gap-1.5 lg:flex">
          {/* Quick Role Switcher */}
          <div
            className="flex shrink-0 items-center rounded-xl border border-slate-200 bg-[#F4F7FC] p-1"
            role="group"
            aria-label="Quick Role Switcher Demo"
          >
            <span className="hidden px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 xl:inline">
              Demo:
            </span>
            {roles.map((r) => {
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all ${
                    active
                      ? 'bg-[#0B46C6] text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r.icon}
                  {r.label}
                </button>
              );
            })}
          </div>

          {/* Active Persona Switcher for Mahasiswa / Dosbim */}
          {role === 'mahasiswa' && (
            <div className="flex items-center gap-1.5">
              <label htmlFor="demo-student-switch" className="sr-only">
                Pilih Akun Mahasiswa Demo
              </label>
              <div className="w-[148px] xl:w-[172px]">
                <CustomSelect
                  id="demo-student-switch"
                  ariaLabel="Pilih Akun Mahasiswa Demo"
                  size="sm"
                  surface="white"
                  align="right"
                  menuMinWidth={230}
                  value={currentStudent.id}
                  onChange={setCurrentStudentId}
                  options={db.students.map((s) => ({
                    value: s.id,
                    label: `@${s.username} (${s.nim})`,
                  }))}
                />
              </div>
              <button
                type="button"
                onClick={() => openPortfolio(currentStudent.id)}
                title="Lihat Portofolio Saya"
                className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#0B46C6] hover:bg-blue-100"
              >
                <GraduationCap size={15} aria-hidden="true" />
                Portofolio
              </button>
            </div>
          )}

          {role === 'dosen' && (
            <div>
              <label htmlFor="demo-lecturer-switch" className="sr-only">
                Pilih Akun Dosen Pembimbing Demo
              </label>
              <div className="w-[170px] xl:w-[210px]">
                <CustomSelect
                  id="demo-lecturer-switch"
                  ariaLabel="Pilih Akun Dosen Pembimbing Demo"
                  size="sm"
                  surface="white"
                  align="right"
                  menuMinWidth={290}
                  value={currentLecturerId}
                  onChange={setCurrentLecturerId}
                  options={[
                    { value: 'all', label: 'Semua Dosen PILKOM (Mode Review)' },
                    ...db.lecturers.map((l) => ({ value: l.id, label: l.name })),
                  ]}
                />
              </div>
            </div>
          )}

          {/* Reset Demo */}
          <button
            type="button"
            onClick={resetDemoData}
            title="Reset data demo ke kondisi awal"
            aria-label="Reset data demo"
            className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-500 hover:bg-slate-50 hover:text-slate-900"
          >
            <ArrowsClockwise size={16} />
          </button>

          {/* Login / Logout */}
          {role === 'guest' ? (
            <button
              type="button"
              onClick={openAuthModal}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0B46C6] px-3 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#072B82]"
            >
              <SignIn size={16} aria-hidden="true" />
              Login / Daftar
            </button>
          ) : (
            <button
              type="button"
              onClick={logout}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-bold text-[#BE123C] hover:bg-rose-100"
            >
              <SignOut size={15} aria-hidden="true" />
              Logout
            </button>
          )}
        </div>

        {/* Mobile & Tablet menu trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((v) => !v)}
          aria-label="Buka menu navigasi"
          className="rounded-xl border border-slate-200 p-2 text-slate-700 lg:hidden"
        >
          {mobileMenuOpen ? <X size={20} /> : <List size={20} />}
        </button>
      </div>

      {/* Mobile & Tablet Dropdown Drawer */}
      {mobileMenuOpen && (
        <div className="space-y-3 border-t border-slate-200 bg-white px-4 py-4 lg:hidden">
          <div>
            <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Quick Role Switcher (Demo)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {roles.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    setRole(r.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                    role === r.id
                      ? 'border-[#0B46C6] bg-[#0B46C6] text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  {r.icon}
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          {role === 'mahasiswa' && (
            <div className="space-y-2">
              <label htmlFor="mobile-student-switch" className="block text-xs font-semibold text-slate-600">
                Akun Mahasiswa Aktif
              </label>
              <CustomSelect
                id="mobile-student-switch"
                ariaLabel="Akun Mahasiswa Aktif"
                size="sm"
                surface="soft"
                value={currentStudent.id}
                onChange={setCurrentStudentId}
                options={db.students.map((s) => ({
                  value: s.id,
                  label: `${s.name} (@${s.username})`,
                }))}
              />
            </div>
          )}

          {role === 'dosen' && (
            <div className="space-y-2">
              <label htmlFor="mobile-lecturer-switch" className="block text-xs font-semibold text-slate-600">
                Akun Dosen Pembimbing Aktif
              </label>
              <CustomSelect
                id="mobile-lecturer-switch"
                ariaLabel="Akun Dosen Pembimbing Aktif"
                size="sm"
                surface="soft"
                value={currentLecturerId}
                onChange={setCurrentLecturerId}
                options={[
                  { value: 'all', label: 'Semua Dosen PILKOM (Mode Review)' },
                  ...db.lecturers.map((l) => ({ value: l.id, label: l.name })),
                ]}
              />
            </div>
          )}

          <div className="flex gap-2 pt-1">
            {role === 'guest' ? (
              <button
                type="button"
                onClick={() => {
                  openAuthModal();
                  setMobileMenuOpen(false);
                }}
                className="flex-1 rounded-xl bg-[#0B46C6] py-2.5 text-xs font-bold text-white"
              >
                Login / Daftar Mahasiswa
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="flex-1 rounded-xl bg-rose-50 py-2.5 text-xs font-bold text-[#BE123C]"
              >
                Logout ke Guest
              </button>
            )}
            <button
              type="button"
              onClick={resetDemoData}
              className="rounded-xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-700"
            >
              Reset Demo
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
