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
 * onto the custom 16:9 CSE Champions background template (/cse-poster-bg.png).
 */
export const ChampionPosterBanner: React.FC<ChampionPosterBannerProps> = ({
  achievement,
  className = '',
  showBadges = true,
  onOpenDetail,
}) => {
  const { db, openPortfolio } = useApp();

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
  const shortName = (fullName: string) => fullName.trim().split(/\s+/).slice(0, 2).join(' ');

  return (
    <div
      className={`relative aspect-[1024/577] w-full overflow-hidden bg-[#072B82] select-none ${className}`}
    >
      {/* Custom CSE Champions background template (1024x577 / 16:9) */}
      <img
        src="/cse-poster-bg.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Top poster header strip inside top blue zone */}
      <div className="relative z-20 flex items-start justify-between gap-2 px-3 pt-2.5 sm:pt-3">
        {showBadges ? (
          <div className="flex flex-wrap gap-1.5">
            <RankBadge rank={achievement.rank} />
            <LevelBadge level={achievement.level} />
          </div>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          {achievement.externalMembers.length > 0 && (
            <span
              className={`border border-white/30 bg-[#072B82]/95 px-2 py-0.5 text-[10px] font-bold text-white ${TAG_SHAPE_SM}`}
            >
              + Lintas Prodi
            </span>
          )}
          <span
            className={`border border-[#38BDF8]/40 bg-[#051E5E]/90 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide text-[#2DD4BF] ${TAG_SHAPE_SM}`}
          >
            CSE {achievement.year}
          </span>
        </div>
      </div>

      {/* Clickable full-banner backdrop action */}
      {onOpenDetail && (
        <button
          type="button"
          onClick={onOpenDetail}
          aria-label={`Lihat detail prestasi ${achievement.title}`}
          className="absolute inset-0 z-10 cursor-pointer bg-transparent"
        />
      )}

      {/* Composed Student Maroon-Almet Portraits centered cleanly inside teal frame */}
      <div className="pointer-events-none absolute inset-x-[9%] bottom-0 top-[15%] z-20 flex items-end justify-center">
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
                    className={`${memberHeightCls} w-auto max-w-none object-contain object-bottom drop-shadow-[0_10px_18px_rgba(7,43,130,0.5)]`}
                  />
                ) : (
                  <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-white/60 bg-[#881337] text-lg font-extrabold text-white shadow-lg">
                    {getInitials(entry.student.name)}
                  </div>
                )}
              </div>
            );
          })}
          {extraCount > 0 && (
            <span
              className={`z-30 mb-9 ml-2 border border-white/40 bg-[#072B82] px-2 py-1 text-[11px] font-extrabold text-white shadow-md ${TAG_SHAPE_SM}`}
            >
              +{extraCount}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Floating Student Name Tags (like CSE Champions poster) */}
      <div className="absolute inset-x-3 bottom-2 z-30 flex flex-wrap items-center justify-center gap-1.5">
        {visibleMembers.slice(0, 3).map((entry) => (
          <button
            key={entry.student.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openPortfolio(entry.student.id);
            }}
            title={`Buka Portofolio ${entry.student.name}`}
            className={`border border-[#38BDF8]/50 bg-[#072B82]/95 px-2 py-0.5 text-[10px] font-bold text-white shadow-md transition-transform hover:scale-105 hover:bg-[#0B46C6] ${TAG_SHAPE_SM}`}
          >
            {shortName(entry.student.name)}
          </button>
        ))}
      </div>
    </div>
  );
};
