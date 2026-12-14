import React from 'react';
import {
  CheckCircle,
  Copy,
  GraduationCap,
  Medal,
  Sparkle,
  Trophy,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import {
  TAG_SHAPE_SM,
  getAchievementHeadline,
  getAchievementMetaLine,
  getInitials,
  isStudentInRecord,
} from '../../utils/helpers';
import { ChampionPosterBanner } from './ChampionPosterBanner';
import { LevelBadge, RankBadge } from './StatusBadge';

export const StudentPortfolioModal: React.FC = () => {
  const {
    db,
    portfolioStudentId,
    closePortfolio,
    openAchievementDetail,
    pushToast,
  } = useApp();

  const student = db.students.find((s) => s.id === portfolioStudentId);
  if (!student) return null;

  // Show verified achievements where student is creator or confirmed team member
  const verifiedAchievements = db.achievements.filter(
    (a) =>
      a.status === 'Terverifikasi' &&
      (a.submitterStudentId === student.id || isStudentInRecord(a, student.id, true))
  );

  const goldCount = verifiedAchievements.filter(
    (a) => a.rank === 'Juara 1' || a.rank === 'Medali Emas'
  ).length;
  const nationalIntlCount = verifiedAchievements.filter(
    (a) => a.level === 'Nasional' || a.level === 'Internasional'
  ).length;
  const approvedSksCount = db.recognitions
    .filter((r) => r.studentId === student.id && r.status === 'Disetujui')
    .reduce((sum, r) => sum + r.sksCredits, 0);

  const copyPortfolioLink = () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/portfolio/${student.username}`;
    navigator.clipboard?.writeText(shareUrl);
    pushToast('Link Portofolio Disalin', `Tautan profil @${student.username} siap dibagikan.`);
  };

  return (
    <div
      className="fixed inset-0 z-[55] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-modal-title"
    >
      <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-200 bg-[#F4F7FC] shadow-2xl">
        {/* Top Hero Profile Banner */}
        <div className="relative overflow-hidden bg-[#072B82] px-6 py-7 text-white">
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              {student.photoUrl ? (
                <div className="flex h-20 w-20 shrink-0 items-end justify-center overflow-hidden rounded-2xl border-2 border-white/70 bg-[#2DD4BF] shadow-lg">
                  <img
                    src={student.photoUrl}
                    alt={student.name}
                    className="h-[92%] w-auto translate-y-[14%] object-contain object-bottom drop-shadow-md"
                  />
                </div>
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-white/70 bg-[#2DD4BF] text-xl font-extrabold text-[#072B82] shadow-lg">
                  {getInitials(student.name)}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 bg-[#2DD4BF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#072B82] ${TAG_SHAPE_SM}`}
                  >
                    <CheckCircle size={13} weight="fill" aria-hidden="true" />
                    Portofolio Resmi Mahasiswa PILKOM
                  </span>
                  <span
                    className={`bg-[#BE123C] px-2.5 py-0.5 text-[11px] font-bold text-white ${TAG_SHAPE_SM}`}
                  >
                    Angkatan {student.angkatan}
                  </span>
                </div>
                <h2 id="portfolio-modal-title" className="mt-1.5 text-xl font-extrabold sm:text-2xl">
                  {student.name}
                </h2>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-0.5 text-xs text-blue-100 sm:text-sm">
                  <span>@{student.username}</span>
                  <span>NIM {student.nim}</span>
                  <span>Pendidikan Ilmu Komputer FPMIPA UPI</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={copyPortfolioLink}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 text-xs font-semibold text-white backdrop-blur-xs hover:bg-white/25"
              >
                <Copy size={15} aria-hidden="true" />
                Salin Link
              </button>
              <button
                type="button"
                onClick={closePortfolio}
                aria-label="Tutup portofolio mahasiswa"
                className="rounded-xl bg-white/15 p-2 text-white hover:bg-white/25"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <p className="relative mt-4 max-w-2xl text-xs leading-relaxed text-blue-50/90 sm:text-sm">
            {student.bio}
          </p>

          <div className="relative mt-3 flex flex-wrap gap-1.5">
            {student.interests.map((tag) => (
              <span
                key={tag}
                className={`border border-white/25 bg-[#051E5E]/80 px-2.5 py-0.5 text-[11px] font-semibold text-white ${TAG_SHAPE_SM}`}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Portfolio Content */}
        <div className="space-y-6 p-6">
          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Prestasi Terverifikasi</p>
              <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-[#0B46C6]">
                {verifiedAchievements.length}
                <Trophy size={20} weight="fill" className="text-amber-500" aria-hidden="true" />
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Juara 1 / Emas</p>
              <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-slate-900">
                {goldCount}
                <Medal size={20} weight="fill" className="text-[#2DD4BF]" aria-hidden="true" />
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Nasional &amp; Global</p>
              <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-slate-900">
                {nationalIntlCount}
                <Sparkle size={20} weight="fill" className="text-[#BE123C]" aria-hidden="true" />
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Konversi SKS Lulus</p>
              <p className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-emerald-700">
                {approvedSksCount} SKS
                <GraduationCap size={20} weight="fill" aria-hidden="true" />
              </p>
            </div>
          </div>

          {/* Achievement List */}
          <div>
            <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-700">
              Rekam Jejak Prestasi Terverifikasi
            </h3>
            {verifiedAchievements.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
                Belum ada prestasi berstatus Terverifikasi pada portofolio mahasiswa ini.
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {verifiedAchievements.map((ach) => {
                  const memberRecord = ach.pilkomMembers.find((m) => m.studentId === student.id);
                  return (
                    <article
                      key={ach.id}
                      className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all hover:border-[#0B46C6]/40 hover:shadow-md"
                    >
                      <div>
                        <ChampionPosterBanner
                          achievement={ach}
                          onOpenDetail={() => openAchievementDetail(ach.id)}
                        />
                        <div className="p-4">
                          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                              <RankBadge rank={ach.rank} />
                              <LevelBadge level={ach.level} />
                            </div>
                            <span className="text-xs font-semibold text-slate-500">{ach.year}</span>
                          </div>
                          <h4 className="text-base font-bold text-slate-900">
                            {getAchievementHeadline(ach)}
                          </h4>
                          <p className="mt-0.5 text-xs font-semibold text-[#0B46C6]">
                            {getAchievementMetaLine(ach)}
                          </p>
                          {ach.title && (
                            <p className="mt-1 text-xs font-medium text-slate-600">
                              Karya: <strong className="text-slate-800">{ach.title}</strong>
                            </p>
                          )}
                          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-600">
                            {ach.summary}
                          </p>
                          {ach.externalMembers.length > 0 && (
                            <div className="mt-2.5 flex flex-wrap gap-1">
                              {ach.externalMembers.map((ext) => (
                                <span
                                  key={ext.id}
                                  className={`bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-white ${TAG_SHAPE_SM}`}
                                >
                                  Kolaborasi: {ext.name} ({ext.department})
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                        <span className="text-[11px] font-medium text-slate-600">
                          Peran: <strong>{memberRecord?.roleInTeam ?? 'Ketua'}</strong> —{' '}
                          {ach.category}
                        </span>
                        <button
                          type="button"
                          onClick={() => openAchievementDetail(ach.id)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#0B46C6] hover:underline"
                        >
                          Lihat Sertifikat
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
