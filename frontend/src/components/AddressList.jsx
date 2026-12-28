import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import {
  FaMapMarkerAlt,
  FaPlus,
  FaTrash,
  FaCheck,
  FaEdit,
  FaStar,
  FaHome,
  FaBriefcase,
  FaTimes,
  FaCheckCircle,
  FaExclamationTriangle,
} from 'react-icons/fa';
import LocationPinPicker from './LocationPinPicker';
import {
  subscribeToUserAddresses,
  saveUserAddress,
  updateUserAddress,
  deleteUserAddress,
  setDefaultUserAddress,
} from '../services/addressService';
import {
  PUNE_AREA_COORDS,
  PUNE_PINCODE_REGEX,
  getActivePuneAreas,
  isValidPunePincode,
  isCoordsInPune,
  extractAreaFromText,
  resolveAreaFromCoordsAndText,
  hasConfirmedGpsPin,
  validateMeaningfulAddress,
} from '../utils/puneServiceability';
import {
  DEFAULT_APP_CONFIG,
  fetchAppConfig,
  checkAddressServiceability,
} from '../services/appConfigService';
import ConfirmModal from './common/ConfirmModal';

const ADDRESS_TYPES = [
  { id: 'Home', label: 'Home', icon: FaHome },
  { id: 'Work', label: 'Work', icon: FaBriefcase },
  { id: 'Other', label: 'Other', icon: FaMapMarkerAlt },
];

const PUNE_AREAS = Object.keys(PUNE_AREA_COORDS);

function resolveEditableArea(addr, selectableAreas) {
  const resolved = resolveAreaFromCoordsAndText({
    lat: addr?.location?.latitude,
    lng: addr?.location?.longitude,
    text: `${addr?.area || ''} ${addr?.address || ''} ${addr?.landmark || ''}`,
    pincode: addr?.pincode || '',
    activeAreas: selectableAreas,
  });
  if (resolved && selectableAreas.includes(resolved)) return resolved;
  if (selectableAreas.includes(addr?.area)) return addr.area;
  return selectableAreas[0] || 'Kothrud';
}

const EMPTY_FORM = {
  addressType: 'Home',
  address: '',
  landmark: '',
  area: 'Kothrud',
  pincode: '411038',
  phoneNumber: '',
  isDefault: false,
  latitude: null,
  longitude: null,
  usedGps: false,
  pinConfirmed: false,
  selectionSource: '',
};

