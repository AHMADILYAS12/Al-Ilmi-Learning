# Backend Al-Ilmi Learning

API Express dan skema PostgreSQL untuk portal Al-Ilmi Learning. UI yang ada masih memakai `localStorage`; endpoint ini menjadi fondasi backend dan endpoint daftar siswa pertama.

## Menyiapkan database di pgAdmin 4

1. Jalankan Docker Desktop.
2. Dari folder proyek, salin `.env.example` di folder utama menjadi `.env`, lalu ganti nilai password.
3. Jalankan `docker compose up -d`. PostgreSQL 19 dan pgAdmin 4 v9.19 akan berjalan; skema otomatis dimuat saat volume database dibuat pertama kali.
4. Buka pgAdmin di `http://localhost:5050`, lalu masuk memakai email dan password dari `.env`. Tambahkan server dengan host `db`, port `5432`, username `alilmi_admin`, password `POSTGRES_PASSWORD` dari `.env`, dan database `alilmi_learning`.
5. Salin `apps/api/.env.example` menjadi `apps/api/.env`, lalu samakan password dalam `DATABASE_URL` dengan `POSTGRES_PASSWORD`.

Contoh URL: `postgresql://alilmi_admin:kata_sandi_anda@localhost:5432/alilmi_learning`.

## Menjalankan API

```sh
cd apps/api
npm install
npm run dev
```

Endpoint yang tersedia:

- `GET /api/health` — status API dan koneksi database.
- `GET /api/students` — daftar siswa.
- `POST /api/students` — tambah siswa dengan JSON `{ "name": "Nama Siswa", "email": "siswa@example.com", "level": "SD kelas 5" }`.

Jangan masukkan kata sandi teks biasa ke `users.password_hash`. Autentikasi API dan migrasi data dari `localStorage` belum diimplementasikan. Skrip skema hanya dijalankan otomatis saat database diinisialisasi dengan volume kosong.
