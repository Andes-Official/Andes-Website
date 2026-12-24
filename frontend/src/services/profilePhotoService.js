import { updateProfile } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { auth, db, storage } from '../firebase';

export const MAX_PROFILE_PHOTO_BYTES = 8 * 1024 * 1024; // 8 MB (matches storage.rules)

export const ALLOWED_MIME_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
];

const ALLOWED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];

export const DEFAULT_PHOTO_FOCUS = {
  x: 0,
  y: 0,
  scale: 1,
  rotate: 0,
  flipX: false,
  flipY: false,
  filter: 'none',
  brightness: 100,
  contrast: 100,
  saturate: 100,
  sepia: 0,
  hue: 0,
  blur: 0,
  vignette: 0,
  bgColor: '#081B33',
};

export const FILTER_PRESETS = {
  none: { label: 'Original', css: '' },
  crisp: { label: 'Crisp', css: 'contrast(1.08) saturate(1.12)' },
  warm: { label: 'Warm', css: 'sepia(0.18) saturate(1.18) brightness(1.03)' },
  cool: { label: 'Cool', css: 'hue-rotate(-10deg) saturate(1.08) contrast(1.04)' },
  vivid: { label: 'Vivid', css: 'saturate(1.38) contrast(1.08)' },
  vintage: { label: 'Vintage', css: 'sepia(0.34) contrast(0.94) brightness(1.04) saturate(0.88)' },
  fade: { label: 'Soft Fade', css: 'contrast(0.88) brightness(1.08) saturate(0.85)' },
  bw: { label: 'Studio B&W', css: 'grayscale(1) contrast(1.15)' },
};

export const BACKDROP_SWATCHES = [
  '#081B33',
  '#FFFFFF',
  '#F7F5F0',
  '#000000',
  '#0A6FD8',
  '#E2E8F0',
];

export const OUTPUT_SIZE_PRESETS = [
  { value: 256, label: 'Compact', hint: '256px' },
  { value: 512, label: 'Standard', hint: '512px' },
  { value: 1024, label: 'HD', hint: '1024px' },
];

const VALID_HEX = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

const clamp = (val, min, max, fallback) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

const wrapAngle = (raw) => {
  const n = Number(raw);
  if (!Number.isFinite(n)) return 0;
  let a = Math.round(n) % 360;
  if (a > 180) a -= 360;
  if (a < -180) a += 360;
  return a;
};

export function normalizePhotoFocus(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PHOTO_FOCUS };
  }
  const filterKey =
    typeof raw.filter === 'string' && Object.prototype.hasOwnProperty.call(FILTER_PRESETS, raw.filter)
      ? raw.filter
      : 'none';
  const rawBg = String(raw.bgColor || '').trim();
  const bgColor = VALID_HEX.test(rawBg) ? rawBg : DEFAULT_PHOTO_FOCUS.bgColor;

  return {
    x: clamp(raw.x, -100, 100, 0),
    y: clamp(raw.y, -100, 100, 0),
    scale: clamp(raw.scale, 0.4, 4, 1),
    rotate: wrapAngle(raw.rotate),
    flipX: Boolean(raw.flipX),
    flipY: Boolean(raw.flipY),
    filter: filterKey,
    brightness: clamp(raw.brightness, 50, 150, 100),
    contrast: clamp(raw.contrast, 50, 150, 100),
    saturate: clamp(raw.saturate, 0, 200, 100),
    sepia: clamp(raw.sepia, 0, 100, 0),
    hue: clamp(raw.hue, -180, 180, 0),
    blur: clamp(raw.blur, 0, 6, 0),
    vignette: clamp(raw.vignette, 0, 80, 0),
    bgColor,
  };
}

export function isDefaultPhotoFocus(raw) {
  const f = normalizePhotoFocus(raw);
  return (
    f.x === 0 &&
    f.y === 0 &&
    f.scale === 1 &&
    f.rotate === 0 &&
    !f.flipX &&
    !f.flipY &&
    f.filter === 'none' &&
    f.brightness === 100 &&
    f.contrast === 100 &&
    f.saturate === 100 &&
    f.sepia === 0 &&
    f.hue === 0 &&
    f.blur === 0 &&
    f.vignette === 0 &&
    f.bgColor.toLowerCase() === DEFAULT_PHOTO_FOCUS.bgColor.toLowerCase()
  );
}

