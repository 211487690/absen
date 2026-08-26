import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Settings, Save, Volume2, MapPin, Clock, Database, 
  Upload, Download, RefreshCw, CheckCircle, Sparkles, Building, Image
} from 'lucide-react';
import { soundAndVoice } from '../utils/soundAndVoice';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';
import { compressAndResizeImageFile } from '../utils/faceMatcher';

export const SettingsView: React.FC = () => {
  const { settings, updateSettings, resetAllData } = useApp();

  const getNormalizedSettings = (s: typeof settings) => ({
    ...s,
    namaTPQ: s.namaTPQ || "TPQ Al-Adzkiyaa'",
    tagline: s.tagline || "Membina Generasi Qur'ani yang Cerdas, Berakhlak Mulia & Berprestasi",
    alamatTPQ: s.alamatTPQ || s.alamat || "Ngujiung, Toyomarto, Kec. Singosari, Kab. Malang, Jawa Timur",
    alamat: s.alamat || s.alamatTPQ || "Ngujiung, Toyomarto, Kec. Singosari, Kab. Malang, Jawa Timur",
    kontakTPQ: s.kontakTPQ || s.telepon || "0812-3456-7890",
    telepon: s.telepon || s.kontakTPQ || "0812-3456-7890",
    email: s.email || "tpqaladzkiyaa@gmail.com",
    jamMasuk: s.jamMasuk || s.jamMasukSore || "15:30",
    jamMasukSore: s.jamMasukSore || s.jamMasuk || "15:30",
    jamPulang: s.jamPulang || s.jamPulangSore || "17:30",
    jamPulangSore: s.jamPulangSore || s.jamPulang || "17:30",
    toleransiMenit: s.toleransiMenit ?? s.toleransiKeterlambatanMenit ?? 15,
    toleransiKeterlambatanMenit: s.toleransiKeterlambatanMenit ?? s.toleransiMenit ?? 15,
    geofenceLat: s.geofenceLat ?? s.centerLatitude ?? s.gpsLatitude ?? -7.8924,
    geofenceLng: s.geofenceLng ?? s.centerLongitude ?? s.gpsLongitude ?? 112.6651,
    geofenceRadiusMeter: s.geofenceRadiusMeter ?? s.radiusMeters ?? s.gpsRadiusMeter ?? 150,
    centerLatitude: s.centerLatitude ?? s.geofenceLat ?? -7.8924,
    centerLongitude: s.centerLongitude ?? s.geofenceLng ?? 112.6651,
    radiusMeters: s.radiusMeters ?? s.geofenceRadiusMeter ?? 150,
    enableVoiceAnnouncer: s.enableVoiceAnnouncer ?? s.voiceAnnouncerEnabled ?? true,
    voiceAnnouncerEnabled: s.voiceAnnouncerEnabled ?? s.enableVoiceAnnouncer ?? true,
    voiceSpeed: s.voiceSpeed ?? 1.0,
    voicePitch: s.voicePitch ?? 1.0,
  });

  const [form, setForm] = useState(() => getNormalizedSettings(settings));
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [testVoiceName, setTestVoiceName] = useState<string>('Ahmad Zaky Al-Farisi');
  const [testVoiceClass, setTestVoiceClass] = useState<string>('Jilid 1');
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setForm(getNormalizedSettings(settings));
  }, [settings]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const compressed = await compressAndResizeImageFile(files[0], 500, 500, 0.9);
      setForm(prev => ({ ...prev, logoUrl: compressed }));
    } catch (err) {
      alert("Gagal memproses gambar logo.");
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...form,
      alamat: form.alamatTPQ,
      telepon: form.kontakTPQ,
      jamMasukSore: form.jamMasuk,
      jamPulangSore: form.jamPulang,
      toleransiKeterlambatanMenit: form.toleransiMenit,
      centerLatitude: form.geofenceLat,
      centerLongitude: form.geofenceLng,
      radiusMeters: form.geofenceRadiusMeter,
      gpsLatitude: form.geofenceLat,
      gpsLongitude: form.geofenceLng,
      gpsRadiusMeter: form.geofenceRadiusMeter,
      voiceAnnouncerEnabled: form.enableVoiceAnnouncer,
    };
    updateSettings(payload);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleTestVoice = () => {
    soundAndVoice.speakAttendance({
      nama: testVoiceName,
      kelasOrJabatan: testVoiceClass,
      tipe: 'masuk',
      waktu: new Date().toTimeString().split(' ')[0],
      isGuru: false,
      speed: form.voiceSpeed,
      pitch: form.voicePitch,
    });
  };

  const handleExportJSON = () => {
    const rawData = {
      settings: form,
      timestamp: new Date().toISOString(),
      app: "TPQ Al-Adzkiyaa' Presensi System"
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(rawData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `Backup_TPQ_Al_Adzkiyaa_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div id="settings-view" className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Settings className="w-5 h-5 text-teal-700" />
            <span>Pengaturan Sistem & Kustomisasi</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Konfigurasi jam operasional, parameter geofencing, mesin suara, dan backup
          </p>
        </div>

        {savedSuccess && (
          <div className="flex items-center space-x-1.5 px-3 py-1.5 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold animate-in fade-in">
            <CheckCircle className="w-4 h-4" />
            <span>Pengaturan Berhasil Disimpan!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Section 1: Profil Lembaga */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
            <Building className="w-4 h-4 text-teal-700" />
            <span>Profil TPQ / Lembaga</span>
          </h3>

          {/* Logo Lembaga Preview & Upload */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-center gap-4">
            <div className="w-20 h-20 bg-white rounded-2xl p-1.5 border-2 border-teal-600/30 flex items-center justify-center shadow-xs shrink-0">
              <img
                src={form.logoUrl || TPQ_LOGO_SVG_DATA_URI}
                alt="Logo TPQ"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-1.5 flex-1 text-center sm:text-left">
              <span className="block font-bold text-slate-800 text-xs">
                Logo Resmi TPQ Al-Adzkiyaa'
              </span>
              <p className="text-[11px] text-slate-500">
                Logo ini tampil di seluruh navbar, kartu presensi santri (KTP Card), kiosk gate, dan dokumen laporan resmi.
              </p>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                <input
                  type="file"
                  ref={logoInputRef}
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="px-3 py-1.5 bg-teal-800 hover:bg-teal-700 text-white rounded-lg text-[11px] font-bold flex items-center gap-1.5 shadow-2xs"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah File PNG Baru</span>
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const { getTPQLogoPngDataUrl } = await import('../assets/logo');
                    const pngUrl = await getTPQLogoPngDataUrl(600);
                    const link = document.createElement('a');
                    link.href = pngUrl;
                    link.download = 'LOGO-TPQ-AL-ADZKIYAA.png';
                    link.click();
                  }}
                  className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-[11px] font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Unduh Master PNG</span>
                </button>
                {form.logoUrl && (
                  <button
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, logoUrl: undefined }))}
                    className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-[11px] font-semibold"
                  >
                    Kembalikan ke Logo Bawaan
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Lembaga TPQ:</label>
              <input
                type="text"
                required
                value={form.namaTPQ || ''}
                onChange={(e) => setForm({ ...form, namaTPQ: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 font-semibold"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Nomor Kontak / WhatsApp TPQ:</label>
              <input
                type="text"
                value={form.kontakTPQ || form.telepon || ''}
                onChange={(e) => setForm({ ...form, kontakTPQ: e.target.value, telepon: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-bold text-slate-700 mb-1">Alamat Lengkap TPQ:</label>
              <input
                type="text"
                value={form.alamatTPQ || form.alamat || ''}
                onChange={(e) => setForm({ ...form, alamatTPQ: e.target.value, alamat: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Jadwal & Toleransi */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
            <Clock className="w-4 h-4 text-teal-700" />
            <span>Jadwal Operasional Presensi & Toleransi</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Jam Mulai Masuk:</label>
              <input
                type="time"
                value={form.jamMasuk || form.jamMasukSore || '15:30'}
                onChange={(e) => setForm({ ...form, jamMasuk: e.target.value, jamMasukSore: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Jam Pulang:</label>
              <input
                type="time"
                value={form.jamPulang || form.jamPulangSore || '17:30'}
                onChange={(e) => setForm({ ...form, jamPulang: e.target.value, jamPulangSore: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Toleransi Keterlambatan (Menit):</label>
              <input
                type="number"
                min="0"
                max="60"
                value={form.toleransiMenit ?? form.toleransiKeterlambatanMenit ?? 15}
                onChange={(e) => setForm({ ...form, toleransiMenit: Number(e.target.value), toleransiKeterlambatanMenit: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Section 3: Geofencing GPS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
            <MapPin className="w-4 h-4 text-teal-700" />
            <span>Pengaturan Geofencing (Validasi Lokasi GPS Guru/Staf)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Latitude Titik TPQ:</label>
              <input
                type="number"
                step="0.000001"
                value={form.geofenceLat ?? form.centerLatitude ?? form.gpsLatitude ?? -7.8924}
                onChange={(e) => setForm({ ...form, geofenceLat: Number(e.target.value), centerLatitude: Number(e.target.value), gpsLatitude: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Longitude Titik TPQ:</label>
              <input
                type="number"
                step="0.000001"
                value={form.geofenceLng ?? form.centerLongitude ?? form.gpsLongitude ?? 112.6651}
                onChange={(e) => setForm({ ...form, geofenceLng: Number(e.target.value), centerLongitude: Number(e.target.value), gpsLongitude: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Radius Izin Absen (Meter):</label>
              <input
                type="number"
                min="10"
                max="1000"
                value={form.geofenceRadiusMeter ?? form.radiusMeters ?? form.gpsRadiusMeter ?? 150}
                onChange={(e) => setForm({ ...form, geofenceRadiusMeter: Number(e.target.value), radiusMeters: Number(e.target.value), gpsRadiusMeter: Number(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Voice Announcer Engine */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
            <Volume2 className="w-4 h-4 text-teal-700" />
            <span>Mesin Suara (Voice Announcer Saat Absen Masuk/Pulang)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="flex items-center space-x-2 font-bold text-slate-800">
                <input
                  type="checkbox"
                  checked={Boolean(form.enableVoiceAnnouncer ?? form.voiceAnnouncerEnabled ?? true)}
                  onChange={(e) => setForm({ ...form, enableVoiceAnnouncer: e.target.checked, voiceAnnouncerEnabled: e.target.checked })}
                  className="rounded text-teal-700 focus:ring-teal-500 w-4 h-4"
                />
                <span>Aktifkan Voice Announcer (Sebut Nama Otomatis)</span>
              </label>
              <p className="text-[11px] text-slate-500 mt-1">
                Aplikasi akan memutar audio lonceng dan menyebutkan nama santri/guru dalam Bahasa Indonesia saat scan berhasil.
              </p>
            </div>

            <div className="space-y-3 bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700">Kecepatan Bicara (Speed): {form.voiceSpeed ?? 1.0}x</label>
                <input
                  type="range"
                  min="0.7"
                  max="1.3"
                  step="0.05"
                  value={form.voiceSpeed ?? 1.0}
                  onChange={(e) => setForm({ ...form, voiceSpeed: Number(e.target.value) })}
                  className="w-32"
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="font-bold text-slate-700">Tinggi Nada (Pitch): {form.voicePitch ?? 1.0}</label>
                <input
                  type="range"
                  min="0.8"
                  max="1.4"
                  step="0.05"
                  value={form.voicePitch ?? 1.0}
                  onChange={(e) => setForm({ ...form, voicePitch: Number(e.target.value) })}
                  className="w-32"
                />
              </div>
            </div>
          </div>

          {/* Test Voice Box */}
          <div className="p-4 bg-teal-50 rounded-xl border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-teal-900">Uji Coba Suara:</span>
              <input
                type="text"
                value={testVoiceName}
                onChange={(e) => setTestVoiceName(e.target.value)}
                placeholder="Nama Santri"
                className="px-2.5 py-1 bg-white border border-teal-300 rounded-lg text-slate-800 font-semibold"
              />
              <input
                type="text"
                value={testVoiceClass}
                onChange={(e) => setTestVoiceClass(e.target.value)}
                placeholder="Kelas"
                className="px-2.5 py-1 bg-white border border-teal-300 rounded-lg text-slate-800 font-semibold w-24"
              />
            </div>

            <button
              type="button"
              onClick={handleTestVoice}
              className="px-4 py-2 bg-teal-800 hover:bg-teal-700 text-white rounded-xl font-bold flex items-center justify-center space-x-1.5 shadow-xs"
            >
              <Volume2 className="w-4 h-4" />
              <span>Dengarkan Suara</span>
            </button>
          </div>
        </div>

        {/* Section 5: Backup & Reset */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 pb-3 border-b border-slate-100">
            <Database className="w-4 h-4 text-teal-700" />
            <span>Cadangkan & Pulihkan Data (Backup & Reset)</span>
          </h3>

          <div className="flex flex-wrap gap-3 text-xs">
            <button
              type="button"
              onClick={handleExportJSON}
              className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold flex items-center space-x-2 border border-slate-300"
            >
              <Download className="w-4 h-4 text-slate-600" />
              <span>Download Cadangan JSON</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (window.confirm("PERINGATAN: Semua data santri, presensi, dan riwayat akan dikembalikan ke data awal bawaan. Lanjutkan?")) {
                  resetAllData();
                  alert("Data berhasil di-reset ke kondisi awal!");
                  window.location.reload();
                }
              }}
              className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl font-bold flex items-center space-x-2 border border-rose-200"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Reset Seluruh Data ke Bawaan</span>
            </button>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-8 py-3 bg-teal-800 hover:bg-teal-700 text-white text-sm font-bold rounded-2xl shadow-lg hover:shadow-teal-900/20 active:scale-95 flex items-center space-x-2 transition"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Seluruh Pengaturan</span>
          </button>
        </div>

      </form>

    </div>
  );
};
