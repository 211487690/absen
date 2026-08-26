import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  Santri, Guru, PresensiRecord, PengajuanIzin, AdminUser, TPQSettings, NotificationItem,
  MetodePresensi, StatusPresensi, TipePresensi
} from '../types';
import { 
  INITIAL_SANTRI, INITIAL_GURU, INITIAL_ADMINS, INITIAL_SETTINGS, 
  INITIAL_PENGAJUAN_IZIN, INITIAL_NOTIFICATIONS, generateInitialPresensi 
} from '../data/initialData';
import { soundAndVoice } from '../utils/soundAndVoice';
import { extractFeaturesFromImageUrl } from '../utils/faceMatcher';
import confetti from 'canvas-confetti';

interface AppContextType {
  // Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;

  // Data State
  santriList: Santri[];
  guruList: Guru[];
  presensiList: PresensiRecord[];
  izinList: PengajuanIzin[];
  adminList: AdminUser[];
  settings: TPQSettings;
  notifications: NotificationItem[];
  currentUser: AdminUser;
  isAuthenticated: boolean;
  isMuted: boolean;

  // Auth Actions
  login: (username: string, password?: string) => boolean;
  logout: () => void;

  // Santri Actions
  addSantri: (santri: Omit<Santri, 'id' | 'createdAt'>) => Santri;
  updateSantri: (id: string, santri: Partial<Santri>) => void;
  deleteSantri: (id: string) => void;
  registerSantriFace: (id: string, photoUrl: string, features?: number[], multiPhotos?: string[]) => void;

  // Guru Actions
  addGuru: (guru: Omit<Guru, 'id' | 'createdAt'>) => Guru;
  updateGuru: (id: string, guru: Partial<Guru>) => void;
  deleteGuru: (id: string) => void;
  registerGuruFace: (id: string, photoUrl: string, features?: number[], multiPhotos?: string[]) => void;

  // Presensi Actions
  recordAttendance: (params: {
    targetId: string;
    targetType: 'santri' | 'guru';
    tipe: TipePresensi;
    metode: MetodePresensi;
    status?: StatusPresensi;
    keterangan?: string;
    lat?: number;
    lng?: number;
    fotoBukti?: string;
  }) => { success: boolean; message: string; record?: PresensiRecord };
  deletePresensi: (id: string) => void;
  updatePresensi: (id: string, patch: Partial<PresensiRecord>) => void;

  // Izin Actions
  addIzin: (izin: Omit<PengajuanIzin, 'id' | 'tanggalDiajukan' | 'status'>) => void;
  updateIzinStatus: (id: string, status: 'disetujui' | 'ditolak', catatanAdmin?: string) => void;

  // Admin Actions
  addAdmin: (admin: Omit<AdminUser, 'id'>) => void;
  updateAdmin: (id: string, patch: Partial<AdminUser>) => void;
  deleteAdmin: (id: string) => void;
  setCurrentUser: (user: AdminUser) => void;

  // Settings & Sound
  updateSettings: (newSettings: Partial<TPQSettings>) => void;
  toggleMute: () => void;
  markNotifRead: (id: string) => void;
  resetAllData: () => void;

