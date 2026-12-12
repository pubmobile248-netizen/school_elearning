import React from "react";

export default function Footer() {
  return (
    <footer className="mt-16 bg-slate-900 text-slate-200">
      <div className="container-page grid gap-8 py-10 md:grid-cols-4">
        <div>
          <p className="text-sm font-semibold mb-2">Alamat Sekolah</p>
          <p className="text-xs text-slate-400">
            Jl. Pendidikan No. 123
            <br />
            Kota Edukasi, Indonesia
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold mb-2">Sosial Media</p>
          <div className="flex flex-wrap gap-2 text-xs text-slate-300">
            <span><a href="https://www.tiktok.com/@ppmdarululum" target="_blank">Tiktok</a></span>
            <span><a href="https://www.instagram.com/darululumkumpay?igsh=ZXY0b29semJzc3Y=" target="_blank">Instagram</a></span>
            <span><a href="https://youtube.com/@darululumkumpay" target="_blank">YouTube</a></span>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold mb-2">Tentang</p>
          <p className="text-xs text-slate-400">
            Platform e-learning untuk mendukung proses belajar mengajar yang
            modern dan interaktif.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold mb-2">Kebijakan</p>
          <p className="text-xs text-slate-400">Privacy Policy</p>
        </div>
      </div>
      <div className="border-t border-slate-800 py-3 text-center text-[11px] text-slate-500">
        &copy; {new Date().getFullYear()} Sekolah Cerdas. Hak cipta dilindungi.
      </div>
    </footer>
  );
}
