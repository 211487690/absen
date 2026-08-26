import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { 
  X, QrCode, ScanFace, Volume2, Sparkles, Clock, 
  CheckCircle2, Users, ShieldCheck, Heart
} from 'lucide-react';
import jsQR from 'jsqr';
import { soundAndVoice } from '../utils/soundAndVoice';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';

interface KioskModeViewProps {
  onClose: () => void;
}

export const KioskModeView: React.FC<KioskModeViewProps> = ({ onClose }) => {
  const { santriList, presensiList, recordAttendance, findPersonByQR, settings } = useApp();
  
  const [currentTime, setCurrentTime] = useState<string>('');
  const [currentDate, setCurrentDate] = useState<string>('');
  const [activeBanner, setActiveBanner] = useState<{
    nama: string;
    kelas: string;
    tipe: 'masuk' | 'pulang';
    waktu: string;
    foto?: string;
  } | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Update live clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
      setCurrentDate(now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Today stats
  const today = new Date().toISOString().split('T')[0];
  const todayAttendees = presensiList.filter(p => p.tanggal === today && p.tipe === 'masuk');
  const totalSantri = santriList.filter(s => s.statusAktif).length;

  // Start Kiosk Camera
  useEffect(() => {
    let stream: MediaStream | null = null;

    const startKioskVideo = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } catch (e) {
        console.warn("Kiosk camera couldn't start", e);
      }
    };

    startKioskVideo();

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  // Attendance Trigger in Kiosk
  const handleKioskCheckIn = useCallback((targetId: string, targetType: 'santri' | 'guru') => {
    if (isProcessing) return;
    setIsProcessing(true);

    const res = recordAttendance({
      targetId,
      targetType,
      tipe: 'masuk',
      metode: 'kiosk',
      keterangan: 'Kiosk Gate Stand',
    });

    if (res.success && res.record) {
      setActiveBanner({
        nama: res.record.targetNama,
        kelas: res.record.targetSub,
        tipe: res.record.tipe,
        waktu: res.record.waktu.substring(0, 5),
        foto: res.record.targetFotoUrl,
      });

      // Clear greeting banner after 5 seconds
      setTimeout(() => {
        setActiveBanner(null);
      }, 5000);
    }

    setTimeout(() => {
      setIsProcessing(false);
    }, 2000);
  }, [isProcessing, recordAttendance]);

  // Continuous QR Code loop for Kiosk
  useEffect(() => {
    let animationFrameId: number;

    const scanKioskQR = () => {
      if (videoRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA && !isProcessing) {
        const canvas = canvasRef.current;
        const video = videoRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          if (ctx) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            if (code && code.data) {
              const matched = findPersonByQR(code.data);
              if (matched) {
                handleKioskCheckIn(matched.person.id, matched.type);
              }
            }
          }
        }
      }
      animationFrameId = requestAnimationFrame(scanKioskQR);
    };

    animationFrameId = requestAnimationFrame(scanKioskQR);
    return () => cancelAnimationFrame(animationFrameId);
  }, [findPersonByQR, handleKioskCheckIn, isProcessing]);

  return (
    <div id="kiosk-mode-view" className="fixed inset-0 z-50 bg-[#061f1c] text-white flex flex-col overflow-hidden select-none">
      
      {/* Top Bar */}
      <div className="p-4 sm:p-6 bg-[#082925]/90 border-b border-teal-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img
            src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
            alt="Logo TPQ"
            className="w-14 h-14 object-contain drop-shadow-md"
          />
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white flex items-center gap-2">
              <span>{settings.namaTPQ}</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40">
                Layar Gerbang Santri
              </span>
            </h1>
            <p className="text-xs text-teal-200/80">
              Silakan perlihatkan Kartu QR atau hadapkan wajah ke kamera
            </p>
          </div>
        </div>

        {/* Big Clock */}
        <div className="flex items-center space-x-4">
          <div className="text-right">
            <div className="text-2xl sm:text-3xl font-black text-emerald-300 font-mono tracking-wider">
              {currentTime}
            </div>
            <div className="text-xs text-teal-300 font-medium">
              {currentDate}
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2.5 rounded-xl bg-teal-950 hover:bg-teal-900 border border-teal-700/80 text-teal-200 hover:text-white transition"
            title="Keluar dari Mode Kiosk"
          >
            <X className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Main Kiosk Stage */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 sm:p-6 overflow-hidden">
        
        {/* Left 2 Cols: Big Live Camera & Greeting Banner */}
        <div className="lg:col-span-2 flex flex-col space-y-4">
          
          {/* Active Greeting Banner if recorded */}
          {activeBanner ? (
            <div className="rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-teal-700 p-6 shadow-2xl border-2 border-emerald-300 text-white animate-in zoom-in-95 duration-300 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <img
                  src={activeBanner.foto || "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=200&auto=format&fit=crop&q=80"}
                  alt={activeBanner.nama}
                  className="w-20 h-20 rounded-2xl object-cover border-4 border-white shadow-xl"
                />
                <div>
                  <div className="flex items-center space-x-2">
                    <Sparkles className="w-5 h-5 text-amber-300 animate-spin" />
                    <span className="text-xs uppercase font-extrabold tracking-widest text-emerald-200">
                      Presensi Masuk Berhasil!
                    </span>
                  </div>
                  <h2 className="text-2xl font-black tracking-tight text-white mt-1">
                    {activeBanner.nama}
                  </h2>
                  <p className="text-sm text-teal-100 font-medium mt-0.5">
                    Kelas: <span className="font-bold underline">{activeBanner.kelas}</span> • Jam: {activeBanner.waktu} WIB
                  </p>
                </div>
              </div>

              <div className="hidden sm:flex flex-col items-center bg-emerald-950/40 p-4 rounded-xl border border-emerald-300/30">
                <Volume2 className="w-8 h-8 text-emerald-300 animate-pulse" />
                <span className="text-[11px] font-bold text-emerald-200 mt-1">Suara Menyebut</span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-teal-950/60 p-4 border border-teal-800/80 flex items-center justify-between text-teal-200 text-xs">
              <div className="flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Scanner Otomatis Siap • Tempelkan Kartu QR atau Verifikasi Wajah</span>
              </div>
              <span className="font-mono text-emerald-400 font-bold">STANDBY</span>
            </div>
          )}

          {/* Camera Stage */}
          <div className="relative flex-1 bg-black rounded-2xl overflow-hidden border-2 border-teal-700/60 shadow-2xl flex items-center justify-center min-h-[360px]">
            <video
              ref={videoRef}
              className="w-full h-full object-cover"
              playsInline
              muted
              autoPlay
            />
            <canvas ref={canvasRef} className="hidden" />

            {/* Target Reticle Overlay */}
            <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
              <div className="w-64 h-64 border-2 border-dashed border-emerald-400/70 rounded-3xl relative flex items-center justify-center">
                <div className="absolute -top-2 -left-2 w-8 h-8 border-t-4 border-l-4 border-emerald-400 rounded-tl-xl" />
                <div className="absolute -top-2 -right-2 w-8 h-8 border-t-4 border-r-4 border-emerald-400 rounded-tr-xl" />
                <div className="absolute -bottom-2 -left-2 w-8 h-8 border-b-4 border-l-4 border-emerald-400 rounded-bl-xl" />
                <div className="absolute -bottom-2 -right-2 w-8 h-8 border-b-4 border-r-4 border-emerald-400 rounded-br-xl" />

                <span className="text-xs font-bold text-emerald-300 bg-slate-950/80 px-3 py-1 rounded-full border border-emerald-500/40 shadow-lg">
                  Area Deteksi QR / Wajah
                </span>
              </div>
            </div>

            {/* Touch Simulation Pills on Bottom of Stage */}
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-center gap-2">
              <span className="text-[11px] text-teal-300 bg-slate-900/80 px-2.5 py-1 rounded-md font-semibold">
                Sentuh Cepat Santri:
              </span>
              {santriList.slice(0, 5).map(s => (
                <button
                  key={s.id}
                  onClick={() => handleKioskCheckIn(s.id, 'santri')}
                  className="px-3 py-1 rounded-lg bg-teal-900/90 hover:bg-emerald-600 text-white font-bold text-xs border border-teal-600 transition shadow-md active:scale-95"
                >
                  {s.nama.split(' ')[0]} ({s.kelas})
                </button>
              ))}
            </div>
          </div>

        </div>

        {/* Right 1 Col: Live Attendance Stream & Today Summary */}
        <div className="bg-[#082925]/95 rounded-2xl border border-teal-800/80 p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-teal-800">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white">Santri Telah Hadir</h3>
              </div>
              <span className="text-xs font-bold bg-emerald-500 text-slate-950 px-2.5 py-0.5 rounded-full">
                {todayAttendees.length} / {totalSantri}
              </span>
            </div>

            {/* Live attendee list in Kiosk */}
            <div className="mt-3 divide-y divide-teal-900 max-h-[380px] overflow-y-auto custom-scrollbar">
              {todayAttendees.length === 0 ? (
                <div className="py-12 text-center text-teal-400 text-xs">
                  Belum ada santri masuk sore ini.
                </div>
              ) : (
                todayAttendees.slice(0, 10).map((record) => (
                  <div key={record.id} className="py-2.5 flex items-center justify-between space-x-2">
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 text-xs font-bold">
                        {record.targetNama.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{record.targetNama}</p>
                        <p className="text-[10px] text-teal-300">{record.targetSub}</p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-emerald-300 font-bold bg-teal-950 px-2 py-0.5 rounded border border-teal-800">
                      {record.waktu.substring(0, 5)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Motivational Footer */}
          <div className="bg-teal-950/80 p-3.5 rounded-xl border border-teal-800/80 text-center">
            <p className="text-xs font-bold text-emerald-300 flex items-center justify-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span>"Sebaik-baik kalian adalah yang belajar Al-Qur'an dan mengajarkannya."</span>
            </p>
            <p className="text-[10px] text-teal-400/80 mt-1">HR. Bukhari</p>
          </div>
        </div>

      </div>

    </div>
  );
};
