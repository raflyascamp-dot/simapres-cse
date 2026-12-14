import React, { useState } from 'react';
import { Camera, MagicWand, Trash } from '@phosphor-icons/react';
import { stripWhiteBackgroundToPng } from '../../utils/helpers';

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
    <div
      className={`rounded-2xl border p-4 ${
        compact
          ? 'border-[#DCE8FF] bg-[#F1F7FF]'
          : 'border-slate-200 bg-white shadow-2xs'
      }`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        {/* Live 1:1 Mint Preview */}
        <div
          className={`relative aspect-square shrink-0 overflow-hidden rounded-2xl bg-[#2DD4BF] shadow-sm ring-1 ring-teal-500/20 ${
            compact ? 'w-28 sm:w-32' : 'w-32 sm:w-36'
          }`}
        >
          {photoUrl ? (
            <div className="flex h-full w-full items-start justify-center pt-[8%]">
              <img
                src={photoUrl}
                alt={`Preview ${studentName}`}
                className="h-full w-full scale-[1.04] object-cover object-top drop-shadow-[0_8px_16px_rgba(7,43,130,0.18)]"
              />
            </div>
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center px-3 text-center text-[#072B82]">
              <Camera size={24} weight="duotone" aria-hidden="true" />
              <span className="mt-1.5 text-[11px] font-extrabold leading-tight">
                Belum ada foto
              </span>
            </div>
          )}
        </div>

        {/* Upload & Transparent Helper Controls */}
        <div className="min-w-0 flex-1 space-y-2.5">
          <div>
            <p className="text-xs font-extrabold text-slate-900">
              Foto Resmi Akun (Almet Maroon UPI • Setengah Badan)
            </p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-slate-700">
              Otomatis dipakai untuk merangkai <strong>Kartu Juara CSE Champions</strong> setelah
              prestasi terverifikasi. Wajib <strong>PNG transparan</strong> agar menyatu mulus
              dengan template poster biru-teal.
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
