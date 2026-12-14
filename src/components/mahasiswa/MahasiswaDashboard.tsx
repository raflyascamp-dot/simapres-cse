import React, { useEffect, useMemo, useState } from 'react';
import {
  BellRinging,
  Certificate,
  Check,
  Eye,
  FileArrowUp,
  FlagBanner,
  GraduationCap,
  ListChecks,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  SquaresFour,
  Trash,
  Trophy,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type {
  Achievement,
  AdvisorRef,
  CompetitionCategory,
  CompetitionLevel,
  Delegation,
  ExternalTeamMember,
  PlacementRank,
  TeamMemberPilkom,
} from '../../types/simprestasi';
import {
  CATEGORIES,
  LEVELS,
  PILKOM_COURSES,
  RANKS,
  DEFAULT_CERTIFICATE_PREVIEW_URL,
  TAG_SHAPE_SM,
  buildAchievementSteps,
  buildDelegationSteps,
  buildEventPhotoSvgDataUrl,
  buildRecognitionSteps,
  formatDateID,
  getAchievementHeadline,
  getAchievementLabel,
  getAchievementMetaLine,
  getTeamConfirmationSummary,
  isEligibleForSksConversion,
  isStudentInRecord,
  resolveCertificatePreview,
} from '../../utils/helpers';
import { DashboardShell, type SidebarNavItem } from '../layout/DashboardShell';
import { AlmetPhotoUploadField } from '../shared/AlmetPhotoUploadField';
import { LevelBadge, RankBadge, StatusBadge } from '../shared/StatusBadge';
import { StatusStepper } from '../shared/StatusStepper';
import { StudentChip } from '../shared/StudentChip';
import { TeamAndAdvisorFields } from '../shared/TeamAndAdvisorFields';

type MahasiswaTab = 'ringkasan' | 'pemantauan' | 'delegasi' | 'prestasi' | 'rekognisi';

export const MahasiswaDashboard: React.FC = () => {
  const {
    db,
    currentStudent,
    prefilledCompetitionId,
    setPrefilledCompetitionId,
    openPortfolio,
    openAchievementDetail,
    addDelegation,
    updateDelegation,
    deleteDelegation,
    respondDelegationTag,
    addAchievement,
    updateAchievement,
    deleteAchievement,
    respondAchievementTag,
    addRecognition,
    deleteRecognition,
    updateStudentProfile,
    pushToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<MahasiswaTab>('ringkasan');
  const [trackTypeFilter, setTrackTypeFilter] = useState<
    'semua' | 'delegasi' | 'prestasi' | 'rekognisi'
  >('semua');
  const [trackStatusFilter, setTrackStatusFilter] = useState<
    'semua' | 'proses' | 'revisi' | 'selesai'
  >('semua');
  const [trackQuery, setTrackQuery] = useState('');

  // --- DELEGATION FORM STATE ---
  const [showDelForm, setShowDelForm] = useState(false);
  const [editingDelId, setEditingDelId] = useState<string | null>(null);
  const [delCompId, setDelCompId] = useState<string>('custom');
  const [delTitle, setDelTitle] = useState('');
  const [delOrganizer, setDelOrganizer] = useState('');
  const [delCategory, setDelCategory] = useState<CompetitionCategory>('Pemrograman & AI');
  const [delLevel, setDelLevel] = useState<CompetitionLevel>('Nasional');
  const [delPartType, setDelPartType] = useState<'Individu' | 'Tim'>('Tim');
  const [delTeamName, setDelTeamName] = useState('');
  const [delPilkomMembers, setDelPilkomMembers] = useState<TeamMemberPilkom[]>([]);
  const [delExtMembers, setDelExtMembers] = useState<ExternalTeamMember[]>([]);
  const [delAdvisor, setDelAdvisor] = useState<AdvisorRef>({
    type: 'pilkom',
    lecturerId: db.lecturers[0]?.id,
    name: db.lecturers[0]?.name ?? '',
    institution: 'Pendidikan Ilmu Komputer UPI',
  });
  const [delProofName, setDelProofName] = useState('');
  const [delNotes, setDelNotes] = useState('');

  // --- ACHIEVEMENT FORM STATE ---
  const [showAchForm, setShowAchForm] = useState(false);
  const [editingAchId, setEditingAchId] = useState<string | null>(null);
  const [achTitle, setAchTitle] = useState('');
  const [achCompTitle, setAchCompTitle] = useState('');
  const [achBranch, setAchBranch] = useState('');
  const [achOrganizer, setAchOrganizer] = useState('');
  const [achCategory, setAchCategory] = useState<CompetitionCategory>('Pemrograman & AI');
  const [achLevel, setAchLevel] = useState<CompetitionLevel>('Nasional');
  const [achRank, setAchRank] = useState<PlacementRank>('Juara 1');
  const [achDate, setAchDate] = useState('2026-12-12');
  const [achPartType, setAchPartType] = useState<'Individu' | 'Tim'>('Tim');
  const [achTeamName, setAchTeamName] = useState('');
  const [achPilkomMembers, setAchPilkomMembers] = useState<TeamMemberPilkom[]>([]);
  const [achExtMembers, setAchExtMembers] = useState<ExternalTeamMember[]>([]);
  const [achAdvisor, setAchAdvisor] = useState<AdvisorRef>({
    type: 'pilkom',
    lecturerId: db.lecturers[0]?.id,
    name: db.lecturers[0]?.name ?? '',
    institution: 'Pendidikan Ilmu Komputer UPI',
  });
  const [achCertFile, setAchCertFile] = useState('');
  const [achCertPreview, setAchCertPreview] = useState<string | undefined>(undefined);
  const [achCharterFile, setAchCharterFile] = useState('');
  const [achPhotoFile, setAchPhotoFile] = useState('');
  const [achPhotoPreview, setAchPhotoPreview] = useState<string | undefined>(undefined);
  const [achSummary, setAchSummary] = useState('');
  const [achLinkedDelId, setAchLinkedDelId] = useState<string | undefined>(undefined);
  const [confirmDeleteAchId, setConfirmDeleteAchId] = useState<string | null>(null);

  // --- RECOGNITION FORM STATE ---
  const [showRecForm, setShowRecForm] = useState(false);
  const [recAchievementId, setRecAchievementId] = useState('');
  const [recCourse, setRecCourse] = useState(PILKOM_COURSES[0]);
  const [recCustomCourse, setRecCustomCourse] = useState('');
  const [recCredits, setRecCredits] = useState(3);
  const [recSemester, setRecSemester] = useState('Ganjil 2026/2027');
  const [recRelevance, setRecRelevance] = useState('');
  const [recFile, setRecFile] = useState('surat-permohonan-rekognisi-sks.pdf');

  // Reset forms helper when switching active student
  const resetDelegationForm = () => {
    setEditingDelId(null);
    setDelCompId('custom');
    setDelTitle('');
    setDelOrganizer('');
    setDelCategory('Pemrograman & AI');
    setDelLevel('Nasional');
    setDelPartType('Tim');
    setDelTeamName('');
    setDelPilkomMembers([
      {
        studentId: currentStudent.id,
        roleInTeam: 'Ketua',
        confirmationStatus: 'Dikonfirmasi',
        confirmedAt: new Date().toISOString(),
      },
    ]);
    setDelExtMembers([]);
    setDelAdvisor({
      type: 'pilkom',
      lecturerId: db.lecturers[0]?.id,
      name: db.lecturers[0]?.name ?? '',
      institution: 'Pendidikan Ilmu Komputer UPI',
    });
    setDelProofName('');
    setDelNotes('');
  };

  const resetAchievementForm = () => {
    setEditingAchId(null);
    setAchLinkedDelId(undefined);
    setAchTitle('');
    setAchCompTitle('');
    setAchBranch('');
    setAchOrganizer('');
    setAchCategory('Pemrograman & AI');
    setAchLevel('Nasional');
    setAchRank('Juara 1');
    setAchDate('2026-12-12');
    setAchPartType('Tim');
    setAchTeamName('');
    setAchPilkomMembers([
      {
        studentId: currentStudent.id,
        roleInTeam: 'Ketua',
        confirmationStatus: 'Dikonfirmasi',
        confirmedAt: new Date().toISOString(),
      },
    ]);
    setAchExtMembers([]);
    setAchAdvisor({
      type: 'pilkom',
      lecturerId: db.lecturers[0]?.id,
      name: db.lecturers[0]?.name ?? '',
      institution: 'Pendidikan Ilmu Komputer UPI',
    });
    setAchCertFile('');
    setAchCertPreview(undefined);
    setAchCharterFile('');
    setAchPhotoFile('');
    setAchPhotoPreview(undefined);
    setAchSummary('');
  };

  useEffect(() => {
    setConfirmDeleteAchId(null);
    if (!showDelForm) resetDelegationForm();
    if (!showAchForm) resetAchievementForm();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStudent.id]);

  // Handle coming from Guest Competition Board -> Daftarkan Delegasi
  useEffect(() => {
    if (!prefilledCompetitionId) return;
    const comp = db.competitions.find((c) => c.id === prefilledCompetitionId);
    if (comp) {
      resetDelegationForm();
      setDelCompId(comp.id);
      setDelTitle(comp.title);
      setDelOrganizer(comp.organizer);
      setDelCategory(comp.category);
      setDelLevel(comp.level);
      setActiveTab('delegasi');
      setShowDelForm(true);
    }
    setPrefilledCompetitionId(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [prefilledCompetitionId]);

  const myDelegations = useMemo(
    () =>
      db.delegations.filter(
        (d) =>
          d.submitterStudentId === currentStudent.id ||
          isStudentInRecord(d, currentStudent.id, false)
      ),
    [db.delegations, currentStudent.id]
  );

  const myAchievements = useMemo(
    () =>
      db.achievements.filter(
        (a) =>
          a.submitterStudentId === currentStudent.id ||
          isStudentInRecord(a, currentStudent.id, false)
      ),
    [db.achievements, currentStudent.id]
  );

  const myRecognitions = useMemo(
    () => db.recognitions.filter((r) => r.studentId === currentStudent.id),
    [db.recognitions, currentStudent.id]
  );

  // Pending team tags for current student
  const pendingDelegationTags = useMemo(
    () =>
      db.delegations.filter((d) =>
        d.pilkomMembers.some(
          (m) => m.studentId === currentStudent.id && m.confirmationStatus === 'Menunggu Konfirmasi'
        )
      ),
    [db.delegations, currentStudent.id]
  );

  const pendingAchievementTags = useMemo(
    () =>
      db.achievements.filter((a) =>
        a.pilkomMembers.some(
          (m) => m.studentId === currentStudent.id && m.confirmationStatus === 'Menunggu Konfirmasi'
        )
      ),
    [db.achievements, currentStudent.id]
  );

  const totalPendingConfirmations = pendingDelegationTags.length + pendingAchievementTags.length;

  const eligibleAchievementsForSks = useMemo(
    () =>
      myAchievements.filter((a) => {
        const alreadyRequested = myRecognitions.some(
          (r) => r.achievementId === a.id && r.status !== 'Ditolak'
        );
        return isEligibleForSksConversion(a).eligible && !alreadyRequested;
      }),
    [myAchievements, myRecognitions]
  );

  const handleSelectComp = (compId: string) => {
    setDelCompId(compId);
    if (compId === 'custom') return;
    const found = db.competitions.find((c) => c.id === compId);
    if (found) {
      setDelTitle(found.title);
      setDelOrganizer(found.organizer);
      setDelCategory(found.category);
      setDelLevel(found.level);
    }
  };

  const handleFileRead = (
    file: File | undefined,
    onName: (name: string) => void,
    onDataUrl?: (data: string) => void
  ) => {
    if (!file) return;
    onName(file.name);
    if (onDataUrl && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onDataUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitDelegation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!delTitle.trim() || !delOrganizer.trim() || !delAdvisor.name.trim()) {
      pushToast('Data belum lengkap', 'Lengkapi nama lomba, penyelenggara, dan dosen pembimbing.', 'warning');
      return;
    }

    const members =
      delPartType === 'Individu'
        ? [
            {
              studentId: currentStudent.id,
              roleInTeam: 'Ketua' as const,
              confirmationStatus: 'Dikonfirmasi' as const,
              confirmedAt: new Date().toISOString(),
            },
          ]
        : delPilkomMembers;

    const payload = {
      competitionId: delCompId === 'custom' ? undefined : delCompId,
      competitionTitle: delTitle.trim(),
      organizer: delOrganizer.trim(),
      category: delCategory,
      level: delLevel,
      participationType: delPartType,
      teamName: delPartType === 'Tim' ? delTeamName.trim() || undefined : undefined,
      submitterStudentId: currentStudent.id,
      pilkomMembers: members,
      externalMembers: delPartType === 'Tim' ? delExtMembers : [],
      advisor: delAdvisor,
      registrationProofName: delProofName || 'bukti-pendaftaran-lomba.pdf',
      notes: delNotes.trim() || 'Pengajuan delegasi resmi mahasiswa PILKOM.',
    };

    if (editingDelId) {
      updateDelegation(editingDelId, {
        ...payload,
        status: 'Menunggu Validasi',
        revisionNote: undefined,
      });
    } else {
      addDelegation(payload);
    }
    setShowDelForm(false);
    resetDelegationForm();
  };

  const startEditDelegation = (d: Delegation) => {
    setEditingDelId(d.id);
    setDelCompId(d.competitionId ?? 'custom');
    setDelTitle(d.competitionTitle);
    setDelOrganizer(d.organizer);
    setDelCategory(d.category);
    setDelLevel(d.level);
    setDelPartType(d.participationType);
    setDelTeamName(d.teamName ?? '');
    setDelPilkomMembers(d.pilkomMembers);
    setDelExtMembers(d.externalMembers);
    setDelAdvisor(d.advisor);
    setDelProofName(d.registrationProofName);
    setDelNotes(d.notes);
    setShowDelForm(true);
  };

  const startReportFromDelegation = (d: Delegation) => {
    resetAchievementForm();
    setAchLinkedDelId(d.id);
    setAchCompTitle(d.competitionTitle);
    setAchBranch(d.branch ?? '');
    setAchOrganizer(d.organizer);
    setAchCategory(d.category);
    setAchLevel(d.level);
    setAchPartType(d.participationType);
    setAchTeamName(d.teamName ?? '');
    setAchPilkomMembers(d.pilkomMembers);
    setAchExtMembers(d.externalMembers);
    setAchAdvisor(d.advisor);
    setActiveTab('prestasi');
    setShowAchForm(true);
  };

  const handleSubmitAchievement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!achCompTitle.trim() || !achOrganizer.trim() || !achAdvisor.name.trim()) {
      pushToast(
        'Lengkapi form prestasi',
        'Nama lomba, penyelenggara, dan dosen pembimbing wajib diisi.',
        'warning'
      );
      return;
    }

    const parsedYear = new Date(achDate).getFullYear() || 2026;
    const members =
      achPartType === 'Individu'
        ? [
            {
              studentId: currentStudent.id,
              roleInTeam: 'Ketua' as const,
              confirmationStatus: 'Dikonfirmasi' as const,
              confirmedAt: new Date().toISOString(),
            },
          ]
        : achPilkomMembers;

    const cleanTitle = achTitle.trim() || undefined;
    const cleanBranch = achBranch.trim() || undefined;

    const payload = {
      delegationId: achLinkedDelId,
      title: cleanTitle,
      competitionTitle: achCompTitle.trim(),
      branch: cleanBranch,
      organizer: achOrganizer.trim(),
      category: achCategory,
      level: achLevel,
      rank: achRank,
      year: parsedYear,
      achievedAt: achDate,
      participationType: achPartType,
      teamName: achPartType === 'Tim' ? achTeamName.trim() || undefined : undefined,
      submitterStudentId: currentStudent.id,
      pilkomMembers: members,
      externalMembers: achPartType === 'Tim' ? achExtMembers : [],
      advisor: achAdvisor,
      certificateFile: achCertFile || `sertifikat-${parsedYear}.pdf`,
      certificatePreview: resolveCertificatePreview(achCertPreview),
      charterFile: achCharterFile || `piagam-${parsedYear}.pdf`,
      photoFile: achPhotoFile || `dokumentasi-${parsedYear}.jpg`,
      photoPreview:
        achPhotoPreview ??
        buildEventPhotoSvgDataUrl({
          title: `${achRank} — ${achCompTitle.trim()}`,
          subtitle: `${[cleanBranch, cleanTitle].filter(Boolean).join(' • ') || achOrganizer.trim()} • PILKOM UPI`,
        }),
      summary: achSummary.trim() || 'Capaian prestasi mahasiswa Pendidikan Ilmu Komputer UPI.',
    };

    if (editingAchId) {
      updateAchievement(editingAchId, {
        ...payload,
        status: 'Menunggu Validasi',
        revisionNote: undefined,
      });
    } else {
      addAchievement(payload);
    }

    setShowAchForm(false);
    resetAchievementForm();
  };

  const startEditAchievement = (a: Achievement) => {
    setEditingAchId(a.id);
    setAchLinkedDelId(a.delegationId);
    setAchTitle(a.title ?? '');
    setAchCompTitle(a.competitionTitle);
    setAchBranch(a.branch ?? '');
    setAchOrganizer(a.organizer);
    setAchCategory(a.category);
    setAchLevel(a.level);
    setAchRank(a.rank);
    setAchDate(a.achievedAt);
    setAchPartType(a.participationType);
    setAchTeamName(a.teamName ?? '');
    setAchPilkomMembers(a.pilkomMembers);
    setAchExtMembers(a.externalMembers);
    setAchAdvisor(a.advisor);
    setAchCertFile(a.certificateFile);
    setAchCertPreview(
      a.certificatePreview &&
        a.certificatePreview !== DEFAULT_CERTIFICATE_PREVIEW_URL &&
        !a.certificatePreview.startsWith('data:image/svg+xml')
        ? a.certificatePreview
        : undefined
    );
    setAchCharterFile(a.charterFile);
    setAchPhotoFile(a.photoFile);
    setAchPhotoPreview(a.photoPreview);
    setAchSummary(a.summary);
    setShowAchForm(true);
  };

  const handleSubmitRecognition = (e: React.FormEvent) => {
    e.preventDefault();
    const targetId = recAchievementId || eligibleAchievementsForSks[0]?.id;
    if (!targetId) {
      pushToast('Tidak ada prestasi eligible', 'Syarat: Terverifikasi & Juara 1–3 Tingkat Nasional.', 'warning');
      return;
    }
    const finalCourse =
      recCourse === '__custom__' ? recCustomCourse.trim() : recCourse;
    if (!finalCourse) return;

    addRecognition({
      achievementId: targetId,
      studentId: currentStudent.id,
      targetCourse: finalCourse,
      sksCredits: recCredits,
      semester: recSemester,
      relevanceNote:
        recRelevance.trim() ||
        'Capaian kompetisi nasional relevan dengan Capaian Pembelajaran Lulusan mata kuliah tujuan.',
      supportingFile: recFile || 'permohonan-konversi-sks.pdf',
    });
    setShowRecForm(false);
    setRecRelevance('');
    setRecAchievementId('');
  };

  const trackingItems = useMemo(() => {
    const items = [
      ...myDelegations.map((d) => ({
        kind: 'delegasi' as const,
        id: d.id,
        title: d.competitionTitle,
        subtitle: `${d.organizer} • Pembimbing: ${d.advisor.name}`,
        statusLabel: d.status,
        bucket:
          d.status === 'Terverifikasi'
            ? ('selesai' as const)
            : d.status === 'Ditolak'
              ? ('revisi' as const)
              : ('proses' as const),
        updatedAt: d.updatedAt || d.createdAt,
        steps: buildDelegationSteps(d),
        teamSummary:
          d.participationType === 'Tim' ? getTeamConfirmationSummary(d.pilkomMembers) : null,
        notes: d.revisionNote ? [{ label: 'Catatan Revisi', text: d.revisionNote }] : [],
        delegation: d,
        achievement: undefined,
        recognition: undefined,
      })),
      ...myAchievements.map((a) => ({
        kind: 'prestasi' as const,
        id: a.id,
        title: `${a.rank} — ${getAchievementHeadline(a)}`,
        subtitle: `${getAchievementMetaLine(a)} • Pembimbing: ${a.advisor.name}`,
        statusLabel: a.status,
        bucket:
          a.status === 'Terverifikasi'
            ? ('selesai' as const)
            : a.status === 'Ditolak'
              ? ('revisi' as const)
              : ('proses' as const),
        updatedAt: a.createdAt,
        steps: buildAchievementSteps(a),
        teamSummary:
          a.participationType === 'Tim' ? getTeamConfirmationSummary(a.pilkomMembers) : null,
        notes: a.revisionNote ? [{ label: 'Catatan Revisi', text: a.revisionNote }] : [],
        delegation: undefined,
        achievement: a,
        recognition: undefined,
      })),
      ...myRecognitions.map((r) => {
        const ach = db.achievements.find((a) => a.id === r.achievementId);
        const notes: { label: string; text: string }[] = [];
        if (r.advisorNote) notes.push({ label: 'Catatan Dosbim', text: r.advisorNote });
        if (r.adminNote) notes.push({ label: 'Catatan Admin Prodi', text: r.adminNote });
        return {
          kind: 'rekognisi' as const,
          id: r.id,
          title: r.targetCourse,
          subtitle: `${r.sksCredits} SKS (${r.semester}) • Dasar: ${ach?.rank ?? ''} ${
            ach?.competitionTitle ?? ''
          }`,
          statusLabel: r.status,
          bucket:
            r.status === 'Disetujui'
              ? ('selesai' as const)
              : r.status === 'Ditolak'
                ? ('revisi' as const)
                : ('proses' as const),
          updatedAt: r.updatedAt || r.createdAt,
          steps: buildRecognitionSteps(r),
          teamSummary: null,
          notes,
          delegation: undefined,
          achievement: ach,
          recognition: r,
        };
      }),
    ];

    return items.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  }, [myDelegations, myAchievements, myRecognitions, db.achievements]);

  const filteredTrackingItems = useMemo(() => {
    const q = trackQuery.trim().toLowerCase();
    return trackingItems.filter((item) => {
      if (trackTypeFilter !== 'semua' && item.kind !== trackTypeFilter) return false;
      if (trackStatusFilter !== 'semua' && item.bucket !== trackStatusFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [trackingItems, trackTypeFilter, trackStatusFilter, trackQuery]);

  const inProgressTrackingCount = trackingItems.filter((i) => i.bucket !== 'selesai').length;

  const navItems: SidebarNavItem[] = [
    {
      id: 'ringkasan',
      label: 'Ringkasan & Tag Tim',
      icon: <SquaresFour size={18} aria-hidden="true" />,
      badgeCount: totalPendingConfirmations,
    },
    {
      id: 'pemantauan',
      label: 'Pemantauan Status',
      icon: <ListChecks size={18} aria-hidden="true" />,
      badgeCount: inProgressTrackingCount,
    },
    {
      id: 'delegasi',
      label: 'Registrasi Delegasi',
      icon: <FlagBanner size={18} aria-hidden="true" />,
      badgeCount: myDelegations.filter((d) => d.status === 'Menunggu Validasi').length,
    },
    {
      id: 'prestasi',
      label: 'Pelaporan Prestasi',
      icon: <Trophy size={18} aria-hidden="true" />,
    },
    {
      id: 'rekognisi',
      label: 'Konversi SKS',
      icon: <GraduationCap size={18} aria-hidden="true" />,
    },
  ];

  const verifiedCount = myAchievements.filter((a) => a.status === 'Terverifikasi').length;
  const approvedSksTotal = myRecognitions
    .filter((r) => r.status === 'Disetujui')
    .reduce((sum, r) => sum + r.sksCredits, 0);

  return (
    <DashboardShell
      roleLabel="Portal Mahasiswa PILKOM"
      userTitle={currentStudent.name}
      userSubtitle={
        <div className="mt-2.5 space-y-1 border-t border-white/15 pt-2.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-blue-200/80">NIM</span>
            <span className="font-semibold text-white">{currentStudent.nim}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-blue-200/80">Username</span>
            <span className="font-semibold text-white">@{currentStudent.username}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-blue-200/80">Angkatan</span>
            <span className="font-semibold text-white">{currentStudent.angkatan}</span>
          </div>
        </div>
      }
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={(t) => setActiveTab(t as MahasiswaTab)}
      headerActions={
        <>
          <div>
            <h1 className="font-[Poppins] text-lg font-extrabold text-slate-900">
              {navItems.find((n) => n.id === activeTab)?.label}
            </h1>
            <p className="text-xs text-slate-500">
              Identitas akun kamu terisi otomatis di setiap formulir pendataan lomba &amp; prestasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openPortfolio(currentStudent.id)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F4F7FC] px-3.5 py-2 text-xs font-bold text-[#0B46C6] hover:bg-blue-50"
            >
              <Eye size={16} aria-hidden="true" />
              Lihat Portofolio Saya
            </button>
            <button
              type="button"
              onClick={() => {
                resetAchievementForm();
                setActiveTab('prestasi');
                setShowAchForm(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B46C6] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#072B82]"
            >
              <Plus size={16} aria-hidden="true" />
              Laporkan Prestasi
            </button>
          </div>
        </>
      }
    >
      {/* TAB 1: RINGKASAN & KONFIRMASI TIM */}
      {activeTab === 'ringkasan' && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Delegasi Aktif</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0B46C6]">{myDelegations.length}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {myDelegations.filter((d) => d.status === 'Terverifikasi').length} terverifikasi
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Prestasi Terverifikasi</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">{verifiedCount}</p>
              <p className="mt-0.5 text-[11px] text-slate-400">Tampil di Portofolio Publik</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Konversi SKS Disetujui</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{approvedSksTotal} SKS</p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                {myRecognitions.length} total pengajuan
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Tag Tim Menunggu</p>
              <p className="mt-1 text-2xl font-extrabold text-[#BE123C]">
                {totalPendingConfirmations}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">Butuh konfirmasimu</p>
            </div>
          </div>

          {/* Almet UPI Profile Photo Uploader for Auto CSE Champions Poster */}
          <AlmetPhotoUploadField
            photoUrl={currentStudent.photoUrl}
            studentName={currentStudent.name}
            angkatan={currentStudent.angkatan}
            onChange={(url) => {
              updateStudentProfile(currentStudent.id, { photoUrl: url });
              pushToast(
                url
                  ? 'Foto almet UPI disimpan dan otomatis dipakai di poster juara CSE.'
                  : 'Foto almet dihapus.',
                'success'
              );
            }}
          />

          {/* Team Tag Confirmation Inbox */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BellRinging size={20} weight="fill" className="text-[#BE123C]" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Kotak Konfirmasi Anggota Tim (Tag @username)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Saat teman tim menandai <strong>@{currentStudent.username}</strong>, konfirmasi
                    di sini agar tercatat sah di portofoliomu.
                  </p>
                </div>
              </div>
            </div>

            {totalPendingConfirmations === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-200 bg-[#F4F7FC] p-6 text-center text-xs text-slate-500">
                Tidak ada undangan tag tim yang menunggu konfirmasi. Saat anggota tim menandai{' '}
                <strong>@{currentStudent.username}</strong> di pendaftaran lomba (misal dengan akun{' '}
                <strong>@amelia</strong> atau <strong>@rafli</strong>), notifikasi konfirmasi akan
                muncul di sini!
              </div>
            ) : (
              <div className="space-y-3">
                {pendingDelegationTags.map((d) => {
                  const sender = db.students.find((s) => s.id === d.submitterStudentId);
                  return (
                    <div
                      key={d.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/50 p-4"
                    >
                      <div>
                        <span
                          className={`inline-block bg-[#0B46C6] px-2.5 py-0.5 text-[10px] font-bold uppercase text-white ${TAG_SHAPE_SM}`}
                        >
                          Tag Delegasi Lomba
                        </span>
                        <p className="mt-1 text-sm font-bold text-slate-900">{d.competitionTitle}</p>
                        <p className="text-xs text-slate-600">
                          Ditandai oleh <strong>{sender?.name}</strong> (@{sender?.username}) • Tim{' '}
                          <strong>{d.teamName ?? '-'}</strong>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            respondDelegationTag(d.id, currentStudent.id, 'Dikonfirmasi')
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check size={14} weight="bold" aria-hidden="true" />
                          Konfirmasi Ikut
                        </button>
                        <button
                          type="button"
                          onClick={() => respondDelegationTag(d.id, currentStudent.id, 'Ditolak')}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                        >
                          <X size={14} aria-hidden="true" />
                          Tolak
                        </button>
                      </div>
                    </div>
                  );
                })}

                {pendingAchievementTags.map((a) => {
                  const sender = db.students.find((s) => s.id === a.submitterStudentId);
                  return (
                    <div
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4"
                    >
                      <div>
                        <span
                          className={`inline-block bg-amber-600 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white ${TAG_SHAPE_SM}`}
                        >
                          Tag Capaian Prestasi ({a.rank})
                        </span>
                        <p className="mt-1 text-sm font-bold text-slate-900">{a.title}</p>
                        <p className="text-xs text-slate-600">
                          {a.competitionTitle} • Ditandai oleh <strong>{sender?.name}</strong>
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            respondAchievementTag(a.id, currentStudent.id, 'Dikonfirmasi')
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Check size={14} weight="bold" aria-hidden="true" />
                          Konfirmasi &amp; Tampilkan di Portofolio
                        </button>
                        <button
                          type="button"
                          onClick={() => respondAchievementTag(a.id, currentStudent.id, 'Ditolak')}
                          className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                        >
                          <X size={14} aria-hidden="true" />
                          Tolak
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Recent Recognitions Status */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-slate-900">
                Pantauan Progres Pengajuan Terbaru
              </h3>
              <button
                type="button"
                onClick={() => setActiveTab('pemantauan')}
                className="text-xs font-bold text-[#0B46C6] hover:underline"
              >
                Buka Pemantauan Status Lengkap
              </button>
            </div>
            {trackingItems.length === 0 ? (
              <p className="text-xs text-slate-500">Belum ada pengajuan delegasi, prestasi, atau konversi SKS.</p>
            ) : (
              <div className="space-y-2.5">
                {trackingItems.slice(0, 3).map((item) => (
                  <div
                    key={`${item.kind}-${item.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-[#F4F7FC] px-4 py-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900">{item.title}</p>
                      <p className="text-slate-500">{item.subtitle}</p>
                    </div>
                    <StatusBadge status={item.statusLabel} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: PEMANTAUAN STATUS TERPADU (STEPPER TIMELINE) */}
      {activeTab === 'pemantauan' && (
        <div className="space-y-5">
          {/* Summary Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Total Pengajuan</p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">{trackingItems.length}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Sedang Diproses</p>
              <p className="mt-1 text-2xl font-extrabold text-[#0B46C6]">
                {trackingItems.filter((i) => i.bucket === 'proses').length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Perlu Revisi / Ditolak</p>
              <p className="mt-1 text-2xl font-extrabold text-[#BE123C]">
                {trackingItems.filter((i) => i.bucket === 'revisi').length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
              <p className="text-xs font-medium text-slate-500">Selesai / Disetujui</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                {trackingItems.filter((i) => i.bucket === 'selesai').length}
              </p>
            </div>
          </div>

          {/* Filter & Search Bar */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <label htmlFor="track-search" className="sr-only">
                Cari pengajuan status
              </label>
              <MagnifyingGlass
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="track-search"
                type="text"
                value={trackQuery}
                onChange={(e) => setTrackQuery(e.target.value)}
                placeholder="Cari nama lomba, karya, mata kuliah, atau pembimbing..."
                className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] py-2 pl-9 pr-3 text-xs text-slate-900"
              />
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="track-type-filter" className="sr-only">
                Filter Jenis Pengajuan
              </label>
              <select
                id="track-type-filter"
                value={trackTypeFilter}
                onChange={(e) =>
                  setTrackTypeFilter(
                    e.target.value as 'semua' | 'delegasi' | 'prestasi' | 'rekognisi'
                  )
                }
                className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] px-3 py-2 text-xs font-semibold text-slate-800"
              >
                <option value="semua">Semua Jenis ({trackingItems.length})</option>
                <option value="delegasi">Delegasi Lomba ({myDelegations.length})</option>
                <option value="prestasi">Pelaporan Prestasi ({myAchievements.length})</option>
                <option value="rekognisi">Konversi SKS ({myRecognitions.length})</option>
              </select>
            </div>

            <div className="sm:col-span-3">
              <label htmlFor="track-status-filter" className="sr-only">
                Filter Status
              </label>
              <select
                id="track-status-filter"
                value={trackStatusFilter}
                onChange={(e) =>
                  setTrackStatusFilter(e.target.value as 'semua' | 'proses' | 'revisi' | 'selesai')
                }
                className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] px-3 py-2 text-xs font-semibold text-slate-800"
              >
                <option value="semua">Semua Progres</option>
                <option value="proses">Sedang Diproses</option>
                <option value="revisi">Perlu Revisi / Ditolak</option>
                <option value="selesai">Selesai / Disetujui</option>
              </select>
            </div>
          </div>

          {/* Stepper Timeline Cards */}
          {filteredTrackingItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-xs text-slate-500">
              Tidak ditemukan pengajuan yang cocok dengan filter pemantauan saat ini.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTrackingItems.map((item) => {
                const typeBadge =
                  item.kind === 'delegasi'
                    ? { label: 'Delegasi Lomba', cls: 'bg-[#0B46C6] text-white' }
                    : item.kind === 'prestasi'
                      ? { label: 'Capaian Prestasi', cls: 'bg-teal-700 text-white' }
                      : { label: 'Konversi SKS', cls: 'bg-[#BE123C] text-white' };

                const canEditDelegation =
                  item.kind === 'delegasi' &&
                  item.delegation &&
                  item.delegation.submitterStudentId === currentStudent.id &&
                  item.delegation.status !== 'Terverifikasi';

                const canEditAchievement =
                  item.kind === 'prestasi' &&
                  item.achievement &&
                  item.achievement.submitterStudentId === currentStudent.id &&
                  item.achievement.status !== 'Terverifikasi';

                const delegationNeedsResultReport =
                  item.kind === 'delegasi' &&
                  item.delegation &&
                  item.delegation.status === 'Terverifikasi' &&
                  !myAchievements.some(
                    (a) =>
                      a.delegationId === item.delegation?.id ||
                      a.competitionTitle.trim().toLowerCase() ===
                        item.delegation?.competitionTitle.trim().toLowerCase()
                  );

                return (
                  <article
                    key={`${item.kind}-${item.id}`}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="mb-1.5 flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 text-[11px] font-bold ${TAG_SHAPE_SM} ${typeBadge.cls}`}
                          >
                            {typeBadge.label}
                          </span>
                          <StatusBadge status={item.statusLabel} />
                          <span className="text-[11px] text-slate-400">
                            ID: {item.id} • Update: {formatDateID(item.updatedAt)}
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-slate-900">{item.title}</h3>
                        <p className="text-xs text-slate-500">{item.subtitle}</p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {item.kind === 'prestasi' && item.achievement && (
                          <button
                            type="button"
                            onClick={() => openAchievementDetail(item.achievement!.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                          >
                            <Certificate size={14} aria-hidden="true" />
                            Detail &amp; Sertifikat
                          </button>
                        )}
                        {canEditDelegation && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('delegasi');
                              startEditDelegation(item.delegation!);
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#BE123C] px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
                          >
                            <PencilSimple size={14} aria-hidden="true" />
                            {item.bucket === 'revisi' ? 'Perbaiki & Ajukan Ulang' : 'Edit Delegasi'}
                          </button>
                        )}
                        {canEditAchievement && (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('prestasi');
                              startEditAchievement(item.achievement!);
                            }}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#BE123C] px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
                          >
                            <PencilSimple size={14} aria-hidden="true" />
                            {item.bucket === 'revisi' ? 'Perbaiki & Ajukan Ulang' : 'Edit Laporan'}
                          </button>
                        )}
                        {delegationNeedsResultReport && (
                          <button
                            type="button"
                            onClick={() => startReportFromDelegation(item.delegation!)}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                          >
                            <Trophy size={14} aria-hidden="true" />
                            Laporkan Hasil Juara
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Visual Stepper Timeline */}
                    <div className="mt-4 rounded-xl border border-slate-100 bg-[#F4F7FC]/80 p-4">
                      <StatusStepper steps={item.steps} />
                    </div>

                    {item.teamSummary && item.teamSummary.pending > 0 && (
                      <p className="mt-2.5 text-[11px] font-semibold text-amber-700">
                        Info Tim: {item.teamSummary.pending} anggota masih berstatus Menunggu
                        Konfirmasi (@tag).
                      </p>
                    )}

                    {item.notes.length > 0 && (
                      <div className="mt-3 space-y-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs text-slate-700">
                        {item.notes.map((n, i) => (
                          <p key={i}>
                            <strong
                              className={
                                item.bucket === 'revisi' ? 'text-[#BE123C]' : 'text-slate-900'
                              }
                            >
                              {n.label}:
                            </strong>{' '}
                            {n.text}
                          </p>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: REGISTRASI DELEGASI LOMBA (CRUD) */}
      {activeTab === 'delegasi' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Daftarkan rencana lomba sebelum bertanding untuk surat tugas, pendampingan dosen, dan
              rekognisi prodi.
            </p>
            <button
              type="button"
              onClick={() => {
                if (showDelForm) {
                  setShowDelForm(false);
                } else {
                  resetDelegationForm();
                  setShowDelForm(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B46C6] px-4 py-2 text-xs font-bold text-white hover:bg-[#072B82]"
            >
              {showDelForm ? <X size={15} /> : <Plus size={15} />}
              {showDelForm ? 'Tutup Form' : 'Daftarkan Delegasi Baru'}
            </button>
          </div>

          {showDelForm && (
            <form
              onSubmit={handleSubmitDelegation}
              className="space-y-5 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-extrabold text-slate-900">
                {editingDelId ? 'Edit Registrasi Delegasi' : 'Form Registrasi Delegasi Lomba'}
              </h3>

              {/* Competition Picker */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="del-comp-select"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Pilih dari Papan Info Lomba atau Input Manual
                  </label>
                  <select
                    id="del-comp-select"
                    value={delCompId}
                    onChange={(e) => handleSelectComp(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] px-3.5 py-2.5 text-sm"
                  >
                    <option value="custom">-- Lomba Lainnya (Isi Judul Manual) --</option>
                    {db.competitions
                      .filter((c) => c.isOpen)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          [{c.level}] {c.title}
                        </option>
                      ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="del-title"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Nama Kompetisi / Lomba *
                  </label>
                  <input
                    id="del-title"
                    type="text"
                    required
                    value={delTitle}
                    onChange={(e) => setDelTitle(e.target.value)}
                    placeholder="Contoh: GEMASTIK XIX Divisi UX"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="del-org"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Penyelenggara *
                  </label>
                  <input
                    id="del-org"
                    type="text"
                    required
                    value={delOrganizer}
                    onChange={(e) => setDelOrganizer(e.target.value)}
                    placeholder="Contoh: Belmawa Kemdiktisaintek"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="del-cat"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Kategori Bidang
                  </label>
                  <select
                    id="del-cat"
                    value={delCategory}
                    onChange={(e) => setDelCategory(e.target.value as CompetitionCategory)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="del-lvl"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Tingkat Kompetisi
                  </label>
                  <select
                    id="del-lvl"
                    value={delLevel}
                    onChange={(e) => setDelLevel(e.target.value as CompetitionLevel)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Reusable Auto-fill, Team @tag, External Member, and Dosbim PILKOM/Manual */}
              <TeamAndAdvisorFields
                participationType={delPartType}
                onParticipationTypeChange={setDelPartType}
                teamName={delTeamName}
                onTeamNameChange={setDelTeamName}
                pilkomMembers={delPilkomMembers}
                onPilkomMembersChange={setDelPilkomMembers}
                externalMembers={delExtMembers}
                onExternalMembersChange={setDelExtMembers}
                advisor={delAdvisor}
                onAdvisorChange={setDelAdvisor}
              />

              {/* Proof Upload & Notes */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="del-proof"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Unggah Bukti Pendaftaran (PDF / Gambar)
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5">
                    <FileArrowUp size={18} className="text-[#0B46C6]" aria-hidden="true" />
                    <input
                      id="del-proof"
                      type="file"
                      accept=".pdf,image/*"
                      onChange={(e) => handleFileRead(e.target.files?.[0], setDelProofName)}
                      className="w-full text-xs text-slate-600 file:mr-2 file:rounded-lg file:border-0 file:bg-[#0B46C6]/10 file:px-2.5 file:py-1 file:text-xs file:font-semibold file:text-[#0B46C6]"
                    />
                  </div>
                  {delProofName && (
                    <p className="mt-1 text-[11px] font-medium text-emerald-700">
                      Berkas dipilih: {delProofName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="del-notes"
                    className="mb-1 block text-xs font-semibold text-slate-700"
                  >
                    Catatan / Ringkasan Proposal
                  </label>
                  <input
                    id="del-notes"
                    type="text"
                    value={delNotes}
                    onChange={(e) => setDelNotes(e.target.value)}
                    placeholder="Keterangan singkat topik atau tahap lomba..."
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowDelForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0B46C6] px-5 py-2 text-xs font-bold text-white hover:bg-[#072B82]"
                >
                  {editingDelId ? 'Simpan & Ajukan Ulang' : 'Kirim Registrasi Delegasi'}
                </button>
              </div>
            </form>
          )}

          {/* Delegation List */}
          <div className="space-y-3">
            {myDelegations.map((d) => {
              const isOwner = d.submitterStudentId === currentStudent.id;
              return (
                <div
                  key={d.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="mb-1.5 flex flex-wrap items-center gap-2">
                        <LevelBadge level={d.level} />
                        <span
                          className={`bg-slate-800 px-2.5 py-0.5 text-[11px] font-bold text-white ${TAG_SHAPE_SM}`}
                        >
                          {d.category}
                        </span>
                        <StatusBadge status={d.status} />
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900">
                        {d.competitionTitle}
                      </h4>
                      <p className="text-xs text-slate-500">
                        {d.organizer} • Pembimbing: <strong>{d.advisor.name}</strong> (
                        {d.advisor.institution})
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {d.status === 'Terverifikasi' && (
                        <button
                          type="button"
                          onClick={() => startReportFromDelegation(d)}
                          className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                        >
                          <Trophy size={14} aria-hidden="true" />
                          Laporkan Hasil Juara
                        </button>
                      )}
                      {isOwner && d.status !== 'Terverifikasi' && (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditDelegation(d)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <PencilSimple size={14} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteDelegation(d.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash size={14} aria-hidden="true" />
                            Hapus
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Team Chips */}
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
                        {ext.name} • {ext.department}
                      </span>
                    ))}
                  </div>

                  {d.revisionNote && (
                    <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
                      <strong>Catatan Revisi:</strong> {d.revisionNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: PELAPORAN CAPAIAN PRESTASI (CRUD) */}
      {activeTab === 'prestasi' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-slate-600">
              Unggah sertifikat, piagam, dan foto dokumentasi. Setelah terverifikasi, prestasi
              tampil di Hall of Fame dan Portofolio seluruh anggota tim yang mengonfirmasi.
            </p>
            <button
              type="button"
              onClick={() => {
                if (showAchForm) {
                  setShowAchForm(false);
                } else {
                  resetAchievementForm();
                  setShowAchForm(true);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B46C6] px-4 py-2 text-xs font-bold text-white hover:bg-[#072B82]"
            >
              {showAchForm ? <X size={15} /> : <Plus size={15} />}
              {showAchForm ? 'Tutup Form' : 'Laporkan Prestasi Baru'}
            </button>
          </div>

          {showAchForm && (
            <form
              onSubmit={handleSubmitAchievement}
              className="space-y-5 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-extrabold text-slate-900">
                {editingAchId ? 'Perbarui Laporan Prestasi' : 'Form Pelaporan Capaian Prestasi'}
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="ach-comp" className="mb-1 block text-xs font-semibold text-slate-700">
                    Nama Kompetisi / Ajang *
                  </label>
                  <input
                    id="ach-comp"
                    type="text"
                    required
                    value={achCompTitle}
                    onChange={(e) => setAchCompTitle(e.target.value)}
                    placeholder="Contoh: National Young Scientist Innovation 2026 (NYSI) / GEMASTIK XVIII"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ach-branch" className="mb-1 block text-xs font-semibold text-slate-700">
                    Cabang / Divisi Lomba <span className="font-normal text-slate-400">(opsional)</span>
                  </label>
                  <input
                    id="ach-branch"
                    type="text"
                    value={achBranch}
                    onChange={(e) => setAchBranch(e.target.value)}
                    placeholder="Contoh: Cabang Bahasa Inggris (kosongkan jika tidak ada)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ach-org" className="mb-1 block text-xs font-semibold text-slate-700">
                    Penyelenggara *
                  </label>
                  <input
                    id="ach-org"
                    type="text"
                    required
                    value={achOrganizer}
                    onChange={(e) => setAchOrganizer(e.target.value)}
                    placeholder="Contoh: Puspresnas Kemdiktisaintek"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="ach-title" className="mb-1 block text-xs font-semibold text-slate-700">
                    Judul Karya / Produk <span className="font-normal text-slate-400">(opsional — kosongkan jika lomba tanpa judul karya)</span>
                  </label>
                  <input
                    id="ach-title"
                    type="text"
                    value={achTitle}
                    onChange={(e) => setAchTitle(e.target.value)}
                    placeholder="Contoh: AksaraAI — Asisten Belajar Bahasa Daerah"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ach-rank" className="mb-1 block text-xs font-semibold text-slate-700">
                    Capaian / Peringkat *
                  </label>
                  <select
                    id="ach-rank"
                    value={achRank}
                    onChange={(e) => setAchRank(e.target.value as PlacementRank)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  >
                    {RANKS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ach-level" className="mb-1 block text-xs font-semibold text-slate-700">
                    Tingkat Lomba *
                  </label>
                  <select
                    id="ach-level"
                    value={achLevel}
                    onChange={(e) => setAchLevel(e.target.value as CompetitionLevel)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ach-cat" className="mb-1 block text-xs font-semibold text-slate-700">
                    Kategori Bidang
                  </label>
                  <select
                    id="ach-cat"
                    value={achCategory}
                    onChange={(e) => setAchCategory(e.target.value as CompetitionCategory)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ach-date" className="mb-1 block text-xs font-semibold text-slate-700">
                    Tanggal Capaian
                  </label>
                  <input
                    id="ach-date"
                    type="date"
                    value={achDate}
                    onChange={(e) => setAchDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <TeamAndAdvisorFields
                participationType={achPartType}
                onParticipationTypeChange={setAchPartType}
                teamName={achTeamName}
                onTeamNameChange={setAchTeamName}
                pilkomMembers={achPilkomMembers}
                onPilkomMembersChange={setAchPilkomMembers}
                externalMembers={achExtMembers}
                onExternalMembersChange={setAchExtMembers}
                advisor={achAdvisor}
                onAdvisorChange={setAchAdvisor}
              />

              {/* File Uploads */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="ach-cert" className="mb-1 block text-xs font-semibold text-slate-700">
                    Upload Sertifikat *
                  </label>
                  <input
                    id="ach-cert"
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) =>
                      handleFileRead(e.target.files?.[0], setAchCertFile, setAchCertPreview)
                    }
                    className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2 text-[11px]"
                  />
                  {achCertFile && (
                    <p className="mt-1 truncate text-[11px] text-emerald-700">{achCertFile}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ach-charter" className="mb-1 block text-xs font-semibold text-slate-700">
                    Upload Piagam / SK Juara
                  </label>
                  <input
                    id="ach-charter"
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => handleFileRead(e.target.files?.[0], setAchCharterFile)}
                    className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2 text-[11px]"
                  />
                  {achCharterFile && (
                    <p className="mt-1 truncate text-[11px] text-emerald-700">{achCharterFile}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ach-photo" className="mb-1 block text-xs font-semibold text-slate-700">
                    Upload Foto Dokumentasi
                  </label>
                  <input
                    id="ach-photo"
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handleFileRead(e.target.files?.[0], setAchPhotoFile, setAchPhotoPreview)
                    }
                    className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2 text-[11px]"
                  />
                  {achPhotoFile && (
                    <p className="mt-1 truncate text-[11px] text-emerald-700">{achPhotoFile}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="ach-summary" className="mb-1 block text-xs font-semibold text-slate-700">
                  Deskripsi Singkat Karya &amp; Dampak
                </label>
                <textarea
                  id="ach-summary"
                  rows={2}
                  value={achSummary}
                  onChange={(e) => setAchSummary(e.target.value)}
                  placeholder="Jelaskan inovasi yang dibuat serta jumlah peserta/kompetitor..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAchForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0B46C6] px-5 py-2 text-xs font-bold text-white hover:bg-[#072B82]"
                >
                  {editingAchId ? 'Simpan & Ajukan Ulang' : 'Kirim Laporan Prestasi'}
                </button>
              </div>
            </form>
          )}

          {/* Reported Achievements List */}
          <div className="space-y-3">
            {myAchievements.map((a) => {
              const hasDesignatedKetua = a.pilkomMembers.some((m) => m.roleInTeam === 'Ketua');
              const isLeader = hasDesignatedKetua
                ? a.pilkomMembers.some(
                    (m) => m.studentId === currentStudent.id && m.roleInTeam === 'Ketua'
                  )
                : a.submitterStudentId === currentStudent.id;
              const eligibility = isEligibleForSksConversion(a);
              return (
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

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openAchievementDetail(a.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Certificate size={15} aria-hidden="true" />
                        Detail &amp; Berkas
                      </button>
                      {eligibility.eligible && (
                        <button
                          type="button"
                          onClick={() => {
                            setRecAchievementId(a.id);
                            setActiveTab('rekognisi');
                            setShowRecForm(true);
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-700"
                        >
                          <GraduationCap size={15} aria-hidden="true" />
                          Ajukan SKS
                        </button>
                      )}
                      {isLeader && a.status !== 'Terverifikasi' && (
                        <>
                          <button
                            type="button"
                            onClick={() => startEditAchievement(a)}
                            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                          >
                            <PencilSimple size={14} aria-hidden="true" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteAchievement(a.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700"
                          >
                            <Trash size={14} aria-hidden="true" />
                            Hapus
                          </button>
                        </>
                      )}
                      {isLeader && a.status === 'Terverifikasi' && (
                        confirmDeleteAchId === a.id ? (
                          <div className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs">
                            <span className="font-semibold text-rose-900">Hapus dari Hall of Fame?</span>
                            <button
                              type="button"
                              onClick={() => {
                                deleteAchievement(a.id);
                                setConfirmDeleteAchId(null);
                              }}
                              className="rounded-lg bg-[#BE123C] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-rose-800"
                            >
                              Ya, Hapus
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteAchId(null)}
                              className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteAchId(a.id)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                          >
                            <Trash size={14} aria-hidden="true" />
                            Hapus Hall of Fame
                          </button>
                        )
                      )}
                    </div>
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

                  {a.revisionNote && (
                    <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
                      <strong>Catatan Revisi:</strong> {a.revisionNote}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: REKOGNISI / KONVERSI SKS (CRUD) */}
      {activeTab === 'rekognisi' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-blue-200 bg-blue-50/70 p-4 text-xs text-slate-700">
            <p className="flex items-center gap-1.5 font-bold text-[#0B46C6]">
              <WarningCircle size={16} weight="fill" aria-hidden="true" />
              Ketentuan Pengajuan Konversi SKS Prodi PILKOM
            </p>
            <p className="mt-1">
              Pengajuan konversi SKS hanya dapat diajukan untuk prestasi berstatus{' '}
              <strong>Terverifikasi</strong> yang meraih{' '}
              <strong>Juara 1, Juara 2, atau Juara 3 tingkat Nasional</strong>.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold text-slate-600">
              Prestasi kamu yang memenuhi syarat: <strong>{eligibleAchievementsForSks.length}</strong>{' '}
              prestasi tersedia
            </p>
            <button
              type="button"
              disabled={eligibleAchievementsForSks.length === 0 && !showRecForm}
              onClick={() => setShowRecForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B46C6] px-4 py-2 text-xs font-bold text-white hover:bg-[#072B82] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
            >
              {showRecForm ? <X size={15} /> : <Plus size={15} />}
              {showRecForm ? 'Tutup Form' : 'Ajukan Konversi SKS'}
            </button>
          </div>

          {showRecForm && (
            <form
              onSubmit={handleSubmitRecognition}
              className="space-y-4 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
            >
              <h3 className="text-base font-extrabold text-slate-900">
                Form Pengajuan Rekognisi / Konversi SKS
              </h3>

              <div>
                <label htmlFor="rec-ach" className="mb-1 block text-xs font-semibold text-slate-700">
                  Pilih Prestasi Eligible (Terverifikasi • Juara 1–3 Nasional) *
                </label>
                <select
                  id="rec-ach"
                  value={recAchievementId || eligibleAchievementsForSks[0]?.id || ''}
                  onChange={(e) => setRecAchievementId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm"
                >
                  {eligibleAchievementsForSks.map((a) => (
                    <option key={a.id} value={a.id}>
                      [{a.rank} {a.level}] {getAchievementLabel(a)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="rec-course" className="mb-1 block text-xs font-semibold text-slate-700">
                    Mata Kuliah Tujuan Konversi *
                  </label>
                  <select
                    id="rec-course"
                    value={recCourse}
                    onChange={(e) => setRecCourse(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  >
                    {PILKOM_COURSES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                    <option value="__custom__">Mata Kuliah Lainnya (Tulis Manual)...</option>
                  </select>
                  {recCourse === '__custom__' && (
                    <input
                      type="text"
                      required
                      value={recCustomCourse}
                      onChange={(e) => setRecCustomCourse(e.target.value)}
                      placeholder="Masukkan nama mata kuliah..."
                      className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="rec-sks" className="mb-1 block text-xs font-semibold text-slate-700">
                    Bobot SKS
                  </label>
                  <select
                    id="rec-sks"
                    value={recCredits}
                    onChange={(e) => setRecCredits(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  >
                    {[2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} SKS
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="rec-sem" className="mb-1 block text-xs font-semibold text-slate-700">
                    Semester Pengajuan
                  </label>
                  <input
                    id="rec-sem"
                    type="text"
                    value={recSemester}
                    onChange={(e) => setRecSemester(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="rec-file" className="mb-1 block text-xs font-semibold text-slate-700">
                    Surat Permohonan / Portofolio CPL
                  </label>
                  <input
                    id="rec-file"
                    type="file"
                    accept=".pdf,image/*"
                    onChange={(e) => handleFileRead(e.target.files?.[0], setRecFile)}
                    className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="rec-rel" className="mb-1 block text-xs font-semibold text-slate-700">
                  Justifikasi Relevansi Karya dengan CPL Mata Kuliah *
                </label>
                <textarea
                  id="rec-rel"
                  rows={2}
                  required
                  value={recRelevance}
                  onChange={(e) => setRecRelevance(e.target.value)}
                  placeholder="Jelaskan kesesuaian karya lomba dengan capaian pembelajaran mata kuliah..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowRecForm(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#0B46C6] px-5 py-2 text-xs font-bold text-white hover:bg-[#072B82]"
                >
                  Ajukan Konversi SKS
                </button>
              </div>
            </form>
          )}

          {/* Recognition Status Tracking List */}
          <div className="space-y-3">
            {myRecognitions.map((r) => {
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
                        <span className="text-xs font-semibold text-slate-500">
                          {r.semester} • {r.sksCredits} SKS
                        </span>
                      </div>
                      <h4 className="text-base font-extrabold text-slate-900">{r.targetCourse}</h4>
                      <p className="text-xs text-[#0B46C6]">
                        Prestasi: {ach?.rank} {ach?.level} — {ach ? getAchievementLabel(ach) : ''}
                      </p>
                      <p className="mt-2 text-xs text-slate-600">{r.relevanceNote}</p>
                    </div>
                    {r.status === 'Menunggu Rekomendasi Dosbim' && (
                      <button
                        type="button"
                        onClick={() => deleteRecognition(r.id)}
                        className="inline-flex items-center gap-1 rounded-xl border border-rose-200 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash size={14} aria-hidden="true" />
                        Batalkan
                      </button>
                    )}
                  </div>

                  {/* Stepper Approval Progress */}
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    <StatusStepper steps={buildRecognitionSteps(r)} compact />
                  </div>

                  {(r.advisorNote || r.adminNote) && (
                    <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                      {r.advisorNote && (
                        <p>
                          <strong>Catatan Dosbim:</strong> {r.advisorNote}
                        </p>
                      )}
                      {r.adminNote && (
                        <p>
                          <strong>Catatan Admin Prodi:</strong> {r.adminNote}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
