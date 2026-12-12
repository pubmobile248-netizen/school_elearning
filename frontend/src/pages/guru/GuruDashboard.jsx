import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import { useApi } from "../../services/api.js";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const menu = [
  { to: "/guru", label: "Dashboard", end: true },
  { to: "/guru/materi", label: "Materi" },
  { to: "/guru/tugas", label: "Tugas" },
  { to: "/guru/penilaian", label: "Penilaian" },
  { to: "/guru/rapor", label: "Rapor" },
  { to: "/guru/kelas", label: "Kelas & Murid" },
  { to: "/guru/profil", label: "Profil Saya" },
  { to: "/guru/pengaturan", label: "Pengaturan" }
];

export default function GuruDashboard() {
  return (
    <DashboardLayout menu={menu}>
      <Routes>
        <Route index element={<GuruOverview />} />
        <Route path="materi" element={<GuruMateriPage />} />
        <Route path="tugas" element={<GuruTugasPage />} />
        <Route path="penilaian" element={<GuruPenilaianPage />} />
        <Route path="rapor" element={<GuruRaporPage />} />
        <Route path="kelas" element={<GuruKelasPage />} />
        <Route path="profil" element={<GuruProfilPage />} />
        <Route path="pengaturan" element={<GuruPengaturanPage />} />
        <Route path="*" element={<GuruOverview />} />
      </Routes>
    </DashboardLayout>
  );
}

