import React from 'react';
import {
  CheckCircle,
  Clock,
  Medal,
  Trophy,
  WarningCircle,
  X,
  XCircle,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type {
  CompetitionLevel,
  MemberConfirmationStatus,
  PlacementRank,
  RecognitionStatus,
  VerificationStatus,
} from '../../types/simprestasi';
import {
  TAG_SHAPE_SM,
  getLevelBadgeClasses,
  getRankBadgeClasses,
  getStatusBadgeClasses,
} from '../../utils/helpers';

export const StatusBadge: React.FC<{
  status: VerificationStatus | RecognitionStatus;
}> = ({ status }) => {
  const isOk = status === 'Terverifikasi' || status === 'Disetujui';
  const isRejected = status === 'Ditolak';
  return (
    <span
      className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-bold ${TAG_SHAPE_SM} ${getStatusBadgeClasses(
        status
      )}`}
    >
      {isOk ? (
        <CheckCircle size={14} weight="fill" aria-hidden="true" />
      ) : isRejected ? (
        <XCircle size={14} weight="fill" aria-hidden="true" />
      ) : (
        <Clock size={14} weight="fill" aria-hidden="true" />
      )}
      {status}
    </span>
  );
};

export const LevelBadge: React.FC<{ level: CompetitionLevel; label?: string }> = ({
  level,
  label,
}) => (
  <span
    className={`inline-flex items-center border px-2.5 py-0.5 text-xs font-bold ${TAG_SHAPE_SM} ${getLevelBadgeClasses(
      level
    )}`}
  >
    {label ?? level}
  </span>
);

export const RankBadge: React.FC<{ rank: PlacementRank }> = ({ rank }) => (
  <span
    className={`inline-flex items-center gap-1.5 border px-2.5 py-0.5 text-xs font-extrabold ${TAG_SHAPE_SM} ${getRankBadgeClasses(
      rank
    )}`}
  >
    {rank === 'Juara 1' ? (
      <Trophy size={13} weight="fill" aria-hidden="true" />
    ) : (
      <Medal size={13} weight="fill" aria-hidden="true" />
    )}
    {rank}
  </span>
);

export const MemberConfirmationPill: React.FC<{ status: MemberConfirmationStatus }> = ({
  status,
}) => {
  if (status === 'Dikonfirmasi') {
    return (
      <span
        className={`inline-flex items-center gap-1 bg-emerald-700 px-2 py-0.5 text-[11px] font-bold text-white ${TAG_SHAPE_SM}`}
      >
        <CheckCircle size={12} weight="fill" aria-hidden="true" />
        Terkonfirmasi
      </span>
    );
  }
  if (status === 'Ditolak') {
    return (
      <span
        className={`inline-flex items-center gap-1 bg-[#BE123C] px-2 py-0.5 text-[11px] font-bold text-white ${TAG_SHAPE_SM}`}
      >
        <XCircle size={12} weight="fill" aria-hidden="true" />
        Ditolak Anggota
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center gap-1 bg-amber-600 px-2 py-0.5 text-[11px] font-bold text-white ${TAG_SHAPE_SM}`}
    >
      <Clock size={12} weight="fill" aria-hidden="true" />
      Menunggu Konfirmasi
    </span>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useApp();
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-4 right-4 z-[80] flex max-w-sm flex-col gap-2.5"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const toneStyles =
          t.tone === 'error'
            ? 'border-rose-300 bg-white text-slate-900'
            : t.tone === 'warning'
              ? 'border-amber-300 bg-white text-slate-900'
              : t.tone === 'info'
                ? 'border-blue-300 bg-white text-slate-900'
                : 'border-emerald-300 bg-white text-slate-900';

        const iconColor =
          t.tone === 'error'
            ? 'text-[#BE123C]'
            : t.tone === 'warning'
              ? 'text-amber-600'
              : t.tone === 'info'
                ? 'text-[#0B46C6]'
                : 'text-emerald-700';

        return (
          <div
            key={t.id}
            className={`flex items-start gap-3 rounded-xl border p-3.5 shadow-lg transition-all ${toneStyles}`}
          >
            <div className={`mt-0.5 shrink-0 ${iconColor}`}>
              {t.tone === 'error' || t.tone === 'warning' ? (
                <WarningCircle size={20} weight="fill" aria-hidden="true" />
              ) : (
                <CheckCircle size={20} weight="fill" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-slate-600">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Tutup notifikasi"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