const AddressList = ({
  onSelectAddress,
  selectedAddressId = null,
  onClose = null,
  selectable = true,
  initialEditAddress = null,
  requirePinOnSelect = false,
}) => {
  const { currentUser } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [formError, setFormError] = useState('');
  const [appConfig, setAppConfig] = useState(DEFAULT_APP_CONFIG);

  const activeAreas = getActivePuneAreas(appConfig);
  const selectableAreas = activeAreas.length > 0 ? activeAreas : PUNE_AREAS;

  useEffect(() => {
    fetchAppConfig().then(setAppConfig).catch(() => {});
  }, []);

  const [formData, setFormData] = useState({
    ...EMPTY_FORM,
    phoneNumber: currentUser?.mobile || '',
  });

  useEffect(() => {
    if (!currentUser?.uid) {
      setLoadingList(false);
      return;
    }
    const unsub = subscribeToUserAddresses(
      currentUser.uid,
      (list) => {
        setAddresses(list);
        setLoadingList(false);
      },
      () => {
        setLoadingList(false);
      }
    );
    return () => unsub();
  }, [currentUser?.uid]);

  useEffect(() => {
    if (!initialEditAddress) return;
    const isPinned = hasConfirmedGpsPin(initialEditAddress);
    setEditingId(initialEditAddress.id);
    setFormError(
      requirePinOnSelect && !isPinned
        ? 'Please tap the map, drag the pin, or click "Use my GPS" to confirm GPS coordinates before ordering.'
        : ''
    );
    setFormData({
      addressType: initialEditAddress.addressType || 'Home',
      address: initialEditAddress.address || '',
      landmark: initialEditAddress.landmark || '',
      area: resolveEditableArea(initialEditAddress, selectableAreas),
      pincode: initialEditAddress.pincode || '411038',
      phoneNumber: initialEditAddress.phoneNumber || currentUser?.mobile || '',
      isDefault: Boolean(initialEditAddress.isDefault),
      latitude: initialEditAddress.location?.latitude ?? null,
      longitude: initialEditAddress.location?.longitude ?? null,
      usedGps:
        String(initialEditAddress.location?.selectionSource || '').toLowerCase() === 'web_gps',
      pinConfirmed: isPinned,
      selectionSource:
        initialEditAddress.location?.selectionSource || (isPinned ? 'web_map_pin' : ''),
    });
    setShowForm(true);
  }, [initialEditAddress, requirePinOnSelect, currentUser?.mobile]);

  const openAddForm = () => {
    setEditingId(null);
    setFormError('');
    setFormData({
      ...EMPTY_FORM,
      phoneNumber: currentUser?.mobile || '',
      isDefault: addresses.length === 0,
    });
    setShowForm(true);
  };

  const openEditForm = (addr, e) => {
    e?.stopPropagation();
    const isPinned = hasConfirmedGpsPin(addr);
    setEditingId(addr.id);
    setFormError('');
    setFormData({
      addressType: addr.addressType || 'Home',
      address: addr.address || '',
      landmark: addr.landmark || '',
      area: resolveEditableArea(addr, selectableAreas),
      pincode: addr.pincode || '411038',
      phoneNumber: addr.phoneNumber || currentUser?.mobile || '',
      isDefault: Boolean(addr.isDefault),
      latitude: addr.location?.latitude ?? null,
      longitude: addr.location?.longitude ?? null,
      usedGps: String(addr.location?.selectionSource || '').toLowerCase() === 'web_gps',
      pinConfirmed: isPinned,
      selectionSource: addr.location?.selectionSource || (isPinned ? 'web_map_pin' : ''),
    });
    setShowForm(true);
  };

  const handleAreaChange = (newArea) => {
    const preset = PUNE_AREA_COORDS[newArea];
    setFormData((prev) => ({
      ...prev,
      area: newArea,
      pincode: preset?.pincode || prev.pincode,
      latitude: preset?.latitude ?? prev.latitude,
      longitude: preset?.longitude ?? prev.longitude,
      usedGps: false,
      pinConfirmed: false,
      selectionSource: '',
    }));
  };

  const handlePinChange = (pin) => {
    setFormError('');
    setFormData((prev) => ({
      ...prev,
      latitude: pin.latitude,
      longitude: pin.longitude,
      area: selectableAreas.includes(pin.area) ? pin.area : prev.area,
      pincode: pin.pincode || prev.pincode,
      pinConfirmed: Boolean(pin.pinConfirmed),
      usedGps: pin.selectionSource === 'web_gps',
      selectionSource: pin.selectionSource || 'web_map_pin',
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser?.uid) return;
    setFormError('');

    const addrErr = validateMeaningfulAddress(formData.address);
    if (addrErr) {
      setFormError(addrErr);
      return;
    }

    if (!formData.pinConfirmed || !isCoordsInPune(formData.latitude, formData.longitude)) {
      setFormError(
        'Please tap the map, drag the pin, or click "Use my GPS" to confirm your exact location pin before saving.'
      );
      return;
    }

    const pin = String(formData.pincode || '').trim();
    const detectedArea =
      resolveAreaFromCoordsAndText({
        lat: formData.latitude,
        lng: formData.longitude,
        text: `${formData.address} ${formData.landmark || ''}`,
        pincode: pin,
        activeAreas: selectableAreas,
      }) ||
      formData.area ||
      extractAreaFromText(formData.address) ||
      'Pune';
    const svcCheck = checkAddressServiceability(
      {
        address: formData.address,
        landmark: formData.landmark,
        area: detectedArea,
        pincode: pin,
        location:
          formData.latitude && formData.longitude
            ? { latitude: formData.latitude, longitude: formData.longitude }
            : undefined,
      },
      appConfig
    );
    if (!svcCheck.ok) {
      setFormError(
        svcCheck.title ? `${svcCheck.title}: ${svcCheck.message}` : svcCheck.message
      );
      return;
    }

    if (!isValidPunePincode(pin, appConfig)) {
      setFormError(
        PUNE_PINCODE_REGEX.test(pin)
          ? 'High demand in this pincode right now. Pick another Pune locality or check back soon.'
          : 'Enter a valid 6-digit Pune pincode (411xxx).'
      );
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        const updated = await updateUserAddress(currentUser.uid, editingId, {
          ...formData,
          area: detectedArea,
          pincode: pin,
        });
        toast.success('Address updated');
        if (selectable && onSelectAddress) {
          onSelectAddress(updated);
        }
      } else {
        const saved = await saveUserAddress(
          currentUser.uid,
          { ...formData, area: detectedArea, pincode: pin },
          addresses.length
        );
        toast.success('Address saved');
        if (selectable && onSelectAddress) {
          onSelectAddress(saved);
        }
      }
      setShowForm(false);
      setEditingId(null);
    } catch (err) {
      setFormError(err?.message || 'Could not save address. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !currentUser?.uid) return;
    setDeleting(true);
    try {
      await deleteUserAddress(currentUser.uid, deleteTarget.id, deleteTarget.isDefault);
      if (selectedAddressId === deleteTarget.id && onSelectAddress) {
        onSelectAddress(null);
      }
      toast.success('Address deleted');
      setDeleteTarget(null);
    } catch (err) {
      toast.error(err?.message || 'Could not delete address');
    } finally {
      setDeleting(false);
    }
  };

  const handleSetDefault = async (addr, e) => {
    e.stopPropagation();
    if (!currentUser?.uid || addr.isDefault) return;
    try {
      await setDefaultUserAddress(currentUser.uid, addr.id, addr.address);
      toast.success('Default address updated');
    } catch {
      toast.error('Could not update default address');
    }
  };

  const pinValid = isValidPunePincode(formData.pincode, appConfig);
  const formServiceability =
    formData.pinConfirmed && isCoordsInPune(formData.latitude, formData.longitude)
      ? checkAddressServiceability(
          {
            address: formData.address,
            landmark: formData.landmark,
            area: formData.area,
            pincode: formData.pincode,
            location: { latitude: formData.latitude, longitude: formData.longitude },
          },
          appConfig
        )
      : { ok: true };

  return (
    <div className="bg-white w-full flex flex-col">
      {onClose && (
        <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
          <div>
            <h3 className="font-display font-bold text-base text-[#0F172A]">
              {showForm ? (editingId ? 'Edit address' : 'Add pickup address') : 'Saved addresses'}
            </h3>
            <p className="text-xs text-[#475569]">Serviceable across Pune (411xxx)</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition-colors"
          >
            <FaTimes size={14} />
          </button>
        </div>
      )}

      <div className={onClose ? 'p-5 overflow-y-auto flex-1' : ''}>
        {!showForm ? (
          <div className="space-y-3">
            {loadingList ? (
              <div className="space-y-3 animate-pulse">
                {[1, 2].map((n) => (
                  <div key={n} className="h-24 rounded-xl bg-slate-100" />
                ))}
              </div>
            ) : addresses.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-2xl bg-[#F8FAFC] border border-dashed border-[#E2E8F0]">
                <div className="w-12 h-12 rounded-xl bg-white border border-[#E2E8F0] flex items-center justify-center mx-auto mb-3 text-slate-400">
                  <FaMapMarkerAlt size={18} />
                </div>
                <p className="text-sm font-semibold text-[#0F172A]">No saved addresses yet</p>
                <p className="text-xs text-[#475569] mt-1">
                  Add a Pune pickup address to schedule orders faster.
                </p>
              </div>
            ) : (
              addresses.map((addr) => {
                const isSelected = selectable && selectedAddressId === addr.id;
                return (
                  <div
                    key={addr.id}
                    onClick={() => {
                      if (!selectable) return;
                      if (requirePinOnSelect && !hasConfirmedGpsPin(addr)) {
                        openEditForm(addr);
                        setFormError(
                          'Please move or tap the map pin to confirm GPS coordinates for this address before ordering.'
                        );
                        return;
                      }
                      onSelectAddress?.(addr);
                    }}
                    className={`rounded-xl border p-4 transition-all ${
                      selectable ? 'cursor-pointer' : ''
                    } ${
                      isSelected
                        ? 'border-brand bg-brand-light/40 ring-2 ring-brand/15'
                        : 'border-[#E2E8F0] bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <div
                          className={`mt-0.5 w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-brand text-white' : 'bg-slate-100 text-[#475569]'
                          }`}
                        >
                          <FaMapMarkerAlt size={13} />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-sm text-[#0F172A]">
                              {addr.addressType}
                            </span>
                            {addr.isDefault && (
                              <span className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full">
                                Default
                              </span>
                            )}
                            {addr.pincode && (
                              <span className="text-[11px] font-medium text-[#475569] bg-slate-100 px-2 py-0.5 rounded-full">
                                {addr.pincode}
                              </span>
                            )}
                            {hasConfirmedGpsPin(addr) ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
                                <FaCheckCircle size={9} /> Exact pin set
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => openEditForm(addr, e)}
                                className="inline-flex items-center gap-1 text-[11px] font-semibold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full hover:bg-amber-100"
                              >
                                <FaExclamationTriangle size={9} /> Pin needed · Place pin
                              </button>
                            )}
                          </div>
                          <p className="text-sm text-[#475569] mt-1 leading-snug">{addr.address}</p>
                          {(addr.landmark || addr.area) && (
                            <p className="text-xs text-slate-500 mt-1">
                              {[addr.landmark ? `Near ${addr.landmark}` : '', addr.area, 'Pune']
                                .filter(Boolean)
                                .join(' • ')}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {isSelected && (
                          <span className="w-6 h-6 rounded-full bg-brand text-white flex items-center justify-center mr-1">
                            <FaCheck size={10} />
                          </span>
                        )}
                        {!addr.isDefault && (
                          <button
                            type="button"
                            onClick={(e) => handleSetDefault(addr, e)}
                            title="Set as default"
                            className="p-2 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                          >
                            <FaStar size={12} />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={(e) => openEditForm(addr, e)}
                          title="Edit address"
                          className="p-2 rounded-lg text-slate-400 hover:text-brand hover:bg-brand-light transition-colors"
                        >
                          <FaEdit size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteTarget(addr);
                          }}
                          title="Delete address"
                          className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            <button
              type="button"
              onClick={openAddForm}
              className="w-full py-3 rounded-xl border border-dashed border-brand/40 bg-brand-light/30 text-brand font-semibold text-sm flex items-center justify-center gap-2 hover:bg-brand-light transition-colors"
            >
              <FaPlus size={12} />
              <span>Add new Pune address</span>
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                  setFormError('');
                }}
                className="text-xs font-semibold text-[#475569] hover:text-[#0F172A]"
              >
                &larr; Back to saved addresses
              </button>
            </div>

            {formError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <LocationPinPicker
              latitude={formData.latitude}
              longitude={formData.longitude}
              pinConfirmed={formData.pinConfirmed}
              area={formData.area}
              appConfig={appConfig}
              onChange={handlePinChange}
            />

            {/* Address Type */}
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">Save as</label>
              <div className="grid grid-cols-3 gap-2">
                {ADDRESS_TYPES.map((t) => {
                  const Icon = t.icon;
                  const active = formData.addressType === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setFormData((p) => ({ ...p, addressType: t.id }))}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        active
                          ? 'bg-brand text-white border-brand'
                          : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-slate-50'
                      }`}
                    >
                      <Icon size={11} />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Area & Pincode */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Pune locality
                </label>
                <select
                  value={formData.area}
                  onChange={(e) => handleAreaChange(e.target.value)}
                  className="input-field"
                >
                  {selectableAreas.map((area) => (
                    <option key={area} value={area}>
                      {area}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                  Pincode (Pune 411xxx)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={formData.pincode}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      pincode: e.target.value.replace(/\D/g, '').slice(0, 6),
                    }))
                  }
                  placeholder="411038"
                  className="input-field"
                />
                {formData.pincode.length === 6 && (
                  <p
                    className={`text-[11px] mt-1 font-medium ${
                      pinValid ? 'text-emerald-600' : 'text-amber-700'
                    }`}
                  >
                    {pinValid
                      ? 'Valid Pune pincode'
                      : PUNE_PINCODE_REGEX.test(formData.pincode)
                      ? 'High demand in this pincode right now'
                      : 'Enter a valid 6-digit Pune pincode (411xxx)'}
                  </p>
                )}
              </div>
            </div>

            {/* Full address */}
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Flat / house no., building & street
              </label>
              <textarea
                rows={2}
                required
                value={formData.address}
                onChange={(e) => setFormData((p) => ({ ...p, address: e.target.value }))}
                placeholder="e.g. Flat 402, Emerald Residency, Paud Road"
                className="input-field"
              />
            </div>

            {/* Landmark */}
            <div>
              <label className="block text-xs font-semibold text-[#475569] mb-1.5">
                Landmark (optional)
              </label>
              <input
                type="text"
                value={formData.landmark}
                onChange={(e) => setFormData((p) => ({ ...p, landmark: e.target.value }))}
                placeholder="e.g. Near MIT College Gate"
                className="input-field"
              />
            </div>

            {/* Default checkbox */}
            <label className="flex items-center gap-2.5 text-xs font-medium text-[#475569] cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isDefault}
                onChange={(e) => setFormData((p) => ({ ...p, isDefault: e.target.checked }))}
                className="rounded border-slate-300 text-brand focus:ring-brand"
              />
              <span>Set as default pickup address</span>
            </label>

            {!formData.pinConfirmed && (
              <p className="text-[11px] font-medium text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                Confirm your exact pin on the map above to enable saving.
              </p>
            )}

            {formData.pinConfirmed && !formServiceability.ok && (
              <p className="text-[11px] font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                {formServiceability.title
                  ? `${formServiceability.title}: ${formServiceability.message}`
                  : formServiceability.message}
              </p>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  setEditingId(null);
                }}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !pinValid || !formData.pinConfirmed || !formServiceability.ok}
                className="btn-primary flex-1"
              >
                {saving ? 'Saving...' : editingId ? 'Update address' : 'Save address'}
              </button>
            </div>
          </form>
        )}
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete this address?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.addressType} — ${deleteTarget.address}" from your saved addresses?`
            : ''
        }
        confirmLabel="Delete"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

export default AddressList;
