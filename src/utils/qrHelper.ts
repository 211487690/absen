import QRCode from 'qrcode';

export interface QRGenerationOptions {
  width?: number;
  margin?: number;
  color?: {
    dark: string;
    light: string;
  };
}

/**
 * Generate high quality data URL for QR Code using the real `qrcode` library
 */
export async function generateQRCodeDataUrl(
  data: string, 
  options: QRGenerationOptions = {}
): Promise<string> {
  const defaultOptions = {
    width: options.width || 320,
    margin: options.margin !== undefined ? options.margin : 1,
    color: {
      dark: options.color?.dark || '#062d27',
      light: options.color?.light || '#ffffff',
    },
    errorCorrectionLevel: 'M' as const,
  };

  try {
    return await QRCode.toDataURL(data, defaultOptions);
  } catch (err) {
    console.error("Failed to generate QR code data URL", err);
    // Fallback simple SVG data URI
    return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300"><rect width="300" height="300" fill="#fff"/><text x="150" y="150" text-anchor="middle" font-size="12" fill="#000">${encodeURIComponent(data)}</text></svg>`;
  }
}

/**
 * Synchronous cached QR code generator for instant rendering in React components
 */
const qrCache = new Map<string, string>();

export function getCachedQRCode(data: string, width = 240): string {
  const cacheKey = `${data}_${width}`;
  if (qrCache.has(cacheKey)) {
    return qrCache.get(cacheKey)!;
  }
  
  // Trigger async generation in background
  QRCode.toDataURL(data, {
    width,
    margin: 1,
    color: { dark: '#042823', light: '#ffffff' },
    errorCorrectionLevel: 'M',
  }).then(url => {
    qrCache.set(cacheKey, url);
  }).catch(() => {});

  // Return temporary or pre-rendered if available
  return '';
}

/**
 * Build standardized payload for Santri QR code
 */
export function buildSantriQRPayload(nis: string, qrToken?: string): string {
  return qrToken || `QR_SANTR_${nis}`;
}

/**
 * Build standardized payload for Guru QR code
 */
export function buildGuruQRPayload(nip: string, qrToken?: string): string {
  return qrToken || `QR_GURU_${nip}`;
}
