import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ShieldCheck, Lock, User, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { adminList, currentUser, login, logout, settings } = useApp();

  const [username, setUsername] = useState<string>('admin');
  const [password, setPassword] = useState<string>('admin123');
  const [errorMsg, setErrorMsg] = useState<string>('');

  if (!isOpen) return null;

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const success = login(username, password);
    if (success) {
      onClose();
    } else {
      setErrorMsg('Username atau Password tidak cocok. Silakan coba lagi.');
    }
  };

  const handleQuickSelect = (admin: typeof adminList[0]) => {
    setUsername(admin.username);
    setPassword(admin.password);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#062420] to-[#0c3b36] text-white p-6 text-center relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-teal-200 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          <img
            src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
            alt="Logo TPQ"
            className="w-16 h-16 object-contain mx-auto mb-2 drop-shadow-md"
          />

          <h3 className="text-lg font-black">{settings.namaTPQ}</h3>
          <p className="text-xs text-teal-200">Portal Masuk Administrator & Asatidz</p>
        </div>

        {/* Current User Status */}
        <div className="p-6 space-y-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <img
                src={currentUser.fotoUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&auto=format&fit=crop&q=80"}
                alt={currentUser.nama}
                className="w-9 h-9 rounded-full object-cover border border-slate-300"
              />
              <div>
                <p className="font-bold text-slate-900">{currentUser.nama}</p>
                <span className="text-[10px] bg-teal-100 text-teal-900 font-bold px-1.5 py-0.2 rounded-full uppercase">
                  {currentUser.role}
                </span>
              </div>
            </div>

            <button
              onClick={() => { logout(); onClose(); }}
              className="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold rounded-lg border border-rose-200"
            >
              Keluar
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Username / ID Admin:</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 font-mono"
                  placeholder="admin"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Kata Sandi (Password):</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 font-mono"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-teal-800 hover:bg-teal-700 text-white font-bold rounded-xl shadow-md transition active:scale-98"
            >
              Masuk ke Akun
            </button>
          </form>

          {/* Quick Demo Switcher */}
          <div className="pt-3 border-t border-slate-100">
            <span className="text-[11px] font-bold text-slate-500 block mb-2">Pilih Cepat Akun Demo:</span>
            <div className="grid grid-cols-2 gap-2">
              {adminList.map(adm => (
                <button
                  key={adm.id}
                  type="button"
                  onClick={() => handleQuickSelect(adm)}
                  className="p-2 rounded-xl bg-slate-100 hover:bg-teal-50 border border-slate-200 text-left transition"
                >
                  <p className="font-bold text-slate-900 truncate">{adm.nama}</p>
                  <span className="text-[10px] text-slate-500 capitalize">{adm.role}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