function GuruOverview() {
  const { get, auth } = useApi();
  const [stats, setStats] = useState({
    classes: 0,
    materials: 0,
    assignments: 0
  });
  const [loading, setLoading] = useState(false);

  const teacherId = auth?.user?.id;

  useEffect(() => {
    if (!teacherId) return;
    async function load() {
      setLoading(true);
      try {
        const [materialsRes, assignmentsRes] = await Promise.all([
          get("/materials"),
          get("/assignments")
        ]);
        const materials = (materialsRes.data || []).filter(
          (m) => m.teacher_id === teacherId
        );
        const assignments = (assignmentsRes.data || []).filter(
          (a) => a.teacher_id === teacherId
        );
        const classIds = new Set();
        materials.forEach((m) => {
          if (m.class_id) classIds.add(m.class_id);
        });
        assignments.forEach((a) => {
          if (a.class_id) classIds.add(a.class_id);
        });
        setStats({
          classes: classIds.size,
          materials: materials.length,
          assignments: assignments.length
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [get, teacherId]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Dashboard Guru
        </h1>
        <p className="text-xs text-slate-500">
          Kelola materi, tugas online, dan penilaian murid.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">
          Memuat ringkasan aktivitas Anda...
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard label="Kelas Diampu" value={stats.classes} />
        <StatCard label="Materi Diunggah" value={stats.materials} />
        <StatCard label="Tugas Dibuat" value={stats.assignments} />
        <StatCard
          label="Belum Dinilai"
          value="-"
          accent="Gunakan menu Penilaian"
        />
      </div>
    </div>
  );
}

function GuruSection({ title, description }) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        {description && (
          <p className="text-xs text-slate-500">{description}</p>
        )}
      </div>
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-xs text-slate-600">
        Halaman modul {title.toLowerCase()} guru, siap diisi dengan tabel, form,
        dan komponen pendukung.
      </div>
    </div>
  );
}

function GuruMateriPage() {
  const { get, post, delete: del, auth } = useApi();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    subjectId: "",
    classId: "",
    type: "document",
    file: null
  });

  function resolveMaterialUrl(p) {
    if (!p) return null;
    if (String(p).startsWith("http")) return p;
    const s = String(p).replace(/\\/g, "/");
    const i = s.toLowerCase().indexOf("uploads/");
    const rel = i >= 0 ? s.slice(i) : s.replace(/^\/+/, "");
    return `${API_BASE}/${rel}`;
  }

  const teacherId = auth?.user?.id;

  useEffect(() => {
    if (!teacherId) return;
    setLoading(true);
    Promise.all([get("/materials"), get("/subjects"), get("/classes")])
      .then(([materialsRes, subjectsRes, classesRes]) => {
        const rows = materialsRes.data || [];
        setItems(rows.filter((m) => m.teacher_id === teacherId));
        setSubjects(subjectsRes.data || []);
        setClasses(classesRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [get, teacherId]);

  function handleChange(e) {
    const { name, value, files } = e.target;
    if (name === "file") {
      setForm((f) => ({ ...f, file: files?.[0] || null }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title || !form.subjectId || !form.classId || !form.type) {
      window.alert("Lengkapi judul, mapel, kelas, dan tipe.");
      return;
    }
    setSaving(true);
    try {
      const data = new FormData();
      data.append("title", form.title);
      data.append("description", form.description);
      data.append("subjectId", form.subjectId);
      data.append("classId", form.classId);
      data.append("type", form.type);
      if (form.file) data.append("file", form.file);
      await post("/materials", data);
      window.alert("Materi berhasil diunggah.");
      setForm({
        title: "",
        description: "",
        subjectId: "",
        classId: "",
        type: "document",
        file: null
      });
      const res = await get("/materials");
      const rows = res.data || [];
      setItems(rows.filter((m) => m.teacher_id === teacherId));
    } catch (err) {
      const msg = err?.response?.data?.message || "Gagal mengunggah materi.";
      window.alert(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Materi</h1>
        <p className="text-xs text-slate-500">
          Daftar materi e-learning yang Anda unggah per kelas dan mata
          pelajaran.
        </p>
      </div>
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
        <p className="font-semibold text-slate-900">Unggah Materi</p>
        <form onSubmit={handleSubmit} className="grid gap-2 md:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Judul</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Deskripsi</label>
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Mata Pelajaran</label>
            <select
              name="subjectId"
              value={form.subjectId}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="">Pilih mapel</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Kelas</label>
            <select
              name="classId"
              value={form.classId}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="">Pilih kelas</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Tipe</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="document">Dokumen (PDF/Word/Excel/PPT)</option>
              <option value="video">Video (MP4)</option>
              <option value="image">Gambar</option>
              <option value="link">Link</option>
            </select>
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] text-slate-600">File</label>
            <input
              name="file"
              type="file"
              onChange={handleChange}
              accept="video/mp4,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,image/*"
              className="w-full text-[11px]"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center rounded-lg bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm disabled:opacity-60"
            >
              {saving ? "Mengunggah..." : "Simpan Materi"}
            </button>
          </div>
        </form>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">Memuat materi...</p>
      )}
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs">
        {items.length === 0 && !loading && (
          <p className="text-[11px] text-slate-500">
            Belum ada materi yang Anda unggah.
          </p>
        )}
        {items.length > 0 && (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 px-2 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {item.subject_name} • {item.class_name}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Tipe: {item.type}
                  </p>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 justify-end">
                    {resolveMaterialUrl(item.file_path) ? (
                      <a
                        href={resolveMaterialUrl(item.file_path)}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center rounded bg-primary px-2 py-1 text-white text-[10px]"
                      >
                        Buka
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400">Tidak ada file</span>
                    )}
                    <button
                      type="button"
                      className="inline-flex items-center rounded bg-red-500 px-2 py-1 text-white text-[10px]"
                      onClick={async () => {
                        const ok = window.confirm("Hapus materi ini?");
                        if (!ok) return;
                        await del(`/materials/${item.id}`);
                        const res = await get("/materials");
                        const rows = res.data || [];
                        setItems(rows.filter((m) => m.teacher_id === teacherId));
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GuruTugasPage() {
  const { get, post, put, delete: del, auth } = useApi();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [saving, setSaving] = useState(false);
  const [createdId, setCreatedId] = useState(null);
  const [createdIds, setCreatedIds] = useState([]);
  // edit menu dibatalkan, tidak ada state editing
  const [form, setForm] = useState({
    title: "",
    description: "",
    subjectId: "",
    type: "multiple_choice",
    startDate: "",
    dueDate: "",
    durationMinutes: "",
    file: null,
    contentHtml: ""
  });
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [qForm, setQForm] = useState({
    sortOrder: "",
    questionText: "",
    type: "multiple_choice",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctOption: "A"
  });
  const [questions, setQuestions] = useState([]);
  const [editingQId, setEditingQId] = useState(null);

  const teacherId = auth?.user?.id;

  useEffect(() => {
    if (!teacherId) return;
    setLoading(true);
    Promise.all([get("/assignments"), get("/subjects"), get("/classes")])
      .then(([assignRes, subjectsRes, classesRes]) => {
        const rows = assignRes.data || [];
        setItems(rows.filter((a) => a.teacher_id === teacherId));
        setSubjects(subjectsRes.data || []);
        setClasses(classesRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [get, teacherId]);

  function handleChange(e) {
    const { name, value, files } = e.target;
    if (name === "file") {
      setForm((f) => ({ ...f, file: files?.[0] || null }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  }
  // edit menu dibatalkan, tidak ada handler edit

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.title || selectedClassIds.length === 0 || !form.subjectId || !form.type) {
      window.alert("Lengkapi judul, pilih minimal satu kelas, mapel, dan tipe.");
      return;
    }
    setSaving(true);
    try {
      const newIds = [];
      for (const cid of selectedClassIds) {
        const data = new FormData();
        data.append("title", form.title);
        data.append("description", form.description);
        data.append("classId", cid);
        data.append("subjectId", form.subjectId);
        data.append("type", form.type);
        if (form.startDate) data.append("startDate", form.startDate);
        if (form.dueDate) data.append("dueDate", form.dueDate);
        if (form.contentHtml) data.append("contentHtml", form.contentHtml);
        if (form.durationMinutes) data.append("durationMinutes", form.durationMinutes);
        if (form.passScore) data.append("passScore", form.passScore);
        if (form.file) data.append("file", form.file);
        const res = await post("/assignments", data);
        const id = res?.data?.id;
        if (id) newIds.push(id);
      }
      setCreatedIds(newIds);
      setCreatedId(newIds[0] || null);
      window.alert(`Tugas berhasil dibuat untuk ${newIds.length} kelas.`);
      const reload = await get("/assignments");
      const rows = reload.data || [];
      setItems(rows.filter((a) => a.teacher_id === teacherId));
    } catch (err) {
      const msg = err?.response?.data?.message || "Gagal membuat tugas.";
      window.alert(msg);
    } finally {
      setSaving(false);
    }
  }

  function handleQChange(e) {
    const { name, value } = e.target;
    setQForm((f) => ({ ...f, [name]: value }));
  }

  async function handleQCreate(e) {
    e.preventDefault();
    if (!createdId) {
      window.alert("Buat tugas dulu, lalu tambah pertanyaan.");
      return;
    }
    if (!qForm.questionText) {
      window.alert("Isi teks pertanyaan.");
      return;
    }
    const payload = {
      questionText: qForm.questionText,
      type: qForm.type,
      optionA: qForm.optionA,
      optionB: qForm.optionB,
      optionC: qForm.optionC,
      optionD: qForm.optionD,
      correctOption:
        qForm.type === "multiple_choice" ? qForm.correctOption : null,
      sortOrder: qForm.sortOrder || "0"
    };
    if (editingQId) {
      await put(`/assignments/${createdId}/questions/${editingQId}`, payload);
    } else {
      // tambah pertanyaan ke semua tugas yang baru dibuat (untuk tiap kelas terpilih)
      const ids = createdIds.length ? createdIds : [createdId];
      for (const aid of ids) {
        await post(`/assignments/${aid}/questions`, payload);
      }
    }
    const res = await get(`/assignments/${createdId}/questions`);
    setQuestions(res.data || []);
    setQForm({
      sortOrder: "",
      questionText: "",
      type: "multiple_choice",
      optionA: "",
      optionB: "",
      optionC: "",
      optionD: "",
      correctOption: "A"
    });
    setEditingQId(null);
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Tugas</h1>
        <p className="text-xs text-slate-500">
          Daftar tugas online yang Anda buat untuk murid.
        </p>
      </div>
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
        <p className="font-semibold text-slate-900">Buat Tugas</p>
        <form onSubmit={handleSubmit} className="grid gap-2 md:grid-cols-2">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Judul</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Deskripsi</label>
            <input
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Mata Pelajaran</label>
            <select
              name="subjectId"
              value={form.subjectId}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="">Pilih mapel</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Kelas</label>
            <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-200 bg-slate-50 p-2">
              {classes.map((c) => {
                const idStr = String(c.id);
                const checked = selectedClassIds.includes(idStr);
                return (
                  <label key={c.id} className="inline-flex items-center gap-2 text-[11px]">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => {
                        setSelectedClassIds((prev) =>
                          e.target.checked
                            ? Array.from(new Set([...prev, idStr]))
                            : prev.filter((x) => x !== idStr)
                        );
                      }}
                    />
                    <span>{c.name}</span>
                  </label>
                );
              })}
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Tipe</label>
            <select
              name="type"
              value={form.type}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="multiple_choice">Pilihan Ganda</option>
              <option value="essay">Essay</option>
              <option value="mixed">Campuran</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2 md:col-span-2">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Mulai</label>
              <input
                type="datetime-local"
                name="startDate"
                value={form.startDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Batas Akhir</label>
              <input
                type="datetime-local"
                name="dueDate"
                value={form.dueDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px]"
              />
            </div>
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] text-slate-600">Durasi (menit)</label>
            <input
              type="number"
              min="1"
              name="durationMinutes"
              value={form.durationMinutes}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px]"
              placeholder="contoh: 30"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] text-slate-600">Batas Nilai Lulus (0-100)</label>
            <input
              type="number"
              min="0"
              max="100"
              name="passScore"
              value={form.passScore || ""}
              onChange={handleChange}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px]"
              placeholder="contoh: 70"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] text-slate-600">Lampiran (Video/Dokumen)</label>
            <input
              type="file"
              name="file"
              onChange={handleChange}
              accept="video/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation"
              className="w-full text-[11px]"
            />
          </div>
          <div className="space-y-1 md:col-span-2">
            <label className="text-[11px] text-slate-600">Konten HTML (opsional)</label>
            <textarea
              name="contentHtml"
              value={form.contentHtml}
              onChange={handleChange}
              rows={3}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] resize-none"
              placeholder="Instruksi tambahan (HTML sederhana)"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center rounded-lg bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm disabled:opacity-60"
            >
              {saving ? "Menyimpan..." : "Simpan Tugas"}
            </button>
          </div>
        </form>
        <div className="pt-3 border-t border-slate-100">
          <p className="font-semibold text-slate-900 mb-2">
            Tambah Pertanyaan{" "}
            {createdId
              ? `(ID ${createdId}${createdIds.length > 1 ? ` + ${createdIds.length - 1} kelas` : ""})`
              : ""}
          </p>
          <form onSubmit={handleQCreate} className="grid gap-2 md:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Nomor Urut</label>
              <input
                name="sortOrder"
                value={qForm.sortOrder}
                onChange={handleQChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                placeholder="0"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] text-slate-600">Tipe</label>
              <select
                name="type"
                value={qForm.type}
                onChange={handleQChange}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
              >
                <option value="multiple_choice">Pilihan Ganda</option>
                <option value="essay">Essay</option>
              </select>
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-[11px] text-slate-600">Pertanyaan</label>
              <textarea
                name="questionText"
                value={qForm.questionText}
                onChange={handleQChange}
                rows={2}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] resize-none"
              />
            </div>
            {qForm.type === "multiple_choice" && (
              <>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Opsi A</label>
                  <input
                    name="optionA"
                    value={qForm.optionA}
                    onChange={handleQChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Opsi B</label>
                  <input
                    name="optionB"
                    value={qForm.optionB}
                    onChange={handleQChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Opsi C</label>
                  <input
                    name="optionC"
                    value={qForm.optionC}
                    onChange={handleQChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] text-slate-600">Opsi D</label>
                  <input
                    name="optionD"
                    value={qForm.optionD}
                    onChange={handleQChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  />
                </div>
                <div className="space-y-1 md:col-span-2">
                  <label className="text-[11px] text-slate-600">Jawaban Benar</label>
                  <select
                    name="correctOption"
                    value={qForm.correctOption}
                    onChange={handleQChange}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
                  >
                    {["A", "B", "C", "D"].map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="inline-flex items-center rounded-lg bg-primary px-4 py-1.5 text-[11px] font-semibold text-white shadow-sm"
              >
                Buat
              </button>
            </div>
          </form>
          {createdId && (
            <div className="pt-3">
              <p className="text-[11px] font-semibold text-slate-700">Daftar Pertanyaan</p>
              <div className="space-y-1 mt-1">
                {questions.map((q) => (
                  <div key={q.id} className="rounded border border-slate-100 px-2 py-1">
                    <p className="text-[11px] font-semibold">
                      {q.sort_order}. {q.question_text}
                    </p>
                    {q.type === "multiple_choice" && (
                      <p className="text-[10px] text-slate-500">
                        A) {q.option_a} • B) {q.option_b} • C) {q.option_c} • D) {q.option_d} • Kunci: {q.correct_option}
                      </p>
                    )}
                    <div className="flex gap-2 mt-1">
                      <button
                        type="button"
                        className="inline-flex items-center rounded bg-amber-500 px-2 py-0.5 text-white"
                        onClick={() => {
                          setEditingQId(q.id);
                          setQForm({
                            sortOrder: String(q.sort_order ?? ""),
                            questionText: q.question_text || "",
                            type: q.type || "multiple_choice",
                            optionA: q.option_a || "",
                            optionB: q.option_b || "",
                            optionC: q.option_c || "",
                            optionD: q.option_d || "",
                            correctOption: q.correct_option || "A"
                          });
                        }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="inline-flex items-center rounded bg-red-500 px-2 py-0.5 text-white"
                        onClick={async () => {
                          const ok = window.confirm("Hapus pertanyaan ini?");
                          if (!ok) return;
                          await del(`/assignments/${createdId}/questions/${q.id}`);
                          const res = await get(`/assignments/${createdId}/questions`);
                          setQuestions(res.data || []);
                        }}
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
                {questions.length === 0 && (
                  <p className="text-[11px] text-slate-500">Belum ada pertanyaan.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">Memuat tugas...</p>
      )}
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs">
        {items.length === 0 && !loading && (
          <p className="text-[11px] text-slate-500">
            Belum ada tugas yang Anda buat.
          </p>
        )}
        {items.length > 0 && (
          <div className="space-y-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 px-2 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {item.subject_name} • {item.class_name}
                  </p>
                  <p className="text-[10px] text-slate-400">
                    Tipe: {item.type}
                  </p>
                </div>
                <div className="text-right text-[10px] text-slate-400">
                  <p>
                    Mulai:{" "}
                    {item.start_date
                      ? String(item.start_date).slice(0, 16)
                      : "-"}
                  </p>
                  <p>
                    Deadline:{" "}
                    {item.due_date ? String(item.due_date).slice(0, 16) : "-"}
                  </p>
                  <div className="flex items-center gap-2 justify-end mt-1">
                    {/* tombol Edit dibatalkan */}
                    {item.file_path ? (
                      <a
                        href={
                          item.file_path.startsWith("http")
                            ? item.file_path
                            : `${API_BASE}/${String(item.file_path).replace(/^\/+/, "")}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center rounded bg-primary px-2 py-1 text-white"
                      >
                        Buka
                      </a>
                    ) : (
                      <span className="text-[10px] text-slate-400">Tanpa lampiran</span>
                    )}
                    <button
                      type="button"
                      className="inline-flex items-center rounded bg-red-500 px-2 py-1 text-white"
                      onClick={async () => {
                        const ok = window.confirm("Hapus tugas ini beserta pertanyaan dan jawaban?");
                        if (!ok) return;
                        await del(`/assignments/${item.id}`);
                        const res = await get("/assignments");
                        const rows = res.data || [];
                        setItems(rows.filter((a) => a.teacher_id === teacherId));
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* menu edit dibatalkan */}
    </div>
  );
}

// GroupClassesEditor dihapus karena menu edit dibatalkan
function GuruPenilaianPage() {
  const { get, auth } = useApi();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [loadingAns, setLoadingAns] = useState(false);
  const [ansMeta, setAnsMeta] = useState({});

  const teacherId = auth?.user?.id;

  useEffect(() => {
    if (!teacherId) return;
    setLoading(true);
    get("/assignments")
      .then(async (res) => {
        const rows = res.data || [];
        const list = rows.filter((a) => a.teacher_id === teacherId);
        setAssignments(list);
        try {
          const metas = {};
          await Promise.all(
            list.map(async (it) => {
              const r = await get(`/assignments/${it.id}/answers`);
              const arr = r.data || [];
              const names = Array.from(
                new Set(arr.map((a) => a.student_name).filter(Boolean))
              );
              metas[it.id] = {
                count: names.length,
                names: names.slice(0, 3)
              };
            })
          );
          setAnsMeta(metas);
        } catch {
          /* ignore meta failures */
        }
      })
      .finally(() => setLoading(false));
  }, [get, teacherId]);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Penilaian</h1>
        <p className="text-xs text-slate-500">
          Lihat daftar tugas yang Anda buat sebagai dasar penilaian murid.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">
          Memuat daftar tugas untuk penilaian...
        </p>
      )}
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs">
        {assignments.length === 0 && !loading && (
          <p className="text-[11px] text-slate-500">
            Belum ada tugas yang dapat dinilai.
          </p>
        )}
        {assignments.length > 0 && (
          <div className="space-y-2">
            {assignments.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 px-2 py-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-slate-900 truncate">
                    {item.title}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {item.subject_name} • {item.class_name}
                  </p>
                  <p className="text-[10px] text-slate-400 truncate">
                    {ansMeta[item.id]
                      ? `Nama Siswa: ${ansMeta[item.id].names.join(", ")}${ansMeta[item.id].count > ansMeta[item.id].names.length ? ` (+${ansMeta[item.id].count - ansMeta[item.id].names.length})` : ""}`
                      : "Nama Siswa: -"}
                  </p>
                </div>
                <div className="text-right text-[10px] text-slate-400">
                  <p>
                    Jenis: {item.type}
                  </p>
                  <p>
                    Deadline:{" "}
                    {item.due_date ? String(item.due_date).slice(0, 16) : "-"}
                  </p>
                  <button
                    type="button"
                    className={`mt-1 inline-flex items-center rounded px-2 py-1 text-white ${item.viewed ? "bg-emerald-600" : "bg-primary"}`}
                    onClick={async () => {
                      setActive(item);
                      setLoadingAns(true);
                      try {
                        const res = await get(`/assignments/${item.id}/answers`);
                        setAnswers(res.data || []);
                        await post(`/assignments/${item.id}/mark-viewed`);
                        setAssignments((list) =>
                          list.map((x) => (x.id === item.id ? { ...x, viewed: 1 } : x))
                        );
                      } finally {
                        setLoadingAns(false);
                      }
                    }}
                  >
                    Lihat Jawaban
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {active && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-4">
          <div className="relative w-full max-w-4xl rounded-xl bg-white p-4 text-xs">
            <button
              type="button"
              onClick={() => {
                setActive(null);
                setAnswers([]);
              }}
              className="absolute right-3 top-3 text-slate-500 hover:text-slate-700"
            >
              ✕
            </button>
            <p className="text-sm font-semibold text-slate-900">
              Jawaban Murid • {active.title} ({active.subject_name} • {active.class_name})
            </p>
            {loadingAns && (
              <p className="text-[11px] text-slate-500 mt-2">Memuat jawaban...</p>
            )}
            {!loadingAns && answers.length === 0 && (
              <p className="text-[11px] text-slate-500 mt-2">Belum ada jawaban terkumpul.</p>
            )}
            {!loadingAns && answers.length > 0 && (
              <div className="mt-3 max-h-[65vh] overflow-auto">
                <table className="w-full text-[11px]">
                  <thead>
                    <tr className="text-left text-slate-600">
                      <th className="py-1 pr-2">Murid</th>
                      <th className="py-1 pr-2">Pertanyaan</th>
                      <th className="py-1 pr-2">Jawaban</th>
                      <th className="py-1 pr-2">Waktu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {answers.map((a) => (
                      <tr key={a.id} className="border-t border-slate-100">
                        <td className="py-1 pr-2 text-slate-900">{a.student_name} {a.student_number ? `• NIS: ${a.student_number}` : ""}</td>
                        <td className="py-1 pr-2 text-slate-700">
                          {a.question_text}
                        </td>
                        <td className="py-1 pr-2">
                          {a.question_type === "multiple_choice"
                            ? `Pilihan: ${a.selected_option || "-"} ${a.is_correct === 1 ? "✓" : a.is_correct === 0 ? "✕" : ""}`
                            : a.answer_text || "-"}
                        </td>
                        <td className="py-1 pr-2 text-slate-500">
                          {a.created_at ? String(a.created_at).slice(0, 16) : "-"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function GuruKelasPage() {
  const { get, post, auth } = useApi();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [students, setStudents] = useState([]);
  const [active, setActive] = useState(null);
  const [form, setForm] = useState({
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
  const [saving, setSaving] = useState(false);

  const teacherId = auth?.user?.id;

  useEffect(() => {
    if (!teacherId) return;
    setLoading(true);
    Promise.all([get("/materials"), get("/assignments")])
      .then(([materialsRes, assignmentsRes]) => {
        const materials = (materialsRes.data || []).filter(
          (m) => m.teacher_id === teacherId
        );
        const assignments = (assignmentsRes.data || []).filter(
          (a) => a.teacher_id === teacherId
        );
        const map = new Map();
        materials.forEach((m) => {
          const key = m.class_id;
          if (!key) return;
          if (!map.has(key)) {
            map.set(key, {
              id: key,
              name: m.class_name,
              subjects: new Set()
            });
          }
          map.get(key).subjects.add(m.subject_name);
        });
        assignments.forEach((a) => {
          const key = a.class_id;
          if (!key) return;
          if (!map.has(key)) {
            map.set(key, {
              id: key,
              name: a.class_name,
              subjects: new Set()
            });
          }
          map.get(key).subjects.add(a.subject_name);
        });
        const list = Array.from(map.values()).map((item) => ({
          id: item.id,
          name: item.name,
          subjects: Array.from(item.subjects)
        }));
        setClasses(list);
      })
      .finally(() => setLoading(false));
  }, [get, teacherId]);

  async function openStudentsForClass(classId) {
    const res = await get(`/students?classId=${classId}`);
    setStudents(res.data || []);
    setActive(classId);
    setForm((f) => ({ ...f, classId: String(classId) }));
  }

  function editStudent(s) {
    setForm({
      userId: s.user_id,
      fullName: s.full_name || s.user_name || "",
      nickName: s.nick_name || "",
      studentNumber: s.student_number || "",
      birthPlace: s.birth_place || "",
      birthDate: s.birth_date ? String(s.birth_date).slice(0, 10) : "",
      gender: s.gender || "",
      religion: s.religion || "",
      childOrder:
        typeof s.child_order === "number" ? String(s.child_order) : "",
      parentName: s.parent_name || "",
      parentAddress: s.parent_address || "",
      parentPhone: s.parent_phone || "",
      classId: String(s.user_class_id || "")
    });
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.userId) {
      window.alert("Pilih murid terlebih dahulu.");
      return;
    }
    setSaving(true);
    try {
      await post("/students", {
        ...form
      });
      const res = await get(`/students?classId=${form.classId}`);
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

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Kelas dan Murid
        </h1>
        <p className="text-xs text-slate-500">
          Daftar kelas yang Anda ampu beserta mata pelajarannya.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">
          Memuat daftar kelas yang Anda ampu...
        </p>
      )}
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-2">
        {classes.length === 0 && !loading && (
          <p className="text-[11px] text-slate-500">
            Belum ada kelas yang terkait dengan materi atau tugas Anda.
          </p>
        )}
        {classes.map((item) => (
          <div
            key={item.id}
            className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 px-2 py-2"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-slate-900">
                {item.name}
              </p>
              <p className="text-[10px] text-slate-500">
                Mata pelajaran:{" "}
                {item.subjects.length > 0
                  ? item.subjects.join(", ")
                  : "Belum ada"}
              </p>
            </div>
            <div className="text-right">
              <button
                type="button"
                onClick={() => openStudentsForClass(item.id)}
                className="text-[10px] inline-flex items-center rounded bg-primary px-2 py-1 text-white"
              >
                Kelola Profil Siswa
              </button>
            </div>
          </div>
        ))}
      </div>
      {active && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-4">
          <div className="relative w-full max-w-5xl rounded-xl bg-white p-4 text-xs">
            <button
              type="button"
              onClick={() => {
                setActive(null);
                setStudents([]);
              }}
              className="absolute right-3 top-3 text-slate-500 hover:text-slate-700"
            >
              ✕
            </button>
            <p className="text-sm font-semibold text-slate-900">
              Profil Siswa • {classes.find((c) => c.id === active)?.name}
            </p>
            <div className="grid gap-4 md:grid-cols-2 mt-3">
              <div className="rounded border border-slate-200 p-3 max-h-[60vh] overflow-auto">
                <p className="text-[11px] font-semibold text-slate-800 mb-2">
                  Daftar Siswa Kelas
                </p>
                {students.length === 0 && (
                  <p className="text-[11px] text-slate-500">
                    Belum ada profil yang tercatat untuk kelas ini.
                  </p>
                )}
                {students.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 px-2 py-2 mb-2"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-slate-900 truncate">
                        {s.user_name}
                      </p>
                      <p className="text-[10px] text-slate-500 truncate">
                        {s.user_email}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        NIS: {s.student_number || "-"} • Panggilan: {s.nick_name || "-"}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => editStudent(s)}
                      className="text-[10px] text-primary hover:underline"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
              <form onSubmit={handleSubmit} className="rounded border border-slate-200 p-3 grid gap-2">
                <p className="text-[11px] font-semibold text-slate-800">Form Profil Siswa</p>
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">User ID</label>
                    <input
                      name="userId"
                      value={form.userId}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                      placeholder="Masukkan ID user murid"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Kelas</label>
                    <input
                      name="classId"
                      value={form.classId}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Nama Lengkap</label>
                    <input
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Nama Panggilan</label>
                    <input
                      name="nickName"
                      value={form.nickName}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">No Induk Siswa</label>
                    <input
                      name="studentNumber"
                      value={form.studentNumber}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Tempat Lahir</label>
                    <input
                      name="birthPlace"
                      value={form.birthPlace}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Tanggal Lahir</label>
                    <input
                      type="date"
                      name="birthDate"
                      value={form.birthDate}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Jenis Kelamin</label>
                    <select
                      name="gender"
                      value={form.gender}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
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
                      value={form.religion}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Anak ke</label>
                    <input
                      name="childOrder"
                      value={form.childOrder}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Nama Orang Tua/Wali</label>
                    <input
                      name="parentName"
                      value={form.parentName}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">Alamat Orang Tua/Wali</label>
                    <input
                      name="parentAddress"
                      value={form.parentAddress}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-slate-600">No HP Orang Tua/Wali</label>
                    <input
                      name="parentPhone"
                      value={form.parentPhone}
                      onChange={handleChange}
                      className="w-full rounded border border-slate-200 px-2 py-1"
                    />
                  </div>
                </div>
                <div className="pt-1">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex items-center rounded bg-primary px-3 py-1.5 text-white"
                  >
                    {saving ? "Menyimpan..." : "Simpan Profil"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GuruProfilPage() {
  const { auth } = useApi();
  const user = auth?.user;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Profil Saya</h1>
        <p className="text-xs text-slate-500">
          Informasi akun guru yang digunakan untuk masuk ke sistem.
        </p>
      </div>
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-2">
        <p className="text-[11px]">
          <span className="font-semibold text-slate-700">Nama:</span>{" "}
          {user?.name}
        </p>
        <p className="text-[11px]">
          <span className="font-semibold text-slate-700">Email:</span>{" "}
          {user?.email}
        </p>
        <p className="text-[11px]">
          <span className="font-semibold text-slate-700">Role:</span>{" "}
          {user?.role}
        </p>
      </div>
    </div>
  );
}

function GuruPengaturanPage() {
  return (
    <GuruSection
      title="Pengaturan"
      description="Atur preferensi tampilan dan cara Anda menggunakan dashboard guru."
    />
  );
}

function GuruRaporPage() {
  const { get } = useApi();
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [studentList, setStudentList] = useState([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");

  useEffect(() => {
    get("/classes")
      .then((res) => setClasses(res.data || []))
      .catch(() => {});
  }, [get]);

  async function loadReport() {
    if (!selectedClassId) {
      setRows([]);
      setStudentList([]);
      return;
    }
    setLoading(true);
    try {
      const [studentsRes] = await Promise.all([
        get("/students", { params: { classId: selectedClassId } })
      ]);
      const students = studentsRes.data || [];
      setStudentList(students);
      if (students.length === 0) {
        setRows([]);
        return;
      }
      const gradeResponses = await Promise.all(
        students.map((s) =>
          get(`/grades/student/${s.user_id}`).catch(() => ({ data: [] }))
        )
      );
      const all = [];
      gradeResponses.forEach((res, index) => {
        const grades = res.data || [];
        const st = students[index];
        grades.forEach((g) => {
          all.push({
            student_id: st.user_id,
            student_name: st.full_name || st.user_name || "",
            student_number: st.student_number || "",
            class_id: st.user_class_id,
            class_name: st.class_name || "",
            subject_id: g.subject_id,
            subject_name: g.subject_name,
            assignment_id: g.assignment_id,
            assignment_title: g.assignment_title,
            score: g.score
          });
        });
      });
      setRows(all);
    } finally {
      setLoading(false);
    }
  }

  const grouped = {};
  studentList.forEach((st) => {
    const sid = st.user_id;
    if (!sid) return;
    if (!grouped[sid]) {
      grouped[sid] = {
        studentId: sid,
        name: st.full_name || st.user_name || "",
        nis: st.student_number || "",
        className: st.class_name || "",
        subjects: {}
      };
    }
  });
  rows.forEach((r) => {
    const sid = r.student_id;
    if (!sid) return;
    if (!grouped[sid]) {
      grouped[sid] = {
        studentId: sid,
        name: r.student_name,
        nis: r.student_number,
        className: r.class_name,
        subjects: {}
      };
    }
    if (!r.subject_id) return;
    if (!grouped[sid].subjects[r.subject_id]) {
      grouped[sid].subjects[r.subject_id] = {
        subjectId: r.subject_id,
        subjectName: r.subject_name,
        scores: []
      };
    }
    if (r.score !== null && r.score !== undefined) {
      grouped[sid].subjects[r.subject_id].scores.push(Number(r.score));
    }
  });
  const students = Object.values(grouped).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  const subjectIds = Array.from(
    new Set(
      rows
        .filter((r) => r.subject_id)
        .map((r) => `${r.subject_id}|${r.subject_name}`)
    )
  )
    .map((key) => {
      const [id, name] = key.split("|");
      return { id: Number(id), name };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  function computeScore(subj) {
    if (!subj || !subj.scores.length) return null;
    const sum = subj.scores.reduce((acc, v) => acc + v, 0);
    return sum / subj.scores.length;
  }
  function computePredikat(score) {
    if (score === null || score === undefined) return "";
    if (score < 65) return "D";
    if (score < 77) return "C";
    if (score < 89) return "B";
    return "A";
  }
  function computeAvgAll(stu) {
    const vals = subjectIds
      .map((s) => computeScore(stu.subjects[s.id]))
      .filter((v) => v !== null);
    if (!vals.length) return null;
    const sum = vals.reduce((a, v) => a + v, 0);
    return sum / vals.length;
  }

  useEffect(() => {
    if (!selectedStudentId && students.length > 0) {
      setSelectedStudentId(String(students[0].studentId));
    }
  }, [students, selectedStudentId]);

  const activeStudent =
    students.find((st) => String(st.studentId) === selectedStudentId) || null;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Rapor</h1>
        <p className="text-xs text-slate-500">
          Rekap nilai tugas semua guru per kelas dan per siswa.
        </p>
      </div>
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Kelas</label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px]"
            >
              <option value="">Pilih kelas</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[11px] text-slate-600">Nama Siswa</label>
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              disabled={students.length === 0}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-[11px] disabled:bg-slate-100"
            >
              {students.length === 0 && <option value="">-</option>}
              {students.map((st) => (
                <option key={st.studentId} value={st.studentId}>
                  {st.name}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={loadReport}
            disabled={!selectedClassId || loading}
            className="inline-flex items-center rounded bg-primary px-4 py-1.5 text-[11px] font-semibold text-white disabled:opacity-60"
          >
            {loading ? "Memuat..." : "Tampilkan Rapor"}
          </button>
        </div>
        {students.length === 0 && !loading && selectedClassId && (
          <p className="text-[11px] text-slate-500 mt-2">
            Belum ada nilai untuk kelas ini.
          </p>
        )}
        {students.length > 0 && (
          <div className="mt-3 border border-slate-200 rounded-lg overflow-auto">
            <table className="min-w-full text-[11px]">
              <thead className="bg-slate-50">
                <tr>
                  <th className="border-b border-slate-200 px-2 py-1 text-left">
                    No
                  </th>
                  <th className="border-b border-slate-200 px-2 py-1 text-left">
                    Nama Siswa
                  </th>
                  <th className="border-b border-slate-200 px-2 py-1 text-left">
                    NIS
                  </th>
                  <th className="border-b border-slate-200 px-2 py-1 text-center">
                    Rata-rata
                  </th>
                  <th className="border-b border-slate-200 px-2 py-1 text-center">
                    Predikat
                  </th>
                  {subjectIds.map((s) => (
                    <th
                      key={s.id}
                      className="border-b border-slate-200 px-2 py-1 text-center"
                    >
                      {s.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((st, idx) => (
                  <tr key={st.studentId} className="odd:bg-white even:bg-slate-50/60">
                    <td className="border-b border-slate-100 px-2 py-1 align-top">
                      {idx + 1}
                    </td>
                    <td className="border-b border-slate-100 px-2 py-1 align-top">
                      {st.name}
                    </td>
                    <td className="border-b border-slate-100 px-2 py-1 align-top">
                      {st.nis || "-"}
                    </td>
                    {(() => {
                      const avg = computeAvgAll(st);
                      const p = computePredikat(avg);
                      return (
                        <>
                          <td className="border-b border-slate-100 px-2 py-1 text-center align-top">
                            {avg !== null ? avg.toFixed(1) : "-"}
                          </td>
                          <td className="border-b border-slate-100 px-2 py-1 text-center align-top">
                            {p || "-"}
                          </td>
                        </>
                      );
                    })()}
                    {subjectIds.map((s) => {
                      const subj = st.subjects[s.id];
                      const score = computeScore(subj);
                      return (
                        <td
                          key={s.id}
                          className="border-b border-slate-100 px-2 py-1 text-center align-top"
                        >
                          {score !== null ? `${score.toFixed(1)} (${computePredikat(score)})` : "-"}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {activeStudent && (
        <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold text-slate-900">
                Rapor Peserta Didik
              </p>
              <p className="text-[11px] text-slate-600">
                Tampilannya disesuaikan dengan format rapor dan dapat disimpan sebagai PDF.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center rounded bg-primary px-3 py-1.5 text-[11px] font-semibold text-white"
            >
              Cetak / Simpan PDF
            </button>
          </div>
          <div className="border border-slate-200 rounded-lg p-3 space-y-3">
            <div className="text-center border-b border-slate-200 pb-2">
              <p className="text-[11px] font-semibold text-slate-900">
                RAPOR PESERTA DIDIK DAN PROFIL PESERTA DIDIK
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[11px]">
              <div className="space-y-1">
                <p>
                  Nama: <span className="font-semibold">{activeStudent.name}</span>
                </p>
                <p>
                  Nomor Induk:{" "}
                  <span className="font-semibold">{activeStudent.nis || "-"}</span>
                </p>
                <p>
                  Kelas:{" "}
                  <span className="font-semibold">
                    {activeStudent.className ||
                      classes.find((c) => String(c.id) === selectedClassId)?.name ||
                      "-"}
                  </span>
                </p>
              </div>
              <div className="space-y-1">
                <p>
                  Semester: <span className="font-semibold">1 (Satu)</span>
                </p>
                <p>
                  Tahun Pelajaran:{" "}
                  <span className="font-semibold">
                    {new Date().getFullYear()}/{new Date().getFullYear() + 1}
                  </span>
                </p>
                <p>
                  Tanggal Rapor:{" "}
                  <span className="font-semibold">
                    {new Date().toLocaleDateString("id-ID")}
                  </span>
                </p>
              </div>
            </div>
            <div className="border border-slate-200 rounded-lg p-2 mt-1">
              <p className="text-[11px] font-semibold text-slate-900 mb-1">
                B. Pengetahuan dan Keterampilan
              </p>
              <table className="w-full text-[10px] border border-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="border border-slate-200 px-1 py-1 w-6">No</th>
                    <th className="border border-slate-200 px-1 py-1">
                      Muatan Pelajaran
                    </th>
                    <th className="border border-slate-200 px-1 py-1 w-16">
                      Nilai
                    </th>
                    <th className="border border-slate-200 px-1 py-1 w-12">
                      Predikat
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {subjectIds.map((s, idx) => {
                    const subj = activeStudent.subjects[s.id];
                    const score = computeScore(subj);
                    const pred = computePredikat(score);
                    return (
                      <tr key={s.id} className="odd:bg-white even:bg-slate-50/40">
                        <td className="border border-slate-200 px-1 py-1 text-center">
                          {idx + 1}
                        </td>
                        <td className="border border-slate-200 px-1 py-1">
                          {s.name}
                        </td>
                        <td className="border border-slate-200 px-1 py-1 text-center">
                          {score !== null ? score.toFixed(1) : "-"}
                        </td>
                        <td className="border border-slate-200 px-1 py-1 text-center">
                          {pred || "-"}
                        </td>
                      </tr>
                    );
                  })}
                  {subjectIds.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="border border-slate-200 px-1 py-1 text-center text-slate-500"
                      >
                        Belum ada data nilai mata pelajaran.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="grid grid-cols-2 gap-3 text-[10px] mt-2">
              <div className="space-y-2">
                <p className="font-semibold text-slate-900">C. Ekstrakurikuler</p>
                <div className="h-16 border border-slate-200 rounded p-2" />
                <p className="font-semibold text-slate-900">D. Saran-saran</p>
                <div className="h-16 border border-slate-200 rounded p-2" />
              </div>
              <div className="space-y-2">
                <p className="font-semibold text-slate-900">E. Tinggi dan Berat Badan</p>
                <div className="h-16 border border-slate-200 rounded p-2" />
                <p className="font-semibold text-slate-900">H. Ketidakhadiran</p>
                <div className="h-16 border border-slate-200 rounded p-2" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
