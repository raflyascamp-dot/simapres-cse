export type Role = 'guest' | 'mahasiswa' | 'dosen' | 'admin';

export type CompetitionCategory =
  | 'Pemrograman & AI'
  | 'UI/UX & Produk Digital'
  | 'Karya Tulis & PKM'
  | 'Media Pembelajaran & EdTech'
  | 'Bisnis Digital & Inovasi'
  | 'Keamanan Siber & Jaringan'
  | 'Olimpiade & Kebahasaan'
  | 'Non-Akademik';

export type CompetitionLevel = 'Regional' | 'Nasional' | 'Internasional' | 'AMLI';

export type VerificationStatus = 'Menunggu Validasi' | 'Terverifikasi' | 'Ditolak';

export type MemberConfirmationStatus = 'Dikonfirmasi' | 'Menunggu Konfirmasi' | 'Ditolak';

export type PlacementRank =
  | 'Juara 1'
  | 'Juara 2'
  | 'Juara 3'
  | 'Medali Emas'
  | 'Medali Perak'
  | 'Medali Perunggu'
  | 'Lolos Pendanaan'
  | 'Juara Harapan'
  | 'Finalis'
  | 'Penghargaan Khusus';

export type RecognitionStatus =
  | 'Menunggu Rekomendasi Dosbim'
  | 'Menunggu Persetujuan Admin Prodi'
  | 'Disetujui'
  | 'Ditolak';

export interface StudentAccount {
  id: string;
  username: string;
  name: string;
  nim: string;
  angkatan: string;
  email: string;
  bio: string;
  interests: string[];
  avatarGradient: string;
  photoUrl?: string;
  password: string;
}

export interface Lecturer {
  id: string;
  name: string;
  nip: string;
  email: string;
  expertise: string[];
}

export interface CompetitionInfo {
  id: string;
  title: string;
  organizer: string;
  category: CompetitionCategory;
  branches?: string[];
  level: CompetitionLevel;
  levelLabel?: string;
  deadline: string;
  deadlineLabel?: string;
  eventDate: string;
  guideUrl: string;
  posterUrl?: string;
  description: string;
  isOpen: boolean;
}

export interface TeamMemberPilkom {
  studentId: string;
  roleInTeam: 'Ketua' | 'Anggota';
  confirmationStatus: MemberConfirmationStatus;
  confirmedAt?: string;
}

export interface ExternalTeamMember {
  id: string;
  name: string;
  nim: string;
  department: string;
  roleInTeam: string;
}

export interface AdvisorRef {
  type: 'pilkom' | 'external';
  lecturerId?: string;
  name: string;
  institution: string;
}

export interface Delegation {
  id: string;
  competitionId?: string;
  competitionTitle: string;
  branch?: string;
  organizer: string;
  category: CompetitionCategory;
  level: CompetitionLevel;
  participationType: 'Individu' | 'Tim';
  teamName?: string;
  submitterStudentId: string;
  pilkomMembers: TeamMemberPilkom[];
  externalMembers: ExternalTeamMember[];
  advisor: AdvisorRef;
  registrationProofName: string;
  registrationProofData?: string;
  notes: string;
  status: VerificationStatus;
  revisionNote?: string;
  verifiedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Achievement {
  id: string;
  delegationId?: string;
  title?: string;
  competitionTitle: string;
  branch?: string;
  organizer: string;
  category: CompetitionCategory;
  level: CompetitionLevel;
  rank: PlacementRank;
  year: number;
  achievedAt: string;
  participationType: 'Individu' | 'Tim';
  teamName?: string;
  submitterStudentId: string;
  pilkomMembers: TeamMemberPilkom[];
  externalMembers: ExternalTeamMember[];
  advisor: AdvisorRef;
  certificateFile: string;
  certificatePreview?: string;
  charterFile: string;
  photoFile: string;
  photoPreview?: string;
  summary: string;
  status: VerificationStatus;
  revisionNote?: string;
  verifiedBy?: string;
  createdAt: string;
}

export interface SksRecognition {
  id: string;
  achievementId: string;
  studentId: string;
  targetCourse: string;
  sksCredits: number;
  semester: string;
  relevanceNote: string;
  supportingFile: string;
  status: RecognitionStatus;
  advisorNote?: string;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SimprestasiDatabase {
  students: StudentAccount[];
  lecturers: Lecturer[];
  competitions: CompetitionInfo[];
  delegations: Delegation[];
  achievements: Achievement[];
  recognitions: SksRecognition[];
}
