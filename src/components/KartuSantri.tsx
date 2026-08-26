import React, { useState, useEffect } from 'react';
import { Santri, Guru, TPQSettings } from '../types';
import { TPQ_LOGO_SVG_DATA_URI } from '../assets/logo';
import { generateQRCodeDataUrl } from '../utils/qrHelper';
import { Download, ShieldCheck, QrCode } from 'lucide-react';

export type CardOrientation = 'landscape' | 'portrait';

interface KartuSantriProps {
  person: Santri | Guru;
  type: 'santri' | 'guru';
  settings: TPQSettings;
  side?: 'front' | 'back' | 'both';
  orientation?: CardOrientation;
  showActions?: boolean;
}

export const KartuSantri: React.FC<KartuSantriProps> = ({
  person,
  type,
  settings,
  side = 'front',
  orientation = 'landscape',
  showActions = true,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [cardSide, setCardSide] = useState<'front' | 'back'>('front');

  const isSantri = type === 'santri';
  const santri = isSantri ? (person as Santri) : null;
  const guru = !isSantri ? (person as Guru) : null;

  const idCode = isSantri ? santri?.nis : guru?.nip;
  const qrPayload = person.qrCodeToken || (isSantri ? `QR_SANTR_${santri?.nis}` : `QR_GURU_${guru?.nip}`);
  const title = isSantri ? 'KARTU SANTRI' : 'KARTU GURU / USTADZ';
  const subCategory = isSantri ? santri?.kelas : guru?.jabatan;
  const contactNumber = settings.kontakTPQ || settings.telepon || '0856-0606-4478';

  useEffect(() => {
    generateQRCodeDataUrl(qrPayload, {
      width: 280,
      margin: 1,
      color: { dark: '#042823', light: '#ffffff' },
    }).then((url) => {
      setQrDataUrl(url);
    });
  }, [qrPayload]);

  return (
    <div className="flex flex-col items-center gap-2 select-none print:m-0 print:p-0">
      {/* Side View switcher if both sides requested */}
      {side === 'both' && showActions && (
        <div className="flex items-center gap-1 bg-slate-200/80 p-1 rounded-lg text-xs font-semibold print:hidden">
          <button
            onClick={() => setCardSide('front')}
            className={`px-3 py-1 rounded-md transition ${
              cardSide === 'front' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Muka Depan
          </button>
          <button
            onClick={() => setCardSide('back')}
            className={`px-3 py-1 rounded-md transition ${
              cardSide === 'back' ? 'bg-teal-800 text-white shadow-xs' : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            Muka Belakang
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1. LANDSCAPE MODE (Mendatar: 85.6mm x 53.98mm) */}
      {/* ========================================================================= */}
      {orientation === 'landscape' && (
        <div
          className="w-[360px] h-[228px] sm:w-[380px] sm:h-[240px] rounded-2xl shadow-xl border border-teal-800/40 relative overflow-hidden bg-[#062923] text-white flex flex-col justify-between p-3.5 print:shadow-none print:border-teal-900 print:w-[85.6mm] print:h-[53.98mm] print:p-2.5 print:rounded-xl"
          style={{
            boxSizing: 'border-box',
            backgroundImage: `
              radial-gradient(circle at 100% 0%, rgba(20, 184, 166, 0.15) 0%, transparent 50%),
              radial-gradient(circle at 0% 100%, rgba(5, 150, 105, 0.18) 0%, transparent 60%),
              linear-gradient(135deg, #05241e 0%, #0a3d34 50%, #06231d 100%)
            `,
          }}
        >
          {/* Note: Background watermark logo transparan sengaja DIHAPUS sesuai instruksi pengguna */}

          {/* FRONT SIDE (LANDSCAPE) */}
          {(side === 'front' || (side === 'both' && cardSide === 'front')) && (
            <div className="h-full flex flex-col justify-between relative z-10">
              {/* Header with TPQ Logo & Official Heading */}
              <div className="flex items-center justify-between border-b border-teal-500/40 pb-1.5 gap-2">
                <div className="flex items-center space-x-2">
                  <img
                    src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
                    alt="TPQ Logo"
                    className="w-9 h-9 object-contain drop-shadow-md rounded-full bg-white/10 p-0.5"
                  />
                  <div className="leading-tight">
                    <div className="text-[8px] font-bold text-amber-300 tracking-wider uppercase font-['Poppins']">
                      TAMAN PENDIDIKAN AL-QUR'AN
                    </div>
                    <div className="text-[12px] font-extrabold text-white tracking-tight font-['Poppins']">
                      {settings.namaTPQ || "TPQ AL-ADZKIYAA'"}
                    </div>
                    <div className="text-[7.5px] text-teal-200/90 font-medium truncate max-w-[210px]">
                      {settings.alamat || "Ngujiung, Toyomarto, Kec. Singosari, Kab. Malang"}
                    </div>
                  </div>
                </div>

                {/* Badge Kartu Santri / Guru */}
                <div className="text-right">
                  <span className="text-[8px] font-extrabold px-2 py-0.5 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 rounded-md uppercase shadow-xs tracking-wider">
                    {isSantri ? 'KARTU SANTRI' : 'KARTU USTADZ'}
                  </span>
                  <span className="block text-[7px] text-teal-300 font-mono mt-0.5">RESMI TPQ</span>
                </div>
              </div>

              {/* Main Body */}
              <div className="grid grid-cols-12 gap-2 my-auto items-center">
                {/* Left Photo 3x4 */}
                <div className="col-span-3 flex flex-col items-center">
                  <div className="w-[62px] h-[78px] rounded-lg p-0.5 bg-gradient-to-b from-amber-300 via-teal-400 to-emerald-600 shadow-md">
                    <div className="w-full h-full bg-slate-900 rounded-[6px] overflow-hidden relative">
                      {person.fotoUrl ? (
                        <img
                          src={person.fotoUrl}
                          alt={person.nama}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-teal-950 flex flex-col items-center justify-center text-teal-400 text-[9px] font-bold text-center p-1">
                          <div className="w-6 h-6 rounded-full bg-teal-800 mb-1 flex items-center justify-center text-teal-200">
                            {person.nama.charAt(0)}
                          </div>
                          <span>FOTO 3x4</span>
                        </div>
                      )}
                      <div className="absolute bottom-0 inset-x-0 bg-emerald-600/90 text-[7px] text-center text-white font-bold py-0.2">
                        AKTIF
                      </div>
                    </div>
                  </div>
                </div>

                {/* Center Details */}
                <div className="col-span-6 space-y-0.5 text-left text-[9px] pl-1 font-['Poppins']">
                  <div className="flex">
                    <span className="w-12 text-teal-300/90 text-[8px] shrink-0">{isSantri ? 'NIS' : 'NIP'}</span>
                    <span className="text-white font-mono font-bold">: {idCode}</span>
                  </div>
                  <div className="flex">
                    <span className="w-12 text-teal-300/90 text-[8px] shrink-0">Nama</span>
                    <span className="text-amber-200 font-bold truncate max-w-[125px]">: {person.nama}</span>
                  </div>
                  <div className="flex">
                    <span className="w-12 text-teal-300/90 text-[8px] shrink-0">{isSantri ? 'Kelas' : 'Jabatan'}</span>
                    <span className="text-emerald-300 font-semibold">: {subCategory}</span>
                  </div>
                  {isSantri && santri?.namaWali && (
                    <div className="flex">
                      <span className="w-12 text-teal-300/90 text-[8px] shrink-0">Wali</span>
                      <span className="text-slate-200 truncate max-w-[125px]">: {santri.namaWali}</span>
                    </div>
                  )}
                  {person.alamat && (
                    <div className="flex">
                      <span className="w-12 text-teal-300/90 text-[8px] shrink-0">Alamat</span>
                      <span className="text-slate-200 truncate max-w-[125px]">: {person.alamat}</span>
                    </div>
                  )}
                </div>

                {/* Right Real Scannable QR Code */}
                <div className="col-span-3 flex flex-col items-center justify-center">
                  <div className="bg-white p-1 rounded-xl shadow-lg border border-teal-300/40">
                    {qrDataUrl ? (
                      <img
                        src={qrDataUrl}
                        alt={`QR Code ${person.nama}`}
                        className="w-[66px] h-[66px] object-contain rounded-md"
                      />
                    ) : (
                      <div className="w-[66px] h-[66px] bg-slate-100 flex items-center justify-center">
                        <QrCode className="w-8 h-8 text-teal-800 animate-spin" />
                      </div>
                    )}
                  </div>
                  <span className="text-[7.5px] font-mono text-teal-200 font-bold mt-1 tracking-tight">
                    SCAN ABSEN
                  </span>
                </div>
              </div>

              {/* Footer with Security Gold Bar & Issue Date */}
              <div className="pt-1 border-t border-teal-600/30 flex items-center justify-between text-[7px] text-teal-300/90">
                <div className="flex items-center space-x-1">
                  <ShieldCheck className="w-2.5 h-2.5 text-amber-400" />
                  <span>Kartu Resmi Digital Terverifikasi</span>
                </div>
                <div className="font-mono text-[7px] text-teal-200">
                  Malang, {new Date().getFullYear()}
                </div>
              </div>
            </div>
          )}

          {/* BACK SIDE (LANDSCAPE) */}
          {(side === 'back' || (side === 'both' && cardSide === 'back')) && (
            <div className="h-full flex flex-col justify-between relative z-10 text-[8.5px] text-slate-200 font-['Poppins']">
              <div className="border-b border-teal-500/40 pb-1 flex items-center justify-between">
                <span className="font-bold text-amber-300 uppercase tracking-wide text-[9px]">
                  TATA TERTIB & KETENTUAN KARTU SANTRI
                </span>
                <span className="text-[7.5px] font-mono text-teal-300">TPQ AL-ADZKIYAA'</span>
              </div>

              <ol className="list-decimal list-inside space-y-1 text-[8px] leading-snug text-slate-100 my-auto">
                <li>Kartu ini adalah identitas resmi {isSantri ? 'Santri' : 'Ustadz'} TPQ Al-Adzkiyaa'.</li>
                <li>Wajib dibawa setiap hari saat kegiatan mengaji untuk scan presensi digital.</li>
                <li>Dilarang mencoret, merusak, atau meminjamkan kartu ke pihak lain.</li>
                <li>Jika kartu hilang/rusak, segera lapor ke bagian Administrasi TPQ.</li>
                <li>Hadir tepat waktu sebelum pukul {settings.jamMasukSore || '15:30'} WIB.</li>
              </ol>

              <div className="border-t border-teal-600/30 pt-1 flex items-center justify-between">
                <div>
                  <p className="text-[7px] text-teal-200">Pengasuh / Kepala TPQ:</p>
                  <p className="font-bold text-[8px] text-white underline mt-0.5">
                    {settings.pengasuh || "K.H. Fauzan Al-Hafidz"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[6.5px] text-teal-300 font-mono">KONTAK TPQ: {contactNumber}</p>
                  <p className="text-[6.5px] text-emerald-300 font-semibold">Generasi Qur'ani Berakhlak Mulia</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. PORTRAIT MODE (Tegak: 53.98mm x 85.6mm) */}
      {/* ========================================================================= */}
      {orientation === 'portrait' && (
        <div
          className="w-[230px] h-[360px] sm:w-[240px] sm:h-[380px] rounded-2xl shadow-xl border border-teal-800/40 relative overflow-hidden bg-[#062923] text-white flex flex-col justify-between p-3 print:shadow-none print:border-teal-900 print:w-[53.98mm] print:h-[85.6mm] print:p-2 print:rounded-xl"
          style={{
            boxSizing: 'border-box',
            backgroundImage: `
              radial-gradient(circle at 50% 0%, rgba(20, 184, 166, 0.2) 0%, transparent 60%),
              radial-gradient(circle at 50% 100%, rgba(5, 150, 105, 0.2) 0%, transparent 70%),
              linear-gradient(180deg, #05241e 0%, #0a3d34 50%, #06231d 100%)
            `,
          }}
        >
          {/* Note: Background watermark logo transparan sengaja DIHAPUS sesuai instruksi pengguna */}

          {/* FRONT SIDE (PORTRAIT) */}
          {(side === 'front' || (side === 'both' && cardSide === 'front')) && (
            <div className="h-full flex flex-col justify-between items-center text-center relative z-10">
              {/* Top Header */}
              <div className="w-full flex flex-col items-center border-b border-teal-500/40 pb-1.5">
                <div className="flex items-center gap-1.5 mb-1">
                  <img
                    src={settings.logoUrl || TPQ_LOGO_SVG_DATA_URI}
                    alt="TPQ Logo"
                    className="w-7 h-7 object-contain drop-shadow-md rounded-full bg-white/10 p-0.5"
                  />
                  <div className="text-left">
                    <div className="text-[7px] font-bold text-amber-300 uppercase leading-none">
                      TPQ AL-ADZKIYAA'
                    </div>
                    <div className="text-[6.5px] text-teal-200 font-medium leading-tight truncate max-w-[140px]">
                      Toyomarto, Singosari Malang
                    </div>
                  </div>
                </div>
                <div className="w-full flex items-center justify-between px-1">
                  <span className="text-[7px] font-mono text-teal-300">ID: {idCode}</span>
                  <span className="text-[7.5px] font-extrabold px-2 py-0.2 bg-gradient-to-r from-amber-400 to-amber-500 text-slate-950 rounded-md uppercase">
                    {isSantri ? 'KARTU SANTRI' : 'KARTU USTADZ'}
                  </span>
                </div>
              </div>

              {/* Photo & Identity Section */}
              <div className="flex flex-col items-center my-auto space-y-1.5 w-full">
                {/* Photo 3x4 */}
                <div className="w-[58px] h-[72px] rounded-lg p-0.5 bg-gradient-to-b from-amber-300 via-teal-400 to-emerald-600 shadow-md">
                  <div className="w-full h-full bg-slate-900 rounded-[6px] overflow-hidden relative">
                    {person.fotoUrl ? (
                      <img
                        src={person.fotoUrl}
                        alt={person.nama}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-teal-950 flex flex-col items-center justify-center text-teal-400 text-[8px] font-bold text-center p-1">
                        <div className="w-5 h-5 rounded-full bg-teal-800 mb-0.5 flex items-center justify-center text-teal-200 text-[9px]">
                          {person.nama.charAt(0)}
                        </div>
                        <span>FOTO</span>
                      </div>
                    )}
                    <div className="absolute bottom-0 inset-x-0 bg-emerald-600/90 text-[6.5px] text-center text-white font-bold py-0.2">
                      AKTIF
                    </div>
                  </div>
                </div>

                {/* Name & Class info */}
                <div className="w-full px-1">
                  <h4 className="text-[11px] font-bold text-amber-200 truncate font-['Poppins']">
                    {person.nama}
                  </h4>
                  <div className="inline-block mt-0.5 px-2 py-0.2 bg-teal-900/80 border border-teal-500/40 rounded-full text-[8px] text-emerald-300 font-semibold">
                    {subCategory}
                  </div>
                  {isSantri && santri?.namaWali && (
                    <p className="text-[7.5px] text-slate-300 truncate mt-0.5">
                      Wali: {santri.namaWali}
                    </p>
                  )}
                </div>

                {/* Real Scannable QR Code */}
                <div className="bg-white p-1 rounded-xl shadow-lg border border-teal-300/40 mt-0.5">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR Code ${person.nama}`}
                      className="w-[62px] h-[62px] object-contain rounded-md"
                    />
                  ) : (
                    <div className="w-[62px] h-[62px] bg-slate-100 flex items-center justify-center">
                      <QrCode className="w-6 h-6 text-teal-800 animate-spin" />
                    </div>
                  )}
                </div>
                <span className="text-[7px] font-mono text-teal-200 font-bold tracking-tight">
                  SCAN PRESENSI DIGITAL
                </span>
              </div>

              {/* Portrait Footer */}
              <div className="w-full pt-1 border-t border-teal-600/30 flex items-center justify-between text-[6.5px] text-teal-300/90 px-1">
                <div className="flex items-center space-x-0.5">
                  <ShieldCheck className="w-2 h-2 text-amber-400" />
                  <span>Resmi TPQ</span>
                </div>
                <div className="font-mono text-teal-200">
                  {new Date().getFullYear()}
                </div>
              </div>
            </div>
          )}

          {/* BACK SIDE (PORTRAIT) */}
          {(side === 'back' || (side === 'both' && cardSide === 'back')) && (
            <div className="h-full flex flex-col justify-between relative z-10 text-[8px] text-slate-200 font-['Poppins'] text-left">
              <div className="border-b border-teal-500/40 pb-1 text-center">
                <span className="font-bold text-amber-300 uppercase tracking-wide text-[8.5px] block">
                  TATA TERTIB KARTU SANTRI
                </span>
                <span className="text-[7px] font-mono text-teal-300">TPQ AL-ADZKIYAA' SINGOSARI</span>
              </div>

              <ol className="list-decimal list-inside space-y-1.5 text-[7.5px] leading-snug text-slate-100 my-auto px-0.5">
                <li>Kartu ini adalah identitas resmi {isSantri ? 'Santri' : 'Ustadz'} TPQ Al-Adzkiyaa'.</li>
                <li>Wajib dibawa setiap hari saat kegiatan mengaji untuk scan presensi digital.</li>
                <li>Dilarang mencoret atau merusak kartu.</li>
                <li>Jika kartu hilang, segera lapor ke admin.</li>
                <li>Hadir tepat waktu jam {settings.jamMasukSore || '15:30'} WIB.</li>
              </ol>

              <div className="border-t border-teal-600/30 pt-1 text-center space-y-0.5">
                <p className="text-[6.5px] text-teal-200">Pengasuh TPQ Al-Adzkiyaa':</p>
                <p className="font-bold text-[7.5px] text-white underline">
                  {settings.pengasuh || "K.H. Fauzan Al-Hafidz"}
                </p>
                <p className="text-[6px] text-teal-300 font-mono">WA: {contactNumber}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Action Buttons (Download / Print) */}
      {showActions && (
        <div className="flex items-center gap-2 mt-1 print:hidden">
          {qrDataUrl && (
            <a
              href={qrDataUrl}
              download={`QR_${idCode}_${person.nama.replace(/\s+/g, '_')}.png`}
              className="px-2.5 py-1 bg-white hover:bg-teal-50 border border-slate-300 hover:border-teal-500 rounded-lg text-[11px] font-semibold text-teal-800 flex items-center gap-1 shadow-2xs transition"
              title="Download QR Code Real"
            >
              <Download className="w-3 h-3 text-teal-700" />
              <span>Unduh QR</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
};
