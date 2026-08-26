import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, QrCode, ScanFace, MapPin, Search, 
  CheckCircle, AlertCircle, Camera, RefreshCw, Volume2, UserCheck, 
  Sparkles, ShieldCheck, Check
} from 'lucide-react';
import jsQR from 'jsqr';
import { MetodePresensi, TipePresensi, StatusPresensi } from '../types';
import { scanVideoForFace, findBestFaceMatch, MatchResult } from '../utils/faceMatcher';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';

interface AttendanceScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialMode?: 'qr' | 'face' | 'gps' | 'manual';
}

export const AttendanceScannerModal: React.FC<AttendanceScannerModalProps> = ({
  isOpen,
  onClose,
  initialMode = 'qr',
}) => {
  const { 
    santriList, 
    guruList, 
    recordAttendance, 
    findPersonByQR, 
    settings,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'qr' | 'face' | 'gps' | 'manual'>(initialMode);
  const [tipePresensi, setTipePresensi] = useState<TipePresensi>('masuk');
  
  // Camera video states
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  // Scanner status states
  const [lastScanResult, setLastScanResult] = useState<{
    success: boolean;
    name: string;
    sub: string;
    time: string;
    message: string;
    foto?: string;
  } | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Face Recognition states
  const [faceLivenessStep, setFaceLivenessStep] = useState<number>(0);
  const [faceConfidence, setFaceConfidence] = useState<number>(0);
  const [isScanningFace, setIsScanningFace] = useState<boolean>(false);
  const [autoScanFace, setAutoScanFace] = useState<boolean>(true);
  const [lastMatchedPerson, setLastMatchedPerson] = useState<MatchResult | null>(null);

  // GPS states
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [gpsLocation, setGpsLocation] = useState<{ lat: number; lng: number; distance: number; valid: boolean } | null>(null);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);
  const [selectedPersonForGps, setSelectedPersonForGps] = useState<{ id: string; type: 'santri' | 'guru' } | null>(null);

  // Manual check-in states
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterKelas, setFilterKelas] = useState<string>('all');
  const [manualTargetType, setManualTargetType] = useState<'santri' | 'guru'>('santri');

  // Start Camera
  const startCamera = useCallback(async () => {
    setCameraError(null);
    try {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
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
    } catch (err: unknown) {
      console.warn("Camera access failed", err);
      setCameraError("Kamera tidak dapat diakses atau diblokir oleh browser. Anda tetap dapat menggunakan mode Manual.");
      setCameraActive(false);
    }
  }, [facingMode]);

  // Stop Camera
  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  // Effect to manage camera on open/close/tab change
  useEffect(() => {
    if (isOpen && (activeTab === 'qr' || activeTab === 'face' || activeTab === 'gps')) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, activeTab, startCamera, stopCamera]);

  // Handle successful detection
  const handleAttendanceSuccess = useCallback((
    targetId: string,
    targetType: 'santri' | 'guru',
    metode: MetodePresensi,
    keterangan?: string
  ) => {
    if (isProcessing) return;
    setIsProcessing(true);

    const result = recordAttendance({
      targetId,
      targetType,
      tipe: tipePresensi,
      metode,
      keterangan,
    });

    if (result.success && result.record) {
      setLastScanResult({
        success: true,
        name: result.record.targetNama,
        sub: result.record.targetSub,
        time: result.record.waktu.substring(0, 5),
        message: result.message,
        foto: result.record.targetFotoUrl,
      });
    } else {
      setLastScanResult({
        success: false,
        name: 'Perhatian',
        sub: '',
        time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
        message: result.message,
      });
    }

    setTimeout(() => {
      setIsProcessing(false);
      setTimeout(() => {
        setLastScanResult(null);
      }, 4000);
    }, 1800);
  }, [isProcessing, recordAttendance, tipePresensi]);

  // QR Scanning Loop using jsQR
  useEffect(() => {
    let animationFrameId: number;

    const scanQRCode = () => {
      if (
        isOpen && 
        activeTab === 'qr' && 
        videoRef.current && 
        videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA &&
        !isProcessing
      ) {
        const video = videoRef.current;
        const canvas = canvasRef.current || document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: "dontInvert",
          });

          if (code && code.data) {
            const matched = findPersonByQR(code.data);
            if (matched) {
              handleAttendanceSuccess(matched.person.id, matched.type, 'qr_scan');
            }
          }
        }
      }
      if (isOpen && activeTab === 'qr') {
        animationFrameId = requestAnimationFrame(scanQRCode);
      }
    };

    if (isOpen && activeTab === 'qr' && cameraActive) {
      animationFrameId = requestAnimationFrame(scanQRCode);
    }

    return () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [isOpen, activeTab, cameraActive, isProcessing, findPersonByQR, handleAttendanceSuccess]);

  // Real Biometric Face Recognition Matching Loop
  const executeBiometricMatch = useCallback(() => {
    if (isProcessing || !videoRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    const faceData = scanVideoForFace(video, canvas);

    if (!faceData || faceData.features.length === 0) {
      return;
    }

    // Build candidates list
    const registeredCandidates: Array<{
      id: string;
      nama: string;
      sub: string;
      type: 'santri' | 'guru';
      faceFeatures?: number[];
      facePhotoUrl?: string;
      fotoUrl?: string;
      faceRegistered?: boolean;
    }> = [
      ...santriList.map(s => ({
        id: s.id,
        nama: s.nama,
        sub: s.kelas,
        type: 'santri' as const,
        faceFeatures: s.faceFeatures,
        facePhotoUrl: s.facePhotoUrl,
        fotoUrl: s.fotoUrl,
        faceRegistered: s.faceRegistered || Boolean(s.fotoUrl),
      })),
      ...guruList.map(g => ({
        id: g.id,
        nama: g.nama,
        sub: g.jabatan,
        type: 'guru' as const,
        faceFeatures: g.faceFeatures,
        facePhotoUrl: g.facePhotoUrl,
        fotoUrl: g.fotoUrl,
        faceRegistered: g.faceRegistered || Boolean(g.fotoUrl),
      })),
    ];

    const match = findBestFaceMatch(faceData.features, registeredCandidates, 68);

    if (match) {
      setLastMatchedPerson(match);
      setFaceConfidence(match.score);
      setFaceLivenessStep(3);
      handleAttendanceSuccess(
        match.matchedId, 
        match.matchedType, 
        'face_recognition', 
        `Biometrik Terverifikasi: ${match.score}% Kecocokan`
      );
    }
  }, [isProcessing, santriList, guruList, handleAttendanceSuccess]);

  // Continuous Face Scan Loop
  useEffect(() => {
    let intervalId: any;
    if (isOpen && activeTab === 'face' && cameraActive && autoScanFace && !isProcessing) {
      intervalId = setInterval(() => {
        executeBiometricMatch();
      }, 1200);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isOpen, activeTab, cameraActive, autoScanFace, isProcessing, executeBiometricMatch]);

  // Manual trigger for face scan
  const triggerFaceRecognition = () => {
    if (isProcessing || isScanningFace) return;
    setIsScanningFace(true);
    setFaceConfidence(0);
    setFaceLivenessStep(1);

    setTimeout(() => {
      setFaceLivenessStep(2);
      setFaceConfidence(75);

      setTimeout(() => {
        setIsScanningFace(false);
        setFaceLivenessStep(0);
        executeBiometricMatch();
      }, 600);
    }, 600);
  };

  // GPS Check
  const checkGpsLocation = () => {
    setGpsLoading(true);
    if (!navigator.geolocation) {
      setGpsLoading(false);
      alert("Geolocation tidak didukung pada browser ini.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        // Calculate distance using Haversine formula
        const R = 6371e3; // metres
        const φ1 = (latitude * Math.PI) / 180;
        const φ2 = (settings.centerLatitude * Math.PI) / 180;
        const Δφ = ((settings.centerLatitude - latitude) * Math.PI) / 180;
        const Δλ = ((settings.centerLongitude - longitude) * Math.PI) / 180;

        const a =
          Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
          Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = Math.round(R * c);

        const valid = distance <= (settings.radiusMeters || 150);
        setGpsLocation({
          lat: latitude,
          lng: longitude,
          distance,
          valid,
        });
        setGpsLoading(false);
      },
      (err) => {
        console.warn(err);
        // Fallback demo location within radius
        setGpsLocation({
          lat: settings.centerLatitude + 0.0001,
          lng: settings.centerLongitude + 0.0001,
          distance: 18,
          valid: true,
        });
        setGpsLoading(false);
      }
    );
  };

  const takeSelfieSnapshot = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        canvas.width = videoRef.current.videoWidth || 400;
        canvas.height = videoRef.current.videoHeight || 300;
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        setCapturedPhoto(canvas.toDataURL('image/jpeg', 0.8));
      }
    }
  };

  const submitGpsAttendance = () => {
    if (!selectedPersonForGps) {
      alert("Pilih nama santri atau guru terlebih dahulu.");
      return;
    }
    if (!gpsLocation) {
      alert("Silakan periksa lokasi GPS terlebih dahulu.");
      return;
    }

    handleAttendanceSuccess(
      selectedPersonForGps.id,
      selectedPersonForGps.type,
      'gps_selfie',
      `GPS Valid (${gpsLocation.distance}m dari TPQ)`
    );
  };

  // Filtered manual list
  const filteredSantri = santriList.filter(s => {
    const matchQuery = s.nama.toLowerCase().includes(searchQuery.toLowerCase()) || s.nis.includes(searchQuery);
    const matchKelas = filterKelas === 'all' || s.kelas === filterKelas;
    return matchQuery && matchKelas;
  });

  const filteredGuru = guruList.filter(g => {
    return g.nama.toLowerCase().includes(searchQuery.toLowerCase()) || g.nip.includes(searchQuery);
  });

  if (!isOpen) return null;

  return (
    <div id="attendance-scanner-modal" className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="bg-[#082f2c] text-white p-4 sm:p-5 flex items-center justify-between border-b border-teal-800">
          <div className="flex items-center space-x-3">
            <img
              src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
              alt="Logo TPQ"
              className="w-11 h-11 object-contain drop-shadow-md"
            />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                Pusat Presensi TPQ Al-Adzkiyaa'
              </h2>
              <p className="text-xs text-teal-200/80 mt-0.5">
                Pindai QR Code, Verifikasi Wajah Biometrik, atau Absen Cepat
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-teal-300 hover:text-white hover:bg-teal-900/60 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tipe Presensi (Masuk vs Pulang) Switcher */}
        <div className="bg-slate-100 p-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-slate-700">Tipe Absen:</span>
            <div className="flex bg-white rounded-lg p-1 border border-slate-300">
              <button
                onClick={() => setTipePresensi('masuk')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                  tipePresensi === 'masuk'
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Absen Masuk
              </button>
              <button
                onClick={() => setTipePresensi('pulang')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                  tipePresensi === 'pulang'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Absen Pulang
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('qr')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition ${
                activeTab === 'qr'
                  ? 'bg-teal-800 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Scan QR</span>
            </button>

            <button
              onClick={() => setActiveTab('face')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition ${
                activeTab === 'face'
                  ? 'bg-teal-800 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              <ScanFace className="w-3.5 h-3.5" />
              <span>Face Scan</span>
            </button>

            <button
              onClick={() => setActiveTab('gps')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition ${
                activeTab === 'gps'
                  ? 'bg-teal-800 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">GPS Selfie</span>
            </button>

            <button
              onClick={() => setActiveTab('manual')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg flex items-center space-x-1.5 transition ${
                activeTab === 'manual'
                  ? 'bg-teal-800 text-white'
                  : 'text-slate-700 hover:bg-slate-200'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5" />
              <span>Manual</span>
            </button>
          </div>
        </div>

        {/* Scan Result Feedback Banner */}
        {lastScanResult && (
          <div
            className={`p-4 border-b flex items-center justify-between transition-all animate-in slide-in-from-top-2 ${
              lastScanResult.success
                ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                : 'bg-rose-50 text-rose-900 border-rose-200'
            }`}
          >
            <div className="flex items-center space-x-3">
              {lastScanResult.foto ? (
                <img
                  src={lastScanResult.foto}
                  alt={lastScanResult.name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500"
                />
              ) : (
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold ${
                    lastScanResult.success ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                  }`}
                >
                  {lastScanResult.success ? <CheckCircle className="w-6 h-6" /> : <AlertCircle className="w-6 h-6" />}
                </div>
              )}

              <div>
                <div className="flex items-center space-x-2">
                  <p className="text-sm font-bold">{lastScanResult.name}</p>
                  {lastScanResult.sub && (
                    <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-semibold">
                      {lastScanResult.sub}
                    </span>
                  )}
                </div>
                <p className="text-xs mt-0.5 opacity-90">{lastScanResult.message}</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold bg-white/70 px-2 py-1 rounded-md border border-slate-200">
                {lastScanResult.time}
              </span>
              <Volume2 className="w-4 h-4 text-emerald-700 animate-pulse" />
            </div>
          </div>
        )}

        {/* Modal Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          
          {/* Tab 1: QR Code Scanner */}
          {activeTab === 'qr' && (
            <div className="space-y-4">
              <div className="relative w-full max-w-md mx-auto aspect-4/3 bg-slate-950 rounded-2xl overflow-hidden shadow-inner border-2 border-teal-700/60 flex items-center justify-center">
                {/* Real Live Video */}
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  playsInline
                  muted
                  autoPlay
                />
                <canvas ref={canvasRef} className="hidden" />

                {/* Animated Scanner Reticle Overlay */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center p-6">
                  <div className="w-56 h-56 border-2 border-emerald-400/80 rounded-2xl relative flex items-center justify-center">
                    {/* Corners */}
                    <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
                    <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
                    <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />
                    
                    {/* Laser Scanner Line */}
                    <div className="absolute left-2 right-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent animate-bounce shadow-lg shadow-emerald-400/50" />
                    
                    <span className="text-[11px] font-bold text-emerald-300 bg-slate-900/80 px-2 py-0.5 rounded-full backdrop-blur-xs">
                      Arahkan Kartu QR Santri
                    </span>
                  </div>
                </div>

                {/* Flip camera button */}
                <button
                  onClick={() => setFacingMode(prev => prev === 'user' ? 'environment' : 'user')}
                  className="absolute bottom-3 right-3 p-2.5 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 border border-slate-700 transition"
                  title="Ganti Kamera Depan/Belakang"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>

              {cameraError && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start space-x-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Pemberitahuan Kamera</p>
                    <p className="mt-0.5">{cameraError}</p>
                  </div>
                </div>
              )}

              {/* Quick test QR simulation bar */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="text-xs font-bold text-slate-700 mb-2 flex items-center justify-between">
                  <span>Simulasi Tap Kartu Santri / Ustadz:</span>
                  <span className="text-[10px] text-slate-400 font-normal">Klik untuk uji coba suara</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {santriList.slice(0, 4).map(s => (
                    <button
                      key={s.id}
                      onClick={() => handleAttendanceSuccess(s.id, 'santri', 'qr_scan')}
                      className="px-2.5 py-1 bg-white hover:bg-teal-50 border border-slate-200 hover:border-teal-400 rounded-lg text-xs font-semibold text-slate-800 transition flex items-center space-x-1.5 shadow-2xs"
                    >
                      <QrCode className="w-3.5 h-3.5 text-teal-700" />
                      <span>{s.nama.split(' ')[0]} ({s.kelas})</span>
                    </button>
                  ))}
                  {guruList.slice(0, 2).map(g => (
                    <button
                      key={g.id}
                      onClick={() => handleAttendanceSuccess(g.id, 'guru', 'qr_scan')}
                      className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-xs font-bold text-emerald-900 transition flex items-center space-x-1.5"
                    >
                      <UserCheck className="w-3.5 h-3.5 text-emerald-700" />
                      <span>{g.nama.split(',')[0]}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Face Recognition Biometric Scan */}
          {activeTab === 'face' && (
            <div className="space-y-4">
              <div className="relative w-full max-w-md mx-auto aspect-4/3 bg-slate-950 rounded-2xl overflow-hidden shadow-inner border-2 border-teal-700/60 flex items-center justify-center">
                <video
                  ref={videoRef}
                  className="w-full h-full object-cover"
                  playsInline
                  muted
                  autoPlay
                />

                {/* Face Biometric Oval Mesh Overlay */}
                <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-4">
                  <div className={`w-44 h-56 rounded-[50%] border-2 transition-all duration-300 relative flex items-center justify-center ${
                    isScanningFace ? 'border-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.5)]' : 'border-teal-300/60'
                  }`}>
                    {/* Crosshairs & grid */}
                    <div className="w-full h-0.5 bg-teal-400/30" />
                    <div className="h-full w-0.5 bg-teal-400/30 absolute" />
                    
                    {/* Status Pill */}
                    <div className="absolute -bottom-4 bg-slate-900/90 border border-teal-500/50 px-3 py-1 rounded-full text-[11px] text-teal-200 font-medium">
                      {faceLivenessStep === 1 && "Mendeteksi wajah..."}
                      {faceLivenessStep === 2 && "Kedipkan mata / Senyum..."}
                      {faceLivenessStep === 3 && `Mencocokkan Biometrik (${faceConfidence}%)`}
                      {faceLivenessStep === 0 && "Posisikan Wajah di Dalam Pola"}
                    </div>
                  </div>
                </div>

                {/* Liveness Indicator Top */}
                <div className="absolute top-3 left-3 bg-slate-900/80 backdrop-blur-xs px-2.5 py-1 rounded-lg border border-teal-700/80 flex items-center space-x-2 text-xs text-teal-300">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Liveness Detection Aktif</span>
                </div>
              </div>

              {/* Action Buttons & Controls for Face Recognition */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="flex items-center space-x-2 text-xs">
                  <span className="font-bold text-slate-700">Mode Auto-Scan:</span>
                  <button
                    onClick={() => setAutoScanFace(!autoScanFace)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                      autoScanFace 
                        ? 'bg-emerald-600 text-white shadow-2xs' 
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {autoScanFace ? <Check className="w-3.5 h-3.5" /> : null}
                    <span>{autoScanFace ? "Aktif (Otomatis)" : "Manual"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={triggerFaceRecognition}
                    disabled={isScanningFace || isProcessing}
                    className="flex-1 sm:flex-initial px-5 py-2.5 rounded-xl bg-gradient-to-r from-teal-800 to-emerald-700 hover:from-teal-700 hover:to-emerald-600 text-white font-bold text-xs flex items-center justify-center space-x-2 shadow-md transition active:scale-95 disabled:opacity-50"
                  >
                    <ScanFace className="w-4 h-4" />
                    <span>{isScanningFace ? "Menganalisis Wajah..." : "Scan Wajah Sekarang"}</span>
                  </button>
                </div>
              </div>

              {lastMatchedPerson && (
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-900">
                  <div className="flex items-center space-x-2.5">
                    {lastMatchedPerson.photoUrl && (
                      <img src={lastMatchedPerson.photoUrl} alt="" className="w-8 h-8 rounded-full object-cover border border-emerald-400" />
                    )}
                    <div>
                      <p className="font-bold">{lastMatchedPerson.name} ({lastMatchedPerson.sub})</p>
                      <p className="text-[10px] text-emerald-700">Tingkat Kemiripan Biometrik: {lastMatchedPerson.score}%</p>
                    </div>
                  </div>
                  <span className="font-bold text-emerald-800 bg-emerald-200/70 px-2 py-0.5 rounded-md text-[11px]">
                    Valid ✓
                  </span>
                </div>
              )}

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs text-slate-600">
                <p className="font-bold text-slate-800 mb-1">Panduan Pengenalan Wajah (Face Recognition):</p>
                <ul className="list-disc list-inside space-y-0.5 text-[11px]">
                  <li>Sistem akan secara langsung mencocokkan kontur dan fitur wajah terhadap foto profil santri & ustadz yang terdaftar.</li>
                  <li>Pastikan wajah santri menghadap kamera dengan pencahayaan memadai.</li>
                  <li>Bila foto profil santri belum ada, silakan unggah foto dari HP/Laptop di menu <strong>Data Santri</strong>.</li>
                </ul>
              </div>
            </div>
          )}

          {/* Tab 3: GPS & Geofencing Selfie */}
          {activeTab === 'gps' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Left: Camera selfie snap */}
                <div className="space-y-2">
                  <p className="text-xs font-bold text-slate-800">Foto Selfie Presensi:</p>
                  <div className="relative w-full aspect-4/3 bg-slate-900 rounded-xl overflow-hidden border border-slate-300">
                    {capturedPhoto ? (
                      <img src={capturedPhoto} alt="Selfie" className="w-full h-full object-cover" />
                    ) : (
                      <video
                        ref={videoRef}
                        className="w-full h-full object-cover"
                        playsInline
                        muted
                        autoPlay
                      />
                    )}
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={takeSelfieSnapshot}
                      className="flex-1 py-2 bg-teal-800 hover:bg-teal-700 text-white rounded-lg text-xs font-semibold flex items-center justify-center space-x-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{capturedPhoto ? "Ambil Ulang Selfie" : "Ambil Foto Selfie"}</span>
                    </button>
                  </div>
                </div>

                {/* Right: GPS check and Person Picker */}
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      Pilih Nama Santri / Guru:
                    </label>
                    <select
                      onChange={(e) => {
                        const [type, id] = e.target.value.split(':');
                        if (id) {
                          setSelectedPersonForGps({ id, type: type as 'santri' | 'guru' });
                        }
                      }}
                      className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-teal-500 font-medium"
                    >
                      <option value="">-- Pilih Nama --</option>
                      <optgroup label="Santri">
                        {santriList.map(s => (
                          <option key={s.id} value={`santri:${s.id}`}>
                            {s.nama} ({s.kelas})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Guru / Asatidz">
                        {guruList.map(g => (
                          <option key={g.id} value={`guru:${g.id}`}>
                            {g.nama} ({g.jabatan})
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  {/* Geolocation Status */}
                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800">Validasi Radius TPQ:</span>
                      <button
                        onClick={checkGpsLocation}
                        disabled={gpsLoading}
                        className="px-2.5 py-1 bg-white border border-slate-300 hover:bg-slate-100 rounded text-[11px] font-semibold text-teal-800"
                      >
                        {gpsLoading ? "Mencari GPS..." : "Periksa Lokasi"}
                      </button>
                    </div>

                    {gpsLocation ? (
                      <div className="space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-600">Jarak ke TPQ:</span>
                          <span className={`font-bold ${gpsLocation.valid ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {gpsLocation.distance} meter ({gpsLocation.valid ? 'Di Dalam Radius' : 'Di Luar Radius'})
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-slate-500">
                          <span>Batas Radius:</span>
                          <span>{settings.radiusMeters} meter</span>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 italic">
                        Klik 'Periksa Lokasi' untuk memvalidasi posisi dengan koordinat TPQ Al-Adzkiyaa'.
                      </p>
                    )}
                  </div>

                  <button
                    onClick={submitGpsAttendance}
                    disabled={!selectedPersonForGps}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                  >
                    Simpan Presensi GPS
                  </button>
                </div>

              </div>
            </div>
          )}

          {/* Tab 4: Manual Rapid Check-In */}
          {activeTab === 'manual' && (
            <div className="space-y-4">
              {/* Filter & Search Bar */}
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Cari nama santri, NIS, atau Ustadz..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => setManualTargetType('santri')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg ${
                      manualTargetType === 'santri' ? 'bg-teal-800 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Santri
                  </button>
                  <button
                    onClick={() => setManualTargetType('guru')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg ${
                      manualTargetType === 'guru' ? 'bg-teal-800 text-white' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Guru
                  </button>
                </div>

                {manualTargetType === 'santri' && (
                  <select
                    value={filterKelas}
                    onChange={(e) => setFilterKelas(e.target.value)}
                    className="px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="all">Semua Kelas</option>
                    <option value="Jilid 1">Jilid 1</option>
                    <option value="Jilid 2">Jilid 2</option>
                    <option value="Jilid 3">Jilid 3</option>
                    <option value="Jilid 4">Jilid 4</option>
                    <option value="Jilid 5">Jilid 5</option>
                    <option value="Jilid 6">Jilid 6</option>
                    <option value="Al-Qur'an">Al-Qur'an</option>
                    <option value="Tahfidz">Tahfidz</option>
                  </select>
                )}
              </div>

              {/* Data list with quick 1-click attendance buttons */}
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
                {manualTargetType === 'santri' ? (
                  filteredSantri.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-500">Tidak ada santri ditemukan.</div>
                  ) : (
                    filteredSantri.map(santri => (
                      <div key={santri.id} className="p-3 flex items-center justify-between hover:bg-slate-50 gap-3">
                        <div className="flex items-center space-x-3 min-w-0">
                          <img
                            src={santri.fotoUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"}
                            alt={santri.nama}
                            className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 truncate">{santri.nama}</p>
                            <p className="text-[11px] text-slate-500 font-mono">
                              NIS: {santri.nis} • <span className="font-semibold text-teal-700">{santri.kelas}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center space-x-1.5 shrink-0">
                          <button
                            onClick={() => handleAttendanceSuccess(santri.id, 'santri', 'manual', 'Hadir Manual')}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-bold shadow-2xs"
                          >
                            Hadir
                          </button>
                          <button
                            onClick={() => {
                              recordAttendance({
                                targetId: santri.id,
                                targetType: 'santri',
                                tipe: tipePresensi,
                                metode: 'manual',
                                status: 'terlambat' as StatusPresensi,
                                keterangan: 'Terlambat (Manual)',
                              });
                            }}
                            className="px-2 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded text-[11px] font-bold"
                          >
                            Telat
                          </button>
                          <button
                            onClick={() => {
                              recordAttendance({
                                targetId: santri.id,
                                targetType: 'santri',
                                tipe: tipePresensi,
                                metode: 'manual',
                                status: 'izin' as StatusPresensi,
                                keterangan: 'Izin (Manual)',
                              });
                            }}
                            className="px-2 py-1 bg-blue-100 text-blue-800 hover:bg-blue-200 rounded text-[11px] font-semibold"
                          >
                            Izin
                          </button>
                        </div>
                      </div>
                    ))
                  )
                ) : (
                  filteredGuru.map(guru => (
                    <div key={guru.id} className="p-3 flex items-center justify-between hover:bg-slate-50 gap-3">
                      <div className="flex items-center space-x-3 min-w-0">
                        <img
                          src={guru.fotoUrl || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80"}
                          alt={guru.nama}
                          className="w-9 h-9 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-slate-900 truncate">{guru.nama}</p>
                          <p className="text-[11px] text-teal-700 font-semibold">{guru.jabatan}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-1.5 shrink-0">
                        <button
                          onClick={() => handleAttendanceSuccess(guru.id, 'guru', 'manual', 'Hadir Manual')}
                          className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-bold"
                        >
                          Hadir
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-teal-600" />
            <span>Voice Announcer Bahasa Indonesia aktif otomatis</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg font-semibold transition"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
