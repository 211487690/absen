import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  BarChart3, Download, Printer, Filter, Calendar, 
  Users, CheckCircle2, AlertTriangle, Info
} from 'lucide-react';
import { KelasJilid } from '../types';
import * as XLSX from 'xlsx';

export const ClassRecapView: React.FC = () => {
  const { santriList, presensiList } = useApp();

  const [selectedKelas, setSelectedKelas] = useState<KelasJilid>('Jilid 1');
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08');

  // Filter santri in class
  const classSantri = santriList.filter(s => s.kelas === selectedKelas && s.statusAktif);

  // Generate days in selected month (e.g. 1 to 26 for current date)
  const getDaysInMonth = () => {
    const days: string[] = [];
    for (let i = 1; i <= 26; i++) {
      const dayStr = String(i).padStart(2, '0');
      days.push(`${selectedMonth}-${dayStr}`);
    }
    return days;
  };

  const monthDates = getDaysInMonth();

  // Matrix calculation
  const matrixData = classSantri.map(santri => {
    let totalHadir = 0;
    let totalTerlambat = 0;
    let totalIzin = 0;
    let totalSakit = 0;
    let totalAlpha = 0;

    const dailyStatus = monthDates.map(date => {
      const record = presensiList.find(
        p => p.tanggal === date && p.targetId === santri.id && p.tipe === 'masuk'
      );
      if (record) {
        if (record.status === 'hadir') {
          totalHadir++;
          return { status: 'H', color: 'bg-emerald-500 text-white font-bold', label: 'Hadir' };
        }
        if (record.status === 'terlambat') {
          totalTerlambat++;
          return { status: 'T', color: 'bg-amber-500 text-slate-950 font-bold', label: 'Terlambat' };
        }
        if (record.status === 'izin') {
          totalIzin++;
          return { status: 'I', color: 'bg-blue-500 text-white font-bold', label: 'Izin' };
        }
        if (record.status === 'sakit') {
          totalSakit++;
          return { status: 'S', color: 'bg-purple-500 text-white font-bold', label: 'Sakit' };
        }
      }
      // If date is before or equal to today and no record -> Alpha
      totalAlpha++;
      return { status: 'A', color: 'bg-rose-100 text-rose-700 font-medium', label: 'Alpha' };
    });

    const totalDays = monthDates.length;
    const effectivePresent = totalHadir + totalTerlambat;
    const percentage = totalDays > 0 ? Math.round((effectivePresent / totalDays) * 100) : 0;

    return {
      santri,
      dailyStatus,
      totalHadir,
      totalTerlambat,
      totalIzin,
      totalSakit,
      totalAlpha,
      percentage,
    };
  });

  const handleExportExcel = () => {
    const exportRows = matrixData.map((row, idx) => {
      const rowObj: Record<string, string | number> = {
        No: idx + 1,
        NIS: row.santri.nis,
        Nama_Santri: row.santri.nama,
        Kelas: row.santri.kelas,
      };

      monthDates.forEach((date, dIdx) => {
        rowObj[`Tgl_${dIdx + 1}`] = row.dailyStatus[dIdx].status;
      });

      rowObj['Total_Hadir'] = row.totalHadir;
      rowObj['Total_Telat'] = row.totalTerlambat;
      rowObj['Total_Izin'] = row.totalIzin;
      rowObj['Total_Sakit'] = row.totalSakit;
      rowObj['Total_Alpha'] = row.totalAlpha;
      rowObj['Persentase'] = `${row.percentage}%`;

      return rowObj;
    });

    const ws = XLSX.utils.json_to_sheet(exportRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, `Rekap_${selectedKelas}`);
    XLSX.writeFile(wb, `Rekap_Presensi_${selectedKelas}_${selectedMonth}.xlsx`);
  };

  return (
    <div id="class-recap-view" className="space-y-6 pb-12">
      
      {/* Header & Filter Controls */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-teal-700" />
            <span>Rekapitulasi Presensi per Kelas</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Laporan matriks kehadiran harian santri jenjang {selectedKelas}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Class selector */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-700">Kelas:</span>
            <select
              value={selectedKelas}
              onChange={(e) => setSelectedKelas(e.target.value as KelasJilid)}
              className="px-3 py-1.5 text-xs font-bold border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 text-teal-900"
            >
              <option value="Jilid 1">Jilid 1</option>
              <option value="Jilid 2">Jilid 2</option>
              <option value="Jilid 3">Jilid 3</option>
              <option value="Jilid 4">Jilid 4</option>
              <option value="Jilid 5">Jilid 5</option>
              <option value="Jilid 6">Jilid 6</option>
              <option value="Al-Qur'an">Al-Qur'an</option>
              <option value="Tahfidz">Tahfidz</option>
            </select>
          </div>

          {/* Month selector */}
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-700">Bulan:</span>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-2.5 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
            />
          </div>

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold flex items-center space-x-1.5"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-lg text-xs font-bold flex items-center space-x-1.5"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* Class Metric Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <p className="text-[11px] font-bold text-slate-500 uppercase">Santri Kelas</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{classSantri.length}</p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <p className="text-[11px] font-bold text-emerald-600 uppercase">Rata-rata Hadir</p>
          <p className="text-xl font-bold text-emerald-700 mt-0.5">
            {matrixData.length > 0
              ? Math.round(matrixData.reduce((a, c) => a + c.percentage, 0) / matrixData.length)
              : 0}%
          </p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <p className="text-[11px] font-bold text-amber-600 uppercase">Terlambat</p>
          <p className="text-xl font-bold text-amber-600 mt-0.5">
            {matrixData.reduce((a, c) => a + c.totalTerlambat, 0)}
          </p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <p className="text-[11px] font-bold text-blue-600 uppercase">Izin / Sakit</p>
          <p className="text-xl font-bold text-blue-600 mt-0.5">
            {matrixData.reduce((a, c) => a + c.totalIzin + c.totalSakit, 0)}
          </p>
        </div>
        <div className="bg-white p-3.5 rounded-xl border border-slate-200 text-center">
          <p className="text-[11px] font-bold text-rose-600 uppercase">Alpha</p>
          <p className="text-xl font-bold text-rose-600 mt-0.5">
            {matrixData.reduce((a, c) => a + c.totalAlpha, 0)}
          </p>
        </div>
      </div>

      {/* Matrix Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="p-4 bg-[#0c3b36] text-white flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider">
            Matriks Kehadiran Santri {selectedKelas} — Periode {selectedMonth}
          </span>
          {/* Legend */}
          <div className="flex items-center space-x-3 text-[11px]">
            <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-emerald-500 rounded"></span><span>H: Hadir</span></span>
            <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-amber-500 rounded"></span><span>T: Telat</span></span>
            <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-blue-500 rounded"></span><span>I: Izin</span></span>
            <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-purple-500 rounded"></span><span>S: Sakit</span></span>
            <span className="flex items-center space-x-1"><span className="w-3 h-3 bg-rose-200 rounded"></span><span>A: Alpha</span></span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 border-r border-slate-200 sticky left-0 bg-slate-100 z-10">No</th>
                <th className="py-2.5 px-3 border-r border-slate-200 sticky left-8 bg-slate-100 z-10 min-w-[160px]">Nama Santri</th>
                {monthDates.map((_, idx) => (
                  <th key={idx} className="py-2.5 px-1.5 text-center border-r border-slate-200 min-w-[28px]">
                    {idx + 1}
                  </th>
                ))}
                <th className="py-2.5 px-2 text-center bg-emerald-50 text-emerald-900 border-r border-slate-200 font-bold">H</th>
                <th className="py-2.5 px-2 text-center bg-amber-50 text-amber-900 border-r border-slate-200 font-bold">T</th>
                <th className="py-2.5 px-2 text-center bg-blue-50 text-blue-900 border-r border-slate-200 font-bold">I</th>
                <th className="py-2.5 px-2 text-center bg-purple-50 text-purple-900 border-r border-slate-200 font-bold">S</th>
                <th className="py-2.5 px-2 text-center bg-rose-50 text-rose-900 border-r border-slate-200 font-bold">A</th>
                <th className="py-2.5 px-3 text-center bg-teal-800 text-white font-bold">%</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {matrixData.length === 0 ? (
                <tr>
                  <td colSpan={monthDates.length + 8} className="py-10 text-center text-slate-400">
                    Tidak ada santri di kelas {selectedKelas}.
                  </td>
                </tr>
              ) : (
                matrixData.map((row, rIdx) => (
                  <tr key={row.santri.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-semibold text-slate-500 border-r border-slate-200 sticky left-0 bg-white z-10">
                      {rIdx + 1}
                    </td>
                    <td className="py-2 px-3 font-bold text-slate-900 border-r border-slate-200 sticky left-8 bg-white z-10 truncate max-w-[160px]">
                      {row.santri.nama}
                    </td>

                    {/* Day Pills */}
                    {row.dailyStatus.map((day, dIdx) => (
                      <td key={dIdx} className="py-1 px-1 text-center border-r border-slate-200">
                        <span className={`inline-block w-5 h-5 text-[10px] leading-5 rounded ${day.color}`}>
                          {day.status}
                        </span>
                      </td>
                    ))}

                    <td className="py-2 px-2 text-center font-bold bg-emerald-50/60 text-emerald-800 border-r border-slate-200">
                      {row.totalHadir}
                    </td>
                    <td className="py-2 px-2 text-center font-bold bg-amber-50/60 text-amber-800 border-r border-slate-200">
                      {row.totalTerlambat}
                    </td>
                    <td className="py-2 px-2 text-center font-bold bg-blue-50/60 text-blue-800 border-r border-slate-200">
                      {row.totalIzin}
                    </td>
                    <td className="py-2 px-2 text-center font-bold bg-purple-50/60 text-purple-800 border-r border-slate-200">
                      {row.totalSakit}
                    </td>
                    <td className="py-2 px-2 text-center font-bold bg-rose-50/60 text-rose-800 border-r border-slate-200">
                      {row.totalAlpha}
                    </td>
                    <td className="py-2 px-3 text-center font-extrabold bg-teal-50 text-teal-900">
                      {row.percentage}%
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