export function buildAvatarFilterCss(rawFocus) {
  const focus = normalizePhotoFocus(rawFocus);
  const parts = [];
  const presetCss = FILTER_PRESETS[focus.filter]?.css || '';
  if (presetCss) parts.push(presetCss);
  if (focus.brightness !== 100) parts.push(`brightness(${focus.brightness}%)`);
  if (focus.contrast !== 100) parts.push(`contrast(${focus.contrast}%)`);
  if (focus.saturate !== 100) parts.push(`saturate(${focus.saturate}%)`);
  if (focus.sepia !== 0) parts.push(`sepia(${focus.sepia}%)`);
  if (focus.hue !== 0) parts.push(`hue-rotate(${focus.hue}deg)`);
  if (focus.blur > 0) parts.push(`blur(${focus.blur}px)`);
  return parts.join(' ').trim();
}

export function buildAvatarTransformCss(rawFocus) {
  const focus = normalizePhotoFocus(rawFocus);
  return `translate(${focus.x}%, ${focus.y}%) scale(${focus.scale}) rotate(${focus.rotate}deg) scale(${focus.flipX ? -1 : 1}, ${focus.flipY ? -1 : 1})`;
}

export function buildAvatarVignetteStyle(rawFocus) {
  const focus = normalizePhotoFocus(rawFocus);
  if (focus.vignette <= 0) return '';
  const alpha = Math.min(0.85, (focus.vignette / 100) * 0.85).toFixed(3);
  return `radial-gradient(circle at center, rgba(0,0,0,0) 45%, rgba(0,0,0,${alpha}) 100%)`;
}

export async function isGifFile(file) {
  if (!file) return false;
  if (file.type === 'image/gif') return true;
  const name = String(file.name || '').toLowerCase();
  try {
    const headerBuf = await file.slice(0, 6).arrayBuffer();
    const bytes = new Uint8Array(headerBuf);
    if (bytes.length >= 6) {
      const sig = String.fromCharCode(...bytes);
      if (sig === 'GIF87a' || sig === 'GIF89a') return true;
    }
  } catch {
    // fall back to extension check
  }
  return name.endsWith('.gif');
}

export function validateProfilePhotoFile(file) {
  if (!file) {
    throw new Error('Please choose an image or GIF file.');
  }
  const type = String(file.type || '').toLowerCase();
  const ext = String(file.name || '').split('.').pop()?.toLowerCase() || '';
  const mimeOk = ALLOWED_MIME_TYPES.includes(type);
  const extOk = !type && ALLOWED_EXTENSIONS.includes(ext);
  if (!mimeOk && !extOk) {
    throw new Error('Unsupported format. Please upload a JPG, PNG, WebP, AVIF, or GIF image.');
  }
  if (file.size > MAX_PROFILE_PHOTO_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    throw new Error(`File is ${mb} MB. Please keep profile pictures under 8 MB.`);
  }
}

export function renderEditedStaticBlob(imageEl, rawFocus, outputSize = 512) {
  const focus = normalizePhotoFocus(rawFocus);
  const S = [256, 512, 1024].includes(Number(outputSize)) ? Number(outputSize) : 512;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image editor canvas.');
  }

  ctx.fillStyle = focus.bgColor || DEFAULT_PHOTO_FOCUS.bgColor;
  ctx.fillRect(0, 0, S, S);

  ctx.save();
  const filterCss = buildAvatarFilterCss(focus);
  if (filterCss && 'filter' in ctx) {
    ctx.filter = filterCss;
  }

  ctx.translate(S / 2 + (focus.x / 100) * S, S / 2 + (focus.y / 100) * S);
  ctx.scale(focus.scale, focus.scale);
  ctx.rotate((focus.rotate * Math.PI) / 180);
  ctx.scale(focus.flipX ? -1 : 1, focus.flipY ? -1 : 1);

  const natW = imageEl.naturalWidth || imageEl.width || S;
  const natH = imageEl.naturalHeight || imageEl.height || S;
  const coverScale = Math.max(S / natW, S / natH);
  const drawW = natW * coverScale;
  const drawH = natH * coverScale;
  ctx.drawImage(imageEl, -drawW / 2, -drawH / 2, drawW, drawH);
  ctx.restore();

  if (focus.vignette > 0) {
    const alpha = Math.min(0.85, (focus.vignette / 100) * 0.85);
    const grad = ctx.createRadialGradient(S / 2, S / 2, S * 0.225, S / 2, S / 2, S * 0.72);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${alpha})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
  }

  const toBlobPromise = (mime, quality) =>
    new Promise((resolve) => canvas.toBlob(resolve, mime, quality));

  return toBlobPromise('image/webp', 0.92).then(async (webpBlob) => {
    if (webpBlob && webpBlob.type === 'image/webp') {
      return { blob: webpBlob, contentType: 'image/webp', ext: 'webp' };
    }
    const jpegBlob = await toBlobPromise('image/jpeg', 0.92);
    if (!jpegBlob) {
      throw new Error('Could not export the edited image.');
    }
    return { blob: jpegBlob, contentType: 'image/jpeg', ext: 'jpg' };
  });
}

