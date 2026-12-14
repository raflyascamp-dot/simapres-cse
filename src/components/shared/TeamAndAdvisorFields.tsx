import React, { useMemo, useState } from 'react';
import {
  ChalkboardTeacher,
  CheckCircle,
  MagnifyingGlass,
  Plus,
  Trash,
  UserCheck,
  UserPlus,
  UsersThree,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type {
  AdvisorRef,
  ExternalTeamMember,
  TeamMemberPilkom,
} from '../../types/simprestasi';
import { TAG_SHAPE_SM, getInitials, getStudentFromList } from '../../utils/helpers';
import { MemberConfirmationPill } from './StatusBadge';

interface TeamAndAdvisorFieldsProps {
  participationType: 'Individu' | 'Tim';
  onParticipationTypeChange: (val: 'Individu' | 'Tim') => void;
  teamName: string;
  onTeamNameChange: (val: string) => void;
  pilkomMembers: TeamMemberPilkom[];
  onPilkomMembersChange: (members: TeamMemberPilkom[]) => void;
  externalMembers: ExternalTeamMember[];
  onExternalMembersChange: (members: ExternalTeamMember[]) => void;
  advisor: AdvisorRef;
  onAdvisorChange: (advisor: AdvisorRef) => void;
}

export const TeamAndAdvisorFields: React.FC<TeamAndAdvisorFieldsProps> = ({
  participationType,
  onParticipationTypeChange,
  teamName,
  onTeamNameChange,
  pilkomMembers,
  onPilkomMembersChange,
  externalMembers,
  onExternalMembersChange,
  advisor,
  onAdvisorChange,
}) => {
  const { db, currentStudent } = useApp();
  const [memberQuery, setMemberQuery] = useState('');
  const [extName, setExtName] = useState('');
  const [extNim, setExtNim] = useState('');
  const [extDept, setExtDept] = useState('');
  const [extRole, setExtRole] = useState('Anggota');

  const taggedIds = new Set(pilkomMembers.map((m) => m.studentId));

  const searchResults = useMemo(() => {
    const q = memberQuery.trim().toLowerCase();
    return db.students
      .filter((s) => !taggedIds.has(s.id))
      .filter(
        (s) =>
          !q ||
          s.name.toLowerCase().includes(q) ||
          s.username.toLowerCase().includes(q) ||
          s.nim.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [db.students, memberQuery, taggedIds]);

  const handleTagStudent = (studentId: string) => {
    onPilkomMembersChange([
      ...pilkomMembers,
      {
        studentId,
        roleInTeam: 'Anggota',
        confirmationStatus: 'Menunggu Konfirmasi',
      },
    ]);
    setMemberQuery('');
  };

  const handleRemovePilkomMember = (studentId: string) => {
    if (studentId === currentStudent.id) return;
    onPilkomMembersChange(pilkomMembers.filter((m) => m.studentId !== studentId));
  };

  const handleAddExternalMember = () => {
    if (!extName.trim() || !extDept.trim()) return;
    onExternalMembersChange([
      ...externalMembers,
      {
        id: `ext-${Date.now()}`,
        name: extName.trim(),
        nim: extNim.trim() || '-',
        department: extDept.trim(),
        roleInTeam: extRole.trim() || 'Anggota',
      },
    ]);
    setExtName('');
    setExtNim('');
    setExtDept('');
    setExtRole('Anggota');
  };

  const handleRemoveExternal = (id: string) => {
    onExternalMembersChange(externalMembers.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-5">
      {/* Auto-filled Identity Card */}
      <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {currentStudent.photoUrl ? (
              <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-gradient-to-b from-[#0B46C6] to-[#2DD4BF] pt-0.5 shadow-2xs">
                <img
                  src={currentStudent.photoUrl}
                  alt={currentStudent.name}
                  className="h-full w-full object-contain object-bottom"
                />
              </div>
            ) : (
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br ${currentStudent.avatarGradient} text-sm font-bold text-white`}
              >
                {getInitials(currentStudent.name)}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-sm font-bold text-slate-900">{currentStudent.name}</span>
                <span
                  className={`inline-flex items-center gap-1 bg-[#0B46C6] px-2.5 py-0.5 text-[11px] font-bold text-white ${TAG_SHAPE_SM}`}
                >
                  <UserCheck size={12} weight="fill" aria-hidden="true" />
                  Terisi Otomatis dari Akun
                </span>
              </div>
              <p className="text-xs text-slate-600">
                @{currentStudent.username} • NIM {currentStudent.nim} • Angkatan{' '}
                {currentStudent.angkatan} • Pendidikan Ilmu Komputer UPI
              </p>
            </div>
          </div>
          <span className="text-[11px] font-medium text-slate-500">
            Tidak perlu ketik ulang Nama &amp; NIM
          </span>
        </div>
      </div>

      {/* Participation Type */}
      <div>
        <span className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-600">
          Kepesertaan Lomba
        </span>
        <div className="grid grid-cols-2 gap-3">
          {(['Individu', 'Tim'] as const).map((type) => {
            const active = participationType === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => onParticipationTypeChange(type)}
                className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? 'border-[#0B46C6] bg-[#0B46C6] text-white shadow-sm'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {type === 'Tim' ? (
                  <UsersThree size={18} weight={active ? 'fill' : 'regular'} aria-hidden="true" />
                ) : (
                  <UserCheck size={18} weight={active ? 'fill' : 'regular'} aria-hidden="true" />
                )}
                {type}
              </button>
            );
          })}
        </div>
      </div>

      {/* Team Tagging Section */}
      {participationType === 'Tim' && (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
          <div>
            <label
              htmlFor="team-name-input"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Nama Tim
            </label>
            <input
              id="team-name-input"
              type="text"
              value={teamName}
              onChange={(e) => onTeamNameChange(e.target.value)}
              placeholder="Contoh: Bumi Siliwangi Studio"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B46C6]"
            />
          </div>

          {/* Tag PILKOM Members */}
          <div>
            <label
              htmlFor="tag-pilkom-search"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              Tag Anggota Tim Sesama Mahasiswa PILKOM
            </label>
            <p className="mb-2 text-[11px] text-slate-500">
              Cukup cari <strong>@username</strong> atau nama teman—tidak perlu isi NIM manual.
              Teman yang ditandai akan menerima notifikasi konfirmasi keikutsertaan.
            </p>
            <div className="relative">
              <MagnifyingGlass
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="tag-pilkom-search"
                type="text"
                value={memberQuery}
                onChange={(e) => setMemberQuery(e.target.value)}
                placeholder="Ketik @username, nama, atau NIM mahasiswa PILKOM..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>

            {memberQuery.trim() && (
              <div className="mt-1.5 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {searchResults.length === 0 ? (
                  <p className="px-3 py-2 text-xs text-slate-500">
                    Tidak ditemukan mahasiswa PILKOM lain yang cocok. Jika berasal dari jurusan lain,
                    gunakan kolom manual di bawah.
                  </p>
                ) : (
                  searchResults.map((stu) => (
                    <button
                      key={stu.id}
                      type="button"
                      onClick={() => handleTagStudent(stu.id)}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-xs hover:bg-blue-50/70"
                    >
                      <span className="flex items-center gap-2">
                        {stu.photoUrl ? (
                          <span className="h-7 w-7 shrink-0 overflow-hidden rounded-md bg-gradient-to-b from-[#0B46C6] to-[#2DD4BF] pt-0.5">
                            <img
                              src={stu.photoUrl}
                              alt={stu.name}
                              className="h-full w-full object-contain object-bottom"
                            />
                          </span>
                        ) : (
                          <span
                            className={`flex h-6 w-6 items-center justify-center rounded-md bg-gradient-to-br ${stu.avatarGradient} text-[10px] font-bold text-white`}
                          >
                            {getInitials(stu.name)}
                          </span>
                        )}
                        <span>
                          <strong className="text-slate-900">{stu.name}</strong>{' '}
                          <span className="text-slate-500">
                            (@{stu.username} • {stu.nim})
                          </span>
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#0B46C6]">
                        <UserPlus size={14} aria-hidden="true" />
                        Tag Anggota
                      </span>
                    </button>
                  ))
                )}
              </div>
            )}

            {/* Tagged Members List */}
            <div className="mt-3 flex flex-wrap gap-2">
              {pilkomMembers.map((member) => {
                const stu = getStudentFromList(db.students, member.studentId);
                if (!stu) return null;
                const isSelf = member.studentId === currentStudent.id;
                return (
                  <div
                    key={member.studentId}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  >
                    <span className="font-semibold text-slate-900">{stu.name}</span>
                    <span className="text-slate-500">@{stu.username}</span>
                    <span
                      className={`bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-white ${TAG_SHAPE_SM}`}
                    >
                      {member.roleInTeam}
                    </span>
                    <MemberConfirmationPill status={member.confirmationStatus} />
                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => handleRemovePilkomMember(member.studentId)}
                        aria-label={`Hapus ${stu.name} dari tim`}
                        className="ml-1 text-slate-400 hover:text-rose-600"
                      >
                        <Trash size={14} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* External / Non-PILKOM Manual Members */}
          <div className="border-t border-slate-200 pt-3">
            <p className="mb-2 text-xs font-semibold text-slate-700">
              Anggota Tim dari Jurusan / Instansi Lain (Opsional — Input Manual)
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
              <input
                type="text"
                aria-label="Nama anggota non-PILKOM"
                value={extName}
                onChange={(e) => setExtName(e.target.value)}
                placeholder="Nama lengkap"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-4"
              />
              <input
                type="text"
                aria-label="NIM anggota non-PILKOM"
                value={extNim}
                onChange={(e) => setExtNim(e.target.value)}
                placeholder="NIM"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-2"
              />
              <input
                type="text"
                aria-label="Jurusan atau universitas anggota"
                value={extDept}
                onChange={(e) => setExtDept(e.target.value)}
                placeholder="Prodi / Fakultas (misal: DKV FPSD UPI)"
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-4"
              />
              <button
                type="button"
                onClick={handleAddExternalMember}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-900 sm:col-span-2"
              >
                <Plus size={14} aria-hidden="true" />
                Tambah
              </button>
            </div>

            {externalMembers.length > 0 && (
              <div className="mt-2.5 space-y-1.5">
                {externalMembers.map((ext) => (
                  <div
                    key={ext.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs"
                  >
                    <div>
                      <strong className="text-slate-900">{ext.name}</strong>{' '}
                      <span className="text-slate-500">
                        ({ext.nim}) — {ext.department}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveExternal(ext.id)}
                      aria-label={`Hapus ${ext.name}`}
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Advisor Selection: PILKOM vs External Manual */}
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
            <ChalkboardTeacher size={16} className="text-[#0B46C6]" aria-hidden="true" />
            Dosen Pembimbing
          </span>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => {
                const first = db.lecturers[0];
                onAdvisorChange({
                  type: 'pilkom',
                  lecturerId: first?.id,
                  name: first?.name ?? '',
                  institution: 'Pendidikan Ilmu Komputer UPI',
                });
              }}
              className={`rounded-md px-2.5 py-1 font-semibold transition-all ${
                advisor.type === 'pilkom'
                  ? 'bg-white text-[#0B46C6] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dosen PILKOM ({db.lecturers.length})
            </button>
            <button
              type="button"
              onClick={() =>
                onAdvisorChange({
                  type: 'external',
                  name: '',
                  institution: '',
                })
              }
              className={`rounded-md px-2.5 py-1 font-semibold transition-all ${
                advisor.type === 'external'
                  ? 'bg-white text-[#BE123C] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dosen Luar PILKOM (Manual)
            </button>
          </div>
        </div>

        {advisor.type === 'pilkom' ? (
          <div>
            <label htmlFor="pilkom-advisor-select" className="sr-only">
              Pilih Dosen Pembimbing PILKOM
            </label>
            <select
              id="pilkom-advisor-select"
              value={advisor.lecturerId ?? ''}
              onChange={(e) => {
                const lec = db.lecturers.find((l) => l.id === e.target.value);
                if (lec) {
                  onAdvisorChange({
                    type: 'pilkom',
                    lecturerId: lec.id,
                    name: lec.name,
                    institution: 'Pendidikan Ilmu Komputer UPI',
                  });
                }
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900"
            >
              {db.lecturers.map((lec) => (
                <option key={lec.id} value={lec.id}>
                  {lec.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 flex items-center gap-1 text-[11px] text-emerald-700">
              <CheckCircle size={12} weight="fill" aria-hidden="true" />
              Pengajuan akan muncul otomatis di dashboard validasi dosen bersangkutan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ext-advisor-name"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Nama &amp; Gelar Dosen Pembimbing *
              </label>
              <input
                id="ext-advisor-name"
                type="text"
                value={advisor.name}
                onChange={(e) =>
                  onAdvisorChange({
                    ...advisor,
                    type: 'external',
                    name: e.target.value,
                  })
                }
                placeholder="Contoh: Dr. Hendra Gunawan, M.T."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
            <div>
              <label
                htmlFor="ext-advisor-inst"
                className="mb-1 block text-xs font-semibold text-slate-700"
              >
                Asal Prodi / Fakultas / Instansi *
              </label>
              <input
                id="ext-advisor-inst"
                type="text"
                value={advisor.institution}
                onChange={(e) =>
                  onAdvisorChange({
                    ...advisor,
                    type: 'external',
                    institution: e.target.value,
                  })
                }
                placeholder="Contoh: Teknik Elektro FPTK UPI"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
