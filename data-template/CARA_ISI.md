# Panduan Pengisian Data Awal SIMPRESTASI PILKOM

Agar data awal di website (dan nanti di database **MySQL Laragon / Laravel**) langsung memakai data asli Prodi Pendidikan Ilmu Komputer UPI, silakan pilih salah satu cara termudah:

---

## Cara 1: Isi File Template di Folder Ini (Excel `.xlsx` atau CSV)
- **Paling Praktis (Microsoft Excel / Google Sheets):** Buka **`DATA_DEFAULT_PILKOM.xlsx`** di folder ini. Semua sheet (`Panduan`, `1_Mahasiswa`, `2_Prestasi`, `3_Info_Lomba`, `4_Dosen_PILKOM`) sudah rapi dengan kolom Teks (NIM/NIP tidak terpotong) dan dropdown pilihan valid.
- **Atau versi CSV terpisah** (hapus baris contoh jika tidak dipakai):
   - **`1_mahasiswa.csv`** — Daftar akun mahasiswa PILKOM (nama, NIM, angkatan, username, dll).
   - **`2_prestasi.csv`** — Riwayat prestasi mahasiswa yang sudah diraih untuk tampil di *Hall of Fame* & Portofolio akun.
   - **`3_info_lomba.csv`** *(opsional)* — Daftar info lomba terbaru yang sedang buka.
   - **`4_dosen_pilkom.csv`** *(opsional)* — Sudah berisi 15 dosen PILKOM; silakan koreksi NIP/email/ejaan nama jika ada yang kurang tepat atau tambah dosen baru.
2. **Foto Almet PNG:** Taruh file foto setengah badan berjas almet maroon UPI (`.png` transparan, atau `.jpg`/`.png` latar polos nanti dibantu bersihkan) ke folder:
   `data-template/foto-almet/`
   Samakan nama filenya dengan kolom `nama_file_foto_almet` di `1_Mahasiswa` (contoh: `2304128_raka.png`).
3. Setelah selesai, cukup ketik di chat: **"Masukkan semua data dari folder data-template ke web"**.

---

## Cara 2: Kirim Langsung Lewat Chat
Tidak wajib pakai CSV ini — kamu juga boleh langsung:
- Upload file Excel (`.xlsx`), `.csv`, Google Sheet export, atau `.docx`/`.txt` milikmu langsung ke chat ini, plus foto-foto mahasiswa/sertifikat jika ada.
- Atau tempel daftar teks singkat langsung di chat.

---

## Pilihan Nilai Valid (Agar Konsisten dengan Filter Website)

### `kategori`
- `Pemrograman & AI`
- `UI/UX & Produk Digital`
- `Karya Tulis & PKM`
- `Media Pembelajaran & EdTech`
- `Bisnis Digital & Inovasi`
- `Keamanan Siber & Jaringan`
- `Olimpiade & Kebahasaan`
- `Non-Akademik`

### `tingkat`
- `Regional`
- `Nasional`
- `Internasional`
- `AMLI`

### `peringkat`
- `Juara 1`
- `Juara 2`
- `Juara 3`
- `Medali Emas`
- `Medali Perak`
- `Medali Perunggu`
- `Lolos Pendanaan`
- `Juara Harapan`
- `Finalis`
- `Penghargaan Khusus`

### `status_verifikasi`
- `Terverifikasi` *(tampil di Hall of Fame & Portofolio Publik)*
- `Menunggu Validasi` *(masuk antrean review Dosbim/Admin)*
- `Ditolak`
