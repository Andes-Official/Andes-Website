import React, { useEffect, useState } from 'react';
import {
  buildAvatarFilterCss,
  buildAvatarTransformCss,
  buildAvatarVignetteStyle,
  normalizePhotoFocus,
} from '../services/profilePhotoService';

const UserAvatar = ({
  user,
  src,
  name,
  focus,
  isGif,
  sizeClass = 'w-10 h-10',
  roundedClass = 'rounded-full',
  textClass = 'text-sm',
  showGifBadge = false,
  className = '',
}) => {
  const photoSrc = src ?? user?.profilePhotoUrl ?? user?.photoURL ?? '';
  const resolvedFocus = focus !== undefined ? focus : user?.profilePhotoFocus;
  const resolvedIsGif = isGif !== undefined ? Boolean(isGif) : Boolean(user?.profilePhotoIsGif);
  const displayName = name ?? user?.name ?? user?.fullName ?? user?.displayName ?? 'User';
  const initial = (String(displayName).trim().charAt(0) || 'U').toUpperCase();

  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [photoSrc]);

  const normalizedFocus = resolvedFocus ? normalizePhotoFocus(resolvedFocus) : null;
  const filterCss = normalizedFocus ? buildAvatarFilterCss(normalizedFocus) : '';
  const transformCss = normalizedFocus ? buildAvatarTransformCss(normalizedFocus) : undefined;
  const vignetteCss = normalizedFocus ? buildAvatarVignetteStyle(normalizedFocus) : '';

  if (photoSrc && !imgError) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 select-none ${sizeClass} ${roundedClass} ${className}`}
        style={{ backgroundColor: normalizedFocus?.bgColor || '#081B33' }}
      >
        <img
          src={photoSrc}
          alt={displayName}
          draggable={false}
          onError={() => setImgError(true)}
          className="w-full h-full object-cover select-none pointer-events-none"
          style={{
            transform: transformCss,
            filter: filterCss || undefined,
            transformOrigin: 'center center',
          }}
        />
        {vignetteCss && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: vignetteCss }}
          />
        )}
        {showGifBadge && resolvedIsGif && (
          <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded-md bg-[#081B33]/85 text-[#FDFCFA] text-[9px] font-bold tracking-wider uppercase leading-none backdrop-blur-sm">
            GIF
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`bg-[#081B33] text-[#FDFCFA] font-display font-bold flex items-center justify-center shrink-0 select-none ${sizeClass} ${roundedClass} ${textClass} ${className}`}
      aria-label={displayName}
    >
      {initial}
    </div>
  );
};

export default UserAvatar;
