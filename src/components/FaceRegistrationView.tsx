import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  ScanFace, Camera, CheckCircle2, AlertCircle, RefreshCw, 
  Sparkles, ShieldCheck, Users, GraduationCap, X, Upload,
  Search, Check, ArrowRight, UserCheck, Smartphone
} from 'lucide-react';
import { compressAndResizeImageFile, extractFeaturesFromImageUrl } from '../utils/faceMatcher';

export const FaceRegistrationView: React.FC = () => {
  const { santriList, guruList, registerSantriFace, registerGuruFace, updateSantri, updateGuru } = useApp();

  const [targetType, setTargetType] = useState<'santri' | 'guru'>('santri');
  const [selectedId, setSelectedId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  
  // Registration mode: 'webcam' or 'upload'
  const [regMode, setRegMode] = useState<'webcam' | 'upload'>('webcam');

  // Multi-angle Studio states
  const [currentStep, setCurrentStep] = useState<number>(1); // 1: Front, 2: Left, 3: Right, 4: Smile
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stepLabels = [
    { title: "Wajah Menghadap Lurus Depan", desc: "Pastikan pencahayaan cukup dan wajah berada di dalam lingkaran" },
    { title: "Tengok Sedikit ke Kiri (15°)", desc: "Untuk menangkap profil kontur sudut kiri wajah" },
    { title: "Tengok Sedikit ke Kanan (15°)", desc: "Untuk menangkap profil kontur sudut kanan wajah" },
    { title: "Tersenyum Natural", desc: "Verifikasi ekspresi antiliveness anti-spoofing" },
  ];

  // Start video stream
  useEffect(() => {
    let stream: MediaStream | null = null;
    if (regMode === 'webcam') {
      const startCam = async () => {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
            audio: false,
          });
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
            videoRef.current.play();
            setCameraActive(true);
          }
        } catch (err) {
          console.warn("Face studio webcam error", err);
          setCameraActive(false);
        }
      };

      startCam();
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [regMode, selectedId]);

  const handleCaptureStep = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      // Mirror image for natural selfie feeling
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photoDataUrl = canvas.toDataURL('image/jpeg', 0.85);

      const updated = [...capturedPhotos, photoDataUrl];
      setCapturedPhotos(updated);

      if (currentStep < 4) {
        setCurrentStep(currentStep + 1);
      } else {
        // Completed all 4 angles!
        setIsCompleted(true);
        if (targetType === 'santri') {
          registerSantriFace(selectedId, updated[0]);
          updateSantri(selectedId, {
            fotoUrl: updated[0],
            facePhotoUrl: updated[0],
            facePhotos: updated,
            faceRegistered: true,
          });
        } else {
          registerGuruFace(selectedId, updated[0]);
          updateGuru(selectedId, {
            fotoUrl: updated[0],
            facePhotoUrl: updated[0],
            facePhotos: updated,
            faceRegistered: true,
          });
        }
      }
    }
  };

  // Upload image from file/HP
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !selectedId) return;

    setIsUploading(true);
    try {
      const photosArray: string[] = [];
      for (let i = 0; i < Math.min(files.length, 4); i++) {
        const comp = await compressAndResizeImageFile(files[i], 500, 500, 0.85);
        photosArray.push(comp);
      }

      setCapturedPhotos(photosArray);
      setIsCompleted(true);

      const primaryPhoto = photosArray[0];
      if (targetType === 'santri') {
        registerSantriFace(selectedId, primaryPhoto);
        updateSantri(selectedId, {
          fotoUrl: primaryPhoto,
          facePhotoUrl: primaryPhoto,
          facePhotos: photosArray,
          faceRegistered: true,
        });
      } else {
        registerGuruFace(selectedId, primaryPhoto);
        updateGuru(selectedId, {
          fotoUrl: primaryPhoto,
          facePhotoUrl: primaryPhoto,
          facePhotos: photosArray,
          faceRegistered: true,
        });
      }
    } catch (err) {
      alert("Gagal memproses file foto.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setCurrentStep(1);
    setCapturedPhotos([]);
    setIsCompleted(false);
  };

  const activePerson = targetType === 'santri' 
    ? santriList.find(s => s.id === selectedId)
    : guruList.find(g => g.id === selectedId);

  // Filtered persons list
  const filteredPersons = (targetType === 'santri' ? santriList : guruList).filter(p => {
    const matchQuery = p.nama.toLowerCase().includes(searchQuery.toLowerCase()) || 
      ('nis' in p && p.nis.includes(searchQuery)) || 
      ('nip' in p && p.nip.includes(searchQuery));
    
    const matchCat = filterCategory === 'all' || 
      ('kelas' in p && p.kelas === filterCategory) || 
      ('jabatan' in p && p.jabatan === filterCategory);

    return matchQuery && matchCat;
  });

  return (
    <div id="face-registration-view" className="space-y-6 pb-12">
      
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl shadow-xs border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <ScanFace className="w-5 h-5 text-teal-700" />
            <span>Studio Registrasi Biometrik Wajah (Face Recognition)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Perekaman biometrik multi-sudut wajah santri dan asatidz untuk presensi otomatis
          </p>
        </div>

        {/* Target Switcher */}
        <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
          <button
            onClick={() => { setTargetType('santri'); setSelectedId(''); setFilterCategory('all'); handleReset(); }}
            className={`px-3.5 py-1.5 font-bold rounded-lg transition flex items-center gap-1.5 ${
              targetType === 'santri' ? 'bg-[#0c3b36] text-white shadow-xs' : 'text-slate-700'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Santri ({santriList.length})</span>
          </button>
          <button
            onClick={() => { setTargetType('guru'); setSelectedId(''); setFilterCategory('all'); handleReset(); }}
            className={`px-3.5 py-1.5 font-bold rounded-lg transition flex items-center gap-1.5 ${
              targetType === 'guru' ? 'bg-[#0c3b36] text-white shadow-xs' : 'text-slate-700'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Asatidz / Guru ({guruList.length})</span>
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Cols: Camera Studio */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-slate-200 shadow-xs space-y-5">
          
          {/* Select Person & Mode */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700">
                Pilih {targetType === 'santri' ? 'Santri' : 'Asatidz'} yang akan didaftarkan:
              </label>
              
              {/* Webcam vs Upload switcher */}
              <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-[11px]">
                <button
                  type="button"
                  onClick={() => { setRegMode('webcam'); handleReset(); }}
                  className={`px-2.5 py-1 rounded-md font-bold transition flex items-center gap-1 ${
                    regMode === 'webcam' ? 'bg-teal-800 text-white' : 'text-slate-600'
                  }`}
                >
                  <Camera className="w-3 h-3" />
                  <span>Kamera / Webcam</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setRegMode('upload'); handleReset(); }}
                  className={`px-2.5 py-1 rounded-md font-bold transition flex items-center gap-1 ${
                    regMode === 'upload' ? 'bg-teal-800 text-white' : 'text-slate-600'
                  }`}
                >
                  <Upload className="w-3 h-3" />
                  <span>Unggah File / HP</span>
                </button>
              </div>
            </div>

            <select
              value={selectedId}
              onChange={(e) => { setSelectedId(e.target.value); handleReset(); }}
              className="w-full px-3.5 py-2.5 text-xs font-bold border border-slate-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-500 text-teal-950"
            >
              <option value="">-- Silakan Pilih Nama {targetType === 'santri' ? 'Santri' : 'Asatidz'} --</option>
              {targetType === 'santri' ? (
                santriList.map(s => (
                  <option key={s.id} value={s.id}>
                    {s.nama} ({s.kelas}) — {s.faceRegistered ? '✓ Sudah Terdaftar' : '— Belum Ada Wajah'}
                  </option>
                ))
              ) : (
                guruList.map(g => (
                  <option key={g.id} value={g.id}>
                    {g.nama} ({g.jabatan}) — {g.faceRegistered ? '✓ Sudah Terdaftar' : '— Belum Ada Wajah'}
                  </option>
                ))
              )}
            </select>
          </div>

          {selectedId ? (
            <div className="space-y-4">
              
              {regMode === 'webcam' ? (
                <>
                  {/* Step indicator */}
                  <div className="flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-200">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-teal-700">
                        Langkah {currentStep} dari 4 Sudut Wajah
                      </span>
                      <h4 className="text-xs font-bold text-slate-900">
                        {stepLabels[currentStep - 1]?.title}
                      </h4>
                      <p className="text-[11px] text-slate-500">
                        {stepLabels[currentStep - 1]?.desc}
                      </p>
                    </div>

                    <div className="flex space-x-1.5">
                      {[1, 2, 3, 4].map(st => (
                        <div
                          key={st}
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            capturedPhotos.length >= st
                              ? 'bg-emerald-500 text-white'
                              : currentStep === st
                              ? 'bg-teal-800 text-white animate-pulse'
                              : 'bg-slate-200 text-slate-500'
                          }`}
                        >
                          {capturedPhotos.length >= st ? '✓' : st}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Camera Preview */}
                  <div className="relative aspect-video max-h-[380px] bg-slate-950 rounded-2xl overflow-hidden shadow-inner flex items-center justify-center">
                    <video
                      ref={videoRef}
                      className="w-full h-full object-cover scale-x-[-1]"
                      playsInline
                      muted
                      autoPlay
                    />
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Face Target Ellipse */}
                    <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                      <div className="w-52 h-64 rounded-[50%] border-2 border-dashed border-emerald-400/80 shadow-lg flex items-center justify-center">
                        <div className="w-44 h-56 rounded-[50%] border border-teal-300/40" />
                      </div>
                    </div>

                    {isCompleted && (
                      <div className="absolute inset-0 bg-teal-950/95 flex flex-col items-center justify-center p-6 text-white text-center animate-in fade-in">
                        <CheckCircle2 className="w-16 h-16 text-emerald-400 mb-2 animate-bounce" />
                        <h3 className="text-lg font-black">Registrasi Wajah Berhasil!</h3>
                        <p className="text-xs text-teal-200 mt-1 max-w-sm">
                          Model biometrik multi-sudut {activePerson?.nama} telah disimpan dan aktif untuk sistem presensi.
                        </p>
                        <button
                          onClick={handleReset}
                          className="mt-4 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs rounded-xl shadow-md"
                        >
                          Rekam Ulang
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Capture Action Button */}
                  {!isCompleted && (
                    <div className="flex space-x-3">
                      <button
                        onClick={handleCaptureStep}
                        className="flex-1 py-3 bg-[#0c3b36] hover:bg-[#082925] text-white font-bold text-xs rounded-xl shadow-md flex items-center justify-center space-x-2 transition active:scale-98"
                      >
                        <Camera className="w-4 h-4" />
                        <span>Ambil Sudut Ini (Langkah {currentStep}/4)</span>
                      </button>

                      <button
                        onClick={handleReset}
                        className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
                      >
                        Reset
                      </button>
                    </div>
                  )}
                </>
              ) : (
                /* Upload Mode */
                <div className="p-6 border-2 border-dashed border-teal-300 bg-teal-50/40 rounded-2xl text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-teal-100 text-teal-800 mx-auto flex items-center justify-center">
                    <Upload className="w-7 h-7" />
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-slate-900">
                      Unggah Foto Wajah {activePerson?.nama}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pilih 1 sampai 4 foto wajah jelas (menghadap kamera) dari galeri HP atau laptop
                    </p>
                  </div>

                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />

                  <div className="flex justify-center gap-3">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="px-5 py-2.5 bg-teal-800 hover:bg-teal-700 text-white rounded-xl font-bold text-xs shadow-md flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{isUploading ? 'Memproses...' : 'Pilih Foto dari Galeri / Kamera'}</span>
                    </button>
                  </div>

                  {isCompleted && (
                    <div className="p-3 bg-emerald-100 text-emerald-900 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                      <span>Foto Wajah {activePerson?.nama} Berhasil Didaftarkan!</span>
                    </div>
                  )}
                </div>
              )}

              {/* Captured Thumbnails */}
              {capturedPhotos.length > 0 && (
                <div className="grid grid-cols-4 gap-2 pt-2">
                  {capturedPhotos.map((photo, pIdx) => (
                    <div key={pIdx} className="relative rounded-xl overflow-hidden border-2 border-emerald-500 aspect-video shadow-xs">
                      <img src={photo} alt={`Sudut ${pIdx + 1}`} className="w-full h-full object-cover" />
                      <span className="absolute bottom-1 right-1 text-[9px] bg-emerald-700 text-white px-1.5 py-0.2 rounded font-bold">
                        Sudut {pIdx + 1}
                      </span>
                    </div>
                  ))}
                </div>
              )}

            </div>
          ) : (
            <div className="py-16 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-2xl">
              <ScanFace className="w-12 h-12 mx-auto text-slate-300 mb-2" />
              <p className="text-xs font-semibold">Pilih nama {targetType === 'santri' ? 'santri' : 'asatidz'} di atas untuk memulai studio registrasi wajah.</p>
            </div>
          )}

        </div>

        {/* Right 1 Col: Status Biometrics Database & Search */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-slate-900 text-xs flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-teal-700" />
              <span>Status Biometrik ({targetType === 'santri' ? 'Santri' : 'Guru'})</span>
            </h3>
            <span className="text-[10px] font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-full border border-teal-200">
              {targetType === 'santri' 
                ? `${santriList.filter(s => s.faceRegistered).length} / ${santriList.length} Aktif`
                : `${guruList.filter(g => g.faceRegistered).length} / ${guruList.length} Aktif`
              }
            </span>
          </div>

          {/* Search in list */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              placeholder="Cari nama atau nomor induk..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-2.5 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:ring-1 focus:ring-teal-500"
            />
          </div>

          <div className="space-y-1.5 max-h-[440px] overflow-y-auto custom-scrollbar divide-y divide-slate-100">
            {filteredPersons.length === 0 ? (
              <p className="text-center text-slate-400 py-6 text-xs">Tidak ditemukan data.</p>
            ) : (
              filteredPersons.map(person => {
                const isSantri = targetType === 'santri';
                const sub = isSantri ? (person as typeof santriList[0]).kelas : (person as typeof guruList[0]).jabatan;
                const isSelected = person.id === selectedId;

                return (
                  <div 
                    key={person.id} 
                    onClick={() => { setSelectedId(person.id); handleReset(); }}
                    className={`pt-2 p-2 rounded-xl flex items-center justify-between text-xs cursor-pointer transition ${
                      isSelected ? 'bg-teal-50/80 border border-teal-200' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      {person.fotoUrl ? (
                        <img
                          src={person.fotoUrl}
                          alt={person.nama}
                          className="w-8 h-8 rounded-full object-cover border border-emerald-400 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-teal-900 text-teal-200 font-bold flex items-center justify-center text-xs shrink-0">
                          {person.nama.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 truncate">{person.nama}</p>
                        <p className="text-[10px] text-slate-500">{sub}</p>
                      </div>
                    </div>

                    {person.faceRegistered ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full shrink-0 border border-emerald-200">
                        Aktif ✓
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full shrink-0 border border-amber-200">
                        Daftarkan
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
