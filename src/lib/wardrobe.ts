import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { COLORS, type ColorDef, type ColorKey, type Element } from './wuxing';

export type WardrobeCategory = 'top' | 'bottom' | 'outer' | 'shoes' | 'accessory';

export interface WardrobeItem {
  id: string;
  category: WardrobeCategory;
  element: Element;
  colorKey: ColorKey;
  colorHex: string;
  /** Compressed data URL keeps the wardrobe local and small enough for one storage key. */
  photo?: string;
  createdAt: number;
}

export const WARDROBE_CATEGORIES: WardrobeCategory[] = [
  'top',
  'bottom',
  'outer',
  'shoes',
  'accessory',
];

/** Roles that can appear in the generated daily combination. */
export type ComboRole = 'top' | 'bottom' | 'outer' | 'accessory';

const THUMB_WIDTH = 320;
const THUMB_QUALITY = 0.66;

export function wardrobeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Downscale any image blob to a lightweight JPEG data URL. */
export async function compressImage(
  source: Blob,
  maxWidth = THUMB_WIDTH,
  quality = THUMB_QUALITY,
): Promise<string> {
  const bitmap = await loadBitmap(source);
  const scale = Math.min(1, maxWidth / Math.max(1, bitmap.width));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('canvas unavailable');
  context.drawImage(bitmap, 0, 0, width, height);
  if ('close' in bitmap && typeof bitmap.close === 'function') bitmap.close();
  return canvas.toDataURL('image/jpeg', quality);
}

async function loadBitmap(source: Blob): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(source);
    } catch {
      // Fall through to the <img> path (some WebViews lack createImageBitmap for blobs).
    }
  }
  const url = URL.createObjectURL(source);
  try {
    const image = new Image();
    image.decoding = 'async';
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('image decode failed'));
      image.src = url;
    });
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Compress an already-encoded data URL (camera / file input output). */
export async function compressDataUrl(dataUrl: string, maxWidth = THUMB_WIDTH): Promise<string> {
  const response = await fetch(dataUrl);
  const blob = await response.blob();
  return compressImage(blob, maxWidth);
}

export interface DominantColor {
  hex: string;
  color: ColorDef;
}
/** Average the picture's saturated pixels, then snap the result to the palette. */
export async function analyzeDominantColor(photo: string): Promise<DominantColor> {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return { hex: COLORS[0].hex, color: COLORS[0] };
  const image = new Image();
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve();
    image.onerror = () => reject(new Error('image decode failed'));
    image.src = photo;
  });
  context.drawImage(image, 0, 0, 32, 32);
  const { data } = context.getImageData(0, 0, 32, 32);
  let r = 0;
  let g = 0;
  let b = 0;
  let weight = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const saturation = max === 0 ? 0 : (max - min) / max;
    // Skip near-white backgrounds and very dark shadows so the garment dominates.
    const brightness = (data[i] + data[i + 1] + data[i + 2]) / 765;
    if (brightness > 0.94 || brightness < 0.06) continue;
    const w = 0.35 + saturation;
    r += data[i] * w;
    g += data[i + 1] * w;
    b += data[i + 2] * w;
    weight += w;
  }
  if (!weight) return { hex: COLORS[0].hex, color: COLORS[0] };
  const hex = toHex(r / weight, g / weight, b / weight);
  const color = nearestColor(hex);
  return { hex, color };
}

function toHex(r: number, g: number, b: number): string {
  const part = (value: number) =>
    Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, '0');
  return `#${part(r)}${part(g)}${part(b)}`;
}

function rgb(hex: string): [number, number, number] {
  const value = parseInt(hex.replace('#', ''), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Nearest palette entry, biased so light garments do not all collapse into white. */
export function nearestColor(hex: string): ColorDef {
  const [r, g, b] = rgb(hex);
  let best = COLORS[0];
  let bestScore = Number.POSITIVE_INFINITY;
  for (const color of COLORS) {
    const [cr, cg, cb] = rgb(color.hex);
    const distance = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2;
    const penalty = color.light && r + g + b < 420 ? 3200 : 0;
    const score = distance + penalty;
    if (score < bestScore) {
      bestScore = score;
      best = color;
    }
  }
  return best;
}

export type PhotoSource = 'camera' | 'library';
export type PhotoResult =
  | { dataUrl: string }
  | { error: 'cancelled' | 'denied' | 'failed' };

/** Native camera picker with a file-input fallback for the web build. */
export async function pickPhoto(source: PhotoSource): Promise<PhotoResult> {
  if (Capacitor.isNativePlatform()) {
    try {
      const photo = await Camera.getPhoto({
        quality: 80,
        width: 720,
        allowEditing: false,
        resultType: CameraResultType.DataUrl,
        source: source === 'camera' ? CameraSource.Camera : CameraSource.Photos,
      });
      return photo.dataUrl ? { dataUrl: photo.dataUrl } : { error: 'failed' };
    } catch (error) {
      const message = String((error as Error)?.message ?? error).toLowerCase();
      if (message.includes('cancel')) return { error: 'cancelled' };
      if (message.includes('denied') || message.includes('permission')) {
        return { error: 'denied' };
      }
      return { error: 'failed' };
    }
  }
  return pickPhotoOnWeb(source);
}

function pickPhotoOnWeb(source: PhotoSource): Promise<PhotoResult> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    if (source === 'camera') input.setAttribute('capture', 'environment');
    input.style.display = 'none';
    let settled = false;
    const finish = (result: PhotoResult) => {
      if (settled) return;
      settled = true;
      input.remove();
      resolve(result);
    };
    input.addEventListener('change', () => {
      const file = input.files?.[0];
      if (!file) {
        finish({ error: 'cancelled' });
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const value = String(reader.result ?? '');
        finish(value ? { dataUrl: value } : { error: 'failed' });
      };
      reader.onerror = () => finish({ error: 'failed' });
      reader.readAsDataURL(file);
    });
    input.addEventListener('cancel', () => finish({ error: 'cancelled' }));
    document.body.appendChild(input);
    input.click();
  });
}