  // Helper Lookups
  findPersonByQR: (token: string) => { type: 'santri' | 'guru'; person: Santri | Guru } | null;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEYS = {
  SANTRI: 'tpq_aladzkiyaa_clean_v2_santri',
  GURU: 'tpq_aladzkiyaa_clean_v2_guru',
  PRESENSI: 'tpq_aladzkiyaa_clean_v2_presensi',
  IZIN: 'tpq_aladzkiyaa_clean_v2_izin',
  ADMINS: 'tpq_aladzkiyaa_clean_v2_admins',
  SETTINGS: 'tpq_aladzkiyaa_clean_v2_settings',
  NOTIFS: 'tpq_aladzkiyaa_clean_v2_notifs',
  USER: 'tpq_aladzkiyaa_clean_v2_user',
  AUTH: 'tpq_aladzkiyaa_clean_v2_auth',
  MUTED: 'tpq_aladzkiyaa_clean_v2_muted',
  TAB: 'tpq_aladzkiyaa_clean_v2_tab',
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTabState] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.TAB);
      return saved || 'dashboard';
    } catch {
      return 'dashboard';
    }
  });

  const setActiveTab = (tab: string) => {
    setActiveTabState(tab);
    try {
      localStorage.setItem(STORAGE_KEYS.TAB, tab);
    } catch {}
  };

  // Initialize state with localStorage or fallback initial data
  const [santriList, setSantriList] = useState<Santri[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SANTRI);
      return saved ? JSON.parse(saved) : INITIAL_SANTRI;
    } catch {
      return INITIAL_SANTRI;
    }
  });

  const [guruList, setGuruList] = useState<Guru[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.GURU);
      return saved ? JSON.parse(saved) : INITIAL_GURU;
    } catch {
      return INITIAL_GURU;
    }
  });

  const [presensiList, setPresensiList] = useState<PresensiRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRESENSI);
      return saved ? JSON.parse(saved) : generateInitialPresensi();
    } catch {
      return generateInitialPresensi();
    }
  });

  const [izinList, setIzinList] = useState<PengajuanIzin[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.IZIN);
      return saved ? JSON.parse(saved) : INITIAL_PENGAJUAN_IZIN;
    } catch {
      return INITIAL_PENGAJUAN_IZIN;
    }
  });

  const [adminList, setAdminList] = useState<AdminUser[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ADMINS);
      const parsed: AdminUser[] = saved ? JSON.parse(saved) : INITIAL_ADMINS;
      // Ensure tpqaa admin always exists
      if (!parsed.some(a => a.username.toLowerCase() === 'tpqaa')) {
        return [...INITIAL_ADMINS, ...parsed.filter(a => a.username.toLowerCase() !== 'tpqaa')];
      }
      return parsed;
    } catch {
      return INITIAL_ADMINS;
    }
  });

  const [settings, setSettings] = useState<TPQSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      const parsed: TPQSettings = saved ? JSON.parse(saved) : INITIAL_SETTINGS;
      if (!parsed.kontakTPQ || parsed.kontakTPQ === '0812-3456-7890' || !parsed.telepon || parsed.telepon === '0812-3456-7890') {
        parsed.kontakTPQ = '0856-0606-4478';
        parsed.telepon = '0856-0606-4478';
      }
      return { ...INITIAL_SETTINGS, ...parsed };
    } catch {
      return INITIAL_SETTINGS;
    }
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NOTIFS);
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  const [currentUser, setCurrentUser] = useState<AdminUser>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.USER);
      return saved ? JSON.parse(saved) : INITIAL_ADMINS[0];
    } catch {
      return INITIAL_ADMINS[0];
    }
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUTH);
      return saved !== null ? JSON.parse(saved) : false; // Default false for initial splash login
    } catch {
      return false;
    }
  });

  const [isMuted, setIsMuted] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MUTED);
      return saved ? JSON.parse(saved) : false;
    } catch {
      return false;
    }
  });

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(santriList));
  }, [santriList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.GURU, JSON.stringify(guruList));
  }, [guruList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRESENSI, JSON.stringify(presensiList));
  }, [presensiList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.IZIN, JSON.stringify(izinList));
  }, [izinList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ADMINS, JSON.stringify(adminList));
  }, [adminList]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.NOTIFS, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(currentUser));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(isAuthenticated));
  }, [isAuthenticated]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MUTED, JSON.stringify(isMuted));
    soundAndVoice.setMuted(isMuted);
  }, [isMuted]);

  const toggleMute = () => {
    setIsMuted((prev) => !prev);
  };

  // Auth functions
  const login = (username: string, password?: string): boolean => {
    const cleanUsername = username.trim().toLowerCase();
    const cleanPassword = password ? password.trim() : '';

    // 1. Direct check for primary requested credentials tpqaa / 2016
    if (cleanUsername === 'tpqaa' && (!cleanPassword || cleanPassword === '2016')) {
      const foundTpqaa = adminList.find(a => a.username.toLowerCase() === 'tpqaa');
      const userToSet = foundTpqaa || INITIAL_ADMINS[0];
      setCurrentUser(userToSet);
      setIsAuthenticated(true);
      return true;
    }

    // 2. Check in adminList
    const foundAdmin = adminList.find(a => a.username.toLowerCase() === cleanUsername);
    if (foundAdmin) {
      if (cleanPassword && foundAdmin.password && foundAdmin.password !== cleanPassword) {
        return false;
      }
      setCurrentUser(foundAdmin);
      setIsAuthenticated(true);
      return true;
    }

    // 3. Check in guruList
    const foundGuru = guruList.find(g => 
      (g.username && g.username.toLowerCase() === cleanUsername) ||
      g.nip.toLowerCase() === cleanUsername ||
      (g.email && g.email.toLowerCase() === cleanUsername)
    );
    if (foundGuru) {
      if (cleanPassword && foundGuru.password && foundGuru.password !== cleanPassword) {
        return false;
      }
      const guruUser: AdminUser = {
        id: foundGuru.id,
        username: foundGuru.username || foundGuru.nip,
        nama: foundGuru.nama,
        email: foundGuru.email || '',
        role: 'guru',
        fotoUrl: foundGuru.fotoUrl,
        avatarUrl: foundGuru.fotoUrl,
        password: foundGuru.password,
        status: 'aktif',
        lastLogin: new Date().toISOString().replace('T', ' ').substring(0, 16),
      };
      setCurrentUser(guruUser);
      setIsAuthenticated(true);
      return true;
    }

    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    try {
      localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(false));
    } catch {}
  };

  // Helper QR Lookup
  const findPersonByQR = (token: string): { type: 'santri' | 'guru'; person: Santri | Guru } | null => {
    const clean = token.trim();
    const santri = santriList.find(s => s.qrCodeToken === clean || s.nis === clean || s.id === clean);
    if (santri) return { type: 'santri', person: santri };

    const guru = guruList.find(g => g.qrCodeToken === clean || g.nip === clean || g.id === clean);
    if (guru) return { type: 'guru', person: guru };

    return null;
  };

  // Santri CRUD
  const addSantri = (santriData: Omit<Santri, 'id' | 'createdAt'>): Santri => {
    const newId = `santri-${Date.now()}`;
    const newSantri: Santri = {
      ...santriData,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0],
      qrCodeToken: santriData.qrCodeToken || `QR_SANTR_${santriData.nis}`,
    };
    setSantriList(prev => [newSantri, ...prev]);
    return newSantri;
  };

  const updateSantri = (id: string, patch: Partial<Santri>) => {
    setSantriList(prev => prev.map(s => s.id === id ? { ...s, ...patch } : s));
  };

  const deleteSantri = (id: string) => {
    setSantriList(prev => prev.filter(s => s.id !== id));
  };

  const registerSantriFace = async (id: string, photoUrl: string, features?: number[], multiPhotos?: string[]) => {
    let finalFeatures = features;
    if (!finalFeatures || finalFeatures.length === 0) {
      finalFeatures = await extractFeaturesFromImageUrl(photoUrl);
    }

    setSantriList(prev => prev.map(s => s.id === id ? {
      ...s,
      faceRegistered: true,
      facePhotoUrl: photoUrl,
      facePhotos: multiPhotos && multiPhotos.length > 0 ? multiPhotos : (s.facePhotos || [photoUrl]),
      faceFeatures: finalFeatures,
      fotoUrl: photoUrl || s.fotoUrl,
    } : s));
  };

  // Guru CRUD
  const addGuru = (guruData: Omit<Guru, 'id' | 'createdAt'>): Guru => {
    const newId = `guru-${Date.now()}`;
    const newGuru: Guru = {
      ...guruData,
      id: newId,
      createdAt: new Date().toISOString().split('T')[0],
      qrCodeToken: guruData.qrCodeToken || `QR_GURU_${guruData.nip}`,
    };
    setGuruList(prev => [newGuru, ...prev]);
    return newGuru;
  };

  const updateGuru = (id: string, patch: Partial<Guru>) => {
    setGuruList(prev => prev.map(g => g.id === id ? { ...g, ...patch } : g));
  };

  const deleteGuru = (id: string) => {
    setGuruList(prev => prev.filter(g => g.id !== id));
  };

  const registerGuruFace = async (id: string, photoUrl: string, features?: number[], multiPhotos?: string[]) => {
    let finalFeatures = features;
    if (!finalFeatures || finalFeatures.length === 0) {
      finalFeatures = await extractFeaturesFromImageUrl(photoUrl);
    }

    setGuruList(prev => prev.map(g => g.id === id ? {
      ...g,
      faceRegistered: true,
      facePhotoUrl: photoUrl,
      facePhotos: multiPhotos && multiPhotos.length > 0 ? multiPhotos : (g.facePhotos || [photoUrl]),
      faceFeatures: finalFeatures,
      fotoUrl: photoUrl || g.fotoUrl,
    } : g));
  };

  // Record Attendance with Voice Announcement & Sound Chimes
  const recordAttendance = (params: {
    targetId: string;
    targetType: 'santri' | 'guru';
    tipe: TipePresensi;
    metode: MetodePresensi;
    status?: StatusPresensi;
    keterangan?: string;
    lat?: number;
    lng?: number;
    fotoBukti?: string;
  }): { success: boolean; message: string; record?: PresensiRecord } => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().split(' ')[0]; // HH:mm:ss
    const [hours, minutes] = [now.getHours(), now.getMinutes()];

    // Find person
    let personName = '';
    let personSub = '';
    let personFoto = '';

    if (params.targetType === 'santri') {
      const s = santriList.find(item => item.id === params.targetId);
      if (!s) return { success: false, message: 'Data santri tidak ditemukan.' };
      personName = s.nama;
      personSub = s.kelas;
      personFoto = s.fotoUrl || '';
    } else {
      const g = guruList.find(item => item.id === params.targetId);
      if (!g) return { success: false, message: 'Data guru/ustadz tidak ditemukan.' };
      personName = g.nama;
      personSub = g.jabatan;
      personFoto = g.fotoUrl || '';
    }

    // Check duplicate check-in / check-out on the same day and same type
    const alreadyRecorded = presensiList.find(
      p => p.tanggal === today && p.targetId === params.targetId && p.tipe === params.tipe
    );

    if (alreadyRecorded) {
      soundAndVoice.playWarningTone();
      return {
        success: false,
        message: `${personName} sudah melakukan presensi ${params.tipe} hari ini pukul ${alreadyRecorded.waktu.substring(0, 5)}.`,
      };
    }

    // Calculate auto status if not explicitly provided
    let calculatedStatus: StatusPresensi = params.status || 'hadir';
    if (!params.status && params.tipe === 'masuk') {
      const jamMasukVal = settings.jamMasuk || settings.jamMasukSore || '15:30';
      const [startH, startM] = jamMasukVal.split(':').map(Number);
      const totalStartMinutes = startH * 60 + startM;
      const currentTotalMinutes = hours * 60 + minutes;
      const tolerance = settings.toleransiMenit || settings.toleransiKeterlambatanMenit || 15;

      if (currentTotalMinutes > totalStartMinutes + tolerance) {
        calculatedStatus = 'terlambat';
      }
    }

    const newRecord: PresensiRecord = {
      id: `presensi-${Date.now()}`,
      tanggal: today,
      targetId: params.targetId,
      targetType: params.targetType,
      targetNama: personName,
      targetSub: personSub,
      targetFotoUrl: personFoto,
      tipe: params.tipe,
      waktu: timeStr,
      status: calculatedStatus,
      metode: params.metode,
      keterangan: params.keterangan || (calculatedStatus === 'terlambat' ? 'Terlambat' : 'Hadir'),
      lat: params.lat,
      lng: params.lng,
      fotoBukti: params.fotoBukti,
      timestamp: now.getTime(),
    };

    setPresensiList(prev => [newRecord, ...prev]);

    // Play chime & speak voice
    const chimeEnabled = settings.soundChimeEnabled !== false;
    const voiceEnabled = settings.enableVoiceAnnouncer !== false && settings.voiceAnnouncerEnabled !== false;

    if (chimeEnabled && !isMuted) {
      soundAndVoice.playSuccessChime();
    }

    if (voiceEnabled && !isMuted) {
      soundAndVoice.speakAttendance({
        nama: personName,
        kelasOrJabatan: personSub,
        tipe: params.tipe,
        waktu: timeStr,
        isGuru: params.targetType === 'guru',
        speed: settings.voiceSpeed || 1.0,
        pitch: settings.voicePitch || 1.05,
      });
    }

    // Trigger visual confetti
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
        colors: ['#0f766e', '#14b8a6', '#0d9488', '#047857', '#10b981'],
      });
    } catch {
      // Confetti fallback
    }

    return {
      success: true,
      message: `Presensi ${params.tipe} berhasil dicatat untuk ${personName}.`,
      record: newRecord,
    };
  };

  const deletePresensi = (id: string) => {
    setPresensiList(prev => prev.filter(p => p.id !== id));
  };

  const updatePresensi = (id: string, patch: Partial<PresensiRecord>) => {
    setPresensiList(prev => prev.map(p => p.id === id ? { ...p, ...patch } : p));
  };

  // Izin
  const addIzin = (izinData: Omit<PengajuanIzin, 'id' | 'tanggalDiajukan' | 'status'>) => {
    const newIzin: PengajuanIzin = {
      ...izinData,
      id: `izin-${Date.now()}`,
      status: 'pending',
      tanggalDiajukan: new Date().toISOString().split('T')[0],
    };
    setIzinList(prev => [newIzin, ...prev]);
  };

  const updateIzinStatus = (id: string, status: 'disetujui' | 'ditolak', catatanAdmin?: string) => {
    setIzinList(prev => prev.map(i => {
      if (i.id === id) {
        const updated = { ...i, status, catatanAdmin };
        // If approved, create attendance record as Izin/Sakit
        if (status === 'disetujui') {
          const newPresensi: PresensiRecord = {
            id: `presensi-izin-${Date.now()}`,
            tanggal: i.tanggalMulai,
            targetId: i.targetId,
            targetType: i.targetType,
            targetNama: i.targetNama,
            targetSub: i.targetKelasOrJabatan,
            tipe: 'masuk',
            waktu: '15:00:00',
            status: i.jenis === 'sakit' ? 'sakit' : 'izin',
            metode: 'manual',
            keterangan: `Pengajuan ${i.jenis.toUpperCase()}: ${i.alasan}`,
            timestamp: Date.now(),
          };
          setPresensiList(curr => [newPresensi, ...curr]);
        }
        return updated;
      }
      return i;
    }));
  };

  // Admins
  const addAdmin = (adminData: Omit<AdminUser, 'id'>) => {
    const newAdmin: AdminUser = {
      ...adminData,
      id: `admin-${Date.now()}`,
      status: 'aktif',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setAdminList(prev => [...prev, newAdmin]);
  };

  const updateAdmin = (id: string, patch: Partial<AdminUser>) => {
    setAdminList(prev => prev.map(a => a.id === id ? { ...a, ...patch } : a));
  };

  const deleteAdmin = (id: string) => {
    setAdminList(prev => prev.filter(a => a.id !== id));
  };

  // Settings
  const updateSettings = (newSettings: Partial<TPQSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const markNotifRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const resetAllData = () => {
    setSantriList(INITIAL_SANTRI);
    setGuruList(INITIAL_GURU);
    setPresensiList(generateInitialPresensi());
    setIzinList(INITIAL_PENGAJUAN_IZIN);
    setAdminList(INITIAL_ADMINS);
    setSettings(INITIAL_SETTINGS);
    setNotifications(INITIAL_NOTIFICATIONS);
    setCurrentUser(INITIAL_ADMINS[0]);
    localStorage.clear();
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        santriList,
        guruList,
        presensiList,
        izinList,
        adminList,
        settings,
        notifications,
        currentUser,
        isAuthenticated,
        isMuted,
        login,
        logout,
        addSantri,
        updateSantri,
        deleteSantri,
        registerSantriFace,
        addGuru,
        updateGuru,
        deleteGuru,
        registerGuruFace,
        recordAttendance,
        deletePresensi,
        updatePresensi,
        addIzin,
        updateIzinStatus,
        addAdmin,
        updateAdmin,
        deleteAdmin,
        setCurrentUser,
        updateSettings,
        toggleMute,
        markNotifRead,
        resetAllData,
        findPersonByQR,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = (): AppContextType => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
