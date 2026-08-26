import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  History, Search, Filter, Download, Volume2, Trash2, 
  Edit3, QrCode, ScanFace, CheckCircle2, AlertTriangle, Users
} from 'lucide-react';
import { StatusPresensi, TipePresensi } from '../types';
import { soundAndVoice } from '../utils/soundAndVoice';
import * as XLSX from 'xlsx';

export const AttendanceLogsView: React.FC = () => {
  const { presensiList, deletePresensi, updatePresensi, settings } = useApp();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterTipe, setFilterTipe] = useState<string>('all');
  const [filterTanggal, setFilterTanggal] = useState<string>('');

  const filteredLogs = presensiList.filter(log => {
    const matchQuery = log.targetNama.toLowerCase().includes(searchQuery.toLowerCase()) || log.targetSub.toLowerCase().includes(searchQuery.toLowerCase());
    const matchStatus = filterStatus === 'all' || log.status === filterStatus;
    const matchTipe = filterTipe === 'all' || log.tipe === filterTipe;
    const matchDate = !filterTanggal || log.tanggal === filterTanggal;
    return matchQuery && matchStatus && matchTipe && matchDate;
  });

  const handleReplay = (record: typeof presensiList[0]) => {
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

  const handleExportExcel = () => {
    const rows = filteredLogs.map((log, idx) => ({
      No: idx + 1,
      Tanggal: log.tanggal,
      Waktu: log.waktu,
      Tipe_Presensi: log.tipe.toUpperCase(),
      Nama: log.targetNama,
      Kategori: log.targetType === 'santri' ? `Santri (${log.targetSub})` : `Guru (${log.targetSub})`,
      Metode: log.metode,
      Status: log.status.toUpperCase(),
      Keterangan: log.keterangan || '',
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Log_Presensi");
    XLSX.writeFile(wb, `Log_Presensi_TPQ_Al_Adzkiyaa_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div id="attendance-logs-view" className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <History className="w-5 h-5 text-teal-700" />
            <span>Riwayat Log Presensi Lengkap</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Semua catatan absensi masuk dan pulang dengan verifikasi suara & metode
          </p>
        </div>

        <button
          onClick={handleExportExcel}
          className="px-3.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-xl text-xs font-bold flex items-center space-x-1.5"
        >
          <Download className="w-4 h-4 text-emerald-600" />
          <span>Export Excel</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari nama atau kelas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <input
            type="date"
            value={filterTanggal}
            onChange={(e) => setFilterTanggal(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          />
        </div>

        <div>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">Semua Status</option>
            <option value="hadir">Hadir Tepat Waktu</option>
            <option value="terlambat">Terlambat</option>
            <option value="izin">Izin</option>
            <option value="sakit">Sakit</option>
          </select>
        </div>

        <div>
          <select
            value={filterTipe}
            onChange={(e) => setFilterTipe(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
          >
            <option value="all">Semua Tipe (Masuk/Pulang)</option>
            <option value="masuk">Absen Masuk</option>
            <option value="pulang">Absen Pulang</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0c3b36] text-white uppercase text-[11px] font-semibold tracking-wider">
              <tr>
                <th className="py-3 px-4">Tanggal & Waktu</th>
                <th className="py-3 px-4">Nama & Kategori</th>
                <th className="py-3 px-4">Tipe</th>
                <th className="py-3 px-4">Metode Absen</th>
                <th className="py-3 px-4">Status & Keterangan</th>
                <th className="py-3 px-4 text-center">Voice & Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Tidak ada log presensi yang sesuai kriteria.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4">
                      <p className="font-bold text-slate-900">{log.tanggal}</p>
                      <p className="text-[11px] font-mono text-teal-800">{log.waktu} WIB</p>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2.5">
                        <img
                          src={log.targetFotoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"}
                          alt={log.targetNama}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-slate-900">{log.targetNama}</p>
                          <p className="text-[11px] text-slate-500 font-semibold">{log.targetSub}</p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase ${
                        log.tipe === 'masuk' ? 'bg-teal-100 text-teal-900' : 'bg-amber-100 text-amber-900'
                      }`}>
                        {log.tipe}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-1.5 text-xs text-slate-700">
                        {log.metode === 'face_recognition' && <ScanFace className="w-3.5 h-3.5 text-teal-600" />}
                        {log.metode === 'qr_scan' && <QrCode className="w-3.5 h-3.5 text-blue-600" />}
                        {log.metode === 'kiosk' && <Users className="w-3.5 h-3.5 text-purple-600" />}
                        {log.metode === 'gps_selfie' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                        <span className="capitalize">{log.metode.replace('_', ' ')}</span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                        log.status === 'hadir'
                          ? 'bg-emerald-100 text-emerald-800'
                          : log.status === 'terlambat'
                          ? 'bg-amber-100 text-amber-800'
                          : log.status === 'izin'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}>
                        {log.status}
                      </span>
                      {log.keterangan && (
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate max-w-xs">{log.keterangan}</p>
                      )}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          onClick={() => handleReplay(log)}
                          title="Dengarkan Suara Announcer"
                          className="p-1.5 rounded-lg bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200 transition"
                        >
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm("Hapus catatan presensi ini?")) {
                              deletePresensi(log.id);
                            }
                          }}
                          title="Hapus Record"
                          className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition"
                        >
                          <Trash2 className="w-4 h-4" />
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
