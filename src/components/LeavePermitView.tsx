import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  FileText, Plus, Check, X, Clock, AlertCircle, 
  Calendar, User, CheckCircle2, XCircle
} from 'lucide-react';
import { PengajuanIzin } from '../types';

export const LeavePermitView: React.FC = () => {
  const { izinList, addIzin, updateIzinStatus, santriList, guruList } = useApp();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const [targetType, setTargetType] = useState<'santri' | 'guru'>('santri');
  const [targetId, setTargetId] = useState<string>('');
  const [jenis, setJenis] = useState<'izin' | 'sakit' | 'cuti'>('izin');
  const [tanggalMulai, setTanggalMulai] = useState<string>(new Date().toISOString().split('T')[0]);
  const [tanggalSelesai, setTanggalSelesai] = useState<string>(new Date().toISOString().split('T')[0]);
  const [alasan, setAlasan] = useState<string>('');

  const filteredIzin = izinList.filter(i => {
    return filterStatus === 'all' || i.status === filterStatus;
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetId || !alasan) {
      alert("Pilih nama dan isi alasan pengajuan izin.");
      return;
    }

    let targetNama = '';
    let targetSub = '';

    if (targetType === 'santri') {
      const s = santriList.find(item => item.id === targetId);
      if (s) {
        targetNama = s.nama;
        targetSub = s.kelas;
      }
    } else {
      const g = guruList.find(item => item.id === targetId);
      if (g) {
        targetNama = g.nama;
        targetSub = g.jabatan;
      }
    }

    addIzin({
      targetId,
      targetType,
      targetNama,
      targetKelasOrJabatan: targetSub,
      tanggalMulai,
      tanggalSelesai,
      jenis,
      alasan,
    });

    setIsModalOpen(false);
    setAlasan('');
  };

  return (
    <div id="leave-permit-view" className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-teal-700" />
            <span>Pengajuan Izin, Cuti & Sakit</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar permohonan ketidakhadiran santri dan asatidz dengan sistem approval
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-xl bg-white"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Menunggu Persetujuan</option>
            <option value="disetujui">Disetujui</option>
            <option value="ditolak">Ditolak</option>
          </select>

          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-teal-800 hover:bg-teal-700 text-white text-xs font-bold flex items-center space-x-1.5 shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Pengajuan Baru</span>
          </button>
        </div>
      </div>

      {/* Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredIzin.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    item.jenis === 'sakit' ? 'bg-purple-100 text-purple-800' : (item.jenis === 'izin' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800')
                  }`}>
                    {item.jenis}
                  </span>
                  <h3 className="font-bold text-slate-900 text-sm mt-1.5">{item.targetNama}</h3>
                  <p className="text-xs text-teal-800 font-semibold">{item.targetKelasOrJabatan}</p>
                </div>

                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold capitalize ${
                  item.status === 'disetujui' ? 'bg-emerald-100 text-emerald-800' : (item.status === 'ditolak' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800 animate-pulse')
                }`}>
                  {item.status}
                </span>
              </div>

              <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700">
                <p className="font-medium italic">"{item.alasan}"</p>
                <div className="flex items-center space-x-1 text-[11px] text-slate-500 mt-2 font-mono">
                  <Calendar className="w-3 h-3 text-slate-400" />
                  <span>{item.tanggalMulai} s.d {item.tanggalSelesai}</span>
                </div>
              </div>

              {item.catatanAdmin && (
                <p className="text-[11px] text-teal-900 bg-teal-50 border border-teal-200 p-2 rounded-lg mt-2">
                  <span className="font-bold">Catatan Admin:</span> {item.catatanAdmin}
                </p>
              )}
            </div>

            {item.status === 'pending' && (
              <div className="pt-3 border-t border-slate-100 flex space-x-2">
                <button
                  onClick={() => updateIzinStatus(item.id, 'disetujui', 'Disetujui oleh Admin TPQ')}
                  className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center justify-center space-x-1 shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Setujui</span>
                </button>
                <button
                  onClick={() => updateIzinStatus(item.id, 'ditolak', 'Alasan tidak mencukupi')}
                  className="flex-1 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 rounded-lg text-xs font-bold flex items-center justify-center space-x-1"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Tolak</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-[#0c3b36] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Formulir Pengajuan Izin / Sakit</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs">
              <div className="flex bg-slate-100 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => { setTargetType('santri'); setTargetId(''); }}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md ${targetType === 'santri' ? 'bg-teal-800 text-white' : 'text-slate-700'}`}
                >
                  Santri
                </button>
                <button
                  type="button"
                  onClick={() => { setTargetType('guru'); setTargetId(''); }}
                  className={`flex-1 py-1.5 text-xs font-bold rounded-md ${targetType === 'guru' ? 'bg-teal-800 text-white' : 'text-slate-700'}`}
                >
                  Guru / Asatidz
                </button>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Pilih Nama:</label>
                <select
                  required
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">-- Pilih --</option>
                  {targetType === 'santri' ? (
                    santriList.map(s => <option key={s.id} value={s.id}>{s.nama} ({s.kelas})</option>)
                  ) : (
                    guruList.map(g => <option key={g.id} value={g.id}>{g.nama} ({g.jabatan})</option>)
                  )}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Jenis Ketidakhadiran:</label>
                <select
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value as 'izin' | 'sakit' | 'cuti')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                >
                  <option value="izin">Izin (Acara Keluarga / Penting)</option>
                  <option value="sakit">Sakit</option>
                  <option value="cuti">Cuti</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Mulai:</label>
                  <input
                    type="date"
                    required
                    value={tanggalMulai}
                    onChange={(e) => setTanggalMulai(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Selesai:</label>
                  <input
                    type="date"
                    required
                    value={tanggalSelesai}
                    onChange={(e) => setTanggalSelesai(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Keterangan / Alasan Lengkap:</label>
                <textarea
                  rows={3}
                  required
                  placeholder="Jelaskan alasan izin / sakit..."
                  value={alasan}
                  onChange={(e) => setAlasan(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-teal-800 hover:bg-teal-700 text-white font-bold"
                >
                  Kirim Pengajuan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
