import { Platform } from 'react-native';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import jpeg from 'jpeg-js';
import { Buffer } from 'buffer';
import { DEFAULT_PALETTE } from '@/types/studio';
import { rgbToHex } from './colorUtils';

interface DecodedImageCache {
  uri: string;
  width: number;
  height: number;
  data: Uint8Array | Uint8ClampedArray;
}

export interface PreparedImageResult {
  uri: string;
  width: number;
  height: number;
  dominantColors: string[];
}

export interface PixelSample {
  r: number;
  g: number;
  b: number;
  hex: string;
}

let cachedBuffer: DecodedImageCache | null = null;

async function readNativeFileBase64(uri: string): Promise<string | null> {
  try {
    const { File } = await import('expo-file-system');
    const file = new File(uri);
    return await file.base64();
  } catch {
    return null;
  }
}

function decodeWebImage(uri: string): Promise<DecodedImageCache | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(null);
      return;
    }

    const img = new window.Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      try {
        const width = img.naturalWidth || img.width;
        const height = img.naturalHeight || img.height;
        if (!width || !height) {
          resolve(null);
          return;
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0);
        const imgData = ctx.getImageData(0, 0, width, height).data;
        resolve({ uri, width, height, data: imgData });
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = uri;
  });
}

/**
 * Görseli SDK 57 ImageManipulator.manipulate API'siyle JPEG formatına optimize eder,
 * piksellerini güvenli şekilde çözer ve baskın paleti çıkarır.
 * Hata durumunda eski önbelleği sıfırlayarak stale veri sızıntısını önler.
 */
export async function prepareAndAnalyzeImage(
  rawUri: string,
  colorCount = 6
): Promise<PreparedImageResult> {
  // Önce eski önbelleği temizle ki okuma başarısız olursa eski fotoğrafın renkleri sızmasın
  cachedBuffer = null;

  let optimizedUri = rawUri;
  let base64FromManipulator: string | undefined;

  const context = ImageManipulator.manipulate(rawUri);
  try {
    const rendered = await context.resize({ width: 600 }).renderAsync();
    const saved = await rendered.saveAsync({
      format: SaveFormat.JPEG,
      compress: 0.85,
      base64: Platform.OS !== 'web',
    });
    optimizedUri = saved.uri;
    base64FromManipulator = saved.base64;
  } catch (err) {
    console.warn('Görsel optimize edilemedi, ham URI denenecek:', err);
  } finally {
    try {
      context.release();
    } catch {
      // ignore release errors on unsupported runtimes
    }
  }

  // UI yükleme göstergesinin (ActivityIndicator) ekrana çizilebilmesi için bir kare bekle
  await new Promise((resolve) => setTimeout(resolve, 16));

  if (Platform.OS === 'web') {
    const decodedWeb = await decodeWebImage(optimizedUri);
    cachedBuffer = decodedWeb;
  } else {
    try {
      const base64Data = base64FromManipulator ?? (await readNativeFileBase64(optimizedUri));
      if (base64Data) {
        const bytes = Buffer.from(base64Data, 'base64');
        const decoded = jpeg.decode(bytes, { useTArray: true, formatAsRGBA: true });
        cachedBuffer = {
          uri: optimizedUri,
          width: decoded.width,
          height: decoded.height,
          data: decoded.data,
        };
      }
    } catch (err) {
      console.warn('Görsel pikselleri çözümlenemedi:', err);
      cachedBuffer = null;
    }
  }

  const dominantColors = cachedBuffer
    ? analyzePixelData(cachedBuffer.data, cachedBuffer.width, cachedBuffer.height, colorCount)
    : [...DEFAULT_PALETTE];

  return {
    uri: optimizedUri,
    width: cachedBuffer?.width ?? 600,
    height: cachedBuffer?.height ?? 450,
    dominantColors,
  };
}

