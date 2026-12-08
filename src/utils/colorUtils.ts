export interface RgbColor {
  r: number;
  g: number;
  b: number;
}

export interface HslColor {
  h: number;
  s: number;
  l: number;
}

export interface ColorHarmonies {
  base: string;
  complementary: string;
  analogous1: string;
  analogous2: string;
  triadic1: string;
  triadic2: string;
  lighter: string;
  darker: string;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number): string => {
    const clamped = Math.max(0, Math.min(255, Math.round(n)));
    const hex = clamped.toString(16);
    return hex.length === 1 ? `0${hex}` : hex;
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function hexToRgb(hex: string): RgbColor {
  let clean = (hex || '#000000').trim().replace('#', '');
  if (clean.length === 3) {
    clean = clean
      .split('')
      .map((ch) => ch + ch)
      .join('');
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    return { r: 0, g: 0, b: 0 };
  }
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToHsl(r: number, g: number, b: number): HslColor {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const normH = ((h % 360) + 360) % 360;
  const normS = Math.max(0, Math.min(100, s)) / 100;
  const normL = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * normL - 1)) * normS;
  const x = c * (1 - Math.abs(((normH / 60) % 2) - 1));
  const m = normL - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (normH < 60) {
    r = c;
    g = x;
  } else if (normH < 120) {
    r = x;
    g = c;
  } else if (normH < 180) {
    g = c;
    b = x;
  } else if (normH < 240) {
    g = x;
    b = c;
  } else if (normH < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return rgbToHex((r + m) * 255, (g + m) * 255, (b + m) * 255);
}

export function generateHarmonies(hexColor: string): ColorHarmonies {
  const { r, g, b } = hexToRgb(hexColor);
  const { h, s, l } = rgbToHsl(r, g, b);

  return {
    base: hexColor.toUpperCase(),
    complementary: hslToHex(h + 180, s, l),
    analogous1: hslToHex(h - 30, s, l),
    analogous2: hslToHex(h + 30, s, l),
    triadic1: hslToHex(h + 120, s, l),
    triadic2: hslToHex(h + 240, s, l),
    lighter: hslToHex(h, s, Math.min(92, l + 25)),
    darker: hslToHex(h, s, Math.max(12, l - 25)),
  };
}

export function getContrastTextColor(hexColor: string): '#0F172A' | '#FFFFFF' {
  const { r, g, b } = hexToRgb(hexColor);
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 145 ? '#0F172A' : '#FFFFFF';
}

export function getColorDistance(hexA: string, hexB: string): number {
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  return Math.abs(a.r - b.r) + Math.abs(a.g - b.g) + Math.abs(a.b - b.b);
}

/**
 * Arka plan ile ana renk birbirine çok yakınsa (ör. "Ana Renk" arka planı seçildiğinde)
 * logonun kaybolmaması için yüksek kontrastlı görünür vurgu rengi döndürür.
 */
export function getVisibleAccentColor(primaryColor: string, backgroundColor: string): string {
  if (getColorDistance(primaryColor, backgroundColor) < 75) {
    return getContrastTextColor(backgroundColor);
  }
  return primaryColor;
}

/**
 * Çok kelimeli Türkçe isimlerden doğru monogram baş harflerini üretir:
 * "Mert Tasarım" -> "MT", "istanbul" -> "İS"
 */
export function getMonogramInitials(brandName: string): string {
  const trimmed = (brandName || '').trim();
  if (!trimmed) return 'CC';

  const words = trimmed.split(/\s+/).filter(Boolean);
  const raw =
    words.length >= 2 ? `${words[0][0]}${words[1][0]}` : Array.from(words[0]).slice(0, 2).join('');

  return raw.toLocaleUpperCase('tr-TR');
}
