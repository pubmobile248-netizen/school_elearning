import React, { useEffect, useState } from "react";
import { Route, Routes } from "react-router-dom";
import DashboardLayout from "../../components/layout/DashboardLayout.jsx";
import StatCard from "../../components/dashboard/StatCard.jsx";
import { useApi } from "../../services/api.js";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const menu = [
  { to: "/murid", label: "Dashboard", end: true },
  { to: "/murid/materi", label: "Materi" },
  { to: "/murid/tugas", label: "Tugas" },
  { to: "/murid/nilai", label: "Nilai" },
  { to: "/murid/kelas", label: "Kelas & Guru" },
  { to: "/murid/profil", label: "Profil Saya" }
];

export default function MuridDashboard() {
  return (
    <DashboardLayout menu={menu}>
      <Routes>
        <Route index element={<MuridOverview />} />
        <Route path="materi" element={<MuridMateriPage />} />
        <Route path="tugas" element={<MuridTugasPage />} />
        <Route path="nilai" element={<MuridNilaiPage />} />
        <Route path="kelas" element={<MuridKelasPage />} />
        <Route path="profil" element={<MuridProfilPage />} />
        <Route path="*" element={<MuridOverview />} />
      </Routes>
    </DashboardLayout>
  );
}

function MuridOverview() {
  const { get, auth } = useApi();
  const [stats, setStats] = useState({
    activeAssignments: 0,
    nearDeadline: 0,
    avgScore: null,
    materialsCount: 0
  });
  const [loading, setLoading] = useState(false);

  const studentId = auth?.user?.id;

  useEffect(() => {
    if (!studentId) return;
    async function load() {
      setLoading(true);
      try {
        const [assignmentsRes, gradesRes, materialsRes] = await Promise.all([
          get("/assignments"),
          get(`/grades/student/${studentId}`),
          get("/materials")
        ]);
        const assignments = assignmentsRes.data || [];
        const grades = gradesRes.data || [];
        const materials = materialsRes.data || [];

        const now = new Date();
        const threeDaysMs = 3 * 24 * 60 * 60 * 1000;
        const nearDeadline = assignments.filter((a) => {
          if (!a.due_date) return false;
          const due = new Date(a.due_date);
          const diff = due.getTime() - now.getTime();
          return diff >= 0 && diff <= threeDaysMs;
        }).length;

        let avgScore = null;
        if (grades.length > 0) {
          const sum = grades.reduce(
            (acc, g) => acc + Number(g.score || 0),
            0
          );
          avgScore = sum / grades.length;
        }

        setStats({
          activeAssignments: assignments.length,
          nearDeadline,
          avgScore,
          materialsCount: materials.length
        });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [get, studentId]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Dashboard Murid
        </h1>
        <p className="text-xs text-slate-500">
          Lihat materi, kerjakan tugas online, dan pantau nilai.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">
          Memuat ringkasan belajar Anda...
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-4">
        <StatCard
          label="Tugas Aktif"
          value={stats.activeAssignments}
          accent="Segera dikerjakan"
        />
        <StatCard
          label="Mendekati Deadline"
          value={stats.nearDeadline}
        />
        <StatCard
          label="Rata-rata Nilai"
          value={
            stats.avgScore !== null ? stats.avgScore.toFixed(1) : "-"
          }
        />
        <StatCard
          label="Jumlah Materi"
          value={stats.materialsCount}
        />
      </div>
    </div>
  );
}

function MuridSection({ title, description }) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">{title}</h1>
        {description && (
          <p className="text-xs text-slate-500">{description}</p>
        )}
      </div>
      <div className="rounded-xl border border-dashed border-slate-200 bg-white p-4 text-xs text-slate-600">
        Halaman modul {title.toLowerCase()} murid, siap diisi dengan komponen
        materi, tugas, dan nilai.
      </div>
    </div>
  );
}

function MuridMateriPage() {
  const { get, auth } = useApi();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const classId = auth?.user?.class_id || auth?.user?.classId || null;

  function resolveMaterialUrl(p) {
    if (!p) return null;
    if (String(p).startsWith("http")) return p;
    const s = String(p).replace(/\\/g, "/");
    const i = s.toLowerCase().indexOf("uploads/");
    const rel = i >= 0 ? s.slice(i) : s.replace(/^\/+/, "");
    return `${API_BASE}/${rel}`;
  }

  useEffect(() => {
    setLoading(true);
    get("/materials")
      .then((res) => {
        const rows = res.data || [];
        if (classId) {
          setItems(rows.filter((m) => m.class_id === classId));
        } else {
          setItems(rows);
        }
      })
      .finally(() => setLoading(false));
  }, [get, classId]);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Materi</h1>
        <p className="text-xs text-slate-500">
          Daftar materi yang dapat Anda baca dari berbagai mata pelajaran.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">Memuat materi...</p>
      )}
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs">
        {items.length === 0 && !loading && (
          <p className="text-[11px] text-slate-500">
            Belum ada materi yang tersedia.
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
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MuridTugasPage() {
  const { get, post, auth } = useApi();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [timerLeft, setTimerLeft] = useState(null);
  const [result, setResult] = useState(null);
  const classId = auth?.user?.class_id || auth?.user?.classId || null;

  useEffect(() => {
    setLoading(true);
    get("/assignments")
      .then((res) => {
        const rows = res.data || [];
        if (classId) {
          setItems(rows.filter((a) => a.class_id === classId));
        } else {
          setItems(rows);
        }
      })
      .finally(() => setLoading(false));
  }, [get, classId]);

  function isVisible(item) {
    if (!item.start_date) return true;
    try {
      const now = new Date();
      const d = new Date(item.start_date);
      const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      const startDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      return nowDate >= startDate;
    } catch {
      return true;
    }
  }

  function resolveStatus(item) {
    if (!item.start_date && !item.due_date) return "Aktif";
    const now = new Date();
    const start = item.start_date ? new Date(item.start_date) : null;
    const due = item.due_date ? new Date(item.due_date) : null;
    if (due && now > due) return "Sudah lewat";
    if (start && now < start) return "Belum mulai";
    return "Aktif";
  }

  function getStartKey(assignmentId) {
    return `assignmentTimer:${assignmentId}`;
  }

  function computeLeft(a) {
    const now = Date.now();
    const dur = Number(a.duration_minutes || a.durationMinutes || 0);
    const dueMs = a.due_date ? new Date(a.due_date).getTime() : null;

    let endByDuration = null;
    if (dur > 0) {
      const startedAtStr = localStorage.getItem(getStartKey(a.id));
      if (startedAtStr) {
        const startedAt = new Date(startedAtStr).getTime();
        endByDuration = startedAt + dur * 60 * 1000;
      }
    }

    let endAt = null;
    if (endByDuration && dueMs) {
      endAt = Math.min(endByDuration, dueMs);
    } else if (endByDuration) {
      endAt = endByDuration;
    } else if (dueMs) {
      endAt = dueMs;
    } else {
      return null;
    }

    const diffSec = Math.floor((endAt - now) / 1000);
    return Math.max(0, diffSec);
  }

  useEffect(() => {
    if (!active) return;
    const tick = () => setTimerLeft(computeLeft(active));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [active]);

  const expired = active && timerLeft !== null && timerLeft <= 0;
  const hasSubmitted = !!result?.attempted;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Tugas</h1>
        <p className="text-xs text-slate-500">
          Lihat daftar tugas online yang perlu Anda kerjakan.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">Memuat tugas...</p>
      )}
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs">
        {items.length === 0 && !loading && (
          <p className="text-[11px] text-slate-500">
            Belum ada tugas yang tersedia.
          </p>
        )}
        {items.length > 0 && (
          <div className="space-y-2">
            {items.filter(isVisible).map((item) => (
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
                    Jenis: {item.type}
                  </p>
                </div>
                <div className="text-right text-[10px] text-slate-400">
                  <p>
                    Mulai: {item.start_date ? String(item.start_date).slice(0, 16) : "-"}
                  </p>
                  <p>
                    Deadline: {item.due_date ? String(item.due_date).slice(0, 16) : "-"}
                  </p>
                  <p className="mt-1">Status: {resolveStatus(item)}</p>
                  <button
                    type="button"
                    onClick={async () => {
                      if (!localStorage.getItem(getStartKey(item.id))) {
                        localStorage.setItem(
                          getStartKey(item.id),
                          new Date().toISOString()
                        );
                      }
                      setActive(item);
                      const [qRes, resResult] = await Promise.all([
                        get(`/assignments/${item.id}/questions`),
                        get(`/assignments/${item.id}/result`).catch(() => ({ data: null }))
                      ]);
                      setQuestions(qRes.data || []);
                      setAnswers({});
                      setTimerLeft(computeLeft(item));
                      const data = resResult.data;
                      if (data && data.attempted) {
                        setResult(data);
                      } else {
                        setResult(null);
                      }
                    }}
                    className="mt-1 inline-flex items-center rounded bg-primary px-2 py-1 text-white"
                  >
                    Ambil Tugas
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {active && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center px-4">
          <div className="relative w-full max-w-3xl rounded-xl bg-white p-4 text-xs">
            <button
              type="button"
              onClick={() => {
                setActive(null);
                setQuestions([]);
                setAnswers({});
              }}
              className="absolute right-3 top-3 text-slate-500 hover:text-slate-700"
            >
              ✕
            </button>
            <p className="text-sm font-semibold text-slate-900">{active.title}</p>
            {active.content_html && (
              <div
                className="prose prose-sm max-w-none mt-2"
                dangerouslySetInnerHTML={{ __html: active.content_html }}
              />
            )}
            {active.duration_minutes && Number(active.duration_minutes) > 0 && (
              <div className="mt-2 flex items-center justify-between rounded border border-slate-200 p-2">
                <div className="text-[11px] text-slate-700">
                  Durasi: {active.duration_minutes} menit
                </div>
                <div className="text-[11px] font-semibold text-slate-900">
                  {timerLeft === null
                    ? "Belum dimulai"
                    : expired
                    ? "Waktu habis"
                    : `${String(Math.floor(timerLeft / 60)).padStart(2, "0")}:${String(timerLeft % 60).padStart(2, "0")}`}
                </div>
              </div>
            )}
            {active.file_path && (
              <div className="mt-2">
                <a
                  href={
                    active.file_path.startsWith("http")
                      ? active.file_path
                      : `${API_BASE}/${active.file_path.replace(/^\/+/, "")}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary underline"
                >
                  Unduh Lampiran
                </a>
              </div>
            )}
            <div className="mt-3 space-y-3 max-h-[60vh] overflow-auto">
              {questions.length === 0 && (
                <p className="text-slate-500">Belum ada pertanyaan.</p>
              )}
              {questions.map((q, idx) => (
                <div key={q.id} className="rounded border border-slate-200 p-2">
                  <p className="text-[11px] font-semibold">
                    {q.sort_order}. {q.question_text}
                  </p>
                  {q.type === "multiple_choice" ? (
                    <div className="grid grid-cols-2 gap-2 mt-1">
                      {["A", "B", "C", "D"].map((k) => {
                        const label =
                          k === "A"
                            ? q.option_a
                            : k === "B"
                            ? q.option_b
                            : k === "C"
                            ? q.option_c
                            : q.option_d;
                        return (
                          <label key={k} className="inline-flex items-center gap-2">
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              onChange={() =>
                                setAnswers((m) => ({ ...m, [q.id]: { selectedOption: k } }))
                              }
                              checked={answers[q.id]?.selectedOption === k}
                            disabled={expired || hasSubmitted}
                            />
                            <span>{k}) {label}</span>
                          </label>
                        );
                      })}
                    </div>
                  ) : (
                    <textarea
                      rows={3}
                      className="w-full rounded border border-slate-200 p-2 mt-1"
                      value={answers[q.id]?.answerText || ""}
                      onChange={(e) =>
                        setAnswers((m) => ({ ...m, [q.id]: { answerText: e.target.value } }))
                      }
                      placeholder="Jawaban Anda..."
                      disabled={expired || hasSubmitted}
                    />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between">
              {result && (
                <div className="text-[11px] text-slate-700">
                  <p>
                    Nilai: {result.score.toFixed(1)} dari 100 • Benar {result.correctAnswers} / {result.totalQuestions}
                  </p>
                  {result.pass != null && (
                    <p>
                      Keterangan: {result.pass ? "Lulus" : "Tidak Lulus"} {result.passScore != null ? `(KKM ${result.passScore})` : ""}
                    </p>
                  )}
                </div>
              )}
              <button
                type="button"
                disabled={
                  submitting ||
                  questions.length === 0 ||
                  (active.duration_minutes && timerLeft === null) ||
                  expired ||
                  hasSubmitted
                }
                onClick={async () => {
                  const ok = window.confirm(
                    "Yakin akan mengirim jawaban sekarang? Setelah dikirim, jawaban tidak bisa diubah lagi."
                  );
                  if (!ok) return;
                  setSubmitting(true);
                  try {
                    for (const q of questions) {
                      const a = answers[q.id] || {};
                      await post(`/assignments/${active.id}/answers`, {
                        questionId: q.id,
                        answerText: a.answerText || null,
                        selectedOption: a.selectedOption || null
                      });
                    }
                    const r = await get(`/assignments/${active.id}/result`);
                    setResult(r.data || null);
                  } catch (err) {
                    const msg = err?.response?.data?.message || "Gagal menyimpan jawaban.";
                    window.alert(msg);
                  } finally {
                    setSubmitting(false);
                  }
                }}
                className="inline-flex items-center rounded bg-primary px-3 py-1.5 text-white disabled:opacity-60"
              >
                {submitting ? "Menyimpan..." : result ? "Terkirim" : "Kirim Jawaban"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MuridNilaiPage() {
  const { get, auth } = useApi();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const studentId = auth?.user?.id;

  useEffect(() => {
    if (!studentId) return;
    setLoading(true);
    get(`/grades/student/${studentId}`)
      .then((res) => setItems(res.data || []))
      .finally(() => setLoading(false));
  }, [get, studentId]);

  let avgScore = null;
  if (items.length > 0) {
    const sum = items.reduce((acc, g) => acc + Number(g.score || 0), 0);
    avgScore = sum / items.length;
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Nilai</h1>
        <p className="text-xs text-slate-500">
          Rekap nilai tugas yang sudah dinilai oleh guru.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">Memuat nilai...</p>
      )}
      <div className="rounded-xl bg-white border border-slate-100 p-4 text-xs space-y-2">
        <p className="text-[11px] font-semibold text-slate-800">
          Rata-rata Nilai:{" "}
          {avgScore !== null ? avgScore.toFixed(1) : "-"}
        </p>
        {items.length === 0 && !loading && (
          <p className="text-[11px] text-slate-500">
            Belum ada nilai yang tercatat.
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
                    {item.assignment_title}
                  </p>
                  <p className="text-[10px] text-slate-500 truncate">
                    {item.subject_name}
                  </p>
                </div>
                <div className="text-right text-[10px] text-slate-400">
                  <p>Nilai: {Number(item.score).toFixed(1)}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function MuridKelasPage() {
  const { get } = useApi();
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([get("/classes"), get("/teachers")])
      .then(([classesRes, teachersRes]) => {
        setClasses(classesRes.data || []);
        setTeachers(teachersRes.data || []);
      })
      .finally(() => setLoading(false));
  }, [get]);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">
          Kelas dan Guru
        </h1>
        <p className="text-xs text-slate-500">
          Informasi kelas yang tersedia dan guru yang mengajar di sekolah.
        </p>
      </div>
      {loading && (
        <p className="text-[11px] text-slate-500">
          Memuat data kelas dan guru...
        </p>
      )}
      <div className="grid gap-4 md:grid-cols-2 text-xs">
        <div className="rounded-xl bg-white border border-slate-100 p-4 space-y-2">
          <p className="text-[11px] font-semibold text-slate-800">
            Daftar Kelas
          </p>
          {classes.length === 0 && !loading && (
            <p className="text-[11px] text-slate-500">
              Belum ada data kelas.
            </p>
          )}
          {classes.length > 0 && (
            <div className="space-y-1 max-h-64 overflow-auto">
              {classes.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border border-slate-100 px-2 py-1.5"
                >
                  <p className="text-[11px] font-semibold text-slate-900">
                    {c.name}
                  </p>
                  {c.grade_level && (
                    <p className="text-[10px] text-slate-500">
                      Jenjang: {c.grade_level}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="rounded-xl bg-white border border-slate-100 p-4 space-y-2">
          <p className="text-[11px] font-semibold text-slate-800">
            Daftar Guru
          </p>
          {teachers.length === 0 && !loading && (
            <p className="text-[11px] text-slate-500">
              Belum ada data guru.
            </p>
          )}
          {teachers.length > 0 && (
            <div className="space-y-1 max-h-64 overflow-auto">
              {teachers.map((t) => (
                <div
                  key={t.id}
                  className="flex items-center gap-2 rounded-lg border border-slate-100 px-2 py-1.5"
                >
                  <div className="h-7 w-7 rounded-full bg-slate-200 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold text-slate-900 truncate">
                      {t.full_name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate">
                      {t.specialization || "Guru"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function MuridProfilPage() {
  const { auth } = useApi();
  const user = auth?.user;

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-slate-900">Profil Saya</h1>
        <p className="text-xs text-slate-500">
          Informasi akun yang digunakan untuk masuk ke sistem.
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
