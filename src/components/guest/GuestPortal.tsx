import React, { useMemo, useState } from 'react';
import {
  CalendarBlank,
  Certificate,
  Funnel,
  GlobeHemisphereEast,
  MagnifyingGlass,
  RocketLaunch,
  SealCheck,
  Trophy,
  UsersThree,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';
import type {
  CompetitionCategory,
  CompetitionInfo,
  CompetitionLevel,
} from '../../types/simprestasi';
import {
  CATEGORIES,
  LEVELS,
  TAG_SHAPE_SM,
  formatDateID,
  getAchievementHeadline,
  getAchievementMetaLine,
  getDaysUntil,
  getInitials,
  isStudentInRecord,
} from '../../utils/helpers';
import { ChampionPosterBanner } from '../shared/ChampionPosterBanner';
import { LevelBadge } from '../shared/StatusBadge';
import { StudentChip } from '../shared/StudentChip';

function ColumnCountToggle<T extends number>({
  options,
  value,
  onChange,
  label,
}: {
  options: readonly T[];
  value: T;
  onChange: (val: T) => void;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="hidden shrink-0 items-center gap-1 rounded-tl-xl rounded-br-xl rounded-tr-[4px] rounded-bl-[4px] border border-slate-200/90 bg-white p-1 shadow-[0_6px_18px_rgba(11,70,198,0.06)] lg:inline-flex"
    >
      {options.map((opt) => {
        const active = value === opt;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            aria-pressed={active}
            className={`rounded-tl-lg rounded-br-lg rounded-tr-[3px] rounded-bl-[3px] px-2.5 py-1 text-xs font-bold transition-colors ${
              active
                ? 'bg-[#072B82] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            {opt} / baris
          </button>
        );
      })}
    </div>
  );
}

export const GuestPortal: React.FC = () => {
  const {
    db,
    openAchievementDetail,
    openPortfolio,
    openAuthModal,
    setRole,
    setPrefilledCompetitionId,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<string>('Semua');
  const [selectedLevel, setSelectedLevel] = useState<CompetitionLevel | 'Semua'>('Semua');
  const [selectedCategory, setSelectedCategory] = useState<CompetitionCategory | 'Semua'>('Semua');
  const [studentSearch, setStudentSearch] = useState('');
  const [posterModalComp, setPosterModalComp] = useState<CompetitionInfo | null>(null);
  const [hofCols, setHofCols] = useState<3 | 4>(3);
  const [dirCols, setDirCols] = useState<3 | 4>(3);
  const [compCols, setCompCols] = useState<2 | 3>(2);

  const verifiedAchievements = useMemo(
    () => db.achievements.filter((a) => a.status === 'Terverifikasi'),
    [db.achievements]
  );

  const years = useMemo(() => {
    const uniq = Array.from(new Set(verifiedAchievements.map((a) => String(a.year)))).sort(
      (a, b) => Number(b) - Number(a)
    );
    return ['Semua', ...uniq];
  }, [verifiedAchievements]);

  const filteredAchievements = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return verifiedAchievements.filter((a) => {
      if (selectedYear !== 'Semua' && String(a.year) !== selectedYear) return false;
      if (selectedLevel !== 'Semua' && a.level !== selectedLevel) return false;
      if (selectedCategory !== 'Semua' && a.category !== selectedCategory) return false;
      if (!q) return true;
      const memberMatch = a.pilkomMembers.some((m) => {
        const s = db.students.find((st) => st.id === m.studentId);
        return (
          s?.name.toLowerCase().includes(q) ||
          s?.username.toLowerCase().includes(q) ||
          s?.nim.toLowerCase().includes(q)
        );
      });
      return (
        (a.title && a.title.toLowerCase().includes(q)) ||
        (a.branch && a.branch.toLowerCase().includes(q)) ||
        a.competitionTitle.toLowerCase().includes(q) ||
        a.organizer.toLowerCase().includes(q) ||
        a.advisor.name.toLowerCase().includes(q) ||
        (a.teamName && a.teamName.toLowerCase().includes(q)) ||
        memberMatch
      );
    });
  }, [
    verifiedAchievements,
    searchQuery,
    selectedYear,
    selectedLevel,
    selectedCategory,
    db.students,
  ]);

  const filteredStudents = useMemo(() => {
    const q = studentSearch.trim().toLowerCase();
    return db.students.filter(
      (s) =>
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.username.toLowerCase().includes(q) ||
        s.nim.includes(q) ||
        s.angkatan.includes(q) ||
        s.interests.some((i) => i.toLowerCase().includes(q))
    );
  }, [db.students, studentSearch]);

  const stats = useMemo(() => {
    const nationalOrGlobal = verifiedAchievements.filter(
      (a) => a.level === 'Nasional' || a.level === 'Internasional'
    ).length;
    return {
      totalVerified: verifiedAchievements.length,
      nationalOrGlobal,
    };
  }, [verifiedAchievements]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  // Cut-out transparent PNG illustrations (piala, medali, piagam) + official competition logos
  const floatingHeroAssets = [
    {
      id: 'trophy',
      src: '/hero-assets/trophy.png',
      alt: 'Ilustrasi Piala Juara PILKOM',
      title: 'Lihat Juara 1 GEMASTIK — AksaraAI',
      pos: 'top-[7%] left-[2.5%] lg:top-[8%] lg:left-[3.5%] xl:left-[6%]',
      size: 'h-20 w-20 lg:h-28 lg:w-28 xl:h-32 xl:w-32',
      anim: 'orbit-a',
      depth: 'opacity-100 z-10',
      vis: 'hidden md:flex',
      action: () => openAchievementDetail('ach-1'),
    },
    {
      id: 'gemastik',
      src: '/hero-assets/gemastik-wordmark.png',
      alt: 'Logo GEMASTIK Kemdiktisaintek',
      title: 'Lihat Prestasi GEMASTIK PILKOM',
      pos: 'top-[42%] left-[2.5%] xl:left-[4%]',
      size: 'h-14 w-28 lg:h-16 lg:w-32 xl:h-20 xl:w-44',
      anim: 'orbit-b',
      depth: 'opacity-95 z-10',
      vis: 'hidden lg:flex',
      action: () => {
        setSearchQuery('GEMASTIK');
        scrollTo('hall-of-fame');
      },
    },
    {
      id: 'charter',
      src: '/hero-assets/charter.png',
      alt: 'Ilustrasi Piagam Penghargaan',
      title: 'Lihat Piagam & Sertifikat — TunaNetraCode',
      pos: 'bottom-[6%] left-[2%] lg:bottom-[9%] lg:left-[4%] xl:left-[7%]',
      size: 'h-18 w-28 lg:h-24 lg:w-36 xl:h-28 xl:w-40',
      anim: 'orbit-c',
      depth: 'opacity-100 z-10',
      vis: 'hidden md:flex',
      action: () => openAchievementDetail('ach-2'),
    },
    {
      id: 'pimnas',
      src: '/hero-assets/pimnas39.png',
      alt: 'Logo PIMNAS Nasional',
      title: 'Lihat Prestasi PIMNAS PILKOM',
      pos: 'top-[12%] left-[19%]',
      size: 'h-12 w-32 xl:h-14 xl:w-36',
      anim: 'orbit-d',
      depth: 'opacity-65 blur-[0.4px] z-0',
      vis: 'hidden xl:flex',
      action: () => openAchievementDetail('ach-6'),
    },
    {
      id: 'medal',
      src: '/hero-assets/medal.png',
      alt: 'Ilustrasi Medali Emas Juara',
      title: 'Lihat Medali Internasional — APAC Cyber Cup',
      pos: 'top-[6%] right-[2.5%] lg:top-[7%] lg:right-[4%] xl:right-[7%]',
      size: 'h-22 w-16 lg:h-28 lg:w-20 xl:h-32 xl:w-24',
      anim: 'orbit-b',
      depth: 'opacity-100 z-10',
      vis: 'hidden md:flex',
      action: () => openAchievementDetail('ach-3'),
    },
    {
      id: 'lidm',
      src: '/hero-assets/lidm.png',
      alt: 'Logo LIDM Kemdiktisaintek',
      title: 'Lihat Prestasi LIDM PILKOM',
      pos: 'top-[42%] right-[2.5%] xl:right-[4%]',
      size: 'h-14 w-28 lg:h-16 lg:w-32 xl:h-18 xl:w-36',
      anim: 'orbit-c',
      depth: 'opacity-95 z-10',
      vis: 'hidden lg:flex',
      action: () => {
        setSearchQuery('LIDM');
        scrollTo('hall-of-fame');
      },
    },
    {
      id: 'pkm',
      src: '/hero-assets/pkm.png',
      alt: 'Logo PKM Program Kreativitas Mahasiswa',
      title: 'Lihat Prestasi PKM PILKOM',
      pos: 'bottom-[6%] right-[2.5%] lg:bottom-[10%] lg:right-[4%] xl:right-[8%]',
      size: 'h-16 w-28 lg:h-20 lg:w-32 xl:h-22 xl:w-36',
      anim: 'orbit-a',
      depth: 'opacity-100 z-10',
      vis: 'hidden md:flex',
      action: () => {
        setSearchQuery('PKM');
        scrollTo('hall-of-fame');
      },
    },
    {
      id: 'satriadata',
      src: '/hero-assets/satriadata.png',
      alt: 'Logo Satria Data Nasional',
      title: 'Lihat Hall of Fame Data & AI',
      pos: 'top-[10%] right-[19%]',
      size: 'h-20 w-20 xl:h-24 xl:w-24',
      anim: 'orbit-d',
      depth: 'opacity-65 blur-[0.4px] z-0',
      vis: 'hidden xl:flex',
      action: () => scrollTo('hall-of-fame'),
    },
  ];

  return (
    <div className="space-y-14 pb-16">
      {/* HERO SECTION: PURE WHITE CLEAN CANVAS WITH BOXLESS FLOATING PNGS */}
      <section className="relative flex min-h-[520px] items-center justify-center overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-white to-[#F4F7FC] px-4 py-14 sm:min-h-[620px] sm:px-6 lg:min-h-[580px]">
        {/* Subtle ambient dots & soft corner glow */}
        <div className="cse-light-dots pointer-events-none absolute inset-0 opacity-65" />
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#0B46C6]/[0.04] blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-8 h-72 w-72 rounded-full bg-[#2DD4BF]/[0.07] blur-3xl" />

        {/* Orbiting Cut-out PNG Awards & Competition Logos (No Boxes) */}
        {floatingHeroAssets.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={item.action}
            title={item.title}
            className={`orbit-card group absolute items-center justify-center bg-transparent p-0 transition-all duration-300 hover:z-30 hover:scale-110 hover:opacity-100 hover:blur-none ${item.pos} ${item.size} ${item.anim} ${item.depth} ${item.vis}`}
          >
            <img
              src={item.src}
              alt={item.alt}
              className="h-full w-full object-contain drop-shadow-[0_12px_20px_rgba(7,43,130,0.16)] transition-all group-hover:drop-shadow-[0_18px_28px_rgba(11,70,198,0.28)]"
            />
          </button>
        ))}

        {/* Central Focal Hero Stack */}
        <div className="relative z-20 mx-auto flex max-w-2xl flex-col items-center text-center">
          {/* 2-Line Centered Headline with 2 Inline Cut-out PNG Emblems (No Boxes) */}
          <h1 className="font-[Poppins] text-3xl font-extrabold leading-[1.15] tracking-tight text-slate-900 sm:text-5xl">
            <span className="block">Etalase Prestasi &amp;</span>
            <span className="mt-1.5 inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
              <span className="text-[#0B46C6]">Talenta Juara</span>
              <span className="inline-flex items-center -space-x-1.5 align-middle">
                <button
                  type="button"
                  onClick={() => openAchievementDetail('ach-1')}
                  title="Lihat Prestasi GEMASTIK"
                  className="h-9 w-9 -rotate-6 bg-transparent transition-transform hover:z-10 hover:scale-110 sm:h-11 sm:w-11"
                >
                  <img
                    src="/hero-assets/gemastik-icon.png"
                    alt="GEMASTIK"
                    className="h-full w-full object-contain drop-shadow-md"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => openAchievementDetail('ach-4')}
                  title="Lihat Prestasi COMPFEST"
                  className="h-9 w-9 rotate-6 bg-transparent transition-transform hover:z-10 hover:scale-110 sm:h-11 sm:w-11"
                >
                  <img
                    src="/hero-assets/compfest.png"
                    alt="COMPFEST"
                    className="h-full w-full object-contain drop-shadow-md"
                  />
                </button>
              </span>
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-xs leading-relaxed text-slate-500 sm:text-sm">
            Pendataan delegasi lomba, arsip sertifikat terverifikasi, portofolio mahasiswa, dan
            rekognisi konversi SKS Prodi Pendidikan Ilmu Komputer FPMIPA UPI.
          </p>

          {/* Opsi A: Center Live Stats Strip (asymmetric cut corners, non-capsule) */}
          <div
            className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm border border-slate-200 bg-white px-5 py-3 text-xs font-semibold text-slate-700 shadow-[0_10px_30px_rgba(11,70,198,0.08)] sm:py-2.5"
            aria-label="Statistik capaian prodi PILKOM"
          >
            <span className="inline-flex items-center gap-1.5">
              <Trophy size={16} weight="fill" className="text-amber-500" aria-hidden="true" />
              <strong className="text-slate-900">{stats.totalVerified}</strong> Prestasi
              Terverifikasi
            </span>
            <span className="hidden h-3.5 w-px bg-slate-200 sm:inline-block" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <GlobeHemisphereEast
                size={16}
                weight="fill"
                className="text-[#0B46C6]"
                aria-hidden="true"
              />
              <strong className="text-slate-900">{stats.nationalOrGlobal}</strong> Nasional &amp;
              Global
            </span>
            <span className="hidden h-3.5 w-px bg-slate-200 sm:inline-block" aria-hidden="true" />
            <span className="inline-flex items-center gap-1.5">
              <UsersThree size={16} weight="fill" className="text-teal-600" aria-hidden="true" />
              <strong className="text-slate-900">{db.students.length}</strong> Talenta PILKOM
            </span>
          </div>

          {/* Primary & Secondary CTAs */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={openAuthModal}
              className="inline-flex items-center gap-2 rounded-tl-xl rounded-br-xl rounded-tr-[4px] rounded-bl-[4px] bg-[#072B82] px-6 py-3 text-xs font-bold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[#0B46C6] sm:text-sm"
            >
              <RocketLaunch size={17} weight="fill" aria-hidden="true" />
              Masuk / Laporkan Prestasi
            </button>
            <button
              type="button"
              onClick={() => scrollTo('hall-of-fame')}
              className="inline-flex items-center gap-1.5 rounded-tl-xl rounded-br-xl rounded-tr-[4px] rounded-bl-[4px] border border-slate-300 bg-white px-5 py-3 text-xs font-bold text-slate-800 transition-colors hover:border-[#0B46C6] hover:text-[#0B46C6] sm:text-sm"
            >
              Jelajahi Hall of Fame
            </button>
          </div>

          {/* Compact Mobile Floating PNG Strip (< md only, no boxes) */}
          <div className="mt-7 flex items-center justify-center gap-4 md:hidden">
            {[
              { src: '/hero-assets/trophy.png', alt: 'Piala', id: 'ach-1' },
              { src: '/hero-assets/gemastik-icon.png', alt: 'GEMASTIK', id: 'ach-1' },
              { src: '/hero-assets/medal.png', alt: 'Medali', id: 'ach-3' },
              { src: '/hero-assets/charter.png', alt: 'Piagam', id: 'ach-2' },
            ].map((m, idx) => (
              <button
                key={m.alt}
                type="button"
                onClick={() => openAchievementDetail(m.id)}
                aria-label={m.alt}
                className={`h-12 w-12 bg-transparent transition-transform active:scale-95 ${
                  idx % 2 === 0 ? '-rotate-6' : 'rotate-6'
                }`}
              >
                <img
                  src={m.src}
                  alt={m.alt}
                  className="h-full w-full object-contain drop-shadow-md"
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* HALL OF FAME: ETALASE PRESTASI TERVERIFIKASI */}
      <section id="hall-of-fame" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-[Poppins] text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Hall of Fame Mahasiswa PILKOM
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Menampilkan capaian berstatus <strong>Terverifikasi</strong> yang dirangkai otomatis
              menjadi kartu CSE Champions. Klik nama mahasiswa untuk membuka portofolio lengkapnya.
            </p>
          </div>
          <ColumnCountToggle
            options={[3, 4] as const}
            value={hofCols}
            onChange={setHofCols}
            label="Jumlah kartu Hall of Fame per baris"
          />
        </div>

        {/* Filter Bar */}
        <div className="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs md:grid-cols-12">
          <div className="relative md:col-span-5">
            <label htmlFor="hof-search" className="sr-only">
              Cari prestasi, lomba, atau nama mahasiswa
            </label>
            <MagnifyingGlass
              size={18}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="hof-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari judul karya, lomba, tim, @username, atau dosen..."
              className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="md:col-span-2">
            <label htmlFor="hof-year" className="sr-only">
              Filter Tahun
            </label>
            <select
              id="hof-year"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] px-3 py-2.5 text-sm font-medium text-slate-800"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y === 'Semua' ? 'Semua Tahun' : `Tahun ${y}`}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label htmlFor="hof-level" className="sr-only">
              Filter Tingkat Lomba
            </label>
            <select
              id="hof-level"
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value as CompetitionLevel | 'Semua')}
              className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] px-3 py-2.5 text-sm font-medium text-slate-800"
            >
              <option value="Semua">Semua Tingkat</option>
              {LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label htmlFor="hof-category" className="sr-only">
              Filter Kategori Lomba
            </label>
            <div className="relative">
              <Funnel
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <select
                id="hof-category"
                value={selectedCategory}
                onChange={(e) =>
                  setSelectedCategory(e.target.value as CompetitionCategory | 'Semua')
                }
                className="w-full rounded-xl border border-slate-200 bg-[#F4F7FC] py-2.5 pl-9 pr-3 text-sm font-medium text-slate-800"
              >
                <option value="Semua">Semua Kategori</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Grid of Verified Achievements */}
        {verifiedAchievements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-bold text-slate-800">
              Belum ada prestasi terverifikasi yang ditayangkan.
            </p>
            <p className="mx-auto mt-1 max-w-md text-xs text-slate-500">
              Data akun mahasiswa PILKOM sudah siap. Login sebagai Mahasiswa atau Admin Prodi
              untuk mulai menginput dan memverifikasi capaian prestasi.
            </p>
            <button
              type="button"
              onClick={openAuthModal}
              className="mt-4 rounded-tl-xl rounded-br-xl rounded-tr-[4px] rounded-bl-[4px] bg-[#072B82] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0B46C6]"
            >
              Masuk / Input Prestasi
            </button>
          </div>
        ) : filteredAchievements.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Tidak ditemukan prestasi yang cocok dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedYear('Semua');
                setSelectedLevel('Semua');
                setSelectedCategory('Semua');
              }}
              className="mt-3 rounded-xl bg-[#0B46C6] px-4 py-2 text-xs font-bold text-white"
            >
              Reset Filter
            </button>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 md:grid-cols-2 ${
              hofCols === 4 ? 'gap-4 lg:grid-cols-4' : 'gap-5 lg:grid-cols-3'
            }`}
          >
            {filteredAchievements.map((ach) => (
              <article
                key={ach.id}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:border-[#0B46C6]/40 hover:shadow-lg"
              >
                <div>
                  {/* Automatic CSE Champions Poster Card (Student Almet Photos + Custom Template) */}
                  <ChampionPosterBanner
                    achievement={ach}
                    onOpenDetail={() => openAchievementDetail(ach.id)}
                  />

                  <div className={hofCols === 4 ? 'p-4' : 'p-5'}>
                    <span
                      className={`inline-block bg-[#072B82] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white ${TAG_SHAPE_SM}`}
                    >
                      {ach.category}
                    </span>
                    <h3 className="mt-2 line-clamp-2 text-base font-extrabold text-slate-900">
                      {getAchievementHeadline(ach)}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#0B46C6]">
                      {getAchievementMetaLine(ach)}
                    </p>
                    {ach.title && (
                      <p className="mt-1 line-clamp-1 text-xs font-medium text-slate-600">
                        Karya: <strong className="font-semibold text-slate-800">{ach.title}</strong>
                      </p>
                    )}

                    {/* Clickable PILKOM Members */}
                    <div className="mt-4">
                      <p className="mb-1.5 text-[11px] font-semibold text-slate-400">
                        Anggota PILKOM (klik untuk portofolio):
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        {ach.pilkomMembers
                          .filter((m) => m.confirmationStatus !== 'Ditolak')
                          .map((m) => (
                            <StudentChip
                              key={m.studentId}
                              studentId={m.studentId}
                              compact
                              fullWidth
                            />
                          ))}
                      </div>

                      {ach.externalMembers.length > 0 && (
                        <div className="mt-2.5">
                          <p className="mb-1 text-[11px] font-semibold text-slate-400">
                            Kolaborasi Lintas Prodi:
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {ach.externalMembers.map((ext) => (
                              <span
                                key={ext.id}
                                className={`inline-flex items-center bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold text-white ${TAG_SHAPE_SM}`}
                              >
                                {ext.name} • {ext.department}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div
                  className={`flex items-center justify-between border-t border-slate-100 bg-slate-50/70 ${
                    hofCols === 4 ? 'px-4 py-2.5' : 'px-5 py-3'
                  }`}
                >
                  <span className="truncate pr-2 text-[11px] text-slate-500">
                    Pembimbing: <strong className="text-slate-700">{ach.advisor.name}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => openAchievementDetail(ach.id)}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#0B46C6] hover:underline"
                  >
                    <Certificate size={15} aria-hidden="true" />
                    Sertifikat
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* DIREKTORI PORTOFOLIO MAHASISWA PILKOM */}
      <section id="direktori-mahasiswa" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="font-[Poppins] text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Direktori Talenta &amp; Portofolio Mahasiswa
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Setiap akun mahasiswa PILKOM otomatis merekam seluruh prestasi terverifikasi sebagai
              portofolio digital siap pakai.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 sm:flex-nowrap">
            <div className="relative w-full sm:w-64">
              <label htmlFor="student-dir-search" className="sr-only">
                Cari akun mahasiswa PILKOM
              </label>
              <MagnifyingGlass
                size={16}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="student-dir-search"
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Cari nama, @username, NIM, minat..."
                className="w-full rounded-[14px] border border-slate-200/90 bg-white py-2.5 pl-9 pr-3.5 text-xs text-slate-900 shadow-2xs"
              />
            </div>
            <ColumnCountToggle
              options={[3, 4] as const}
              value={dirCols}
              onChange={setDirCols}
              label="Jumlah kartu Direktori Talenta per baris"
            />
          </div>
        </div>

        <div
          className={`grid grid-cols-1 gap-4 md:grid-cols-2 ${
            dirCols === 4 ? 'lg:grid-cols-4' : 'lg:grid-cols-3'
          }`}
        >
          {filteredStudents.map((stu) => {
            const count = verifiedAchievements.filter(
              (a) => a.submitterStudentId === stu.id || isStudentInRecord(a, stu.id, true)
            ).length;
            return (
              <article
                key={stu.id}
                className="group flex items-stretch overflow-hidden rounded-tl-3xl rounded-br-3xl rounded-tr-md rounded-bl-md border border-slate-200/90 bg-white shadow-[0_10px_30px_rgba(11,70,198,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0B46C6]/35 hover:shadow-[0_16px_38px_rgba(11,70,198,0.13)]"
              >
                {/* Left Transparent PNG Cutout or Clean Initials Placeholder */}
                <button
                  type="button"
                  onClick={() => openPortfolio(stu.id)}
                  aria-label={`Buka portofolio ${stu.name}`}
                  className={`flex aspect-[1080/1250] shrink-0 justify-center pl-2 ${
                    stu.photoUrl ? 'items-end self-end pt-2' : 'items-center self-center py-3'
                  } ${
                    dirCols === 4 ? 'w-32 sm:w-36 lg:w-28' : 'w-32 sm:w-36 lg:w-[152px]'
                  }`}
                >
                  {stu.photoUrl ? (
                    <img
                      src={stu.photoUrl}
                      alt={stu.name}
                      className="h-full w-full object-contain object-bottom transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div
                      className={`flex items-center justify-center rounded-tl-2xl rounded-br-2xl rounded-tr-sm rounded-bl-sm border border-slate-200/80 bg-gradient-to-br from-[#EEF4FF] to-[#E2E8F0] font-extrabold text-[#072B82] shadow-2xs transition-transform duration-300 group-hover:scale-[1.03] ${
                        dirCols === 4 ? 'h-20 w-20 text-xl' : 'h-24 w-24 text-2xl'
                      }`}
                    >
                      {getInitials(stu.name)}
                    </div>
                  )}
                </button>

                {/* Right Details Column */}
                <div
                  className={`flex min-w-0 flex-1 flex-col justify-between ${
                    dirCols === 4 ? 'py-3 pl-2 pr-3' : 'py-4 pl-3 pr-4'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1">
                      <h3
                        className={`truncate font-bold tracking-tight text-slate-900 ${
                          dirCols === 4 ? 'text-[14px]' : 'text-[15px]'
                        }`}
                      >
                        {stu.name}
                      </h3>
                      {count > 0 && (
                        <SealCheck
                          size={15}
                          weight="fill"
                          className="shrink-0 text-emerald-500"
                          aria-label="Talenta Terverifikasi"
                        />
                      )}
                    </div>

                    <p className="mt-0.5 truncate text-xs font-medium text-slate-500">
                      Angkatan {stu.angkatan}
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {stu.interests.slice(0, 2).map((int) => (
                        <span
                          key={int}
                          className={`bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-white ${TAG_SHAPE_SM}`}
                        >
                          {int}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3.5 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700">
                      <Trophy
                        size={13}
                        weight="duotone"
                        className="text-[#0B46C6]"
                        aria-hidden="true"
                      />
                      <span>{count} Prestasi</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => openPortfolio(stu.id)}
                      className={`inline-flex items-center justify-center rounded-tl-xl rounded-br-xl rounded-tr-[4px] rounded-bl-[4px] bg-[#072B82] font-bold text-white transition-colors hover:bg-[#0B46C6] ${
                        dirCols === 4 ? 'px-2.5 py-1 text-[10.5px]' : 'px-3 py-1.5 text-[11px]'
                      }`}
                    >
                      Portofolio
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* PAPAN INFORMASI LOMBA */}
      <section id="info-lomba" className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-[Poppins] text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Info Lomba &amp; Kesempatan Delegasi
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Kompetisi rekomendasi Prodi PILKOM. Login sebagai mahasiswa untuk langsung
              mendaftarkan delegasi tim maupun individu.
            </p>
          </div>
          <ColumnCountToggle
            options={[2, 3] as const}
            value={compCols}
            onChange={setCompCols}
            label="Jumlah kartu Info Lomba per baris"
          />
        </div>

        <div
          className={`grid grid-cols-1 ${
            compCols === 3 ? 'gap-4 md:grid-cols-2 lg:grid-cols-3' : 'gap-5 lg:grid-cols-2'
          }`}
        >
          {db.competitions.map((comp) => {
            const daysLeft = getDaysUntil(comp.deadline);
            const hasNumericDays = !Number.isNaN(daysLeft);
            const urgent = hasNumericDays && daysLeft >= 0 && daysLeft <= 10;
            const isClosed = !comp.isOpen || (hasNumericDays && daysLeft < 0);
            const branches =
              comp.branches && comp.branches.length > 0 ? comp.branches : [comp.category];
            const deadlineText =
              comp.deadlineLabel || (comp.deadline ? formatDateID(comp.deadline) : 'Lihat Poster / Bio');

            return (
              <div
                key={comp.id}
                className={`flex flex-col rounded-2xl border border-slate-200 bg-white shadow-2xs transition-all hover:border-[#0B46C6]/40 hover:shadow-md sm:flex-row sm:items-stretch ${
                  compCols === 3 ? 'gap-3.5 p-3.5' : 'gap-4 p-4'
                }`}
              >
                {/* Left Portrait / A4 Poster */}
                <button
                  type="button"
                  onClick={() => comp.posterUrl && setPosterModalComp(comp)}
                  disabled={!comp.posterUrl}
                  aria-label={`Perbesar poster ${comp.title}`}
                  className={`group relative aspect-[3/4] w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 sm:self-start ${
                    compCols === 3 ? 'sm:w-36' : 'sm:w-44 md:w-48'
                  }`}
                >
                  {comp.posterUrl ? (
                    <img
                      src={comp.posterUrl}
                      alt={`Poster ${comp.title}`}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#072B82] p-4 text-center text-white">
                      <Trophy size={28} weight="fill" className="text-[#2DD4BF]" aria-hidden="true" />
                      <span className="mt-2 text-xs font-bold leading-snug">{comp.title}</span>
                    </div>
                  )}
                </button>

                {/* Right Essential Competition Details */}
                <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <LevelBadge level={comp.level} label={comp.levelLabel} />
                      <span
                        className={`px-2.5 py-0.5 text-[11px] font-extrabold ${TAG_SHAPE_SM} ${
                          isClosed
                            ? 'bg-slate-600 text-white'
                            : !hasNumericDays
                              ? 'bg-emerald-700 text-white'
                              : urgent
                                ? 'bg-[#BE123C] text-white'
                                : 'bg-emerald-700 text-white'
                        }`}
                      >
                        {isClosed
                          ? 'Ditutup'
                          : !hasNumericDays
                            ? 'Pendaftaran Buka'
                            : daysLeft === 0
                              ? 'H-0'
                              : `H-${daysLeft}`}
                      </span>
                    </div>

                    <h3
                      className={`font-extrabold leading-snug text-slate-900 ${
                        compCols === 3 ? 'mt-2 text-sm' : 'mt-2.5 text-base'
                      }`}
                    >
                      {comp.title}
                    </h3>
                    <p className="mt-0.5 text-xs font-bold text-[#0B46C6]">{comp.organizer}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {branches.map((branch) => (
                        <span
                          key={branch}
                          className={`bg-[#072B82] font-bold text-white ${TAG_SHAPE_SM} ${
                            compCols === 3 ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-0.5 text-[11px]'
                          }`}
                        >
                          {branch}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2.5 border-t border-slate-100 pt-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarBlank size={14} aria-hidden="true" />
                        <span>
                          Tenggat: <strong className="text-slate-900">{deadlineText}</strong>
                        </span>
                      </span>
                      {comp.guideUrl && (
                        <a
                          href={comp.guideUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold text-[#0B46C6] hover:underline"
                        >
                          Panduan
                        </a>
                      )}
                    </div>
                    <button
                      type="button"
                      disabled={isClosed}
                      onClick={() => {
                        setPrefilledCompetitionId(comp.id);
                        setRole('mahasiswa');
                      }}
                      className="inline-flex w-full items-center justify-center rounded-xl bg-[#0B46C6] px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-[#072B82] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
                    >
                      {isClosed ? 'Pendaftaran Ditutup' : 'Daftar Delegasi'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Fullscreen Poster Lightbox Modal */}
      {posterModalComp && posterModalComp.posterUrl && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Poster ${posterModalComp.title}`}
          onClick={() => setPosterModalComp(null)}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-950 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-800 bg-[#072B82] px-4 py-3 text-white">
              <div className="min-w-0 pr-2">
                <p className="truncate text-sm font-extrabold">{posterModalComp.title}</p>
                <p className="truncate text-[11px] text-blue-100">{posterModalComp.organizer}</p>
              </div>
              <button
                type="button"
                onClick={() => setPosterModalComp(null)}
                aria-label="Tutup pratinjau poster"
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/15 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>
            <div className="flex max-h-[80vh] items-center justify-center bg-slate-900 p-3">
              <img
                src={posterModalComp.posterUrl}
                alt={`Poster ${posterModalComp.title}`}
                className="max-h-[75vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
