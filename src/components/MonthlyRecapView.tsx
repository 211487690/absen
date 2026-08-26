import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Calendar, Download, Printer, Users, GraduationCap, 
  CheckCircle2, TrendingUp, Filter, Search
} from 'lucide-react';
import * as XLSX from 'xlsx';

export const MonthlyRecapView: React.FC = () => {
  const { santriList, guruList, presensiList, settings } = useApp();

  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08');
  const [targetType, setTargetType] = useState<'santri' | 'guru'>('santri');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Total effective days in the month (e.g. 26 days passed)
  const totalHariEfektif = 26;

  // Filter list
  const list = targetType === 'santri' ? santriList : guruList;
  const filteredList = list.filter(item => {
    return item.nama.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Calculate monthly stats for each person
  const recapData = filteredList.map(person => {
    const personRecords = presensiList.filter(
      p => p.tanggal.startsWith(selectedMonth) && p.targetId === person.id && p.tipe === 'masuk'
    );

    const hadir = personRecords.filter(p => p.status === 'hadir').length;
    const terlambat = personRecords.filter(p => p.status === 'terlambat').length;
    const izin = personRecords.filter(p => p.status === 'izin').length;
    const sakit = personRecords.filter(p => p.status === 'sakit').length;
    
    // Effective present
    const totalMasuk = hadir + terlambat;
    const alpha = Math.max(0, totalHariEfektif - (totalMasuk + izin + sakit));
    const persentase = totalHariEfektif > 0 ? Math.round((totalMasuk / totalHariEfektif) * 100) : 0;

    const sub = targetType === 'santri' ? (person as typeof santriList[0]).kelas : (person as typeof guruList[0]).jabatan;
    const code = targetType === 'santri' ? (person as typeof santriList[0]).nis : (person as typeof guruList[0]).nip;

    return {
      id: person.id,
      code,
      nama: person.nama,
      sub,
      fotoUrl: person.fotoUrl,
      hadir,
      terlambat,
      izin,
      sakit,
      alpha,
      totalMasuk,
      persentase,
    };
  });

  // Totals for the whole month
  const totalHadirAll = recapData.reduce((acc, c) => acc + c.hadir, 0);
  const totalTelatAll = recapData.reduce((acc, c) => acc + c.terlambat, 0);
  const totalIzinAll = recapData.reduce((acc, c) => acc + c.izin, 0);
  const totalSakitAll = recapData.reduce((acc, c) => acc + c.sakit, 0);
  const avgPercentage = recapData.length > 0
    ? Math.round(recapData.reduce((acc, c) => acc + c.persentase, 0) / recapData.length)
    : 0;

  const handleExportExcel = () => {
    const exportRows = recapData.map((row, idx) => ({
      No: idx + 1,
      ID_Induk: row.code,
      Nama_Lengkap: row.nama,
      Kelas_atau_Jabatan: row.sub,
      Hari_Efektif: totalHariEfektif,
      Hadir_Tepat_Waktu: row.hadir,
      Terlambat: row.terlambat,
      Izin: row.izin,
      Sakit: row.sakit,
      Alpha: row.alpha,
      Total_Kehadiran: row.totalMasuk,
      Persentase_Kehadiran: `${row.persentase}%`,
    }));

    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Rekap_Bulanan_${targetType}`);
    XLSX.writeFile(wb, `Laporan_Presensi_Bulanan_${settings.namaTPQ.replace(/[^a-zA-Z0-9]/g, '_')}_${selectedMonth}.xlsx`);
  };

  return (
    <div id="monthly-recap-view" className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-teal-700" />
            <span>Rekapitulasi Presensi per Bulan</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Laporan bulanan komprehensif kehadiran santri dan ustadz/ustadzah
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Toggle Santri / Guru */}
          <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setTargetType('santri')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center space-x-1.5 transition ${
                targetType === 'santri' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5" />
              <span>Santri</span>
            </button>
            <button
              onClick={() => setTargetType('guru')}
              className={`px-3 py-1.5 text-xs font-bold rounded-md flex items-center space-x-1.5 transition ${
                targetType === 'guru' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              <span>Guru / Asatidz</span>
            </button>
          </div>

          {/* Month input */}
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
          />

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold flex items-center space-x-1.5 shadow-2xs"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold flex items-center space-x-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Rata-rata Kehadiran</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-black text-teal-800">{avgPercentage}%</span>
            <span className="text-xs text-slate-500 font-semibold">Bulan Ini</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Total Sesi Hadir</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-black text-emerald-600">{totalHadirAll}</span>
            <span className="text-xs text-slate-500">Tepat Waktu</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Total Terlambat</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-black text-amber-600">{totalTelatAll}</span>
            <span className="text-xs text-slate-500">Sesi</span>
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Izin & Sakit</p>
          <div className="flex items-baseline space-x-2 mt-1">
            <span className="text-2xl font-black text-blue-600">{totalIzinAll + totalSakitAll}</span>
            <span className="text-xs text-slate-500">Surat</span>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3.5 rounded-xl border border-slate-200 flex items-center space-x-3">
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder={`Cari nama ${targetType === 'santri' ? 'santri' : 'asatidz'}...`}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full text-xs outline-hidden text-slate-800"
        />
      </div>

      {/* Table Report */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0c3b36] text-white uppercase text-[11px] font-semibold tracking-wider">
              <tr>
                <th className="py-3 px-4">No</th>
                <th className="py-3 px-4">Nama Lengkap</th>
                <th className="py-3 px-4">NIS / NIP</th>
                <th className="py-3 px-4">{targetType === 'santri' ? 'Kelas / Jilid' : 'Jabatan'}</th>
                <th className="py-3 px-3 text-center bg-emerald-800">Hadir</th>
                <th className="py-3 px-3 text-center bg-amber-800">Telat</th>
                <th className="py-3 px-3 text-center bg-blue-800">Izin</th>
                <th className="py-3 px-3 text-center bg-purple-800">Sakit</th>
                <th className="py-3 px-3 text-center bg-rose-800">Alpha</th>
                <th className="py-3 px-4 text-center">Persentase</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {recapData.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-slate-400">
                    Tidak ada data presensi pada bulan yang dipilih.
                  </td>
                </tr>
              ) : (
                recapData.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="py-3 px-4 font-bold text-slate-900 flex items-center space-x-2.5">
                      <img
                        src={row.fotoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"}
                        alt={row.nama}
                        className="w-7 h-7 rounded-full object-cover border border-slate-200"
                      />
                      <span>{row.nama}</span>
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-slate-600">{row.code}</td>
                    <td className="py-3 px-4 font-semibold text-teal-800">{row.sub}</td>
                    <td className="py-3 px-3 text-center font-bold text-emerald-700 bg-emerald-50/50">{row.hadir}</td>
                    <td className="py-3 px-3 text-center font-bold text-amber-700 bg-amber-50/50">{row.terlambat}</td>
                    <td className="py-3 px-3 text-center font-bold text-blue-700 bg-blue-50/50">{row.izin}</td>
                    <td className="py-3 px-3 text-center font-bold text-purple-700 bg-purple-50/50">{row.sakit}</td>
                    <td className="py-3 px-3 text-center font-bold text-rose-700 bg-rose-50/50">{row.alpha}</td>
                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-16 bg-slate-200 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full ${
                              row.persentase >= 85 ? 'bg-teal-600' : row.persentase >= 70 ? 'bg-amber-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${row.persentase}%` }}
                          />
                        </div>
                        <span className="font-extrabold text-slate-900">{row.persentase}%</span>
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
