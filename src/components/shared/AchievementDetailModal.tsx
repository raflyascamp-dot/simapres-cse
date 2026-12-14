import React, { useState } from 'react';
import {
  Buildings,
  CalendarBlank,
  Certificate,
  ChalkboardTeacher,
  FilePdf,
  GraduationCap,
  Image as ImageIcon,
  Trophy,
  UsersThree,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import {
  formatDateID,
  getAchievementHeadline,
  getAchievementLabel,
  getAchievementMetaLine,
  isEligibleForSksConversion,
} from '../../utils/helpers';
import { ChampionPosterBanner } from './ChampionPosterBanner';
import { LevelBadge, RankBadge, StatusBadge } from './StatusBadge';
import { StudentChip } from './StudentChip';

export const AchievementDetailModal: React.FC = () => {
  const { db, selectedAchievementId, closeAchievementDetail } = useApp();
  const [previewTab, setPreviewTab] = useState<'poster' | 'sertifikat' | 'foto'>('poster');

  const achievement = db.achievements.find((a) => a.id === selectedAchievementId);
  if (!achievement) return null;

  const eligibility = isEligibleForSksConversion(achievement);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="achievement-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white/95 px-6 py-4 backdrop-blur-sm">
          <div>
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <RankBadge rank={achievement.rank} />
              <LevelBadge level={achievement.level} />
              <StatusBadge status={achievement.status} />
            </div>
            <h2
              id="achievement-modal-title"
              className="text-lg font-extrabold text-slate-900 sm:text-xl"
            >
              {getAchievementHeadline(achievement)}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-[#0B46C6]">
              {getAchievementMetaLine(achievement)}
            </p>
            {achievement.title && (
              <p className="mt-0.5 text-xs font-medium text-slate-600">
                Karya: <strong className="text-slate-800">{achievement.title}</strong>
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={closeAchievementDetail}
            aria-label="Tutup detail prestasi"
            className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 p-6">
          {/* Certificate & Documentation Viewer */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white px-4 py-2.5">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewTab('poster')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    previewTab === 'poster'
                      ? 'bg-[#0B46C6] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Trophy size={15} aria-hidden="true" />
                  Poster Juara CSE
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('sertifikat')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    previewTab === 'sertifikat'
                      ? 'bg-[#0B46C6] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Certificate size={15} aria-hidden="true" />
                  Pratinjau Sertifikat
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('foto')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                    previewTab === 'foto'
                      ? 'bg-[#0B46C6] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <ImageIcon size={15} aria-hidden="true" />
                  Foto Dokumentasi
                </button>
              </div>
              <span className="hidden text-xs text-slate-500 sm:inline">
                {previewTab === 'poster'
                  ? 'Komposisi otomatis foto akun'
                  : previewTab === 'sertifikat'
                    ? achievement.certificateFile
                    : achievement.photoFile}
              </span>
            </div>

            <div className="p-4">
              {previewTab === 'poster' ? (
                <div className="overflow-hidden rounded-xl shadow-md">
                  <ChampionPosterBanner achievement={achievement} showBadges={false} />
                </div>
              ) : previewTab === 'sertifikat' && achievement.certificatePreview ? (
                <img
                  src={achievement.certificatePreview}
                  alt={`Sertifikat ${getAchievementLabel(achievement)}`}
                  className="mx-auto max-h-80 w-auto rounded-xl border border-slate-200 shadow-sm"
                />
              ) : previewTab === 'foto' && achievement.photoPreview ? (
                <img
                  src={achievement.photoPreview}
                  alt={`Dokumentasi ${getAchievementLabel(achievement)}`}
                  className="mx-auto max-h-80 w-auto rounded-xl border border-slate-200 shadow-sm"
                />
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center">
                  <FilePdf size={36} className="text-[#0B46C6]" aria-hidden="true" />
                  <p className="mt-2 text-sm font-semibold text-slate-800">
                    {previewTab === 'sertifikat'
                      ? achievement.certificateFile
                      : achievement.photoFile}
                  </p>
                  <p className="text-xs text-slate-500">
                    Berkas terlampir pada repositori SIMPRESTASI PILKOM
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Summary */}
          <div>
            <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
              Ringkasan Karya &amp; Capaian
            </h3>
            <p className="text-sm leading-relaxed text-slate-700">{achievement.summary}</p>
          </div>

          {/* Metadata Grid */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <Buildings size={15} className="text-[#0B46C6]" aria-hidden="true" />
                Penyelenggara
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">{achievement.organizer}</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <CalendarBlank size={15} className="text-[#0B46C6]" aria-hidden="true" />
                Tanggal Capaian
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {formatDateID(achievement.achievedAt)} ({achievement.year})
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                <ChalkboardTeacher size={15} className="text-[#0B46C6]" aria-hidden="true" />
                Dosen Pembimbing
              </div>
              <p className="mt-1 text-sm font-bold text-slate-900">{achievement.advisor.name}</p>
              <p className="text-[11px] text-slate-500">{achievement.advisor.institution}</p>
            </div>
          </div>

          {/* Team Members */}
          <div className="rounded-xl border border-slate-200 p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                <UsersThree size={16} className="text-[#0B46C6]" aria-hidden="true" />
                {achievement.participationType === 'Tim'
                  ? `Anggota Tim${achievement.teamName ? ` — ${achievement.teamName}` : ''}`
                  : 'Peserta Individu'}
              </h3>
              <span className="text-[11px] text-slate-500">
                Klik nama mahasiswa PILKOM untuk melihat portofolio lengkapnya
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {achievement.pilkomMembers.map((m) => (
                <StudentChip
                  key={m.studentId}
                  studentId={m.studentId}
                  roleInTeam={m.roleInTeam}
                  confirmationStatus={m.confirmationStatus}
                  showConfirmation={achievement.participationType === 'Tim'}
                />
              ))}
            </div>

            {achievement.externalMembers.length > 0 && (
              <div className="mt-3 border-t border-slate-100 pt-3">
                <p className="mb-1.5 text-[11px] font-semibold text-slate-500">
                  Kolaborator Jurusan / Fakultas Lain:
                </p>
                <div className="flex flex-wrap gap-2">
                  {achievement.externalMembers.map((ext) => (
                    <span
                      key={ext.id}
                      className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
                    >
                      <strong className="mr-1">{ext.name}</strong> ({ext.nim}) • {ext.department}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* File Attachments & SKS Eligibility */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
              <p className="font-bold text-slate-800">Lampiran Berkas Resmi</p>
              <ul className="mt-1.5 space-y-1 text-slate-600">
                <li>• Sertifikat: {achievement.certificateFile}</li>
                <li>• Piagam / SK: {achievement.charterFile || '-'}</li>
                <li>• Dokumentasi: {achievement.photoFile || '-'}</li>
              </ul>
            </div>
            <div
              className={`rounded-xl border p-3.5 text-xs ${
                eligibility.eligible
                  ? 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                  : 'border-slate-200 bg-slate-50 text-slate-700'
              }`}
            >
              <p className="flex items-center gap-1.5 font-bold">
                <GraduationCap size={16} aria-hidden="true" />
                Kelayakan Rekognisi / Konversi SKS
              </p>
              <p className="mt-1">
                {eligibility.eligible
                  ? 'Memenuhi syarat pengajuan konversi SKS (Terverifikasi • Juara 1–3 Tingkat Nasional).'
                  : eligibility.reason}
              </p>
            </div>
          </div>

          {achievement.revisionNote && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs text-rose-900">
              <p className="font-bold">Catatan Revisi / Penolakan:</p>
              <p className="mt-1">{achievement.revisionNote}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
