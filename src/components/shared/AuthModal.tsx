import React, { useState } from 'react';
import {
  GraduationCap,
  Key,
  ShieldCheck,
  SignIn,
  UserPlus,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type { Role } from '../../types/simprestasi';
import { AlmetPhotoUploadField } from './AlmetPhotoUploadField';

export const AuthModal: React.FC = () => {
  const {
    db,
    authModalOpen,
    closeAuthModal,
    loginWithCredentials,
    registerStudent,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loginRole, setLoginRole] = useState<Exclude<Role, 'guest'>>('mahasiswa');
  const [identifier, setIdentifier] = useState('raka.pratama');
  const [password, setPassword] = useState('pilkom123');

  // Register state
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regNim, setRegNim] = useState('');
  const [regAngkatan, setRegAngkatan] = useState('2024');
  const [regEmail, setRegEmail] = useState('');
  const [regInterests, setRegInterests] = useState('Web Development, UI/UX');
  const [regPhotoUrl, setRegPhotoUrl] = useState<string | undefined>(undefined);
  const [regPassword, setRegPassword] = useState('pilkom123');

  if (!authModalOpen) return null;

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loginWithCredentials(identifier, password, loginRole);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regUsername.trim() || !regNim.trim() || !regEmail.trim()) return;
    registerStudent({
      name: regName.trim(),
      username: regUsername.trim().toLowerCase().replace(/^@/, ''),
      nim: regNim.trim(),
      angkatan: regAngkatan,
      email: regEmail.trim(),
      bio: `Mahasiswa Pendidikan Ilmu Komputer angkatan ${regAngkatan} Universitas Pendidikan Indonesia.`,
      interests: regInterests
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      photoUrl: regPhotoUrl,
      password: regPassword || 'pilkom123',
    });
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-gradient-to-r from-[#072B82] to-[#0B46C6] px-6 py-4 text-white">
          <div className="flex items-center gap-2.5">
            <GraduationCap size={22} weight="fill" className="text-[#2DD4BF]" aria-hidden="true" />
            <div>
              <h2 id="auth-modal-title" className="text-base font-extrabold">
                {mode === 'login' ? 'Masuk SIMPRESTASI PILKOM' : 'Buat Akun Mahasiswa PILKOM'}
              </h2>
              <p className="text-[11px] text-blue-100">CSE Champions • FPMIPA UPI</p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label="Tutup jendela login"
            className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-6">
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-lg py-2 transition-all ${
                mode === 'login' ? 'bg-white text-[#0B46C6] shadow-xs' : 'text-slate-600'
              }`}
            >
              Login Akun
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`rounded-lg py-2 transition-all ${
                mode === 'register' ? 'bg-white text-[#0B46C6] shadow-xs' : 'text-slate-600'
              }`}
            >
              Daftar Mahasiswa Baru
            </button>
          </div>

          {mode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Masuk Sebagai
                </span>
                <div className="grid grid-cols-3 gap-2 text-xs font-semibold">
                  {(
                    [
                      { id: 'mahasiswa', label: 'Mahasiswa' },
                      { id: 'dosen', label: 'Dosbim' },
                      { id: 'admin', label: 'Admin Prodi' },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setLoginRole(item.id);
                        if (item.id === 'mahasiswa') {
                          setIdentifier('raka.pratama');
                          setPassword('pilkom123');
                        } else if (item.id === 'dosen') {
                          setIdentifier(db.lecturers[12]?.email ?? 'yogiprasetyo@upi.edu');
                          setPassword('dosen123');
                        } else {
                          setIdentifier('admin.pilkom@upi.edu');
                          setPassword('admin123');
                        }
                      }}
                      className={`rounded-xl border py-2 transition-all ${
                        loginRole === item.id
                          ? 'border-[#0B46C6] bg-blue-50 text-[#0B46C6]'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-identifier"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  {loginRole === 'mahasiswa'
                    ? 'Username / NIM / Email UPI'
                    : loginRole === 'dosen'
                      ? 'Email / Nama / NIP Dosen PILKOM'
                      : 'Email Admin Prodi'}
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1 block text-xs font-semibold text-slate-700"
                >
                  Kata Sandi
                </label>
                <input
                  id="login-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>

              <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3 text-[11px] text-slate-600">
                <p className="flex items-center gap-1 font-bold text-[#0B46C6]">
                  <Key size={13} aria-hidden="true" />
                  Kredensial Demo Cepat:
                </p>
                {loginRole === 'mahasiswa' ? (
                  <p className="mt-0.5">
                    Username: <code>raka.pratama</code> / <code>nadia.putri</code> /{' '}
                    <code>farhan.hakim</code> • Sandi: <code>pilkom123</code>
                  </p>
                ) : (
                  <p className="mt-0.5">
                    Otomatis terisi untuk akun demo {loginRole === 'dosen' ? 'Dosen PILKOM' : 'Admin Prodi'}.
                  </p>
                )}
              </div>

              <AlmetPhotoUploadField
                photoUrl={regPhotoUrl}
                studentName={regName || 'Mahasiswa Baru'}
                angkatan={regAngkatan}
                onChange={setRegPhotoUrl}
                compact
              />

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B46C6] py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#072B82]"
              >
                <SignIn size={18} aria-hidden="true" />
                Masuk Sekarang
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-name" className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Lengkap *
                  </label>
                  <input
                    id="reg-name"
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Contoh: Daffa Ramadhan"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="reg-nim" className="mb-1 block text-xs font-semibold text-slate-700">
                    NIM UPI *
                  </label>
                  <input
                    id="reg-nim"
                    type="text"
                    required
                    value={regNim}
                    onChange={(e) => setRegNim(e.target.value)}
                    placeholder="2405123"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-username" className="mb-1 block text-xs font-semibold text-slate-700">
                    Username (untuk tag tim) *
                  </label>
                  <input
                    id="reg-username"
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="daffa.ramadhan"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label htmlFor="reg-angkatan" className="mb-1 block text-xs font-semibold text-slate-700">
                    Angkatan
                  </label>
                  <select
                    id="reg-angkatan"
                    value={regAngkatan}
                    onChange={(e) => setRegAngkatan(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                  >
                    {['2021', '2022', '2023', '2024', '2025', '2026'].map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="mb-1 block text-xs font-semibold text-slate-700">
                  Email UPI *
                </label>
                <input
                  id="reg-email"
                  type="email"
                  required
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  placeholder="nama@upi.edu"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label htmlFor="reg-interests" className="mb-1 block text-xs font-semibold text-slate-700">
                  Minat Bidang Lomba
                </label>
                <input
                  id="reg-interests"
                  type="text"
                  value={regInterests}
                  onChange={(e) => setRegInterests(e.target.value)}
                  placeholder="AI, UI/UX, Web Dev"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label htmlFor="reg-pass" className="mb-1 block text-xs font-semibold text-slate-700">
                  Kata Sandi
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  required
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>

              <AlmetPhotoUploadField
                photoUrl={regPhotoUrl}
                studentName={regName || 'Mahasiswa Baru'}
                angkatan={regAngkatan}
                onChange={setRegPhotoUrl}
                compact
              />

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0B46C6] py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#072B82]"
              >
                <UserPlus size={18} aria-hidden="true" />
                Aktifkan Akun &amp; Portofolio
              </button>
              <p className="flex items-center justify-center gap-1 text-[11px] text-slate-500">
                <ShieldCheck size={13} className="text-emerald-600" aria-hidden="true" />
                Nama &amp; NIM otomatis terisi pada semua pengajuan lomba.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
