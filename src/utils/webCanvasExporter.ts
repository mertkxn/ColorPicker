import { Ionicons } from '@expo/vector-icons';
import {
  CANVAS_SIZE,
  CARD_CANVAS_HEIGHT,
  type CanvasElement,
  type IoniconName,
  type SimpleTemplateType,
  type StudioMode,
} from '@/types/studio';
import {
  getContrastTextColor,
  getMonogramInitials,
  getVisibleAccentColor,
} from './colorUtils';

export interface WebExportPayload {
  studioMode: StudioMode;
  simpleTemplate: SimpleTemplateType;
  brandName: string;
  tagline: string;
  iconName: IoniconName;
  primaryColor: string;
  simpleBgColor: string;
  advancedBg: string;
  advancedElements: CanvasElement[];
}

function getIoniconGlyph(name: IoniconName): string {
  const glyphMap = (Ionicons as unknown as { glyphMap?: Record<string, number> }).glyphMap;
  const codePoint = glyphMap?.[name];
  return typeof codePoint === 'number' ? String.fromCodePoint(codePoint) : '✦';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function renderDesignToWebCanvas(payload: WebExportPayload): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;

  const scale = 3.2; // 320 * 3.2 = 1024px yüksek çözünürlüklü PNG çıktısı
  const baseWidth = CANVAS_SIZE;
  const baseHeight =
    payload.studioMode === 'simple' && payload.simpleTemplate === 'card'
      ? CARD_CANVAS_HEIGHT
      : CANVAS_SIZE;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(baseWidth * scale);
  canvas.height = Math.round(baseHeight * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.scale(scale, scale);

  if (payload.studioMode === 'simple') {
    const bg = payload.simpleBgColor;
    const accent = getVisibleAccentColor(payload.primaryColor, bg);
    const textColor = getContrastTextColor(bg);

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, baseWidth, baseHeight);

    if (payload.simpleTemplate === 'monogram') {
      const initials = getMonogramInitials(payload.brandName);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      drawRoundedRect(ctx, 110, 56, 100, 100, 28);
      ctx.stroke();

      ctx.fillStyle = accent;
      drawRoundedRect(ctx, 118, 64, 84, 84, 20);
      ctx.fill();

      ctx.fillStyle = getContrastTextColor(accent);
      ctx.font = '900 38px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(initials, 160, 108);

      ctx.fillStyle = textColor;
      ctx.font = '900 24px system-ui, -apple-system, sans-serif';
      ctx.fillText(payload.brandName || 'MARKA ADI', 160, 194);

      if (payload.tagline) {
        ctx.globalAlpha = 0.72;
        ctx.font = '600 12px system-ui, -apple-system, sans-serif';
        ctx.fillText(payload.tagline.toLocaleUpperCase('tr-TR'), 160, 222);
        ctx.globalAlpha = 1;
      }
    } else if (payload.simpleTemplate === 'badge') {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(160, 160, 108, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(160, 160, 96, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = accent;
      ctx.font = '40px Ionicons, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getIoniconGlyph(payload.iconName), 160, 118);

      ctx.font = '900 16px system-ui, -apple-system, sans-serif';
      ctx.fillText(payload.brandName || 'ORİJİNAL', 160, 162);

      ctx.fillRect(135, 180, 50, 2);

      ctx.font = '700 10px system-ui, -apple-system, sans-serif';
      ctx.fillText((payload.tagline || 'EST. 2026').toLocaleUpperCase('tr-TR'), 160, 198);
    } else if (payload.simpleTemplate === 'card') {
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, baseWidth, 8);

      drawRoundedRect(ctx, 20, 56, 54, 54, 16);
      ctx.fill();

      ctx.fillStyle = getContrastTextColor(accent);
      ctx.font = '28px Ionicons, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getIoniconGlyph(payload.iconName), 47, 83);

      ctx.fillStyle = textColor;
      ctx.textAlign = 'left';
      ctx.font = '800 18px system-ui, -apple-system, sans-serif';
      ctx.fillText(payload.brandName || 'ŞİRKET ADI', 90, 74);

      ctx.globalAlpha = 0.72;
      ctx.font = '500 12px system-ui, -apple-system, sans-serif';
      ctx.fillText(payload.tagline || 'Yaratıcı Tasarım & Stüdyo', 90, 96);

      ctx.globalAlpha = 0.5;
      ctx.textAlign = 'right';
      ctx.font = '700 10px system-ui, -apple-system, sans-serif';
      ctx.fillText(`PALET: ${payload.primaryColor}`, baseWidth - 20, baseHeight - 20);
      ctx.globalAlpha = 1;
    } else {
      // minimal
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.14;
      ctx.beginPath();
      ctx.arc(160, 114, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      ctx.font = '52px Ionicons, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(getIoniconGlyph(payload.iconName), 160, 114);

      ctx.fillStyle = textColor;
      ctx.font = '900 24px system-ui, -apple-system, sans-serif';
      ctx.fillText(payload.brandName || 'MARKA ADI', 160, 198);

      if (payload.tagline) {
        ctx.globalAlpha = 0.72;
        ctx.font = '600 12px system-ui, -apple-system, sans-serif';
        ctx.fillText(payload.tagline.toLocaleUpperCase('tr-TR'), 160, 224);
        ctx.globalAlpha = 1;
      }
    }
  } else {
    // Advanced canvas
    ctx.fillStyle = payload.advancedBg;
    ctx.fillRect(0, 0, baseWidth, baseHeight);

    for (const el of payload.advancedElements) {
      const pad = 6;
      const drawX = el.x + pad;
      const drawY = el.y + pad;

      ctx.fillStyle = el.color;
      if (el.type === 'circle') {
        ctx.beginPath();
        ctx.arc(drawX + el.size / 2, drawY + el.size / 2, el.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (el.type === 'square') {
        drawRoundedRect(ctx, drawX, drawY, el.size, el.size, el.rounded ? 16 : 0);
        ctx.fill();
      } else if (el.type === 'line') {
        drawRoundedRect(ctx, drawX, drawY, el.size * 2, 4, 2);
        ctx.fill();
      } else if (el.type === 'icon') {
        ctx.font = `${el.size}px Ionicons, system-ui, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(getIoniconGlyph(el.name ?? 'cube'), drawX, drawY);
      } else if (el.type === 'text') {
        ctx.font = `${el.bold ? '800' : '500'} ${el.size}px system-ui, -apple-system, sans-serif`;
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText(el.content ?? '', drawX, drawY);
      }
    }
  }

  return canvas;
}

export async function downloadDesignOnWeb(payload: WebExportPayload): Promise<boolean> {
  const canvas = renderDesignToWebCanvas(payload);
  if (!canvas || typeof document === 'undefined') return false;

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `colorcraft-design-${Date.now()}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}

export async function shareDesignOnWeb(payload: WebExportPayload): Promise<'shared' | 'downloaded' | 'failed'> {
  const canvas = renderDesignToWebCanvas(payload);
  if (!canvas) return 'failed';

  const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (!blob) return 'failed';

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    const file = new window.File([blob], 'colorcraft-design.png', { type: 'image/png' });
    if (!navigator.canShare || navigator.canShare({ files: [file] })) {
      await navigator.share({
        title: 'ColorCraft Tasarımım',
        files: [file],
      });
      return 'shared';
    }
  }

  const ok = await downloadDesignOnWeb(payload);
  return ok ? 'downloaded' : 'failed';
}
