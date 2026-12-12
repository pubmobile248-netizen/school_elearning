# Panduan Deploy E-Learning

Project ini terdiri dari 2 bagian:

| Bagian | Teknologi | Hosting |
|---|---|---|
| Frontend | React + Vite | Vercel |
| Backend | Express + node-postgres | Render / Railway |
| Database | PostgreSQL | Supabase |

```
Browser → Vercel (frontend) → Render (backend API) → Supabase (database)
                              └── file upload → /uploads (ikut ter-commit di git)
```

---

## 1. Database — Supabase

### 1.1 Buat project

1. Buka https://supabase.com → sign up/login (GitHub/Google)
2. **New project** → isi:
   - Name: `e-learning` (bebas)
   - Database password: **simpan baik-baik** (atau biarkan generate)
   - Region: `Southeast Asia (Singapore)` — terdekat
3. Tunggu project status **Healthy** (~2 menit)

### 1.2 Ambil connection string

1. Di dashboard project → **Connect** (tombol atas)
2. Pilih **Session pooler** (port `5432`) — penting untuk backend long-running
   - Jangan pakai "Direct connection" — host `db.xxx.supabase.co` hanya IPv6, tidak bisa diakses Render
3. Copy **Connection string** → URI, contoh:
   ```
   postgresql://postgres.xxxx:[YOUR-PASSWORD]@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres
   ```
   Ganti `[YOUR-PASSWORD]` dengan password database project Anda.

> **Catatan:** backend tidak perlu `CREATE DATABASE` — Supabase pakai database `postgres` default. Schema (`shema.sql`) otomatis dibuat saat backend pertama kali start.

---

## 2. Backend — Render

### 2.1 Push kode ke GitHub

Repo sudah terhubung: `https://github.com/pubmobile248-netizen/school_elearning.git`

Setiap `git push` → Render auto-redeploy.

### 2.2 Buat Web Service

1. https://render.com → login GitHub → **New → Web Service** → pilih repo `school_elearning`
2. Setting (atau auto dari `render.yaml`):
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `node server.js`
   - **Instance Type**: **Free** ($0/bulan)
3. **Environment Variables**:

   | Key | Value |
   |---|---|
   | `DATABASE_URL` | connection string Supabase dari langkah 1.2 |
   | `JWT_SECRET` | string acak yang kuat |
   | `FRONTEND_URL` | URL Vercel (isi setelah frontend deploy) |

4. **Create Web Service** → tunggu deploy → test:
   `https://<url>.onrender.com/api/health` → `{"status":"ok"}`

> Saat pertama start, log akan menampilkan `[DB] schema ensured` — semua tabel + akun login (`admin@sekolah.sch.id`, dll) otomatis dibuat.

> **Kartu kredit:** plan Free tidak menagih, tapi Render bisa minta kartu untuk verifikasi akun baru. Kalau tidak mau kartu, alternatifnya Railway (lihat bagian 5).

---

## 3. Frontend — Vercel

1. https://vercel.com → **Add New → Project** → import repo `school_elearning`
2. **Root Directory**: `frontend` (Edit → pilih `frontend`)
3. Framework: Vite (auto-detect)
4. **Environment Variables**:

   | Key | Value |
   |---|---|
   | `VITE_API_URL` | `https://<url-backend>.onrender.com` |

5. **Deploy** → catat URL Vercel

---

## 4. Finalisasi CORS

1. Render → backend service → **Environment**
2. `FRONTEND_URL` = URL Vercel Anda → Save (auto-redeploy)

---

## 5. Alternatif Backend — Railway (tanpa kartu)

Kalau Render tetap minta kartu:

1. https://railway.app → Login with GitHub → **New Project** → **Deploy from GitHub repo**
2. Pilih `school_elearning` → set **Root Directory** = `backend`
3. **Variables**: isi `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL` (sama seperti Render)
4. **Settings → Deploy**: Start Command `node server.js`
5. Deploy → URL `https://xxx.up.railway.app` → pakai itu untuk `VITE_API_URL`

---

## 6. Testing

- [ ] Buka URL Vercel → landing page tampil
- [ ] Login `admin@sekolah.sch.id` / password default di `shema.sql`
- [ ] Upload hero slider → gambar tampil
- [ ] DevTools browser → request `/api/...` tanpa CORS error

---

## Catatan Penting

### File upload `/uploads`

File upload **di-commit ke git** (`backend/uploads/` tidak di-ignore) — jadi file ikut ter-deploy ke Render dan jadi backup setiap `git push`. File baru yang di-upload lewat aplikasi akan hilang saat redeploy sampai di-commit+push lagi.

### Update kode

`git push` → Render/Vercel auto-redeploy. Tidak perlu deploy manual.

### Biaya

- Supabase Free: **gratis** (500MB database)
- Render Free / Railway Free: **gratis** (sleep saat idle ~15 menit)
- Vercel Hobby: **gratis**

### Troubleshooting

| Gejala | Penyebab |
|---|---|
| `getaddrinfo ENOTFOUND` / connection error | `DATABASE_URL` salah, atau pakai direct host (IPv6-only) — wajib pooler |
| `no pg_hba.conf entry` / SSL error | Pastikan URL pakai pooler `pooler.supabase.com`, SSL sudah otomatis aktif di backend |
| `[DB] Failed to ensure schema` | Lihat detail error di log Render — biasanya password salah atau DB belum siap |
| Login gagal | Schema belum terbuat — cek log `[DB] schema ensured` |
| API lambat pertama kali | Free tier sleep — tunggu ~1 menit |
| CORS error | `FRONTEND_URL` belum diisi / URL Vercel salah |
