import React, { useState } from 'react';
import { Camera, MagicWand, Trash } from '@phosphor-icons/react';
import { TAG_SHAPE_SM, stripWhiteBackgroundToPng } from '../../utils/helpers';

interface AlmetPhotoUploadFieldProps {
  photoUrl?: string;
  studentName?: string;
  angkatan?: string;
  onChange: (newPhotoUrl: string | undefined) => void;
  compact?: boolean;
}

export const AlmetPhotoUploadField: React.FC<AlmetPhotoUploadFieldProps> = ({
  photoUrl,
  studentName = 'Mahasiswa PILKOM',
  onChange,
  compact = false,
}) => {
  const [processing, setProcessing] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAutoRemoveWhiteBg = async () => {
    if (!photoUrl) return;
    setProcessing(true);
    try {
      const cleaned = await stripWhiteBackgroundToPng(photoUrl);
      onChange(cleaned);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Live Preview on Custom CSE Champions Poster Backdrop */}
        <div
          className={`relative aspect-[1024/577] shrink-0 overflow-hidden rounded-xl bg-[#072B82] shadow-md ${
            compact ? 'w-44' : 'w-52 sm:w-56'
          }`}
        >
          <img
            src="/cse-poster-bg.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
          />

          <div className="relative z-10 flex h-full items-end justify-center px-4 pt-[16%]">
            {photoUrl ? (
              <img
                src={photoUrl}
                alt={`Preview ${studentName}`}
                className="h-[92%] w-auto object-contain object-bottom drop-shadow-[0_8px_14px_rgba(7,43,130,0.5)]"
              />
            ) : (
              <div className="mb-7 flex flex-col items-center text-center text-[#051E5E]">
                <Camera size={20} weight="duotone" aria-hidden="true" />
                <span className="mt-0.5 text-[10px] font-extrabold">Belum ada foto</span>
              </div>
            )}
          </div>

          <span
            className={`absolute bottom-1.5 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap border border-[#38BDF8]/50 bg-[#072B82]/95 px-2 py-0.5 text-[9px] font-bold text-white ${TAG_SHAPE_SM}`}
          >
            {studentName.trim().split(/\s+/).slice(0, 2).join(' ') || 'Mahasiswa PILKOM'}
          </span>
        </div>

        {/* Upload & Transparent Helper Controls */}
        <div className="min-w-0 flex-1 space-y-2.5">
          <div>
            <p className="text-xs font-extrabold text-slate-900">
              Foto Resmi Akun (Almet Maroon UPI • Setengah Badan)
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
              Otomatis dipakai untuk merangkai <strong>Kartu Juara CSE Champions</strong> setelah
              prestasi terverifikasi. Wajib <strong>PNG transparan</strong> agar menyatu dengan
              latar poster biru-teal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#0B46C6] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#072B82]">
              <Camera size={15} aria-hidden="true" />
              {photoUrl ? 'Ganti Foto PNG' : 'Upload Foto Almet'}
              <input
                type="file"
                accept="image/png,image/*"
                onChange={handleFileSelect}
                className="sr-only"
              />
            </label>

            {photoUrl && !photoUrl.endsWith('.svg') && (
              <button
                type="button"
                disabled={processing}
                onClick={handleAutoRemoveWhiteBg}
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                <MagicWand size={14} aria-hidden="true" />
                {processing ? 'Memproses...' : 'Hapus Latar Putih Otomatis'}
              </button>
            )}

            {photoUrl && (
              <button
                type="button"
                onClick={() => onChange(undefined)}
                aria-label="Hapus foto profil"
                className="inline-flex items-center gap-1 rounded-xl bg-[#BE123C] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-800"
              >
                <Trash size={14} aria-hidden="true" />
                Hapus
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
