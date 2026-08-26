import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, Camera, Smartphone, MapPin, CheckCircle2, AlertCircle, 
  Sparkles, RefreshCw, Volume2, ShieldCheck, UserCheck, Clock,
  ArrowRight, ShieldAlert, Check
} from 'lucide-react';
import { TipePresensi } from '../types';
import { soundAndVoice } from '../utils/soundAndVoice';
import { findBestFaceMatch, compressAndResizeImageFile } from '../utils/faceMatcher';

interface GuruSelfAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GuruSelfAttendanceModal: React.FC<GuruSelfAttendanceModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { guruList, recordAttendance, settings, currentUser } = useApp();

  // Selected guru state
  const [selectedGuruId, setSelectedGuruId] = useState<string>('');
  const [tipePresensi, setTipePresensi] = useState<TipePresensi>('masuk');
  const [catatan, setCatatan] = useState<string>('');
  
  // Camera & Stream states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState<boolean>(false);

  // GPS geolocation state
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
    distanceMeters: number;
    inRadius: boolean;
  } | null>(null);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // Success result state
  const [attendanceSuccess, setAttendanceSuccess] = useState<{
    nama: string;
    tipe: TipePresensi;
    waktu: string;
    fotoSelfie: string;
    jarakMeters: number;
    pesan: string;
  } | null>(null);

  // Auto-select guru if logged in as guru
  useEffect(() => {
    if (isOpen) {
      setAttendanceSuccess(null);
      setCatatan('');
      setGpsError(null);

      if (currentUser && currentUser.role === 'guru') {
        const found = guruList.find(g => g.nama === currentUser.nama || g.username === currentUser.username);
        if (found) {
          setSelectedGuruId(found.id);
        } else if (guruList.length > 0) {
          setSelectedGuruId(guruList[0].id);
        }
      } else if (guruList.length > 0 && !selectedGuruId) {
        setSelectedGuruId(guruList[0].id);
      }
    }
  }, [isOpen, currentUser, guruList]);

  // Haversine formula distance calculation
  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3; // metres
    const phi1 = (lat1 * Math.PI) / 180;
    const phi2 = (lat2 * Math.PI) / 180;
    const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
    const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
  };

  // Get current GPS location
  const fetchGps = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsError("Perangkat tidak mendukung sensor GPS.");
      return;
    }

    setGpsLoading(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const currentLat = pos.coords.latitude;
        const currentLng = pos.coords.longitude;
        const targetLat = settings.centerLatitude || settings.geofenceLat || settings.gpsLatitude || -7.865;
        const targetLng = settings.centerLongitude || settings.geofenceLng || settings.gpsLongitude || 112.68;
        const radiusLimit = settings.radiusMeters || settings.geofenceRadiusMeter || settings.gpsRadiusMeter || 300;

        const dist = calculateDistance(currentLat, currentLng, targetLat, targetLng);
        const inRadius = dist <= radiusLimit;

        setGpsLocation({
          lat: currentLat,
          lng: currentLng,
          distanceMeters: dist,
          inRadius: inRadius,
        });
        setGpsLoading(false);
      },
      (err) => {
        console.warn("GPS error:", err);
        setGpsError("GPS tidak aktif atau izin lokasi ditolak. Tetap dapat absen dengan rekaman koordinat.");
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }, [settings.centerLatitude, settings.centerLongitude, settings.radiusMeters, settings.geofenceLat, settings.geofenceLng, settings.geofenceRadiusMeter, settings.gpsLatitude, settings.gpsLongitude, settings.gpsRadiusMeter]);

  // Start Front Camera for Selfie
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(t => t.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user', // Front camera on mobile phones
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setCameraActive(true);
      }
    } catch (err) {
      console.warn("Front camera failed:", err);
      setCameraError("Kamera depan HP tidak dapat dibuka. Pastikan izin kamera telah diizinkan.");
      setCameraActive(false);
    }
  }, []);

  // Initialize camera and GPS when modal opens
  useEffect(() => {
    if (isOpen) {
      startCamera();
      fetchGps();
    } else {
      // Stop camera when closed
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(t => t.stop());
      }
      setCameraActive(false);
    }
  }, [isOpen, startCamera, fetchGps]);

  // Execute selfie capture and log attendance
  const handleCaptureAndAttend = async () => {
    if (!selectedGuruId) {
      alert("Silakan pilih nama Ustadz / Ustadzah terlebih dahulu.");
      return;
    }

    const currentGuru = guruList.find(g => g.id === selectedGuruId);
    if (!currentGuru) return;

    setIsCapturing(true);

    try {
      let selfieDataUrl = '';
      if (videoRef.current && canvasRef.current) {
        const video = videoRef.current;
        const canvas = canvasRef.current;
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          // Mirror the image for intuitive selfie view
          ctx.translate(canvas.width, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          selfieDataUrl = canvas.toDataURL('image/jpeg', 0.85);
        }
      }

      // Record attendance in system
      const now = new Date();
      const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

      recordAttendance({
        targetId: currentGuru.id,
        targetType: 'guru',
        tipe: tipePresensi,
        metode: 'gps_selfie',
        status: 'hadir',
        fotoBukti: selfieDataUrl || currentGuru.fotoUrl,
        lat: gpsLocation?.lat,
        lng: gpsLocation?.lng,
        keterangan: catatan ? `${catatan} (Selfie HP Mandiri)` : 'Absen Mandiri Selfie HP',
      });

      // Voice greeting
      const sapaan = currentGuru.gender === 'L' ? 'Ustadz' : 'Ustadzah';
      const actionText = tipePresensi === 'masuk' ? 'masuk' : 'pulang';
      soundAndVoice.speakAttendance({
        nama: currentGuru.nama,
        kelasOrJabatan: currentGuru.jabatan,
        tipe: tipePresensi,
        waktu: timeStr,
        isGuru: true,
        speed: settings.voiceSpeed,
        pitch: settings.voicePitch,
      });

      setAttendanceSuccess({
        nama: currentGuru.nama,
        tipe: tipePresensi,
        waktu: timeStr,
        fotoSelfie: selfieDataUrl || currentGuru.fotoUrl || '',
        jarakMeters: gpsLocation?.distanceMeters || 0,
        pesan: `Alhamdulillah, presensi ${actionText} ${sapaan} ${currentGuru.nama} berhasil dicatat.`,
      });

    } catch (err) {
      console.error("Gagal melakukan presensi selfie:", err);
      alert("Terjadi kesalahan saat menyimpan presensi selfie.");
    } finally {
      setIsCapturing(false);
    }
  };

  if (!isOpen) return null;

  const currentGuru = guruList.find(g => g.id === selectedGuruId);

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 w-full max-w-lg overflow-hidden animate-in zoom-in-95 my-auto max-h-[96vh] flex flex-col">
        
        {/* Header (TPQ Theme Dark Forest Teal) */}
        <div className="bg-[#0c3b36] text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base leading-tight">
                Absen Mandiri Asatidz (Selfie HP)
              </h3>
              <p className="text-[11px] text-teal-200">
                Kamera Depan + Validasi Lokasi TPQ Al-Adzkiyaa'
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-teal-200 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs flex-1">
          
          {attendanceSuccess ? (
            /* Success View */
            <div className="py-6 text-center space-y-4 animate-in fade-in">
              <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center border-4 border-emerald-300 shadow-lg animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div>
                <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-bold mb-2">
                  Presensi {attendanceSuccess.tipe.toUpperCase()} Berhasil!
                </span>
                <h3 className="text-lg font-black text-slate-900">{attendanceSuccess.nama}</h3>
                <p className="text-slate-500 text-xs mt-0.5">Waktu: {attendanceSuccess.waktu} WIB</p>
              </div>

              {attendanceSuccess.fotoSelfie && (
                <div className="w-36 h-36 rounded-2xl overflow-hidden mx-auto border-2 border-emerald-500 shadow-md">
                  <img
                    src={attendanceSuccess.fotoSelfie}
                    alt="Selfie Presensi"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <p className="text-slate-600 text-xs max-w-xs mx-auto">
                {attendanceSuccess.pesan}
              </p>

              <div className="pt-2 flex gap-2 justify-center">
                <button
                  onClick={() => {
                    setAttendanceSuccess(null);
                    startCamera();
                  }}
                  className="px-4 py-2.5 bg-teal-50 text-teal-800 hover:bg-teal-100 rounded-xl font-bold border border-teal-200 transition"
                >
                  Absen Lagi
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-[#0c3b36] hover:bg-[#082925] text-white rounded-xl font-bold shadow-md transition"
                >
                  Selesai
                </button>
              </div>
            </div>
          ) : (
            /* Normal Selfie Mode */
            <>
              {/* Profile Selector */}
              <div>
                <label className="block font-bold text-slate-700 mb-1 flex items-center justify-between">
                  <span>Pilih Nama Ustadz / Ustadzah:</span>
                  <span className="text-[10px] text-teal-700 font-semibold">
                    {guruList.length} Pengajar Terdaftar
                  </span>
                </label>
                <select
                  value={selectedGuruId || ''}
                  onChange={(e) => setSelectedGuruId(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-teal-600"
                >
                  {guruList.map(g => (
                    <option key={g.id} value={g.id}>
                      {g.gender === 'L' ? 'Ustadz' : 'Ustadzah'} {g.nama} — ({g.jabatan})
                    </option>
                  ))}
                </select>
              </div>

              {/* Tipe Presensi Switcher */}
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setTipePresensi('masuk')}
                  className={`py-2 rounded-lg font-bold flex items-center justify-center space-x-1.5 transition ${
                    tipePresensi === 'masuk'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Presensi Masuk</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTipePresensi('pulang')}
                  className={`py-2 rounded-lg font-bold flex items-center justify-center space-x-1.5 transition ${
                    tipePresensi === 'pulang'
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>Presensi Pulang</span>
                </button>
              </div>

              {/* Front Camera Selfie Viewfinder */}
              <div className="relative aspect-4/3 max-h-[300px] bg-slate-950 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover scale-x-[-1]"
                  playsInline
                  muted
                  autoPlay
                />
                <canvas ref={canvasRef} className="hidden" />

                {/* Face Frame Oval Guide */}
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                  <div className="w-44 h-56 rounded-[50%] border-2 border-dashed border-emerald-400/90 shadow-xl flex items-center justify-center">
                    <div className="w-36 h-48 rounded-[50%] border border-teal-300/30" />
                  </div>
                  <span className="mt-2 text-[10px] font-bold text-white bg-slate-900/70 px-2.5 py-0.5 rounded-full">
                    Posisikan Wajah di Tengah Lingkaran
                  </span>
                </div>

                {/* Camera Error Message */}
                {cameraError && (
                  <div className="absolute inset-0 bg-slate-950/90 p-4 flex flex-col items-center justify-center text-center text-white space-y-2">
                    <AlertCircle className="w-8 h-8 text-rose-400" />
                    <p className="text-xs">{cameraError}</p>
                    <button
                      onClick={startCamera}
                      className="px-3 py-1.5 bg-teal-700 rounded-lg font-bold text-xs"
                    >
                      Coba Lagi
                    </button>
                  </div>
                )}
              </div>

              {/* GPS Geolocation Radius Status */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-teal-700" />
                    <span>Status Lokasi & Geofence TPQ:</span>
                  </span>
                  <button
                    onClick={fetchGps}
                    disabled={gpsLoading}
                    className="text-[10px] font-bold text-teal-700 hover:underline flex items-center gap-1"
                  >
                    <RefreshCw className={`w-3 h-3 ${gpsLoading ? 'animate-spin' : ''}`} />
                    <span>Segarkan GPS</span>
                  </button>
                </div>

                {gpsLocation ? (
                  <div className="flex items-center justify-between text-[11px] bg-white p-2 rounded-xl border border-slate-100">
                    <div className="space-y-0.5">
                      <span className="text-slate-600">
                        Jarak ke TPQ: <strong className="text-slate-900">{gpsLocation.distanceMeters} meter</strong>
                      </span>
                      <p className="text-[10px] text-slate-400">
                        Radius batas aman: {settings.radiusMeters || settings.geofenceRadiusMeter || settings.gpsRadiusMeter || 300} meter
                      </p>
                    </div>

                    {gpsLocation.inRadius ? (
                      <span className="px-2.5 py-1 rounded-full font-bold bg-emerald-100 text-emerald-800 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        <span>Di Area TPQ</span>
                      </span>
                    ) : (
                      <span className="px-2 py-1 rounded-full font-bold bg-amber-100 text-amber-800 flex items-center gap-1 text-[10px]">
                        <ShieldAlert className="w-3 h-3" />
                        <span>Luar Radius ({gpsLocation.distanceMeters}m)</span>
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="text-[11px] text-slate-500 italic">
                    {gpsLoading ? 'Mendeteksi koordinat GPS HP...' : (gpsError || 'GPS siap dideteksi saat presensi.')}
                  </div>
                )}
              </div>

              {/* Optional Notes */}
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Catatan / Keterangan Tambahan (Opsional):
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Mengisi Kelas Jilid 2 & Tahfidz Sore"
                  value={catatan || ''}
                  onChange={(e) => setCatatan(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:ring-2 focus:ring-teal-600"
                />
              </div>

              {/* Action Button */}
              <button
                onClick={handleCaptureAndAttend}
                disabled={isCapturing || !selectedGuruId}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-2xl shadow-lg hover:shadow-emerald-900/20 active:scale-98 transition flex items-center justify-center space-x-2"
              >
                <Camera className="w-4 h-4" />
                <span>
                  {isCapturing ? 'Memproses Selfie...' : `Jepret Selfie & Kirim Absen ${tipePresensi.toUpperCase()}`}
                </span>
              </button>
            </>
          )}

        </div>

      </div>
    </div>
  );
};
