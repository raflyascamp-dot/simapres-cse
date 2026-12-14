import type {
  Achievement,
  CompetitionCategory,
  CompetitionLevel,
  Delegation,
  PlacementRank,
  RecognitionStatus,
  SimprestasiDatabase,
  SksRecognition,
  StudentAccount,
  TeamMemberPilkom,
  VerificationStatus,
} from '../types/simprestasi';
import type { StepNode } from '../components/shared/StatusStepper';

export const CATEGORIES: CompetitionCategory[] = [
  'Pemrograman & AI',
  'UI/UX & Produk Digital',
  'Karya Tulis & PKM',
  'Media Pembelajaran & EdTech',
  'Bisnis Digital & Inovasi',
  'Keamanan Siber & Jaringan',
  'Olimpiade & Kebahasaan',
  'Non-Akademik',
];

export const LEVELS: CompetitionLevel[] = ['Regional', 'Nasional', 'Internasional', 'AMLI'];

export const RANKS: PlacementRank[] = [
  'Juara 1',
  'Juara 2',
  'Juara 3',
  'Medali Emas',
  'Medali Perak',
  'Medali Perunggu',
  'Lolos Pendanaan',
  'Juara Harapan',
  'Finalis',
  'Penghargaan Khusus',
];

export const PILKOM_COURSES = [
  'Proyek Konsultasi (3 SKS)',
  'Kapita Selekta Pendidikan Ilmu Komputer (2 SKS)',
  'Pengembangan Aplikasi Web Lanjut (3 SKS)',
  'Interaksi Manusia dan Komputer (3 SKS)',
  'Kecerdasan Buatan & Pembelajaran Mesin (3 SKS)',
  'Multimedia & Media Pembelajaran Interaktif (3 SKS)',
  'Keamanan Sistem Informasi (2 SKS)',
  'Kewirausahaan Teknologi Pendidikan (2 SKS)',
];

/**
 * Single source of truth for SKS conversion eligibility:
 * Must be Verified, rank Juara 1/2/3, and Nasional level.
 */
export function isEligibleForSksConversion(achievement: Achievement): {
  eligible: boolean;
  reason?: string;
} {
  if (achievement.status !== 'Terverifikasi') {
    return {
      eligible: false,
      reason: 'Prestasi belum berstatus Terverifikasi oleh Dosbim/Admin.',
    };
  }
  const eligibleRanks: PlacementRank[] = [
    'Juara 1',
    'Juara 2',
    'Juara 3',
    'Medali Emas',
    'Medali Perak',
    'Medali Perunggu',
  ];
  if (!eligibleRanks.includes(achievement.rank)) {
    return {
      eligible: false,
      reason: 'Rekognisi SKS khusus untuk capaian Juara 1-3 atau Medali Emas/Perak/Perunggu.',
    };
  }
  if (achievement.level !== 'Nasional') {
    return {
      eligible: false,
      reason: 'Sesuai aturan pengajuan, kategori ini berlaku khusus tingkat Nasional.',
    };
  }
  return { eligible: true };
}

export const TAG_SHAPE = 'rounded-tl-xl rounded-br-xl rounded-tr-[3px] rounded-bl-[3px]';
export const TAG_SHAPE_SM = 'rounded-tl-lg rounded-br-lg rounded-tr-[3px] rounded-bl-[3px]';

export function getStatusBadgeClasses(status: VerificationStatus | RecognitionStatus): string {
  switch (status) {
    case 'Terverifikasi':
    case 'Disetujui':
      return 'bg-emerald-700 text-white border-emerald-800';
    case 'Menunggu Validasi':
    case 'Menunggu Rekomendasi Dosbim':
      return 'bg-amber-600 text-white border-amber-700';
    case 'Menunggu Persetujuan Admin Prodi':
      return 'bg-[#0B46C6] text-white border-[#072B82]';
    case 'Ditolak':
      return 'bg-[#BE123C] text-white border-rose-900';
    default:
      return 'bg-slate-700 text-white border-slate-800';
  }
}

