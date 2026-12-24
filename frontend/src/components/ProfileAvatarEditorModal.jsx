import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import { FcGoogle } from 'react-icons/fc';
import {
  FaApple,
  FaArrowsAltH,
  FaArrowsAltV,
  FaCheck,
  FaCircle,
  FaCropAlt,
  FaMagic,
  FaRedo,
  FaSearchMinus,
  FaSearchPlus,
  FaSlidersH,
  FaSquare,
  FaSyncAlt,
  FaTimes,
  FaTrashAlt,
  FaUndo,
  FaUpload,
} from 'react-icons/fa';
import {
  BACKDROP_SWATCHES,
  DEFAULT_PHOTO_FOCUS,
  FILTER_PRESETS,
  OUTPUT_SIZE_PRESETS,
  buildAvatarFilterCss,
  buildAvatarTransformCss,
  buildAvatarVignetteStyle,
  isGifFile,
  normalizePhotoFocus,
  removeProfilePhoto,
  renderEditedStaticBlob,
  saveProfilePhotoFocus,
  uploadProfilePhoto,
  useProviderProfilePhoto,
  validateProfilePhotoFile,
} from '../services/profilePhotoService';

const ACCEPTED_INPUT = 'image/jpeg,image/png,image/webp,image/gif,image/avif,.gif,.png,.jpg,.jpeg,.webp,.avif';

const TABS = [
  { id: 'crop', label: 'Crop & Resize', Icon: FaCropAlt },
  { id: 'filters', label: 'Filters', Icon: FaMagic },
  { id: 'adjust', label: 'Adjust', Icon: FaSlidersH },
];