export async function uploadProfilePhoto({
  uid,
  blob,
  contentType,
  ext,
  isGif,
  focus,
  previousPath,
}) {
  if (!uid) throw new Error('You must be signed in to upload a profile picture.');
  const safeExt = String(ext || 'webp').replace(/[^a-z0-9]/gi, '').toLowerCase() || 'webp';
  const storagePath = `profile_pictures/${uid}/avatar_${Date.now()}.${safeExt}`;
  const fileRef = ref(storage, storagePath);

  await uploadBytes(fileRef, blob, {
    contentType,
    cacheControl: 'public, max-age=31536000',
  });
  const downloadUrl = await getDownloadURL(fileRef);
  const savedFocus = isGif ? normalizePhotoFocus(focus) : null;

  await setDoc(
    doc(db, 'users', uid),
    {
      photoURL: downloadUrl,
      profilePhotoUrl: downloadUrl,
      profilePhotoPath: storagePath,
      profilePhotoSource: 'custom',
      profilePhotoIsGif: Boolean(isGif),
      profilePhotoFocus: savedFocus,
      profilePhotoRemoved: false,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { photoURL: downloadUrl }).catch(() => {});
  }

  if (
    previousPath &&
    previousPath !== storagePath &&
    previousPath.startsWith(`profile_pictures/${uid}/`)
  ) {
    deleteObject(ref(storage, previousPath)).catch(() => {});
  }

  return {
    photoURL: downloadUrl,
    profilePhotoPath: storagePath,
    profilePhotoSource: 'custom',
    profilePhotoIsGif: Boolean(isGif),
    profilePhotoFocus: savedFocus,
  };
}

export async function useProviderProfilePhoto({
  uid,
  providerId,
  providerPhotoUrl,
  focus = null,
  previousPath = '',
}) {
  if (!uid) throw new Error('You must be signed in to update your profile picture.');
  const url = String(providerPhotoUrl || '').trim();
  if (!url) throw new Error('No profile picture is available from this connected account.');
  const savedFocus = focus && !isDefaultPhotoFocus(focus) ? normalizePhotoFocus(focus) : null;
  const source = providerId || 'google';

  await setDoc(
    doc(db, 'users', uid),
    {
      photoURL: url,
      profilePhotoUrl: url,
      profilePhotoPath: '',
      profilePhotoSource: source,
      profilePhotoIsGif: false,
      profilePhotoFocus: savedFocus,
      profilePhotoRemoved: false,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { photoURL: url }).catch(() => {});
  }

  if (previousPath && previousPath.startsWith(`profile_pictures/${uid}/`)) {
    deleteObject(ref(storage, previousPath)).catch(() => {});
  }

  return {
    photoURL: url,
    profilePhotoPath: '',
    profilePhotoSource: source,
    profilePhotoIsGif: false,
    profilePhotoFocus: savedFocus,
  };
}

export async function saveProfilePhotoFocus({ uid, focus }) {
  if (!uid) throw new Error('You must be signed in to update your profile picture.');
  const normalized = normalizePhotoFocus(focus);
  await setDoc(
    doc(db, 'users', uid),
    {
      profilePhotoFocus: normalized,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
  return normalized;
}

export async function removeProfilePhoto({ uid, previousPath }) {
  if (!uid) throw new Error('You must be signed in to remove your profile picture.');
  await setDoc(
    doc(db, 'users', uid),
    {
      photoURL: '',
      profilePhotoUrl: '',
      profilePhotoPath: '',
      profilePhotoSource: 'none',
      profilePhotoIsGif: false,
      profilePhotoFocus: null,
      profilePhotoRemoved: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  if (auth.currentUser) {
    await updateProfile(auth.currentUser, { photoURL: '' }).catch(() => {});
  }

  if (previousPath && previousPath.startsWith(`profile_pictures/${uid}/`)) {
    deleteObject(ref(storage, previousPath)).catch(() => {});
  }
}
