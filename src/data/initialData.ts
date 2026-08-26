import { Santri, Guru, PresensiRecord, PengajuanIzin, AdminUser, TPQSettings, NotificationItem } from '../types';

export const INITIAL_SETTINGS: TPQSettings = {
  namaTPQ: "TPQ Al-Adzkiyaa'",
  tagline: "Membina Generasi Qur'ani yang Cerdas, Berakhlak Mulia & Berprestasi",
  nomorIzinOperasional: "Kd.10.05/5/PP.00.7/4821/2022",
  pengasuh: "Ustadz Pengasuh TPQ Al-Adzkiyaa'",
  alamat: "Ngujiung, Toyomarto, Kec. Singosari, Kab. Malang, Jawa Timur",
  alamatTPQ: "Ngujiung, Toyomarto, Kec. Singosari, Kab. Malang, Jawa Timur",
  telepon: "0856-0606-4478",
  kontakTPQ: "0856-0606-4478",
  email: "tpqaladzkiyaa@gmail.com",
  jamMasuk: "15:30",
  jamMasukSore: "15:30",
  toleransiMenit: 15,
  toleransiKeterlambatanMenit: 15,
  jamPulang: "17:30",
  jamPulangSore: "17:30",
  jamMasukMalam: "18:30",
  jamPulangMalam: "20:00",
  geofenceLat: -7.8924,
  geofenceLng: 112.6651,
  geofenceRadiusMeter: 150,
  centerLatitude: -7.8924,
  centerLongitude: 112.6651,
  radiusMeters: 150,
  gpsLatitude: -7.8924,
  gpsLongitude: 112.6651,
  gpsRadiusMeter: 150,
  enableVoiceAnnouncer: true,
  voiceAnnouncerEnabled: true,
  voiceSpeed: 1.0,
  voicePitch: 1.0,
  soundChimeEnabled: true,
  greetingCustomMasuk: "Alhamdulillah! Ananda [Nama] dari kelas [Kelas] tercatat hadir masuk jam [Waktu]. Semangat mengaji!",
  greetingCustomPulang: "Alhamdulillah! Ananda [Nama] tercatat hadir pulang jam [Waktu]. Hati-hati di jalan!",
  dailyRollingQRSecret: "ADZKIYAA_TOKEN_KEY_2026",
};

export const INITIAL_ADMINS: AdminUser[] = [
  {
    id: "admin-tpqaa",
    username: "tpqaa",
    nama: "Admin TPQ Al-Adzkiyaa'",
    email: "admin@tpq-aladzkiyaa.sch.id",
    role: "super_admin",
    password: "2016",
    status: "aktif",
    lastLogin: "2026-08-26 14:00",
  }
];

// Clean empty starter lists (No dummy data)
export const INITIAL_GURU: Guru[] = [];

export const INITIAL_SANTRI: Santri[] = [];

export const INITIAL_PENGAJUAN_IZIN: PengajuanIzin[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "notif-welcome",
    judul: "Selamat Datang di TPQ Al-Adzkiyaa'",
    pesan: "Aplikasi Presensi Digital TPQ Al-Adzkiyaa' siap digunakan. Silakan daftarkan data Santri dan Guru.",
    tipe: "info",
    timestamp: "2026-08-26 08:00",
    read: false,
  }
];

export function generateInitialPresensi(): PresensiRecord[] {
  return [];
}
