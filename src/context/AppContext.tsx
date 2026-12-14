import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_DATABASE } from '../data/seedData';
import { apiRequest } from '../lib/api';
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

const LEGACY_STORAGE_KEY = 'simprestasi_pilkom_db_v5';
const LEGACY_SYNCED_FLAG = 'simprestasi_mysql_synced_v1';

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

function extractNewLegacyRecords(
  legacy: SimprestasiDatabase,
  serverDb: SimprestasiDatabase
): Partial<SimprestasiDatabase> | null {
  const diff = <T extends { id: string }>(localItems: T[] | undefined, remoteItems: T[]) => {
    if (!Array.isArray(localItems)) return [];
    const existingIds = new Set(remoteItems.map((item) => item.id));
    return localItems.filter((item) => !existingIds.has(item.id));
  };

  const patch: Partial<SimprestasiDatabase> = {
    students: diff(legacy.students, serverDb.students),
    lecturers: diff(legacy.lecturers, serverDb.lecturers),
    competitions: diff(legacy.competitions, serverDb.competitions),
    delegations: diff(legacy.delegations, serverDb.delegations),
    achievements: diff(legacy.achievements, serverDb.achievements),
    recognitions: diff(legacy.recognitions, serverDb.recognitions),
  };

  const totalCount =
    (patch.students?.length ?? 0) +
    (patch.lecturers?.length ?? 0) +
    (patch.competitions?.length ?? 0) +
    (patch.delegations?.length ?? 0) +
    (patch.achievements?.length ?? 0) +
    (patch.recognitions?.length ?? 0);

  return totalCount > 0 ? patch : null;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [db, setDb] = useState<SimprestasiDatabase>(SEED_DATABASE);
  const [session, setSession] = useState<SessionState>({
    role: 'guest',
    studentId: SEED_DATABASE.students[0].id,
    lecturerId: 'lec-13',
  });
  const [portfolioStudentId, setPortfolioStudentId] = useState<string | null>(null);
  const [selectedAchievementId, setSelectedAchievementId] = useState<string | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [prefilledCompetitionId, setPrefilledCompetitionId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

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

  const runApiMutation = (task: () => Promise<void>, fallbackTitle: string) => {
    void task().catch((err: unknown) => {
      const msg = err instanceof Error ? err.message : 'Gagal terhubung ke server MySQL.';
      pushToast(fallbackTitle, msg, 'error');
    });
  };

  // Hydrate database & session from Laravel MySQL API on mount (+ one-time legacy import if present)
  useEffect(() => {
    let active = true;

    const resolvePortfolioHash = (students: StudentAccount[]) => {
      const hash = window.location.hash;
      if (!hash.startsWith('#/portfolio/')) return;
      const uname = decodeURIComponent(hash.replace('#/portfolio/', '').trim());
      const found = students.find((s) => s.username === uname || s.id === uname);
      if (found) setPortfolioStudentId(found.id);
    };

    const hydrate = async () => {
      try {
        const res = await apiRequest<{ db: SimprestasiDatabase; session: SessionState }>(
          '/api/bootstrap'
        );
        if (!active) return;

        let activeDb = res.db;
        const alreadySynced = localStorage.getItem(LEGACY_SYNCED_FLAG) === '1';
        const rawLegacy = localStorage.getItem(LEGACY_STORAGE_KEY);

        if (!alreadySynced && rawLegacy) {
          try {
            const parsed = JSON.parse(rawLegacy) as SimprestasiDatabase;
            const patch = extractNewLegacyRecords(parsed, res.db);
            if (patch) {
              const syncRes = await apiRequest<{ db: SimprestasiDatabase }>('/api/sync-local', {
                method: 'POST',
                body: patch,
              });
              if (active) {
                activeDb = syncRes.db;
                pushToast(
                  'Data Lokal Tersinkron ke MySQL',
                  'Data uji yang pernah kamu buat otomatis disimpan ke database Laragon.',
                  'info'
                );
              }
            }
            localStorage.setItem(LEGACY_SYNCED_FLAG, '1');
          } catch {
            // Ignore malformed localStorage cache
          }
        } else if (!alreadySynced) {
          localStorage.setItem(LEGACY_SYNCED_FLAG, '1');
        }

        if (!active) return;
        setDb(activeDb);
        setSession(res.session);
        resolvePortfolioHash(activeDb.students);
      } catch (err) {
        if (!active) return;
        const msg =
          err instanceof Error ? err.message : 'Pastikan MySQL Laragon & server Laravel aktif.';
        pushToast('Gagal memuat database Laragon', msg, 'error');
      }
    };

    void hydrate();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

  const persistSessionPatch = (patch: Partial<SessionState>) => {
    setSession((prev) => ({ ...prev, ...patch }));
    runApiMutation(async () => {
      await apiRequest('/api/auth/session', { method: 'POST', body: patch });
    }, 'Gagal menyimpan sesi');
  };

  const setRole = (role: Role) => persistSessionPatch({ role });
  const setCurrentStudentId = (studentId: string) => persistSessionPatch({ studentId });
  const setCurrentLecturerId = (lecturerId: string) => persistSessionPatch({ lecturerId });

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
    if (targetRole === 'guest') return false;

    runApiMutation(async () => {
      const res = await apiRequest<{
        session: SessionState;
        student?: StudentAccount;
        lecturer?: Lecturer;
      }>('/api/auth/login', {
        method: 'POST',
        body: { identifier, password, targetRole },
      });

      setSession(res.session);
      setAuthModalOpen(false);

      if (targetRole === 'mahasiswa' && res.student) {
        pushToast(
          `Selamat datang, ${res.student.name}`,
          `Masuk sebagai Mahasiswa (@${res.student.username})`
        );
      } else if (targetRole === 'dosen') {
        pushToast(
          'Login Dosen Berhasil',
          res.lecturer ? res.lecturer.name : 'Masuk ke Dashboard Bimbingan'
        );
      } else if (targetRole === 'admin') {
        pushToast('Login Admin Prodi Berhasil', 'Akses penuh manajemen SIMPRESTASI PILKOM aktif.');
      }
    }, 'Login gagal');

    return true;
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

    runApiMutation(async () => {
      const res = await apiRequest<{ student: StudentAccount; session: SessionState }>(
        '/api/auth/register',
        {
          method: 'POST',
          body: payload,
        }
      );
      setDb((prev) => ({ ...prev, students: [...prev.students, res.student] }));
      setSession(res.session);
      setAuthModalOpen(false);
      pushToast('Akun Mahasiswa PILKOM Dibuat', `Profil @${res.student.username} siap digunakan.`);
    }, 'Gagal membuat akun mahasiswa');

    return true;
  };

  const logout = () => {
    setSession((prev) => ({ ...prev, role: 'guest' }));
    runApiMutation(async () => {
      const res = await apiRequest<{ session: SessionState }>('/api/auth/logout', {
        method: 'POST',
      });
      setSession(res.session);
      pushToast('Berhasil keluar', 'Kembali ke tampilan Guest / Publik.', 'info');
    }, 'Gagal keluar dari sesi');
  };

  const resetDemoData = () => {
    runApiMutation(async () => {
      const res = await apiRequest<{ db: SimprestasiDatabase; session: SessionState }>(
        '/api/demo/reset',
        { method: 'POST' }
      );
      localStorage.removeItem(LEGACY_STORAGE_KEY);
      localStorage.setItem(LEGACY_SYNCED_FLAG, '1');
      setDb(res.db);
      setSession(res.session);
      pushToast('Data Demo Direset', 'Seluruh tabel MySQL dikembalikan ke kondisi awal PILKOM.', 'info');
    }, 'Gagal mereset database demo');
  };

  // --- DELEGATIONS ---
  const addDelegation: AppContextValue['addDelegation'] = (payload) => {
    const now = new Date().toISOString();
    const fallback: Delegation = {
      ...payload,
      id: `del-${Date.now()}`,
      status: 'Menunggu Validasi',
      createdAt: now,
      updatedAt: now,
    };

    runApiMutation(async () => {
      const res = await apiRequest<{ delegation: Delegation }>('/api/delegations', {
        method: 'POST',
        body: payload,
      });
      setDb((prev) => ({ ...prev, delegations: [res.delegation, ...prev.delegations] }));
      pushToast(
        'Delegasi Lomba Didaftarkan',
        `${res.delegation.competitionTitle} menunggu validasi pembimbing.`
      );
    }, 'Gagal mendaftarkan delegasi');

    return fallback;
  };

  const updateDelegation = (id: string, patch: Partial<Delegation>) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ delegation: Delegation }>(
        `/api/delegations/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: patch }
      );
      setDb((prev) => ({
        ...prev,
        delegations: prev.delegations.map((d) => (d.id === id ? res.delegation : d)),
      }));
      pushToast('Delegasi Diperbarui', 'Perubahan pendaftaran delegasi telah disimpan di MySQL.');
    }, 'Gagal memperbarui delegasi');
  };

  const deleteDelegation = (id: string) => {
    setDb((prev) => ({
      ...prev,
      delegations: prev.delegations.filter((d) => d.id !== id),
    }));
    runApiMutation(async () => {
      await apiRequest(`/api/delegations/${encodeURIComponent(id)}`, { method: 'DELETE' });
      pushToast('Delegasi Dihapus', 'Data pendaftaran delegasi telah dihapus dari database.', 'info');
    }, 'Gagal menghapus delegasi');
  };

  const verifyDelegation: AppContextValue['verifyDelegation'] = (
    id,
    status,
    verifiedBy,
    revisionNote
  ) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ delegation: Delegation }>(
        `/api/delegations/${encodeURIComponent(id)}/verify`,
        {
          method: 'POST',
          body: { status, verifiedBy, revisionNote },
        }
      );
      setDb((prev) => ({
        ...prev,
        delegations: prev.delegations.map((d) => (d.id === id ? res.delegation : d)),
      }));
      pushToast(
        status === 'Terverifikasi' ? 'Delegasi Diverifikasi' : 'Delegasi Ditolak / Perlu Revisi',
        revisionNote || `Status diperbarui oleh ${verifiedBy}.`,
        status === 'Terverifikasi' ? 'success' : 'warning'
      );
    }, 'Gagal memverifikasi delegasi');
  };

  const respondDelegationTag: AppContextValue['respondDelegationTag'] = (
    delegationId,
    studentId,
    decision
  ) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ delegation: Delegation }>(
        `/api/delegations/${encodeURIComponent(delegationId)}/confirm`,
        {
          method: 'POST',
          body: { studentId, decision },
        }
      );
      setDb((prev) => ({
        ...prev,
        delegations: prev.delegations.map((d) => (d.id === delegationId ? res.delegation : d)),
      }));
      pushToast(
        decision === 'Dikonfirmasi' ? 'Keikutsertaan Dikonfirmasi' : 'Tag Tim Ditolak',
        decision === 'Dikonfirmasi'
          ? 'Kamu resmi tergabung di delegasi tim ini.'
          : 'Tag anggota pada delegasi ini ditandai ditolak.',
        decision === 'Dikonfirmasi' ? 'success' : 'info'
      );
    }, 'Gagal memproses konfirmasi tag');
  };

  // --- ACHIEVEMENTS ---
  const addAchievement: AppContextValue['addAchievement'] = (payload) => {
    const fallback: Achievement = {
      ...payload,
      id: `ach-${Date.now()}`,
      status: 'Menunggu Validasi',
      createdAt: new Date().toISOString(),
    };

    runApiMutation(async () => {
      const res = await apiRequest<{ achievement: Achievement }>('/api/achievements', {
        method: 'POST',
        body: payload,
      });
      setDb((prev) => ({ ...prev, achievements: [res.achievement, ...prev.achievements] }));
      pushToast(
        'Capaian Prestasi Dilaporkan',
        `${res.achievement.rank} — ${res.achievement.competitionTitle}`
      );
    }, 'Gagal menyimpan laporan prestasi');

    return fallback;
  };

  const updateAchievement = (id: string, patch: Partial<Achievement>) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ achievement: Achievement }>(
        `/api/achievements/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: patch }
      );
      setDb((prev) => ({
        ...prev,
        achievements: prev.achievements.map((a) => (a.id === id ? res.achievement : a)),
      }));
      pushToast('Laporan Prestasi Diperbarui');
    }, 'Gagal memperbarui prestasi');
  };

  const deleteAchievement = (id: string) => {
    setDb((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((a) => a.id !== id),
      recognitions: prev.recognitions.filter((r) => r.achievementId !== id),
    }));
    runApiMutation(async () => {
      await apiRequest(`/api/achievements/${encodeURIComponent(id)}`, { method: 'DELETE' });
      pushToast('Prestasi Dihapus', 'Laporan prestasi dihapus dari daftar & Hall of Fame.', 'info');
    }, 'Gagal menghapus prestasi');
  };

  const verifyAchievement: AppContextValue['verifyAchievement'] = (
    id,
    status,
    verifiedBy,
    revisionNote
  ) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ achievement: Achievement }>(
        `/api/achievements/${encodeURIComponent(id)}/verify`,
        {
          method: 'POST',
          body: { status, verifiedBy, revisionNote },
        }
      );
      setDb((prev) => ({
        ...prev,
        achievements: prev.achievements.map((a) => (a.id === id ? res.achievement : a)),
      }));
      pushToast(
        status === 'Terverifikasi' ? 'Prestasi Terverifikasi!' : 'Prestasi Ditolak / Revisi',
        status === 'Terverifikasi'
          ? 'Prestasi kini tampil di Etalase Hall of Fame & Portofolio Mahasiswa.'
          : revisionNote,
        status === 'Terverifikasi' ? 'success' : 'warning'
      );
    }, 'Gagal memverifikasi prestasi');
  };

  const respondAchievementTag: AppContextValue['respondAchievementTag'] = (
    achievementId,
    studentId,
    decision
  ) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ achievement: Achievement }>(
        `/api/achievements/${encodeURIComponent(achievementId)}/confirm`,
        {
          method: 'POST',
          body: { studentId, decision },
        }
      );
      setDb((prev) => ({
        ...prev,
        achievements: prev.achievements.map((a) => (a.id === achievementId ? res.achievement : a)),
      }));
      pushToast(
        decision === 'Dikonfirmasi' ? 'Prestasi Tim Dikonfirmasi!' : 'Tag Prestasi Ditolak',
        decision === 'Dikonfirmasi'
          ? 'Prestasi ini kini terhubung langsung ke portofolio publikmu (jika sudah terverifikasi).'
          : 'Tag anggota tim telah ditolak.',
        decision === 'Dikonfirmasi' ? 'success' : 'info'
      );
    }, 'Gagal merespons tag prestasi');
  };

  // --- SKS RECOGNITIONS ---
  const addRecognition: AppContextValue['addRecognition'] = (payload) => {
    const now = new Date().toISOString();
    const fallback: SksRecognition = {
      ...payload,
      id: `rec-${Date.now()}`,
      status: 'Menunggu Rekomendasi Dosbim',
      createdAt: now,
      updatedAt: now,
    };

    runApiMutation(async () => {
      const res = await apiRequest<{ recognition: SksRecognition }>('/api/recognitions', {
        method: 'POST',
        body: payload,
      });
      setDb((prev) => ({ ...prev, recognitions: [res.recognition, ...prev.recognitions] }));
      pushToast('Pengajuan Konversi SKS Terkirim', 'Menunggu rekomendasi dosen pembimbing.');
    }, 'Gagal mengajukan konversi SKS');

    return fallback;
  };

  const updateRecognition = (id: string, patch: Partial<SksRecognition>) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ recognition: SksRecognition }>(
        `/api/recognitions/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: patch }
      );
      setDb((prev) => ({
        ...prev,
        recognitions: prev.recognitions.map((r) => (r.id === id ? res.recognition : r)),
      }));
      pushToast('Pengajuan SKS Diperbarui');
    }, 'Gagal memperbarui pengajuan SKS');
  };

  const deleteRecognition = (id: string) => {
    setDb((prev) => ({
      ...prev,
      recognitions: prev.recognitions.filter((r) => r.id !== id),
    }));
    runApiMutation(async () => {
      await apiRequest(`/api/recognitions/${encodeURIComponent(id)}`, { method: 'DELETE' });
      pushToast('Pengajuan SKS Dibatalkan', undefined, 'info');
    }, 'Gagal membatalkan pengajuan SKS');
  };

  const reviewRecognitionAdvisor = (id: string, approved: boolean, advisorNote: string) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ recognition: SksRecognition }>(
        `/api/recognitions/${encodeURIComponent(id)}/review-advisor`,
        {
          method: 'POST',
          body: { approved, advisorNote },
        }
      );
      setDb((prev) => ({
        ...prev,
        recognitions: prev.recognitions.map((r) => (r.id === id ? res.recognition : r)),
      }));
      pushToast(
        approved ? 'Rekomendasi Dosbim Diberikan' : 'Pengajuan SKS Ditolak Dosbim',
        approved ? 'Diteruskan ke Admin Prodi untuk persetujuan final.' : advisorNote,
        approved ? 'success' : 'warning'
      );
    }, 'Gagal menyimpan rekomendasi SKS');
  };

  const reviewRecognitionAdmin = (id: string, approved: boolean, adminNote: string) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ recognition: SksRecognition }>(
        `/api/recognitions/${encodeURIComponent(id)}/review-admin`,
        {
          method: 'POST',
          body: { approved, adminNote },
        }
      );
      setDb((prev) => ({
        ...prev,
        recognitions: prev.recognitions.map((r) => (r.id === id ? res.recognition : r)),
      }));
      pushToast(
        approved ? 'Konversi SKS Disetujui Prodi!' : 'Pengajuan SKS Ditolak Admin',
        adminNote,
        approved ? 'success' : 'warning'
      );
    }, 'Gagal menyimpan persetujuan SKS');
  };

  // --- COMPETITIONS ---
  const addCompetition = (payload: Omit<CompetitionInfo, 'id'>) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ competition: CompetitionInfo }>('/api/competitions', {
        method: 'POST',
        body: payload,
      });
      setDb((prev) => ({ ...prev, competitions: [res.competition, ...prev.competitions] }));
      pushToast('Info Lomba Ditambahkan', res.competition.title);
    }, 'Gagal menambahkan info lomba');
  };

  const updateCompetition = (id: string, patch: Partial<CompetitionInfo>) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ competition: CompetitionInfo }>(
        `/api/competitions/${encodeURIComponent(id)}`,
        { method: 'PATCH', body: patch }
      );
      setDb((prev) => ({
        ...prev,
        competitions: prev.competitions.map((c) => (c.id === id ? res.competition : c)),
      }));
      pushToast('Info Lomba Diperbarui');
    }, 'Gagal memperbarui info lomba');
  };

  const deleteCompetition = (id: string) => {
    setDb((prev) => ({
      ...prev,
      competitions: prev.competitions.filter((c) => c.id !== id),
    }));
    runApiMutation(async () => {
      await apiRequest(`/api/competitions/${encodeURIComponent(id)}`, { method: 'DELETE' });
      pushToast('Info Lomba Dihapus', undefined, 'info');
    }, 'Gagal menghapus info lomba');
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

    runApiMutation(async () => {
      const res = await apiRequest<{ student: StudentAccount }>('/api/students', {
        method: 'POST',
        body: payload,
      });
      setDb((prev) => ({ ...prev, students: [...prev.students, res.student] }));
      pushToast('Akun Mahasiswa Ditambahkan', `${res.student.name} (@${res.student.username})`);
    }, 'Gagal menambahkan akun mahasiswa');

    return true;
  };

  const updateStudentProfile = (studentId: string, patch: Partial<StudentAccount>) => {
    const serializedPatch = {
      ...patch,
      ...(Object.prototype.hasOwnProperty.call(patch, 'photoUrl')
        ? { photoUrl: patch.photoUrl ?? null }
        : {}),
    };

    runApiMutation(async () => {
      const res = await apiRequest<{ student: StudentAccount }>(
        `/api/students/${encodeURIComponent(studentId)}/profile`,
        {
          method: 'PATCH',
          body: serializedPatch,
        }
      );
      setDb((prev) => ({
        ...prev,
        students: prev.students.map((s) => (s.id === studentId ? res.student : s)),
      }));
      pushToast('Profil Akun Diperbarui', 'Foto & informasi mahasiswa berhasil disimpan di MySQL.');
    }, 'Gagal memperbarui profil mahasiswa');
  };

  const addLecturer = (payload: Omit<Lecturer, 'id'>) => {
    runApiMutation(async () => {
      const res = await apiRequest<{ lecturer: Lecturer }>('/api/lecturers', {
        method: 'POST',
        body: payload,
      });
      setDb((prev) => ({ ...prev, lecturers: [...prev.lecturers, res.lecturer] }));
      pushToast('Dosen PILKOM Ditambahkan', res.lecturer.name);
    }, 'Gagal menambahkan dosen PILKOM');
  };

  const deleteLecturer = (id: string) => {
    setDb((prev) => ({
      ...prev,
      lecturers: prev.lecturers.filter((l) => l.id !== id),
    }));
    runApiMutation(async () => {
      await apiRequest(`/api/lecturers/${encodeURIComponent(id)}`, { method: 'DELETE' });
      pushToast('Data Dosen Dihapus', undefined, 'info');
    }, 'Gagal menghapus data dosen');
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
