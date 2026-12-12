# Panduan Deploy E-Learning

Project ini terdiri dari 2 bagian:

| Bagian | Teknologi | Hosting |
|---|---|---|
| Frontend | React + Vite | Vercel |
| Backend | Express + mysql2 | Render |
| Database | MySQL-compatible | TiDB Cloud |

```
Browser → Vercel (frontend) → Render (backend API) → TiDB Cloud (database)
                              └── file upload → /uploads (hilang saat redeploy)
```

---

## 1. Database — TiDB Cloud

### 1.1 Buat project & resource

1. Buka https://tidbcloud.com → sign up/login (bisa login dengan GitHub/Google)
2. Masuk ke halaman **My TiDB**
3. Klik **Create Project** → beri nama project, misal `e-learning` → Create
   - (Project opsional, hanya untuk mengelompokkan resource — boleh diskip)
4. Di dalam project (atau di My TiDB) klik **Create Resource**
5. Pilih plan **Starter** (gratis)
6. Pada bagian **Compatibility Mode** pilih **MySQL Compatible** (jangan PostgreSQL)
7. Isi nama instance, pilih cloud provider dan region terdekat (`Singapore` / `ap-southeast-1`)
8. Cost control / spending limit: set **0** agar tetap gratis
9. Klik **Create** → tunggu status **Active** (~30 detik)

### 1.2 Ambil connection string

1. Di halaman **My TiDB** → klik nama resource/instance yang dibuat → klik **Connect** (pojok kanan atas)
2. Buat/password untuk user root jika belum ada (klik **Generate Password** — simpan baik-baik, hanya tampil sekali)
3. Catat data berikut:
   - **Host**: contoh `gateway01.ap-southeast-1.prod.aws.tidbcloud.com`
   - **Port**: `4000`
   - **User**: contoh `2j4AbCdEfGhIjKlMnOpQrS`
   - **Password**: password yang dibuat
   - **Database**: `school_elearning`

### 1.3 Import database — OTOMATIS, tidak perlu manual

Backend punya auto-migration: setiap `node server.js` berjalan, ia mengeksekusi `backend/shema.sql` yang sudah dibuat **idempotent** (`CREATE TABLE IF NOT EXISTS` + `INSERT IGNORE`/`WHERE NOT EXISTS`). Jadi:

- **Database kosong** → semua tabel + data awal (roles, admin/guru/murid) otomatis dibuat saat backend start
- **Import manual gagal/sebagian** → jalankan ulang saja, statement yang sudah ada di-skip dengan aman

Yang perlu Anda lakukan di TiDB Cloud hanyalah **membuat database kosong**:

```sql
CREATE DATABASE IF NOT EXISTS school_elearning
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Lalu isi `DB_NAME=school_elearning` di env backend — sisanya otomatis.

**Kalau tetap mau import manual** (opsional): copy-paste `backend/shema.sql` ke SQL Editor TiDB Cloud → Run. File ini aman dijalankan berulang kali.

> TiDB Cloud mewajibkan SSL — backend sudah disiapkan dengan `DB_SSL=true`.

---

## 2. Backend — Render

### 2.1 Push kode ke GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

Pastikan `.env` **tidak** ikut ter-commit (sudah ada di `.gitignore` — cek dulu).

### 2.2 Buat Web Service

1. Buka https://render.com → sign up → **New → Web Service**
2. Connect GitHub repo
3. Karena ada `render.yaml` di root, Render bisa auto-detect. Jika manual:
   - **Root Directory**: `backend`
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
4. **Environment Variables** — isi:

   | Key | Value |
   |---|---|
   | `DB_HOST` | host TiDB (dari langkah 1.2) |
   | `DB_PORT` | `4000` |
   | `DB_USER` | user TiDB |
   | `DB_PASSWORD` | password TiDB |
   | `DB_NAME` | `school_elearning` |
   | `DB_SSL` | `true` |
   | `JWT_SECRET` | string acak yang kuat |
   | `FRONTEND_URL` | URL Vercel (isi setelah frontend deploy, bisa dikosongkan dulu) |

5. **Create Web Service** → tunggu deploy (~2-5 menit)
6. Catat URL backend, contoh: `https://elearning-backend.onrender.com`
7. Test: buka `https://<backend-url>/api/health` → harus muncul `{"status":"ok"}`

> **Free tier Render sleep** setelah ~15 menit tidak ada request — request pertama setelah sleep butuh ~30-60 detik untuk bangun. Wajar untuk project belajar.

---

## 3. Frontend — Vercel

1. Buka https://vercel.com → sign up dengan GitHub → **Add New → Project**
2. Import repo yang sama
3. Settings:
   - **Root Directory**: `frontend` (klik Edit → pilih `frontend`)
   - Framework auto-detect: **Vite**
4. **Environment Variables** → tambah:

   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://<backend-url>.onrender.com` |

5. **Deploy** → tunggu selesai → catat URL frontend, contoh: `https://elearning-frontend.vercel.app`

---

## 4. Finalisasi CORS

1. Kembali ke Render → service backend → **Environment**
2. Isi `FRONTEND_URL` = URL Vercel Anda (contoh: `https://elearning-frontend.vercel.app`)
3. Save → Render auto-redeploy

> `FRONTEND_URL` kosong = CORS allow-all (mode development). Setelah diisi, hanya domain itu yang boleh akses API.

---

## 5. Testing

- [ ] Buka URL Vercel → landing page tampil
- [ ] Login admin → dashboard admin tampil (data dari TiDB)
- [ ] Upload hero slider → gambar tampil
- [ ] Cek browser DevTools → request `/api/...` tidak kena CORS error

---

## Catatan Penting

### File upload `/uploads`

File yang di-upload (hero image, foto guru, materi) **tersimpan di disk Render dan hilang setiap redeploy/restart**. Setelah deploy ulang, file lama akan 404 — upload ulang saja.

Kalau nanti mau permanen, opsinya:
- **Persistent Disk** Render (perlu plan berbayar)
- **Cloudinary** gratis 25GB (perlu ubah kode upload di `backend/utils/upload.js`)

### Update kode

Setiap `git push` → Render auto-redeploy backend, Vercel auto-redeploy frontend. Tidak perlu deploy manual.

### Biaya

- TiDB Cloud Serverless: **gratis** (ada batas storage/RU)
- Render free: **gratis** (sleep saat idle)
- Vercel Hobby: **gratis** (untuk project non-komersial)

### Troubleshooting

| Gejala | Kemungkinan penyebab |
|---|---|
| `Unknown database` | Database belum dibuat / `DB_NAME` salah di TiDB |
| `Access denied` / SSL error | `DB_SSL` belum `true`, atau user/password salah |
| CORS error di browser | `FRONTEND_URL` belum diisi atau URL Vercel salah |
| API lambat pertama kali | Render free tier sleep — tunggu ~1 menit |
| Gambar upload hilang | Normal — redeploy menghapus `/uploads` |
