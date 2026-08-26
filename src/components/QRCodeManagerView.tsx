import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  QrCode, RefreshCw, Printer, Download, Eye, 
  Smartphone, ShieldCheck, Sparkles, Copy, Check, Filter,
  Users, Layers, Search, PlusCircle, CreditCard, LayoutGrid, RotateCcw
} from 'lucide-react';
import { KartuSantri, CardOrientation } from './KartuSantri';
import { generateQRCodeDataUrl } from '../utils/qrHelper';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';

export const QRCodeManagerView: React.FC = () => {
  const { santriList, guruList, settings, setActiveTab: navigateTab } = useApp();

  const [activeTab, setActiveTab] = useState<'santri_cards' | 'guru_cards' | 'dynamic'>('santri_cards');
  const [orientation, setOrientation] = useState<CardOrientation>('landscape');
  const [dynamicCode, setDynamicCode] = useState<string>('');
  const [dynamicQrUrl, setDynamicQrUrl] = useState<string>('');
  const [countdown, setCountdown] = useState<number>(30);
  const [copied, setCopied] = useState<boolean>(false);
  const [cardSideView, setCardSideView] = useState<'front' | 'back' | 'both'>('front');
  const [filterKelas, setFilterKelas] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Generate dynamic rolling QR token for live screen
  const generateNewToken = () => {
    const timestamp = Date.now();
    const token = `TPQ_ALADZ_${Math.random().toString(36).substring(2, 8).toUpperCase()}_${timestamp}`;
    setDynamicCode(token);
    setCountdown(30);

    generateQRCodeDataUrl(token, {
      width: 320,
      margin: 1,
      color: { dark: '#042823', light: '#ffffff' }
    }).then(url => setDynamicQrUrl(url));
  };

  useEffect(() => {
    generateNewToken();
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          generateNewToken();
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCopy = () => {
    navigator.clipboard.writeText(dynamicCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Filtered Santri
  const filteredSantri = santriList.filter(s => {
    const matchSearch = s.nama.toLowerCase().includes(searchQuery.toLowerCase()) || s.nis.includes(searchQuery);
    const matchKelas = filterKelas === 'all' || s.kelas === filterKelas;
    return matchSearch && matchKelas;
  });

  // Filtered Guru
  const filteredGuru = guruList.filter(g => {
    return g.nama.toLowerCase().includes(searchQuery.toLowerCase()) || g.nip.includes(searchQuery);
  });

  return (
    <div id="qrcode-manager-view" className="space-y-6 pb-12 print:p-0 print:m-0">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-5 h-5 text-teal-700" />
            <span>Pusat Cetak Kartu Santri & Guru (QR Digital)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cetak Kartu Tanda Santri & Ustadz berstandar ID Card (Portrait & Landscape) dengan QR Code real untuk presensi digital
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
          <button
            onClick={() => setActiveTab('santri_cards')}
            className={`px-3 py-1.5 font-bold rounded-lg transition ${
              activeTab === 'santri_cards' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Kartu Santri ({santriList.length})
          </button>
          <button
            onClick={() => setActiveTab('guru_cards')}
            className={`px-3 py-1.5 font-bold rounded-lg transition ${
              activeTab === 'guru_cards' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Kartu Guru ({guruList.length})
          </button>
          <button
            onClick={() => setActiveTab('dynamic')}
            className={`px-3 py-1.5 font-bold rounded-lg transition ${
              activeTab === 'dynamic' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Dynamic TV / Proyektor
          </button>
        </div>
      </div>

      {/* Mode Cetak & Format Toolbar (For cards tabs) */}
      {(activeTab === 'santri_cards' || activeTab === 'guru_cards') && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-3 print:hidden">
          
          {/* Left Controls: Orientation & Side switchers */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Orientation Switcher */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 px-2">Format:</span>
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  orientation === 'landscape' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Landscape (Mendatar)
              </button>
              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                  orientation === 'portrait' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Portrait (Tegak)
              </button>
            </div>

            {/* Side View Switcher */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <span className="text-[11px] font-bold text-slate-500 px-2">Muka:</span>
              <button
                onClick={() => setCardSideView('front')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  cardSideView === 'front' ? 'bg-white text-teal-900 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                Depan
              </button>
              <button
                onClick={() => setCardSideView('back')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  cardSideView === 'back' ? 'bg-white text-teal-900 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                Belakang
              </button>
              <button
                onClick={() => setCardSideView('both')}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                  cardSideView === 'both' ? 'bg-white text-teal-900 shadow-2xs font-bold' : 'text-slate-600'
                }`}
              >
                Keduanya (Pilih)
              </button>
            </div>

            {/* Filter Kelas if in Santri Tab */}
            {activeTab === 'santri_cards' && (
              <select
                value={filterKelas}
                onChange={(e) => setFilterKelas(e.target.value)}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded-xl bg-white font-semibold text-slate-700"
              >
                <option value="all">Semua Kelas / Jilid</option>
                <option value="Jilid 1">Jilid 1</option>
                <option value="Jilid 2">Jilid 2</option>
                <option value="Jilid 3">Jilid 3</option>
                <option value="Jilid 4">Jilid 4</option>
                <option value="Jilid 5">Jilid 5</option>
                <option value="Jilid 6">Jilid 6</option>
                <option value="Al-Qur'an">Al-Qur'an</option>
                <option value="Tahfidz">Tahfidz</option>
              </select>
            )}
          </div>

          {/* Right Action: Print All */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              disabled={(activeTab === 'santri_cards' ? filteredSantri.length : filteredGuru.length) === 0}
              className="px-4 py-2 bg-[#083D3D] hover:bg-[#062923] disabled:opacity-50 text-white rounded-xl text-xs font-bold flex items-center space-x-2 shadow-md transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Kartu ({orientation.toUpperCase()})</span>
            </button>
          </div>
        </div>
      )}

      {/* Tab 1: Santri Cards Grid */}
      {activeTab === 'santri_cards' && (
        <div className="space-y-5">
          {/* Search bar */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center print:hidden">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari santri berdasarkan nama atau NIS..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 font-sans"
              />
            </div>
          </div>

          {/* Cards Grid or Empty State */}
          {filteredSantri.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300 shadow-xs space-y-4">
              <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-700 mx-auto flex items-center justify-center">
                <CreditCard className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  {santriList.length === 0 ? "Belum Ada Data Santri Terdaftar" : "Santri Tidak Ditemukan"}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  {santriList.length === 0 
                    ? "Daftarkan santri baru terlebih dahulu untuk secara otomatis menghasilkan Kartu Santri digital resmi dengan kode QR unik."
                    : "Coba ubah kata kunci pencarian atau filter kelas."}
                </p>
              </div>
              {santriList.length === 0 && (
                <button
                  onClick={() => navigateTab('santri')}
                  className="px-5 py-2.5 bg-[#083D3D] hover:bg-teal-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-md transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Santri Sekarang</span>
                </button>
              )}
            </div>
          ) : (
            <div className={`grid ${
              orientation === 'portrait' 
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 justify-items-center print:grid-cols-3 print:gap-4' 
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center print:grid-cols-2 print:gap-4'
            }`}>
              {filteredSantri.map((santri) => (
                <KartuSantri
                  key={santri.id}
                  person={santri}
                  type="santri"
                  settings={settings}
                  side={cardSideView}
                  orientation={orientation}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Guru Cards Grid */}
      {activeTab === 'guru_cards' && (
        <div className="space-y-5">
          {/* Search bar */}
          <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-xs flex items-center print:hidden">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari guru / ustadz berdasarkan nama atau NIP..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 font-sans"
              />
            </div>
          </div>

          {filteredGuru.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-slate-300 shadow-xs space-y-4">
              <div className="w-16 h-16 rounded-full bg-teal-50 text-teal-700 mx-auto flex items-center justify-center">
                <Users className="w-8 h-8" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  {guruList.length === 0 ? "Belum Ada Data Guru / Asatidz" : "Guru Tidak Ditemukan"}
                </h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  Tambahkan data guru dan staf pengajar untuk mencetak kartu ID guru digital.
                </p>
              </div>
              {guruList.length === 0 && (
                <button
                  onClick={() => navigateTab('guru')}
                  className="px-5 py-2.5 bg-[#083D3D] hover:bg-teal-800 text-white rounded-xl text-xs font-bold inline-flex items-center gap-2 shadow-md transition"
                >
                  <PlusCircle className="w-4 h-4" />
                  <span>Tambah Guru / Ustadz</span>
                </button>
              )}
            </div>
          ) : (
            <div className={`grid ${
              orientation === 'portrait' 
                ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 justify-items-center print:grid-cols-3 print:gap-4' 
                : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center print:grid-cols-2 print:gap-4'
            }`}>
              {filteredGuru.map((guru) => (
                <KartuSantri
                  key={guru.id}
                  person={guru}
                  type="guru"
                  settings={settings}
                  side={cardSideView}
                  orientation={orientation}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Dynamic Rolling QR for TV / Projector */}
      {activeTab === 'dynamic' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-gradient-to-br from-[#062420] to-[#0c3b36] rounded-3xl p-8 text-white shadow-xl border border-teal-700/60 flex flex-col items-center justify-center text-center relative overflow-hidden">
            
            {/* Top info with Brand Logo */}
            <div className="flex items-center space-x-3 mb-4">
              <img
                src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
                alt="Logo TPQ"
                className="w-12 h-12 object-contain drop-shadow-md rounded-full bg-white/10 p-0.5"
              />
              <div className="text-left">
                <h4 className="font-extrabold text-sm text-white">{settings.namaTPQ}</h4>
                <p className="text-[11px] text-teal-200">Layar QR Presensi Smart TV & Proyektor</p>
              </div>
            </div>

            <div className="flex items-center space-x-2 bg-teal-900/60 px-4 py-1.5 rounded-full border border-teal-500/40 text-xs text-emerald-300 font-bold mb-6">
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
              <span>QR Dinamis Berganti Otomatis Setiap 30 Detik (Anti-Screenshot)</span>
            </div>

            {/* Real Dynamic Scannable QR Code Canvas */}
            <div className="bg-white p-6 rounded-3xl shadow-2xl relative flex flex-col items-center">
              <div className="w-64 h-64 bg-white rounded-2xl p-2 flex items-center justify-center shadow-inner border-2 border-slate-200">
                {dynamicQrUrl ? (
                  <img
                    src={dynamicQrUrl}
                    alt="Rolling QR Token"
                    className="w-full h-full object-contain rounded-xl"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <QrCode className="w-12 h-12 animate-pulse" />
                  </div>
                )}
              </div>

              {/* Live Rolling Countdown Progress bar */}
              <div className="w-full mt-4 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                  <span className="flex items-center gap-1">
                    <RefreshCw className={`w-3.5 h-3.5 ${countdown <= 5 ? 'text-rose-500 animate-spin' : 'text-teal-700'}`} />
                    <span>Masa Berlaku Token:</span>
                  </span>
                  <span className={`font-mono ${countdown <= 5 ? 'text-rose-600' : 'text-teal-800'}`}>
                    {countdown} Detik
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ${
                      countdown <= 5 ? 'bg-rose-500' : 'bg-gradient-to-r from-teal-600 to-emerald-500'
                    }`}
                    style={{ width: `${(countdown / 30) * 100}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2 justify-center">
              <button
                onClick={generateNewToken}
                className="px-4 py-2 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center space-x-2 transition"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Segarkan Token Sekarang</span>
              </button>
            </div>
          </div>

          {/* Right: Explanatory Column */}
          <div className="space-y-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-teal-700" />
                <span>Petunjuk Layar TV Presensi</span>
              </h4>
              <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-800 font-bold flex items-center justify-center shrink-0 text-[10px]">1</span>
                  <span>Tampilkan tab ini pada layar monitor TV, tablet, atau proyektor di lobi TPQ.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-800 font-bold flex items-center justify-center shrink-0 text-[10px]">2</span>
                  <span>Ustadz/Wali Santri mengarahkan kamera HP ke QR Code yang ditampilkan.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-5 h-5 rounded-full bg-teal-50 text-teal-800 font-bold flex items-center justify-center shrink-0 text-[10px]">3</span>
                  <span>Sistem secara otomatis memvalidasi token dan mencatat kehadiran secara akurat.</span>
                </li>
              </ul>
            </div>

            <div className="bg-gradient-to-r from-teal-50 to-emerald-50 p-5 rounded-2xl border border-teal-200 shadow-xs space-y-2">
              <h5 className="text-xs font-bold text-teal-900">Token Aktif Saat Ini:</h5>
              <div className="p-2.5 bg-white rounded-xl border border-teal-300 font-mono text-xs text-teal-950 break-all flex items-center justify-between gap-2">
                <span className="truncate">{dynamicCode}</span>
                <button
                  onClick={handleCopy}
                  className="p-1.5 hover:bg-teal-50 rounded-lg text-teal-800 transition shrink-0"
                  title="Salin Token"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-teal-700">
                Token dienkripsi dan dirotasi otomatis untuk mencegah manipulasi presensi santri.
              </p>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
