import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Users, Plus, Search, Download, Edit3, Trash2, 
  QrCode, ScanFace, Printer, Phone, Mail, 
  CheckCircle, X, Shield, Clock, Upload, User,
  Camera, Lock, Key, Sparkles, Eye, EyeOff, Smartphone
} from 'lucide-react';
import { Guru, JabatanGuru, Gender } from '../types';
import { KTPCard } from './KTPCard';
import { compressAndResizeImageFile, extractFeaturesFromImageUrl } from '../utils/faceMatcher';
import * as XLSX from 'xlsx';

export const GuruManagementView: React.FC<{ onOpenGuruSelfie?: () => void }> = ({ onOpenGuruSelfie }) => {
  const { guruList, addGuru, updateGuru, deleteGuru, registerGuruFace, settings } = useApp();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterJabatan, setFilterJabatan] = useState<string>('all');

  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingGuru, setEditingGuru] = useState<Guru | null>(null);
  const [ktpCardGuru, setKtpCardGuru] = useState<Guru | null>(null);
  const [faceModalGuru, setFaceModalGuru] = useState<Guru | null>(null);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Live Camera state in modal
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const faceModalFileInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState<{
    nip: string;
    nama: string;
    gender: Gender;
    jabatan: JabatanGuru;
    kontak: string;
    email: string;
    alamat: string;
    waktuMengajar: string;
    username: string;
    password: string;
    fotoUrl: string;
  }>({
    nip: '',
    nama: '',
    gender: 'L',
    jabatan: 'Ustadz Pengajar',
    kontak: '',
    email: '',
    alamat: '',
    waktuMengajar: 'Sore (15:30 - 17:30)',
    username: '',
    password: '',
    fotoUrl: '',
  });

  // Camera stream cleanup/startup
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isCameraActive) {
      navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      })
      .then((s) => {
        stream = s;
        if (videoRef.current) {
          videoRef.current.srcObject = s;
          videoRef.current.play();
        }
      })
      .catch((err) => {
        console.warn("Camera stream error", err);
        alert("Tidak dapat mengakses kamera. Pastikan izin kamera aktif.");
        setIsCameraActive(false);
      });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [isCameraActive]);

  const filteredList = guruList.filter(g => {
    const matchQuery = g.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
      g.nip.includes(searchQuery) || 
      (g.username && g.username.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (g.email && g.email.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchJabatan = filterJabatan === 'all' || g.jabatan === filterJabatan;
    return matchQuery && matchJabatan;
  });

  const handleOpenAdd = () => {
    setEditingGuru(null);
    setShowPassword(false);
    setIsCameraActive(false);
    const nextNip = `G-2026${String(guruList.length + 1).padStart(3, '0')}`;
    const autoUser = `ustadz${guruList.length + 1}`;
    setFormData({
      nip: nextNip,
      nama: '',
      gender: 'L',
      jabatan: 'Ustadz Pengajar',
      kontak: '',
      email: '',
      alamat: '',
      waktuMengajar: 'Sore (15:30 - 17:30)',
      username: autoUser,
      password: 'tpq' + Math.floor(100 + Math.random() * 900),
      fotoUrl: '',
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEdit = (guru: Guru) => {
    setEditingGuru(guru);
    setShowPassword(false);
    setIsCameraActive(false);
    setFormData({
      nip: guru.nip,
      nama: guru.nama,
      gender: guru.gender,
      jabatan: guru.jabatan,
      kontak: guru.kontak,
      email: guru.email || '',
      alamat: guru.alamat,
      waktuMengajar: guru.waktuMengajar,
      username: guru.username || guru.nip.toLowerCase().replace(/[^a-z0-9]/g, ''),
      password: guru.password || 'tpq123',
      fotoUrl: guru.fotoUrl || '',
    });
    setIsFormModalOpen(true);
  };

  const handleGeneratePassword = () => {
    const pass = 'guru' + Math.floor(1000 + Math.random() * 9000);
    setFormData(prev => ({ ...prev, password: pass }));
    setShowPassword(true);
  };

  // Upload photo handler from device
  const handlePhotoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setIsUploadingPhoto(true);
    try {
      const compressedDataUrl = await compressAndResizeImageFile(file, 500, 500, 0.85);
      setFormData(prev => ({ ...prev, fotoUrl: compressedDataUrl }));
    } catch (err) {
      alert("Gagal memproses foto. Silakan pilih file gambar JPG/PNG.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleCaptureCamera = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth || 480;
    canvas.height = video.videoHeight || 480;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const photoDataUrl = canvas.toDataURL('image/jpeg', 0.85);

    if (faceModalGuru) {
      registerGuruFace(faceModalGuru.id, photoDataUrl);
      updateGuru(faceModalGuru.id, { fotoUrl: photoDataUrl, facePhotoUrl: photoDataUrl });
      alert(`Wajah ${faceModalGuru.nama} berhasil didaftarkan!`);
      setFaceModalGuru(null);
    } else {
      setFormData(prev => ({ ...prev, fotoUrl: photoDataUrl }));
    }

    setIsCameraActive(false);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama || !formData.nip) {
      alert("Nama dan NIP wajib diisi.");
      return;
    }

    if (editingGuru) {
      updateGuru(editingGuru.id, { ...formData });
      if (formData.fotoUrl && formData.fotoUrl !== editingGuru.fotoUrl) {
        registerGuruFace(editingGuru.id, formData.fotoUrl);
      }
    } else {
      const created = addGuru({
        ...formData,
        qrCodeToken: `QR_GURU_${formData.nip}`,
        faceRegistered: Boolean(formData.fotoUrl),
        facePhotoUrl: formData.fotoUrl || undefined,
        statusAktif: true,
      });

      if (formData.fotoUrl) {
        registerGuruFace(created.id, formData.fotoUrl);
      }
    }

    setIsFormModalOpen(false);
  };

  const handleDelete = (id: string, nama: string) => {
    if (window.confirm(`Hapus data pengajar ${nama}?`)) {
      deleteGuru(id);
    }
  };

  const handleExportExcel = () => {
    if (filteredList.length === 0) {
      alert("Belum ada data pengajar untuk di-export.");
      return;
    }

    const data = filteredList.map((g, idx) => ({
      No: idx + 1,
      NIP: g.nip,
      Nama_Asatidz: g.nama,
      Username: g.username || '-',
      Password: g.password || '-',
      Gender: g.gender === 'L' ? 'Laki-laki' : 'Perempuan',
      Jabatan: g.jabatan,
      Kontak: g.kontak,
      Email: g.email || '-',
      Alamat: g.alamat,
      Jadwal_Mengajar: g.waktuMengajar,
      Status_Wajah: g.faceRegistered ? 'Terdaftar' : 'Belum',
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data_Guru");
    XLSX.writeFile(workbook, `Data_Pengajar_TPQ_Al_Adzkiyaa_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div id="guru-management-view" className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-5 h-5 text-teal-700" />
            <span>Manajemen Ustadz & Tenaga Pendidik</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Total {guruList.length} asatidz & staf pengajar TPQ Al-Adzkiyaa' dengan akun login mandiri & biometrik
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenGuruSelfie && (
            <button
              onClick={onOpenGuruSelfie}
              className="px-3.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-md active:scale-95 transition"
            >
              <Smartphone className="w-4 h-4" />
              <span>Absen Selfie HP Guru</span>
            </button>
          )}

          <button
            onClick={handleExportExcel}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center space-x-1.5 transition"
          >
            <Download className="w-4 h-4" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-md active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Asatidz Baru</span>
          </button>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, NIP, username, atau kontak..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <select
            value={filterJabatan}
            onChange={(e) => setFilterJabatan(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 font-semibold"
          >
            <option value="all">Semua Jabatan</option>
            <option value="Kepala TPQ">Kepala TPQ</option>
            <option value="Wakil Kepala">Wakil Kepala</option>
            <option value="Ustadz Pengajar">Ustadz Pengajar</option>
            <option value="Ustadzah Pengajar">Ustadzah Pengajar</option>
            <option value="Koordinator Tahfidz">Koordinator Tahfidz</option>
            <option value="Tata Usaha">Tata Usaha</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0c3b36] text-white uppercase text-[11px] tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">Ustadz / Ustadzah</th>
                <th className="py-3.5 px-4">NIP & Akun Login</th>
                <th className="py-3.5 px-4">Jabatan</th>
                <th className="py-3.5 px-4">Kontak & Email</th>
                <th className="py-3.5 px-4">Biometrik Wajah</th>
                <th className="py-3.5 px-4 text-center">Aksi & Kartu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <Users className="w-10 h-10 text-slate-300" />
                      <p className="font-semibold text-slate-600">
                        {guruList.length === 0 ? "Belum ada data pengajar di database." : "Tidak ada pengajar yang cocok dengan pencarian."}
                      </p>
                      {guruList.length === 0 && (
                        <button
                          onClick={handleOpenAdd}
                          className="mt-2 px-4 py-2 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Daftarkan Pengajar Pertama</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredList.map((guru) => (
                  <tr key={guru.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        {guru.fotoUrl ? (
                          <img
                            src={guru.fotoUrl}
                            alt={guru.nama}
                            className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 shrink-0 shadow-xs"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-teal-900 text-teal-200 font-bold flex items-center justify-center border border-teal-700 shrink-0">
                            {guru.nama.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900">{guru.nama}</p>
                          <span className={`inline-block text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                            guru.gender === 'L' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                          }`}>
                            {guru.gender === 'L' ? 'Ustadz' : 'Ustadzah'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-mono font-bold text-teal-950">{guru.nip}</p>
                      <div className="mt-0.5 flex items-center space-x-1 text-[10px] text-slate-500 font-mono">
                        <User className="w-3 h-3 text-teal-700" />
                        <span>User: <strong className="text-slate-800">{guru.username || guru.nip}</strong></span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {guru.jabatan}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{guru.kontak || '—'}</span>
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Mail className="w-3 h-3 text-slate-400" />
                        <span>{guru.email || '—'}</span>
                      </p>
                    </td>

                    <td className="py-3 px-4">
                      {guru.faceRegistered ? (
                        <div className="flex items-center space-x-1 text-emerald-700 font-bold text-[11px] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 w-fit">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Terdaftar ✓</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setFaceModalGuru(guru); setIsCameraActive(false); }}
                          className="px-2 py-0.5 bg-amber-50 text-amber-800 hover:bg-amber-100 rounded-full font-bold text-[10px] border border-amber-200 flex items-center gap-1"
                        >
                          <ScanFace className="w-3 h-3" />
                          <span>Daftarkan Wajah</span>
                        </button>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center space-x-1.5">
                        <button
                          onClick={() => setKtpCardGuru(guru)}
                          title="Lihat & Cetak Kartu KTP Ustadz"
                          className="px-2 py-1 rounded-lg bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200 font-bold text-[11px] flex items-center gap-1 transition"
                        >
                          <QrCode className="w-3.5 h-3.5 text-teal-700" />
                          <span>Kartu KTP</span>
                        </button>

                        <button
                          onClick={() => handleOpenEdit(guru)}
                          title="Edit Pengajar & Password"
                          className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => handleDelete(guru.id, guru.nama)}
                          title="Hapus Pengajar"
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

      {/* Add/Edit Modal */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 my-8 flex flex-col max-h-[90vh]">
            <div className="bg-[#0c3b36] text-white p-4.5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-sm">
                  {editingGuru ? `Edit Data Pengajar: ${editingGuru.nama}` : 'Tambah Asatidz / Pengajar Baru'}
                </h3>
              </div>
              <button onClick={() => { setIsFormModalOpen(false); setIsCameraActive(false); }} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs overflow-y-auto custom-scrollbar flex-1">
              
              {/* Photo Upload & Camera Live Section */}
              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-slate-200 border-2 border-teal-600/40 overflow-hidden shrink-0 flex items-center justify-center relative shadow-xs">
                    {formData.fotoUrl ? (
                      <img src={formData.fotoUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-8 h-8 text-slate-400" />
                    )}
                    {isUploadingPhoto && (
                      <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white text-[9px] font-bold">
                        Memproses...
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5 flex-1">
                    <span className="block font-bold text-slate-800 text-xs">Foto Ustadz / Guru (Untuk Kartu & Face Scan):</span>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        onChange={handlePhotoFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 rounded-lg font-bold text-[11px] flex items-center gap-1.5 shadow-xs"
                      >
                        <Upload className="w-3.5 h-3.5 text-teal-700" />
                        <span>Pilih File HP / Galeri</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsCameraActive(!isCameraActive)}
                        className="px-3 py-1.5 bg-teal-50 border border-teal-300 hover:bg-teal-100 text-teal-900 rounded-lg font-bold text-[11px] flex items-center gap-1.5"
                      >
                        <Camera className="w-3.5 h-3.5 text-teal-700" />
                        <span>{isCameraActive ? 'Tutup Kamera' : 'Ambil Selfie'}</span>
                      </button>
                    </div>
                  </div>
                </div>

                {isCameraActive && (
                  <div className="p-3 bg-slate-900 rounded-xl text-center space-y-2 text-white">
                    <div className="relative aspect-video max-h-44 rounded-lg overflow-hidden bg-black mx-auto">
                      <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                      <canvas ref={canvasRef} className="hidden" />
                      <div className="absolute inset-0 border-2 border-dashed border-emerald-400 rounded-full m-auto w-28 h-36 pointer-events-none" />
                    </div>
                    <button
                      type="button"
                      onClick={handleCaptureCamera}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 mx-auto shadow-md"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Jepret Foto Sekarang</span>
                    </button>
                  </div>
                )}
              </div>

              {/* NIP & Gender */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">NIP (Nomor Induk Pengajar):</label>
                  <input
                    type="text"
                    required
                    value={formData.nip || ''}
                    onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gender:</label>
                  <select
                    value={formData.gender || 'L'}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="L">Laki-laki (Ustadz)</option>
                    <option value="P">Perempuan (Ustadzah)</option>
                  </select>
                </div>
              </div>

              {/* Name */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Lengkap & Gelar:</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ustadz Ahmad Fauzi, S.Pd.I"
                  value={formData.nama || ''}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* USERNAME & PASSWORD SECTION FOR GURU */}
              <div className="bg-teal-50/70 p-3.5 rounded-2xl border border-teal-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-950 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-teal-700" />
                    <span>Akun Login Mandiri Asatidz (Absen HP & Portal):</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[10px] text-teal-800 hover:underline font-bold flex items-center gap-0.5"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Buat Password Acak</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Username Guru:</label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        required
                        placeholder="ustadz.fauzi"
                        value={formData.username || ''}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                        className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-500 font-mono font-bold text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Password Guru:</label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        placeholder="Password login"
                        value={formData.password || ''}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="w-full pl-8 pr-8 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-500 font-mono font-bold text-slate-900"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Jabatan & Sesi */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jabatan / Amanah:</label>
                  <select
                    value={formData.jabatan || 'Ustadz Pengajar'}
                    onChange={(e) => setFormData({ ...formData, jabatan: e.target.value as JabatanGuru })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 font-semibold"
                  >
                    <option value="Kepala TPQ">Kepala TPQ</option>
                    <option value="Wakil Kepala">Wakil Kepala</option>
                    <option value="Ustadz Pengajar">Ustadz Pengajar</option>
                    <option value="Ustadzah Pengajar">Ustadzah Pengajar</option>
                    <option value="Koordinator Tahfidz">Koordinator Tahfidz</option>
                    <option value="Tata Usaha">Tata Usaha</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Waktu / Sesi Mengajar:</label>
                  <input
                    type="text"
                    value={formData.waktuMengajar || ''}
                    onChange={(e) => setFormData({ ...formData, waktuMengajar: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              {/* Kontak & Email */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nomor WhatsApp / HP:</label>
                  <input
                    type="text"
                    placeholder="0812-xxxx-xxxx"
                    value={formData.kontak || ''}
                    onChange={(e) => setFormData({ ...formData, kontak: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email:</label>
                  <input
                    type="email"
                    placeholder="nama@email.com"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Alamat Domisili:</label>
                <input
                  type="text"
                  placeholder="Jl. Toyomarto No. 45"
                  value={formData.alamat || ''}
                  onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => { setIsFormModalOpen(false); setIsCameraActive(false); }}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 hover:bg-teal-700 text-white font-bold shadow-md"
                >
                  {editingGuru ? 'Simpan Perubahan' : 'Tambah Pengajar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dedicated Face Registration Modal for Guru */}
      {faceModalGuru && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-[#0c3b36] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <ScanFace className="w-4 h-4 text-emerald-400" />
                <span>Daftarkan Wajah: {faceModalGuru.nama}</span>
              </h3>
              <button onClick={() => { setFaceModalGuru(null); setIsCameraActive(false); }} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600">
                Pilih metode perekaman foto wajah untuk pengenalan biometrik presensi otomatis:
              </p>

              {!isCameraActive ? (
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="file"
                    ref={faceModalFileInputRef}
                    accept="image/*"
                    onChange={async (e) => {
                      const files = e.target.files;
                      if (!files || files.length === 0) return;
                      const file = files[0];
                      const comp = await compressAndResizeImageFile(file, 500, 500, 0.85);
                      registerGuruFace(faceModalGuru.id, comp);
                      updateGuru(faceModalGuru.id, { fotoUrl: comp, facePhotoUrl: comp });
                      alert(`Wajah ${faceModalGuru.nama} berhasil didaftarkan dari file!`);
                      setFaceModalGuru(null);
                    }}
                    className="hidden"
                  />
                  <button
                    onClick={() => faceModalFileInputRef.current?.click()}
                    className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl flex flex-col items-center justify-center space-y-2 text-slate-700 font-bold transition active:scale-95"
                  >
                    <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span>Unggah dari HP/Galeri</span>
                  </button>

                  <button
                    onClick={() => setIsCameraActive(true)}
                    className="p-4 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-2xl flex flex-col items-center justify-center space-y-2 text-teal-900 font-bold transition active:scale-95"
                  >
                    <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center">
                      <Camera className="w-5 h-5" />
                    </div>
                    <span>Selfie Kamera Depan</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950">
                    <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                    <canvas ref={canvasRef} className="hidden" />
                    <div className="absolute inset-0 border-2 border-dashed border-emerald-400 rounded-full m-auto w-32 h-44 pointer-events-none" />
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={handleCaptureCamera}
                      className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center justify-center space-x-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Ambil & Daftarkan Wajah</span>
                    </button>
                    <button
                      onClick={() => setIsCameraActive(false)}
                      className="px-3 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* KTP Card Modal */}
      {ktpCardGuru && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-[#0c3b36] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Pratinjau Kartu Ustadz / Guru (Ukuran KTP)</h3>
              <button onClick={() => setKtpCardGuru(null)} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col items-center">
              <KTPCard
                person={ktpCardGuru}
                type="guru"
                settings={settings}
                side="both"
              />

              <div className="flex space-x-2 w-full mt-6">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-xl bg-teal-800 hover:bg-teal-700 text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Kartu Sekarang</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

