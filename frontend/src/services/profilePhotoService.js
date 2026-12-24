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
  filter: 'none',
  brightness: 100,
  contrast: 100,
};

export const FILTER_PRESETS = {
  none: { label: 'Original', css: '' },
  crisp: { label: 'Crisp', css: 'contrast(1.08) saturate(1.12)' },
  warm: { label: 'Warm', css: 'sepia(0.18) saturate(1.18) brightness(1.03)' },
  cool: { label: 'Cool', css: 'hue-rotate(-10deg) saturate(1.08) contrast(1.04)' },
  bw: { label: 'Studio B&W', css: 'grayscale(1) contrast(1.14)' },
};

const clamp = (val, min, max, fallback) => {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
};

export function normalizePhotoFocus(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_PHOTO_FOCUS };
  }
  const rawRot = Number(raw.rotate);
  const normalizedRot = Number.isFinite(rawRot)
    ? ((Math.round(rawRot / 90) * 90) % 360 + 360) % 360
    : 0;
  const filterKey =
    typeof raw.filter === 'string' && Object.prototype.hasOwnProperty.call(FILTER_PRESETS, raw.filter)
      ? raw.filter
      : 'none';

  return {
    x: clamp(raw.x, -80, 80, 0),
    y: clamp(raw.y, -80, 80, 0),
    scale: clamp(raw.scale, 1, 3, 1),
    rotate: normalizedRot,
    flipX: Boolean(raw.flipX),
    filter: filterKey,
    brightness: clamp(raw.brightness, 60, 140, 100),
    contrast: clamp(raw.contrast, 60, 140, 100),
  };
}

export function buildAvatarFilterCss(rawFocus) {
  const focus = normalizePhotoFocus(rawFocus);
  const parts = [];
  const presetCss = FILTER_PRESETS[focus.filter]?.css || '';
  if (presetCss) parts.push(presetCss);
  if (focus.brightness !== 100) parts.push(`brightness(${focus.brightness}%)`);
  if (focus.contrast !== 100) parts.push(`contrast(${focus.contrast}%)`);
  return parts.join(' ').trim();
}

export function buildAvatarTransformCss(rawFocus) {
  const focus = normalizePhotoFocus(rawFocus);
  return `translate(${focus.x}%, ${focus.y}%) scale(${focus.scale}) rotate(${focus.rotate}deg) scaleX(${focus.flipX ? -1 : 1})`;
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
  const S = outputSize;
  const canvas = document.createElement('canvas');
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not initialize image editor canvas.');
  }

  ctx.fillStyle = '#081B33';
  ctx.fillRect(0, 0, S, S);

  const filterCss = buildAvatarFilterCss(focus);
  if (filterCss && 'filter' in ctx) {
    ctx.filter = filterCss;
  }

  ctx.translate(S / 2 + (focus.x / 100) * S, S / 2 + (focus.y / 100) * S);
  ctx.scale(focus.scale, focus.scale);
  ctx.rotate((focus.rotate * Math.PI) / 180);
  if (focus.flipX) ctx.scale(-1, 1);

  const natW = imageEl.naturalWidth || imageEl.width || S;
  const natH = imageEl.naturalHeight || imageEl.height || S;
  const coverScale = Math.max(S / natW, S / natH);
  const drawW = natW * coverScale;
  const drawH = natH * coverScale;
  ctx.drawImage(imageEl, -drawW / 2, -drawH / 2, drawW, drawH);

  const toBlobPromise = (mime, quality) =>
    new Promise((resolve) => canvas.toBlob(resolve, mime, quality));

  return toBlobPromise('image/webp', 0.9).then(async (webpBlob) => {
    if (webpBlob && webpBlob.type === 'image/webp') {
      return { blob: webpBlob, contentType: 'image/webp', ext: 'webp' };
    }
    const jpegBlob = await toBlobPromise('image/jpeg', 0.9);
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
    profilePhotoIsGif: Boolean(isGif),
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
