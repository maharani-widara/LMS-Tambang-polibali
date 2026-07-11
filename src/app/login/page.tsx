import { Layers } from "lucide-react";
import { LoginForm } from "./LoginForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen w-full">
      <div className="hidden w-1/2 flex-col justify-between bg-slate p-12 lg:flex">
        <div className="flex items-center gap-2">
          <Layers size={24} color="#C9A65C" strokeWidth={2.2} />
          <div>
            <p className="font-display text-sm font-semibold leading-tight text-white">
              StrataLMS
            </p>
            <p className="text-[10px] leading-tight text-[#8FA0AB]">D-III Tek. Pertambangan</p>
          </div>
        </div>
        <div>
          <h2 className="font-display text-3xl font-semibold leading-snug text-white">
            Satu platform untuk materi, tugas, nilai, dan capaian pembelajaran.
          </h2>
          <p className="mt-3 max-w-md text-sm text-[#9AAAB4]">
            Dikembangkan untuk Program Studi D-III Teknik Pertambangan, Politeknik Batulicin —
            mendukung pengelolaan perkuliahan, CPL/CPMK, dan pelaporan MONEV/akreditasi.
          </p>
        </div>
        <p className="text-xs text-[#6C7C86]">© {new Date().getFullYear()} Politeknik Batulicin</p>
      </div>

      <div className="flex w-full flex-col justify-center px-8 py-12 sm:px-16 lg:w-1/2">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <Layers size={22} color="#B9711F" strokeWidth={2.2} />
            <p className="font-display text-sm font-semibold text-ink">StrataLMS</p>
          </div>
          <h1 className="font-display text-xl font-semibold text-ink">Masuk ke akun Anda</h1>
          <p className="mt-1 mb-6 text-sm text-ink-soft">
            Gunakan email, NIM, atau NIP yang terdaftar di prodi.
          </p>
          <LoginForm />
        </div>
      </div>
    </div>
  );
}
