import React from 'react';
import { 
  LayoutDashboard, Users, GraduationCap, Calendar, BarChart3, 
  History, FileText, QrCode, ScanFace, ShieldCheck, 
  Settings, MonitorSmartphone, Camera, Smartphone
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenScanner: () => void;
  onOpenKiosk: () => void;
  onOpenGuruSelfie?: () => void;
  isMobileOpen: boolean;
  setIsMobileOpen?: (open: boolean) => void;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  onOpenScanner,
  onOpenKiosk,
  onOpenGuruSelfie,
  isMobileOpen,
  setIsMobileOpen,
  onCloseMobile,
}) => {
  const { izinList, currentUser, settings } = useApp();
  const pendingIzinCount = izinList.filter(i => i.status === 'pending').length;

  const closeSidebar = () => {
    if (setIsMobileOpen) setIsMobileOpen(false);
    if (onCloseMobile) onCloseMobile();
  };

  const menuGroups = [
    {
      title: "UTAMA",
      items: [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'scan_absen', label: 'Absen Scanner Gate', icon: Camera, action: onOpenScanner, highlight: true },
        ...(onOpenGuruSelfie ? [{ id: 'guru_selfie', label: 'Absen Selfie Guru (HP)', icon: Smartphone, action: onOpenGuruSelfie, sub: 'GPS+Face' }] : []),
        { id: 'kiosk_mode', label: 'Mode Kiosk Gate', icon: MonitorSmartphone, action: onOpenKiosk, sub: 'Kiosk' },
      ]
    },
    {
      title: "DATA MASTER",
      items: [
        { id: 'santri', label: 'Data Santri', icon: GraduationCap },
        { id: 'guru', label: 'Data Guru', icon: Users },
      ]
    },
    {
      title: "LAPORAN & REKAP",
      items: [
        { id: 'rekap_kelas', label: 'Rekap Per Kelas', icon: BarChart3 },
        { id: 'rekap_bulan', label: 'Rekap Bulanan', icon: Calendar },
        { id: 'riwayat', label: 'Riwayat Absensi', icon: History },
        { 
          id: 'izin', 
          label: 'Pengajuan Izin', 
          icon: FileText,
          badge: pendingIzinCount > 0 ? `${pendingIzinCount}` : undefined,
          badgeColor: 'bg-[#2DD4BF] text-[#083D3D] font-bold'
        },
      ]
    },
    {
      title: "BIOMETRIK & QR",
      items: [
        { id: 'qrcode', label: 'Generate & Cetak QR', icon: QrCode },
        { id: 'face_reg', label: 'Face Recognition Studio', icon: ScanFace },
      ]
    },
    {
      title: "KONFIGURASI",
      items: [
        { id: 'admin', label: 'Kelola Admin & Akses', icon: ShieldCheck },
        { id: 'settings', label: 'Pengaturan & Suara', icon: Settings },
      ]
    }
  ];

  const handleItemClick = (item: { id: string; action?: () => void }) => {
    if (item.action) {
      item.action();
    } else {
      setActiveTab(item.id);
    }
    closeSidebar();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-30 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* High Density Sidebar Aside */}
      <aside
        id="app-sidebar"
        className={`fixed lg:sticky top-0 lg:top-16 left-0 z-40 h-screen lg:h-[calc(100vh-4rem)] w-64 bg-[#083D3D] text-white flex flex-col border-r border-white/10 shadow-xl transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile Header in Drawer */}
        <div className="lg:hidden p-4 border-b border-white/10 flex items-center justify-between bg-[#062c2c]">
          <div className="flex items-center space-x-2.5">
            <img
              src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
              alt="Logo TPQ"
              className="w-8 h-8 object-contain"
            />
            <span className="font-semibold text-white text-sm">TPQ Al-Adzkiyaa'</span>
          </div>
          <button
            onClick={closeSidebar}
            className="p-1 rounded text-teal-300 hover:text-white"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Navigation */}
        <div className="flex-1 overflow-y-auto py-3 space-y-4 custom-scrollbar">
          {menuGroups.map((group, gIdx) => (
            <div key={gIdx} className="space-y-0.5">
              <div className="px-5 py-1 text-[10px] uppercase tracking-widest text-white/40 font-bold">
                {group.title}
              </div>
              <div>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;

                  if (item.highlight) {
                    return (
                      <div key={item.id} className="px-3 py-1">
                        <button
                          onClick={() => handleItemClick(item)}
                          className="w-full flex items-center justify-between px-3.5 py-2 rounded-lg bg-[#2DD4BF] hover:bg-[#20bbaa] text-[#083D3D] font-bold text-xs shadow-sm transition active:scale-98"
                        >
                          <div className="flex items-center space-x-2.5">
                            <Icon className="w-4 h-4 text-[#083D3D]" />
                            <span>{item.label}</span>
                          </div>
                          <span className="bg-[#083D3D]/15 text-[#083D3D] text-[9px] px-1.5 py-0.5 rounded font-extrabold uppercase">
                            Scan
                          </span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={item.id}
                      onClick={() => handleItemClick(item)}
                      className={`w-full flex items-center justify-between px-5 py-2.5 text-xs transition group text-left ${
                        isActive
                          ? 'bg-white/10 border-l-4 border-[#2DD4BF] text-white font-semibold'
                          : 'text-white/70 hover:bg-white/5 hover:text-white font-normal'
                      }`}
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isActive ? 'text-[#2DD4BF]' : 'text-white/60 group-hover:text-white'
                          }`}
                        />
                        <span className="truncate">{item.label}</span>
                      </div>

                      {item.badge && (
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold shrink-0 ${item.badgeColor || 'bg-white/20 text-white'}`}>
                          {item.badge}
                        </span>
                      )}

                      {item.sub && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/30 text-teal-200 font-mono">
                          {item.sub}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        {/* Sidebar Footer Info - High Density Profile Block */}
        <div className="p-4 bg-black/20 border-t border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-[#2DD4BF] flex items-center justify-center font-bold text-xs text-[#083D3D] shrink-0">
              {currentUser?.nama ? currentUser.nama.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="min-w-0 text-xs">
              <p className="font-bold text-white truncate leading-tight">{currentUser?.nama || 'Admin TPQ'}</p>
              <p className="text-white/50 text-[10px] capitalize leading-tight">{currentUser?.role?.replace('_', ' ') || 'Superuser'}</p>
            </div>
          </div>
          <div className="w-2 h-2 rounded-full bg-[#2DD4BF] animate-pulse shrink-0" title="Sistem Aktif" />
        </div>
      </aside>
    </>
  );
};
