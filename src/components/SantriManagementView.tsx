import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  GraduationCap, Plus, Search, Filter, Download, Edit3, Trash2, 
  QrCode, ScanFace, Printer, Check, X, Phone, User, MapPin, 
  CheckCircle, AlertCircle, Upload, Camera, Image as ImageIcon,
  Lock, Sparkles, Key, Eye, EyeOff
} from 'lucide-react';
import { Santri, KelasJilid, Gender } from '../types';
import { KTPCard } from './KTPCard';
import { compressAndResizeImageFile, extractFeaturesFromImageUrl } from '../utils/faceMatcher';
import * as XLSX from 'xlsx';

export const SantriManagementView: React.FC = () => {
  const { santriList, addSantri, updateSantri, deleteSantri, registerSantriFace, settings } = useApp();

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterKelas, setFilterKelas] = useState<string>('all');
  const [filterGender, setFilterGender] = useState<string>('all');

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState<boolean>(false);
  const [editingSantri, setEditingSantri] = useState<Santri | null>(null);
  const [ktpCardModalSantri, setKtpCardModalSantri] = useState<Santri | null>(null);
  const [faceCaptureModalSantri, setFaceCaptureModalSantri] = useState<Santri | null>(null);
  const [isBatchCardPrintOpen, setIsBatchCardPrintOpen] = useState<boolean>(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  // Live Camera for Face Modal
  const [isFaceCameraActive, setIsFaceCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const faceModalFileInputRef = useRef<HTMLInputElement | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    nis: string;
    nama: string;
    gender: Gender;
    kelas: KelasJilid;
    namaWali: string;
    kontakWali: string;
    alamat: string;
    tanggalLahir: string;
    catatan: string;
    fotoUrl: string;
    username: string;
    password: string;
  }>({
    nis: '',
    nama: '',
    gender: 'L',
    kelas: 'Jilid 1',
    namaWali: '',
    kontakWali: '',
    alamat: '',
    tanggalLahir: '2018-01-01',
    catatan: '',
    fotoUrl: '',
    username: '',
    password: '',
  });

  // Handle camera stream for face capture modal
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isFaceCameraActive) {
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
        console.warn("Camera failed in santri face modal", err);
        setIsFaceCameraActive(false);
      });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [isFaceCameraActive]);

  // Filtered Santri
  const filteredList = santriList.filter(s => {
    const matchQuery = s.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
      s.nis.includes(searchQuery) || 
      s.namaWali.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.username && s.username.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchKelas = filterKelas === 'all' || s.kelas === filterKelas;
    const matchGender = filterGender === 'all' || s.gender === filterGender;
    return matchQuery && matchKelas && matchGender;
  });

  const handleGeneratePassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
    let randomPass = 'santri';
    for (let i = 0; i < 4; i++) {
      randomPass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({
      ...prev,
      password: randomPass,
      username: prev.username || `santri.${prev.nis || Math.floor(100 + Math.random() * 900)}`
    }));
  };

  const handleOpenAddModal = () => {
    setEditingSantri(null);
    const nextNis = `202401${String(santriList.length + 1).padStart(3, '0')}`;
    setFormData({
      nis: nextNis,
      nama: '',
      gender: 'L',
      kelas: 'Jilid 1',
      namaWali: '',
      kontakWali: '',
      alamat: '',
      tanggalLahir: '2018-01-01',
      catatan: '',
      fotoUrl: '',
      username: `santri.${nextNis}`,
      password: `santri${nextNis.slice(-3)}`,
    });
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (santri: Santri) => {
    setEditingSantri(santri);
    setFormData({
      nis: santri.nis,
      nama: santri.nama,
      gender: santri.gender,
      kelas: santri.kelas,
      namaWali: santri.namaWali,
      kontakWali: santri.kontakWali,
      alamat: santri.alamat,
      tanggalLahir: santri.tanggalLahir,
      catatan: santri.catatan || '',
      fotoUrl: santri.fotoUrl || '',
      username: santri.username || `santri.${santri.nis}`,
      password: santri.password || `santri${santri.nis.slice(-3)}`,
    });
    setIsFormModalOpen(true);
  };

  // Handle Photo Upload from HP / Laptop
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

  const handleSaveSantri = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama || !formData.nis) {
      alert("Nama dan NIS wajib diisi.");
      return;
    }

    if (editingSantri) {
      updateSantri(editingSantri.id, {
        ...formData,
      });

      // If photo was updated and face not yet registered, auto extract features
      if (formData.fotoUrl && formData.fotoUrl !== editingSantri.fotoUrl) {
        registerSantriFace(editingSantri.id, formData.fotoUrl);
      }
    } else {
      const created = addSantri({
        ...formData,
        qrCodeToken: `QR_SANTR_${formData.nis}`,
        faceRegistered: Boolean(formData.fotoUrl),
        facePhotoUrl: formData.fotoUrl || undefined,
        statusAktif: true,
      });

      if (formData.fotoUrl) {
        registerSantriFace(created.id, formData.fotoUrl);
      }
    }

    setIsFormModalOpen(false);
  };

  const handleDelete = (id: string, nama: string) => {
    if (window.confirm(`Apakah Anda yakin ingin menghapus data santri ${nama}?`)) {
      deleteSantri(id);
    }
  };

  // Capture face in modal
  const handleCaptureFaceCamera = () => {
    if (!videoRef.current || !canvasRef.current || !faceCaptureModalSantri) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photo = canvas.toDataURL('image/jpeg', 0.85);

      registerSantriFace(faceCaptureModalSantri.id, photo);
      updateSantri(faceCaptureModalSantri.id, {
        fotoUrl: photo,
        facePhotoUrl: photo,
        facePhotos: [photo],
        faceRegistered: true,
      });

      alert(`Foto wajah santri ${faceCaptureModalSantri.nama} berhasil didaftarkan!`);
      setIsFaceCameraActive(false);
      setFaceCaptureModalSantri(null);
    }
  };

  // Export to Excel
  const handleExportExcel = () => {
    if (filteredList.length === 0) {
      alert("Belum ada data santri untuk di-export.");
      return;
    }

    const exportData = filteredList.map((s, idx) => ({
      No: idx + 1,
      NIS: s.nis,
      Nama_Santri: s.nama,
      Username: s.username || '',
      Password: s.password || '',
      Jenis_Kelamin: s.gender === 'L' ? 'Laki-laki' : 'Perempuan',
      Kelas_Jilid: s.kelas,
      Nama_Wali: s.namaWali,
      Kontak_Wali: s.kontakWali,
      Alamat: s.alamat,
      Tanggal_Lahir: s.tanggalLahir,
      Status_Wajah: s.faceRegistered ? 'Terdaftar' : 'Belum',
      QR_Token: s.qrCodeToken,
      Catatan: s.catatan || '',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data_Santri");
    XLSX.writeFile(workbook, `Data_Santri_TPQ_Al_Adzkiyaa_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  return (
    <div id="santri-management-view" className="space-y-6 pb-12">
      
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl shadow-xs border border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-teal-700" />
            <span>Manajemen Data Santri</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Total {santriList.length} santri terdaftar di TPQ Al-Adzkiyaa' dengan akses login & biometrik
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setIsBatchCardPrintOpen(true)}
            disabled={santriList.length === 0}
            className="px-3.5 py-2.5 rounded-xl bg-teal-50 hover:bg-teal-100 disabled:opacity-50 text-teal-800 text-xs font-semibold flex items-center space-x-1.5 transition border border-teal-200 shadow-2xs"
          >
            <Printer className="w-4 h-4 text-teal-700" />
            <span>Cetak Kartu Massal (PDF)</span>
          </button>

          <button
            onClick={handleExportExcel}
            disabled={santriList.length === 0}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 text-xs font-semibold flex items-center space-x-1.5 transition"
          >
            <Download className="w-4 h-4" />
            <span>Export Excel</span>
          </button>

          <button
            onClick={handleOpenAddModal}
            className="px-4 py-2.5 rounded-xl bg-[#0c3b36] hover:bg-[#082925] text-white text-xs font-bold flex items-center space-x-1.5 transition shadow-md active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Santri Baru</span>
          </button>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Cari berdasarkan nama santri, NIS, username, atau nama wali..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
          />
        </div>

        <div>
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 font-semibold"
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
        </div>

        <div>
          <select
            value={filterGender}
            onChange={(e) => setFilterGender(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 font-semibold"
          >
            <option value="all">Semua Gender</option>
            <option value="L">Laki-laki (Ikhwan)</option>
            <option value="P">Perempuan (Akhwat)</option>
          </select>
        </div>
      </div>

      {/* Santri Table */}
      <div className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0c3b36] text-white uppercase text-[11px] tracking-wider font-semibold">
              <tr>
                <th className="py-3.5 px-4">Santri</th>
                <th className="py-3.5 px-4">NIS & Akun</th>
                <th className="py-3.5 px-4">Kelas / Jilid</th>
                <th className="py-3.5 px-4">Orang Tua / Kontak</th>
                <th className="py-3.5 px-4">Biometrik Wajah</th>
                <th className="py-3.5 px-4 text-center">Aksi & Kartu</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-14 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center space-y-2">
                      <GraduationCap className="w-10 h-10 text-slate-300" />
                      <p className="font-semibold text-slate-600">
                        {santriList.length === 0 ? "Belum ada data santri di database." : "Tidak ada santri yang cocok dengan filter pencarian."}
                      </p>
                      {santriList.length === 0 && (
                        <button
                          onClick={handleOpenAddModal}
                          className="mt-2 px-4 py-2 bg-[#0c3b36] hover:bg-[#082925] text-white rounded-xl text-xs font-bold shadow-xs inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Daftarkan Santri Pertama</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredList.map((santri) => (
                  <tr key={santri.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        {santri.fotoUrl ? (
                          <img
                            src={santri.fotoUrl}
                            alt={santri.nama}
                            className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-teal-900 text-teal-200 font-bold flex items-center justify-center border border-teal-700 shrink-0">
                            {santri.nama.charAt(0)}
                          </div>
                        )}
                        <div>
                          <p className="font-bold text-slate-900">{santri.nama}</p>
                          <span className={`inline-block text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                            santri.gender === 'L' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                          }`}>
                            {santri.gender === 'L' ? 'Ikhwan' : 'Akhwat'}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-mono font-bold text-teal-950">{santri.nis}</p>
                      {santri.username && (
                        <p className="text-[10px] text-slate-400 font-mono">@{santri.username}</p>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200">
                        {santri.kelas}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-slate-900">{santri.namaWali || '—'}</p>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        <span>{santri.kontakWali || '—'}</span>
                      </p>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-2">
                        {santri.faceRegistered ? (
                          <button
                            onClick={() => { setFaceCaptureModalSantri(santri); setIsFaceCameraActive(false); }}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 hover:bg-emerald-200 transition"
                          >
                            <CheckCircle className="w-3 h-3 text-emerald-700" />
                            <span>Wajah Aktif ✓</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => { setFaceCaptureModalSantri(santri); setIsFaceCameraActive(false); }}
                            className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 transition"
                          >
                            <ScanFace className="w-3 h-3" />
                            <span>Daftar Wajah</span>
                          </button>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center justify-center space-x-1.5">
                        {/* Print KTP Card Button */}
                        <button
                          onClick={() => setKtpCardModalSantri(santri)}
                          title="Lihat & Cetak Kartu KTP Santri"
                          className="px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 hover:bg-teal-100 border border-teal-200 font-bold text-[11px] flex items-center gap-1 transition"
                        >
                          <QrCode className="w-3.5 h-3.5 text-teal-700" />
                          <span>Kartu KTP</span>
                        </button>

                        {/* Edit Button */}
                        <button
                          onClick={() => handleOpenEditModal(santri)}
                          title="Edit Data Santri"
                          className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => handleDelete(santri.id, santri.nama)}
                          title="Hapus Data Santri"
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

      {/* Add / Edit Santri Modal */}
      {isFormModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 my-8">
            <div className="bg-[#0c3b36] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">
                {editingSantri ? `Edit Data Santri: ${editingSantri.nama}` : 'Tambah Santri Baru'}
              </h3>
              <button onClick={() => setIsFormModalOpen(false)} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveSantri} className="p-5 space-y-3.5 text-xs max-h-[80vh] overflow-y-auto custom-scrollbar">
              
              {/* Photo Upload Section */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-200 border-2 border-teal-600/40 overflow-hidden shrink-0 flex items-center justify-center relative">
                  {formData.fotoUrl ? (
                    <img src={formData.fotoUrl} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-8 h-8 text-slate-400" />
                  )}
                  {isUploadingPhoto && (
                    <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center text-white text-[9px] font-bold">
                      Memuat...
                    </div>
                  )}
                </div>

                <div className="space-y-1.5 flex-1">
                  <span className="block font-bold text-slate-800 text-xs">Foto Profil Santri (Untuk Kartu & Biometrik):</span>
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
                      className="px-3 py-1.5 bg-[#0c3b36] hover:bg-[#082925] text-white rounded-lg font-bold text-[11px] flex items-center gap-1.5 shadow-2xs"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>Pilih dari HP / Laptop</span>
                    </button>
                    {formData.fotoUrl && (
                      <button
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, fotoUrl: '' }))}
                        className="px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg text-[11px] font-semibold"
                      >
                        Hapus Foto
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500">Mendukung format JPG, PNG langsung dari galeri HP atau kamera laptop.</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">NIS (Nomor Induk):</label>
                  <input
                    type="text"
                    required
                    value={formData.nis || ''}
                    onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 font-mono font-bold"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Jenis Kelamin:</label>
                  <select
                    value={formData.gender || 'L'}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="L">Laki-laki (Ikhwan)</option>
                    <option value="P">Perempuan (Akhwat)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Santri:</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Muhammad Rayyan"
                  value={formData.nama || ''}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* USERNAME & PASSWORD SECTION FOR SANTRI / WALI */}
              <div className="bg-teal-50/70 p-3.5 rounded-2xl border border-teal-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-teal-950 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-teal-700" />
                    <span>Akun Portal Santri / Wali:</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleGeneratePassword}
                    className="text-[10px] text-teal-800 hover:underline font-bold flex items-center gap-0.5"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>Generate Password</span>
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-teal-900 mb-1">Username Login:</label>
                    <input
                      type="text"
                      required
                      value={formData.username || ''}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                      placeholder="santri.202401001"
                      className="w-full px-2.5 py-1.5 border border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-600 font-mono text-xs bg-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-teal-900 mb-1">Password:</label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        value={formData.password || ''}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        placeholder="Password akun"
                        className="w-full pl-2.5 pr-7 py-1.5 border border-teal-300 rounded-lg focus:ring-2 focus:ring-teal-600 font-mono text-xs bg-white"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-2 top-2 text-teal-600 hover:text-teal-900"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kelas / Jilid:</label>
                  <select
                    value={formData.kelas || 'Jilid 1'}
                    onChange={(e) => setFormData({ ...formData, kelas: e.target.value as KelasJilid })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 font-semibold"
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

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tanggal Lahir:</label>
                  <input
                    type="date"
                    value={formData.tanggalLahir || ''}
                    onChange={(e) => setFormData({ ...formData, tanggalLahir: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nama Orang Tua / Wali:</label>
                  <input
                    type="text"
                    placeholder="Nama Wali"
                    value={formData.namaWali || ''}
                    onChange={(e) => setFormData({ ...formData, namaWali: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nomor WhatsApp / HP:</label>
                  <input
                    type="text"
                    placeholder="0812-xxxx-xxxx"
                    value={formData.kontakWali || ''}
                    onChange={(e) => setFormData({ ...formData, kontakWali: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Alamat Rumah:</label>
                <input
                  type="text"
                  placeholder="Ngujiung, Toyomarto, Singosari"
                  value={formData.alamat || ''}
                  onChange={(e) => setFormData({ ...formData, alamat: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setIsFormModalOpen(false)}
                  className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-[#0c3b36] hover:bg-[#082925] text-white font-bold"
                >
                  {editingSantri ? 'Simpan Perubahan' : 'Tambah Santri'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* KTP Card Modal */}
      {ktpCardModalSantri && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-[#0c3b36] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Pratinjau Kartu Santri (Ukuran KTP)</h3>
              <button onClick={() => setKtpCardModalSantri(null)} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 flex flex-col items-center">
              <KTPCard
                person={ktpCardModalSantri}
                type="santri"
                settings={settings}
                side="both"
              />

              <div className="flex space-x-2 w-full mt-6">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 rounded-xl bg-[#0c3b36] hover:bg-[#082925] text-white text-xs font-bold flex items-center justify-center space-x-1.5 shadow-md transition"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak Kartu Sekarang</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Face Registration Modal with HP Upload & Live Front Camera */}
      {faceCaptureModalSantri && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-[#0c3b36] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm">Registrasi Wajah Santri: {faceCaptureModalSantri.nama}</h3>
              <button onClick={() => { setFaceCaptureModalSantri(null); setIsFaceCameraActive(false); }} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-slate-600">
                Pilih metode pendaftaran foto wajah santri untuk biometrik presensi otomatis:
              </p>

              {!isFaceCameraActive ? (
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
                      registerSantriFace(faceCaptureModalSantri.id, comp);
                      updateSantri(faceCaptureModalSantri.id, { 
                        fotoUrl: comp, 
                        facePhotoUrl: comp, 
                        facePhotos: [comp],
                        faceRegistered: true 
                      });
                      alert(`Wajah santri ${faceCaptureModalSantri.nama} berhasil didaftarkan dari file!`);
                      setFaceCaptureModalSantri(null);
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
                    <span>Unggah dari HP / Galeri</span>
                  </button>

                  <button
                    onClick={() => setIsFaceCameraActive(true)}
                    className="p-4 bg-teal-50 hover:bg-teal-100 border border-teal-200 rounded-2xl flex flex-col items-center justify-center space-y-2 text-teal-900 font-bold transition active:scale-95"
                  >
                    <div className="w-10 h-10 rounded-full bg-teal-700 text-white flex items-center justify-center">
                      <Camera className="w-5 h-5" />
                    </div>
                    <span>Kamera Depan HP</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-950">
                    <video ref={videoRef} className="w-full h-full object-cover scale-x-[-1]" autoPlay playsInline muted />
                    <canvas ref={canvasRef} className="hidden" />
                    <div className="absolute inset-0 border-2 border-dashed border-emerald-400 rounded-full m-auto w-32 h-44 pointer-events-none" />
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={handleCaptureFaceCamera}
                      className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center justify-center space-x-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Jepret & Daftarkan Wajah</span>
                    </button>
                    <button
                      onClick={() => setIsFaceCameraActive(false)}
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

      {/* Batch Cards Print Modal */}
      {isBatchCardPrintOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden animate-in zoom-in-95">
            <div className="bg-[#0c3b36] text-white p-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm">Lembar Cetak Kartu KTP Santri Massal (TPQ Al-Adzkiyaa')</h3>
                <p className="text-[11px] text-teal-200">Format KTP 85.6mm × 53.98mm dengan QR Code real siap potong</p>
              </div>
              <button onClick={() => setIsBatchCardPrintOpen(false)} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-100">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 justify-items-center">
                {filteredList.map((santri) => (
                  <KTPCard
                    key={santri.id}
                    person={santri}
                    type="santri"
                    settings={settings}
                    side="both"
                    showActions={false}
                  />
                ))}
              </div>
            </div>

            <div className="p-4 bg-white border-t border-slate-200 flex justify-between items-center">
              <span className="text-xs text-slate-600 font-semibold">{filteredList.length} Kartu siap cetak</span>
              <div className="space-x-2">
                <button
                  onClick={() => setIsBatchCardPrintOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-semibold text-slate-700"
                >
                  Tutup
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2 bg-[#0c3b36] hover:bg-[#082925] rounded-lg text-xs font-bold text-white shadow-md"
                >
                  Cetak Semua Lembar (PDF)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
