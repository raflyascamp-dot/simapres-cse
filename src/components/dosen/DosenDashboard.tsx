import React, { useMemo, useState } from 'react';
import {
  Certificate,
  Check,
  CheckCircle,
  ClipboardText,
  FilePdf,
  GraduationCap,
  SquaresFour,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type { RecognitionStatus, VerificationStatus } from '../../types/simprestasi';
import {
  TAG_SHAPE_SM,
  buildAchievementSteps,
  buildDelegationSteps,
  buildRecognitionSteps,
  formatDateID,
  getAchievementHeadline,
  getAchievementLabel,
  getAchievementMetaLine,
} from '../../utils/helpers';
import { DashboardShell, type SidebarNavItem } from '../layout/DashboardShell';
import { LevelBadge, RankBadge, StatusBadge } from '../shared/StatusBadge';
import { StatusStepper } from '../shared/StatusStepper';
import { StudentChip } from '../shared/StudentChip';

type DosenTab = 'ringkasan' | 'verifikasi' | 'rekognisi';

export const DosenDashboard: React.FC = () => {
  const {
    db,
    currentLecturerId,
    currentLecturer,
    openAchievementDetail,
    verifyDelegation,
    verifyAchievement,
    reviewRecognitionAdvisor,
  } = useApp();

  const [activeTab, setActiveTab] = useState<DosenTab>('ringkasan');
  const [verifSubTab, setVerifSubTab] = useState<'delegasi' | 'prestasi'>('delegasi');
  const [statusFilter, setStatusFilter] = useState<VerificationStatus | 'Semua'>('Semua');
  const [sksStatusFilter, setSksStatusFilter] = useState<RecognitionStatus | 'Semua'>('Semua');
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const advisorNameForAction = currentLecturer?.name ?? 'Koordinator Dosbim PILKOM';

  const matchesCurrentLecturer = (advisor: { type: string; lecturerId?: string }) => {
    if (currentLecturerId === 'all') return true;
    return advisor.type === 'pilkom' && advisor.lecturerId === currentLecturerId;
  };

  const guidedDelegations = useMemo(
    () => db.delegations.filter((d) => matchesCurrentLecturer(d.advisor)),
    [db.delegations, currentLecturerId]
  );

  const guidedAchievements = useMemo(
    () => db.achievements.filter((a) => matchesCurrentLecturer(a.advisor)),
    [db.achievements, currentLecturerId]
  );

  const guidedRecognitions = useMemo(
    () =>
      db.recognitions.filter((r) => {
        const ach = db.achievements.find((a) => a.id === r.achievementId);
        return ach ? matchesCurrentLecturer(ach.advisor) : false;
      }),
    [db.recognitions, db.achievements, currentLecturerId]
  );

  const pendingDelCount = guidedDelegations.filter((d) => d.status === 'Menunggu Validasi').length;
  const pendingAchCount = guidedAchievements.filter((a) => a.status === 'Menunggu Validasi').length;
  const revisionDelCount = guidedDelegations.filter((d) => d.status === 'Ditolak').length;
  const revisionAchCount = guidedAchievements.filter((a) => a.status === 'Ditolak').length;
  const pendingRecCount = guidedRecognitions.filter(
    (r) => r.status === 'Menunggu Rekomendasi Dosbim'
  ).length;

  const filteredDelegations = guidedDelegations.filter(
    (d) => statusFilter === 'Semua' || d.status === statusFilter
  );
  const filteredAchievements = guidedAchievements.filter(
    (a) => statusFilter === 'Semua' || a.status === statusFilter
  );
  const filteredRecognitions = guidedRecognitions.filter(
    (r) => sksStatusFilter === 'Semua' || r.status === sksStatusFilter
  );

  const navItems: SidebarNavItem[] = [
    {
      id: 'ringkasan',
      label: 'Dashboard Bimbingan',
      icon: <SquaresFour size={18} aria-hidden="true" />,
    },
    {
      id: 'verifikasi',
      label: 'Verifikasi Delegasi & Prestasi',
      icon: <ClipboardText size={18} aria-hidden="true" />,
      badgeCount: pendingDelCount + pendingAchCount,
    },
    {
      id: 'rekognisi',
      label: 'Rekomendasi Konversi SKS',
      icon: <GraduationCap size={18} aria-hidden="true" />,
      badgeCount: pendingRecCount,
    },
  ];

  const getNote = (id: string) => noteDrafts[id] ?? '';
  const setNote = (id: string, val: string) =>
    setNoteDrafts((prev) => ({ ...prev, [id]: val }));

  return (
    <DashboardShell
      roleLabel="Portal Dosen Pembimbing"
      userTitle={currentLecturer?.name ?? 'Semua Dosen Pembimbing PILKOM'}
      userSubtitle={
        currentLecturer ? (
          <div className="mt-2.5 space-y-1 border-t border-white/15 pt-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-blue-200/80">NIP</span>
              <span className="font-semibold text-white">{currentLecturer.nip}</span>
            </div>
            <p className="text-[11px] leading-relaxed text-blue-100/90">
              {currentLecturer.expertise.join(', ')}
            </p>
          </div>
        ) : (
          'Mode peninjauan seluruh bimbingan dosen PILKOM'
        )
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(t) => setActiveTab(t as DosenTab)}
      headerActions={
        <>
          <div>
            <h1 className="font-[Poppins] text-lg font-extrabold text-slate-900">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-500">
              Validasi pendaftaran delegasi lomba, bukti sertifikat capaian, dan rekomendasi SKS.
            </p>
          </div>
          <span className={`bg-[#072B82] px-3.5 py-1.5 text-xs font-bold text-white ${TAG_SHAPE_SM}`}>
            {pendingDelCount + pendingAchCount + pendingRecCount} item menunggu tindakan
          </span>
        </>
      }
    >
      {/* TAB 1: DASHBOARD BIMBINGAN */}
      {activeTab === 'ringkasan' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Delegasi Perlu Validasi</p>
              <p className="mt-1 text-2xl font-extrabold text-amber-600">{pendingDelCount}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Dari {guidedDelegations.length} bimbingan
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Prestasi Perlu Validasi</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0B46C6]">{pendingAchCount}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Dari {guidedAchievements.length} laporan
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">SKS Perlu Rekomendasi</p>
              <p className="mt-1 text-2xl font-extrabold text-[#BE123C]">{pendingRecCount}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Dari {guidedRecognitions.length} pengajuan
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Perlu Revisi Mahasiswa</p>
              <p className="mt-1 text-2xl font-extrabold text-rose-700">
                {revisionDelCount + revisionAchCount}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {guidedAchievements.filter((a) => a.status === 'Terverifikasi').length} prestasi
                terverifikasi
              </p>
            </div>
          </div>

          {/* Revision Monitoring Strip */}
          {revisionDelCount + revisionAchCount > 0 && (
            <section className="rounded-2xl border border-rose-200 bg-rose-50/40 p-5 shadow-2xs">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-extrabold text-rose-950">
                    Pemantauan Revisi Mahasiswa ({revisionDelCount + revisionAchCount})
                  </h3>
                  <p className="text-xs text-rose-800">
                    Pengajuan berikut dikembalikan untuk diperbaiki mahasiswa bimbingan.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('Ditolak');
                    setVerifSubTab(revisionDelCount > 0 ? 'delegasi' : 'prestasi');
                    setActiveTab('verifikasi');
                  }}
                  className="rounded-xl bg-[#BE123C] px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
                >
                  Pantau di Verifikasi
                </button>
              </div>
              <div className="space-y-2">
                {guidedDelegations
                  .filter((d) => d.status === 'Ditolak')
                  .map((d) => (
                    <div
                      key={d.id}
                      className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs"
                    >
                      <p className="font-bold text-slate-900">[Delegasi] {d.competitionTitle}</p>
                      <p className="text-rose-800">Catatan: {d.revisionNote}</p>
                    </div>
                  ))}
                {guidedAchievements
                  .filter((a) => a.status === 'Ditolak')
                  .map((a) => (
                    <div
                      key={a.id}
                      className="rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-xs"
                    >
                      <p className="font-bold text-slate-900">[Prestasi] {getAchievementLabel(a)}</p>
                      <p className="text-rose-800">Catatan: {a.revisionNote}</p>
                    </div>
                  ))}
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-900">
                Antrean Prioritas Bimbingan
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('verifikasi')}
                className="text-xs font-bold text-[#0B46C6] hover:underline"
              >
                Buka Halaman Verifikasi
              </button>
            </div>

            {pendingDelCount + pendingAchCount + pendingRecCount === 0 ? (
              <div className="rounded-xl border border-[#DCE8FF] bg-[#F1F7FF] px-4 py-3.5 text-xs text-slate-700">
                <p className="leading-relaxed">
                  Semua bimbingan untuk dosen ini sudah selesai diproses. Kamu bisa mengganti akun
                  dosen di bar atas (misal pilih <strong className="text-slate-900">Semua Dosen PILKOM</strong> atau{' '}
                  <strong className="text-slate-900">Yogi Prasetyo, M.Kom.</strong>) untuk melihat antrean bimbingan lainnya.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {guidedDelegations
                  .filter((d) => d.status === 'Menunggu Validasi')
                  .map((d) => (
                    <div
                      key={d.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/40 px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-amber-800">[Delegasi] </span>
                        <strong className="text-slate-900">{d.competitionTitle}</strong>
                        <p className="mt-0.5 text-slate-600">
                          Tim {d.teamName ?? 'Individu'} — Diajukan {formatDateID(d.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setVerifSubTab('delegasi');
                          setActiveTab('verifikasi');
                        }}
                        className="rounded-lg bg-[#0B46C6] px-3 py-1.5 font-bold text-white"
                      >
                        Periksa Berkas
                      </button>
                    </div>
                  ))}

                {guidedAchievements
                  .filter((a) => a.status === 'Menunggu Validasi')
                  .map((a) => (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/40 px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#0B46C6]">[Prestasi {a.rank}] </span>
                        <strong className="text-slate-900">{getAchievementHeadline(a)}</strong>
                        <p className="text-slate-500">{getAchievementMetaLine(a)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setVerifSubTab('prestasi');
                          setActiveTab('verifikasi');
                        }}
                        className="rounded-lg bg-[#0B46C6] px-3 py-1.5 font-bold text-white"
                      >
                        Verifikasi Capaian
                      </button>
                    </div>
                  ))}

                {guidedRecognitions
                  .filter((r) => r.status === 'Menunggu Rekomendasi Dosbim')
                  .map((r) => (
                    <div
                      key={r.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50/40 px-4 py-3 text-xs"
                    >
                      <div>
                        <span className="font-bold text-[#BE123C]">[Konversi SKS] </span>
                        <strong className="text-slate-900">{r.targetCourse}</strong>
                        <p className="text-slate-600">
                          {r.sksCredits} SKS ({r.semester})
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab('rekognisi')}
                        className="rounded-lg bg-[#BE123C] px-3 py-1.5 font-bold text-white"
                      >
                        Tinjau Rekomendasi
                      </button>
                    </div>
                  ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: VERIFIKASI DELEGASI & PRESTASI */}
      {activeTab === 'verifikasi' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setVerifSubTab('delegasi')}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  verifSubTab === 'delegasi'
                    ? 'bg-[#0B46C6] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Delegasi Lomba ({guidedDelegations.length})
              </button>
              <button
                type="button"
                onClick={() => setVerifSubTab('prestasi')}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                  verifSubTab === 'prestasi'
                    ? 'bg-[#0B46C6] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Laporan Prestasi ({guidedAchievements.length})
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'Semua', label: 'Semua' },
                  { id: 'Menunggu Validasi', label: 'Menunggu Validasi' },
                  { id: 'Ditolak', label: 'Perlu Revisi' },
                  { id: 'Terverifikasi', label: 'Terverifikasi' },
                ] as const
              ).map((st) => {
                const list = verifSubTab === 'delegasi' ? guidedDelegations : guidedAchievements;
                const count =
                  st.id === 'Semua' ? list.length : list.filter((x) => x.status === st.id).length;
                const active = statusFilter === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStatusFilter(st.id)}
                    className={`border px-3 py-1.5 text-xs font-bold transition-all ${TAG_SHAPE_SM} ${
                      active
                        ? 'border-[#072B82] bg-[#072B82] text-white shadow-2xs'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-[#0B46C6] hover:text-[#0B46C6]'
                    }`}
                  >
                    {st.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {verifSubTab === 'delegasi' ? (
            <div className="space-y-4">
              {filteredDelegations.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                  Tidak ada data delegasi bimbingan sesuai filter.
                </div>
              ) : (
                filteredDelegations.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <LevelBadge level={d.level} />
                          <StatusBadge status={d.status} />
                        </div>
                        <h4 className="text-base font-extrabold text-slate-900">
                          {d.competitionTitle}
                        </h4>
                        <p className="mt-0.5 text-xs font-medium text-slate-700">{d.organizer}</p>
                        <p className="mt-0.5 text-xs text-slate-600">
                          Pembimbing: <strong>{d.advisor.name}</strong>
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
                        <FilePdf size={15} className="text-[#BE123C]" aria-hidden="true" />
                        {d.registrationProofName}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-slate-600">{d.notes}</p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {d.pilkomMembers.map((m) => (
                        <StudentChip
                          key={m.studentId}
                          studentId={m.studentId}
                          roleInTeam={m.roleInTeam}
                          confirmationStatus={m.confirmationStatus}
                          showConfirmation={d.participationType === 'Tim'}
                          compact
                        />
                      ))}
                      {d.externalMembers.map((ext) => (
                        <span
                          key={ext.id}
                          className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                        >
                          {ext.name} ({ext.department})
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 border-t border-[#E8F0FF] pt-4">
                      <StatusStepper steps={buildDelegationSteps(d)} compact />
                    </div>

                    {d.revisionNote && (
                      <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
                        <strong>Catatan Revisi Terakhir ({formatDateID(d.updatedAt)}):</strong>{' '}
                        {d.revisionNote}
                      </div>
                    )}

                    {/* Verification Action Panel */}
                    <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        aria-label={`Catatan revisi untuk ${d.competitionTitle}`}
                        value={getNote(d.id)}
                        onChange={(e) => setNote(d.id, e.target.value)}
                        placeholder="Catatan validasi / alasan revisi (wajib jika ditolak)..."
                        className="flex-1 rounded-xl border border-[#D8E7FF] bg-[#F1F7FF] px-3 py-2 text-xs text-slate-900 placeholder:text-[#6A85B2] focus:border-[#0B46C6] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0B46C6]/10"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            verifyDelegation(
                              d.id,
                              'Terverifikasi',
                              advisorNameForAction,
                              getNote(d.id)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check size={14} weight="bold" aria-hidden="true" />
                          Verifikasi
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            verifyDelegation(
                              d.id,
                              'Ditolak',
                              advisorNameForAction,
                              getNote(d.id) || 'Mohon lengkapi bukti pendaftaran resmi panitia.'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <X size={14} aria-hidden="true" />
                          Tolak / Revisi
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAchievements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
                  Tidak ada laporan prestasi bimbingan sesuai filter.
                </div>
              ) : (
                filteredAchievements.map((a) => (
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
                        </div>
                        <h4 className="text-base font-extrabold text-slate-900">
                          {getAchievementHeadline(a)}
                        </h4>
                        <p className="text-xs font-medium text-[#0B46C6]">
                          {getAchievementMetaLine(a)} ({a.year})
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
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8E7FF] bg-[#F1F7FF] px-3 py-1.5 text-xs font-bold text-[#0B46C6] hover:bg-[#E6F0FF]"
                      >
                        <Certificate size={15} aria-hidden="true" />
                        Periksa Sertifikat &amp; Foto
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {a.pilkomMembers.map((m) => (
                        <StudentChip
                          key={m.studentId}
                          studentId={m.studentId}
                          roleInTeam={m.roleInTeam}
                          confirmationStatus={m.confirmationStatus}
                          showConfirmation={a.participationType === 'Tim'}
                          compact
                        />
                      ))}
                    </div>

                    <div className="mt-4 border-t border-[#E8F0FF] pt-4">
                      <StatusStepper steps={buildAchievementSteps(a)} compact />
                    </div>

                    {a.revisionNote && (
                      <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-900">
                        <strong>Catatan Revisi Terakhir:</strong> {a.revisionNote}
                      </div>
                    )}

                    <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        aria-label={`Catatan revisi untuk ${getAchievementLabel(a)}`}
                        value={getNote(a.id)}
                        onChange={(e) => setNote(a.id, e.target.value)}
                        placeholder="Catatan validasi atau revisi berkas sertifikat..."
                        className="flex-1 rounded-xl border border-[#D8E7FF] bg-[#F1F7FF] px-3 py-2 text-xs text-slate-900 placeholder:text-[#6A85B2] focus:border-[#0B46C6] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0B46C6]/10"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            verifyAchievement(
                              a.id,
                              'Terverifikasi',
                              advisorNameForAction,
                              getNote(a.id)
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle size={14} weight="fill" aria-hidden="true" />
                          Verifikasi Prestasi
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            verifyAchievement(
                              a.id,
                              'Ditolak',
                              advisorNameForAction,
                              getNote(a.id) || 'Mohon unggah ulang sertifikat resmi yang terbaca jelas.'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100"
                        >
                          <WarningCircle size={14} aria-hidden="true" />
                          Tolak / Revisi
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REKOMENDASI KONVERSI SKS */}
      {activeTab === 'rekognisi' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-3">
            <span className="text-xs font-bold text-slate-700">
              Filter Pemantauan Status Konversi SKS:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'Semua', label: 'Semua' },
                  { id: 'Menunggu Rekomendasi Dosbim', label: 'Perlu Rekomendasi' },
                  { id: 'Menunggu Persetujuan Admin Prodi', label: 'Di Admin Prodi' },
                  { id: 'Disetujui', label: 'Disetujui' },
                  { id: 'Ditolak', label: 'Ditolak' },
                ] as const
              ).map((st) => {
                const count =
                  st.id === 'Semua'
                    ? guidedRecognitions.length
                    : guidedRecognitions.filter((r) => r.status === st.id).length;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setSksStatusFilter(st.id)}
                    className={`border px-3 py-1.5 text-xs font-bold transition-all ${TAG_SHAPE_SM} ${
                      sksStatusFilter === st.id
                        ? 'border-[#072B82] bg-[#072B82] text-white shadow-2xs'
                        : 'border-slate-300 bg-white text-slate-700 hover:border-[#0B46C6] hover:text-[#0B46C6]'
                    }`}
                  >
                    {st.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {filteredRecognitions.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-xs text-slate-500">
              Belum ada pengajuan konversi SKS sesuai filter untuk dosen bimbingan yang dipilih.
            </div>
          ) : (
            filteredRecognitions.map((r) => {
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
                        <span
                          className={`bg-slate-800 px-2.5 py-0.5 text-xs font-bold text-white ${TAG_SHAPE_SM}`}
                        >
                          {r.sksCredits} SKS ({r.semester})
                        </span>
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900">{r.targetCourse}</h4>
                      <p className="text-xs text-[#0B46C6]">
                        Dasar Prestasi: {ach?.rank} {ach?.level} —{' '}
                        {ach ? getAchievementLabel(ach) : ''}
                      </p>
                    </div>
                    {stu && <StudentChip studentId={stu.id} compact />}
                  </div>

                  <p className="mt-3 rounded-xl border border-[#DCE8FF] bg-[#F1F7FF] p-3 text-xs text-slate-700">
                    <strong>Relevansi CPL:</strong> {r.relevanceNote}
                  </p>

                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <StatusStepper steps={buildRecognitionSteps(r)} compact />
                  </div>

                  {r.status === 'Menunggu Rekomendasi Dosbim' ? (
                    <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        aria-label={`Catatan rekomendasi SKS untuk ${stu?.name}`}
                        value={getNote(r.id)}
                        onChange={(e) => setNote(r.id, e.target.value)}
                        placeholder="Catatan rekomendasi akademik dosen pembimbing..."
                        className="flex-1 rounded-xl border border-[#D8E7FF] bg-[#F1F7FF] px-3 py-2 text-xs text-slate-900 placeholder:text-[#6A85B2] focus:border-[#0B46C6] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#0B46C6]/10"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            reviewRecognitionAdvisor(
                              r.id,
                              true,
                              getNote(r.id) ||
                                'Capaian kompetensi sesuai CPL mata kuliah. Direkomendasikan disetujui.'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-[#0B46C6] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#072B82]"
                        >
                          <Check size={14} weight="bold" aria-hidden="true" />
                          Setujui Rekomendasi
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reviewRecognitionAdvisor(
                              r.id,
                              false,
                              getNote(r.id) || 'Relevansi dengan mata kuliah tujuan belum mencukupi.'
                            )
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700"
                        >
                          <X size={14} aria-hidden="true" />
                          Tolak
                        </button>
                      </div>
                    </div>
                  ) : (
                    r.advisorNote && (
                      <p className="mt-3 text-xs text-slate-500">
                        <strong>Catatan Dosbim:</strong> {r.advisorNote}
                      </p>
                    )
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </DashboardShell>
  );
};
