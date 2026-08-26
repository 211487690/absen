import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Bell, Volume2, VolumeX, Sparkles, Clock, QrCode, 
  UserCheck, Menu, X, Shield, ChevronDown, Check, LogOut, Info, AlertTriangle, Smartphone
} from 'lucide-react';
import { soundAndVoice } from '../utils/soundAndVoice';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';

interface NavbarProps {
  onOpenScanner: () => void;
  onOpenKiosk: () => void;
  onOpenGuruSelfie?: () => void;
  onOpenLogin?: () => void;
  activeTab?: string;
  setActiveTab?: (tab: string) => void;
  onToggleSidebarMobile?: () => void;
  onToggleMobileMenu?: () => void;
  isSidebarMobileOpen?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenScanner,
  onOpenKiosk,
  onOpenGuruSelfie,
  onOpenLogin,
  setActiveTab,
  onToggleSidebarMobile,
  onToggleMobileMenu,
  isSidebarMobileOpen
}) => {
  const { 
    settings, 
    notifications, 
    markNotifRead, 
    currentUser, 
    adminList, 
    setCurrentUser, 
    isMuted, 
    toggleMute 
  } = useApp();

  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [showNotifMenu, setShowNotifMenu] = useState<boolean>(false);
  const [showUserMenu, setShowUserMenu] = useState<boolean>(false);

  const toggleMobile = onToggleSidebarMobile || onToggleMobileMenu || (() => {});

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleTestVoice = () => {
    if (isMuted) {
      toggleMute();
    }
    soundAndVoice.speakText("Selamat datang di Sistem Presensi Digital TPQ Al-Adzkiyaa'. Suara aktif.");
  };

  return (
    <header id="main-navbar" className="sticky top-0 z-30 h-16 bg-white border-b border-gray-200 shadow-xs flex items-center justify-between px-4 sm:px-6 lg:px-8">
      {/* Left: Mobile Toggle & TPQ Brand */}
      <div className="flex items-center space-x-3">
        <button
          id="mobile-sidebar-toggle-btn"
          onClick={toggleMobile}
          className="lg:hidden p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition"
          aria-label="Menu navigasi"
        >
          {isSidebarMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        <div 
          className="flex items-center space-x-2.5 cursor-pointer" 
          onClick={() => setActiveTab && setActiveTab('dashboard')}
        >
          <img
            src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
            alt="Logo TPQ"
            className="w-10 h-10 object-contain drop-shadow-xs"
          />
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-base font-bold tracking-tight text-[#083D3D]">
                {settings.namaTPQ}
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-teal-50 text-teal-700 border border-teal-200">
                Online
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden md:block leading-none">
              Sistem Presensi Digital & Biometrik
            </p>
          </div>
        </div>
      </div>

      {/* Center: Live Date/Time Badge (High Density Styled) */}
      <div className="hidden md:flex items-center space-x-3">
        <span className="text-xs font-medium px-3.5 py-1.5 bg-teal-50 text-teal-700 rounded-full border border-teal-200 flex items-center gap-2">
          <Clock className="w-3.5 h-3.5 text-[#083D3D]" />
          <span>{currentDate}</span>
          <span className="text-teal-400">|</span>
          <span className="font-mono font-bold text-[#083D3D]">{currentTime}</span>
        </span>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center space-x-2 sm:space-x-2.5">
        
        {/* Guru Selfie Mobile/Desktop Button */}
        {onOpenGuruSelfie && (
          <button
            id="open-guru-selfie-btn"
            onClick={onOpenGuruSelfie}
            title="Absen Selfie Guru dari HP (Kamera Depan + GPS)"
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 text-xs font-bold transition shadow-2xs"
          >
            <Smartphone className="w-3.5 h-3.5 text-teal-700" />
            <span className="hidden sm:inline">Absen Selfie HP</span>
            <span className="sm:hidden">Selfie HP</span>
          </button>
        )}

        {/* Kiosk Mode Button */}
        <button
          id="open-kiosk-btn"
          onClick={onOpenKiosk}
          title="Buka Mode Kiosk Tablet"
          className="hidden lg:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-semibold transition"
        >
          <UserCheck className="w-3.5 h-3.5 text-[#083D3D]" />
          <span>Kiosk Gate</span>
        </button>

        {/* Quick Scan Button (Primary High Density #083D3D) */}
        <button
          id="navbar-quick-scan-btn"
          onClick={onOpenScanner}
          className="flex items-center space-x-1.5 bg-[#083D3D] hover:bg-[#062c2c] text-white px-3.5 py-1.5 rounded-lg text-xs font-semibold transition shadow-xs active:scale-95"
        >
          <QrCode className="w-3.5 h-3.5 text-[#2DD4BF]" />
          <span>Scan Absen</span>
        </button>

        {/* Voice Announcer Toggle */}
        <div className="flex items-center">
          <button
            id="voice-toggle-btn"
            onClick={toggleMute}
            title={isMuted ? "Suara dinonaktifkan (Klik untuk aktifkan)" : "Suara Aktif (Klik untuk bisukan)"}
            className={`p-1.5 rounded-lg border transition ${
              isMuted 
                ? 'bg-rose-50 text-rose-600 border-rose-200 hover:bg-rose-100' 
                : 'bg-teal-50 text-[#083D3D] border-teal-200 hover:bg-teal-100'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            id="voice-test-btn"
            onClick={handleTestVoice}
            title="Cek Suara Announcer"
            className="hidden xl:flex items-center space-x-1 ml-1 px-2 py-1 rounded border border-slate-200 text-slate-600 hover:text-slate-900 text-[11px] bg-slate-50"
          >
            <Sparkles className="w-3 h-3 text-teal-600" />
            <span>Test</span>
          </button>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            id="notif-dropdown-btn"
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowUserMenu(false);
            }}
            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition relative"
            aria-label="Notifikasi"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#2DD4BF] text-[#083D3D] font-bold text-[9px] rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-80 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-1">
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#083D3D] uppercase tracking-wider">
                  Notifikasi Presensi
                </span>
                <span className="text-[10px] bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-bold border border-teal-200">
                  {unreadCount} Baru
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 custom-scrollbar">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => markNotifRead(n.id)}
                    className={`p-3 text-xs transition cursor-pointer hover:bg-slate-50 flex items-start space-x-2.5 ${
                      !n.read ? 'bg-teal-50/50 font-medium' : 'text-slate-600'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {n.tipe === 'reminder' && <Clock className="w-3.5 h-3.5 text-teal-600" />}
                      {n.tipe === 'info' && <Info className="w-3.5 h-3.5 text-blue-600" />}
                      {n.tipe === 'success' && <Check className="w-3.5 h-3.5 text-emerald-600" />}
                      {n.tipe === 'warning' && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="font-semibold text-slate-900 truncate">{n.judul}</p>
                        <span className="text-[10px] text-slate-400 shrink-0 ml-1">{n.timestamp.split(' ')[1]}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{n.pesan}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="px-4 py-1.5 border-t border-slate-100 text-center">
                <button
                  onClick={() => {
                    notifications.forEach(n => markNotifRead(n.id));
                    setShowNotifMenu(false);
                  }}
                  className="text-xs text-teal-700 hover:text-teal-900 font-semibold"
                >
                  Tandai Semua Telah Dibaca
                </button>
              </div>
            </div>
          )}
        </div>

        {/* User Profile / Admin Menu */}
        <div className="relative">
          <button
            id="user-profile-menu-btn"
            onClick={() => {
              setShowUserMenu(!showUserMenu);
              setShowNotifMenu(false);
            }}
            className="flex items-center space-x-2 p-1 sm:px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition text-left"
          >
            <div className="w-7 h-7 rounded-full bg-[#083D3D] text-white flex items-center justify-center font-bold text-xs shrink-0">
              {currentUser?.nama ? currentUser.nama.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="hidden sm:block text-left">
              <p className="text-xs font-bold text-[#083D3D] leading-tight truncate max-w-[100px]">
                {currentUser?.nama?.split(',')[0] || 'Admin'}
              </p>
              <p className="text-[10px] text-slate-500 capitalize leading-tight">
                {currentUser?.role?.replace('_', ' ') || 'Superuser'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white text-slate-800 rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in slide-in-from-top-1">
              <div className="px-4 py-2 border-b border-slate-100">
                <p className="text-xs font-bold text-slate-900">{currentUser?.nama}</p>
                <p className="text-[11px] text-slate-500">{currentUser?.email}</p>
                <span className="inline-block mt-1 px-2 py-0.5 bg-teal-50 text-[#083D3D] border border-teal-200 rounded text-[10px] font-bold uppercase tracking-wider">
                  {currentUser?.role?.replace('_', ' ')}
                </span>
              </div>

              <div className="px-2 py-1.5">
                <p className="px-2 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                  Ganti Akun Cepat
                </p>
                {adminList.map(admin => (
                  <button
                    key={admin.id}
                    onClick={() => {
                      setCurrentUser(admin);
                      setShowUserMenu(false);
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition ${
                      currentUser.id === admin.id ? 'bg-teal-50 text-[#083D3D] font-bold' : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-2 truncate">
                      <Shield className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                      <span className="truncate">{admin.nama.split(',')[0]}</span>
                    </div>
                    {currentUser.id === admin.id && <Check className="w-3.5 h-3.5 text-[#083D3D] shrink-0" />}
                  </button>
                ))}
              </div>

              <div className="border-t border-slate-100 pt-1 px-2">
                {onOpenLogin && (
                  <button
                    onClick={() => {
                      onOpenLogin();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-100 flex items-center space-x-2"
                  >
                    <span>Masuk Akun Lain...</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    if (setActiveTab) setActiveTab('settings');
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-slate-700 hover:bg-slate-100 flex items-center space-x-2"
                >
                  <span>Pengaturan Sistem</span>
                </button>
                <button
                  onClick={() => {
                    soundAndVoice.speakText("Anda telah keluar dari akun.");
                    setShowUserMenu(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs text-rose-600 hover:bg-rose-50 flex items-center space-x-2 font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar (Logout)</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  );
};
