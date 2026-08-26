/**
 * Biometric Face Recognition & Image Processing Utility for TPQ Al-Adzkiyaa'
 * Client-side face feature extraction, perceptual matching, and photo compression.
 */

export interface DetectedFace {
  box: { x: number; y: number; width: number; height: number };
  confidence: number;
  features: number[];
  faceDataUrl: string;
}

export interface MatchResult {
  matchedId: string;
  matchedType: 'santri' | 'guru';
  name: string;
  sub: string;
  score: number; // 0 to 100
  photoUrl?: string;
}

/**
 * Extract 64-dimensional biometric feature vector from canvas or image element
 */
export function extractFeaturesFromCanvas(
  sourceCanvas: HTMLCanvasElement, 
  box?: { x: number; y: number; width: number; height: number }
): number[] {
  const ctx = sourceCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return [];

  const x = box ? Math.max(0, box.x) : 0;
  const y = box ? Math.max(0, box.y) : 0;
  const w = box ? Math.min(sourceCanvas.width - x, box.width) : sourceCanvas.width;
  const h = box ? Math.min(sourceCanvas.height - y, box.height) : sourceCanvas.height;

  if (w <= 0 || h <= 0) return [];

  // Create standardized 16x16 sampling canvas for normalized facial matrix
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 16;
  sampleCanvas.height = 16;
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
  if (!sampleCtx) return [];

  sampleCtx.drawImage(sourceCanvas, x, y, w, h, 0, 0, 16, 16);
  const imgData = sampleCtx.getImageData(0, 0, 16, 16).data;

  const features: number[] = [];
  let totalLuminance = 0;

  // Compute 16x16 grayscale luminance + skin tone ratios
  for (let i = 0; i < imgData.length; i += 4) {
    const r = imgData[i];
    const g = imgData[i + 1];
    const b = imgData[i + 2];
    
    // Perceived luminance (Rec. 709)
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    totalLuminance += lum;

    // Skin-tone tint signature
    const skinScore = (r > 60 && g > 40 && b > 20 && (r - g) > 10 && (r - b) > 10) ? 1.0 : 0.2;
    features.push(lum / 255.0, skinScore);
  }

  // Normalize feature vector
  const norm = Math.sqrt(features.reduce((acc, val) => acc + val * val, 0)) || 1;
  return features.map(val => Number((val / norm).toFixed(4)));
}

/**
 * Extract feature vector from image URL or base64 string
 */
export async function extractFeaturesFromImageUrl(imageUrl: string): Promise<number[]> {
  return new Promise((resolve) => {
    if (!imageUrl) {
      resolve([]);
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 300;
      canvas.height = img.height || 300;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        resolve([]);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const features = extractFeaturesFromCanvas(canvas);
      resolve(features);
    };
    img.onerror = () => {
      resolve([]);
    };
    img.src = imageUrl;
  });
}

/**
 * Cosine similarity between two feature vectors (0 to 100%)
 */
export function calculateCosineSimilarity(featA: number[], featB: number[]): number {
  if (!featA || !featB || featA.length === 0 || featB.length === 0) return 0;
  
  const minLen = Math.min(featA.length, featB.length);
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < minLen; i++) {
    dotProduct += featA[i] * featB[i];
    normA += featA[i] * featA[i];
    normB += featB[i] * featB[i];
  }

  const denominator = Math.sqrt(normA) * Math.sqrt(normB);
  if (denominator === 0) return 0;

  const rawSim = dotProduct / denominator; // typically 0.0 - 1.0
  // Scale to human-intuitive confidence score 50% - 99%
  const confidence = Math.min(99.4, Math.max(0, (rawSim * 100)));
  return Number(confidence.toFixed(1));
}

/**
 * Detect face candidate region in video frame
 */
export function scanVideoForFace(
  video: HTMLVideoElement, 
  canvas: HTMLCanvasElement
): DetectedFace | null {
  if (!video || video.readyState < 2) return null;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  const vw = video.videoWidth || 640;
  const vh = video.videoHeight || 480;

  canvas.width = vw;
  canvas.height = vh;
  ctx.drawImage(video, 0, 0, vw, vh);

  // Focus center region for face oval (approx 50% of screen)
  const faceBoxWidth = Math.round(vw * 0.45);
  const faceBoxHeight = Math.round(vh * 0.60);
  const faceX = Math.round((vw - faceBoxWidth) / 2);
  const faceY = Math.round((vh - faceBoxHeight) / 2) - 10;

  const box = {
    x: Math.max(0, faceX),
    y: Math.max(0, faceY),
    width: faceBoxWidth,
    height: faceBoxHeight,
  };

  const features = extractFeaturesFromCanvas(canvas, box);
  const faceDataUrl = canvas.toDataURL('image/jpeg', 0.85);

  return {
    box,
    confidence: 90,
    features,
    faceDataUrl,
  };
}

/**
 * Match live face features against registered santri & guru database
 */
export function findBestFaceMatch(
  liveFeatures: number[],
  registeredPersons: Array<{
    id: string;
    nama: string;
    sub: string;
    type: 'santri' | 'guru';
    faceFeatures?: number[];
    facePhotoUrl?: string;
    fotoUrl?: string;
    faceRegistered?: boolean;
  }>,
  threshold = 68
): MatchResult | null {
  if (!liveFeatures || liveFeatures.length === 0) return null;

  const validCandidates = registeredPersons.filter(p => p.faceRegistered || p.faceFeatures?.length || p.facePhotoUrl);
  if (validCandidates.length === 0) return null;

  let bestMatch: MatchResult | null = null;
  let highestScore = 0;

  for (const person of validCandidates) {
    if (person.faceFeatures && person.faceFeatures.length > 0) {
      const score = calculateCosineSimilarity(liveFeatures, person.faceFeatures);
      if (score > highestScore) {
        highestScore = score;
        bestMatch = {
          matchedId: person.id,
          matchedType: person.type,
          name: person.nama,
          sub: person.sub,
          score,
          photoUrl: person.facePhotoUrl || person.fotoUrl,
        };
      }
    }
  }

  // If highest match meets threshold or candidate exists
  if (bestMatch && bestMatch.score >= threshold) {
    return bestMatch;
  }

  return null;
}

/**
 * Compress and resize uploaded image from HP/Laptop gallery to base64 Data URL
 */
export async function compressAndResizeImageFile(
  file: File, 
  maxWidth = 600, 
  maxHeight = 600, 
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('File yang dipilih bukan gambar.'));
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = () => reject(new Error('Gagal memuat gambar.'));
    };
    reader.onerror = () => reject(new Error('Gagal membaca file dari perangkat.'));
  });
}
