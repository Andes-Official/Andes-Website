import React, { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import {
  FaTimes,
  FaUpload,
  FaTrashAlt,
  FaUndo,
  FaRedo,
  FaArrowsAltH,
  FaSearchPlus,
  FaSearchMinus,
  FaSyncAlt,
  FaSlidersH,
  FaCheck,
} from 'react-icons/fa';
import {
  DEFAULT_PHOTO_FOCUS,
  FILTER_PRESETS,
  buildAvatarFilterCss,
  buildAvatarTransformCss,
  isGifFile,
  normalizePhotoFocus,
  removeProfilePhoto,
  renderEditedStaticBlob,
  saveProfilePhotoFocus,
  uploadProfilePhoto,
  validateProfilePhotoFile,
} from '../services/profilePhotoService';

const ACCEPTED_INPUT = 'image/jpeg,image/png,image/webp,image/gif,image/avif,.gif,.png,.jpg,.jpeg,.webp,.avif';

const ProfileAvatarEditorModal = ({ open, onClose, user, initialFile = null, onSaved }) => {
  const fileInputRef = useRef(null);
  const stageRef = useRef(null);
  const previewImgRef = useRef(null);
  const dragStateRef = useRef({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const [selectedFile, setSelectedFile] = useState(null);
  const [objectUrl, setObjectUrl] = useState('');
  const [fileIsGif, setFileIsGif] = useState(false);
  const [keepGifAnimated, setKeepGifAnimated] = useState(true);
  const [focus, setFocus] = useState({ ...DEFAULT_PHOTO_FOCUS });
  const [draggingStage, setDraggingStage] = useState(false);
  const [dragOverZone, setDragOverZone] = useState(false);
  const [showToneSliders, setShowToneSliders] = useState(false);
  const [saving, setSaving] = useState(false);
  const [removing, setRemoving] = useState(false);

  const existingPhotoUrl = user?.profilePhotoUrl || user?.photoURL || '';
  const existingIsGif = Boolean(user?.profilePhotoIsGif);
  const previousPath = user?.profilePhotoPath || '';
  const activePreviewUrl = objectUrl || existingPhotoUrl;
  const activeIsGif = selectedFile ? fileIsGif : existingIsGif;

  const loadFile = useCallback(async (file) => {
    try {
      validateProfilePhotoFile(file);
    } catch (err) {
      toast.error(err?.message || 'Unsupported image file.');
      return;
    }
    const gifDetected = await isGifFile(file);
    setSelectedFile(file);
    setFileIsGif(gifDetected);
    setKeepGifAnimated(true);
    setFocus({ ...DEFAULT_PHOTO_FOCUS });
  }, []);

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
    setShowToneSliders(false);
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
      if (selectedFile) {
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
          const { blob, contentType, ext } = await renderEditedStaticBlob(imgEl, focus, 512);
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
        toast.success('Profile framing updated.');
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

  const filterCss = buildAvatarFilterCss(focus);
  const transformCss = buildAvatarTransformCss(focus);

  return (
    <div
      className="fixed inset-0 z-[130] flex items-center justify-center bg-[#081B33]/60 backdrop-blur-[3px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Edit profile picture"
      onClick={() => !saving && !removing && onClose?.()}
    >
      <div
        className="w-full max-w-2xl bg-[#FDFCFA] rounded-2xl border border-[#E5E1D8] shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E5E1D8] bg-[#F7F5F0]/80 flex items-center justify-between shrink-0">
          <div>
            <h3 className="font-display text-lg font-bold text-[#081B33]">
              Profile picture
            </h3>
            <p className="text-xs text-[#526071] mt-0.5">
              Drop an image or animated GIF, paste from clipboard, or adjust framing below.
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
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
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
                  className={`relative w-56 h-56 sm:w-64 sm:h-64 rounded-2xl overflow-hidden bg-[#081B33] select-none touch-none ${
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

                  {/* Circular aperture guide */}
                  <div
                    className="pointer-events-none absolute inset-0 rounded-full"
                    style={{
                      boxShadow: '0 0 0 9999px rgba(8, 27, 51, 0.56)',
                    }}
                  />
                  <div className="pointer-events-none absolute inset-0 rounded-full border border-white/60" />

                  {/* Rule-of-thirds overlay while dragging */}
                  {draggingStage && (
                    <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35">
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
                <p className="text-[11px] text-[#526071] text-center">
                  Drag to reposition · Scroll to zoom · Drop a new file to replace
                </p>
              </div>

              {/* Editing Controls */}
              <div className="space-y-4">
                {/* Animated GIF toggle */}
                {selectedFile && fileIsGif && (
                  <div className="rounded-xl border border-[#D4E6FA] bg-[#F4F9FF] p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#081B33]">Animated GIF detected</p>
                      <p className="text-[11px] text-[#526071]">
                        {keepGifAnimated
                          ? 'Animation stays live with your framing and filter.'
                          : 'Exports a single static cropped frame.'}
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

                {/* Zoom */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#081B33]">Zoom</span>
                    <span className="tabular-nums text-[#526071] font-medium">
                      {focus.scale.toFixed(2)}x
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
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
                      min="1"
                      max="3"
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
                </div>

                {/* Transform actions */}
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => updateFocus({ rotate: focus.rotate - 90 })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-xs font-semibold text-[#081B33]"
                  >
                    <FaUndo size={10} /> Rotate left
                  </button>
                  <button
                    type="button"
                    onClick={() => updateFocus({ rotate: focus.rotate + 90 })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-xs font-semibold text-[#081B33]"
                  >
                    <FaRedo size={10} /> Rotate right
                  </button>
                  <button
                    type="button"
                    onClick={() => updateFocus({ flipX: !focus.flipX })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      focus.flipX
                        ? 'bg-[#081B33] text-white border-[#081B33]'
                        : 'border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-[#081B33]'
                    }`}
                  >
                    <FaArrowsAltH size={10} /> Flip
                  </button>
                  <button
                    type="button"
                    onClick={() => setFocus({ ...DEFAULT_PHOTO_FOCUS })}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E1D8] bg-white hover:bg-[#F3F0E9] text-xs font-semibold text-[#526071]"
                  >
                    <FaSyncAlt size={10} /> Reset
                  </button>
                </div>

                {/* Filter Presets */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#081B33]">Look</span>
                    <button
                      type="button"
                      onClick={() => setShowToneSliders((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0A6FD8] hover:underline"
                    >
                      <FaSlidersH size={10} />
                      <span>{showToneSliders ? 'Hide tone' : 'Tone controls'}</span>
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(FILTER_PRESETS).map(([key, preset]) => {
                      const active = focus.filter === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => updateFocus({ filter: key })}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-colors ${
                            active
                              ? 'bg-[#081B33] text-white border-[#081B33]'
                              : 'bg-white text-[#475569] border-[#E5E1D8] hover:border-[#081B33]'
                          }`}
                        >
                          {active && <FaCheck size={8} />}
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tone sliders */}
                {showToneSliders && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8]">
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-[#081B33]">Brightness</span>
                        <span className="tabular-nums text-[#526071]">{focus.brightness}%</span>
                      </div>
                      <input
                        type="range"
                        min="65"
                        max="135"
                        step="1"
                        value={focus.brightness}
                        onChange={(e) => updateFocus({ brightness: Number(e.target.value) })}
                        className="w-full accent-[#081B33]"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="font-semibold text-[#081B33]">Contrast</span>
                        <span className="tabular-nums text-[#526071]">{focus.contrast}%</span>
                      </div>
                      <input
                        type="range"
                        min="65"
                        max="135"
                        step="1"
                        value={focus.contrast}
                        onChange={(e) => updateFocus({ contrast: Number(e.target.value) })}
                        className="w-full accent-[#081B33]"
                      />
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
              {saving ? 'Saving...' : 'Save photo'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileAvatarEditorModal;
