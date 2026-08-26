import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ShieldCheck, Plus, UserCheck, Trash2, Edit3, 
  Key, Mail, Phone, Lock, X, Check, Upload, Camera, 
  Eye, EyeOff, Sparkles, RefreshCw, User, Image as ImageIcon
} from 'lucide-react';
import { AdminUser, AdminRole } from '../types';
import { compressAndResizeImageFile } from '../utils/faceMatcher';

export const AdminUsersView: React.FC = () => {
  const { adminList, addAdmin, updateAdmin, deleteAdmin, currentUser } = useApp();

  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingAdmin, setEditingAdmin] = useState<AdminUser | null>(null);
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState<boolean>(false);

  // Quick photo modal
  const [isQuickPhotoModalOpen, setIsQuickPhotoModalOpen] = useState<boolean>(false);
  const [quickPhotoTargetAdmin, setQuickPhotoTargetAdmin] = useState<AdminUser | null>(null);

  // Live Camera Selfie state
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const quickFileInputRef = useRef<HTMLInputElement | null>(null);

  const [formData, setFormData] = useState<{
    nama: string;
    username: string;
    email: string;
    role: AdminRole;
    password: string;
    fotoUrl: string;
  }>({
    nama: '',
    username: '',
    email: '',
    role: 'admin',
    password: '',
    fotoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  });

  // Camera stream handler
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (isCameraActive) {
      navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 480 }, height: { ideal: 480 } },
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
        console.warn("Webcam error:", err);
        alert("Tidak dapat mengakses kamera. Pastikan izin kamera telah diberikan.");
        setIsCameraActive(false);
      });
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [isCameraActive]);

  const handleCaptureCamera = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = video.videoWidth || 400;
    canvas.height = video.videoHeight || 400;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const photoDataUrl = canvas.toDataURL('image/jpeg', 0.85);

    if (quickPhotoTargetAdmin) {
      updateAdmin(quickPhotoTargetAdmin.id, {
        fotoUrl: photoDataUrl,
        avatarUrl: photoDataUrl,
      });
      setIsQuickPhotoModalOpen(false);
      setQuickPhotoTargetAdmin(null);
    } else {
      setFormData(prev => ({ ...prev, fotoUrl: photoDataUrl }));
    }

    setIsCameraActive(false);
  };

  const handleOpenAdd = () => {
    setEditingAdmin(null);
    setShowPassword(false);
    setIsCameraActive(false);
    setFormData({
      nama: '',
      username: '',
      email: '',
      role: 'admin',
      password: '',
      fotoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (admin: AdminUser) => {
    setEditingAdmin(admin);
    setShowPassword(false);
    setIsCameraActive(false);
    setFormData({
      nama: admin.nama,
      username: admin.username,
      email: admin.email || '',
      role: admin.role,
      password: admin.password || '',
      fotoUrl: admin.fotoUrl || admin.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    });
    setIsModalOpen(true);
  };

  const handlePhotoFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isQuick: boolean = false) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setIsUploadingPhoto(true);
    try {
      const compressedDataUrl = await compressAndResizeImageFile(file, 400, 400, 0.85);
      if (isQuick && quickPhotoTargetAdmin) {
        updateAdmin(quickPhotoTargetAdmin.id, {
          fotoUrl: compressedDataUrl,
          avatarUrl: compressedDataUrl,
        });
        setIsQuickPhotoModalOpen(false);
        setQuickPhotoTargetAdmin(null);
      } else {
        setFormData(prev => ({ ...prev, fotoUrl: compressedDataUrl }));
      }
    } catch (err) {
      alert("Gagal memproses foto. Silakan pilih file gambar JPG/PNG.");
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleGeneratePassword = () => {
    const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789';
    let pass = '';
    for (let i = 0; i < 8; i++) {
      pass += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setFormData(prev => ({ ...prev, password: pass }));
    setShowPassword(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama || !formData.username || !formData.password) {
      alert("Nama, Username, dan Password wajib diisi.");
      return;
    }

    if (editingAdmin) {
      updateAdmin(editingAdmin.id, {
        nama: formData.nama,
        username: formData.username,
        email: formData.email,
        role: formData.role,
        password: formData.password,
        fotoUrl: formData.fotoUrl,
        avatarUrl: formData.fotoUrl,
      });
    } else {
      addAdmin({
        nama: formData.nama,
        username: formData.username,
        email: formData.email,
        role: formData.role,
        password: formData.password,
        fotoUrl: formData.fotoUrl,
        avatarUrl: formData.fotoUrl,
        statusAktif: true,
      });
    }

    setIsModalOpen(false);
  };

  const handleDelete = (id: string, nama: string) => {
    if (adminList.length <= 1) {
      alert("Tidak dapat menghapus admin utama satu-satunya.");
      return;
    }
    if (window.confirm(`Hapus akun admin ${nama}?`)) {
      deleteAdmin(id);
    }
  };

  const handleOpenQuickPhoto = (admin: AdminUser) => {
    setQuickPhotoTargetAdmin(admin);
    setIsQuickPhotoModalOpen(true);
    setIsCameraActive(false);
  };

  return (
    <div id="admin-users-view" className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-teal-700" />
            <span>Manajemen Pengguna & Tambah Admin</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola foto profil admin, username login, password rahasia, dan hak akses sistem
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 bg-teal-800 hover:bg-teal-700 text-white rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-md active:scale-95 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Admin Baru</span>
        </button>
      </div>

      {/* Current Logged In Admin Hero Banner */}
      <div className="bg-gradient-to-r from-teal-900 via-teal-800 to-[#083D3D] rounded-2xl p-5 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="relative group">
            <img
              src={currentUser.fotoUrl || currentUser.avatarUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"}
              alt={currentUser.nama}
              className="w-16 h-16 rounded-full object-cover border-2 border-emerald-400 shadow-md"
            />
            <button
              onClick={() => handleOpenQuickPhoto(currentUser)}
              className="absolute -bottom-1 -right-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 p-1.5 rounded-full shadow-md transition"
              title="Unggah / Edit Foto Admin"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h3 className="text-base font-bold text-white">{currentUser.nama}</h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-wider">
                {currentUser.role}
              </span>
            </div>
            <p className="text-xs text-teal-200 mt-0.5">
              Username: <span className="font-mono font-bold text-white">{currentUser.username}</span> | Email: {currentUser.email || 'admin@aladzkiyaa.id'}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleOpenQuickPhoto(currentUser)}
            className="px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 backdrop-blur-xs border border-white/20 transition"
          >
            <Upload className="w-3.5 h-3.5 text-emerald-300" />
            <span>Ganti Foto Saya</span>
          </button>
          <button
            onClick={() => handleOpenEdit(currentUser)}
            className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl text-xs font-bold flex items-center space-x-1.5 shadow-xs transition"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>Edit Profil & Password</span>
          </button>
        </div>
      </div>

      {/* Admin Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {adminList.map((admin) => (
          <div
            key={admin.id}
            className="bg-white rounded-2xl p-5 shadow-xs border border-slate-200 flex flex-col justify-between space-y-4 hover:border-teal-200 transition"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="relative group">
                    <img
                      src={admin.fotoUrl || admin.avatarUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&auto=format&fit=crop&q=80"}
                      alt={admin.nama}
                      className="w-13 h-13 rounded-full object-cover border-2 border-teal-600 shadow-xs"
                    />
                    <button
                      onClick={() => handleOpenQuickPhoto(admin)}
                      className="absolute -bottom-1 -right-1 bg-teal-800 hover:bg-teal-700 text-white p-1 rounded-full shadow-xs opacity-90 group-hover:opacity-100 transition"
                      title="Ganti Foto"
                    >
                      <Camera className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-900 text-sm truncate">{admin.nama}</h3>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-teal-50 text-teal-800 uppercase tracking-wider border border-teal-100">
                      {admin.role.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                {admin.id === currentUser.id && (
                  <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                    Sedang Login
                  </span>
                )}
              </div>

              <div className="mt-4 space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5 text-teal-600" />
                    Username:
                  </span>
                  <span className="font-mono font-bold text-slate-900">{admin.username}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-teal-600" />
                    Email:
                  </span>
                  <span className="truncate max-w-[140px] text-slate-700">{admin.email || '-'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-teal-600" />
                    Password:
                  </span>
                  <span className="font-mono text-slate-700">••••••••</span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => handleOpenQuickPhoto(admin)}
                className="text-[11px] font-bold text-teal-800 hover:text-teal-900 flex items-center space-x-1"
              >
                <Upload className="w-3 h-3" />
                <span>Unggah Foto</span>
              </button>

              <div className="flex items-center space-x-1.5">
                <button
                  onClick={() => handleOpenEdit(admin)}
                  title="Edit Admin & Password"
                  className="p-1.5 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(admin.id, admin.nama)}
                  title="Hapus Admin"
                  className="p-1.5 rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Admin Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden animate-in zoom-in-95 max-h-[90vh] flex flex-col">
            <div className="bg-[#0c3b36] text-white p-4.5 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-sm">
                  {editingAdmin ? `Edit Admin: ${editingAdmin.nama}` : 'Tambah Akun Admin Baru'}
                </h3>
              </div>
              <button onClick={() => { setIsModalOpen(false); setIsCameraActive(false); }} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4 text-xs overflow-y-auto custom-scrollbar flex-1">
              
              {/* Photo Upload & Live Selfie section */}
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">Foto Profil Admin:</label>
                <div className="flex flex-col sm:flex-row items-center gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                  <div className="relative">
                    <img
                      src={formData.fotoUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"}
                      alt="Preview"
                      className="w-16 h-16 rounded-full object-cover border-2 border-teal-600 shadow-xs"
                    />
                    {isUploadingPhoto && (
                      <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center text-white">
                        <RefreshCw className="w-5 h-5 animate-spin" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5 w-full">
                    <div className="flex flex-wrap gap-2">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoFileUpload(e, false)}
                        className="hidden"
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 rounded-lg font-bold flex items-center space-x-1 shadow-xs"
                      >
                        <Upload className="w-3.5 h-3.5 text-teal-700" />
                        <span>Pilih File / Galeri</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsCameraActive(!isCameraActive)}
                        className="px-3 py-1.5 bg-teal-50 border border-teal-300 hover:bg-teal-100 text-teal-900 rounded-lg font-bold flex items-center space-x-1"
                      >
                        <Camera className="w-3.5 h-3.5 text-teal-700" />
                        <span>{isCameraActive ? 'Tutup Kamera' : 'Ambil Selfie'}</span>
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500">
                      Bisa unggah foto dari HP/laptop atau ambil foto langsung menggunakan kamera.
                    </p>
                  </div>
                </div>

                {/* Live Webcam Stream in Form */}
                {isCameraActive && (
                  <div className="mt-3 p-3 bg-slate-900 rounded-2xl space-y-2 text-center text-white">
                    <div className="relative aspect-video max-h-48 rounded-xl overflow-hidden bg-black mx-auto">
                      <video ref={videoRef} className="w-full h-full object-cover" autoPlay playsInline muted />
                      <canvas ref={canvasRef} className="hidden" />
                      <div className="absolute inset-0 border-2 border-dashed border-emerald-400 rounded-full m-auto w-32 h-40 pointer-events-none" />
                    </div>
                    <button
                      type="button"
                      onClick={handleCaptureCamera}
                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center space-x-1.5 mx-auto shadow-md"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Jepret Foto Admin</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Name */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nama Lengkap Admin:</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ustadz H. Ahmad Ridwan, M.Pd"
                  value={formData.nama || ''}
                  onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Username & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Username Login:</label>
                  <div className="relative">
                    <User className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      required
                      placeholder="admin_tpq"
                      value={formData.username || ''}
                      onChange={(e) => setFormData({ ...formData, username: e.target.value.toLowerCase().replace(/\s+/g, '') })}
                      className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 font-mono text-slate-900"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="font-bold text-slate-700">Password:</label>
                    <button
                      type="button"
                      onClick={handleGeneratePassword}
                      className="text-[10px] text-teal-700 hover:underline font-bold flex items-center gap-0.5"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>Buat Acak</span>
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Minimal 6 karakter"
                      value={formData.password || ''}
                      onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                      className="w-full pl-8 pr-8 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500 font-mono text-slate-900"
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

              {/* Email & Role */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Email:</label>
                  <input
                    type="email"
                    placeholder="admin@aladzkiyaa.id"
                    value={formData.email || ''}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Role / Hak Akses:</label>
                  <select
                    value={formData.role || 'admin'}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as AdminRole })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="superadmin">Super Admin (Akses Penuh)</option>
                    <option value="admin">Admin TPQ</option>
                    <option value="guru">Ustadz / Guru Pengajar</option>
                    <option value="operator">Operator Presensi</option>
                  </select>
                </div>
              </div>

              {/* Footer */}
              <div className="pt-3 border-t border-slate-100 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); setIsCameraActive(false); }}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-semibold hover:bg-slate-200"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-teal-800 hover:bg-teal-700 text-white font-bold shadow-md"
                >
                  Simpan Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Quick Photo Upload & Selfie Modal for Specific Admin */}
      {isQuickPhotoModalOpen && quickPhotoTargetAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95">
            <div className="bg-[#0c3b36] text-white p-4 flex items-center justify-between">
              <h3 className="font-bold text-sm flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-400" />
                <span>Unggah / Ambil Foto: {quickPhotoTargetAdmin.nama}</span>
              </h3>
              <button onClick={() => { setIsQuickPhotoModalOpen(false); setIsCameraActive(false); }} className="text-teal-200 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="text-center space-y-2">
                <img
                  src={quickPhotoTargetAdmin.fotoUrl || quickPhotoTargetAdmin.avatarUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"}
                  alt={quickPhotoTargetAdmin.nama}
                  className="w-20 h-20 rounded-full object-cover mx-auto border-3 border-teal-600 shadow-md"
                />
                <p className="font-bold text-slate-800">{quickPhotoTargetAdmin.nama}</p>
                <p className="text-[11px] text-slate-500">Pilih metode pembaruan foto profil admin di bawah ini:</p>
              </div>

              {!isCameraActive ? (
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <input
                    ref={quickFileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={(e) => handlePhotoFileUpload(e, true)}
                    className="hidden"
                  />
                  <button
                    onClick={() => quickFileInputRef.current?.click()}
                    className="p-4 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl flex flex-col items-center justify-center space-y-2 text-slate-700 font-bold transition active:scale-95"
                  >
                    <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-800 flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                    <span>Pilih dari Galeri/HP</span>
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
                    <div className="absolute inset-0 border-2 border-dashed border-emerald-400 rounded-full m-auto w-32 h-40 pointer-events-none" />
                  </div>

                  <div className="flex space-x-2">
                    <button
                      onClick={handleCaptureCamera}
                      className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl shadow-md flex items-center justify-center space-x-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>Ambil & Simpan Foto</span>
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

    </div>
  );
};
