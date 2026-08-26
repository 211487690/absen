import React from 'react';

interface TPQLogoProps {
  className?: string;
  size?: number | string;
  showText?: boolean;
}

export const TPQ_LOGO_SVG_DATA_URI = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 500" width="500" height="500">
  <defs>
    <!-- Outer green gradient -->
    <radialGradient id="outerBadgeGrad" cx="50%" cy="40%" r="60%">
      <stop offset="0%" stop-color="#b4f055"/>
      <stop offset="45%" stop-color="#78cf28"/>
      <stop offset="80%" stop-color="#46991b"/>
      <stop offset="100%" stop-color="#256b10"/>
    </radialGradient>

    <!-- Dark green circle ring -->
    <radialGradient id="ringGrad" cx="40%" cy="30%" r="70%">
      <stop offset="0%" stop-color="#0e6044"/>
      <stop offset="60%" stop-color="#094a34"/>
      <stop offset="100%" stop-color="#042c1e"/>
    </radialGradient>

    <!-- Inner vibrant green circle -->
    <radialGradient id="centerGreenGrad" cx="50%" cy="35%" r="65%">
      <stop offset="0%" stop-color="#a3e635"/>
      <stop offset="50%" stop-color="#4ade80"/>
      <stop offset="85%" stop-color="#16a34a"/>
      <stop offset="100%" stop-color="#0e7438"/>
    </radialGradient>

    <!-- Gold gradient for text & stars -->
    <linearGradient id="yellowTextGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="30%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#facc15"/>
    </linearGradient>

    <!-- Drop shadow filter -->
    <filter id="badgeShadow" x="-10%" y="-10%" width="120%" height="120%">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#031e15" flood-opacity="0.6"/>
    </filter>

    <filter id="innerBevel" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000000" flood-opacity="0.4"/>
    </filter>

    <!-- Circular text paths -->
    <path id="textArcTop" d="M 85,250 A 165,165 0 0,1 415,250" fill="none" />
    <path id="textArcBottom" d="M 85,250 A 165,165 0 0,0 415,250" fill="none" />
  </defs>

  <!-- White background circle backing (Clean white instead of dark/black) -->
  <circle cx="250" cy="250" r="248" fill="#ffffff" />

  <!-- 1. Outer 10-Petal Scalloped Dome Islamic Star Badge -->
  <g filter="url(#badgeShadow)">
    <!-- Base Shape Outline -->
    <path d="
      M 250,16
      C 275,35 295,45 325,48
      C 345,50 375,68 390,95
      C 405,120 428,135 448,155
      C 468,175 470,210 465,240
      C 460,270 470,300 455,328
      C 440,355 422,375 400,398
      C 378,420 348,432 322,448
      C 295,465 270,475 250,488
      C 230,475 205,465 178,448
      C 152,432 122,420 100,398
      C 78,375 60,355 45,328
      C 30,300 40,270 35,240
      C 30,210 32,175 52,155
      C 72,135 95,120 110,95
      C 125,68 155,50 175,48
      C 205,45 225,35 250,16
      Z"
      fill="url(#outerBadgeGrad)"
      stroke="#0c432d"
      stroke-width="7"
      stroke-linejoin="round"
    />

    <!-- Inner White Highlight Ring -->
    <path d="
      M 250,28
      C 272,45 290,54 318,57
      C 336,59 363,75 377,99
      C 390,122 411,135 429,153
      C 447,171 449,202 444,229
      C 440,256 449,283 435,308
      C 422,333 406,350 386,371
      C 366,391 339,401 315,416
      C 291,431 268,440 250,452
      C 232,440 209,431 185,416
      C 161,401 134,391 114,371
      C 94,350 78,333 65,308
      C 51,283 60,256 56,229
      C 51,202 53,171 71,153
      C 89,135 110,122 123,99
      C 137,75 164,59 182,57
      C 210,54 228,45 250,28
      Z"
      fill="none"
      stroke="#ffffff"
      stroke-width="4.5"
      stroke-opacity="0.9"
    />
  </g>

  <!-- 2. Outer Circular Ring with Dark Forest Green -->
  <g>
    <!-- Dark ring body -->
    <circle cx="250" cy="250" r="195" fill="url(#ringGrad)" stroke="#ffffff" stroke-width="4" filter="url(#innerBevel)" />
    <circle cx="250" cy="250" r="132" fill="none" stroke="#ffffff" stroke-width="4" />
  </g>

  <!-- 3. Top Text: TAMAN PENDIDIKAN AL-QUR'AN -->
  <text fill="#ffffff" font-family="'Arial Black', 'Montserrat', 'Poppins', sans-serif" font-size="22" font-weight="900" letter-spacing="2.8" filter="url(#innerBevel)">
    <textPath href="#textArcTop" startOffset="50%" text-anchor="middle">
      TAMAN PENDIDIKAN AL-QUR'AN
    </textPath>
  </text>

  <!-- 4. Left & Right Yellow Stars with Dark Stroke -->
  <g fill="#facc15" stroke="#043220" stroke-width="1.8">
    <!-- Left Star (at ~9 o'clock) -->
    <polygon points="98,250 102,238 114,238 104,245 108,257 98,250 88,257 92,245 82,238 94,238" transform="scale(1.2) translate(-17, -42)" />
    <!-- Right Star (at ~3 o'clock) -->
    <polygon points="318,250 322,238 334,238 324,245 328,257 318,250 308,257 312,245 302,238 314,238" transform="scale(1.2) translate(17, -42)" />
  </g>

  <!-- 5. Bottom Text: NGUIJUNG TOYOMARTO SINGOSARI -->
  <text fill="#ffffff" font-family="'Arial Black', 'Montserrat', 'Poppins', sans-serif" font-size="19" font-weight="900" letter-spacing="2.8" filter="url(#innerBevel)">
    <textPath href="#textArcBottom" startOffset="50%" text-anchor="middle">
      NGUJIUNG TOYOMARTO SINGOSARI
    </textPath>
  </text>

  <!-- 6. Inner Green Core Badge -->
  <circle cx="250" cy="250" r="130" fill="url(#centerGreenGrad)" />
  
  <!-- Subtle inner decorative arch -->
  <circle cx="250" cy="250" r="126" fill="none" stroke="#22c55e" stroke-width="2" stroke-opacity="0.6" />

  <!-- 7. Arabic Calligraphy: الأذكياء (Al-Adzkiyaa') -->
  <!-- Top Center Arabic text -->
  <g transform="translate(250, 195)" filter="url(#innerBevel)">
    <!-- Yellow calligraphy with dark green stroke for high clarity -->
    <text 
      x="0" 
      y="0" 
      text-anchor="middle" 
      font-family="'Scheherazade New', 'Amiri', 'Traditional Arabic', 'Arial', serif" 
      font-size="64" 
      font-weight="900" 
      fill="url(#yellowTextGrad)" 
      stroke="#064e3b" 
      stroke-width="4" 
      paint-order="stroke fill"
      direction="rtl"
    >
      الأَذْكِيَاءْ
    </text>
  </g>

  <!-- 8. Stylized Santri Artwork (Boy & Girl Reading Qur'an) -->
  <g id="santri-illustrations" transform="translate(250, 275)">
    
    <!-- LEFT: Santriwati (Girl in White Hijab) -->
    <g transform="translate(-46, -10)">
      <!-- White Hijab Outer Veil -->
      <path 
        d="M 0,-44 C -28,-44 -34,-18 -32,24 C -22,28 -2,28 8,26 C 12,18 10,-8 6,-24 C 4,-38 0,-44 0,-44 Z" 
        fill="#ffffff" 
        stroke="#0c4e3b" 
        stroke-width="3" 
      />
      <!-- Face Silhouette (Green circle) -->
      <circle cx="-10" cy="-14" r="16" fill="#047857" stroke="#064e3b" stroke-width="2" />
      <!-- Hijab inner face opening (white trim) -->
      <path d="M -24,-12 C -24,-26 -4,-28 2,-14 C 4,0 -8,4 -22,2 Z" fill="#ffffff" />
      <circle cx="-10" cy="-12" r="13" fill="#059669" />
    </g>

    <!-- RIGHT: Santriwan (Boy with White Songkok / Peci) -->
    <g transform="translate(46, -10)">
      <!-- White Songkok / Peci -->
      <path d="M -18,-38 L 18,-38 C 21,-38 22,-24 22,-22 L -22,-22 C -22,-24 -21,-38 -18,-38 Z" fill="#ffffff" stroke="#0c4e3b" stroke-width="3" />
      <!-- Green Band on Peci -->
      <rect x="-18" y="-27" width="36" height="5" fill="#059669" />
      <!-- Boy Face Silhouette (Green) -->
      <circle cx="0" cy="-6" r="16" fill="#059669" stroke="#064e3b" stroke-width="2.5" />
      <!-- White Shirt Collar & Shoulder -->
      <path d="M -22,14 C -22,4 -10,6 0,6 C 10,6 22,4 22,14 C 22,24 -22,24 -22,14 Z" fill="#ffffff" stroke="#0c4e3b" stroke-width="3" />
    </g>

    <!-- CENTER & BOTTOM: Open Holy Qur'an & Rehal Stand -->
    <g transform="translate(0, 20)">
      <!-- Wooden Rehal X-Stand (Dark Brown) -->
      <polygon points="-38,32 38,54 28,62 -48,40" fill="#451a03" stroke="#1f0901" stroke-width="2" />
      <polygon points="38,32 -38,54 -28,62 48,40" fill="#78350f" stroke="#1f0901" stroke-width="2" />
      <polygon points="0,42 -18,56 18,56" fill="#290e02" />

      <!-- Open Holy Quran Book (Pages) -->
      <!-- Left Page (Yellowish-Green tint) -->
      <path 
        d="M 0,16 C -18,6 -48,8 -68,18 L -68,-6 C -48,-16 -18,-14 0,-6 Z" 
        fill="#f0fdf4" 
        stroke="#064e3b" 
        stroke-width="3" 
      />
      <!-- Right Page -->
      <path 
        d="M 0,16 C 18,6 48,8 68,18 L 68,-6 C 48,-16 18,-14 0,-6 Z" 
        fill="#f0fdf4" 
        stroke="#064e3b" 
        stroke-width="3" 
      />

      <!-- Quran Spine & Middle Split -->
      <line x1="0" y1="-6" x2="0" y2="16" stroke="#064e3b" stroke-width="3.5" />

      <!-- Green Ayat / Quran Text Lines (Left Page) -->
      <line x1="-58" y1="-2" x2="-12" y2="-7" stroke="#15803d" stroke-width="2" stroke-linecap="round" />
      <line x1="-60" y1="4" x2="-12" y2="-1" stroke="#15803d" stroke-width="2" stroke-linecap="round" />
      <line x1="-58" y1="10" x2="-12" y2="5" stroke="#15803d" stroke-width="2" stroke-linecap="round" />

      <!-- Green Ayat / Quran Text Lines (Right Page) -->
      <line x1="12" y1="-7" x2="58" y2="-2" stroke="#15803d" stroke-width="2" stroke-linecap="round" />
      <line x1="12" y1="-1" x2="60" y2="4" stroke="#15803d" stroke-width="2" stroke-linecap="round" />
      <line x1="12" y1="5" x2="58" y2="10" stroke="#15803d" stroke-width="2" stroke-linecap="round" />
      
      <!-- Red Bookmark Ribbon hanging from center -->
      <path d="M 0,16 Q 6,26 2,36" stroke="#dc2626" stroke-width="2.5" fill="none" stroke-linecap="round" />
    </g>
  </g>
</svg>
`)}`;

// Helper function to dynamically rasterize SVG into pure PNG data URL with transparent background
export function getTPQLogoPngDataUrl(size: number = 400): Promise<string> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(TPQ_LOGO_SVG_DATA_URI);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        try {
          const pngUrl = canvas.toDataURL('image/png');
          resolve(pngUrl);
        } catch {
          resolve(TPQ_LOGO_SVG_DATA_URI);
        }
      } else {
        resolve(TPQ_LOGO_SVG_DATA_URI);
      }
    };
    img.onerror = () => {
      resolve(TPQ_LOGO_SVG_DATA_URI);
    };
    img.src = TPQ_LOGO_SVG_DATA_URI;
  });
}

export const TPQLogo: React.FC<TPQLogoProps> = ({ 
  className = "w-10 h-10", 
  size, 
  showText = false 
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${showText ? '' : 'shrink-0'}`}>
      <img
        src={TPQ_LOGO_SVG_DATA_URI}
        alt="Logo TPQ Al-Adzkiyaa'"
        className={`object-contain transition-transform hover:scale-105 drop-shadow-md ${className}`}
        style={size ? { width: size, height: size } : undefined}
      />
      {showText && (
        <div className="leading-tight">
          <div className="font-extrabold text-slate-900 tracking-tight text-sm font-['Poppins']">
            TPQ AL-ADZKIYAA'
          </div>
          <div className="text-[10px] font-semibold text-teal-700 tracking-wider uppercase">
            Ngujung Toyomarto Singosari
          </div>
        </div>
      )}
    </div>
  );
};
