import React from 'react';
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
  fullWidth?: boolean;
}

export const StudentChip: React.FC<StudentChipProps> = ({
  studentId,
  roleInTeam,
  confirmationStatus,
  showConfirmation = false,
  compact = false,
  fullWidth = false,
}) => {
  const { db, openPortfolio } = useApp();
  const student = getStudentFromList(db.students, studentId);

  if (!student) {
    return (
      <span className="inline-flex items-center rounded-tl-xl rounded-br-xl rounded-tr-[3px] rounded-bl-[3px] border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-500">
        Akun Mahasiswa ({studentId})
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => openPortfolio(student.id)}
      title={`Buka Portofolio ${student.name} (${student.nim})`}
      className={`group inline-flex items-center gap-2.5 rounded-tl-2xl rounded-br-2xl rounded-tr-[4px] rounded-bl-[4px] border border-slate-200/90 bg-white text-left shadow-[0_6px_18px_rgba(11,70,198,0.07)] transition-all hover:-translate-y-0.5 hover:border-[#0B46C6]/45 hover:shadow-[0_10px_24px_rgba(11,70,198,0.12)] ${
        fullWidth ? 'w-full' : ''
      } ${compact ? 'p-1.5 pr-2.5' : 'p-2 pr-3'}`}
    >
      {student.photoUrl ? (
        <span
          className={`flex shrink-0 items-end justify-center overflow-hidden bg-[#2DD4BF] ${
            compact
              ? 'h-8 w-8 rounded-tl-[10px] rounded-br-[10px] rounded-tr-[2px] rounded-bl-[2px]'
              : 'h-9 w-9 rounded-tl-lg rounded-br-lg rounded-tr-[2px] rounded-bl-[2px]'
          }`}
        >
          <img
            src={student.photoUrl}
            alt={student.name}
            className="h-full w-full translate-y-[16%] object-contain object-bottom"
          />
        </span>
      ) : (
        <span
          className={`flex shrink-0 items-center justify-center bg-[#2DD4BF] font-bold text-[#072B82] ${
            compact
              ? 'h-8 w-8 rounded-tl-[10px] rounded-br-[10px] rounded-tr-[2px] rounded-bl-[2px] text-[10px]'
              : 'h-9 w-9 rounded-tl-lg rounded-br-lg rounded-tr-[2px] rounded-bl-[2px] text-xs'
          }`}
        >
          {getInitials(student.name)}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-xs font-bold text-slate-900 group-hover:text-[#0B46C6]">
          {student.name}
        </span>
        <span className="block truncate text-[11px] font-medium text-slate-500">
          {student.nim}
          {roleInTeam ? ` — ${roleInTeam}` : ''}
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
