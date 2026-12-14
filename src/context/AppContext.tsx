import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_DATABASE, SEED_VERSION } from '../data/seedData';
import type {
  Achievement,
  CompetitionInfo,
  Delegation,
  Lecturer,
  MemberConfirmationStatus,
  Role,
  SimprestasiDatabase,
  SksRecognition,
  StudentAccount,
  VerificationStatus,
} from '../types/simprestasi';

const STORAGE_KEY = 'simprestasi_pilkom_db_v5';
const SESSION_KEY = 'simprestasi_pilkom_session_v4';
const SEED_VERSION_KEY = 'simprestasi_pilkom_seed_version_v5';

interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: 'success' | 'info' | 'warning' | 'error';
}

interface SessionState {
  role: Role;
  studentId: string;
  lecturerId: string; // 'all' or specific lecturer id
}

interface AppContextValue {
  db: SimprestasiDatabase;
  role: Role;
  currentStudent: StudentAccount;
  currentLecturerId: string;
  currentLecturer: Lecturer | null;
  portfolioStudentId: string | null;
  selectedAchievementId: string | null;
  authModalOpen: boolean;
  prefilledCompetitionId: string | null;
  toasts: ToastItem[];
  setRole: (role: Role) => void;
  setCurrentStudentId: (studentId: string) => void;
  setCurrentLecturerId: (lecturerId: string) => void;
  openPortfolio: (studentId: string) => void;
  closePortfolio: () => void;
  openAchievementDetail: (achievementId: string) => void;
  closeAchievementDetail: () => void;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  setPrefilledCompetitionId: (compId: string | null) => void;
  loginWithCredentials: (identifier: string, password: string, targetRole: Role) => boolean;
  registerStudent: (payload: Omit<StudentAccount, 'id' | 'avatarGradient'>) => boolean;
  logout: () => void;
  pushToast: (title: string, description?: string, tone?: ToastItem['tone']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;

  // Delegations CRUD & workflow
  addDelegation: (
    payload: Omit<Delegation, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ) => Delegation;
  updateDelegation: (id: string, patch: Partial<Delegation>) => void;
  deleteDelegation: (id: string) => void;
  verifyDelegation: (
    id: string,
    status: Exclude<VerificationStatus, 'Menunggu Validasi'>,
    verifiedBy: string,
    revisionNote?: string
  ) => void;
  respondDelegationTag: (
    delegationId: string,
    studentId: string,
    decision: Exclude<MemberConfirmationStatus, 'Menunggu Konfirmasi'>
  ) => void;

  // Achievements CRUD & workflow
  addAchievement: (
    payload: Omit<Achievement, 'id' | 'status' | 'createdAt'>
  ) => Achievement;
  updateAchievement: (id: string, patch: Partial<Achievement>) => void;
  deleteAchievement: (id: string) => void;
  verifyAchievement: (
    id: string,
    status: Exclude<VerificationStatus, 'Menunggu Validasi'>,
    verifiedBy: string,
    revisionNote?: string
  ) => void;
  respondAchievementTag: (
    achievementId: string,
    studentId: string,
    decision: Exclude<MemberConfirmationStatus, 'Menunggu Konfirmasi'>
  ) => void;

  // SKS Recognitions CRUD & workflow
  addRecognition: (
    payload: Omit<SksRecognition, 'id' | 'status' | 'createdAt' | 'updatedAt'>
  ) => SksRecognition;
  updateRecognition: (id: string, patch: Partial<SksRecognition>) => void;
  deleteRecognition: (id: string) => void;
  reviewRecognitionAdvisor: (
    id: string,
    approved: boolean,
    advisorNote: string
  ) => void;
  reviewRecognitionAdmin: (
    id: string,
    approved: boolean,
    adminNote: string
  ) => void;

  // Competitions CRUD (Admin)
  addCompetition: (payload: Omit<CompetitionInfo, 'id'>) => void;
  updateCompetition: (id: string, patch: Partial<CompetitionInfo>) => void;
  deleteCompetition: (id: string) => void;

  // Master data CRUD (Admin) & Profile
  addStudentAccount: (payload: Omit<StudentAccount, 'id' | 'avatarGradient'>) => boolean;
  updateStudentProfile: (studentId: string, patch: Partial<StudentAccount>) => void;
  addLecturer: (payload: Omit<Lecturer, 'id'>) => void;
  deleteLecturer: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const GRADIENTS = [
  'from-[#0B46C6] to-[#38BDF8]',
  'from-[#072B82] to-[#2DD4BF]',
  'from-[#BE123C] to-[#FB7185]',
  'from-indigo-700 to-cyan-400',
  'from-teal-600 to-sky-500',
];

function mergeSeedById<T extends { id: string }>(seedItems: T[], existingItems: T[]): T[] {
  const seedIds = new Set(seedItems.map((item) => item.id));
  const customItems = existingItems.filter((item) => !seedIds.has(item.id));
  return [...seedItems, ...customItems];
}

function loadInitialDatabase(): SimprestasiDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const savedSeedVersion = localStorage.getItem(SEED_VERSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SimprestasiDatabase;
      if (parsed && Array.isArray(parsed.students) && Array.isArray(parsed.achievements)) {
        if (savedSeedVersion !== SEED_VERSION) {
          const merged: SimprestasiDatabase = {
            students: mergeSeedById(SEED_DATABASE.students, parsed.students),
            lecturers: mergeSeedById(SEED_DATABASE.lecturers, parsed.lecturers ?? []),
            competitions: mergeSeedById(SEED_DATABASE.competitions, parsed.competitions ?? []),
            delegations: mergeSeedById(SEED_DATABASE.delegations, parsed.delegations ?? []),
            achievements: mergeSeedById(SEED_DATABASE.achievements, parsed.achievements),
            recognitions: mergeSeedById(SEED_DATABASE.recognitions, parsed.recognitions ?? []),
          };
          localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          return merged;
        }
        return parsed;
      }
    }
    localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
  } catch {
    // Fallback to clean seed data
  }
  return SEED_DATABASE;
}