export function getRankBadgeClasses(rank: PlacementRank): string {
  switch (rank) {
    case 'Juara 1':
    case 'Medali Emas':
      return 'bg-yellow-400 text-slate-950 border-yellow-500';
    case 'Juara 2':
    case 'Medali Perak':
      return 'bg-slate-700 text-white border-slate-800';
    case 'Juara 3':
    case 'Medali Perunggu':
      return 'bg-orange-600 text-white border-orange-700';
    case 'Lolos Pendanaan':
      return 'bg-emerald-600 text-white border-emerald-700';
    default:
      return 'bg-[#072B82] text-white border-[#051E5E]';
  }
}

export function getLevelBadgeClasses(level: CompetitionLevel): string {
  switch (level) {
    case 'Internasional':
      return 'bg-[#BE123C] text-white border-rose-900 shadow-xs';
    case 'Nasional':
      return 'bg-[#0B46C6] text-white border-[#072B82] shadow-xs';
    case 'AMLI':
      return 'bg-violet-700 text-white border-violet-800 shadow-xs';
    case 'Regional':
      return 'bg-teal-700 text-white border-teal-800 shadow-xs';
  }
}

/**
 * Strips solid light/white exterior pixels from a student portrait upload via edge flood-fill
 * so non-transparent uploads blend cleanly onto the CSE Champions poster canvas.
 */
export function stripWhiteBackgroundToPng(dataUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 420;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);
      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      const visited = new Uint8Array(w * h);
      const queue: number[] = [];

      const isLightNeutral = (idx: number) => {
        const r = data[idx * 4];
        const g = data[idx * 4 + 1];
        const b = data[idx * 4 + 2];
        const a = data[idx * 4 + 3];
        if (a < 30) return true;
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        return minC >= 218 && maxC - minC <= 26;
      };

      for (let x = 0; x < w; x++) {
        const top = x;
        const bot = (h - 1) * w + x;
        if (isLightNeutral(top)) {
          visited[top] = 1;
          queue.push(top);
        }
        if (isLightNeutral(bot) && !visited[bot]) {
          visited[bot] = 1;
          queue.push(bot);
        }
      }
      for (let y = 0; y < h; y++) {
        const left = y * w;
        const right = y * w + (w - 1);
        if (isLightNeutral(left) && !visited[left]) {
          visited[left] = 1;
          queue.push(left);
        }
        if (isLightNeutral(right) && !visited[right]) {
          visited[right] = 1;
          queue.push(right);
        }
      }

      let head = 0;
      while (head < queue.length) {
        const cur = queue[head++];
        const r = data[cur * 4];
        const g = data[cur * 4 + 1];
        const b = data[cur * 4 + 2];
        const lum = (r + g + b) / 3;
        data[cur * 4 + 3] = lum >= 238 ? 0 : Math.max(0, Math.min(255, Math.round((238 - lum) * 10)));

        const cx = cur % w;
        const cy = (cur - cx) / w;
        const neighbors = [
          cx > 0 ? cur - 1 : -1,
          cx < w - 1 ? cur + 1 : -1,
          cy > 0 ? cur - w : -1,
          cy < h - 1 ? cur + w : -1,
        ];
        for (const nb of neighbors) {
          if (nb >= 0 && !visited[nb] && isLightNeutral(nb)) {
            visited[nb] = 1;
            queue.push(nb);
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => reject(new Error('Gagal memproses gambar'));
    img.src = dataUrl;
  });
}

