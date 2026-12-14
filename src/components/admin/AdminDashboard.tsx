import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  Certificate,
  ChalkboardTeacher,
  ChartBar,
  Check,
  CheckCircle,
  DownloadSimple,
  GraduationCap,
  Plus,
  ShieldCheck,
  Trash,
  UsersThree,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type { CompetitionCategory, CompetitionLevel } from '../../types/simprestasi';
import {
  CATEGORIES,
  LEVELS,
  TAG_SHAPE_SM,
  exportAchievementsToCsv,
  formatDateID,
  getAchievementHeadline,
  getAchievementLabel,
  getAchievementMetaLine,
  getProdiMonitoringSummary,
  getTeamConfirmationSummary,
  isStudentInRecord,
} from '../../utils/helpers';
import { DashboardShell, type SidebarNavItem } from '../layout/DashboardShell';
import { CustomSelect } from '../shared/CustomSelect';
import { LevelBadge, RankBadge, StatusBadge } from '../shared/StatusBadge';
import { StudentChip } from '../shared/StudentChip';

type AdminTab = 'statistik' | 'approval' | 'lomba' | 'pengguna';

export const AdminDashboard: React.FC = () => {
  const {
    db,
    openPortfolio,
    openAchievementDetail,
    verifyDelegation,
    verifyAchievement,
    reviewRecognitionAdmin,
    addCompetition,
    updateCompetition,
    deleteCompetition,
    addStudentAccount,
    addLecturer,
    deleteLecturer,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminTab>('statistik');
  const [approvalSubTab, setApprovalSubTab] = useState<'sks' | 'prestasi' | 'delegasi'>('sks');
  const [monitoringFocus, setMonitoringFocus] = useState<
    'team' | 'validation' | 'revision' | 'unreported' | 'sks'
  >('team');
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});

  // Competition form
  const [compTitle, setCompTitle] = useState('');
  const [compOrganizer, setCompOrganizer] = useState('');
  const [compCat, setCompCat] = useState<CompetitionCategory>('Pemrograman & AI');
  const [compLevel, setCompLevel] = useState<CompetitionLevel>('Nasional');
  const [compDeadline, setCompDeadline] = useState('2027-02-01');
  const [compEventDate, setCompEventDate] = useState('2027-03-15');
  const [compBranches, setCompBranches] = useState('');
  const [compPosterUrl, setCompPosterUrl] = useState<string>('');
  const [compDesc, setCompDesc] = useState('');

  // Account creation forms
  const [newStuName, setNewStuName] = useState('');
  const [newStuUsername, setNewStuUsername] = useState('');
  const [newStuNim, setNewStuNim] = useState('');
  const [newStuAngkatan, setNewStuAngkatan] = useState('2025');
  const [newStuEmail, setNewStuEmail] = useState('');

  const [newLecName, setNewLecName] = useState('');
  const [newLecNip, setNewLecNip] = useState('');
  const [newLecEmail, setNewLecEmail] = useState('');

  const verifiedAchievements = useMemo(
    () => db.achievements.filter((a) => a.status === 'Terverifikasi'),
    [db.achievements]
  );

  // Analytics calculations
  const yearlyStats = useMemo(() => {
    const map = new Map<
      number,
      {
        year: number;
        Regional: number;
        Nasional: number;
        Internasional: number;
        AMLI: number;
        total: number;
      }
    >();
    verifiedAchievements.forEach((a) => {
      const current = map.get(a.year) ?? {
        year: a.year,
        Regional: 0,
        Nasional: 0,
        Internasional: 0,
        AMLI: 0,
        total: 0,
      };
      current[a.level] += 1;
      current.total += 1;
      map.set(a.year, current);
    });
    return Array.from(map.values()).sort((a, b) => a.year - b.year);
  }, [verifiedAchievements]);

  const maxYearTotal = Math.max(1, ...yearlyStats.map((y) => y.total));

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    verifiedAchievements.forEach((a) => {
      counts.set(a.category, (counts.get(a.category) ?? 0) + 1);
    });
    const total = Math.max(1, verifiedAchievements.length);
    return Array.from(counts.entries())
      .map(([category, count]) => ({
        category,
        count,
        percent: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count);
  }, [verifiedAchievements]);

  const uniqueAchieverCount = useMemo(() => {
    const ids = new Set<string>();
    verifiedAchievements.forEach((a) => {
      a.pilkomMembers
        .filter((m) => m.confirmationStatus !== 'Ditolak')
        .forEach((m) => ids.add(m.studentId));
    });
    return ids.size;
  }, [verifiedAchievements]);

  const pendingSksAdmin = db.recognitions.filter(
    (r) => r.status === 'Menunggu Persetujuan Admin Prodi'
  ).length;
  const pendingExtDel = db.delegations.filter((d) => d.status === 'Menunggu Validasi').length;
  const pendingExtAch = db.achievements.filter((a) => a.status === 'Menunggu Validasi').length;

  const monitoring = useMemo(() => getProdiMonitoringSummary(db), [db]);

  const navItems: SidebarNavItem[] = [
    {
      id: 'statistik',
      label: 'Statistik & Analitik Prodi',
      icon: <ChartBar size={18} aria-hidden="true" />,
    },
    {
      id: 'approval',
      label: 'Validasi & Persetujuan Final',
      icon: <ShieldCheck size={18} aria-hidden="true" />,
      badgeCount: pendingSksAdmin + pendingExtDel + pendingExtAch,
    },
    {
      id: 'lomba',
      label: 'Manajemen Info Lomba',
      icon: <CalendarPlus size={18} aria-hidden="true" />,
    },
    {
      id: 'pengguna',
      label: 'Akun Mahasiswa & Dosen',
      icon: <UsersThree size={18} aria-hidden="true" />,
    },
  ];

  const handleAddCompetition = (e: React.FormEvent) => {
    e.preventDefault();
    if (!compTitle.trim() || !compOrganizer.trim()) return;
    const parsedBranches = compBranches
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    addCompetition({
      title: compTitle.trim(),
      organizer: compOrganizer.trim(),
      category: compCat,
      branches: parsedBranches.length > 0 ? parsedBranches : undefined,
      level: compLevel,
      deadline: compDeadline,
      eventDate: compEventDate,
      guideUrl: 'https://pusatprestasinasional.kemendikdasmen.go.id',
      posterUrl: compPosterUrl || undefined,
      description: compDesc.trim() || 'Informasi kompetisi resmi rekomendasi Prodi PILKOM UPI.',
      isOpen: true,
    });
    setCompTitle('');
    setCompOrganizer('');
    setCompBranches('');
    setCompPosterUrl('');
    setCompDesc('');
  };

  const handleAddStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStuName.trim() || !newStuUsername.trim() || !newStuNim.trim()) return;
    const ok = addStudentAccount({
      name: newStuName.trim(),
      username: newStuUsername.trim().toLowerCase().replace(/^@/, ''),
      nim: newStuNim.trim(),
      angkatan: newStuAngkatan,
      email: newStuEmail.trim() || `${newStuUsername.trim().toLowerCase()}@upi.edu`,
      bio: `Mahasiswa Pendidikan Ilmu Komputer angkatan ${newStuAngkatan} FPMIPA UPI.`,
      interests: ['Inovasi Digital', 'Ilmu Komputer'],
      password: 'juara',
    });
    if (ok) {
      setNewStuName('');
      setNewStuUsername('');
      setNewStuNim('');
      setNewStuEmail('');
    }
  };

  const handleAddLecturer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLecName.trim()) return;
    addLecturer({
      name: newLecName.trim(),
      nip: newLecNip.trim() || '-',
      email: newLecEmail.trim() || 'dosen.pilkom@upi.edu',
      expertise: ['Pendidikan Ilmu Komputer'],
    });
    setNewLecName('');
    setNewLecNip('');
    setNewLecEmail('');
  };

  const getNote = (id: string) => adminNotes[id] ?? '';
  const setNote = (id: string, val: string) =>
    setAdminNotes((prev) => ({ ...prev, [id]: val }));

  const barColors = ['#0B46C6', '#2DD4BF', '#BE123C', '#38BDF8', '#072B82', '#F59E0B'];

  return (
    <DashboardShell
      roleLabel="Admin Prodi PILKOM"
      userTitle="Operator & Koordinator Kemahasiswaan"
      userSubtitle={
        <div className="mt-1.5 text-xs leading-relaxed text-blue-100">
          <p>Program Studi Pendidikan Ilmu Komputer</p>
          <p className="text-blue-200/90">FPMIPA UPI</p>
        </div>
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(t) => setActiveTab(t as AdminTab)}
      headerActions={
        <>
          <div>
            <h1 className="font-[Poppins] text-lg font-extrabold text-slate-900">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-500">
              Pusat kendali analitik prodi, persetujuan final SKS, info lomba, dan master akun.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              exportAchievementsToCsv(db.achievements, db.students);
              pushToast('Laporan CSV Diunduh', 'Format siap digunakan untuk rekap SIMKATMAWA / SKPI.');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B46C6] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#072B82]"
          >
            <DownloadSimple size={16} aria-hidden="true" />
            Export Rekap CSV (SIMKATMAWA)
          </button>
        </>
      }
    >
      {/* TAB 1: STATISTIK & ANALITIK PRODI */}
      {activeTab === 'statistik' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Prestasi Terverifikasi</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0B46C6]">
                {verifiedAchievements.length}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {pendingExtAch} menunggu validasi
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Mahasiswa Berprestasi</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{uniqueAchieverCount}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Dari {db.students.length} akun aktif
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Delegasi Aktif</p>
              <p className="mt-1 text-2xl font-extrabold text-teal-700">{db.delegations.length}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {pendingExtDel} menunggu validasi
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Rekognisi SKS Lulus</p>
              <p className="mt-1 text-2xl font-extrabold text-[#BE123C]">
                {db.recognitions.filter((r) => r.status === 'Disetujui').length}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {pendingSksAdmin} menunggu approval final
              </p>
            </div>
          </div>

          {/* MONITORING STATUS PRODI PANEL */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Monitoring Status Prodi (Pantauan Alur &amp; Bottleneck)
                </h3>
                <p className="text-xs text-slate-500">
                  Klik kategori di bawah untuk melihat daftar pengajuan yang tertahan di tiap tahap.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('approval')}
                className="text-xs font-bold text-[#0B46C6] hover:underline"
              >
                Buka Antrean Validasi &amp; Approval
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {(
                [
                  {
                    id: 'team',
                    label: 'Tertahan Konfirmasi Tim',
                    count: monitoring.totalWaitingTeam,
                    hint: 'Anggota @tag belum konfirm',
                    tone: 'text-amber-700 border-amber-200 bg-amber-50/50',
                  },
                  {
                    id: 'validation',
                    label: 'Menunggu Validasi Dosbim/Admin',
                    count: monitoring.totalWaitingValidation,
                    hint: 'Delegasi & prestasi baru',
                    tone: 'text-[#0B46C6] border-blue-200 bg-blue-50/50',
                  },
                  {
                    id: 'revision',
                    label: 'Perlu Revisi Mahasiswa',
                    count: monitoring.totalNeedRevision,
                    hint: 'Menunggu perbaikan berkas',
                    tone: 'text-[#BE123C] border-rose-200 bg-rose-50/50',
                  },
                  {
                    id: 'unreported',
                    label: 'Delegasi Belum Lapor Hasil',
                    count: monitoring.delegationsPendingAchievementReport.length,
                    hint: 'Delegasi terverifikasi tanpa hasil',
                    tone: 'text-teal-800 border-teal-200 bg-teal-50/50',
                  },
                  {
                    id: 'sks',
                    label: 'Antrean Final SKS Admin',
                    count: monitoring.recognitionsWaitingAdmin.length,
                    hint: `+ ${monitoring.recognitionsWaitingDosbim.length} di Dosbim`,
                    tone: 'text-slate-900 border-slate-200 bg-slate-50',
                  },
                ] as const
              ).map((card) => {
                const active = monitoringFocus === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={() => setMonitoringFocus(card.id)}
                    className={`rounded-xl border p-3.5 text-left transition-all ${card.tone} ${
                      active ? 'ring-2 ring-[#0B46C6]' : 'hover:shadow-xs'
                    }`}
                  >
                    <p className="text-[11px] font-bold leading-snug">{card.label}</p>
                    <p className="mt-1 text-2xl font-extrabold">{card.count}</p>
                    <p className="mt-0.5 text-[10px] opacity-80">{card.hint}</p>
                  </button>
                );
              })}
            </div>

            {/* Monitoring Focus Detail List */}
            <div className="mt-4 rounded-xl border border-slate-200 bg-[#F4F7FC] p-4">
              {monitoringFocus === 'team' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Pengajuan dengan Anggota Tim Belum Mengonfirmasi (@tag)
                  </p>
                  {monitoring.totalWaitingTeam === 0 ? (
                    <p className="text-xs text-slate-500">Seluruh anggota tim telah mengonfirmasi.</p>
                  ) : (
                    <>
                      {monitoring.delegationsWaitingTeam.map((d) => {
                        const summary = getTeamConfirmationSummary(d.pilkomMembers);
                        return (
                          <div
                            key={d.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
                          >
                            <span>
                              <strong>[Delegasi] {d.competitionTitle}</strong> — Tim{' '}
                              {d.teamName ?? '-'}
                            </span>
                            <span className="font-semibold text-amber-700">
                              {summary.confirmed}/{summary.total} terkonfirmasi ({summary.pending}{' '}
                              menunggu)
                            </span>
                          </div>
                        );
                      })}
                      {monitoring.achievementsWaitingTeam.map((a) => {
                        const summary = getTeamConfirmationSummary(a.pilkomMembers);
                        return (
                          <div
                            key={a.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
                          >
                            <span>
                              <strong>[Prestasi] {getAchievementLabel(a)}</strong> — Tim {a.teamName ?? '-'}
                            </span>
                            <span className="font-semibold text-amber-700">
                              {summary.confirmed}/{summary.total} terkonfirmasi ({summary.pending}{' '}
                              menunggu)
                            </span>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}

              {monitoringFocus === 'validation' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Antrean Validasi Dosbim / Admin Prodi
                  </p>
                  {monitoring.totalWaitingValidation === 0 ? (
                    <p className="text-xs text-slate-500">Tidak ada antrean validasi saat ini.</p>
                  ) : (
                    <>
                      {monitoring.delegationsWaitingValidation.map((d) => (
                        <div
                          key={d.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
                        >
                          <span>
                            <strong>[Delegasi] {d.competitionTitle}</strong> — Pembimbing:{' '}
                            {d.advisor.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setApprovalSubTab('delegasi');
                              setActiveTab('approval');
                            }}
                            className="font-bold text-[#0B46C6] hover:underline"
                          >
                            Proses
                          </button>
                        </div>
                      ))}
                      {monitoring.achievementsWaitingValidation.map((a) => (
                        <div
                          key={a.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
                        >
                          <span>
                            <strong>[Prestasi] {getAchievementLabel(a)}</strong> — Pembimbing: {a.advisor.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setApprovalSubTab('prestasi');
                              setActiveTab('approval');
                            }}
                            className="font-bold text-[#0B46C6] hover:underline"
                          >
                            Proses
                          </button>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {monitoringFocus === 'revision' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Daftar Pengajuan Status Revisi / Ditolak
                  </p>
                  {monitoring.totalNeedRevision === 0 ? (
                    <p className="text-xs text-slate-500">Tidak ada pengajuan yang perlu revisi.</p>
                  ) : (
                    <>
                      {monitoring.delegationsNeedRevision.map((d) => (
                        <div
                          key={d.id}
                          className="rounded-lg bg-white px-3 py-2 text-xs text-slate-700"
                        >
                          <strong>[Delegasi] {d.competitionTitle}</strong> —{' '}
                          <span className="text-[#BE123C]">{d.revisionNote}</span>
                        </div>
                      ))}
                      {monitoring.achievementsNeedRevision.map((a) => (
                        <div
                          key={a.id}
                          className="rounded-lg bg-white px-3 py-2 text-xs text-slate-700"
                        >
                          <strong>[Prestasi] {getAchievementLabel(a)}</strong> —{' '}
                          <span className="text-[#BE123C]">{a.revisionNote}</span>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}

              {monitoringFocus === 'unreported' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Delegasi Terverifikasi yang Belum Melaporkan Hasil Prestasi
                  </p>
                  {monitoring.delegationsPendingAchievementReport.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Seluruh delegasi terverifikasi sudah memiliki laporan capaian.
                    </p>
                  ) : (
                    monitoring.delegationsPendingAchievementReport.map((d) => (
                      <div
                        key={d.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
                      >
                        <span>
                          <strong>{d.competitionTitle}</strong> — Tim {d.teamName ?? 'Individu'},
                          Pembimbing: {d.advisor.name}
                        </span>
                        <span
                          className={`bg-teal-700 px-2.5 py-0.5 font-bold text-white ${TAG_SHAPE_SM}`}
                        >
                          Menunggu Laporan Hasil
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {monitoringFocus === 'sks' && (
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-800">
                    Antrean Pengajuan Konversi SKS
                  </p>
                  {monitoring.recognitionsWaitingAdmin.length +
                    monitoring.recognitionsWaitingDosbim.length ===
                  0 ? (
                    <p className="text-xs text-slate-500">Tidak ada antrean konversi SKS.</p>
                  ) : (
                    <>
                      {monitoring.recognitionsWaitingAdmin.map((r) => {
                        const stu = db.students.find((s) => s.id === r.studentId);
                        return (
                          <div
                            key={r.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
                          >
                            <span>
                              <strong>[Siap Approval Admin] {r.targetCourse}</strong> — {stu?.name} (
                              {r.sksCredits} SKS)
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setApprovalSubTab('sks');
                                setActiveTab('approval');
                              }}
                              className="font-bold text-[#0B46C6] hover:underline"
                            >
                              Setujui Final
                            </button>
                          </div>
                        );
                      })}
                      {monitoring.recognitionsWaitingDosbim.map((r) => {
                        const stu = db.students.find((s) => s.id === r.studentId);
                        return (
                          <div
                            key={r.id}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-white px-3 py-2 text-xs"
                          >
                            <span>
                              <strong>[Menunggu Dosbim] {r.targetCourse}</strong> — {stu?.name} (
                              {r.sksCredits} SKS)
                            </span>
                            <span className="text-amber-700 font-semibold">Tahap Dosbim</span>
                          </div>
                        );
                      })}
                    </>
                  )}
                </div>
              )}
            </div>
          </section>

          {/* Charts Row */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Bar Chart: Tren Prestasi per Tahun & Tingkat */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-7">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Tren Prestasi Terverifikasi per Tahun
                  </h3>
                  <p className="text-xs text-slate-500">
                    Distribusi tingkat Regional, Nasional, Internasional, dan AMLI
                  </p>
                </div>
                <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#2DD4BF]" /> Regional
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#0B46C6]" /> Nasional
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-violet-700" /> AMLI
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-xs bg-[#BE123C]" /> Internasional
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                {yearlyStats.map((row) => (
                  <div key={row.year} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">Tahun {row.year}</span>
                      <span className="font-bold text-[#0B46C6]">
                        {row.total} Prestasi ({row.Internasional} Global, {row.Nasional} Nas,{' '}
                        {row.AMLI} AMLI, {row.Regional} Reg)
                      </span>
                    </div>
                    <div className="flex h-6 w-full overflow-hidden rounded-lg bg-slate-100">
                      {row.Regional > 0 && (
                        <div
                          style={{ width: `${(row.Regional / maxYearTotal) * 100}%` }}
                          className="flex items-center justify-center bg-[#2DD4BF] text-[10px] font-extrabold text-[#072B82]"
                          title={`Regional: ${row.Regional}`}
                        >
                          {row.Regional}
                        </div>
                      )}
                      {row.Nasional > 0 && (
                        <div
                          style={{ width: `${(row.Nasional / maxYearTotal) * 100}%` }}
                          className="flex items-center justify-center bg-[#0B46C6] text-[10px] font-extrabold text-white"
                          title={`Nasional: ${row.Nasional}`}
                        >
                          {row.Nasional}
                        </div>
                      )}
                      {row.AMLI > 0 && (
                        <div
                          style={{ width: `${(row.AMLI / maxYearTotal) * 100}%` }}
                          className="flex items-center justify-center bg-violet-700 text-[10px] font-extrabold text-white"
                          title={`AMLI: ${row.AMLI}`}
                        >
                          {row.AMLI}
                        </div>
                      )}
                      {row.Internasional > 0 && (
                        <div
                          style={{ width: `${(row.Internasional / maxYearTotal) * 100}%` }}
                          className="flex items-center justify-center bg-[#BE123C] text-[10px] font-extrabold text-white"
                          title={`Internasional: ${row.Internasional}`}
                        >
                          {row.Internasional}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Category Breakdown with direct % labels */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs lg:col-span-5">
              <h3 className="text-sm font-extrabold text-slate-900">
                Distribusi Kategori Lomba
              </h3>
              <p className="mb-4 text-xs text-slate-500">
                Proporsi bidang capaian mahasiswa PILKOM
              </p>

              <div className="space-y-3">
                {categoryBreakdown.map((item, idx) => (
                  <div key={item.category}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">{item.category}</span>
                      <span className="font-bold text-slate-900">
                        {item.count} ({item.percent}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        style={{
                          width: `${item.percent}%`,
                          backgroundColor: barColors[idx % barColors.length],
                        }}
                        className="h-full rounded-full transition-all"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Summary Table Fallback (Accessible & Scannable) */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-sm font-extrabold text-slate-900">
                Rekapitulasi Seluruh Prestasi Prodi PILKOM
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4F7FC] text-[11px] font-bold uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Tahun</th>
                    <th className="px-4 py-3">Judul &amp; Kompetisi</th>
                    <th className="px-4 py-3">Capaian</th>
                    <th className="px-4 py-3">Dosen Pembimbing</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {db.achievements.map((a) => (
                    <tr key={a.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-bold text-slate-700">{a.year}</td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-slate-900">{getAchievementHeadline(a)}</p>
                        <p className="text-slate-500">{getAchievementMetaLine(a)}</p>
                        {a.title && (
                          <p className="text-[11px] text-slate-500">Karya: {a.title}</p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1">
                          <RankBadge rank={a.rank} />
                          <LevelBadge level={a.level} />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {a.advisor.name}
                        {a.advisor.type === 'external' && (
                          <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                            Luar PILKOM
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge status={a.status} />
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => openAchievementDetail(a.id)}
                          className="font-bold text-[#0B46C6] hover:underline"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VALIDASI & PERSETUJUAN FINAL */}
      {activeTab === 'approval' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 bg-white p-3">
            <button
              type="button"
              onClick={() => setApprovalSubTab('sks')}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                approvalSubTab === 'sks'
                  ? 'bg-[#0B46C6] text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Approval Final Konversi SKS ({db.recognitions.length})
            </button>
            <button
              type="button"
              onClick={() => setApprovalSubTab('prestasi')}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                approvalSubTab === 'prestasi'
                  ? 'bg-[#0B46C6] text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Validasi Prestasi ({db.achievements.length})
            </button>
            <button
              type="button"
              onClick={() => setApprovalSubTab('delegasi')}
              className={`rounded-xl px-4 py-2 text-xs font-bold ${
                approvalSubTab === 'delegasi'
                  ? 'bg-[#0B46C6] text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              Validasi Delegasi ({db.delegations.length})
            </button>
          </div>

          {approvalSubTab === 'sks' && (
            <div className="space-y-3">
              {db.recognitions.map((r) => {
                const stu = db.students.find((s) => s.id === r.studentId);
                const ach = db.achievements.find((a) => a.id === r.achievementId);
                return (
                  <div
                    key={r.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="mb-1.5 flex items-center gap-2">
                          <StatusBadge status={r.status} />
                          <span className="text-xs font-bold text-slate-600">
                            {r.sksCredits} SKS ({r.semester})
                          </span>
                        </div>
                        <h4 className="text-base font-extrabold text-slate-900">{r.targetCourse}</h4>
                        <p className="text-xs text-[#0B46C6]">
                          {ach?.rank} {ach?.level} — {ach ? getAchievementLabel(ach) : ''}
                        </p>
                      </div>
                      {stu && <StudentChip studentId={stu.id} compact />}
                    </div>

                    {r.advisorNote && (
                      <p className="mt-2.5 rounded-xl bg-blue-50/70 px-3 py-2 text-xs text-slate-700">
                        <strong>Rekomendasi Dosbim:</strong> {r.advisorNote}
                      </p>
                    )}

                    {(r.status === 'Menunggu Persetujuan Admin Prodi' ||
                      (r.status === 'Menunggu Rekomendasi Dosbim' &&
                        ach?.advisor.type === 'external')) && (
                      <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row">
                        <input
                          type="text"
                          aria-label={`Catatan Admin Prodi untuk ${stu?.name}`}
                          value={getNote(r.id)}
                          onChange={(e) => setNote(r.id, e.target.value)}
                          placeholder="Catatan SK / persetujuan final prodi..."
                          className="flex-1 rounded-xl border border-slate-200 bg-[#F4F7FC] px-3 py-2 text-xs"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              reviewRecognitionAdmin(
                                r.id,
                                true,
                                getNote(r.id) ||
                                  'Disetujui Kaprodi/Admin PILKOM untuk konversi nilai pada SIAK.'
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <CheckCircle size={14} weight="fill" aria-hidden="true" />
                            Setujui Final SKS
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              reviewRecognitionAdmin(
                                r.id,
                                false,
                                getNote(r.id) || 'Kuota konversi semester ini belum terpenuhi.'
                              )
                            }
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700"
                          >
                            <X size={14} aria-hidden="true" />
                            Tolak
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {approvalSubTab === 'prestasi' && (
            <div className="space-y-3">
              {db.achievements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <RankBadge rank={a.rank} />
                        <LevelBadge level={a.level} />
                        <StatusBadge status={a.status} />
                        {a.advisor.type === 'external' && (
                          <span
                            className={`bg-amber-600 px-2.5 py-0.5 text-[11px] font-bold text-white ${TAG_SHAPE_SM}`}
                          >
                            Dosbim Luar PILKOM (Verifikasi Admin)
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900">
                        {getAchievementHeadline(a)}
                      </h4>
                      <p className="mt-0.5 text-xs font-medium text-slate-700">
                        {getAchievementMetaLine(a)}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Pembimbing: {a.advisor.name}
                      </p>
                      {a.title && (
                        <p className="mt-0.5 text-xs text-slate-600">
                          Karya: <strong>{a.title}</strong>
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => openAchievementDetail(a.id)}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0B46C6]"
                    >
                      <Certificate size={15} aria-hidden="true" />
                      Detail
                    </button>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row">
                    <input
                      type="text"
                      aria-label={`Catatan Admin untuk prestasi ${getAchievementLabel(a)}`}
                      value={getNote(a.id)}
                      onChange={(e) => setNote(a.id, e.target.value)}
                      placeholder="Catatan verifikasi Admin Prodi..."
                      className="flex-1 rounded-xl border border-slate-200 bg-[#F4F7FC] px-3 py-2 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          verifyAchievement(a.id, 'Terverifikasi', 'Admin Prodi PILKOM', getNote(a.id))
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Check size={14} weight="bold" aria-hidden="true" />
                        Verifikasi
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          verifyAchievement(
                            a.id,
                            'Ditolak',
                            'Admin Prodi PILKOM',
                            getNote(a.id) || 'Berkas perlu dilengkapi.'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                      >
                        <X size={14} aria-hidden="true" />
                        Tolak
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {approvalSubTab === 'delegasi' && (
            <div className="space-y-3">
              {db.delegations.map((d) => (
                <div
                  key={d.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <LevelBadge level={d.level} />
                        <StatusBadge status={d.status} />
                        {d.advisor.type === 'external' && (
                          <span
                            className={`bg-amber-600 px-2.5 py-0.5 text-[11px] font-bold text-white ${TAG_SHAPE_SM}`}
                          >
                            Dosbim Luar PILKOM (Verifikasi Admin)
                          </span>
                        )}
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900">
                        {d.competitionTitle}
                      </h4>
                      <p className="mt-0.5 text-xs font-medium text-slate-700">{d.organizer}</p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        Pembimbing: {d.advisor.name} ({d.advisor.institution})
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3 sm:flex-row">
                    <input
                      type="text"
                      aria-label={`Catatan Admin untuk delegasi ${d.competitionTitle}`}
                      value={getNote(d.id)}
                      onChange={(e) => setNote(d.id, e.target.value)}
                      placeholder="Catatan validasi Admin Prodi..."
                      className="flex-1 rounded-xl border border-slate-200 bg-[#F4F7FC] px-3 py-2 text-xs"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          verifyDelegation(d.id, 'Terverifikasi', 'Admin Prodi PILKOM', getNote(d.id))
                        }
                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Check size={14} weight="bold" aria-hidden="true" />
                        Setujui Delegasi
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          verifyDelegation(
                            d.id,
                            'Ditolak',
                            'Admin Prodi PILKOM',
                            getNote(d.id) || 'Mohon perbaiki dokumen pendaftaran.'
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700"
                      >
                        <X size={14} aria-hidden="true" />
                        Tolak
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MANAJEMEN PAPAN INFO LOMBA (CRUD) */}
      {activeTab === 'lomba' && (
        <div className="space-y-6">
          <form
            onSubmit={handleAddCompetition}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
          >
            <h3 className="text-sm font-extrabold text-slate-900">
              Tambah Informasi Lomba Baru (Otomatis Tayang di Guest &amp; Mahasiswa)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="adm-comp-title" className="mb-1 block text-xs font-semibold text-slate-700">
                  Nama Lomba *
                </label>
                <input
                  id="adm-comp-title"
                  type="text"
                  required
                  value={compTitle}
                  onChange={(e) => setCompTitle(e.target.value)}
                  placeholder="Contoh: Hackathon Merdeka Digital 2027"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="adm-comp-org" className="mb-1 block text-xs font-semibold text-slate-700">
                  Penyelenggara *
                </label>
                <input
                  id="adm-comp-org"
                  type="text"
                  required
                  value={compOrganizer}
                  onChange={(e) => setCompOrganizer(e.target.value)}
                  placeholder="Contoh: Kemkomdigi RI"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="adm-comp-cat" className="mb-1 block text-xs font-semibold text-slate-700">
                  Kategori
                </label>
                <CustomSelect
                  id="adm-comp-cat"
                  ariaLabel="Kategori"
                  size="sm"
                  surface="soft"
                  value={compCat}
                  onChange={(val) => setCompCat(val as CompetitionCategory)}
                  options={CATEGORIES.map((c) => ({ value: c, label: c }))}
                />
              </div>
              <div>
                <label htmlFor="adm-comp-lvl" className="mb-1 block text-xs font-semibold text-slate-700">
                  Tingkat
                </label>
                <CustomSelect
                  id="adm-comp-lvl"
                  ariaLabel="Tingkat"
                  size="sm"
                  surface="soft"
                  value={compLevel}
                  onChange={(val) => setCompLevel(val as CompetitionLevel)}
                  options={LEVELS.map((l) => ({ value: l, label: l }))}
                />
              </div>
              <div>
                <label htmlFor="adm-comp-dl" className="mb-1 block text-xs font-semibold text-slate-700">
                  Tenggat Pendaftaran
                </label>
                <input
                  id="adm-comp-dl"
                  type="date"
                  value={compDeadline}
                  onChange={(e) => setCompDeadline(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="adm-comp-ev" className="mb-1 block text-xs font-semibold text-slate-700">
                  Tanggal Pelaksanaan
                </label>
                <input
                  id="adm-comp-ev"
                  type="date"
                  value={compEventDate}
                  onChange={(e) => setCompEventDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="adm-comp-branches" className="mb-1 block text-xs font-semibold text-slate-700">
                  Cabang Lomba (pisahkan koma)
                </label>
                <input
                  id="adm-comp-branches"
                  type="text"
                  value={compBranches}
                  onChange={(e) => setCompBranches(e.target.value)}
                  placeholder="Contoh: UI/UX, Web Dev, Cyber Security"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label htmlFor="adm-comp-poster" className="mb-1 block text-xs font-semibold text-slate-700">
                  Poster Lomba (PNG/JPG)
                </label>
                <input
                  id="adm-comp-poster"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') setCompPosterUrl(reader.result);
                    };
                    reader.readAsDataURL(f);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs"
                />
              </div>
            </div>
            <div>
              <label htmlFor="adm-comp-desc" className="mb-1 block text-xs font-semibold text-slate-700">
                Catatan Tambahan (Opsional)
              </label>
              <input
                id="adm-comp-desc"
                type="text"
                value={compDesc}
                onChange={(e) => setCompDesc(e.target.value)}
                placeholder="Deskripsi singkat syarat tim & fokus lomba..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              />
            </div>
            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B46C6] px-4 py-2 text-xs font-bold text-white hover:bg-[#072B82]"
              >
                <Plus size={15} aria-hidden="true" />
                Publikasikan Info Lomba
              </button>
            </div>
          </form>

          <div className="space-y-3">
            {db.competitions.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  {c.posterUrl && (
                    <img
                      src={c.posterUrl}
                      alt={c.title}
                      className="h-14 w-11 shrink-0 rounded-lg border border-slate-200 object-cover"
                    />
                  )}
                  <div>
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <LevelBadge level={c.level} label={c.levelLabel} />
                      <span className="text-xs font-semibold text-slate-500">{c.category}</span>
                      <span
                        className={`px-2.5 py-0.5 text-[10px] font-bold text-white ${TAG_SHAPE_SM} ${
                          c.isOpen ? 'bg-emerald-700' : 'bg-slate-600'
                        }`}
                      >
                        {c.isOpen ? 'Pendaftaran Buka' : 'Ditutup'}
                      </span>
                    </div>
                    <p className="text-sm font-extrabold text-slate-900">{c.title}</p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {c.organizer} — Tenggat {c.deadlineLabel || formatDateID(c.deadline)}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => updateCompetition(c.id, { isOpen: !c.isOpen })}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    {c.isOpen ? 'Tutup Lomba' : 'Buka Lomba'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCompetition(c.id)}
                    aria-label={`Hapus lomba ${c.title}`}
                    className="rounded-xl border border-rose-200 p-2 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: AKUN MAHASISWA & DIREKTORI DOSEN PILKOM */}
      {activeTab === 'pengguna' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Student Accounts */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2">
              <GraduationCap size={20} className="text-[#0B46C6]" aria-hidden="true" />
              <h3 className="text-sm font-extrabold text-slate-900">
                Akun Mahasiswa PILKOM ({db.students.length})
              </h3>
            </div>

            <form onSubmit={handleAddStudent} className="space-y-2.5 rounded-xl bg-[#F4F7FC] p-3.5">
              <p className="text-xs font-bold text-slate-700">Tambah Akun Mahasiswa Baru</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  aria-label="Nama mahasiswa baru"
                  value={newStuName}
                  onChange={(e) => setNewStuName(e.target.value)}
                  placeholder="Nama Lengkap"
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  required
                  aria-label="Username mahasiswa baru"
                  value={newStuUsername}
                  onChange={(e) => setNewStuUsername(e.target.value)}
                  placeholder="@username"
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  required
                  aria-label="NIM mahasiswa baru"
                  value={newStuNim}
                  onChange={(e) => setNewStuNim(e.target.value)}
                  placeholder="NIM (misal 2501234)"
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  aria-label="Angkatan mahasiswa baru"
                  value={newStuAngkatan}
                  onChange={(e) => setNewStuAngkatan(e.target.value)}
                  placeholder="Angkatan (2025)"
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  aria-label="Email UPI mahasiswa baru"
                  value={newStuEmail}
                  onChange={(e) => setNewStuEmail(e.target.value)}
                  placeholder="email@upi.edu"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-[#0B46C6] px-3 py-1.5 text-xs font-bold text-white"
                >
                  + Tambah
                </button>
              </div>
            </form>

            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {db.students.map((s) => {
                const achCount = verifiedAchievements.filter(
                  (a) => a.submitterStudentId === s.id || isStudentInRecord(a, s.id, true)
                ).length;
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{s.name}</p>
                      <p className="text-slate-600">
                        @{s.username} — NIM {s.nim} (Angkatan {s.angkatan})
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openPortfolio(s.id)}
                      className={`bg-[#0B46C6] px-3 py-1 font-bold text-white hover:bg-[#072B82] ${TAG_SHAPE_SM}`}
                    >
                      Portofolio ({achCount})
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lecturers Directory */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center gap-2">
              <ChalkboardTeacher size={20} className="text-[#0B46C6]" aria-hidden="true" />
              <h3 className="text-sm font-extrabold text-slate-900">
                Daftar Dosen Pembimbing PILKOM ({db.lecturers.length})
              </h3>
            </div>

            <form onSubmit={handleAddLecturer} className="space-y-2.5 rounded-xl bg-[#F4F7FC] p-3.5">
              <p className="text-xs font-bold text-slate-700">Tambah Dosen PILKOM</p>
              <input
                type="text"
                required
                aria-label="Nama dan gelar dosen"
                value={newLecName}
                onChange={(e) => setNewLecName(e.target.value)}
                placeholder="Nama lengkap & gelar..."
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  aria-label="NIP dosen"
                  value={newLecNip}
                  onChange={(e) => setNewLecNip(e.target.value)}
                  placeholder="NIP"
                  className="w-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="email"
                  aria-label="Email dosen"
                  value={newLecEmail}
                  onChange={(e) => setNewLecEmail(e.target.value)}
                  placeholder="email@upi.edu"
                  className="w-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="shrink-0 rounded-lg bg-[#0B46C6] px-3 py-1.5 text-xs font-bold text-white"
                >
                  + Tambah
                </button>
              </div>
            </form>

            <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
              {db.lecturers.map((l, idx) => (
                <div
                  key={l.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-900">
                      {idx + 1}. {l.name}
                    </p>
                    <p className="text-[11px] text-slate-500">{l.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteLecturer(l.id)}
                    aria-label={`Hapus ${l.name}`}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
