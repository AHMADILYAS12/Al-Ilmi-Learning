# Backup dan Recovery Database — Al-Ilmi Learning

Dokumen ini menjelaskan mekanisme backup, penyimpanan aman, simulasi pemulihan, dan prosedur pemulihan database PostgreSQL tanpa memerlukan Docker.

## 1. Mekanisme backup

Skrip `apps/api/scripts/backup.js` memanggil `pg_dump` dengan format custom (`-Fc`, terkompresi, `--no-owner --no-privileges`) terhadap `DATABASE_URL`, lalu mengenkripsi hasilnya sebelum ditulis ke disk.

- Kredensial database dibaca dari `DATABASE_URL` dan diteruskan ke `pg_dump`/`pg_restore` melalui variabel lingkungan `PGPASSWORD` pada proses anak **saja**, bukan pada argumen baris perintah.
- Enkripsi memakai **AES-256-GCM** dengan kunci turunan `scrypt` (`apps/api/src/lib/backupCrypto.js`). Format berkas: `ALILMI-BK1 | salt | iv | auth tag | ciphertext`, sehingga perubahan satu bit pun terdeteksi saat dekripsi.
- Nama berkas: `<timestamp ISO>_<nama_database>.dump.enc`, disertai berkas metadata `.meta.json` (waktu, nama database, ukuran, format, tanpa rahasia).
- Retensi bawaan `BACKUP_RETENTION=10`: berkas terlama otomatis dihapus setelah backup baru berhasil dibuat.

### Konfigurasi

Tambahkan pada `apps/api/.env` (tidak ikut ke Git):

```env
BACKUP_ENCRYPTION_KEY=ganti_dengan_string_acak_minimal_16_karakter
# Opsional
BACKUP_DIR=C:\Users\marwa\Documents\Al-Ilmi-Backups
BACKUP_RETENTION=10
PG_BIN=C:\Program Files\PostgreSQL\18\bin
```

`BACKUP_ENCRYPTION_KEY` **wajib** diisi minimal 16 karakter. Simpan kunci ini terpisah dari database dan jangan pernah memasukkannya ke repositori; tanpa kunci yang sama, backup tidak dapat dipulihkan. Bila `PG_BIN` tidak diisi, skrip mencari `pg_dump`/`pg_restore` di `PATH` lalu di `C:\Program Files\PostgreSQL\<versi>\bin` (atau `/usr/lib/postgresql/<versi>/bin`).

Perintah yang tersedia (dijalankan dari folder `apps/api`):

| Perintah | Fungsi |
|---|---|
| `npm run backup` | Membuat backup terenkripsi baru |
| `npm run backup:list` | Menampilkan daftar berkas backup dan ukurannya |
| `npm run backup:simulate` | Simulasi pemulihan penuh ke database sementara, lalu membandingkan jumlah baris tabel inti |
| `npm run backup:restore <berkas>` | Memulihkan berkas backup ke `RESTORE_DATABASE_URL` (atau `DATABASE_URL` bila tidak disetel) |

Contoh pembuatan backup:

```powershell
cd apps\api
npm run backup
npm run backup:list
```

## 2. Penyimpanan backup secara aman

- Secara bawaan backup disimpan di `apps/api/backups/`, **di luar root publik `apps/web`**, dan sudah dikecualikan oleh `.gitignore` bersama pola `*.dump.enc` sehingga tidak ter-commit.
- Folder backup dikunci izinnya: pada Windows memakai `icacls /inheritance:r` dengan akses hanya untuk user saat ini dan `SYSTEM`; pada Linux/macOS memakai mode `700`. Berkas backup dan metadata ditulis dengan mode `600`.
- Seluruh isi backup **terenkripsi AES-256-GCM**; berkas teks mentah hasil `pg_dump` tidak pernah ditinggalkan di disk (pada pemulihan, berkas sementara berizin ketat dihapus di blok `finally`).
- Setiap operasi backup/pemulihan/simulasi dicatat di tabel `audit_logs` dengan peran `Sistem`, tanpa password atau token.
- Untuk perlindungan lebih lanjut, salin berkas `.dump.enc` secara berkala ke lokasi offsite/penyimpanan terpisah dan simpan `BACKUP_ENCRYPTION_KEY` di pengelola rahasia yang berbeda dari server aplikasi.

