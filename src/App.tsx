import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { SantriManagementView } from './components/SantriManagementView';
import { GuruManagementView } from './components/GuruManagementView';
import { ClassRecapView } from './components/ClassRecapView';
import { MonthlyRecapView } from './components/MonthlyRecapView';
import { AttendanceLogsView } from './components/AttendanceLogsView';
import { LeavePermitView } from './components/LeavePermitView';
import { QRCodeManagerView } from './components/QRCodeManagerView';
import { FaceRegistrationView } from './components/FaceRegistrationView';
import { AdminUsersView } from './components/AdminUsersView';
import { SettingsView } from './components/SettingsView';
import { AttendanceScannerModal } from './components/AttendanceScannerModal';
import { GuruSelfAttendanceModal } from './components/GuruSelfAttendanceModal';
import { KioskModeView } from './components/KioskModeView';
import { LoginModal } from './components/LoginModal';
import { LoginSplashView } from './components/LoginSplashView';

const AppContent: React.FC = () => {
  const { activeTab, setActiveTab, isAuthenticated } = useApp();

  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [isGuruSelfieOpen, setIsGuruSelfieOpen] = useState<boolean>(false);
  const [isKioskOpen, setIsKioskOpen] = useState<boolean>(false);
  const [isLoginOpen, setIsLoginOpen] = useState<boolean>(false);
  const [isSidebarMobileOpen, setIsSidebarMobileOpen] = useState<boolean>(false);

  // Show Splash Login Screen if not authenticated
  if (!isAuthenticated) {
    return <LoginSplashView />;
  }

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#333] flex flex-col font-['Poppins',sans-serif] selection:bg-teal-700 selection:text-white">
      {/* Top Navigation */}
      <Navbar
        onOpenScanner={() => setIsScannerOpen(true)}
        onOpenKiosk={() => setIsKioskOpen(true)}
        onOpenGuruSelfie={() => setIsGuruSelfieOpen(true)}
        onOpenLogin={() => setIsLoginOpen(true)}
        setActiveTab={setActiveTab}
        onToggleSidebarMobile={() => setIsSidebarMobileOpen(!isSidebarMobileOpen)}
        onToggleMobileMenu={() => setIsSidebarMobileOpen(!isSidebarMobileOpen)}
        isSidebarMobileOpen={isSidebarMobileOpen}
      />

      <div className="flex-1 flex">
        {/* Left Navigation Sidebar */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isMobileOpen={isSidebarMobileOpen}
          setIsMobileOpen={setIsSidebarMobileOpen}
          onCloseMobile={() => setIsSidebarMobileOpen(false)}
          onOpenScanner={() => setIsScannerOpen(true)}
          onOpenKiosk={() => setIsKioskOpen(true)}
          onOpenGuruSelfie={() => setIsGuruSelfieOpen(true)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
            {activeTab === 'dashboard' && (
              <DashboardView
                onOpenScanner={() => setIsScannerOpen(true)}
                onOpenKiosk={() => setIsKioskOpen(true)}
                onOpenGuruSelfie={() => setIsGuruSelfieOpen(true)}
                setActiveTab={(tab) => setActiveTab(tab)}
                onNavigate={(tab) => setActiveTab(tab)}
              />
            )}

            {activeTab === 'santri' && <SantriManagementView />}

            {activeTab === 'guru' && <GuruManagementView />}

            {activeTab === 'rekap_kelas' && <ClassRecapView />}

            {activeTab === 'rekap_bulan' && <MonthlyRecapView />}

            {activeTab === 'riwayat' && <AttendanceLogsView />}

            {activeTab === 'izin' && <LeavePermitView />}

            {activeTab === 'qrcode' && <QRCodeManagerView />}

            {activeTab === 'face_reg' && <FaceRegistrationView />}

            {activeTab === 'admin' && <AdminUsersView />}

            {activeTab === 'settings' && <SettingsView />}
          </main>

          {/* High Density Footer */}
          <footer className="h-10 bg-white border-t border-gray-200 flex items-center justify-between px-6 sm:px-8 text-[11px] text-gray-400 mt-auto">
            <span>&copy; {new Date().getFullYear()} TPQ Al-Adzkiyaa' Smart System v2.0</span>
            <div className="flex gap-4">
              <span>Server Status: <strong className="text-[#083D3D]">Online</strong></span>
              <span className="text-teal-600 font-semibold">Voice & Face Biometrik Active</span>
            </div>
          </footer>
        </div>
      </div>

      {/* Floating Check-in Action for Mobile */}
      <div className="md:hidden fixed bottom-5 right-5 z-40">
        <button
          onClick={() => setIsScannerOpen(true)}
          className="w-14 h-14 rounded-full bg-[#083D3D] hover:bg-[#062c2c] text-white shadow-2xl flex items-center justify-center border-2 border-[#2DD4BF] active:scale-95 transition"
          title="Absen Sekarang"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/></svg>
        </button>
      </div>

      {/* Teacher Self-Attendance Modal (Mobile Front Camera Selfie & GPS) */}
      <GuruSelfAttendanceModal
        isOpen={isGuruSelfieOpen}
        onClose={() => setIsGuruSelfieOpen(false)}
      />

      {/* Attendance Modal (QR, Face Biometrics, GPS, Manual) */}
      <AttendanceScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
      />

      {/* Kiosk Mode Fullscreen */}
      {isKioskOpen && (
        <KioskModeView onClose={() => setIsKioskOpen(false)} />
      )}

      {/* Login & Switch Profile Modal */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
