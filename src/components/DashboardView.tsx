import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, GraduationCap, CheckCircle2, ClockAlert, AlertCircle, 
  HelpCircle, TrendingUp, Sparkles, Volume2, QrCode, ScanFace, 
  ArrowRight, Award, Mic, Smartphone
} from 'lucide-react';
import { KelasJilid } from '../types';
import { soundAndVoice } from '../utils/soundAndVoice';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';

interface DashboardViewProps {
  onOpenScanner: () => void;
  onOpenKiosk: () => void;
  onOpenGuruSelfie?: () => void;
  setActiveTab?: (tab: string) => void;
  onNavigate?: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenScanner,
  onOpenKiosk,
  onOpenGuruSelfie,
  setActiveTab,
  onNavigate,
}) => {
  const { santriList, guruList, presensiList, izinList, settings, isMuted } = useApp();
  const [trendDays, setTrendDays] = useState<7 | 14 | 30>(7);

  const navigateTo = (tab: string) => {
    if (setActiveTab) setActiveTab(tab);
    if (onNavigate) onNavigate(tab);
  };

  const today = new Date().toISOString().split('T')[0];
  const todayRecords = presensiList.filter(p => p.tanggal === today && p.tipe === 'masuk');

  // Statistics calculation
  const totalSantri = santriList.filter(s => s.statusAktif).length;
  const totalGuru = guruList.filter(g => g.statusAktif).length;

  const santriTodayRecords = todayRecords.filter(p => p.targetType === 'santri');
  const guruTodayRecords = todayRecords.filter(p => p.targetType === 'guru');

  const hadirCount = santriTodayRecords.filter(p => p.status === 'hadir').length;
  const terlambatCount = santriTodayRecords.filter(p => p.status === 'terlambat').length;
  const izinCount = santriTodayRecords.filter(p => p.status === 'izin').length;
  const sakitCount = santriTodayRecords.filter(p => p.status === 'sakit').length;
  const recordedCount = santriTodayRecords.length;
  const alphaCount = Math.max(0, totalSantri - recordedCount);
  const pendingIzinCount = izinList.filter(i => i.status === 'pending').length;

  const totalHadirDanTerlambat = hadirCount + terlambatCount;
  const persentaseKehadiran = totalSantri > 0 
    ? Math.round((totalHadirDanTerlambat / totalSantri) * 100) 
    : 0;

  // Pie chart calculations (SVG Donut)
  const pieData = [
    { label: 'Hadir', count: hadirCount, color: '#083D3D', hex: 'bg-[#083D3D]' },
    { label: 'Terlambat', count: terlambatCount, color: '#F97316', hex: 'bg-orange-500' },
    { label: 'Izin', count: izinCount, color: '#3B82F6', hex: 'bg-blue-500' },
    { label: 'Sakit', count: sakitCount, color: '#A855F7', hex: 'bg-purple-500' },
    { label: 'Alpha', count: alphaCount, color: '#E5E7EB', hex: 'bg-gray-200' },
  ];

  const totalPie = pieData.reduce((acc, curr) => acc + curr.count, 0) || 1;

  // Generate SVG path slices for Donut Chart
  let cumulativePercent = 0;
  const pieSlices = pieData.map((slice) => {
    const percent = slice.count / totalPie;
    const startAngle = cumulativePercent * 2 * Math.PI;
    cumulativePercent += percent;
    const endAngle = cumulativePercent * 2 * Math.PI;

    // SVG coordinates for radius 70, center 100, 100
    const x1 = 100 + 70 * Math.sin(startAngle);
    const y1 = 100 - 70 * Math.cos(startAngle);
    const x2 = 100 + 70 * Math.sin(endAngle);
    const y2 = 100 - 70 * Math.cos(endAngle);

    const largeArcFlag = percent > 0.5 ? 1 : 0;
    const pathData = percent >= 0.999
      ? `M 100 30 A 70 70 0 1 1 99.99 30`
      : `M 100 100 L ${x1} ${y1} A 70 70 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

    return {
      ...slice,
      percent: Math.round(percent * 100),
      pathData,
    };
  });

  // Trend Graph calculation (last N days)
  const getRecentDays = (count: number) => {
    const dates: string[] = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  };

  const trendDates = getRecentDays(trendDays);
  const trendData = trendDates.map(date => {
    const dayRecords = presensiList.filter(p => p.tanggal === date && p.tipe === 'masuk' && p.targetType === 'santri');
    const dayHadir = dayRecords.filter(p => p.status === 'hadir' || p.status === 'terlambat').length;
    const dayIzin = dayRecords.filter(p => p.status === 'izin' || p.status === 'sakit').length;
    const dayAlpha = Math.max(0, totalSantri - (dayHadir + dayIzin));
    const percentage = totalSantri > 0 ? Math.round((dayHadir / totalSantri) * 100) : 0;

    const dateObj = new Date(date);
    const label = dateObj.toLocaleDateString('id-ID', { weekday: 'short' }).toUpperCase();

    return {
      date,
      label,
      hadir: dayHadir,
      izin: dayIzin,
      alpha: dayAlpha,
      percentage,
    };
  });

  // Class breakdown
  const classesList: KelasJilid[] = [
    'Jilid 1', 'Jilid 2', 'Jilid 3', 'Jilid 4', 'Jilid 5', 'Jilid 6', "Al-Qur'an", 'Tahfidz'
  ];

  const classStats = classesList.map(kelas => {
    const totalInClass = santriList.filter(s => s.kelas === kelas && s.statusAktif).length;
    const hadirInClass = santriTodayRecords.filter(p => p.targetSub === kelas && (p.status === 'hadir' || p.status === 'terlambat')).length;
    const percent = totalInClass > 0 ? Math.round((hadirInClass / totalInClass) * 100) : 0;
    return {
      kelas,
      total: totalInClass,
      hadir: hadirInClass,
      percent,
    };
  });

  const handleReplayVoice = (record: typeof presensiList[0]) => {
    soundAndVoice.speakAttendance({
      nama: record.targetNama,
      kelasOrJabatan: record.targetSub,
      tipe: record.tipe,
      waktu: record.waktu,
      isGuru: record.targetType === 'guru',
      speed: settings.voiceSpeed,
      pitch: settings.voicePitch,
    });
  };

  return (
    <div id="dashboard-view" className="space-y-6 pb-8 text-[#333]">
      
      {/* Top Action & Banner Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
        <div className="flex items-center space-x-3.5">
          <img
            src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
            alt="Logo TPQ"
            className="w-12 h-12 object-contain drop-shadow-xs shrink-0"
          />
          <div>
            <h2 className="text-xl font-bold text-[#083D3D] flex items-center gap-2">
              <span>Dashboard Kehadiran</span>
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                Sesi {settings.jamMasukSore || '15:30'} WIB
              </span>
            </h2>
            <p className="text-xs text-gray-500 mt-1">
              Pantauan absensi santri, asatidz, dan notifikasi biometrik {settings.namaTPQ}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {onOpenGuruSelfie && (
            <button
              onClick={onOpenGuruSelfie}
              className="px-3.5 py-2 rounded-lg bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 font-semibold text-xs transition flex items-center gap-1.5 shadow-2xs"
            >
              <Smartphone className="w-3.5 h-3.5 text-teal-700" />
              <span>Absen Selfie Guru (HP)</span>
            </button>
          )}

          <button
            onClick={onOpenKiosk}
            className="px-3.5 py-2 rounded-lg border border-gray-300 text-[#083D3D] hover:bg-gray-50 font-semibold text-xs transition flex items-center gap-1.5"
          >
            <Award className="w-3.5 h-3.5 text-teal-600" />
            <span>Kiosk Gate</span>
          </button>

          <button
            onClick={onOpenScanner}
            className="px-4 py-2 rounded-lg bg-[#083D3D] hover:bg-[#062c2c] text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-xs"
          >
            <QrCode className="w-3.5 h-3.5 text-[#2DD4BF]" />
            <span>Scan Absen Sekarang</span>
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics - High Density Design */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        
        {/* Card 1: Total Santri */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Total Santri</p>
          <h3 className="text-2xl font-bold text-[#083D3D] mt-1">{totalSantri}</h3>
          <p className="text-teal-600 text-[10px] mt-2 font-medium uppercase tracking-tighter">
            ↑ 12% Dari bulan lalu
          </p>
        </div>

        {/* Card 2: Hadir Hari Ini */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <div className="flex items-center justify-between">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Hadir Hari Ini</p>
            <span className="text-xs font-bold text-[#083D3D]">{persentaseKehadiran}%</span>
          </div>
          <h3 className="text-2xl font-bold text-[#083D3D] mt-1">{totalHadirDanTerlambat}</h3>
          <div className="w-full bg-gray-100 h-1.5 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-teal-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${persentaseKehadiran}%` }}
            />
          </div>
        </div>

        {/* Card 3: Izin / Sakit */}
        <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-xs">
          <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">Izin / Sakit</p>
          <h3 className="text-2xl font-bold text-orange-500 mt-1">{izinCount + sakitCount}</h3>
          <p className="text-gray-400 text-[10px] mt-2">
            Butuh verifikasi: {pendingIzinCount}
          </p>
        </div>

        {/* Card 4: Voice Feedback Status Card */}
        <div className="bg-[#0D4D4D] p-5 rounded-xl text-white shadow-md relative overflow-hidden flex flex-col justify-between">
          <div>
            <p className="text-teal-200 text-xs font-bold uppercase tracking-wider">Voice Feedback</p>
            <h3 className="text-xl font-bold mt-1 uppercase tracking-wide">
              {isMuted ? 'DIHENTIKAN' : 'AKTIF'}
            </h3>
          </div>

          <div className="flex items-center justify-between mt-3">
            <div className="flex items-end gap-1">
              <div className="w-1 h-3 bg-teal-400 animate-pulse"></div>
              <div className="w-1 h-5 bg-teal-400"></div>
              <div className="w-1 h-2 bg-teal-400"></div>
              <div className="w-1 h-4 bg-teal-400 animate-pulse"></div>
              <div className="w-1 h-6 bg-teal-400"></div>
            </div>
            <span className="text-[10px] text-teal-200/90 font-mono">Bahasa Indonesia</span>
          </div>

          <svg className="absolute -right-3 -bottom-3 w-16 h-16 text-white/10 pointer-events-none" fill="currentColor" viewBox="0 0 24 24">
            <path d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z"></path>
          </svg>
        </div>

      </div>

      {/* Middle Grid: Trend Chart & Donut Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Trend Bar Chart (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl border border-gray-200 p-6 flex flex-col shadow-xs">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-gray-100">
            <div>
              <h4 className="font-bold text-[#083D3D] text-sm">Trend Kehadiran Pekan Ini</h4>
              <p className="text-xs text-gray-400 mt-0.5">Persentase santri masuk harian</p>
            </div>
            <div className="flex items-center space-x-1 bg-gray-50 border border-gray-200 rounded px-2 py-1">
              <span className="text-xs text-gray-600 font-medium">Pekan Berjalan</span>
            </div>
          </div>

          <div className="flex-1 flex items-end gap-3 sm:gap-6 px-2 pb-2 min-h-[220px]">
            {trendData.map((item, idx) => (
              <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full bg-teal-50 rounded-t h-44 relative flex flex-col justify-end overflow-visible">
                  <div 
                    className={`w-full rounded-t transition-all duration-500 relative ${
                      item.percentage >= 90 ? 'bg-[#083D3D]' : 'bg-teal-300'
                    }`}
                    style={{ height: `${Math.max(12, item.percentage)}%` }}
                  >
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-[#083D3D]">
                      {item.percentage}%
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-gray-400 group-hover:text-[#083D3D] transition">
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Donut Pie Chart (4 Cols) */}
        <div className="lg:col-span-4 bg-white rounded-xl border border-gray-200 p-6 flex flex-col shadow-xs">
          <h4 className="font-bold text-[#083D3D] mb-4 text-center text-sm">Statistik Status</h4>
          
          <div className="relative flex-1 flex items-center justify-center my-2">
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90">
                {pieSlices.map((slice, index) => (
                  <path
                    key={index}
                    d={slice.pathData}
                    fill={slice.color}
                    className="transition-all duration-300 hover:opacity-80"
                  />
                ))}
                {/* Inner Donut cutout */}
                <circle cx="100" cy="100" r="48" fill="white" />
              </svg>

              <div className="absolute inset-0 flex items-center justify-center flex-col pointer-events-none">
                <span className="text-2xl font-bold text-[#083D3D]">{totalSantri}</span>
                <span className="text-[10px] text-gray-500 uppercase font-bold">Santri</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-gray-100">
            <div className="flex items-center gap-2 text-[11px] text-gray-700">
              <span className="w-2.5 h-2.5 rounded-full bg-[#083D3D]"></span>
              <span>Hadir ({persentaseKehadiran}%)</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-700">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
              <span>Terlambat ({Math.round((terlambatCount / (totalSantri || 1)) * 100)}%)</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-700">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span>
              <span>Izin ({Math.round((izinCount / (totalSantri || 1)) * 100)}%)</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-gray-700">
              <span className="w-2.5 h-2.5 rounded-full bg-gray-300"></span>
              <span>Alpha ({Math.round((alphaCount / (totalSantri || 1)) * 100)}%)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Class/Jilid Breakdown */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-xs">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
          <div>
            <h4 className="font-bold text-[#083D3D] text-sm flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-teal-700" />
              <span>Kehadiran per Kelas & Jilid Hari Ini</span>
            </h4>
          </div>
          <button
            onClick={() => navigateTo('rekap_kelas')}
            className="text-xs text-teal-700 font-bold hover:underline flex items-center gap-1"
          >
            <span>Rekap Kelas</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          {classStats.map((item, idx) => (
            <div key={idx} className="bg-gray-50 rounded-lg p-2.5 border border-gray-200/80 text-center">
              <p className="text-xs font-bold text-[#083D3D] truncate">{item.kelas}</p>
              <p className="text-base font-extrabold text-teal-700 mt-0.5">{item.percent}%</p>
              <p className="text-[10px] text-gray-500">{item.hadir}/{item.total} Santri</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Attendance Activity Table - High Density Table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-xs">
        <div className="px-6 py-3 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
          <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">
            Aktivitas Absensi Terbaru
          </span>
          <button 
            onClick={() => navigateTo('riwayat')}
            className="text-[10px] text-teal-700 font-bold hover:underline uppercase tracking-wide"
          >
            Lihat Semua Log
          </button>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-100 text-gray-400 font-bold uppercase text-[10px] tracking-wider border-b border-gray-200">
                <th className="px-6 py-2.5">Nama Santri / Asatidz</th>
                <th className="px-6 py-2.5">Jenjang / Jabatan</th>
                <th className="px-6 py-2.5">Metode</th>
                <th className="px-6 py-2.5">Waktu</th>
                <th className="px-6 py-2.5">Status & Voice Announce</th>
              </tr>
            </thead>
            <tbody>
              {todayRecords.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-6 text-center text-gray-400 text-xs">
                    Belum ada presensi tercatat hari ini. Silakan gunakan Scan Absen atau Kiosk Gate.
                  </td>
                </tr>
              ) : (
                todayRecords.slice(0, 5).map((rec) => (
                  <tr key={rec.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="px-6 py-2.5 font-semibold text-[#083D3D]">
                      <div className="flex items-center gap-2">
                        <span>{rec.targetNama}</span>
                        {rec.targetType === 'guru' && (
                          <span className="text-[9px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">
                            Ustadz
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-2.5 text-gray-600 font-medium">
                      {rec.targetSub}
                    </td>
                    <td className="px-6 py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                        rec.metode === 'face_recognition' 
                          ? 'bg-teal-100 text-teal-800' 
                          : rec.metode === 'qr_scan'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {rec.metode === 'face_recognition' ? 'Face Recognition' : rec.metode === 'qr_scan' ? 'QR Code' : rec.metode}
                      </span>
                    </td>
                    <td className="px-6 py-2.5 font-mono text-gray-700 font-medium">
                      {rec.waktu}
                    </td>
                    <td className="px-6 py-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-teal-700 italic font-medium truncate max-w-xs">
                          "{rec.tipe === 'masuk' ? 'Selamat Datang' : 'Sampai Jumpa'}, {rec.targetNama.split(' ')[0]}!"
                        </span>
                        <button
                          onClick={() => handleReplayVoice(rec)}
                          title="Dengarkan Suara"
                          className="p-1 text-teal-700 hover:text-teal-900 rounded hover:bg-teal-50 ml-2"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
