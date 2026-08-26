import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Lock, User, Eye, EyeOff, ShieldCheck, Sparkles, 
  CheckCircle2, AlertCircle, ArrowRight, BookOpen, 
  QrCode, UserCheck, Phone, MapPin, Award, Check
} from 'lucide-react';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';

interface LoginSplashViewProps {
  onLoginSuccess?: () => void;
}

export const LoginSplashView: React.FC<LoginSplashViewProps> = ({ onLoginSuccess }) => {
  const { login, settings, adminList } = useApp();

  const [username, setUsername] = useState<string>('tpqaa');
  const [password, setPassword] = useState<string>('2016');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [justCopied, setJustCopied] = useState<boolean>(false);

  const contactNumber = settings.kontakTPQ || settings.telepon || '0856-0606-4478';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    setTimeout(() => {
      const success = login(username, password);
      setIsLoading(false);
      if (success) {
        if (onLoginSuccess) {
          onLoginSuccess();
        }
      } else {
        setErrorMsg('Username atau Kata Sandi salah. Gunakan username: tpqaa dan password: 2016');
      }
    }, 400);
  };

  const handleApplyDefaultCredentials = () => {
    setUsername('tpqaa');
    setPassword('2016');
    setErrorMsg('');
    setJustCopied(true);
    setTimeout(() => setJustCopied(false), 2500);
  };

  return (
    <div className="min-h-screen w-full bg-[#05241e] flex flex-col lg:flex-row overflow-x-hidden font-['Poppins',sans-serif] selection:bg-teal-700 selection:text-white">
      
      {/* ========================================================================= */}
      {/* SEBELAH KIRI: Deskripsi Aplikasi, Pengguna, & Logo TPQ */}
      {/* ========================================================================= */}
      <div className="lg:w-7/12 p-6 sm:p-10 lg:p-14 flex flex-col justify-between relative overflow-hidden bg-gradient-to-br from-[#06241e] via-[#0b3831] to-[#041c17] text-white border-b lg:border-b-0 lg:border-r border-teal-800/40">
        
        {/* Subtle geometric islamic glow background */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Branding Section */}
        <div className="relative z-10 space-y-6">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-2 shadow-2xl flex items-center justify-center border-2 border-amber-400/80 shrink-0">
              <img
                src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
                alt="Logo TPQ Al-Adzkiyaa"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-800/80 border border-teal-500/40 text-[11px] font-bold text-amber-300 tracking-wider uppercase mb-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Sistem Presensi & Smart Manajemen TPQ</span>
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
                {settings.namaTPQ || "TPQ AL-ADZKIYAA'"}
              </h1>
              <p className="text-xs sm:text-sm text-teal-200/90 font-medium">
                {settings.tagline || "Membina Generasi Qur'ani yang Cerdas, Berakhlak Mulia & Berprestasi"}
              </p>
            </div>
          </div>

          {/* Description Block */}
          <div className="space-y-3 pt-2">
            <h2 className="text-base sm:text-lg font-bold text-amber-300">
              Tentang Aplikasi Smart TPQ
            </h2>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed max-w-2xl">
              Platform terpadu modern yang dirancang khusus untuk memfasilitasi pencatatan presensi digital santri dan ustadz, otomasi suara sapaan santri (*Voice Announcer*), verifikasi geofencing GPS radius TPQ, pencetakan Kartu Santri resmi (mode Portrait & Landscape) dengan QR Code real, serta rekapitulasi data akademik halaqah.
            </p>
          </div>

          {/* User Roles & Access Information */}
          <div className="pt-2">
            <h3 className="text-xs sm:text-sm font-bold text-emerald-300 mb-3 flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-400" />
              <span>Hak Akses & Pengguna Sistem:</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Role 1 */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-teal-500/20 backdrop-blur-xs space-y-1">
                <div className="flex items-center gap-2 text-amber-300 font-bold text-xs">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Super Admin TPQ</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Kelola penuh data santri, ustadz, presensi, pengaturan jadwal, geofence, dan cetak kartu santri massal.
                </p>
              </div>

              {/* Role 2 */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-teal-500/20 backdrop-blur-xs space-y-1">
                <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
                  <UserCheck className="w-4 h-4" />
                  <span>Asatidz / Pengajar</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Presensi mandiri selfie GPS kamera depan, rekapitulasi jilid/halaqah, dan monitoring kehadiran kelas.
                </p>
              </div>

              {/* Role 3 */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-teal-500/20 backdrop-blur-xs space-y-1">
                <div className="flex items-center gap-2 text-teal-300 font-bold text-xs">
                  <QrCode className="w-4 h-4" />
                  <span>Wali Santri & Kiosk</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug">
                  Scan QR harian di gerbang Kiosk Mode dengan konfirmasi suara sapaan otomatis dan notifikasi status.
                </p>
              </div>
            </div>
          </div>

          {/* Key Feature Badges */}
          <div className="flex flex-wrap gap-2 pt-2 text-[11px]">
            <span className="px-3 py-1 bg-teal-900/60 border border-teal-500/30 rounded-lg text-teal-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Voice Announcer Bahasa Indonesia</span>
            </span>
            <span className="px-3 py-1 bg-teal-900/60 border border-teal-500/30 rounded-lg text-teal-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Cetak Kartu Santri Portrait & Landscape</span>
            </span>
            <span className="px-3 py-1 bg-teal-900/60 border border-teal-500/30 rounded-lg text-teal-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Presensi GPS Geofence & Biometrik</span>
            </span>
          </div>
        </div>

        {/* Bottom Institutional Info */}
        <div className="relative z-10 pt-8 border-t border-teal-800/60 mt-6 text-xs text-slate-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="truncate max-w-sm">
              {settings.alamat || "Ngujiung, Toyomarto, Kec. Singosari, Kab. Malang, Jawa Timur"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-emerald-300 font-mono font-bold">
            <Phone className="w-4 h-4 text-amber-400 shrink-0" />
            <span>Kontak TPQ: {contactNumber}</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SEBELAH KANAN: Area Form Login */}
      {/* ========================================================================= */}
      <div className="lg:w-5/12 bg-white flex flex-col justify-center p-6 sm:p-12 lg:p-16">
        <div className="max-w-md w-full mx-auto space-y-8">
          
          {/* Form Header */}
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-teal-50 border border-teal-200 rounded-full text-teal-800 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>Portal Masuk Terverifikasi</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Masuk ke Sistem TPQ
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Masukkan akun kredensial Anda untuk mengakses seluruh panel administrasi dan presensi TPQ Al-Adzkiyaa'.
            </p>
          </div>

          {/* Quick Default Credentials Banner */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-teal-50 via-emerald-50 to-amber-50 border border-teal-200/80 shadow-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-teal-900 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <span>Kredensial Akses Awal:</span>
              </span>
              <button
                type="button"
                onClick={handleApplyDefaultCredentials}
                className="text-[11px] font-bold text-teal-800 hover:text-teal-950 underline flex items-center gap-1 transition"
              >
                {justCopied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700">Terisi!</span>
                  </>
                ) : (
                  <span>Gunakan Akun Ini</span>
                )}
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="bg-white/90 p-2 rounded-lg border border-teal-100">
                <span className="text-[10px] text-slate-500 block font-sans font-semibold">Username:</span>
                <span className="font-bold text-slate-900 text-sm">tpqaa</span>
              </div>
              <div className="bg-white/90 p-2 rounded-lg border border-teal-100">
                <span className="text-[10px] text-slate-500 block font-sans font-semibold">Password:</span>
                <span className="font-bold text-slate-900 text-sm">2016</span>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center space-x-2.5 animate-in fade-in">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-600" />
              <span className="font-medium">{errorMsg}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username Input */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold text-slate-700">
                Username / ID Pengguna
              </label>
              <div className="relative">
                <User className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: tpqaa"
                  className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-slate-700">
                  Kata Sandi (Password)
                </label>
                <span className="text-[11px] text-slate-400 font-mono">Default: 2016</span>
              </div>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-11 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm font-mono text-slate-900 focus:bg-white focus:ring-2 focus:ring-teal-500 focus:border-teal-500 transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600 focus:outline-hidden"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 bg-[#083D3D] hover:bg-[#062923] text-white font-bold text-sm rounded-xl shadow-lg hover:shadow-xl transition duration-150 flex items-center justify-center space-x-2 disabled:opacity-70 active:scale-[0.99] cursor-pointer"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <span>Masuk ke Dashboard Sistem</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Footer security note */}
          <div className="pt-4 border-t border-slate-100 text-center text-[11px] text-slate-400 space-y-1">
            <p>Sistem Presensi Resmi &copy; {new Date().getFullYear()} TPQ Al-Adzkiyaa'</p>
            <p className="text-teal-700 font-semibold">Toyomarto, Singosari Malang &bull; WA: {contactNumber}</p>
          </div>
        </div>
      </div>

    </div>
  );
};
