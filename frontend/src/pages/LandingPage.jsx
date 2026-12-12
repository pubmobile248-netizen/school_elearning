import React, { useEffect, useState } from "react";
import Navbar from "../components/layout/Navbar.jsx";
import Footer from "../components/layout/Footer.jsx";
import { Link } from "react-router-dom";
import { api } from "../services/api.js";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

function resolveImageUrl(rawUrl) {
  if (!rawUrl) return undefined;
  if (rawUrl.startsWith("http")) return rawUrl;
  const lower = rawUrl.toLowerCase();
  const idx = lower.indexOf("uploads");
  const fromUploads = idx >= 0 ? rawUrl.slice(idx) : rawUrl;
  return `${API_BASE}/${fromUploads.replace(/^\/+/, "")}`;
}

export default function LandingPage() {
  const [heroImages, setHeroImages] = useState([]);
  const [activities, setActivities] = useState([]);
  const [gallery, setGallery] = useState([]);
  const [activeVideo, setActiveVideo] = useState(null);
  const [activeGalleryImage, setActiveGalleryImage] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [staff, setStaff] = useState([]);
  const [activeProfile, setActiveProfile] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [settings, setSettings] = useState(null);
  const [teacherStartIndex, setTeacherStartIndex] = useState(0);
  const [extraMediaOpen, setExtraMediaOpen] = useState(false);

  useEffect(() => {
    api
      .get("/hero-images")
      .then((res) => setHeroImages(res.data || []))
      .catch(() => {});
    api
      .get("/activities")
      .then((res) => setActivities(res.data || []))
      .catch(() => {});
    api
      .get("/activity-gallery")
      .then((res) => setGallery(res.data || []))
      .catch(() => {});
    api
      .get("/teachers")
      .then((res) => setTeachers(res.data || []))
      .catch(() => {});
    api
      .get("/staff")
      .then((res) => setStaff(res.data || []))
      .catch(() => {});
    api
      .get("/settings")
      .then((res) => setSettings(res.data || null))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!heroImages.length) return;
    const activeIndex = heroImages.findIndex((h) => h.is_active);
    setHeroIndex(activeIndex >= 0 ? activeIndex : 0);
  }, [heroImages]);

  useEffect(() => {
    if (!heroImages.length) return;
    const current = heroImages[heroIndex] || heroImages[0];
    const durationMs =
      (current.duration_seconds
        ? Number(current.duration_seconds) * 1000
        : 5000) || 5000;
    const timer = setTimeout(() => {
      setHeroIndex((prev) =>
        heroImages.length ? (prev + 1) % heroImages.length : 0
      );
    }, durationMs);
    return () => clearTimeout(timer);
  }, [heroImages, heroIndex]);

  const activeHero = heroImages.length
    ? heroImages[Math.min(heroIndex, heroImages.length - 1)]
    : null;

  const profileTitle =
    settings?.profile_title ||
    "Sekolah Cerdas, Berkarakter, dan Berprestasi.";
  const profileDescription =
    settings?.profile_description ||
    "Menyiapkan generasi unggul melalui pembelajaran berbasis teknologi, karakter, dan kolaborasi antara guru, murid, dan orang tua.";
  const feature1 = settings?.profile_feature_1 || "Kurikulum Terbaru";
  const feature2 = settings?.profile_feature_2 || "Fasilitas Digital";
  const feature3 = settings?.profile_feature_3 || "Kolaborasi Orang Tua";
  const feature4 = settings?.profile_feature_4 || "Prestasi Siswa";
  const extraMediaUrl = settings?.profile_extra_media_url || null;
  const extraMediaType = settings?.profile_extra_media_type || null;

  const hasRealProfiles = teachers.length > 0 || staff.length > 0;
  const realProfiles = hasRealProfiles
    ? [
        ...teachers.map((t) => ({
          id: `t-${t.id}`,
          type: "teacher",
          name: t.full_name,
          nickName: t.nick_name,
          employeeNumber: t.employee_number,
          birthPlace: t.birth_place,
          birthDate: t.birth_date,
          gender: t.gender,
          religion: t.religion,
          role: t.specialization || "Guru",
          photo: t.photo_url,
          email: t.email,
          nationality: t.nationality,
          hobbies: t.hobbies,
          lastSchool: t.last_school,
          achievements: t.achievements,
          address: t.address,
          phoneNumber: t.phone_number
        })),
        ...staff.map((s) => ({
          id: `s-${s.id}`,
          type: "staff",
          name: s.name,
          role: s.position,
          photo: s.photo_url
        }))
      ]
    : [];

  let visibleProfiles;
  if (!hasRealProfiles) {
    visibleProfiles = [
      { id: "dummy-1", name: "Nama Guru 1", role: "Mata Pelajaran" },
      { id: "dummy-2", name: "Nama Guru 2", role: "Mata Pelajaran" },
      { id: "dummy-3", name: "Nama Guru 3", role: "Mata Pelajaran" },
      { id: "dummy-4", name: "Nama Guru 4", role: "Mata Pelajaran" },
      { id: "dummy-5", name: "Nama Guru 5", role: "Mata Pelajaran" }
    ];
  } else {
    const total = realProfiles.length;
    if (total <= 10) {
      visibleProfiles = realProfiles;
    } else {
      const chunk = [];
      for (let i = 0; i < 10; i += 1) {
        const idx = (teacherStartIndex + i) % total;
        chunk.push(realProfiles[idx]);
      }
      visibleProfiles = chunk;
    }
  }

  useEffect(() => {
    if (!hasRealProfiles) return;
    const total = realProfiles.length;
    if (total <= 10) return;
    const interval = setInterval(() => {
      setTeacherStartIndex((prev) => (prev + 10) % total);
    }, 8000);
    return () => clearInterval(interval);
  }, [hasRealProfiles, realProfiles.length]);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">
        <section className="relative overflow-hidden bg-gradient-to-br from-primary to-primary/80 text-white">
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 to-transparent" />
          <div className="container-page relative py-16 md:py-20 flex flex-col md:flex-row items-center gap-10">
            <div className="md:w-1/2 space-y-4">
              <p className="text-xs uppercase tracking-wide text-sky-100">
                Platform E-Learning Sekolah
              </p>
              <h1 className="text-3xl md:text-4xl font-semibold leading-tight">
                Belajar lebih modern, terstruktur, dan menyenangkan.
              </h1>
              <p className="text-sm text-sky-100/90">
                Kelola materi, tugas, dan nilai murid dalam satu dashboard yang
                profesional dan mudah digunakan untuk Admin, Guru, dan Murid.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-full bg-white px-5 py-2 text-xs font-semibold text-primary shadow-sm hover:bg-slate-100 transition"
                >
                  Masuk E-Learning
                </Link>
                <a
                  href="#profil"
                  className="text-xs text-white/80 hover:text-white"
                >
                  Lihat Profil Sekolah
                </a>
              </div>
            </div>
            <div className="md:w-1/2">
              <div className="aspect-video rounded-2xl bg-white/5 border border-white/10 shadow-2xl overflow-hidden flex items-center justify-center text-xs text-sky-100">
                {activeHero ? (
                  <img
                    src={
                      activeHero.image_url &&
                      (activeHero.image_url.startsWith("http")
                        ? activeHero.image_url
                        : `${API_BASE}/${activeHero.image_url.replace(
                            /^\/+/,
                            ""
                          )}`)
                    }
                    alt={activeHero.title || "Hero"}
                    className="h-full w-full object-cover"
                    
                  />
                ) : (
                  <span>Hero Slider (gambar dapat diatur Admin)</span>
                )}
              </div>
            </div>
          </div>
        </section>

        <section id="profil" className="container-page py-16">
          <div className="grid gap-10 md:grid-cols-2 items-start">
            <div className="space-y-3 md:pr-6">
              <p className="text-xs font-semibold text-primary">
                Profil Sekolah
              </p>
              <h2 className="text-xl font-semibold text-slate-900">
                {profileTitle}
              </h2>
              <p className="text-sm text-slate-600">
                {profileDescription}
              </p>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <Feature icon="🎓" title={feature1} />
                <Feature icon="💻" title={feature2} />
                <Feature icon="🤝" title={feature3} />
                <Feature icon="🏆" title={feature4} />
              </div>
            </div>
            <div className="space-y-3">
              <p className="text-xs font-semibold text-primary">
                {settings?.profile_extra_title || "Info Tambahan"}
              </p>
              {extraMediaUrl && extraMediaType === "video" && (
                <button
                  type="button"
                  onClick={() => setExtraMediaOpen(true)}
                  className="w-full rounded-xl overflow-hidden border border-slate-200 bg-black focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <video
                    src={resolveImageUrl(extraMediaUrl)}
                    className="w-full h-48 md:h-56"
                    controls
                  />
                </button>
              )}
              {extraMediaUrl && extraMediaType === "image" && (
                <button
                  type="button"
                  onClick={() => setExtraMediaOpen(true)}
                  className="w-full h-100 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <img
                    src={resolveImageUrl(extraMediaUrl)}
                    alt={settings?.profile_extra_title || "Info Tambahan"}
                    className="max-h-full w-auto object-contain"
                  />
                </button>
              )}
              <p className="text-xs text-slate-600 mt-1 whitespace-pre-line">
                {settings?.profile_extra_content ||
                  "Konten tambahan dapat diisi oleh Admin melalui menu Profil."}
              </p>
            </div>
          </div>
        </section>

        <section id="kegiatan" className="bg-white py-16">
          <div className="container-page space-y-6">
            <header className="flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-primary">
                  Kegiatan Sekolah
                </p>
                <h2 className="text-xl font-semibold text-slate-900">
                  Dokumentasi aktivitas sekolah.
                </h2>
              </div>
              <p className="text-xs text-slate-500 max-w-xs">
                Admin dapat menambah, mengedit, dan menghapus kegiatan sekolah
                melalui dashboard dengan tampilan kartu yang rapi.
              </p>
            </header>
            <div className="grid gap-5 md:grid-cols-3">
              {activities.length === 0 && (
                <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-xs text-slate-500">
                  Belum ada video kegiatan yang ditambahkan oleh admin.
                </div>
              )}
              {activities.slice(0, 6).map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setActiveVideo(act)}
                  className="group rounded-xl border border-slate-200 bg-slate-50/60 overflow-hidden shadow-sm hover:-translate-y-1 hover:shadow-md transition text-left"
                >
                  <div className="h-36 bg-slate-200 relative">
                    <img
                      src={resolveImageUrl(act.cover_url || act.image_url)}
                      alt={act.title}
                      className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-xs font-semibold text-slate-900">
                        ▶
                      </span>
                    </div>
                  </div>
                  <div className="p-4 space-y-1">
                    <p className="text-xs font-semibold text-slate-900 line-clamp-1">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {act.description}
                    </p>
                  </div>
                </button>
              ))}
            </div>

            <div className="space-y-3 pt-6">
              <header className="space-y-1">
                <p className="text-xs font-semibold text-primary">Galeri</p>
                <h3 className="text-sm font-semibold text-slate-900">
                  Dokumentasi foto kegiatan.
                </h3>
              </header>
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
                {gallery.length === 0 && (
                  <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-4 text-xs text-slate-500 col-span-full">
                    Belum ada foto galeri yang ditambahkan oleh admin.
                  </div>
                )}
                {gallery.slice(0, 12).map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    onClick={() => setActiveGalleryImage(item)}
                    className="relative rounded-xl overflow-hidden border border-slate-200 bg-slate-100 group focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <img
                      src={resolveImageUrl(item.image_url)}
                      alt={item.title}
                      className="h-40 w-full object-cover transform group-hover:scale-105 transition-transform duration-200"
                    />
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="guru" className="container-page py-16 space-y-6">
          <header className="space-y-1">
            <p className="text-xs font-semibold text-primary">
              Guru & Staff
            </p>
            <h2 className="text-xl font-semibold text-slate-900">
              Tenaga pendidik profesional.
            </h2>
          </header>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-5">
            {visibleProfiles.map((item) => (
              <div
                key={item.id}
                className="group rounded-xl  p-2 flex flex-col items-center text-center hover:-translate-y-1 hover:shadow-md transition"
              >
                <button
                  type="button"
                  onClick={() => setActiveProfile(item)}
                  className="h-20 w-20 rounded-full mb-1 overflow-hidden border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary"
                  title="Lihat profil"
                >
                  {item.photo && (
                    <img
                      src={resolveImageUrl(item.photo)}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </button>
                <p className="text-xs font-semibold text-slate-900">
                  {item.name}
                </p>
                <p className="text-[11px] text-slate-500">{item.role}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-primary/5 py-16">
          <div className="container-page flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <p className="text-xs font-semibold text-primary">
                E-Learning Sekolah
              </p>
              <h2 className="text-xl font-semibold text-slate-900 mb-2">
                Satu akun, tiga dashboard: Admin, Guru, dan Murid.
              </h2>
              <p className="text-xs text-slate-600 max-w-md">
                Akses materi, tugas, dan nilai secara real-time melalui
                dashboard yang dirancang khusus sesuai peran.
              </p>
            </div>
            <Link
              to="/login"
              className="inline-flex items-center rounded-full bg-primary px-6 py-2 text-xs font-semibold text-white shadow-sm hover:bg-primary/90 transition"
            >
              Masuk E-Learning
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      {activeVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="relative w-full max-w-4xl">
            <button
              type="button"
              onClick={() => setActiveVideo(null)}
              className="absolute -top-10 right-0 text-xs text-white/80 hover:text-white"
            >
              Tutup ✕
            </button>
            <div className="w-full aspect-video bg-black rounded-xl overflow-hidden">
              <video
                src={resolveImageUrl(activeVideo.image_url)}
                className="w-full h-full"
                controls
                autoPlay
              />
            </div>
          </div>
        </div>
      )}
      {activeGalleryImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="relative w-full max-w-4xl">
            <button
              type="button"
              onClick={() => setActiveGalleryImage(null)}
              className="absolute -top-10 right-0 text-xs text-white/80 hover:text-white"
            >
              Tutup ✕
            </button>
            <div className="w-full max-h-[80vh] bg-black rounded-xl overflow-hidden flex items-center justify-center">
              <img
                src={resolveImageUrl(activeGalleryImage.image_url)}
                alt={activeGalleryImage.title}
                className="max-h-[80vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
      {activeProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="relative w-full max-w-lg rounded-xl overflow-hidden bg-white">
            <button
              type="button"
              onClick={() => setActiveProfile(null)}
              className="absolute top-3 right-3 text-xs text-slate-500 hover:text-slate-700"
            >
              ✕
            </button>
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-20 w-20 rounded-full overflow-hidden bg-slate-200 flex-shrink-0">
                  {activeProfile.photo && (
                    <img
                      src={resolveImageUrl(activeProfile.photo)}
                      alt={activeProfile.name}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    {activeProfile.name}
                  </p>
                  <p className="text-xs text-slate-500">{activeProfile.role}</p>
                </div>
              </div>
              {activeProfile.type === "teacher" && (
                <div className="grid grid-cols-1 gap-2 text-xs text-slate-700">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-500">Nama Panggilan: </span>
                      <span>{activeProfile.nickName || "-"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">NIP: </span>
                      <span>{activeProfile.employeeNumber || "-"}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-500">Tempat Lahir: </span>
                      <span>{activeProfile.birthPlace || "-"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Tanggal Lahir: </span>
                      <span>
                        {activeProfile.birthDate
                          ? String(activeProfile.birthDate).slice(0, 10)
                          : "-"}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-slate-500">Jenis Kelamin: </span>
                      <span>{activeProfile.gender || "-"}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Agama: </span>
                      <span>{activeProfile.religion || "-"}</span>
                    </div>
                  </div>
                  <div>
                    <span className="text-slate-500">Email: </span>
                    <span>{activeProfile.email || "-"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">No. HP: </span>
                    <span>{activeProfile.phoneNumber || "-"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Kewarganegaraan: </span>
                    <span>{activeProfile.nationality || "-"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Hobi: </span>
                    <span>{activeProfile.hobbies || "-"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Sekolah Terakhir: </span>
                    <span>{activeProfile.lastSchool || "-"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Prestasi: </span>
                    <span>{activeProfile.achievements || "-"}</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Alamat: </span>
                    <span>{activeProfile.address || "-"}</span>
                  </div>
                </div>
              )}
              {activeProfile.type === "staff" && (
                <div className="text-xs text-slate-600">
                  <p>Profil staff sekolah.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {extraMediaOpen && extraMediaUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 px-4">
          <div className="relative w-full max-w-4xl">
            <button
              type="button"
              onClick={() => setExtraMediaOpen(false)}
              className="absolute -top-10 right-0 text-xs text-white/80 hover:text-white"
            >
              Tutup ✕
            </button>
            <div className="w-full max-h-[80vh] bg-black rounded-xl overflow-hidden flex items-center justify-center">
              {extraMediaType === "video" ? (
                <video
                  src={resolveImageUrl(extraMediaUrl)}
                  className="w-full h-full"
                  controls
                  autoPlay
                />
              ) : (
                <img
                  src={resolveImageUrl(extraMediaUrl)}
                  alt={settings?.profile_extra_title || "Info Tambahan"}
                  className="max-h-[80vh] w-auto object-contain"
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Feature({ icon, title }) {
  return (
    <div className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2">
      <span className="text-base">{icon}</span>
      <p className="text-xs font-medium text-slate-800">{title}</p>
    </div>
  );
}
