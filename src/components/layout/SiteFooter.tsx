import React from 'react';
import {
  InstagramLogo,
  LinkedinLogo,
  TiktokLogo,
  YoutubeLogo,
} from '@phosphor-icons/react';
import { useApp } from '../../context/AppContext';

interface SiteFooterProps {
  onNavigateGuestSection: (sectionId: string) => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({ onNavigateGuestSection }) => {
  const { role, setRole } = useApp();

  const handleNavClick = (sectionId: string) => {
    if (role !== 'guest') {
      setRole('guest');
      setTimeout(() => onNavigateGuestSection(sectionId), 80);
      return;
    }
    onNavigateGuestSection(sectionId);
  };

  return (
    <footer className="border-t border-[#0B46C6]/25 bg-[#072B82] text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-14">
        {/* Top Row: Clean Sparse Information Grid */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand Summary */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3.5">
              <img
                src="/cse-logo.png"
                alt="Logo CSE Champions PILKOM UPI"
                className="h-7 w-auto shrink-0 object-contain brightness-0 invert"
              />
              <div>
                <p className="font-[Poppins] text-sm font-extrabold tracking-tight text-white">
                  SIMPRESTASI PILKOM
                </p>
                <p className="text-[11px] font-semibold tracking-wide text-[#2DD4BF]">
                  CSE Champions FPMIPA UPI
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-sm text-xs leading-relaxed text-blue-100/80">
              Sistem informasi manajemen prestasi, delegasi kompetisi, dan rekognisi SKS
              mahasiswa Program Studi Pendidikan Ilmu Komputer UPI.
            </p>
          </div>

          {/* Portal Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200/65">
              Portal
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-blue-100/85">
              <li>
                <button
                  type="button"
                  onClick={() => handleNavClick('hall-of-fame')}
                  className="transition-colors hover:text-[#2DD4BF]"
                >
                  Hall of Fame
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavClick('talent-directory')}
                  className="transition-colors hover:text-[#2DD4BF]"
                >
                  Portofolio Talenta
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => handleNavClick('info-lomba')}
                  className="transition-colors hover:text-[#2DD4BF]"
                >
                  Info Lomba
                </button>
              </li>
            </ul>
          </div>

          {/* Academic Home */}
          <div className="lg:col-span-3">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200/65">
              Program Studi
            </h3>
            <div className="mt-3 space-y-1 text-xs leading-relaxed text-blue-100/85">
              <p className="font-semibold text-white">Pendidikan Ilmu Komputer</p>
              <p>Fakultas Pendidikan Matematika dan Ilmu Pengetahuan Alam</p>
              <p className="text-blue-200/75">Universitas Pendidikan Indonesia, Bandung</p>
            </div>
          </div>

          {/* Social Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200/65">
              Ikuti Kami
            </h3>
            <div className="mt-3 flex items-center gap-2">
              <a
                href="https://www.instagram.com/cse.edu/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram @cse.edu"
                title="Instagram @cse.edu"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-all hover:border-[#2DD4BF] hover:bg-[#2DD4BF] hover:text-[#072B82]"
              >
                <InstagramLogo size={18} weight="bold" aria-hidden="true" />
              </a>

              <span
                role="img"
                aria-label="YouTube PILKOM UPI (segera hadir)"
                aria-disabled="true"
                title="YouTube (segera hadir)"
                className="inline-flex h-9 w-9 cursor-default items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-200/55"
              >
                <YoutubeLogo size={18} weight="regular" aria-hidden="true" />
              </span>

              <span
                role="img"
                aria-label="TikTok PILKOM UPI (segera hadir)"
                aria-disabled="true"
                title="TikTok (segera hadir)"
                className="inline-flex h-9 w-9 cursor-default items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-200/55"
              >
                <TiktokLogo size={18} weight="regular" aria-hidden="true" />
              </span>

              <span
                role="img"
                aria-label="LinkedIn PILKOM UPI (segera hadir)"
                aria-disabled="true"
                title="LinkedIn (segera hadir)"
                className="inline-flex h-9 w-9 cursor-default items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-blue-200/55"
              >
                <LinkedinLogo size={18} weight="regular" aria-hidden="true" />
              </span>
            </div>
            <a
              href="https://www.instagram.com/cse.edu/"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-[11px] font-medium text-[#2DD4BF] hover:underline"
            >
              @cse.edu
            </a>
          </div>
        </div>

        {/* Bottom Editorial Anchor: Copyright Left + Display Slogan at Bottom-Right */}
        <div className="mt-12 flex flex-col-reverse gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-end sm:justify-between">
          <div className="text-[11px] leading-relaxed text-blue-200/70">
            <p>© 2026 SIMPRESTASI PILKOM</p>
            <p>Program Studi Pendidikan Ilmu Komputer FPMIPA UPI</p>
          </div>

          <p className="font-[Poppins] text-2xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-right sm:text-3xl">
            <span className="block">Dari Kode &amp; Karya,</span>
            <span className="block">
              Lahirkan Juara <span className="text-[#2DD4BF]">PILKOM.</span>
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};