function analyzePixelData(
  data: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  colorCount: number
): string[] {
  const pixelCount = width * height;
  const step = Math.max(1, Math.floor(pixelCount / 5000));
  const buckets: Record<string, { r: number; g: number; b: number; count: number }> = {};

  for (let i = 0; i + 3 < data.length; i += step * 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    if (a < 128) continue;

    const qr = Math.min(255, Math.round(r / 32) * 32);
    const qg = Math.min(255, Math.round(g / 32) * 32);
    const qb = Math.min(255, Math.round(b / 32) * 32);
    const key = `${qr},${qg},${qb}`;

    if (!buckets[key]) {
      buckets[key] = { r: 0, g: 0, b: 0, count: 0 };
    }
    buckets[key].r += r;
    buckets[key].g += g;
    buckets[key].b += b;
    buckets[key].count += 1;
  }

  const sorted = Object.values(buckets).sort((a, b) => b.count - a.count);
  const dominant: string[] = [];

  for (const bucket of sorted) {
    if (dominant.length >= colorCount) break;
    const r = Math.round(bucket.r / bucket.count);
    const g = Math.round(bucket.g / bucket.count);
    const b = Math.round(bucket.b / bucket.count);
    const hex = rgbToHex(r, g, b);

    const isTooSimilar = dominant.some((existing) => {
      const diff =
        Math.abs(parseInt(existing.slice(1, 3), 16) - r) +
        Math.abs(parseInt(existing.slice(3, 5), 16) - g) +
        Math.abs(parseInt(existing.slice(5, 7), 16) - b);
      return diff < 55;
    });

    if (!isTooSimilar) {
      dominant.push(hex);
    }
  }

  // Eğer görsel tek renkse (ör. düz beyaz/siyah ekran görüntüsü), eksik kalan slotları tonlarla tamamla
  let fallbackIdx = 0;
  while (dominant.length < colorCount && fallbackIdx < DEFAULT_PALETTE.length) {
    const candidate = DEFAULT_PALETTE[fallbackIdx++];
    if (!dominant.includes(candidate)) {
      dominant.push(candidate);
    }
  }

  return dominant;
}

/**
 * resizeMode="cover" ile kırpılarak gösterilen görsel üzerindeki dokunma noktasını
 * gerçek görsel koordinatlarına (0..1) hatasız dönüştürür.
 */
export function mapCoverTouchToRelative(
  touchX: number,
  touchY: number,
  boxWidth: number,
  boxHeight: number
): { relX: number; relY: number } {
  if (boxWidth <= 0 || boxHeight <= 0) {
    return { relX: 0.5, relY: 0.5 };
  }

  const imgW = cachedBuffer?.width ?? boxWidth;
  const imgH = cachedBuffer?.height ?? boxHeight;

  const scale = Math.max(boxWidth / imgW, boxHeight / imgH);
  const dispW = imgW * scale;
  const dispH = imgH * scale;
  const offsetX = (boxWidth - dispW) / 2;
  const offsetY = (boxHeight - dispH) / 2;

  const relX = Math.max(0, Math.min(1, (touchX - offsetX) / dispW));
  const relY = Math.max(0, Math.min(1, (touchY - offsetY) / dispH));

  return { relX, relY };
}

export function getPixelColorAt(relativeX: number, relativeY: number): PixelSample | null {
  if (!cachedBuffer) return null;
  const { width, height, data } = cachedBuffer;
  const px = Math.min(width - 1, Math.max(0, Math.floor(relativeX * width)));
  const py = Math.min(height - 1, Math.max(0, Math.floor(relativeY * height)));
  const idx = (py * width + px) * 4;

  const r = data[idx];
  const g = data[idx + 1];
  const b = data[idx + 2];
  return {
    r,
    g,
    b,
    hex: rgbToHex(r, g, b),
  };
}

/**
 * Gerçek piksel yakınlaştırmalı büyüteç (Loupe) için merkez pikselin etrafındaki
 * komşu piksellerin renk matrisini döndürür.
 */
export function getPixelGridAt(
  relativeX: number,
  relativeY: number,
  radius = 3,
  pixelStep = 2
): string[][] | null {
  if (!cachedBuffer) return null;
  const { width, height, data } = cachedBuffer;
  const centerX = Math.min(width - 1, Math.max(0, Math.floor(relativeX * width)));
  const centerY = Math.min(height - 1, Math.max(0, Math.floor(relativeY * height)));

  const rows: string[][] = [];
  for (let dy = -radius; dy <= radius; dy++) {
    const row: string[] = [];
    const py = Math.min(height - 1, Math.max(0, centerY + dy * pixelStep));
    for (let dx = -radius; dx <= radius; dx++) {
      const px = Math.min(width - 1, Math.max(0, centerX + dx * pixelStep));
      const idx = (py * width + px) * 4;
      row.push(rgbToHex(data[idx], data[idx + 1], data[idx + 2]));
    }
    rows.push(row);
  }
  return rows;
}

export function hasDecodedImage(): boolean {
  return cachedBuffer !== null;
}
