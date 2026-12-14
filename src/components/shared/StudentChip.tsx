import React from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type { MemberConfirmationStatus } from '../../types/simprestasi';
import { getInitials, getStudentFromList } from '../../utils/helpers';
import { MemberConfirmationPill } from './StatusBadge';

interface StudentChipProps {
  studentId: string;
  roleInTeam?: string;
  confirmationStatus?: MemberConfirmationStatus;
  showConfirmation?: boolean;
  compact?: boolean;
}

export const StudentChip: React.FC<StudentChipProps> = ({
  studentId,
  roleInTeam,
  confirmationStatus,
  showConfirmation = false,
  compact = false,
}) => {
  const { db, openPortfolio } = useApp();
  const student = getStudentFromList(db.students, studentId);

  if (!student) {
    return (
      <span className="inline-flex items-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-500">
        Akun Mahasiswa ({studentId})
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openPortfolio(student.id)}
      title={`Buka Portofolio ${student.name} (@${student.username})`}
      className={`group inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white text-left transition-all hover:border-[#0B46C6]/50 hover:bg-blue-50/40 hover:shadow-xs ${
        compact ? 'px-2.5 py-1' : 'px-3 py-1.5'
      }`}
    >
      {student.photoUrl ? (
        <span
          className={`flex shrink-0 items-end justify-center overflow-hidden rounded-lg bg-gradient-to-b from-[#0B46C6] to-[#2DD4BF] ${
            compact ? 'h-7 w-7' : 'h-8 w-8'
          }`}
        >
          <img
            src={student.photoUrl}
            alt={student.name}
            className="h-full w-full object-contain object-bottom"
          />
        </span>
      ) : (
        <span
          className={`flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${
            student.avatarGradient
          } font-bold text-white ${compact ? 'h-6 w-6 text-[10px]' : 'h-7 w-7 text-xs'}`}
        >
          {getInitials(student.name)}
        </span>
      )}
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-xs font-semibold text-slate-900 group-hover:text-[#0B46C6]">
          <span className="truncate">{student.name}</span>
          <ArrowUpRight
            size={12}
            className="shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
            aria-hidden="true"
          />
        </span>
        <span className="block text-[11px] text-slate-500">
          @{student.username} • {student.nim}
          {roleInTeam ? ` • ${roleInTeam}` : ''}
        </span>
      </span>
      {showConfirmation && confirmationStatus && (
        <span className="ml-1 shrink-0">
          <MemberConfirmationPill status={confirmationStatus} />
        </span>
      )}
    </button>
  );
};
