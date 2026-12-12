import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import { api, useApi } from "../../services/api.js";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function resolveImageUrl(rawUrl) {
  if (!rawUrl) return undefined;
  if (rawUrl.startsWith("http")) return rawUrl;
  const lower = rawUrl.toLowerCase();
  const idx = lower.indexOf("uploads");
  const fromUploads = idx >= 0 ? rawUrl.slice(idx) : rawUrl;
  return `${API_BASE}/${fromUploads.replace(/^\/+/, "")}`;
}

const menu = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/landing", label: "Landing Page" },
  { to: "/admin/hero", label: "Hero Slider" },
  { to: "/admin/profil", label: "Profil Sekolah" },
  { to: "/admin/kegiatan", label: "Kegiatan" },
  { to: "/admin/guru-staff", label: "Guru & Staff" },
  { to: "/admin/users", label: "User Management" },
  { to: "/admin/kelas", label: "Kelas" },
  { to: "/admin/mapel", label: "Mata Pelajaran" },
  { to: "/admin/elearning", label: "E-Learning" },
  { to: "/admin/nilai", label: "Nilai Murid" },
  { to: "/admin/pengaturan", label: "Pengaturan" }
];

export default function AdminDashboard() {
  return (
    <DashboardLayout menu={menu}>
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="landing" element={<AdminLandingPage />} />
        <Route path="hero" element={<AdminHeroSliderPage />} />
        <Route path="profil" element={<AdminProfilPage />} />
        <Route path="kegiatan" element={<AdminKegiatanPage />} />
        <Route path="guru-staff" element={<AdminGuruStaffPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="kelas" element={<AdminKelasPage />} />
        <Route path="mapel" element={<AdminMapelPage />} />
        <Route path="elearning" element={<AdminElearningPage />} />
        <Route path="nilai" element={<AdminNilaiPage />} />
        <Route path="pengaturan" element={<AdminPengaturanPage />} />
        <Route path="*" element={<AdminOverview />} />
      </Routes>
    </DashboardLayout>
  );
}

function AdminOverview() {
  const { get } = useApi();
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    classes: 0,
    materials: 0,
    assignments: 0
  });

  useEffect(() => {
    setLoading(true);
    Promise.allSettled([
      get("/students"),
      get("/teachers"),
      get("/classes"),
      get("/materials"),
      get("/assignments")
    ])
      .then((results) => {
        const [studentsRes, teachersRes, classesRes, materialsRes, assignmentsRes] =
          results.map((r) => (r.status === "fulfilled" ? r.value : { data: [] }));
        setStats({
          students: (studentsRes?.data || []).length,
          teachers: (teachersRes?.data || []).length,
          classes: (classesRes?.data || []).length,
          materials: (materialsRes?.data || []).length,
          assignments: (assignmentsRes?.data || []).length
        });
      })
      .finally(() => setLoading(false));
  }, [get]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Dashboard Admin
        </h1>
        <p className="text-xs text-slate-500">
          Ringkasan sistem sekolah dan aktivitas e-learning.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Total Murid" value={stats.students} accent="Data real-time API" />
        <StatCard label="Total Guru" value={stats.teachers} />
        <StatCard label="Total Kelas" value={stats.classes} />
        <StatCard label="Total Materi" value={stats.materials} />
        <StatCard label="Total Tugas" value={stats.assignments} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs text-slate-600">
          <p className="font-semibold text-slate-900 mb-2">
            Manajemen Konten Landing Page
          </p>
          <p>
            Admin dapat mengatur hero slider, profil sekolah, kegiatan, dan data
            guru dan staff di menu terkait.
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs text-slate-600">
          <p className="font-semibold text-slate-900 mb-2">Data Akademik</p>
          <p>
            Atur kelas, mata pelajaran, dan relasi guru-kelas untuk menghubungkan
            materi, tugas, dan nilai murid.
          </p>
        </div>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">Memuat data...</p>
      )}
    </div>
  );
}

function PlaceholderSection({ title, description }) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        {description && (
          <p className="text-xs text-slate-500">{description}</p>
        )}
      </div>
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-xs text-slate-600">
        Halaman ini siap diisi dengan tabel, form, dan komponen CRUD sesuai
        kebutuhan modul {title.toLowerCase()}.
      </div>
    </div>
  );
}

