# SIMPRESTASI PILKOM (CSE Champions)

Sistem Informasi Manajemen Prestasi, Delegasi Lomba, dan Rekognisi Mahasiswa Program Studi **Pendidikan Ilmu Komputer (PILKOM) — FPMIPA UPI**.

## Fitur Utama
- **Portal Publik (Guest):** Hero CSE Champions dengan logo kompetisi nasional/internasional, *Hall of Fame* terverifikasi dengan filter Tahun/Tingkat/Kategori, **Poster Juara CSE otomatis** (`ChampionPosterBanner`) yang merangkai foto almet akun mahasiswa PILKOM, Direktori Portofolio Akun Mahasiswa, dan Papan Info Lomba.
- **Portal Mahasiswa:** Auto-fill identitas akun, Registrasi Delegasi Lomba, Pelaporan Capaian Prestasi (dengan fitur tag `@username` rekan tim PILKOM + inbox konfirmasi & input manual rekan luar prodi), Pemantauan Status (*Stepper Timeline*), Pengajuan Konversi SKS (khusus Juara 1–3 Nasional terverifikasi), serta upload foto setengah badan almet maroon UPI.
- **Portal Dosen Pembimbing:** Dashboard bimbingan (termasuk dukungan daftar 15 dosen PILKOM maupun pembimbing eksternal), verifikasi delegasi/prestasi dengan filter status revisi, dan rekomendasi konversi SKS.
- **Portal Admin Prodi:** Statistik prodi, panel *Monitoring Status Prodi*, validasi/approval final delegasi, prestasi, dan konversi SKS, manajemen info lomba, ekspor CSV, serta direktori akun mahasiswa & dosen.

## Menjalankan Secara Lokal
```bash
npm install
npm run dev
```

Build produksi:
```bash
npm run build
```

## Template Pengisian Data Awal
Tersedia folder [`data-template/`](./data-template/CARA_ISI.md) berisi berkas CSV (`1_mahasiswa.csv`, `2_prestasi.csv`, `3_info_lomba.csv`, `4_dosen_pilkom.csv`) untuk menyiapkan data awal prodi.