function loadInitialSession(): SessionState {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SessionState;
      if (parsed && parsed.role) return parsed;
    }
  } catch {
    // Default session
  }
  return {
    role: 'guest',
    studentId: SEED_DATABASE.students[0].id,
    lecturerId: 'lec-13',
  };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SimprestasiDatabase>(() => loadInitialDatabase());
  const [session, setSession] = useState<SessionState>(() => loadInitialSession());
  const [portfolioStudentId, setPortfolioStudentId] = useState<string | null>(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#/portfolio/')) {
      const uname = decodeURIComponent(hash.replace('#/portfolio/', '').trim());
      const initial = loadInitialDatabase();
      const found = initial.students.find((s) => s.username === uname || s.id === uname);
      return found?.id ?? null;
    }
    return null;
  });
  const [selectedAchievementId, setSelectedAchievementId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [prefilledCompetitionId, setPrefilledCompetitionId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
      localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
    } catch {
      // Ignore quota errors on large demo file previews
    }
  }, [db]);

  useEffect(() => {
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // Ignore storage error
    }
  }, [session]);

  const currentStudent = useMemo(
    () => db.students.find((s) => s.id === session.studentId) ?? db.students[0],
    [db.students, session.studentId]
  );

  const currentLecturer = useMemo(
    () =>
      session.lecturerId === 'all'
        ? null
        : db.lecturers.find((l) => l.id === session.lecturerId) ?? null,
    [db.lecturers, session.lecturerId]
  );

  const pushToast = (
    title: string,
    description?: string,
    tone: ToastItem['tone'] = 'success'
  ) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, title, description, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setRole = (role: Role) => {
    setSession((prev) => ({ ...prev, role }));
  };

  const setCurrentStudentId = (studentId: string) => {
    setSession((prev) => ({ ...prev, studentId }));
  };

  const setCurrentLecturerId = (lecturerId: string) => {
    setSession((prev) => ({ ...prev, lecturerId }));
  };

  const openPortfolio = (studentId: string) => {
    setPortfolioStudentId(studentId);
    const stu = db.students.find((s) => s.id === studentId);
    if (stu) {
      window.history.replaceState(null, '', `#/portfolio/${stu.username}`);
    }
  };

  const closePortfolio = () => {
    setPortfolioStudentId(null);
    if (window.location.hash.startsWith('#/portfolio/')) {
      window.history.replaceState(null, '', '#');
    }
  };

  const openAchievementDetail = (achievementId: string) => setSelectedAchievementId(achievementId);
  const closeAchievementDetail = () => setSelectedAchievementId(null);
  const openAuthModal = () => setAuthModalOpen(true);
  const closeAuthModal = () => setAuthModalOpen(false);

  const loginWithCredentials = (identifier: string, password: string, targetRole: Role): boolean => {
    const cleanId = identifier.trim().toLowerCase();
    if (targetRole === 'mahasiswa') {
      const found = db.students.find(
        (s) =>
          (s.username.toLowerCase() === cleanId ||
            s.nim.toLowerCase() === cleanId ||
            s.email.toLowerCase() === cleanId) &&
          s.password === password
      );
      if (!found) {
        pushToast('Login gagal', 'Username/NIM atau kata sandi mahasiswa tidak cocok.', 'error');
        return false;
      }
      setSession((prev) => ({ ...prev, role: 'mahasiswa', studentId: found.id }));
      setAuthModalOpen(false);
      pushToast(`Selamat datang, ${found.name}`, `Masuk sebagai Mahasiswa (@${found.username})`);
      return true;
    }

    if (targetRole === 'dosen') {
      const found = db.lecturers.find(
        (l) =>
          l.email.toLowerCase() === cleanId ||
          l.nip.toLowerCase() === cleanId ||
          l.name.toLowerCase().includes(cleanId)
      );
      const selectedId = found?.id ?? db.lecturers[0].id;
      setSession((prev) => ({ ...prev, role: 'dosen', lecturerId: selectedId }));
      setAuthModalOpen(false);
      pushToast('Login Dosen Berhasil', found ? found.name : 'Masuk ke Dashboard Bimbingan');
      return true;
    }

    if (targetRole === 'admin') {
      setSession((prev) => ({ ...prev, role: 'admin' }));
      setAuthModalOpen(false);
      pushToast('Login Admin Prodi Berhasil', 'Akses penuh manajemen SIMPRESTASI PILKOM aktif.');
      return true;
    }

    return false;
  };

  const registerStudent = (payload: Omit<StudentAccount, 'id' | 'avatarGradient'>): boolean => {
    const exists = db.students.some(
      (s) =>
        s.username.toLowerCase() === payload.username.toLowerCase() ||
        s.nim === payload.nim ||
        s.email.toLowerCase() === payload.email.toLowerCase()
    );
    if (exists) {
      pushToast(
        'Akun sudah terdaftar',
        'Username, NIM, atau email UPI tersebut sudah memiliki akun PILKOM.',
        'warning'
      );
      return false;
    }
    const newStudent: StudentAccount = {
      ...payload,
      id: `stu-${Date.now()}`,
      avatarGradient: GRADIENTS[db.students.length % GRADIENTS.length],
    };
    setDb((prev) => ({ ...prev, students: [...prev.students, newStudent] }));
    setSession((prev) => ({ ...prev, role: 'mahasiswa', studentId: newStudent.id }));
    setAuthModalOpen(false);
    pushToast('Akun Mahasiswa PILKOM Dibuat', `Profil @${newStudent.username} siap digunakan.`);
    return true;
  };

  const logout = () => {
    setSession((prev) => ({ ...prev, role: 'guest' }));
    pushToast('Berhasil keluar', 'Kembali ke tampilan Guest / Publik.', 'info');
  };

  const resetDemoData = () => {
    setDb(SEED_DATABASE);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_DATABASE));
    localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
    pushToast('Data Demo Direset', 'Seluruh data kembali ke kondisi awal PILKOM.', 'info');
  };

  // --- DELEGATIONS ---
  const addDelegation: AppContextValue['addDelegation'] = (payload) => {
    const now = new Date().toISOString();
    const created: Delegation = {
      ...payload,
      id: `del-${Date.now()}`,
      status: 'Menunggu Validasi',
      createdAt: now,
      updatedAt: now,
    };
    setDb((prev) => ({ ...prev, delegations: [created, ...prev.delegations] }));
    pushToast('Delegasi Lomba Didaftarkan', `${created.competitionTitle} menunggu validasi pembimbing.`);
    return created;
  };

  const updateDelegation = (id: string, patch: Partial<Delegation>) => {
    setDb((prev) => ({
      ...prev,
      delegations: prev.delegations.map((d) =>
        d.id === id ? { ...d, ...patch, updatedAt: new Date().toISOString() } : d
      ),
    }));
    pushToast('Delegasi Diperbarui', 'Perubahan pendaftaran delegasi telah disimpan.');
  };

  const deleteDelegation = (id: string) => {
    setDb((prev) => ({
      ...prev,
      delegations: prev.delegations.filter((d) => d.id !== id),
    }));
    pushToast('Delegasi Dihapus', 'Data pendaftaran delegasi telah dihapus.', 'info');
  };

  const verifyDelegation: AppContextValue['verifyDelegation'] = (
    id,
    status,
    verifiedBy,
    revisionNote
  ) => {
    setDb((prev) => ({
      ...prev,
      delegations: prev.delegations.map((d) =>
        d.id === id
          ? {
              ...d,
              status,
              verifiedBy,
              revisionNote: status === 'Ditolak' ? revisionNote : undefined,
              updatedAt: new Date().toISOString(),
            }
          : d
      ),
    }));
    pushToast(
      status === 'Terverifikasi' ? 'Delegasi Diverifikasi' : 'Delegasi Ditolak / Perlu Revisi',
      revisionNote || `Status diperbarui oleh ${verifiedBy}.`,
      status === 'Terverifikasi' ? 'success' : 'warning'
    );
  };

  const respondDelegationTag: AppContextValue['respondDelegationTag'] = (
    delegationId,
    studentId,
    decision
  ) => {
    setDb((prev) => ({
      ...prev,
      delegations: prev.delegations.map((d) => {
        if (d.id !== delegationId) return d;
        return {
          ...d,
          pilkomMembers: d.pilkomMembers.map((m) =>
            m.studentId === studentId
              ? { ...m, confirmationStatus: decision, confirmedAt: new Date().toISOString() }
              : m
          ),
          updatedAt: new Date().toISOString(),
        };
      }),
    }));
    pushToast(
      decision === 'Dikonfirmasi' ? 'Keikutsertaan Dikonfirmasi' : 'Tag Tim Ditolak',
      decision === 'Dikonfirmasi'
        ? 'Kamu resmi tergabung di delegasi tim ini.'
        : 'Tag anggota pada delegasi ini ditandai ditolak.',
      decision === 'Dikonfirmasi' ? 'success' : 'info'
    );
  };

  // --- ACHIEVEMENTS ---
  const addAchievement: AppContextValue['addAchievement'] = (payload) => {
    const created: Achievement = {
      ...payload,
      id: `ach-${Date.now()}`,
      status: 'Menunggu Validasi',
      createdAt: new Date().toISOString(),
    };
    setDb((prev) => ({ ...prev, achievements: [created, ...prev.achievements] }));
    pushToast('Capaian Prestasi Dilaporkan', `${created.rank} — ${created.competitionTitle}`);
    return created;
  };

  const updateAchievement = (id: string, patch: Partial<Achievement>) => {
    setDb((prev) => ({
      ...prev,
      achievements: prev.achievements.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    pushToast('Laporan Prestasi Diperbarui');
  };

  const deleteAchievement = (id: string) => {
    setDb((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((a) => a.id !== id),
      recognitions: prev.recognitions.filter((r) => r.achievementId !== id),
    }));
    pushToast('Prestasi Dihapus', 'Laporan prestasi dihapus dari daftar & Hall of Fame.', 'info');
  };

  const verifyAchievement: AppContextValue['verifyAchievement'] = (
    id,
    status,
    verifiedBy,
    revisionNote
  ) => {
    setDb((prev) => ({
      ...prev,
      achievements: prev.achievements.map((a) =>
        a.id === id
          ? {
              ...a,
              status,
              verifiedBy,
              revisionNote: status === 'Ditolak' ? revisionNote : undefined,
            }
          : a
      ),
    }));
    pushToast(
      status === 'Terverifikasi' ? 'Prestasi Terverifikasi!' : 'Prestasi Ditolak / Revisi',
      status === 'Terverifikasi'
        ? 'Prestasi kini tampil di Etalase Hall of Fame & Portofolio Mahasiswa.'
        : revisionNote,
      status === 'Terverifikasi' ? 'success' : 'warning'
    );
  };

  const respondAchievementTag: AppContextValue['respondAchievementTag'] = (
    achievementId,
    studentId,
    decision
  ) => {
    setDb((prev) => ({
      ...prev,
      achievements: prev.achievements.map((a) => {
        if (a.id !== achievementId) return a;
        return {
          ...a,
          pilkomMembers: a.pilkomMembers.map((m) =>
            m.studentId === studentId
              ? { ...m, confirmationStatus: decision, confirmedAt: new Date().toISOString() }
              : m
          ),
        };
      }),
    }));
    pushToast(
      decision === 'Dikonfirmasi' ? 'Prestasi Tim Dikonfirmasi!' : 'Tag Prestasi Ditolak',
      decision === 'Dikonfirmasi'
        ? 'Prestasi ini kini terhubung langsung ke portofolio publikmu (jika sudah terverifikasi).'
        : 'Tag anggota tim telah ditolak.',
      decision === 'Dikonfirmasi' ? 'success' : 'info'
    );
  };

  // --- SKS RECOGNITIONS ---
  const addRecognition: AppContextValue['addRecognition'] = (payload) => {
    const now = new Date().toISOString();
    const created: SksRecognition = {
      ...payload,
      id: `rec-${Date.now()}`,
      status: 'Menunggu Rekomendasi Dosbim',
      createdAt: now,
      updatedAt: now,
    };
    setDb((prev) => ({ ...prev, recognitions: [created, ...prev.recognitions] }));
    pushToast('Pengajuan Konversi SKS Terkirim', `Menunggu rekomendasi dosen pembimbing.`);
    return created;
  };

  const updateRecognition = (id: string, patch: Partial<SksRecognition>) => {
    setDb((prev) => ({
      ...prev,
      recognitions: prev.recognitions.map((r) =>
        r.id === id ? { ...r, ...patch, updatedAt: new Date().toISOString() } : r
      ),
    }));
    pushToast('Pengajuan SKS Diperbarui');
  };

  const deleteRecognition = (id: string) => {
    setDb((prev) => ({
      ...prev,
      recognitions: prev.recognitions.filter((r) => r.id !== id),
    }));
    pushToast('Pengajuan SKS Dibatalkan', undefined, 'info');
  };

  const reviewRecognitionAdvisor = (id: string, approved: boolean, advisorNote: string) => {
    setDb((prev) => ({
      ...prev,
      recognitions: prev.recognitions.map((r) =>
        r.id === id
          ? {
              ...r,
              status: approved ? 'Menunggu Persetujuan Admin Prodi' : 'Ditolak',
              advisorNote,
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
    pushToast(
      approved ? 'Rekomendasi Dosbim Diberikan' : 'Pengajuan SKS Ditolak Dosbim',
      approved ? 'Diteruskan ke Admin Prodi untuk persetujuan final.' : advisorNote,
      approved ? 'success' : 'warning'
    );
  };

  const reviewRecognitionAdmin = (id: string, approved: boolean, adminNote: string) => {
    setDb((prev) => ({
      ...prev,
      recognitions: prev.recognitions.map((r) =>
        r.id === id
          ? {
              ...r,
              status: approved ? 'Disetujui' : 'Ditolak',
              adminNote,
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
    pushToast(
      approved ? 'Konversi SKS Disetujui Prodi!' : 'Pengajuan SKS Ditolak Admin',
      adminNote,
      approved ? 'success' : 'warning'
    );
  };

  // --- COMPETITIONS ---
  const addCompetition = (payload: Omit<CompetitionInfo, 'id'>) => {
    const created: CompetitionInfo = { ...payload, id: `comp-${Date.now()}` };
    setDb((prev) => ({ ...prev, competitions: [created, ...prev.competitions] }));
    pushToast('Info Lomba Ditambahkan', created.title);
  };

  const updateCompetition = (id: string, patch: Partial<CompetitionInfo>) => {
    setDb((prev) => ({
      ...prev,
      competitions: prev.competitions.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    }));
    pushToast('Info Lomba Diperbarui');
  };

  const deleteCompetition = (id: string) => {
    setDb((prev) => ({
      ...prev,
      competitions: prev.competitions.filter((c) => c.id !== id),
    }));
    pushToast('Info Lomba Dihapus', undefined, 'info');
  };

  // --- MASTER ACCOUNTS ---
  const addStudentAccount = (payload: Omit<StudentAccount, 'id' | 'avatarGradient'>): boolean => {
    const exists = db.students.some(
      (s) => s.username.toLowerCase() === payload.username.toLowerCase() || s.nim === payload.nim
    );
    if (exists) {
      pushToast('Duplikasi Akun', 'Username atau NIM sudah terdaftar.', 'warning');
      return false;
    }
    const created: StudentAccount = {
      ...payload,
      id: `stu-${Date.now()}`,
      avatarGradient: GRADIENTS[db.students.length % GRADIENTS.length],
    };
    setDb((prev) => ({ ...prev, students: [...prev.students, created] }));
    pushToast('Akun Mahasiswa Ditambahkan', `${created.name} (@${created.username})`);
    return true;
  };

  const updateStudentProfile = (studentId: string, patch: Partial<StudentAccount>) => {
    setDb((prev) => ({
      ...prev,
      students: prev.students.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
    }));
    pushToast('Profil Akun Diperbarui', 'Foto & informasi mahasiswa berhasil disimpan.');
  };

  const addLecturer = (payload: Omit<Lecturer, 'id'>) => {
    const created: Lecturer = { ...payload, id: `lec-${Date.now()}` };
    setDb((prev) => ({ ...prev, lecturers: [...prev.lecturers, created] }));
    pushToast('Dosen PILKOM Ditambahkan', created.name);
  };

  const deleteLecturer = (id: string) => {
    setDb((prev) => ({
      ...prev,
      lecturers: prev.lecturers.filter((l) => l.id !== id),
    }));
    pushToast('Data Dosen Dihapus', undefined, 'info');
  };

  return (
    <AppContext.Provider
      value={{
        db,
        role: session.role,
        currentStudent,
        currentLecturerId: session.lecturerId,
        currentLecturer,
        portfolioStudentId,
        selectedAchievementId,
        authModalOpen,
        prefilledCompetitionId,
        toasts,
        setRole,
        setCurrentStudentId,
        setCurrentLecturerId,
        openPortfolio,
        closePortfolio,
        openAchievementDetail,
        closeAchievementDetail,
        openAuthModal,
        closeAuthModal,
        setPrefilledCompetitionId,
        loginWithCredentials,
        registerStudent,
        logout,
        pushToast,
        dismissToast,
        resetDemoData,
        addDelegation,
        updateDelegation,
        deleteDelegation,
        verifyDelegation,
        respondDelegationTag,
        addAchievement,
        updateAchievement,
        deleteAchievement,
        verifyAchievement,
        respondAchievementTag,
        addRecognition,
        updateRecognition,
        deleteRecognition,
        reviewRecognitionAdvisor,
        reviewRecognitionAdmin,
        addCompetition,
        updateCompetition,
        deleteCompetition,
        addStudentAccount,
        updateStudentProfile,
        addLecturer,
        deleteLecturer,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