function AdminLandingPage() {
  const [heroCount, setHeroCount] = useState(0);
  const [activityCount, setActivityCount] = useState(0);

  useEffect(() => {
    api
      .get("/hero-images")
      .then((res) => setHeroCount((res.data || []).length))
      .catch(() => {});
    api
      .get("/activities")
      .then((res) => setActivityCount((res.data || []).length))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Manajemen Landing Page
        </h1>
        <p className="text-xs text-slate-500">
          Atur hero slider dan kegiatan yang tampil di halaman depan sekolah.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs text-slate-600 space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            Ringkasan Konten Landing Page
          </p>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-[11px] text-slate-500">Hero Slider</p>
              <p className="text-lg font-semibold text-slate-900">
                {heroCount}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-slate-500">Kegiatan</p>
              <p className="text-lg font-semibold text-slate-900">
                {activityCount}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Gunakan menu Hero Slider dan Kegiatan di sidebar untuk mengelola
            detail konten.
          </p>
        </div>
      </div>
    </div>
  );
}

function AdminHeroSliderPage() {
  const { get, post, put, delete: destroy } = useApi();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    id: null,
    title: "",
    subtitle: "",
    sortOrder: "",
    isActive: true,
    durationSeconds: "",
    imageFile: null
  });
  const [saving, setSaving] = useState(false);

  function load() {
    setLoading(true);
    get("/hero-images")
      .then((res) => {
        setItems(res.data || []);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  function handleChange(e) {
    const { name, value, type, checked, files } = e.target;
    if (type === "checkbox") {
      setForm((f) => ({ ...f, [name]: checked }));
    } else if (type === "file") {
      setForm((f) => ({ ...f, imageFile: files[0] || null }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  }

  function resetForm() {
    setForm({
      id: null,
      title: "",
      subtitle: "",
      sortOrder: "",
      isActive: true,
      durationSeconds: "",
      imageFile: null
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      data.append("title", form.title);
      data.append("subtitle", form.subtitle);
      if (form.sortOrder !== "") {
        data.append("sortOrder", form.sortOrder);
      }
      if (form.durationSeconds !== "") {
        data.append("durationSeconds", form.durationSeconds);
      }
      data.append("isActive", form.isActive ? "1" : "0");
      if (form.imageFile) {
        data.append("image", form.imageFile);
      }

      if (form.id) {
        await put(`/hero-images/${form.id}`, data);
        window.alert("Hero image berhasil diperbarui.");
      } else {
        await post("/hero-images", data);
        window.alert("Hero image berhasil ditambahkan.");
      }
      resetForm();
      load();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan hero image.";
      window.alert(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleEdit(item) {
    setForm({
      id: item.id,
      title: item.title || "",
      subtitle: item.subtitle || "",
      sortOrder: item.sort_order ?? "",
      isActive: item.is_active === 1,
      durationSeconds: item.duration_seconds ?? "",
      imageFile: null
    });
  }

  async function handleDelete(id) {
    const ok = window.confirm("Hapus hero image ini?");
    if (!ok) return;
    await destroy(`/hero-images/${id}`);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Hero Slider</h1>
        <p className="text-xs text-slate-500">
          Kelola gambar slider yang tampil di hero landing page. Gambar aktif
          akan digunakan sebagai tampilan utama.
        </p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            Daftar Hero Image
          </p>
          {loading && (
            <p className="text-[11px] text-slate-500">Memuat data...</p>
          )}
          {!loading && items.length === 0 && (
            <p className="text-[11px] text-slate-500">
              Belum ada hero image. Tambahkan minimal satu gambar.
            </p>
          )}
          <div className="space-y-2 max-h-64 overflow-auto">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-lg border border-slate-100 px-2 py-2"
              >
                <div className="h-10 w-16 rounded bg-slate-200 overflow-hidden">
                  {item.image_url && (
                    <img
                      src={resolveImageUrl(item.image_url)}
                      alt={item.title}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-slate-900 truncate">
                    {item.title || "Tanpa judul"}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {item.subtitle}
                  </p>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                  {item.is_active ? "Aktif" : "Nonaktif"}
                </span>
                <button
                  type="button"
                  onClick={() => handleEdit(item)}
                  className="text-[10px] text-primary hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="text-[10px] text-red-500 hover:underline"
                >
                  Hapus
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            {form.id ? "Edit Hero Image" : "Tambah Hero Image"}
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Judul</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Judul hero"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Subjudul</label>
              <input
                name="subtitle"
                value={form.subtitle}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Subjudul singkat"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Urutan</label>
              <input
                name="sortOrder"
                type="number"
                value={form.sortOrder}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="0"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Durasi Tampil (detik)
              </label>
              <input
                name="durationSeconds"
                type="number"
                min="1"
                value={form.durationSeconds}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="5"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                id="isActive"
                name="isActive"
                type="checkbox"
                checked={form.isActive}
                onChange={handleChange}
                className="h-3 w-3 rounded border-slate-300 text-primary focus:ring-primary"
              />
              <label htmlFor="isActive" className="text-[11px] text-slate-600">
                Aktif
              </label>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Gambar (jpg/png)
              </label>
              <input
                name="image"
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="block w-full text-[11px] text-slate-600"
              />
              {form.id && (
                <p className="text-[10px] text-slate-500">
                  Kosongkan jika tidak ingin mengubah gambar.
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center rounded-lg bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
              >
                {saving ? "Menyimpan..." : form.id ? "Simpan Perubahan" : "Tambah"}
              </button>
              {form.id && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-[11px] text-slate-500 hover:text-slate-700"
                >
                  Batal edit
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function AdminProfilPage() {
  const { get, put } = useApi();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({
    profileTitle: "",
    profileDescription: "",
    feature1: "",
    feature2: "",
    feature3: "",
    feature4: "",
    extraTitle: "",
    extraContent: "",
    extraMediaFile: null,
    extraMediaRemove: false
  });

  function load() {
    setLoading(true);
    get("/settings")
      .then((res) => {
        const data = res.data || {};
        setSettings(data);
        setForm((f) => ({
          ...f,
          profileTitle:
            data.profile_title ||
            "Sekolah Cerdas, Berkarakter, dan Berprestasi.",
          profileDescription:
            data.profile_description ||
            "Menyiapkan generasi unggul melalui pembelajaran berbasis teknologi, karakter, dan kolaborasi antara guru, murid, dan orang tua.",
          feature1: data.profile_feature_1 || "Kurikulum Terbaru",
          feature2: data.profile_feature_2 || "Fasilitas Digital",
          feature3: data.profile_feature_3 || "Kolaborasi Orang Tua",
          feature4: data.profile_feature_4 || "Prestasi Siswa",
          extraTitle: data.profile_extra_title || "",
          extraContent: data.profile_extra_content || "",
          extraMediaFile: null,
          extraMediaRemove: false
        }));
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function handleFileChange(e) {
    const { files } = e.target;
    const file = files && files[0] ? files[0] : null;
    setForm((f) => ({ ...f, extraMediaFile: file, extraMediaRemove: false }));
  }

  function handleRemoveMedia() {
    const confirmRemove = window.confirm(
      "Hapus media info tambahan (gambar / video) dari profil sekolah?"
    );
    if (!confirmRemove) return;
    setForm((f) => ({
      ...f,
      extraMediaFile: null,
      extraMediaRemove: true
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      data.append("profileTitle", form.profileTitle);
      data.append("profileDescription", form.profileDescription);
      data.append("profileFeature1", form.feature1);
      data.append("profileFeature2", form.feature2);
      data.append("profileFeature3", form.feature3);
      data.append("profileFeature4", form.feature4);
      data.append("profileExtraTitle", form.extraTitle);
      data.append("profileExtraContent", form.extraContent);
      if (form.extraMediaFile) {
        data.append("profileExtraMedia", form.extraMediaFile);
      }
      if (form.extraMediaRemove && !form.extraMediaFile) {
        data.append("profileExtraMediaRemove", "true");
      }
      await put("/settings", data);
      window.alert("Profil sekolah berhasil disimpan.");
      load();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan profil sekolah.";
      window.alert(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Profil Sekolah
        </h1>
        <p className="text-xs text-slate-500">
          Kelola judul, deskripsi, dan highlight yang tampil di section Profil
          pada landing page.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            Konten Profil Sekolah
          </p>
          {loading && (
            <p className="text-[11px] text-slate-500">Memuat pengaturan...</p>
          )}
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Judul Profil
              </label>
              <input
                name="profileTitle"
                value={form.profileTitle}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Deskripsi Singkat
              </label>
              <textarea
                name="profileDescription"
                value={form.profileDescription}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Highlight 1
                </label>
                <input
                  name="feature1"
                  value={form.feature1}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Highlight 2
                </label>
                <input
                  name="feature2"
                  value={form.feature2}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Highlight 3
                </label>
                <input
                  name="feature3"
                  value={form.feature3}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Highlight 4
                </label>
                <input
                  name="feature4"
                  value={form.feature4}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Judul Info Tambahan (Kolom 2)
              </label>
              <input
                name="extraTitle"
                value={form.extraTitle}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Konten Info Tambahan (Kolom 2)
              </label>
              <textarea
                name="extraContent"
                value={form.extraContent}
                onChange={handleChange}
                rows={4}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Media Info Tambahan (gambar / video)
              </label>
              <input
                type="file"
                accept="image/*,video/*"
                onChange={handleFileChange}
                className="block w-full text-[11px] text-slate-600"
              />
              {settings?.profile_extra_media_url && !form.extraMediaRemove && (
                <div className="flex items-center justify-between gap-2 mt-1">
                  <p className="text-[10px] text-slate-500 truncate">
                    Media saat ini: {settings.profile_extra_media_url}
                  </p>
                  <button
                    type="button"
                    onClick={handleRemoveMedia}
                    className="text-[10px] text-red-500 hover:underline flex-shrink-0"
                  >
                    Hapus media
                  </button>
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
            >
              {saving ? "Menyimpan..." : "Simpan Profil"}
            </button>
          </form>
        </div>
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            Pratinjau Section Profil
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2 border border-slate-100 rounded-lg px-3 py-3">
              <p className="text-xs font-semibold text-primary">Profil Sekolah</p>
              <h2 className="text-sm font-semibold text-slate-900">
                {form.profileTitle ||
                  "Sekolah Cerdas, Berkarakter, dan Berprestasi."}
              </h2>
              <p className="text-[11px] text-slate-600">
                {form.profileDescription ||
                  "Menyiapkan generasi unggul melalui pembelajaran berbasis teknologi, karakter, dan kolaborasi antara guru, murid, dan orang tua."}
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <span>{form.feature1 || "Kurikulum Terbaru"}</span>
                <span>{form.feature2 || "Fasilitas Digital"}</span>
                <span>{form.feature3 || "Kolaborasi Orang Tua"}</span>
                <span>{form.feature4 || "Prestasi Siswa"}</span>
              </div>
            </div>
            <div className="space-y-2 border border-slate-100 rounded-lg px-3 py-3">
              <p className="text-xs font-semibold text-primary">
                {form.extraTitle || "Info Tambahan"}
              </p>
              <p className="text-[11px] text-slate-600 whitespace-pre-line">
                {form.extraContent || "Konten tambahan akan tampil di kolom kanan."}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Konten di atas akan tampil di section Profil pada halaman depan.
          </p>
        </div>
      </div>
    </div>
  );
}

function AdminKegiatanPage() {
  const { get, post, put, delete: destroy } = useApi();

  const [videoItems, setVideoItems] = useState([]);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoSaving, setVideoSaving] = useState(false);
  const [videoForm, setVideoForm] = useState({
    id: null,
    title: "",
    description: "",
    date: "",
    isPublished: true,
    fileVideo: null,
    fileCover: null
  });

  const [galleryItems, setGalleryItems] = useState([]);
  const [galleryLoading, setGalleryLoading] = useState(false);
  const [gallerySaving, setGallerySaving] = useState(false);
  const [galleryForm, setGalleryForm] = useState({
    id: null,
    title: "",
    description: "",
    sortOrder: "",
    isPublished: true,
    file: null
  });

  function loadVideos() {
    setVideoLoading(true);
    get("/activities")
      .then((res) => setVideoItems(res.data || []))
      .finally(() => setVideoLoading(false));
  }

  function loadGallery() {
    setGalleryLoading(true);
    get("/activity-gallery")
      .then((res) => setGalleryItems(res.data || []))
      .finally(() => setGalleryLoading(false));
  }

  useEffect(() => {
    loadVideos();
    loadGallery();
  }, []);

  function handleVideoChange(e) {
    const { name, value, type, checked, files } = e.target;
    if (type === "checkbox") {
      setVideoForm((f) => ({ ...f, [name]: checked }));
    } else if (type === "file") {
      const file = files[0] || null;
      if (name === "video") {
        setVideoForm((f) => ({ ...f, fileVideo: file }));
      } else if (name === "cover") {
        setVideoForm((f) => ({ ...f, fileCover: file }));
      }
    } else {
      setVideoForm((f) => ({ ...f, [name]: value }));
    }
  }

  function handleGalleryChange(e) {
    const { name, value, type, checked, files } = e.target;
    if (type === "checkbox") {
      setGalleryForm((f) => ({ ...f, [name]: checked }));
    } else if (type === "file") {
      setGalleryForm((f) => ({ ...f, file: files[0] || null }));
    } else {
      setGalleryForm((f) => ({ ...f, [name]: value }));
    }
  }

  function resetVideoForm() {
    setVideoForm({
      id: null,
      title: "",
      description: "",
      date: "",
      isPublished: true,
      fileVideo: null,
      fileCover: null
    });
  }

  function resetGalleryForm() {
    setGalleryForm({
      id: null,
      title: "",
      description: "",
      sortOrder: "",
      isPublished: true,
      file: null
    });
  }

  async function handleVideoSubmit(e) {
    e.preventDefault();
    setVideoSaving(true);
    try {
      const data = new FormData();
      data.append("title", videoForm.title);
      data.append("description", videoForm.description);
      data.append("date", videoForm.date);
      data.append("isPublished", videoForm.isPublished ? "1" : "0");
      if (videoForm.fileVideo) {
        data.append("video", videoForm.fileVideo);
      }
      if (videoForm.fileCover) {
        data.append("cover", videoForm.fileCover);
      }

      if (videoForm.id) {
        await put(`/activities/${videoForm.id}`, data);
        window.alert("Video kegiatan berhasil diperbarui.");
      } else {
        await post("/activities", data);
        window.alert("Video kegiatan berhasil ditambahkan.");
      }
      resetVideoForm();
      loadVideos();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan video kegiatan.";
      window.alert(message);
    } finally {
      setVideoSaving(false);
    }
  }

  async function handleGallerySubmit(e) {
    e.preventDefault();
    setGallerySaving(true);
    try {
      const data = new FormData();
      data.append("title", galleryForm.title);
      data.append("description", galleryForm.description);
      if (galleryForm.sortOrder !== "") {
        data.append("sortOrder", galleryForm.sortOrder);
      }
      data.append("isPublished", galleryForm.isPublished ? "1" : "0");
      if (galleryForm.file) {
        data.append("image", galleryForm.file);
      }

      if (galleryForm.id) {
        await put(`/activity-gallery/${galleryForm.id}`, data);
        window.alert("Foto galeri berhasil diperbarui.");
      } else {
        await post("/activity-gallery", data);
        window.alert("Foto galeri berhasil ditambahkan.");
      }
      resetGalleryForm();
      loadGallery();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan foto galeri.";
      window.alert(message);
    } finally {
      setGallerySaving(false);
    }
  }

  function handleVideoEdit(item) {
    setVideoForm({
      id: item.id,
      title: item.title || "",
      description: item.description || "",
      date: item.date ? String(item.date).slice(0, 10) : "",
      isPublished: item.is_published === 1,
      fileVideo: null,
      fileCover: null
    });
  }

  function handleGalleryEdit(item) {
    setGalleryForm({
      id: item.id,
      title: item.title || "",
      description: item.description || "",
      sortOrder: item.sort_order ?? "",
      isPublished: item.is_published === 1,
      file: null
    });
  }

  async function handleVideoDelete(id) {
    const ok = window.confirm("Hapus video kegiatan ini?");
    if (!ok) return;
    try {
      await destroy(`/activities/${id}`);
      window.alert("Video kegiatan berhasil dihapus.");
      loadVideos();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menghapus video kegiatan.";
      window.alert(message);
    }
  }

  async function handleGalleryDelete(id) {
    const ok = window.confirm("Hapus foto galeri ini?");
    if (!ok) return;
    try {
      await destroy(`/activity-gallery/${id}`);
      window.alert("Foto galeri berhasil dihapus.");
      loadGallery();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menghapus foto galeri.";
      window.alert(message);
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Kegiatan Sekolah
        </h1>
        <p className="text-xs text-slate-500">
          Kelola video dokumentasi dan galeri foto yang tampil di landing page.
        </p>
      </div>

      <div className="space-y-4">
        <p className="text-xs font-semibold text-slate-900">
          Video Dokumentasi
        </p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
            <p className="font-semibold text-slate-900 mb-1">Daftar Video</p>
            {videoLoading && (
              <p className="text-[11px] text-slate-500">Memuat data...</p>
            )}
            {!videoLoading && videoItems.length === 0 && (
              <p className="text-[11px] text-slate-500">
                Belum ada video. Tambahkan video kegiatan.
              </p>
            )}
            <div className="space-y-2 max-h-64 overflow-auto">
              {videoItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-100 px-2 py-2 flex items-start gap-2"
                >
                  <div className="h-10 w-16 rounded bg-slate-200 overflow-hidden flex-shrink-0">
                    {(item.cover_url || item.image_url) && (
                      <img
                        src={
                          (item.cover_url || item.image_url).startsWith("http")
                            ? (item.cover_url || item.image_url)
                            : `${API_BASE}/${String(item.cover_url || item.image_url).replace(/^\/+/, "")}`
                        }
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-slate-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {item.description}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {item.date && String(item.date).slice(0, 10)}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {item.is_published ? "Publik" : "Draft"}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleVideoEdit(item)}
                        className="text-[10px] text-primary hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVideoDelete(item.id)}
                        className="text-[10px] text-red-500 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
            <p className="font-semibold text-slate-900 mb-1">
              {videoForm.id ? "Edit Video" : "Tambah Video"}
            </p>
            <form onSubmit={handleVideoSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Judul</label>
                <input
                  name="title"
                  value={videoForm.title}
                  onChange={handleVideoChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Deskripsi</label>
                <textarea
                  name="description"
                  value={videoForm.description}
                  onChange={handleVideoChange}
                  rows={3}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Tanggal</label>
                <input
                  type="date"
                  name="date"
                  value={videoForm.date}
                  onChange={handleVideoChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="isPublishedVideo"
                  name="isPublished"
                  type="checkbox"
                  checked={videoForm.isPublished}
                  onChange={handleVideoChange}
                  className="h-3 w-3 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <label
                  htmlFor="isPublishedVideo"
                  className="text-[11px] text-slate-600"
                >
                  Tampilkan di landing page
                </label>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                File Video (mp4)
                </label>
                <input
                  type="file"
                name="video"
                  accept="video/*"
                  onChange={handleVideoChange}
                  className="block w-full text-[11px] text-slate-600"
                />
              {videoForm.id && (
                <p className="text-[10px] text-slate-500">
                  Kosongkan jika tidak ingin mengubah video.
                </p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Cover Image (jpg/png)
              </label>
              <input
                type="file"
                name="cover"
                accept="image/*"
                onChange={handleVideoChange}
                className="block w-full text-[11px] text-slate-600"
              />
              {videoForm.id && (
                <p className="text-[10px] text-slate-500">
                  Kosongkan jika tidak ingin mengubah cover.
                </p>
              )}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={videoSaving}
                  className="inline-flex items-center rounded-lg bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
                >
                  {videoSaving
                    ? "Menyimpan..."
                    : videoForm.id
                    ? "Simpan Perubahan"
                    : "Tambah"}
                </button>
                {videoForm.id && (
                  <button
                    type="button"
                    onClick={resetVideoForm}
                    className="text-[11px] text-slate-500 hover:text-slate-700"
                  >
                    Batal edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-xs font-semibold text-slate-900">Galeri Foto</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
            <p className="font-semibold text-slate-900 mb-1">
              Daftar Foto Galeri
            </p>
            {galleryLoading && (
              <p className="text-[11px] text-slate-500">Memuat data...</p>
            )}
            {!galleryLoading && galleryItems.length === 0 && (
              <p className="text-[11px] text-slate-500">
                Belum ada foto galeri. Tambahkan foto kegiatan.
              </p>
            )}
            <div className="space-y-2 max-h-64 overflow-auto">
              {galleryItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-100 px-2 py-2 flex items-start gap-2"
                >
                  <div className="h-10 w-10 rounded bg-slate-200 overflow-hidden flex-shrink-0">
                    {item.image_url && (
                      <img
                        src={resolveImageUrl(item.image_url)}
                        alt={item.title}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-slate-900 truncate">
                      {item.title || "Tanpa judul"}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      {item.is_published ? "Publik" : "Draft"}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleGalleryEdit(item)}
                        className="text-[10px] text-primary hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleGalleryDelete(item.id)}
                        className="text-[10px] text-red-500 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
            <p className="font-semibold text-slate-900 mb-1">
              {galleryForm.id ? "Edit Foto Galeri" : "Tambah Foto Galeri"}
            </p>
            <form onSubmit={handleGallerySubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Judul</label>
                <input
                  name="title"
                  value={galleryForm.title}
                  onChange={handleGalleryChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Deskripsi</label>
                <textarea
                  name="description"
                  value={galleryForm.description}
                  onChange={handleGalleryChange}
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Urutan</label>
                <input
                  type="number"
                  name="sortOrder"
                  value={galleryForm.sortOrder}
                  onChange={handleGalleryChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="0"
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  id="isPublishedGallery"
                  name="isPublished"
                  type="checkbox"
                  checked={galleryForm.isPublished}
                  onChange={handleGalleryChange}
                  className="h-3 w-3 rounded border-slate-300 text-primary focus:ring-primary"
                />
                <label
                  htmlFor="isPublishedGallery"
                  className="text-[11px] text-slate-600"
                >
                  Tampilkan di galeri
                </label>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Gambar (jpg/png)
                </label>
                <input
                  type="file"
                  name="file"
                  accept="image/*"
                  onChange={handleGalleryChange}
                  className="block w-full text-[11px] text-slate-600"
                />
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={gallerySaving}
                  className="inline-flex items-center rounded-lg bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
                >
                  {gallerySaving
                    ? "Menyimpan..."
                    : galleryForm.id
                    ? "Simpan Perubahan"
                    : "Tambah"}
                </button>
                {galleryForm.id && (
                  <button
                    type="button"
                    onClick={resetGalleryForm}
                    className="text-[11px] text-slate-500 hover:text-slate-700"
                  >
                    Batal edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminGuruStaffPage() {
  const { get, post, put, delete: destroy } = useApi();
  const [teachers, setTeachers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [users, setUsers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(false);
  const [loadingStaff, setLoadingStaff] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [savingTeacher, setSavingTeacher] = useState(false);
  const [savingStaff, setSavingStaff] = useState(false);
  const [teacherForm, setTeacherForm] = useState({
    id: null,
    userId: "",
    fullName: "",
    nickName: "",
    employeeNumber: "",
    birthPlace: "",
    birthDate: "",
    gender: "",
    religion: "",
    specialization: "",
    nationality: "",
    hobbies: "",
    lastSchool: "",
    achievements: "",
    address: "",
    phoneNumber: "",
    filePhoto: null
  });
  const [staffForm, setStaffForm] = useState({
    id: null,
    name: "",
    position: "",
    sortOrder: "",
    filePhoto: null
  });

  function loadTeachers() {
    setLoadingTeachers(true);
    get("/teachers")
      .then((res) => setTeachers(res.data || []))
      .finally(() => setLoadingTeachers(false));
  }

  function loadStaff() {
    setLoadingStaff(true);
    get("/staff")
      .then((res) => setStaff(res.data || []))
      .finally(() => setLoadingStaff(false));
  }

  function loadUsers() {
    setLoadingUsers(true);
    get("/users")
      .then((res) => setUsers(res.data || []))
      .finally(() => setLoadingUsers(false));
  }

  useEffect(() => {
    loadTeachers();
    loadStaff();
    loadUsers();
  }, []);

  const guruUsers = users.filter((u) => u.role === "Guru");

  function handleTeacherChange(e) {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      const file = files[0] || null;
      setTeacherForm((f) => ({ ...f, filePhoto: file }));
    } else {
      setTeacherForm((f) => ({ ...f, [name]: value }));
    }
  }

  function handleStaffChange(e) {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      const file = files[0] || null;
      setStaffForm((f) => ({ ...f, filePhoto: file }));
    } else {
      setStaffForm((f) => ({ ...f, [name]: value }));
    }
  }

  function resetTeacherForm() {
    setTeacherForm({
      id: null,
      userId: "",
      fullName: "",
      specialization: "",
      nationality: "",
      hobbies: "",
      lastSchool: "",
      achievements: "",
      address: "",
      phoneNumber: "",
      filePhoto: null
    });
  }

  function resetStaffForm() {
    setStaffForm({
      id: null,
      name: "",
      position: "",
      sortOrder: "",
      filePhoto: null
    });
  }

  async function handleTeacherSubmit(e) {
    e.preventDefault();
    if (!teacherForm.id && !teacherForm.userId) {
      window.alert("Pilih akun guru terlebih dahulu.");
      return;
    }
    setSavingTeacher(true);
    try {
      const data = new FormData();
      if (!teacherForm.id) {
        data.append("userId", teacherForm.userId);
      }
      data.append("fullName", teacherForm.fullName);
      if (teacherForm.nickName !== "") data.append("nickName", teacherForm.nickName);
      if (teacherForm.employeeNumber !== "") data.append("employeeNumber", teacherForm.employeeNumber);
      if (teacherForm.birthPlace !== "") data.append("birthPlace", teacherForm.birthPlace);
      if (teacherForm.birthDate !== "") data.append("birthDate", teacherForm.birthDate);
      if (teacherForm.gender !== "") data.append("gender", teacherForm.gender);
      if (teacherForm.religion !== "") data.append("religion", teacherForm.religion);
      data.append("specialization", teacherForm.specialization);
      if (teacherForm.nationality !== "") data.append("nationality", teacherForm.nationality);
      if (teacherForm.hobbies !== "") data.append("hobbies", teacherForm.hobbies);
      if (teacherForm.lastSchool !== "") data.append("lastSchool", teacherForm.lastSchool);
      if (teacherForm.achievements !== "") data.append("achievements", teacherForm.achievements);
      if (teacherForm.address !== "") data.append("address", teacherForm.address);
      if (teacherForm.phoneNumber !== "") data.append("phoneNumber", teacherForm.phoneNumber);
      if (teacherForm.filePhoto) {
        data.append("photo", teacherForm.filePhoto);
      }

      if (teacherForm.id) {
        await put(`/teachers/${teacherForm.id}`, data);
        window.alert("Profil guru berhasil diperbarui.");
      } else {
        await post("/teachers", data);
        window.alert("Profil guru baru berhasil ditambahkan.");
      }
      resetTeacherForm();
      loadTeachers();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan profil guru.";
      window.alert(message);
      console.error("Failed to save teacher profile:", err);
    } finally {
      setSavingTeacher(false);
    }
  }

  async function handleStaffSubmit(e) {
    e.preventDefault();
    setSavingStaff(true);
    try {
      const data = new FormData();
      data.append("name", staffForm.name);
      data.append("position", staffForm.position);
      if (staffForm.sortOrder !== "") {
        data.append("sortOrder", staffForm.sortOrder);
      }
      if (staffForm.filePhoto) {
        data.append("photo", staffForm.filePhoto);
      }

      if (staffForm.id) {
        await put(`/staff/${staffForm.id}`, data);
        window.alert("Data staff berhasil diperbarui.");
      } else {
        await post("/staff", data);
        window.alert("Data staff baru berhasil ditambahkan.");
      }
      resetStaffForm();
      loadStaff();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan data staff.";
      window.alert(message);
    } finally {
      setSavingStaff(false);
    }
  }

  function handleTeacherEdit(item) {
    setTeacherForm({
      id: item.id,
      userId: String(item.user_id),
      fullName: item.full_name || "",
      nickName: item.nick_name || "",
      employeeNumber: item.employee_number || "",
      birthPlace: item.birth_place || "",
      birthDate: item.birth_date ? String(item.birth_date).slice(0, 10) : "",
      gender: item.gender || "",
      religion: item.religion || "",
      specialization: item.specialization || "",
      nationality: item.nationality || "",
      hobbies: item.hobbies || "",
      lastSchool: item.last_school || "",
      achievements: item.achievements || "",
      address: item.address || "",
      phoneNumber: item.phone_number || "",
      filePhoto: null
    });
  }

  function handleStaffEdit(item) {
    setStaffForm({
      id: item.id,
      name: item.name || "",
      position: item.position || "",
      sortOrder:
        typeof item.sort_order === "number" ? String(item.sort_order) : "",
      filePhoto: null
    });
  }

  async function handleTeacherDelete(id) {
    const ok = window.confirm("Hapus profil guru ini?");
    if (!ok) return;
    await destroy(`/teachers/${id}`);
    loadTeachers();
  }

  async function handleStaffDelete(id) {
    const ok = window.confirm("Hapus data staff ini?");
    if (!ok) return;
    await destroy(`/staff/${id}`);
    loadStaff();
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Guru dan Staff
        </h1>
        <p className="text-xs text-slate-500">
          Kelola profil guru dan staff yang akan ditampilkan di landing page.
        </p>
      </div>

      <div className="space-y-4">
        <p className="text-xs font-semibold text-slate-900">Guru</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
            <p className="font-semibold text-slate-900 mb-1">
              Daftar Guru Terdaftar
            </p>
            {(loadingTeachers || loadingUsers) && (
              <p className="text-[11px] text-slate-500">Memuat data...</p>
            )}
            {!loadingTeachers && teachers.length === 0 && (
              <p className="text-[11px] text-slate-500">
                Belum ada profil guru. Tambahkan dari form di samping.
              </p>
            )}
            <div className="space-y-2 max-h-72 overflow-auto">
              {teachers.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-lg border border-slate-100 px-2 py-2"
                >
                  <div className="h-10 w-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0">
                    {item.photo_url && (
                      <img
                        src={resolveImageUrl(item.photo_url)}
                        alt={item.full_name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-slate-900 truncate">
                      {item.full_name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {item.specialization}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {item.email}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <button
                      type="button"
                      onClick={() => handleTeacherEdit(item)}
                      className="text-[10px] text-primary hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTeacherDelete(item.id)}
                      className="text-[10px] text-red-500 hover:underline"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
            <p className="font-semibold text-slate-900 mb-1">
              {teacherForm.id ? "Edit Profil Guru" : "Tambah Profil Guru"}
            </p>
            <form onSubmit={handleTeacherSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Akun Guru
                </label>
                <select
                  name="userId"
                  value={teacherForm.userId}
                  onChange={handleTeacherChange}
                  disabled={Boolean(teacherForm.id)}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required={!teacherForm.id}
                >
                  <option value="">Pilih akun guru...</option>
                  {guruUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2 md:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">
                    Nama Lengkap
                  </label>
                  <input
                    name="fullName"
                    value={teacherForm.fullName}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">
                    Nama Panggilan
                  </label>
                  <input
                    name="nickName"
                    value={teacherForm.nickName}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">
                    Nomor Induk Pegawai
                  </label>
                  <input
                    name="employeeNumber"
                    value={teacherForm.employeeNumber}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
              </div>
              <div className="grid gap-2 md:grid-cols-3">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Tempat Lahir</label>
                  <input
                    name="birthPlace"
                    value={teacherForm.birthPlace}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Tanggal Lahir</label>
                  <input
                    type="date"
                    name="birthDate"
                    value={teacherForm.birthDate}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Jenis Kelamin</label>
                  <select
                    name="gender"
                    value={teacherForm.gender}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  >
                    <option value="">Pilih</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Agama</label>
                  <input
                    name="religion"
                    value={teacherForm.religion}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">
                    Spesialisasi
                  </label>
                  <input
                    name="specialization"
                    value={teacherForm.specialization}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Misal: Matematika"
                  />
                </div>
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Kewarganegaraan</label>
                  <input
                    name="nationality"
                    value={teacherForm.nationality}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Indonesia"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Hobi</label>
                  <input
                    name="hobbies"
                    value={teacherForm.hobbies}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Membaca, Olahraga"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Sekolah Terakhir</label>
                  <input
                    name="lastSchool"
                    value={teacherForm.lastSchool}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="S1 Pendidikan ..."
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[11px] text-slate-600">Prestasi</label>
                  <input
                    name="achievements"
                    value={teacherForm.achievements}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Daftar prestasi"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[11px] text-slate-600">Alamat</label>
                  <input
                    name="address"
                    value={teacherForm.address}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="Alamat domisili"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[11px] text-slate-600">No. Handphone</label>
                  <input
                    name="phoneNumber"
                    value={teacherForm.phoneNumber}
                    onChange={handleTeacherChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                    placeholder="08xxxxxxx"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Foto Profil (opsional)
                </label>
                <input
                  type="file"
                  name="photo"
                  accept="image/*"
                  onChange={handleTeacherChange}
                  className="block w-full text-[11px] text-slate-600"
                />
                {teacherForm.id && (
                  <p className="text-[10px] text-slate-500">
                    Kosongkan jika tidak ingin mengubah foto.
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingTeacher}
                  className="inline-flex items-center rounded-lg bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
                >
                  {savingTeacher
                    ? "Menyimpan..."
                    : teacherForm.id
                    ? "Simpan Perubahan"
                    : "Tambah"}
                </button>
                {teacherForm.id && (
                  <button
                    type="button"
                    onClick={resetTeacherForm}
                    className="text-[11px] text-slate-500 hover:text-slate-700"
                  >
                    Batal edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <p className="text-xs font-semibold text-slate-900">Staff</p>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
            <p className="font-semibold text-slate-900 mb-1">
              Daftar Staff
            </p>
            {loadingStaff && (
              <p className="text-[11px] text-slate-500">Memuat data...</p>
            )}
            {!loadingStaff && staff.length === 0 && (
              <p className="text-[11px] text-slate-500">
                Belum ada data staff. Tambahkan dari form di samping.
              </p>
            )}
            <div className="space-y-2 max-h-72 overflow-auto">
              {staff.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 rounded-lg border border-slate-100 px-2 py-2"
                >
                  <div className="h-10 w-10 rounded-full bg-slate-200 overflow-hidden flex-shrink-0">
                    {item.photo_url && (
                      <img
                        src={resolveImageUrl(item.photo_url)}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-slate-900 truncate">
                      {item.name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {item.position}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                      Urutan: {item.sort_order}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleStaffEdit(item)}
                        className="text-[10px] text-primary hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStaffDelete(item.id)}
                        className="text-[10px] text-red-500 hover:underline"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
            <p className="font-semibold text-slate-900 mb-1">
              {staffForm.id ? "Edit Staff" : "Tambah Staff"}
            </p>
            <form onSubmit={handleStaffSubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Nama</label>
                <input
                  name="name"
                  value={staffForm.name}
                  onChange={handleStaffChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Jabatan</label>
                <input
                  name="position"
                  value={staffForm.position}
                  onChange={handleStaffChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Urutan</label>
                <input
                  type="number"
                  name="sortOrder"
                  value={staffForm.sortOrder}
                  onChange={handleStaffChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="0"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Foto (opsional)
                </label>
                <input
                  type="file"
                  name="photo"
                  accept="image/*"
                  onChange={handleStaffChange}
                  className="block w-full text-[11px] text-slate-600"
                />
                {staffForm.id && (
                  <p className="text-[10px] text-slate-500">
                    Kosongkan jika tidak ingin mengubah foto.
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="submit"
                  disabled={savingStaff}
                  className="inline-flex items-center rounded-lg bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
                >
                  {savingStaff
                    ? "Menyimpan..."
                    : staffForm.id
                    ? "Simpan Perubahan"
                    : "Tambah"}
                </button>
                {staffForm.id && (
                  <button
                    type="button"
                    onClick={resetStaffForm}
                    className="text-[11px] text-slate-500 hover:text-slate-700"
                  >
                    Batal edit
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminUsersPage() {
  const { get, post, put, delete: destroy } = useApi();
  const [users, setUsers] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachersSmall, setTeachersSmall] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
   const [activeTab, setActiveTab] = useState("Admin");
   const [showCreateForm, setShowCreateForm] = useState(false);
   const [showStudentProfile, setShowStudentProfile] = useState(false);
   const [showTeacherProfile, setShowTeacherProfile] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    roleId: "2",
    classId: ""
  });
  const [studentProfile, setStudentProfile] = useState({
    userId: "",
    fullName: "",
    nickName: "",
    studentNumber: "",
    birthPlace: "",
    birthDate: "",
    gender: "",
    religion: "",
    childOrder: "",
    parentName: "",
    parentAddress: "",
    parentPhone: "",
    classId: ""
  });
  const [teacherProfile, setTeacherProfile] = useState({
    userId: "",
    teacherId: null,
    fullName: "",
    nickName: "",
    employeeNumber: "",
    birthPlace: "",
    birthDate: "",
    gender: "",
    religion: "",
    phoneNumber: "",
    address: ""
  });
  const [importFile, setImportFile] = useState(null);
  const [importing, setImporting] = useState(false);

  function loadUsers() {
    setLoading(true);
    get("/users")
      .then((res) => setUsers(res.data || []))
      .finally(() => setLoading(false));
  }

  function loadClasses() {
    get("/classes")
      .then((res) => setClasses(res.data || []))
      .catch(() => {});
  }

  useEffect(() => {
    loadUsers();
    loadClasses();
    get("/students")
      .then((res) => setStudents(res.data || []))
      .catch(() => {});
    get("/teachers")
      .then((res) => setTeachersSmall(res.data || []))
      .catch(() => {});
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function resetForm() {
    setForm({
      name: "",
      email: "",
      password: "",
      roleId: "2",
      classId: ""
    });
  }

  function resolveStudentProfile(userId) {
    return students.find((s) => s.user_id === userId) || null;
  }
  function resolveTeacherProfile(userId) {
    return teachersSmall.find((t) => t.user_id === userId) || null;
  }

  function handleStudentProfileEdit(user) {
    const prof = resolveStudentProfile(user.id);
    setStudentProfile({
      userId: user.id,
      fullName: prof?.full_name || user.name || "",
      nickName: prof?.nick_name || "",
      studentNumber: prof?.student_number || "",
      birthPlace: prof?.birth_place || "",
      birthDate: prof?.birth_date ? String(prof.birth_date).slice(0, 10) : "",
      gender: prof?.gender || "",
      religion: prof?.religion || "",
      childOrder:
        typeof prof?.child_order === "number" ? String(prof.child_order) : "",
      parentName: prof?.parent_name || "",
      parentAddress: prof?.parent_address || "",
      parentPhone: prof?.parent_phone || "",
      classId: user.class_id ? String(user.class_id) : ""
    });
    setShowStudentProfile(true);
    setActiveTab("Murid");
  }

  function handleStudentProfileChange(e) {
    const { name, value } = e.target;
    setStudentProfile((f) => ({ ...f, [name]: value }));
  }
  function handleTeacherProfileChange(e) {
    const { name, value } = e.target;
    setTeacherProfile((f) => ({ ...f, [name]: value }));
  }

  function handleImportFileChange(e) {
    const { files } = e.target;
    setImportFile(files && files[0] ? files[0] : null);
  }

  async function handleImportSubmit(e) {
    e.preventDefault();
    if (!importFile) {
      window.alert("Pilih file Excel terlebih dahulu.");
      return;
    }
    setImporting(true);
    try {
      const fd = new FormData();
      fd.append("file", importFile);
      const res = await post("/users/import", fd, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      const { created = 0, skipped = 0, errors = [] } = res.data || {};
      const details =
        errors && errors.length > 0
          ? "\nDetail:\n" +
            errors
              .slice(0, 10)
              .map((e) => `Baris ${e.row}: ${e.message}`)
              .join("\n")
          : "";
      window.alert(
        `Impor selesai.\nBerhasil: ${created}\nDilewati: ${skipped}${details}`
      );
      setImportFile(null);
      loadUsers();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal mengimpor user dari Excel.";
      window.alert(message);
    } finally {
      setImporting(false);
    }
  }

  async function handleStudentProfileSubmit(e) {
    e.preventDefault();
    if (!studentProfile.userId) {
      window.alert("Pilih murid terlebih dahulu.");
      return;
    }
    setSaving(true);
    try {
      await post("/students", {
        userId: studentProfile.userId,
        fullName: studentProfile.fullName,
        nickName: studentProfile.nickName,
        studentNumber: studentProfile.studentNumber,
        birthPlace: studentProfile.birthPlace,
        birthDate: studentProfile.birthDate,
        gender: studentProfile.gender,
        religion: studentProfile.religion,
        childOrder: studentProfile.childOrder,
        parentName: studentProfile.parentName,
        parentAddress: studentProfile.parentAddress,
        parentPhone: studentProfile.parentPhone,
        classId: studentProfile.classId
      });
      const res = await get("/students");
      setStudents(res.data || []);
      window.alert("Profil murid tersimpan.");
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Gagal menyimpan profil murid.";
      window.alert(msg);
    } finally {
      setSaving(false);
    }
  }

  function handleTeacherProfileEdit(user) {
    const tp = resolveTeacherProfile(user.id);
    setTeacherProfile({
      userId: user.id,
      teacherId: tp?.id || null,
      fullName: tp?.full_name || user.name || "",
      nickName: tp?.nick_name || "",
      employeeNumber: tp?.employee_number || "",
      birthPlace: tp?.birth_place || "",
      birthDate: tp?.birth_date ? String(tp.birth_date).slice(0, 10) : "",
      gender: tp?.gender || "",
      religion: tp?.religion || "",
      phoneNumber: tp?.phone_number || "",
      address: tp?.address || ""
    });
    setShowTeacherProfile(true);
    setActiveTab("Guru");
  }

  function handleStudentProfileCancel() {
    setShowStudentProfile(false);
    setStudentProfile({
      userId: "",
      fullName: "",
      nickName: "",
      studentNumber: "",
      birthPlace: "",
      birthDate: "",
      gender: "",
      religion: "",
      childOrder: "",
      parentName: "",
      parentAddress: "",
      parentPhone: "",
      classId: ""
    });
  }

  function handleTeacherProfileCancel() {
    setShowTeacherProfile(false);
    setTeacherProfile({
      userId: "",
      teacherId: null,
      fullName: "",
      nickName: "",
      employeeNumber: "",
      birthPlace: "",
      birthDate: "",
      gender: "",
      religion: "",
      phoneNumber: "",
      address: ""
    });
  }

  async function handleTeacherProfileSubmit(e) {
    e.preventDefault();
    if (!teacherProfile.userId) {
      window.alert("Pilih guru terlebih dahulu.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        fullName: teacherProfile.fullName,
        nickName: teacherProfile.nickName,
        employeeNumber: teacherProfile.employeeNumber,
        birthPlace: teacherProfile.birthPlace,
        birthDate: teacherProfile.birthDate,
        gender: teacherProfile.gender,
        religion: teacherProfile.religion,
        phoneNumber: teacherProfile.phoneNumber,
        address: teacherProfile.address
      };
      if (teacherProfile.teacherId) {
        await put(`/teachers/${teacherProfile.teacherId}`, payload);
      } else {
        await post("/teachers", { userId: teacherProfile.userId, ...payload });
      }
      const res = await get("/teachers");
      setTeachersSmall(res.data || []);
      window.alert("Profil guru tersimpan.");
    } catch (err) {
      const msg =
        err?.response?.data?.message || "Gagal menyimpan profil guru.";
      window.alert(msg);
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name || !form.email || !form.password || !form.roleId) {
      window.alert("Nama, email, password, dan role wajib diisi.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        roleId: Number(form.roleId),
        classId: form.classId ? Number(form.classId) : null
      };
      await post("/users", payload);
      resetForm();
      loadUsers();
      window.alert("User baru berhasil dibuat.");
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal membuat user baru.";
      window.alert(message);
      console.error("Failed to create user:", err);
    } finally {
      setSaving(false);
    }
  }

  function handleCreateUserClick() {
    resetForm();
    setShowCreateForm(true);
  }

  function handleCreateUserCancel() {
    resetForm();
    setShowCreateForm(false);
  }

  async function handleDelete(id) {
    const ok = window.confirm("Hapus user ini? Tindakan tidak dapat dibatalkan.");
    if (!ok) return;
    try {
      await destroy(`/users/${id}`);
      window.alert("User berhasil dihapus.");
      loadUsers();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menghapus user.";
      window.alert(message);
    }
  }

  function resolveRoleLabel(role) {
    if (role === "Admin") return "Admin";
    if (role === "Guru") return "Guru";
    if (role === "Murid") return "Murid";
    return role || "-";
  }

  function resolveClassName(classId) {
    if (!classId) return "-";
    const found = classes.find((c) => c.id === classId);
    return found ? found.name : `ID ${classId}`;
  }

  async function handleToggleActive(user) {
    const next = !user.is_active;
    try {
      await put(`/users/${user.id}/active`, { isActive: next });
      loadUsers();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal mengubah status aktif user.";
      window.alert(message);
    }
  }

  const adminUsers = users.filter((u) => u.role === "Admin");
  const guruUsers = users.filter((u) => u.role === "Guru");
  const muridUsers = users.filter((u) => u.role === "Murid");

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          User Management
        </h1>
        <p className="text-xs text-slate-500">
          Kelola akun Admin, Guru, dan Murid untuk sistem e-learning.
        </p>
      </div>
      <div className="rounded-xl bg-white border border-slate-100 p-3 text-xs space-y-3">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-2">
          <div className="flex gap-2">
            {["Admin", "Guru", "Murid"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={[
                  "px-3 py-1.5 text-[11px] rounded-full border",
                  activeTab === tab
                    ? "border-primary bg-primary text-white"
                    : "border-slate-200 bg-slate-50 text-slate-700"
                ].join(" ")}
              >
                {tab}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCreateUserClick}
              className="inline-flex items-center rounded-full bg-primary px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90"
            >
              Tambah User
            </button>
            <form onSubmit={handleImportSubmit} className="flex items-center gap-2">
              <label className="inline-flex items-center gap-2 text-[11px] text-slate-600">
                <span>Impor Excel</span>
                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleImportFileChange}
                  className="text-[10px]"
                />
              </label>
              <button
                type="submit"
                disabled={importing || !importFile}
                className="inline-flex items-center rounded-full border border-primary px-3 py-1.5 text-[11px] font-semibold text-primary hover:bg-primary/5 disabled:opacity-60"
              >
                {importing ? "Mengimpor..." : "Impor"}
              </button>
            </form>
          </div>
        </div>
        {showCreateForm && (
          <div className="rounded-lg border border-slate-100 bg-slate-50/60 p-3 mb-3">
            <p className="font-semibold text-slate-900 mb-2 text-[11px]">
              Tambah User Baru
            </p>
            <form onSubmit={handleSubmit} className="grid gap-3 md:grid-cols-4 text-[11px]">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Nama</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Nama lengkap"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="email@sekolah.sch.id"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Password</label>
                <input
                  type="password"
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Minimal 6 karakter"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Role</label>
                <select
                  name="roleId"
                  value={form.roleId}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="1">Admin</option>
                  <option value="2">Guru</option>
                  <option value="3">Murid</option>
                </select>
                <div className="mt-2 space-y-1">
                  <label className="text-[11px] text-slate-600">
                    Kelas (opsional, untuk Murid)
                  </label>
                  <select
                    name="classId"
                    value={form.classId}
                    onChange={handleChange}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  >
                    <option value="">Tidak ada kelas</option>
                    {classes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} {c.grade_level ? `(${c.grade_level})` : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:opacity-60"
                >
                  {saving ? "Menyimpan..." : "Simpan User"}
                </button>
                <button
                  type="button"
                  onClick={handleCreateUserCancel}
                  className="text-[11px] text-slate-500 hover:text-slate-700"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        )}
        <div className="overflow-auto border border-slate-100 rounded-lg">
          {activeTab === "Admin" && (
            <table className="min-w-full text-[11px]">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    Nama
                  </th>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    Email
                  </th>
                  <th className="px-3 py-2 text-center border-b border-slate-200">
                    Aktif
                  </th>
                  <th className="px-3 py-2 text-center border-b border-slate-200">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {adminUsers.map((u) => (
                  <tr key={u.id} className="odd:bg-white even:bg-slate-50/60">
                    <td className="px-3 py-2 align-top border-b border-slate-100">
                      <div className="font-semibold text-slate-900 truncate">
                        {u.name}
                      </div>
                    </td>
                    <td className="px-3 py-2 align-top border-b border-slate-100">
                      <div className="text-[10px] text-slate-600 truncate">
                        {u.email}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-center align-top border-b border-slate-100">
                      <input
                        type="checkbox"
                        checked={u.is_active !== 0}
                        onChange={() => handleToggleActive(u)}
                      />
                    </td>
                    <td className="px-3 py-2 text-center align-top border-b border-slate-100">
                      <button
                        type="button"
                        onClick={() => handleDelete(u.id)}
                        className="text-[10px] text-red-500 hover:underline"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))}
                {!loading && adminUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-3 text-center text-[11px] text-slate-500"
                    >
                      Belum ada user Admin.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
          {activeTab === "Guru" && (
            <table className="min-w-full text-[11px]">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    Nama
                  </th>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    Email
                  </th>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    NIP
                  </th>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    No HP
                  </th>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    Alamat
                  </th>
                  <th className="px-3 py-2 text-center border-b border-slate-200">
                    Aktif
                  </th>
                  <th className="px-3 py-2 text-center border-b border-slate-200">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {guruUsers.map((u) => {
                  const tp = teachersSmall.find((t) => t.user_id === u.id) || null;
                  const nip = tp?.employee_number || "-";
                  const phone = tp?.phone_number || "-";
                  const address = tp?.address || "-";
                  return (
                    <tr key={u.id} className="odd:bg-white even:bg-slate-50/60">
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        <div className="font-semibold text-slate-900 truncate">
                          {u.name}
                        </div>
                      </td>
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        <div className="text-[10px] text-slate-600 truncate">
                          {u.email}
                        </div>
                      </td>
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        {nip}
                      </td>
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        {phone}
                      </td>
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        {address}
                      </td>
                      <td className="px-3 py-2 text-center align-top border-b border-slate-100">
                        <input
                          type="checkbox"
                          checked={u.is_active !== 0}
                          onChange={() => handleToggleActive(u)}
                        />
                      </td>
                      <td className="px-3 py-2 text-center align-top border-b border-slate-100">
                        <button
                          type="button"
                          onClick={() => handleTeacherProfileEdit(u)}
                          className="text-[10px] text-primary hover:underline mr-2"
                        >
                          Edit Profil
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u.id)}
                          className="text-[10px] text-red-500 hover:underline"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!loading && guruUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-3 py-3 text-center text-[11px] text-slate-500"
                    >
                      Belum ada user Guru.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
          {activeTab === "Murid" && (
            <table className="min-w-full text-[11px]">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    Nama
                  </th>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    Email
                  </th>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    Kelas
                  </th>
                  <th className="px-3 py-2 text-left border-b border-slate-200">
                    NIS
                  </th>
                  <th className="px-3 py-2 text-center border-b border-slate-200">
                    Aktif
                  </th>
                  <th className="px-3 py-2 text-center border-b border-slate-200">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {muridUsers.map((u) => {
                  const sp = students.find((s) => s.user_id === u.id) || null;
                  const nis = sp?.student_number || "-";
                  return (
                    <tr key={u.id} className="odd:bg-white even:bg-slate-50/60">
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        <div className="font-semibold text-slate-900 truncate">
                          {u.name}
                        </div>
                      </td>
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        <div className="text-[10px] text-slate-600 truncate">
                          {u.email}
                        </div>
                      </td>
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        {resolveClassName(u.class_id)}
                      </td>
                      <td className="px-3 py-2 align-top border-b border-slate-100">
                        {nis}
                      </td>
                      <td className="px-3 py-2 text-center align-top border-b border-slate-100">
                        <input
                          type="checkbox"
                          checked={u.is_active !== 0}
                          onChange={() => handleToggleActive(u)}
                        />
                      </td>
                      <td className="px-3 py-2 text-center align-top border-b border-slate-100">
                        <button
                          type="button"
                          onClick={() => handleStudentProfileEdit(u)}
                          className="text-[10px] text-primary hover:underline mr-2"
                        >
                          Edit Profil
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(u.id)}
                          className="text-[10px] text-red-500 hover:underline"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {!loading && muridUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-3 py-3 text-center text-[11px] text-slate-500"
                    >
                      Belum ada user Murid.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
          {loading && (
            <div className="px-3 py-2 text-[11px] text-slate-500">
              Memuat data...
            </div>
          )}
        </div>
      </div>
      {showStudentProfile && (
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3 mt-4">
        <p className="font-semibold text-slate-900 mb-1">
          Profil Identitas Murid
        </p>
        <p className="text-[11px] text-slate-500">
          Data ini menjadi acuan utama identitas murid di sistem.
        </p>
        <form onSubmit={handleStudentProfileSubmit} className="grid gap-3 md:grid-cols-3">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Nama Lengkap
            </label>
            <input
              name="fullName"
              value={studentProfile.fullName}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Nama Panggilan
            </label>
            <input
              name="nickName"
              value={studentProfile.nickName}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              No Induk Siswa
            </label>
            <input
              name="studentNumber"
              value={studentProfile.studentNumber}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Tempat Lahir
            </label>
            <input
              name="birthPlace"
              value={studentProfile.birthPlace}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Tanggal Lahir
            </label>
            <input
              type="date"
              name="birthDate"
              value={studentProfile.birthDate}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Jenis Kelamin
            </label>
            <select
              name="gender"
              value={studentProfile.gender}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="">Pilih</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Agama
            </label>
            <input
              name="religion"
              value={studentProfile.religion}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Anak ke
            </label>
            <input
              name="childOrder"
              value={studentProfile.childOrder}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Nama Orang Tua/Wali
            </label>
            <input
              name="parentName"
              value={studentProfile.parentName}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              Alamat Orang Tua/Wali
            </label>
            <input
              name="parentAddress"
              value={studentProfile.parentAddress}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">
              No HP Orang Tua/Wali
            </label>
            <input
              name="parentPhone"
              value={studentProfile.parentPhone}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Kelas</label>
            <select
              name="classId"
              value={studentProfile.classId}
              onChange={handleStudentProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="">Tanpa kelas</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center rounded bg-primary px-3 py-1.5 text-white text-[11px] disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan Profil Murid"}
            </button>
            <button
              type="button"
              onClick={handleStudentProfileCancel}
              className="ml-2 text-[11px] text-slate-500 hover:text-slate-700"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
      )}
      {showTeacherProfile && (
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3 mt-4">
        <p className="font-semibold text-slate-900 mb-1">Profil Identitas Guru</p>
        <p className="text-[11px] text-slate-500">
          Lengkapi identitas guru agar sinkron dengan User Management.
        </p>
        <form onSubmit={handleTeacherProfileSubmit} className="grid gap-3 md:grid-cols-3">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Nama Lengkap</label>
            <input
              name="fullName"
              value={teacherProfile.fullName}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Nama Panggilan</label>
            <input
              name="nickName"
              value={teacherProfile.nickName}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Nomor Induk Pegawai</label>
            <input
              name="employeeNumber"
              value={teacherProfile.employeeNumber}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Tempat Lahir</label>
            <input
              name="birthPlace"
              value={teacherProfile.birthPlace}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Tanggal Lahir</label>
            <input
              type="date"
              name="birthDate"
              value={teacherProfile.birthDate}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Jenis Kelamin</label>
            <select
              name="gender"
              value={teacherProfile.gender}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="">Pilih</option>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Agama</label>
            <input
              name="religion"
              value={teacherProfile.religion}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">No HP</label>
            <input
              name="phoneNumber"
              value={teacherProfile.phoneNumber}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Alamat</label>
            <input
              name="address"
              value={teacherProfile.address}
              onChange={handleTeacherProfileChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center rounded bg-primary px-3 py-1.5 text-white text-[11px] disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan Profil Guru"}
            </button>
            <button
              type="button"
              onClick={handleTeacherProfileCancel}
              className="ml-2 text-[11px] text-slate-500 hover:text-slate-700"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
      )}
    </div>
  );
}

function AdminKelasPage() {
  const { get, post, put, delete: destroy } = useApi();
  const [level, setLevel] = useState("SD");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: null,
    name: "",
    description: ""
  });

  function load(selectedLevel) {
    const currentLevel = selectedLevel || level;
    setLoading(true);
    get("/classes", { params: { level: currentLevel } })
      .then((res) => {
        setItems(res.data || []);
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load(level);
  }, [level]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  function resetForm() {
    setForm({
      id: null,
      name: "",
      description: ""
    });
  }

  function handleEdit(item) {
    setForm({
      id: item.id,
      name: item.name || "",
      description: item.description || ""
    });
  }

  async function handleDelete(id) {
    const ok = window.confirm("Hapus kelas ini?");
    if (!ok) return;
    try {
      await destroy(`/classes/${id}`);
      window.alert("Kelas berhasil dihapus.");
      load();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menghapus kelas.";
      window.alert(message);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        gradeLevel: level,
        description: form.description
      };
      if (form.id) {
        await put(`/classes/${form.id}`, payload);
        window.alert("Kelas berhasil diperbarui.");
      } else {
        await post("/classes", payload);
        window.alert("Kelas baru berhasil dibuat.");
      }
      resetForm();
      load();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan kelas.";
      window.alert(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Kelas</h1>
        <p className="text-xs text-slate-500">
          Atur kategori jenjang SD, SMP, SMA dan daftar kelas per jenjang.
        </p>
      </div>
      <div className="flex flex-wrap gap-2 text-xs">
        {["SD", "SMP", "SMA"].map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => setLevel(opt)}
            className={
              "inline-flex items-center rounded-full border px-3 py-1 " +
              (level === opt
                ? "border-primary bg-primary text-white"
                : "border-slate-200 bg-white text-slate-700")
            }
          >
            {opt}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            Daftar Kelas {level}
          </p>
          {loading && (
            <p className="text-[11px] text-slate-500">Memuat data...</p>
          )}
          {!loading && items.length === 0 && (
            <p className="text-[11px] text-slate-500">
              Belum ada kelas untuk jenjang ini.
            </p>
          )}
          <div className="space-y-2 max-h-72 overflow-auto">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 px-2 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-900 truncate">
                    {item.name}
                  </p>
                  {item.description && (
                    <p className="text-[10px] text-slate-500 truncate">
                      {item.description}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleEdit(item)}
                    className="text-[10px] text-primary hover:underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="text-[10px] text-red-500 hover:underline"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            {form.id ? "Edit Kelas" : "Tambah Kelas"} {level}
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Nama Kelas</label>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Misal: 1A, 7A, X IPA 1"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Deskripsi (opsional)
              </label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                placeholder="Keterangan singkat kelas."
              />
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
              {form.id && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-[11px] text-slate-500 hover:underline"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function AdminMapelPage() {
  const { get, post } = useApi();
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [level, setLevel] = useState("SD");
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedSubjectId, setSelectedSubjectId] = useState("");
  const [subjectForm, setSubjectForm] = useState({
    name: "",
    code: "",
    description: ""
  });
  const [materialForm, setMaterialForm] = useState({
    title: "",
    description: "",
    type: "pdf",
    file: null
  });
  const [assignmentForm, setAssignmentForm] = useState({
    title: "",
    description: "",
    type: "essay",
    startDate: "",
    dueDate: "",
    durationMinutes: "",
    file: null
  });
  const [savingSubject, setSavingSubject] = useState(false);
  const [savingMaterial, setSavingMaterial] = useState(false);
  const [savingAssignment, setSavingAssignment] = useState(false);

  function loadSubjects() {
    get("/subjects")
      .then((res) => setSubjects(res.data || []))
      .catch(() => {});
  }

  function loadClasses(currentLevel) {
    const lv = currentLevel || level;
    get("/classes", { params: { level: lv } })
      .then((res) => setClasses(res.data || []))
      .catch(() => {});
  }

  useEffect(() => {
    loadSubjects();
  }, []);

  useEffect(() => {
    loadClasses(level);
  }, [level]);

  function handleSubjectChange(e) {
    const { name, value } = e.target;
    setSubjectForm((f) => ({ ...f, [name]: value }));
  }

  async function handleSubjectSubmit(e) {
    e.preventDefault();
    if (!subjectForm.name || !subjectForm.code) return;
    setSavingSubject(true);
    try {
      await post("/subjects", subjectForm);
      window.alert("Mata pelajaran baru berhasil ditambahkan.");
      setSubjectForm({
        name: "",
        code: "",
        description: ""
      });
      loadSubjects();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan mata pelajaran.";
      window.alert(message);
    } finally {
      setSavingSubject(false);
    }
  }

  function handleMaterialChange(e) {
    const { name, value, files } = e.target;
    if (name === "file") {
      setMaterialForm((f) => ({ ...f, file: files[0] || null }));
    } else {
      setMaterialForm((f) => ({ ...f, [name]: value }));
    }
  }

  async function handleMaterialSubmit(e) {
    e.preventDefault();
    if (!selectedClassId || !selectedSubjectId || !materialForm.title) return;
    setSavingMaterial(true);
    try {
      const data = new FormData();
      data.append("title", materialForm.title);
      data.append("description", materialForm.description);
      data.append("subjectId", selectedSubjectId);
      data.append("classId", selectedClassId);
      data.append("type", materialForm.type);
      if (materialForm.file) {
        data.append("file", materialForm.file);
      }
      await post("/materials", data);
      window.alert("Materi berhasil diunggah.");
      setMaterialForm({
        title: "",
        description: "",
        type: "pdf",
        file: null
      });
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan materi.";
      window.alert(message);
    } finally {
      setSavingMaterial(false);
    }
  }

  function handleAssignmentChange(e) {
    const { name, value } = e.target;
    setAssignmentForm((f) => ({ ...f, [name]: value }));
  }

  async function handleAssignmentSubmit(e) {
    e.preventDefault();
    if (!selectedClassId || !selectedSubjectId || !assignmentForm.title) return;
    setSavingAssignment(true);
    try {
      const data = new FormData();
      data.append("title", assignmentForm.title);
      data.append("description", assignmentForm.description);
      data.append("classId", selectedClassId);
      data.append("subjectId", selectedSubjectId);
      data.append("type", assignmentForm.type);
      if (assignmentForm.startDate) data.append("startDate", assignmentForm.startDate);
      if (assignmentForm.dueDate) data.append("dueDate", assignmentForm.dueDate);
      if (assignmentForm.durationMinutes) data.append("durationMinutes", assignmentForm.durationMinutes);
      if (assignmentForm.file) data.append("file", assignmentForm.file);
      await post("/assignments", data);
      setAssignmentForm({
        title: "",
        description: "",
        type: "essay",
        startDate: "",
        dueDate: "",
        durationMinutes: "",
        file: null
      });
      window.alert("Tugas berhasil dibuat.");
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan tugas.";
      window.alert(message);
    } finally {
      setSavingAssignment(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Mata Pelajaran, Materi, dan Tugas
        </h1>
        <p className="text-xs text-slate-500">
          Pilih kategori jenjang dan kelas, lalu atur mata pelajaran, materi,
          dan tugas.
        </p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">Mata Pelajaran</p>
          <div className="space-y-2">
            <ul className="max-h-40 overflow-auto space-y-1">
              {subjects.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-2 rounded border border-slate-100 px-2 py-1"
                >
                  <span className="text-[11px] text-slate-800">
                    {s.name}
                  </span>
                  <span className="text-[10px] text-slate-500">
                    {s.code}
                  </span>
                </li>
              ))}
              {subjects.length === 0 && (
                <li className="text-[11px] text-slate-500">
                  Belum ada mata pelajaran.
                </li>
              )}
            </ul>
            <form onSubmit={handleSubjectSubmit} className="space-y-2 pt-2">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Nama Mata Pelajaran
                </label>
                <input
                  name="name"
                  value={subjectForm.name}
                  onChange={handleSubjectChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Misal: Matematika"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Kode</label>
                <input
                  name="code"
                  value={subjectForm.code}
                  onChange={handleSubjectChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="Misal: MAT-10"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Deskripsi (opsional)
                </label>
                <textarea
                  name="description"
                  value={subjectForm.description}
                  onChange={handleSubjectChange}
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>
              <button
                type="submit"
                disabled={savingSubject}
                className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:opacity-60"
              >
                {savingSubject ? "Menyimpan..." : "Simpan Mapel"}
              </button>
            </form>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            Pilih Kategori dan Kelas
          </p>
          <div className="space-y-3">
            <div className="space-y-1">
              <p className="text-[11px] text-slate-600">Kategori Jenjang</p>
              <div className="flex flex-wrap gap-2">
                {["SD", "SMP", "SMA"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setLevel(opt);
                      setSelectedClassId("");
                    }}
                    className={
                      "inline-flex items-center rounded-full border px-3 py-1 " +
                      (level === opt
                        ? "border-primary bg-primary text-white"
                        : "border-slate-200 bg-white text-slate-700")
                    }
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Kelas</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">Pilih kelas {level}</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Mata Pelajaran
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
              >
                <option value="">Pilih mata pelajaran</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="space-y-4 rounded-xl bg-white border border-slate-100 p-4 text-xs">
          <div className="space-y-2 border-b border-slate-100 pb-3">
            <p className="font-semibold text-slate-900 mb-1">Upload Materi</p>
            <form onSubmit={handleMaterialSubmit} className="space-y-2">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Judul Materi
                </label>
                <input
                  name="title"
                  value={materialForm.title}
                  onChange={handleMaterialChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Deskripsi (opsional)
                </label>
                <textarea
                  name="description"
                  value={materialForm.description}
                  onChange={handleMaterialChange}
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Tipe</label>
                <select
                  name="type"
                  value={materialForm.type}
                  onChange={handleMaterialChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="pdf">PDF</option>
                  <option value="image">Gambar</option>
                  <option value="video">Video</option>
                  <option value="link">Link</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  File (sesuai tipe)
                </label>
                <input
                  name="file"
                  type="file"
                  onChange={handleMaterialChange}
                  className="w-full text-[11px]"
                />
              </div>
              <button
                type="submit"
                disabled={savingMaterial}
                className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:opacity-60"
              >
                {savingMaterial ? "Mengunggah..." : "Simpan Materi"}
              </button>
            </form>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-slate-900 mb-1">Buat Tugas</p>
            <form onSubmit={handleAssignmentSubmit} className="space-y-2">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Judul Tugas
                </label>
                <input
                  name="title"
                  value={assignmentForm.title}
                  onChange={handleAssignmentChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Deskripsi (opsional)
                </label>
                <textarea
                  name="description"
                  value={assignmentForm.description}
                  onChange={handleAssignmentChange}
                  rows={2}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">
                  Tipe Tugas
                </label>
                <select
                  name="type"
                  value={assignmentForm.type}
                  onChange={handleAssignmentChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="multiple_choice">Pilihan Ganda</option>
                  <option value="essay">Essay</option>
                  <option value="mixed">Campuran</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">
                    Mulai
                  </label>
                  <input
                    type="datetime-local"
                    name="startDate"
                    value={assignmentForm.startDate}
                    onChange={handleAssignmentChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">
                    Batas Akhir
                  </label>
                  <input
                    type="datetime-local"
                    name="dueDate"
                    value={assignmentForm.dueDate}
                    onChange={handleAssignmentChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Durasi (menit)</label>
                <input
                  type="number"
                  min="1"
                  name="durationMinutes"
                  value={assignmentForm.durationMinutes}
                  onChange={handleAssignmentChange}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                  placeholder="contoh: 30"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-600">Lampiran (opsional)</label>
                <input
                  type="file"
                  name="file"
                  onChange={(e) =>
                    setAssignmentForm((f) => ({
                      ...f,
                      file: e.target.files?.[0] || null
                    }))
                  }
                  className="w-full text-[11px]"
                  accept="video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                />
              </div>
              <button
                type="submit"
                disabled={savingAssignment}
                className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:opacity-60"
              >
                {savingAssignment ? "Menyimpan..." : "Simpan Tugas"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminElearningPage() {
  const { get } = useApi();
  const [stats, setStats] = useState({
    classes: 0,
    subjects: 0,
    materials: 0,
    assignments: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [classesRes, subjectsRes, materialsRes, assignmentsRes] =
          await Promise.all([
            get("/classes"),
            get("/subjects"),
            get("/materials"),
            get("/assignments")
          ]);
        setStats({
          classes: (classesRes.data || []).length,
          subjects: (subjectsRes.data || []).length,
          materials: (materialsRes.data || []).length,
          assignments: (assignmentsRes.data || []).length
        });
      } catch {
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [get]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">E-Learning</h1>
        <p className="text-xs text-slate-500">
          Ringkasan konfigurasi modul e-learning: kelas, mata pelajaran, materi,
          dan tugas.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">Memuat data e-learning...</p>
      )}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="Kelas Aktif"
          value={stats.classes}
          accent="Dari modul Kelas"
        />
        <StatCard
          label="Mata Pelajaran"
          value={stats.subjects}
          accent="Dari modul Mapel"
        />
        <StatCard
          label="Materi"
          value={stats.materials}
          accent="File & konten"
        />
        <StatCard
          label="Tugas"
          value={stats.assignments}
          accent="Untuk murid"
        />
      </div>
      <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 space-y-2">
        <p className="font-semibold text-slate-900">Panduan Singkat</p>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Gunakan menu Kelas untuk mengatur jenjang dan daftar kelas
            (Dashboard &gt; Kelas).
          </li>
          <li>
            Gunakan menu Mata Pelajaran untuk menghubungkan mapel, materi, dan
            tugas per kelas.
          </li>
          <li>
            Guru akan melihat materi dan tugas yang sudah diatur di dashboard
            Guru.
          </li>
          <li>
            Nilai murid dapat dipantau di menu Nilai setelah tugas dikerjakan.
          </li>
        </ul>
      </div>
    </div>
  );
}

function AdminNilaiPage() {
  return (
    <AdminNilaiContent />
  );
}

function AdminNilaiContent() {
  const { get } = useApi();
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({
    students: 0,
    records: 0,
    average: null
  });

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [usersRes, classesRes] = await Promise.all([
          get("/users"),
          get("/classes")
        ]);
        const users = usersRes.data || [];
        const classes = classesRes.data || [];
        const classMap = new Map();
        classes.forEach((c) => {
          classMap.set(c.id, c.name);
        });
        const students = users.filter((u) => u.role === "Murid");
        const gradeResponses = await Promise.all(
          students.map((s) => get(`/grades/student/${s.id}`).catch(() => ({ data: [] })))
        );
        const allRows = [];
        let sumScore = 0;
        let countScore = 0;
        gradeResponses.forEach((res, index) => {
          const grades = res.data || [];
          const student = students[index];
          grades.forEach((g) => {
            const score = Number(g.score || 0);
            sumScore += score;
            countScore += 1;
            allRows.push({
              id: g.id,
              studentName: student.name,
              studentEmail: student.email,
              className: classMap.get(student.class_id) || "-",
              assignmentTitle: g.assignment_title,
              subjectName: g.subject_name,
              score
            });
          });
        });
        setRows(allRows);
        setSummary({
          students: students.length,
          records: allRows.length,
          average: countScore > 0 ? sumScore / countScore : null
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [get]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Nilai Murid</h1>
        <p className="text-xs text-slate-500">
          Pantau nilai murid per kelas dan mata pelajaran berdasarkan tugas
          yang sudah dinilai guru.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">
          Memuat data nilai murid...
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          label="Total Murid"
          value={summary.students}
          accent="Dengan akun aktif"
        />
        <StatCard
          label="Rekaman Nilai"
          value={summary.records}
          accent="Dari tabel grades"
        />
        <StatCard
          label="Rata-rata Nilai"
          value={
            summary.average !== null ? summary.average.toFixed(1) : "-"
          }
          accent="Semua tugas"
        />
      </div>
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
        <p className="font-semibold text-slate-900 mb-1">
          Detail Nilai Per Tugas
        </p>
        {rows.length === 0 && !loading && (
          <p className="text-[11px] text-slate-500">
            Belum ada nilai yang tercatat. Guru dapat mengisi nilai melalui
            sistem backend atau integrasi form penilaian.
          </p>
        )}
        {rows.length > 0 && (
          <div className="border border-slate-100 rounded-lg overflow-hidden">
            <div className="grid grid-cols-4 bg-slate-50 border-b border-slate-100 text-[11px] font-semibold text-slate-700">
              <div className="px-2 py-2">Murid</div>
              <div className="px-2 py-2">Kelas</div>
              <div className="px-2 py-2">Mapel & Tugas</div>
              <div className="px-2 py-2 text-right">Nilai</div>
            </div>
            <div className="max-h-80 overflow-auto">
              {rows.map((row) => (
                <div
                  key={row.id}
                  className="grid grid-cols-4 border-b border-slate-100 text-[11px] text-slate-700"
                >
                  <div className="px-2 py-1.5">
                    <p className="font-semibold truncate">
                      {row.studentName}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {row.studentEmail}
                    </p>
                  </div>
                  <div className="px-2 py-1.5">
                    <p className="truncate">{row.className}</p>
                  </div>
                  <div className="px-2 py-1.5">
                    <p className="font-semibold truncate">
                      {row.assignmentTitle}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {row.subjectName}
                    </p>
                  </div>
                  <div className="px-2 py-1.5 text-right">
                    <span className="font-semibold">
                      {row.score.toFixed(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminPengaturanPage() {
  return (
    <AdminSettingsPage />
  );
}

function AdminSettingsPage() {
  const { get, put } = useApi();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({
    schoolName: "",
    schoolTagline: "",
    logoFile: null,
    dashboardBgFile: null
  });

  function load() {
    setLoading(true);
    get("/settings")
      .then((res) => {
        const data = res.data || {};
        setSettings(data);
        setForm((f) => ({
          ...f,
          schoolName: data.school_name || "",
          schoolTagline: data.school_tagline || ""
        }));
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  function handleChange(e) {
    const { name, value, type, files } = e.target;
    if (type === "file") {
      if (name === "logo") {
        setForm((f) => ({ ...f, logoFile: files[0] || null }));
      } else if (name === "dashboardBg") {
        setForm((f) => ({ ...f, dashboardBgFile: files[0] || null }));
      }
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      const data = new FormData();
      data.append("schoolName", form.schoolName);
      data.append("schoolTagline", form.schoolTagline);
      if (form.logoFile) {
        data.append("logo", form.logoFile);
      }
      if (form.dashboardBgFile) {
        data.append("dashboardBg", form.dashboardBgFile);
      }
      await put("/settings", data);
      setForm((f) => ({ ...f, logoFile: null, dashboardBgFile: null }));
      window.alert("Pengaturan identitas sekolah berhasil disimpan.");
      load();
    } catch (err) {
      const message =
        err?.response?.data?.message || "Gagal menyimpan pengaturan sekolah.";
      window.alert(message);
    } finally {
      setSaving(false);
    }
  }

  const logoUrl = settings?.logo_url;
  const dashboardBgUrl = settings?.dashboard_bg_url;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Pengaturan</h1>
        <p className="text-xs text-slate-500">
          Atur identitas sekolah seperti logo dan nama yang tampil di navbar.
        </p>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">
            Identitas Sekolah
          </p>
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Nama Sekolah
              </label>
              <input
                name="schoolName"
                value={form.schoolName}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Nama sekolah"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Tagline / Deskripsi Singkat
              </label>
              <input
                name="schoolTagline"
                value={form.schoolTagline}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                placeholder="Contoh: Web Profil & E-Learning"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Logo Sekolah (opsional)
              </label>
              <input
                type="file"
                name="logo"
                accept="image/*"
                onChange={handleChange}
                className="block w-full text-[11px] text-slate-600"
              />
              {logoUrl && (
                <p className="text-[10px] text-slate-500">
                  Logo sudah tersimpan, pilih file baru jika ingin mengganti.
                </p>
              )}
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">
                Background Dashboard (opsional)
              </label>
              <input
                type="file"
                name="dashboardBg"
                accept="image/*"
                onChange={handleChange}
                className="block w-full text-[11px] text-slate-600"
              />
              {dashboardBgUrl && (
                <p className="text-[10px] text-slate-500">
                  Background sudah tersimpan, pilih file baru jika ingin mengganti.
                </p>
              )}
            </div>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm hover:bg-primary/90 disabled:cursor-not-allowed disabled:bg-primary/60"
            >
              {saving ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>
          </form>
        </div>
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <p className="font-semibold text-slate-900 mb-1">Pratinjau Navbar</p>
          {loading && (
            <p className="text-[11px] text-slate-500">Memuat pengaturan...</p>
          )}
          <div className="flex items-center gap-3 border border-slate-100 rounded-lg px-3 py-2">
            <div className="h-11 w-11 rounded-lg flex items-center justify-center font-bold overflow-hidden">
              {logoUrl ? (
                <img
                  src={resolveImageUrl(logoUrl)}
                  alt={form.schoolName || "Logo sekolah"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-primary text-base">S</span>
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-900">
                {form.schoolName || "DARUL ULUM KUMPAY"}
              </p>
              <p className="text-xs text-slate-500">
                {form.schoolTagline || "Web Profil & E-Learning"}
              </p>
            </div>
          </div>
          <p className="text-[11px] text-slate-500">
            Pengaturan ini akan digunakan di navbar halaman publik dan login.
          </p>
        </div>
      </div>
    </div>
  );
}
