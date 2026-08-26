export type Role = 'super_admin' | 'admin_tpq' | 'ustadz_staff' | 'wali_santri' | 'superadmin' | 'admin' | 'guru' | 'operator';
export type AdminRole = Role;

export type Gender = 'L' | 'P';

export type KelasJilid = 
  | 'Jilid 1'
  | 'Jilid 2'
  | 'Jilid 3'
  | 'Jilid 4'
  | 'Jilid 5'
  | 'Jilid 6'
  | "Al-Qur'an"
  | 'Tahfidz';

export type JabatanGuru = 
  | 'Kepala TPQ'
  | 'Wakil Kepala'
  | 'Ustadz Pengajar'
  | 'Ustadzah Pengajar'
  | 'Koordinator Tahfidz'
  | 'Tata Usaha / Admin';

export type StatusPresensi = 'hadir' | 'terlambat' | 'izin' | 'sakit' | 'alpha';

export type MetodePresensi = 'qr_scan' | 'face_recognition' | 'gps_selfie' | 'manual' | 'kiosk' | 'face';

export type TipePresensi = 'masuk' | 'pulang';

export interface Santri {
  id: string;
  nis: string;
  nama: string;
  gender: Gender;
  kelas: KelasJilid;
  namaWali: string;
  kontakWali: string;
  alamat: string;
  tanggalLahir: string;
  username?: string;
  password?: string;
  fotoUrl?: string;
  qrCodeToken: string;
  faceRegistered: boolean;
  facePhotoUrl?: string;
  facePhotos?: string[];
  faceFeatures?: number[];
  statusAktif: boolean;
  catatan?: string;
  createdAt: string;
}

export interface Guru {
  id: string;
  nip: string;
  nama: string;
  gender: Gender;
  jabatan: JabatanGuru;
  kontak: string;
  email: string;
  alamat: string;
  waktuMengajar: string; // e.g. "Sore (15:30 - 17:30)"
  username?: string;
  password?: string;
  fotoUrl?: string;
  qrCodeToken: string;
  faceRegistered: boolean;
  facePhotoUrl?: string;
  facePhotos?: string[];
  faceFeatures?: number[];
  statusAktif: boolean;
  createdAt: string;
}

export interface PresensiRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  targetId: string; // Santri or Guru ID
  targetType: 'santri' | 'guru';
  targetNama: string;
  targetSub: string; // Kelas for santri, Jabatan for guru
  targetFotoUrl?: string;
  tipe: TipePresensi;
  waktu: string; // HH:mm:ss
  status: StatusPresensi;
  metode: MetodePresensi;
  keterangan?: string;
  lat?: number;
  lng?: number;
  jarakMeter?: number;
  validLocation?: boolean;
  fotoBukti?: string;
  timestamp: number;
}

export interface PengajuanIzin {
  id: string;
  targetId: string;
  targetType: 'santri' | 'guru';
  targetNama: string;
  targetKelasOrJabatan: string;
  tanggalMulai: string;
  tanggalSelesai: string;
  jenis: 'izin' | 'sakit' | 'cuti';
  alasan: string;
  dokumenBuktiUrl?: string;
  status: 'pending' | 'disetujui' | 'ditolak';
  tanggalDiajukan: string;
  catatanAdmin?: string;
}

export interface AdminUser {
  id: string;
  username: string;
  nama: string;
  email: string;
  role: Role;
  avatarUrl?: string;
  fotoUrl?: string;
  password?: string;
  status?: 'aktif' | 'nonaktif';
  statusAktif?: boolean;
  lastLogin?: string;
  createdAt?: string;
}

export interface TPQSettings {
  namaTPQ: string;
  tagline?: string;
  logoUrl?: string;
  nomorIzinOperasional?: string;
  pengasuh?: string;
  alamat?: string;
  alamatTPQ?: string;
  kontakTPQ?: string;
  telepon?: string;
  email?: string;
  jamMasuk?: string;
  jamMasukSore?: string;
  toleransiMenit?: number;
  toleransiKeterlambatanMenit?: number;
  jamPulang?: string;
  jamPulangSore?: string;
  jamMasukMalam?: string;
  jamPulangMalam?: string;
  geofenceLat?: number;
  geofenceLng?: number;
  geofenceRadiusMeter?: number;
  centerLatitude?: number;
  centerLongitude?: number;
  radiusMeters?: number;
  gpsLatitude?: number;
  gpsLongitude?: number;
  gpsRadiusMeter?: number;
  enableVoiceAnnouncer?: boolean;
  voiceAnnouncerEnabled?: boolean;
  voiceSpeed: number;
  voicePitch: number;
  soundChimeEnabled?: boolean;
  greetingCustomMasuk?: string;
  greetingCustomPulang?: string;
  dailyRollingQRSecret?: string;
}

export interface NotificationItem {
  id: string;
  judul: string;
  pesan: string;
  tipe: 'info' | 'success' | 'warning' | 'reminder';
  timestamp: string;
  read: boolean;
}