const ProfileAvatarEditorModal = ({ open, onClose, user, initialFile = null, onSaved }) => {
  const fileInputRef = useRef(null);
  const stageRef = useRef(null);
  const previewImgRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [objectUrl, setObjectUrl] = useState('');
  const [fileIsGif, setFileIsGif] = useState(false);
  const [keepGifAnimated, setKeepGifAnimated] = useState(true);
  const [focus, setFocus] = useState({ ...DEFAULT_PHOTO_FOCUS });
  const [outputSize, setOutputSize] = useState(512);
  const [apertureShape, setApertureShape] = useState('circle');
  const [activeTab, setActiveTab] = useState('crop');
  const [draggingStage, setDraggingStage] = useState(false);
  const [dragOverZone, setDragOverZone] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);

  const existingPhotoUrl = user?.profilePhotoUrl || user?.photoURL || '';
  const existingIsGif = Boolean(user?.profilePhotoIsGif);
  const existingSource = user?.profilePhotoSource || 'none';
  const previousPath = user?.profilePhotoPath || '';
  const providerPhotos = Array.isArray(user?.providerPhotos) ? user.providerPhotos : [];

  const activePreviewUrl = objectUrl || selectedProvider?.url || existingPhotoUrl;
  const activeIsGif = selectedFile ? fileIsGif : selectedProvider ? false : existingIsGif;
  const willExportStatic = Boolean(selectedFile && (!fileIsGif || !keepGifAnimated));

  const loadFile = useCallback(async (file) => {
    try {
      validateProfilePhotoFile(file);
    } catch (err) {
      toast.error(err?.message || 'Unsupported image file.');
      return;
    }
    const gifDetected = await isGifFile(file);
    setSelectedProvider(null);
    setSelectedFile(file);
    setFileIsGif(gifDetected);
    setKeepGifAnimated(true);
    setFocus({ ...DEFAULT_PHOTO_FOCUS });
    setActiveTab('crop');
  }, []);

  const handleSelectProvider = (provider) => {
    setSelectedFile(null);
    setFileIsGif(false);
    setKeepGifAnimated(true);
    setSelectedProvider(provider);
    setFocus({ ...DEFAULT_PHOTO_FOCUS });
    setActiveTab('crop');
  };

  // Manage object URL lifecycle
  useEffect(() => {
    if (!selectedFile) {
      setObjectUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(selectedFile);
    setObjectUrl(url);
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [selectedFile]);

  // Initialize state whenever modal opens
  useEffect(() => {
    if (!open) return;
    setDragOverZone(false);
    setDraggingStage(false);
    setActiveTab('crop');
    setApertureShape('circle');
    setOutputSize(512);
    setSelectedProvider(null);
    if (initialFile) {
      loadFile(initialFile);
    } else {
      setSelectedFile(null);
      setFileIsGif(false);
      setKeepGifAnimated(true);
      setFocus(normalizePhotoFocus(user?.profilePhotoFocus));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialFile]);

  // Escape key & clipboard paste while open
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !saving && !removing) {
        onClose?.();
      }
    };
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i += 1) {
        if (items[i].type.startsWith('image/')) {
          const pasted = items[i].getAsFile();
          if (pasted) {
            e.preventDefault();
            loadFile(pasted);
            break;
          }
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('paste', handlePaste);
    };
  }, [open, saving, removing, onClose, loadFile]);

  if (!open) return null;

  const updateFocus = (patch) => {
    setFocus((prev) => normalizePhotoFocus({ ...prev, ...patch }));
  };

  const handleFitWhole = () => {
    const img = previewImgRef.current;
    const natW = img?.naturalWidth || 1;
    const natH = img?.naturalHeight || 1;
    const ratio = Math.min(natW, natH) / Math.max(natW, natH, 1);
    const fitScale = Math.max(0.4, Math.min(1, Math.round(ratio * 100) / 100));
    updateFocus({ x: 0, y: 0, scale: fitScale });
  };

  const handleResetAdjustments = () => {
    updateFocus({
      filter: 'none',
      brightness: 100,
      contrast: 100,
      saturate: 100,
      sepia: 0,
      hue: 0,
      blur: 0,
      vignette: 0,
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverZone(false);
    const dropped = e.dataTransfer?.files?.[0];
    if (dropped) {
      loadFile(dropped);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!dragOverZone) setDragOverZone(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverZone(false);
  };

  const handleStagePointerDown = (e) => {
    if (!activePreviewUrl) return;
    e.preventDefault();
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: focus.x,
      originY: focus.y,
    };
    setDraggingStage(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }
  };

  const handleStagePointerMove = (e) => {
    if (!dragStateRef.current.active || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - dragStateRef.current.startX) / Math.max(rect.width, 1)) * 100;
    const dyPct = ((e.clientY - dragStateRef.current.startY) / Math.max(rect.height, 1)) * 100;
    updateFocus({
      x: Math.round((dragStateRef.current.originX + dxPct) * 10) / 10,
      y: Math.round((dragStateRef.current.originY + dyPct) * 10) / 10,
    });
  };

  const handleStagePointerUp = (e) => {
    dragStateRef.current.active = false;
    setDraggingStage(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  const handleStageWheel = (e) => {
    if (!activePreviewUrl) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    updateFocus({ scale: Math.round((focus.scale + delta) * 100) / 100 });
  };

  const handleSave = async () => {
    if (!user?.uid || !activePreviewUrl || saving || removing) return;
    setSaving(true);
    try {
      if (selectedProvider) {
        await useProviderProfilePhoto({
          uid: user.uid,
          providerId: selectedProvider.id,
          providerPhotoUrl: selectedProvider.url,
          focus,
          previousPath,
        });
        toast.success(`Switched back to your ${selectedProvider.label} photo.`);
      } else if (selectedFile) {
        if (fileIsGif && keepGifAnimated) {
          await uploadProfilePhoto({
            uid: user.uid,
            blob: selectedFile,
            contentType: 'image/gif',
            ext: 'gif',
            isGif: true,
            focus,
            previousPath,
          });
          toast.success('Animated profile GIF saved.');
        } else {
          const imgEl = previewImgRef.current;
          if (!imgEl || !imgEl.complete) {
            throw new Error('Image is still loading. Try again in a moment.');
          }
          const { blob, contentType, ext } = await renderEditedStaticBlob(imgEl, focus, outputSize);
          await uploadProfilePhoto({
            uid: user.uid,
            blob,
            contentType,
            ext,
            isGif: false,
            focus: null,
            previousPath,
          });
          toast.success('Profile picture saved.');
        }
      } else {
        await saveProfilePhotoFocus({ uid: user.uid, focus });
        toast.success('Profile picture updated.');
      }
      await onSaved?.();
      onClose?.();
    } catch (err) {
      console.error('Failed to save profile photo:', err);
      toast.error(err?.message || 'Could not save profile picture.');
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async () => {
    if (!user?.uid || saving || removing) return;
    setRemoving(true);
    try {
      await removeProfilePhoto({ uid: user.uid, previousPath });
      toast.success('Profile picture removed.');
      await onSaved?.();
      onClose?.();
    } catch (err) {
      console.error('Failed to remove profile photo:', err);
      toast.error(err?.message || 'Could not remove profile picture.');
    } finally {
      setRemoving(false);
    }
  };

  const renderProviderSwitchBar = () => {
    if (providerPhotos.length === 0) return null;
    return (
      <div className="rounded-xl border border-[#E5E1D8] bg-[#F7F5F0]/80 p-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] font-semibold text-[#526071] px-1">
          Connected account photo
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {providerPhotos.map((prov) => {
            const isPreviewingThis = selectedProvider?.id === prov.id;
            const isSavedActive =
              !selectedFile &&
              !selectedProvider &&
              (existingSource === prov.id || (existingPhotoUrl && existingPhotoUrl === prov.url));
            const active = isPreviewingThis || isSavedActive;
            return (
              <button
                key={prov.id}
                type="button"
                onClick={() => handleSelectProvider(prov)}
                disabled={isSavedActive}
                className={`inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-[#081B33] text-white border-[#081B33]'
                    : 'bg-white text-[#081B33] border-[#D8E1EC] hover:border-[#0A6FD8]'
                } ${isSavedActive ? 'cursor-default' : ''}`}
              >
                <img
                  src={prov.url}
                  alt={prov.label}
                  className="w-5 h-5 rounded-full object-cover bg-slate-200 shrink-0"
                />
                {prov.id === 'google' ? (
                  <FcGoogle size={12} className="shrink-0" />
                ) : (
                  <FaApple size={12} className="shrink-0" />
                )}
                <span>
                  {isSavedActive
                    ? `Using ${prov.label}`
                    : isPreviewingThis
                    ? `${prov.label} selected`
                    : `Switch to ${prov.label}`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const filterCss = buildAvatarFilterCss(focus);
  const transformCss = buildAvatarTransformCss(focus);
  const vignetteCss = buildAvatarVignetteStyle(focus);
  const saveLabel = saving
    ? 'Saving...'
    : selectedProvider
    ? `Use ${selectedProvider.label} photo`
    : 'Save photo';

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[#081B33]/60 backdrop-blur-[3px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Edit profile picture"
      onClick={() => !saving && !removing && onClose?.()}
    >
      <div
        className="w-full max-w-3xl bg-[#FDFCFA] rounded-2xl border border-[#E5E1D8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E5E1D8] bg-[#F7F5F0]/80 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-display text-lg font-bold text-[#081B33]">
              Profile picture studio
            </h3>
            <p className="text-xs text-[#526071] mt-0.5">
              Upload, drop, or paste an image or GIF, edit freely, or switch back to Google/Apple.
            </p>
          </div>
          <button
            type="button"
            disabled={saving || removing}
            onClick={onClose}
            aria-label="Close editor"
            className="p-2 rounded-lg text-[#526071] hover:text-[#081B33] hover:bg-[#EAE5DB] transition-colors disabled:opacity-50"
          >
            <FaTimes size={14} />
          </button>
        </div>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept={ACCEPTED_INPUT}
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) loadFile(file);
          }}
        />

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {renderProviderSwitchBar()}

          {!activePreviewUrl ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className={`w-full rounded-2xl border-2 border-dashed p-10 sm:p-14 flex flex-col items-center justify-center text-center transition-all ${
                dragOverZone
                  ? 'border-[#0A6FD8] bg-[#EAF4FF]'
                  : 'border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#0A6FD8] hover:bg-[#F0F7FF]'
              }`}
            >
              <div className="w-14 h-14 rounded-2xl bg-[#081B33] text-[#FDFCFA] flex items-center justify-center mb-4">
                <FaUpload size={20} />
              </div>
              <p className="font-display text-base font-bold text-[#081B33]">
                {dragOverZone ? 'Drop to open editor' : 'Click to upload or drag & drop'}
              </p>
              <p className="text-xs text-[#526071] mt-1.5">
                JPG, PNG, WebP, AVIF, or animated GIF · up to 8 MB · Ctrl+V paste supported
              </p>
            </button>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 items-start">
              {/* Interactive Stage */}
              <div className="flex flex-col items-center gap-3">
                <div
                  ref={stageRef}
                  onPointerDown={handleStagePointerDown}
                  onPointerMove={handleStagePointerMove}
                  onPointerUp={handleStagePointerUp}
                  onPointerCancel={handleStagePointerUp}
                  onWheel={handleStageWheel}
                  style={{ backgroundColor: focus.bgColor }}
                  className={`relative w-56 h-56 sm:w-64 sm:h-64 rounded-2xl overflow-hidden select-none touch-none ${
                    draggingStage ? 'cursor-grabbing' : 'cursor-grab'
                  } ${
                    dragOverZone
                      ? 'ring-4 ring-[#0A6FD8] ring-offset-2'
                      : 'ring-1 ring-[#E5E1D8]'
                  }`}
                >
                  <img
                    ref={previewImgRef}
                    src={activePreviewUrl}
                    alt="Profile preview"
                    draggable={false}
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

                  {/* Aperture guide (Circle or Square) */}
                  <div
                    className={`pointer-events-none absolute inset-0 ${
                      apertureShape === 'circle' ? 'rounded-full' : 'rounded-2xl'
                    }`}
                    style={{
                      boxShadow:
                        apertureShape === 'circle'
                          ? '0 0 0 9999px rgba(8, 27, 51, 0.56)'
                          : 'inset 0 0 0 2px rgba(255,255,255,0.65)',
                    }}
                  />
                  {apertureShape === 'circle' && (
                    <div className="pointer-events-none absolute inset-0 rounded-full border border-white/60" />
                  )}

                  {/* Rule-of-thirds overlay while dragging */}
                  {draggingStage && (
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-40">
                      <div className="border-r border-b border-white" />
                      <div className="border-r border-b border-white" />
                      <div className="border-b border-white" />
                      <div className="border-r border-b border-white" />
                      <div className="border-r border-b border-white" />
                      <div className="border-b border-white" />
                      <div className="border-r border-white" />
                      <div className="border-r border-white" />
                      <div />
                    </div>
                  )}

                  {activeIsGif && (
                    <span className="pointer-events-none absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#081B33]/85 text-[#FDFCFA] text-[10px] font-bold tracking-wider uppercase border border-white/20">
                      {selectedFile && !keepGifAnimated ? 'Static GIF' : 'GIF'}
                    </span>
                  )}

                  {dragOverZone && (
                    <div className="pointer-events-none absolute inset-0 bg-[#0A6FD8]/75 flex items-center justify-center text-white text-sm font-bold">
                      Drop to replace
                    </div>
                  )}
                </div>

                {/* Shape Preview Toggle */}
                <div className="inline-flex rounded-xl border border-[#E5E1D8] bg-[#F7F5F0] p-0.5 text-[11px] font-semibold">
                  <button
                    type="button"
                    onClick={() => setApertureShape('circle')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors ${
                      apertureShape === 'circle'
                        ? 'bg-white text-[#081B33] shadow-xs'
                        : 'text-[#526071] hover:text-[#081B33]'
                    }`}
                  >
                    <FaCircle size={8} /> Circle
                  </button>
                  <button
                    type="button"
                    onClick={() => setApertureShape('square')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors ${
                      apertureShape === 'square'
                        ? 'bg-white text-[#081B33] shadow-xs'
                        : 'text-[#526071] hover:text-[#081B33]'
                    }`}
                  >
                    <FaSquare size={8} /> Square
                  </button>
                </div>

                <p className="text-[11px] text-[#526071] text-center">
                  {selectedProvider
                    ? `Previewing your ${selectedProvider.label} photo · click ${saveLabel} to apply`
                    : 'Drag to pan · Scroll to zoom · Drop a new file to replace'}
                </p>
              </div>

              {/* Studio Editing Controls */}
              <div className="space-y-4">
                {/* Animated GIF toggle */}
                {selectedFile && fileIsGif && (
                  <div className="rounded-xl border border-[#D4E6FA] bg-[#F4F9FF] p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#081B33]">Animated GIF detected</p>
                      <p className="text-[11px] text-[#526071]">
                        {keepGifAnimated
                          ? 'Animation stays live with your crop, look, and tone.'
                          : 'Exports a single static cropped image.'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setKeepGifAnimated((v) => !v)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors shrink-0 ${
                        keepGifAnimated
                          ? 'bg-[#081B33] text-white border-[#081B33]'
                          : 'bg-white text-[#081B33] border-[#CBD5E1]'
                      }`}
                    >
                      {keepGifAnimated ? 'Keep animated' : 'Flatten static'}
                    </button>
                  </div>
                )}

                {/* 3-Tab Studio Selector */}
                <div className="grid grid-cols-3 rounded-xl border border-[#E5E1D8] bg-[#F7F5F0] p-1 gap-1">
                  {TABS.map(({ id, label, Icon }) => {
                    const active = activeTab === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveTab(id)}
                        className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-white text-[#081B33] shadow-xs'
                            : 'text-[#526071] hover:text-[#081B33]'
                        }`}
                      >
                        <Icon size={11} />
                        <span className="truncate">{label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* TAB 1: CROP & RESIZE */}
                {activeTab === 'crop' && (
                  <div className="space-y-4">
                    {/* Zoom / Resize */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#081B33]">Zoom / Resize</span>
                        <span className="tabular-nums text-[#526071] font-medium">
                          {focus.scale.toFixed(2)}x
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateFocus({ scale: focus.scale - 0.15 })}
                          aria-label="Zoom out"
                          className="w-8 h-8 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] flex items-center justify-center text-[#081B33] shrink-0"
                        >
                          <FaSearchMinus size={11} />
                        </button>
                        <input
                          type="range"
                          min="0.4"
                          max="4"
                          step="0.05"
                          value={focus.scale}
                          onChange={(e) => updateFocus({ scale: Number(e.target.value) })}
                          className="w-full accent-[#081B33]"
                        />
                        <button
                          type="button"
                          onClick={() => updateFocus({ scale: focus.scale + 0.15 })}
                          aria-label="Zoom in"
                          className="w-8 h-8 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] flex items-center justify-center text-[#081B33] shrink-0"
                        >
                          <FaSearchPlus size={11} />
                        </button>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-0.5">
                        <button
                          type="button"
                          onClick={handleFitWhole}
                          className="px-2.5 py-1 rounded-full border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[11px] font-semibold text-[#081B33]"
                        >
                          Fit whole
                        </button>
                        <button
                          type="button"
                          onClick={() => updateFocus({ scale: 1, x: 0, y: 0 })}
                          className="px-2.5 py-1 rounded-full border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[11px] font-semibold text-[#081B33]"
                        >
                          Fill (1x)
                        </button>
                        <button
                          type="button"
                          onClick={() => updateFocus({ x: 0, y: 0 })}
                          className="px-2.5 py-1 rounded-full border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[11px] font-semibold text-[#081B33]"
                        >
                          Center
                        </button>
                      </div>
                    </div>

                    {/* Straighten / Rotate */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#081B33]">Straighten / Rotate</span>
                        <span className="tabular-nums text-[#526071] font-medium">
                          {focus.rotate}°
                        </span>
                      </div>
                      <input
                        type="range"
                        min="-180"
                        max="180"
                        step="1"
                        value={focus.rotate}
                        onChange={(e) => updateFocus({ rotate: Number(e.target.value) })}
                        className="w-full accent-[#081B33]"
                      />
                      <div className="flex flex-wrap gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateFocus({ rotate: focus.rotate - 90 })}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[11px] font-semibold text-[#081B33]"
                        >
                          <FaUndo size={9} /> -90°
                        </button>
                        <button
                          type="button"
                          onClick={() => updateFocus({ rotate: focus.rotate + 90 })}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[11px] font-semibold text-[#081B33]"
                        >
                          <FaRedo size={9} /> +90°
                        </button>
                        <button
                          type="button"
                          onClick={() => updateFocus({ flipX: !focus.flipX })}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                            focus.flipX
                              ? 'bg-[#081B33] text-white border-[#081B33]'
                              : 'border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[#081B33]'
                          }`}
                        >
                          <FaArrowsAltH size={9} /> Flip H
                        </button>
                        <button
                          type="button"
                          onClick={() => updateFocus({ flipY: !focus.flipY })}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                            focus.flipY
                              ? 'bg-[#081B33] text-white border-[#081B33]'
                              : 'border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[#081B33]'
                          }`}
                        >
                          <FaArrowsAltV size={9} /> Flip V
                        </button>
                        <button
                          type="button"
                          onClick={() => setFocus({ ...DEFAULT_PHOTO_FOCUS })}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[11px] font-semibold text-[#526071]"
                        >
                          <FaSyncAlt size={9} /> Reset all
                        </button>
                      </div>
                    </div>

                    {/* Backdrop Color (for PNGs or Fit whole) */}
                    <div className="space-y-1.5">
                      <span className="text-xs font-semibold text-[#081B33] block">
                        Backdrop color
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {BACKDROP_SWATCHES.map((hex) => {
                          const active = focus.bgColor.toLowerCase() === hex.toLowerCase();
                          return (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => updateFocus({ bgColor: hex })}
                              aria-label={`Backdrop ${hex}`}
                              style={{ backgroundColor: hex }}
                              className={`w-7 h-7 rounded-full border transition-all ${
                                active
                                  ? 'border-[#0A6FD8] ring-2 ring-[#0A6FD8]/40 scale-105'
                                  : 'border-[#CBD5E1] hover:scale-105'
                              }`}
                            />
                          );
                        })}
                        <input
                          type="color"
                          value={focus.bgColor}
                          onChange={(e) => updateFocus({ bgColor: e.target.value })}
                          aria-label="Custom backdrop color"
                          className="w-8 h-7 rounded-md border border-[#CBD5E1] bg-white p-0.5 cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Export Resolution (external static uploads only) */}
                    {willExportStatic && (
                      <div className="space-y-1.5 pt-2 border-t border-[#E5E1D8]">
                        <span className="text-xs font-semibold text-[#081B33] block">
                          Export resolution
                        </span>
                        <div className="grid grid-cols-3 gap-2">
                          {OUTPUT_SIZE_PRESETS.map((sz) => {
                            const active = outputSize === sz.value;
                            return (
                              <button
                                key={sz.value}
                                type="button"
                                onClick={() => setOutputSize(sz.value)}
                                className={`rounded-xl border px-2.5 py-1.5 text-center transition-colors ${
                                  active
                                    ? 'bg-[#081B33] text-white border-[#081B33]'
                                    : 'bg-white text-[#081B33] border-[#E5E1D8] hover:border-[#081B33]'
                                }`}
                              >
                                <span className="block text-[11px] font-bold">{sz.label}</span>
                                <span className="block text-[10px] opacity-75">{sz.hint}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* TAB 2: FILTERS */}
                {activeTab === 'filters' && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {Object.entries(FILTER_PRESETS).map(([key, preset]) => {
                        const active = focus.filter === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => updateFocus({ filter: key })}
                            className={`rounded-xl border p-1.5 text-center transition-all ${
                              active
                                ? 'border-[#081B33] bg-[#081B33] text-white ring-2 ring-[#081B33]/20'
                                : 'border-[#E5E1D8] bg-white text-[#081B33] hover:border-[#0A6FD8]'
                            }`}
                          >
                            <div className="aspect-square rounded-lg overflow-hidden mb-1.5 bg-[#081B33]">
                              <img
                                src={activePreviewUrl}
                                alt={preset.label}
                                draggable={false}
                                className="w-full h-full object-cover"
                                style={{ filter: preset.css || undefined }}
                              />
                            </div>
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold">
                              {active && <FaCheck size={8} />}
                              {preset.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* TAB 3: ADJUST */}
                {activeTab === 'adjust' && (
                  <div className="space-y-3 p-3.5 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8]">
                    {[
                      { key: 'brightness', label: 'Brightness', min: 50, max: 150, step: 1, unit: '%' },
                      { key: 'contrast', label: 'Contrast', min: 50, max: 150, step: 1, unit: '%' },
                      { key: 'saturate', label: 'Saturation', min: 0, max: 200, step: 1, unit: '%' },
                      { key: 'sepia', label: 'Warmth', min: 0, max: 100, step: 1, unit: '%' },
                      { key: 'hue', label: 'Hue shift', min: -180, max: 180, step: 1, unit: '°' },
                      { key: 'blur', label: 'Soft blur', min: 0, max: 6, step: 0.2, unit: 'px' },
                      { key: 'vignette', label: 'Vignette', min: 0, max: 80, step: 1, unit: '%' },
                    ].map((ctrl) => (
                      <div key={ctrl.key} className="space-y-1">
                        <div className="flex justify-between text-[11px]">
                          <span className="font-semibold text-[#081B33]">{ctrl.label}</span>
                          <span className="tabular-nums text-[#526071]">
                            {ctrl.step < 1 ? Number(focus[ctrl.key]).toFixed(1) : focus[ctrl.key]}
                            {ctrl.unit}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={ctrl.min}
                          max={ctrl.max}
                          step={ctrl.step}
                          value={focus[ctrl.key]}
                          onChange={(e) => updateFocus({ [ctrl.key]: Number(e.target.value) })}
                          className="w-full accent-[#081B33]"
                        />
                      </div>
                    ))}
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={handleResetAdjustments}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[11px] font-semibold text-[#526071]"
                      >
                        <FaSyncAlt size={9} /> Reset adjustments
                      </button>
                    </div>
                  </div>
                )}

                {selectedFile && (
                  <p className="text-[11px] text-[#526071] truncate">
                    Selected: <span className="font-semibold text-[#081B33]">{selectedFile.name}</span>{' '}
                    ({(selectedFile.size / 1024).toFixed(0)} KB)
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-[#E5E1D8] bg-[#F7F5F0]/80 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving || removing}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-xs font-semibold text-[#081B33] disabled:opacity-50"
            >
              <FaUpload size={11} />
              <span>{activePreviewUrl ? 'Choose another' : 'Browse file'}</span>
            </button>
            {existingPhotoUrl && (
              <button
                type="button"
                disabled={saving || removing}
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-xs font-semibold text-rose-700 disabled:opacity-50"
              >
                <FaTrashAlt size={11} />
                <span>{removing ? 'Removing...' : 'Remove'}</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving || removing}
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-xs font-semibold text-[#081B33] disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!activePreviewUrl || saving || removing}
              onClick={handleSave}
              className="px-5 py-2 rounded-xl bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs font-semibold transition-colors disabled:opacity-50"
            >
              {saveLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileAvatarEditorModal;