## 3. Simulasi pemulihan data

```powershell
cd apps\api
npm run backup:simulate
```

Alur simulasi:

1. Menghitung jumlah baris pada 15 tabel inti sebagai patokan **sebelum** backup dibuat.
2. Membuat backup terenkripsi memakai prosedur yang sama dengan `npm run backup`.
3. Membuka database tujuan uji:
   - Bila peran database memiliki hak `CREATEDB`, membuat database sementara `alilmi_recovery_test_<acak>` pada server yang sama.
   - Bila tidak (seperti peran `alilmi_admin` di instalasi lokal), menjalankan **klaster PostgreSQL sementara** di folder temp pada port bebas memakai `initdb`/`pg_ctl` — tanpa Docker dan tanpa mengubah database asli.
4. Mendekripsi backup dan memulihkannya dengan `pg_restore --clean --if-exists --no-owner --no-privileges --exit-on-error`.
5. Membandingkan jumlah baris setiap tabel inti antara patokan dan hasil pulihan; simulasi gagal bila ada selisih.
6. Menghapus database/klaster sementara dan berkas teks mentah pada `finally`.

Pada pengujian lokal, simulasi berhasil dengan jumlah baris yang sama persis pada seluruh tabel inti.

## 4. Prosedur recovery (pemulihan)

Pemulihan **menimpa objek** di database tujuan (`--clean --if-exists`), jadi jalankan pada database yang memang akan dipulihkan dan pastikan backup terbaru tersedia.

```powershell
cd apps\api
$env:BACKUP_ENCRYPTION_KEY='<kunci_yang_sama_saat_backup>'
$env:RESTORE_DATABASE_URL='postgresql://alilmi_admin:password@localhost:5432/alilmi_learning'
npm run backup:restore 2026-12-22T17-06-39-296Z_alilmi_learning.dump.enc
```

Langkah verifikasi setelah pemulihan:

1. Jalankan `npm test` di `apps/api` dan `apps/web` untuk memastikan logika aplikasi utuh.
2. Nyalakan API (`npm run dev`) dan web (`npm run dev`), lalu masuk sebagai admin dan cek `/admin/log-aktivitas`.
3. Pastikan jumlah data siswa, jadwal, keuangan, dan catatan sesuai dengan kondisi sebelum insiden.

Catatan: setelah recovery, jalankan `npm run backup` sekali untuk menghasilkan titik pemulihan baru.

## 5. Penjadwalan

Contoh penjadwalan harian pada Windows Task Scheduler (jalankan tiap 23.00, working directory `apps\api`):

- Program: `powershell.exe`
- Argumen: `-NoProfile -Command "$env:BACKUP_ENCRYPTION_KEY='<kunci>'; npm run backup"`

Pada Linux/macOS (cron, pukul 23.00):

```cron
0 23 * * * cd /path/apps/api && BACKUP_ENCRYPTION_KEY='<kunci>' npm run backup >> /var/log/alilmi-backup.log 2>&1
```

Simpan kunci di lingkungan sistem/pengelola rahasia, bukan langsung di baris perintah cron bila lingkungan bersama.

## 6. Batasan

- Ukuran dump maksimum yang ditampung di memori adalah 256 MB (`MAX_DUMP_BYTES`); untuk database jauh lebih besar, sesuaikan batas atau gunakan `pg_dump --file` ke lokasi sementara yang aman.
- `pg_dump`, `pg_restore`, dan (untuk fallback simulasi) `initdb`/`pg_ctl` harus tersedia pada mesin yang menjalankan skrip.
- Rotasi `BACKUP_ENCRYPTION_KEY` membuat backup lama tidak dapat dibaca tanpa kunci lama; simpan kunci lama selama retensi backup masih aktif.