export function formatDateID(isoDate: string): string {
  if (!isoDate) return '-';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function getDaysUntil(isoDate: string): number {
  if (!isoDate) return Number.NaN;
  const target = new Date(isoDate.includes('T') ? isoDate : `${isoDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return Number.NaN;
  const now = new Date('2026-12-14T00:00:00');
  return Math.round((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function getInitials(name: string): string {
  const parts = name
    .replace(/(Prof\.|Dr\.|Drs\.|H\.|M\.\w+|S\.\w+|Ph\.D\.?)/gi, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'PL';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function isStudentInRecord(
  record: Pick<Delegation | Achievement, 'submitterStudentId' | 'pilkomMembers'>,
  studentId: string,
  onlyConfirmed = false
): boolean {
  if (record.submitterStudentId === studentId && !onlyConfirmed) return true;
  return record.pilkomMembers.some((m) => {
    if (m.studentId !== studentId) return false;
    return onlyConfirmed ? m.confirmationStatus === 'Dikonfirmasi' : m.confirmationStatus !== 'Ditolak';
  });
}

export function getStudentFromList(
  students: StudentAccount[],
  studentId: string
): StudentAccount | undefined {
  return students.find((s) => s.id === studentId);
}

/**
 * Generates crisp vector SVG certificate preview data URI for seed/demo records.
 */
export function buildCertificateSvgDataUrl(opts: {
  recipient: string;
  rank: string;
  competition: string;
  organizer: string;
  level: string;
  year: number;
}): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="520" viewBox="0 0 800 520">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#F8FAFC"/>
        <stop offset="100%" stop-color="#EFF6FF"/>
      </linearGradient>
      <linearGradient id="hdr" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#072B82"/>
        <stop offset="100%" stop-color="#0B46C6"/>
      </linearGradient>
    </defs>
    <rect width="800" height="520" fill="url(#bg)"/>
    <rect x="20" y="20" width="760" height="480" rx="16" fill="#FFFFFF" stroke="#0B46C6" stroke-width="4"/>
    <rect x="32" y="32" width="736" height="456" rx="10" fill="none" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="6 4"/>
    <rect x="32" y="32" width="736" height="92" rx="10" fill="url(#hdr)"/>
    <text x="400" y="72" text-anchor="middle" fill="#2DD4BF" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="3">SERTIFIKAT PENGHARGAAN • ${esc(opts.level.toUpperCase())}</text>
    <text x="400" y="102" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="22" font-weight="800">${esc(opts.organizer)}</text>
    <text x="400" y="185" text-anchor="middle" fill="#64748B" font-family="sans-serif" font-size="15">Diberikan sebagai pengakuan resmi atas capaian</text>
    <rect x="260" y="205" width="280" height="44" rx="22" fill="#0B46C6"/>
    <text x="400" y="233" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="20" font-weight="800">${esc(opts.rank)}</text>
    <text x="400" y="295" text-anchor="middle" fill="#0F172A" font-family="sans-serif" font-size="26" font-weight="800">${esc(opts.recipient)}</text>
    <text x="400" y="335" text-anchor="middle" fill="#334155" font-family="sans-serif" font-size="17" font-weight="600">${esc(opts.competition)}</text>
    <line x1="160" y1="395" x2="340" y2="395" stroke="#CBD5E1" stroke-width="2"/>
    <text x="250" y="420" text-anchor="middle" fill="#64748B" font-family="sans-serif" font-size="13">Panitia Penyelenggara • ${opts.year}</text>
    <line x1="460" y1="395" x2="640" y2="395" stroke="#CBD5E1" stroke-width="2"/>
    <text x="550" y="420" text-anchor="middle" fill="#64748B" font-family="sans-serif" font-size="13">Tervalidasi SIMPRESTASI PILKOM</text>
    <circle cx="400" cy="410" r="28" fill="#BE123C" opacity="0.14"/>
    <circle cx="400" cy="410" r="20" fill="#BE123C"/>
    <text x="400" y="415" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="11" font-weight="800">UPI</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Generates clean vector SVG competition event photo placeholder for demo records.
 */
export function buildEventPhotoSvgDataUrl(opts: {
  title: string;
  subtitle: string;
  accentHex?: string;
}): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const accent = opts.accentHex ?? '#2DD4BF';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#072B82"/>
        <stop offset="55%" stop-color="#0B46C6"/>
        <stop offset="100%" stop-color="#0F172A"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#pbg)"/>
    <circle cx="680" cy="90" r="140" fill="${accent}" opacity="0.14"/>
    <circle cx="120" cy="390" r="110" fill="#BE123C" opacity="0.22"/>
    <rect x="60" y="70" width="680" height="310" rx="20" fill="#FFFFFF" opacity="0.08" stroke="#FFFFFF" stroke-opacity="0.2"/>
    <text x="400" y="160" text-anchor="middle" fill="${accent}" font-family="sans-serif" font-size="15" font-weight="700" letter-spacing="2">DOKUMENTASI CSE CHAMPIONS • PILKOM UPI</text>
    <text x="400" y="220" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="26" font-weight="800">${esc(opts.title)}</text>
    <text x="400" y="262" text-anchor="middle" fill="#CBD5E1" font-family="sans-serif" font-size="17">${esc(opts.subtitle)}</text>
    <rect x="305" y="302" width="190" height="36" rx="18" fill="${accent}" opacity="0.22"/>
    <text x="400" y="325" text-anchor="middle" fill="#FFFFFF" font-family="sans-serif" font-size="13" font-weight="700">Dokumentasi Penyerahan</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function exportAchievementsToCsv(
  achievements: Achievement[],
  students: StudentAccount[]
): void {
  const headers = [
    'ID',
    'Tahun',
    'Nama Kompetisi / Lomba',
    'Cabang / Divisi',
    'Judul Karya',
    'Penyelenggara',
    'Kategori',
    'Tingkat',
    'Capaian',
    'Anggota PILKOM',
    'Anggota Non-PILKOM',
    'Dosen Pembimbing',
    'Instansi Pembimbing',
    'Status Verifikasi',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = achievements.map((a) => {
    const pilkomNames = a.pilkomMembers
      .map((m) => {
        const s = getStudentFromList(students, m.studentId);
        return s ? `${s.name} (${s.nim}) [${m.confirmationStatus}]` : m.studentId;
      })
      .join('; ');
    const extNames = a.externalMembers
      .map((e) => `${e.name} (${e.nim} - ${e.department})`)
      .join('; ');
    return [
      a.id,
      a.year,
      a.competitionTitle,
      a.branch?.trim() || '-',
      a.title?.trim() || '-',
      a.organizer,
      a.category,
      a.level,
      a.rank,
      pilkomNames,
      extNames || '-',
      a.advisor.name,
      a.advisor.institution,
      a.status,
    ]
      .map(escapeCsv)
      .join(',');
  });

  const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `rekap-prestasi-pilkom-${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Pattern A achievement display helpers:
 * Always use competitionTitle as the primary headline, with optional branch & work title.
 */
export function getAchievementCardBadge(
  a: Pick<Achievement, 'branch' | 'category'>
): string {
  return a.branch?.trim() || a.category;
}

export function getAchievementHeadline(a: Pick<Achievement, 'competitionTitle'>): string {
  return a.competitionTitle;
}

export function getAchievementMetaLine(
  a: Pick<Achievement, 'branch' | 'organizer'>
): string {
  return [a.branch?.trim(), a.organizer?.trim()].filter(Boolean).join(' • ');
}

export function getAchievementLabel(
  a: Pick<Achievement, 'competitionTitle' | 'branch' | 'title'>
): string {
  return [a.competitionTitle, a.branch?.trim(), a.title?.trim()].filter(Boolean).join(' — ');
}

export function getTeamConfirmationSummary(members: TeamMemberPilkom[]) {
  const total = members.length;
  const confirmed = members.filter((m) => m.confirmationStatus === 'Dikonfirmasi').length;
  const pending = members.filter((m) => m.confirmationStatus === 'Menunggu Konfirmasi').length;
  const rejected = members.filter((m) => m.confirmationStatus === 'Ditolak').length;
  return {
    total,
    confirmed,
    pending,
    rejected,
    allConfirmed: pending === 0,
  };
}

export function buildDelegationSteps(d: Delegation): StepNode[] {
  const teamSummary = getTeamConfirmationSummary(d.pilkomMembers);
  const isTeam = d.participationType === 'Tim';

  const step2State: StepNode['state'] = !isTeam
    ? 'done'
    : teamSummary.pending > 0
      ? 'active'
      : 'done';

  const step2Caption = !isTeam
    ? 'Peserta Individu'
    : teamSummary.pending > 0
      ? `${teamSummary.confirmed}/${teamSummary.total} anggota konfirmasi`
      : `${teamSummary.confirmed}/${teamSummary.total} terkonfirmasi`;

  const step3State: StepNode['state'] =
    d.status === 'Terverifikasi'
      ? 'done'
      : d.status === 'Ditolak'
        ? 'rejected'
        : 'active';

  const step3Caption =
    d.status === 'Terverifikasi'
      ? d.verifiedBy ?? 'Disetujui'
      : d.status === 'Ditolak'
        ? 'Perlu revisi mahasiswa'
        : `Antrean ${d.advisor.name}`;

  return [
    {
      id: 'del-submit',
      label: 'Diajukan',
      caption: formatDateID(d.createdAt),
      state: 'done',
    },
    {
      id: 'del-team',
      label: 'Konfirmasi Anggota Tim (@tag)',
      caption: step2Caption,
      state: step2State,
    },
    {
      id: 'del-verify',
      label: 'Validasi Dosbim/Admin',
      caption: step3Caption,
      state: step3State,
    },
    {
      id: 'del-ready',
      label: 'Terverifikasi (Siap Lomba)',
      caption: d.status === 'Terverifikasi' ? 'Siap lapor capaian' : 'Menunggu validasi',
      state: d.status === 'Terverifikasi' ? 'done' : 'upcoming',
    },
  ];
}

export function buildAchievementSteps(a: Achievement): StepNode[] {
  const teamSummary = getTeamConfirmationSummary(a.pilkomMembers);
  const isTeam = a.participationType === 'Tim';

  const step2State: StepNode['state'] = !isTeam
    ? 'done'
    : teamSummary.pending > 0
      ? 'active'
      : 'done';

  const step2Caption = !isTeam
    ? 'Peserta Individu'
    : teamSummary.pending > 0
      ? `${teamSummary.confirmed}/${teamSummary.total} anggota konfirmasi`
      : `${teamSummary.confirmed}/${teamSummary.total} terkonfirmasi`;

  const step3State: StepNode['state'] =
    a.status === 'Terverifikasi'
      ? 'done'
      : a.status === 'Ditolak'
        ? 'rejected'
        : 'active';

  return [
    {
      id: 'ach-submit',
      label: 'Laporan Dikirim',
      caption: formatDateID(a.createdAt),
      state: 'done',
    },
    {
      id: 'ach-team',
      label: 'Konfirmasi Anggota Tim (@tag)',
      caption: step2Caption,
      state: step2State,
    },
    {
      id: 'ach-verify',
      label: 'Verifikasi Berkas & Sertifikat',
      caption:
        a.status === 'Terverifikasi'
          ? a.verifiedBy ?? 'Tervalidasi'
          : a.status === 'Ditolak'
            ? 'Perlu revisi mahasiswa'
            : `Antrean ${a.advisor.name}`,
      state: step3State,
    },
    {
      id: 'ach-live',
      label: 'Tayang di Hall of Fame',
      caption: a.status === 'Terverifikasi' ? 'Masuk Portofolio Publik' : 'Menunggu verifikasi',
      state: a.status === 'Terverifikasi' ? 'done' : 'upcoming',
    },
  ];
}

export function buildRecognitionSteps(r: SksRecognition): StepNode[] {
  const rejectedAtAdmin = r.status === 'Ditolak' && Boolean(r.adminNote);
  const rejectedAtAdvisor = r.status === 'Ditolak' && !r.adminNote;

  const step2State: StepNode['state'] =
    r.status === 'Menunggu Persetujuan Admin Prodi' || r.status === 'Disetujui' || rejectedAtAdmin
      ? 'done'
      : rejectedAtAdvisor
        ? 'rejected'
        : 'active';

  const step3State: StepNode['state'] =
    r.status === 'Disetujui'
      ? 'done'
      : rejectedAtAdmin
        ? 'rejected'
        : r.status === 'Menunggu Persetujuan Admin Prodi'
          ? 'active'
          : 'upcoming';

  return [
    {
      id: 'rec-submit',
      label: 'Diajukan',
      caption: formatDateID(r.createdAt),
      state: 'done',
    },
    {
      id: 'rec-advisor',
      label: 'Rekomendasi Dosbim',
      caption:
        step2State === 'done'
          ? 'Rekomendasi disetujui'
          : rejectedAtAdvisor
            ? 'Ditolak Dosbim'
            : 'Menunggu tinjauan',
      state: step2State,
    },
    {
      id: 'rec-admin',
      label: 'Persetujuan Admin Prodi',
      caption:
        step3State === 'done'
          ? 'Disetujui Prodi'
          : rejectedAtAdmin
            ? 'Ditolak Admin'
            : step3State === 'active'
              ? 'Antrean approval final'
              : 'Menunggu rekomendasi',
      state: step3State,
    },
    {
      id: 'rec-done',
      label: 'Disetujui',
      caption: r.status === 'Disetujui' ? `${r.sksCredits} SKS Lulus` : `Target ${r.sksCredits} SKS`,
      state: r.status === 'Disetujui' ? 'done' : 'upcoming',
    },
  ];
}

export function getProdiMonitoringSummary(db: SimprestasiDatabase) {
  const delegationsWaitingTeam = db.delegations.filter(
    (d) =>
      d.participationType === 'Tim' &&
      getTeamConfirmationSummary(d.pilkomMembers).pending > 0
  );
  const achievementsWaitingTeam = db.achievements.filter(
    (a) =>
      a.participationType === 'Tim' &&
      getTeamConfirmationSummary(a.pilkomMembers).pending > 0
  );

  const delegationsWaitingValidation = db.delegations.filter(
    (d) => d.status === 'Menunggu Validasi'
  );
  const achievementsWaitingValidation = db.achievements.filter(
    (a) => a.status === 'Menunggu Validasi'
  );

  const delegationsNeedRevision = db.delegations.filter((d) => d.status === 'Ditolak');
  const achievementsNeedRevision = db.achievements.filter((a) => a.status === 'Ditolak');

  const delegationsPendingAchievementReport = db.delegations.filter(
    (d) =>
      d.status === 'Terverifikasi' &&
      !db.achievements.some(
        (a) =>
          a.delegationId === d.id ||
          a.competitionTitle.trim().toLowerCase() === d.competitionTitle.trim().toLowerCase()
      )
  );

  const recognitionsWaitingDosbim = db.recognitions.filter(
    (r) => r.status === 'Menunggu Rekomendasi Dosbim'
  );
  const recognitionsWaitingAdmin = db.recognitions.filter(
    (r) => r.status === 'Menunggu Persetujuan Admin Prodi'
  );

  return {
    delegationsWaitingTeam,
    achievementsWaitingTeam,
    totalWaitingTeam: delegationsWaitingTeam.length + achievementsWaitingTeam.length,
    delegationsWaitingValidation,
    achievementsWaitingValidation,
    totalWaitingValidation:
      delegationsWaitingValidation.length + achievementsWaitingValidation.length,
    delegationsNeedRevision,
    achievementsNeedRevision,
    totalNeedRevision: delegationsNeedRevision.length + achievementsNeedRevision.length,
    delegationsPendingAchievementReport,
    recognitionsWaitingDosbim,
    recognitionsWaitingAdmin,
  };
}
