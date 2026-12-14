import React from 'react';
import { useApp } from '../../context/AppContext';
import type { Achievement, StudentAccount } from '../../types/simprestasi';
import { TAG_SHAPE_SM, getInitials } from '../../utils/helpers';
import { LevelBadge, RankBadge } from './StatusBadge';

interface ChampionPosterBannerProps {
  achievement: Achievement;
  className?: string;
  showBadges?: boolean;
  onOpenDetail?: () => void;
}

/**
 * Automatically composes confirmed PILKOM student half-body maroon-almet portraits
 * onto a clean Deep Sapphire (#072B82) CSE Champions backdrop.
 */
export const ChampionPosterBanner: React.FC<ChampionPosterBannerProps> = ({
  achievement,
  className = '',
  showBadges = true,
  onOpenDetail,
}) => {
  const { db } = useApp();

  const visibleMembers = achievement.pilkomMembers
    .filter((m) => m.confirmationStatus !== 'Ditolak')
    .map((m) => ({
      role: m.roleInTeam,
      student: db.students.find((s) => s.id === m.studentId),
    }))
    .filter((item): item is { role: 'Ketua' | 'Anggota'; student: StudentAccount } =>
      Boolean(item.student)
    );

  // Put Ketua in center for 3-person teams (like the CSE Champions poster)
  const arrangedMembers = (() => {
    if (visibleMembers.length === 3) {
      const ketuaIdx = visibleMembers.findIndex((m) => m.role === 'Ketua');
      const kIdx = ketuaIdx >= 0 ? ketuaIdx : 0;
      const leader = visibleMembers[kIdx];
      const others = visibleMembers.filter((_, i) => i !== kIdx);
      return [others[0], leader, others[1]];
    }
    return visibleMembers.slice(0, 4);
  })();

  const extraCount = Math.max(0, visibleMembers.length - 4);

  return (
    <div
      className={`relative aspect-[1024/577] w-full overflow-hidden bg-[#072B82] select-none ${className}`}
    >
      {/* Custom CSE Champions stepped-pyramid background template (snug for solo, wide for team) */}
      <img
        src={arrangedMembers.length === 1 ? '/cse-poster-bg-solo.png' : '/cse-poster-bg.png'}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-70 saturate-[0.78]"
      />

      {/* Top poster header strip (Rank & Level only) */}
      {showBadges && (
        <div className="relative z-20 flex flex-wrap items-start gap-1.5 px-3 pt-2.5 sm:pt-3">
          <RankBadge rank={achievement.rank} />
          <LevelBadge level={achievement.level} />
        </div>
      )}

      {/* Clickable full-banner backdrop action */}
      {onOpenDetail && (
        <button
          type="button"
          onClick={onOpenDetail}
          aria-label={`Lihat detail prestasi ${achievement.competitionTitle}`}
          className="absolute inset-0 z-10 cursor-pointer bg-transparent"
        />
      )}

      {/* Composed Student Maroon-Almet Portraits centered cleanly inside softened teal frame */}
      <div className="pointer-events-none absolute inset-x-[8%] bottom-0 top-[17%] z-20 flex items-end justify-center">
        <div
          className={`flex h-full items-end justify-center ${
            arrangedMembers.length === 1
              ? ''
              : arrangedMembers.length === 2
                ? '-space-x-5 sm:-space-x-6'
                : arrangedMembers.length === 3
                  ? '-space-x-7 sm:-space-x-8'
                  : '-space-x-9'
          }`}
        >
          {arrangedMembers.map((entry, idx) => {
            const isCenterLeader =
              (arrangedMembers.length === 3 && idx === 1) ||
              (arrangedMembers.length !== 3 && entry.role === 'Ketua');
            const memberHeightCls =
              arrangedMembers.length === 1
                ? 'h-[94%]'
                : arrangedMembers.length === 2
                  ? 'h-[88%]'
                  : arrangedMembers.length === 3
                    ? isCenterLeader
                      ? 'h-[93%]'
                      : 'h-[82%]'
                    : 'h-[78%]';

            return (
              <div
                key={entry.student.id}
                className={`relative flex h-full items-end justify-center ${
                  isCenterLeader ? 'z-20' : 'z-10'
                }`}
              >
                {entry.student.photoUrl ? (
                  <img
                    src={entry.student.photoUrl}
                    alt={entry.student.name}
                    className={`${memberHeightCls} w-auto max-w-none object-contain object-bottom drop-shadow-[0_10px_18px_rgba(7,43,130,0.45)]`}
                  />
                ) : (
                  <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-white/60 bg-[#881337] text-lg font-extrabold text-white shadow-lg">
                    {getInitials(entry.student.name)}
                  </div>
                )}
              </div>
            );
          })}
          {extraCount > 0 && (
            <span
              className={`z-30 mb-4 ml-1.5 border border-white bg-[#072B82] px-2 py-0.5 text-[11px] font-extrabold text-white shadow-md ${TAG_SHAPE_SM}`}
            >
              +{extraCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
