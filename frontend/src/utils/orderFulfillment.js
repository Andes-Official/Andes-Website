export const PURE_STORE_ADDRESS_RE =
  /^(store\s*walk[-\s]*in|walk[-\s]*in|andes(\s+laundry(\s+store)?)?|dark\s*store|self\s*pickup|store\s*pickup|counter|shop|unknown|n\/a|-)$/i;

const PAST_STATUSES = new Set([
  'delivered',
  'delivered_at_next_door',
  'completed',
  'cancelled',
  'canceled',
]);

function cleanLower(val) {
  return String(val ?? '').toLowerCase().trim();
}

export function extractOrderAddress(order) {
  if (!order || typeof order !== 'object') return '';
  const candidates = [
    order.location?.userEnteredAddress,
    order.location?.address,
    typeof order.deliveryAddress === 'string'
      ? order.deliveryAddress
      : order.deliveryAddress?.address || order.deliveryAddress?.addressLine,
    order.address,
    order.formattedAddress,
    order.pickupAddress,
    order.customerAddress,
    order.area,
  ];
  for (const c of candidates) {
    if (typeof c === 'string' && c.trim()) return c.trim();
  }
  return '';
}

export function getOrderFulfillmentInfo(order) {
  const id = String(order?.id ?? '');
  const src = cleanLower(order?.orderSource || order?.orderChannel || order?.source || order?.channel);
  const isWalkIn =
    order?.isWalkIn === true ||
    src === 'walk_in' ||
    src === 'walkin' ||
    src === 'store_walk_in' ||
    id.startsWith('walkin_');

  const rawAddress = extractOrderAddress(order);
  const addrIsStoreOnly = !rawAddress || PURE_STORE_ADDRESS_RE.test(rawAddress);

  const isStorePickup =
    order?.isStorePickup === true ||
    (isWalkIn && (order?.deliverySelected === false || addrIsStoreOnly));

  const isWalkInHomeDelivery = isWalkIn && !isStorePickup;

  if (isStorePickup) {
    return {
      isWalkIn: true,
      isStorePickup: true,
      isWalkInHomeDelivery: false,
      channelType: 'walk_in',
      badgeLabel: 'Store Walk-In · Counter Pickup',
      shortBadgeLabel: 'Store Walk-In',
      fulfillmentLabel: 'Store Walk-In (Counter Pickup)',
      badgeTone: 'blue',
    };
  }

  if (isWalkInHomeDelivery) {
    return {
      isWalkIn: true,
      isStorePickup: false,
      isWalkInHomeDelivery: true,
      channelType: 'walk_in',
      badgeLabel: 'Store Walk-In · Home Delivery',
      shortBadgeLabel: 'Walk-In · Delivery',
      fulfillmentLabel: 'Store Walk-In (Home Delivery)',
      badgeTone: 'indigo',
    };
  }

  if (src === 'whatsapp' || src === 'whatsapp_order') {
    return {
      isWalkIn: false,
      isStorePickup: false,
      isWalkInHomeDelivery: false,
      channelType: 'whatsapp',
      badgeLabel: 'WhatsApp Order',
      shortBadgeLabel: 'WhatsApp',
      fulfillmentLabel: 'WhatsApp Order (Doorstep)',
      badgeTone: 'emerald',
    };
  }

  if (src === 'phone_call' || src === 'phone' || src === 'call') {
    return {
      isWalkIn: false,
      isStorePickup: false,
      isWalkInHomeDelivery: false,
      channelType: 'phone_call',
      badgeLabel: 'Phone Order',
      shortBadgeLabel: 'Phone Order',
      fulfillmentLabel: 'Phone Order (Doorstep)',
      badgeTone: 'amber',
    };
  }

  return {
    isWalkIn: false,
    isStorePickup: false,
    isWalkInHomeDelivery: false,
    channelType: 'online',
    badgeLabel: '',
    shortBadgeLabel: '',
    fulfillmentLabel: 'Doorstep Pickup & Delivery',
    badgeTone: 'slate',
  };
}

export function formatOrderDisplayNumber(order) {
  const num = order?.globalOrderNumber;
  if (num !== null && num !== undefined && String(num).trim() !== '' && Number(num) > 0) {
    return `#${String(num).trim()}`;
  }
  const id = String(order?.id ?? '').trim();
  return id ? `#${id.slice(-8).toUpperCase()}` : '#ORDER';
}

export function isPastOrderStatus(rawStatus) {
  const s = cleanLower(rawStatus || 'pending');
  return PAST_STATUSES.has(s) || s.includes('cancel');
}

function cleanServiceName(raw) {
  return String(raw || 'Service')
    .replace(/_(regular|instant|premium|deal)$/i, '')
    .trim() || 'Service';
}

export function extractOrderServiceEntries(order) {
  const rawServices = order?.services;
  const ratesMap = order?.serviceRates && typeof order.serviceRates === 'object' ? order.serviceRates : {};
  const costsMap = order?.serviceItemCosts && typeof order.serviceItemCosts === 'object' ? order.serviceItemCosts : {};
  const unitsMap = order?.serviceUnits && typeof order.serviceUnits === 'object' ? order.serviceUnits : {};
  const bdKgItems = Array.isArray(order?.breakdown?.perKg?.items) ? order.breakdown.perKg.items : [];
  const bdPcItems = Array.isArray(order?.breakdown?.perPiece?.items) ? order.breakdown.perPiece.items : [];
  const normKey = (s) => cleanServiceName(s).toLowerCase().replace(/\s+/g, ' ').trim();
  const findBd = (arr, nm) => arr.find((it) => normKey(it?.name || it?.serviceName || it?.service) === normKey(nm));

  const seen = new Set();
  const out = [];

  if (Array.isArray(rawServices) && rawServices.length > 0) {
    rawServices.forEach((item, idx) => {
      if (typeof item === 'string') {
        const name = cleanServiceName(item);
        const nk = normKey(name);
        if (seen.has(nk)) return;
        seen.add(nk);
        const bd = findBd(bdPcItems, name) || findBd(bdKgItems, name);
        const rate = Number(bd?.rate ?? ratesMap[item] ?? ratesMap[name] ?? 0) || 0;
        const amount = Number(bd?.subtotal ?? bd?.amount ?? costsMap[item] ?? costsMap[name] ?? rate) || 0;
        out.push({
          key: `${name}_${idx}`,
          name,
          qty: 1,
          weight: 0,
          unit: 'piece',
          rate,
          amount,
          displayQty: '× 1',
        });
        return;
      }
      if (!item || typeof item !== 'object') return;
      const rawName = item.name || item.serviceName || item.service || 'Service';
      const name = cleanServiceName(rawName);
      const nk = normKey(name);
      if (seen.has(nk)) return;
      seen.add(nk);
      const bdKg = findBd(bdKgItems, name);
      const bdPc = findBd(bdPcItems, name);
      const qty = Number(item.quantity ?? item.pieces ?? item.qty ?? bdPc?.quantity ?? 0) || 0;
      const weight = Number(item.weight ?? item.kg ?? bdKg?.weight ?? 0) || 0;
      const unit = cleanLower(item.unit || unitsMap[rawName] || unitsMap[name] || (bdKg || weight > 0 ? 'kg' : 'piece'));
      const rate = Number(item.rate ?? item.price ?? bdKg?.rate ?? bdPc?.rate ?? ratesMap[rawName] ?? ratesMap[name] ?? 0) || 0;
      const isKg = unit === 'kg';
      const isWeighedKg = isKg && weight > 0;
      const bdAmt = Number(isWeighedKg ? (bdKg?.subtotal ?? bdKg?.amount) : (bdPc?.subtotal ?? bdPc?.amount)) || 0;
      const explicitCost = Number(item.totalCost ?? item.totalPrice ?? item.subtotal ?? item.amount ?? costsMap[rawName] ?? costsMap[name] ?? 0) || 0;
      const amount = isKg
        ? (isWeighedKg ? (bdAmt || explicitCost || (rate > 0 ? Math.round(weight * rate) : 0)) : (bdAmt || explicitCost || 0))
        : (bdAmt || explicitCost || (rate > 0 ? Math.round((qty > 0 ? qty : 1) * rate) : 0));
      const displayQty = isKg
        ? (isWeighedKg
            ? `${weight} kg${qty > 0 ? ` (${qty} pcs)` : ''}`
            : (qty > 0 ? `Weight pending (${qty} pcs)` : 'Weight pending'))
        : `× ${qty > 0 ? qty : 1}`;
      out.push({
        key: `${name}_${idx}`,
        name,
        qty: qty > 0 ? qty : isKg ? 0 : 1,
        weight,
        unit: isKg ? 'kg' : unit || 'piece',
        rate,
        amount,
        displayQty,
      });
    });
  } else if (rawServices && typeof rawServices === 'object' && !Array.isArray(rawServices)) {
    const keys = Object.keys(rawServices);
    keys.forEach((rawKey) => {
      const val = rawServices[rawKey];
      const name = cleanServiceName(rawKey);
      const nk = normKey(name);
      if (seen.has(nk)) return;
      seen.add(nk);
      const bdKg = findBd(bdKgItems, name);
      const bdPc = findBd(bdPcItems, name);
      const unit = cleanLower(unitsMap[rawKey] || unitsMap[name] || (bdKg ? 'kg' : 'piece'));
      const isObj = val && typeof val === 'object';
      const qty = isObj
        ? Number(val.quantity ?? val.qty ?? val.count ?? val.pieces ?? 1) || 1
        : Number(val) || 1;
      const weight = isObj ? Number(val.weight ?? val.kg ?? bdKg?.weight ?? 0) || 0 : Number(bdKg?.weight ?? 0) || 0;
      const rate = Number((isObj ? val.rate ?? val.price : null) ?? bdKg?.rate ?? bdPc?.rate ?? ratesMap[rawKey] ?? ratesMap[name] ?? 0) || 0;
      const isKg = unit === 'kg';
      const isWeighedKg = isKg && weight > 0;
      const bdAmt = Number(isWeighedKg ? (bdKg?.subtotal ?? bdKg?.amount) : (bdPc?.subtotal ?? bdPc?.amount)) || 0;
      const explicitCost = Number(costsMap[rawKey] ?? costsMap[name] ?? 0) || 0;
      const amount = isKg
        ? (isWeighedKg ? (bdAmt || explicitCost || (rate > 0 ? Math.round(weight * rate) : 0)) : (bdAmt || explicitCost || 0))
        : (bdAmt || explicitCost || (rate > 0 ? Math.round(qty * rate) : 0));
      out.push({
        key: rawKey,
        name,
        qty: qty > 0 ? qty : isKg ? 0 : 1,
        weight,
        unit: isKg ? 'kg' : unit || 'piece',
        rate,
        amount,
        displayQty: isKg
          ? (isWeighedKg
              ? `${weight} kg${qty > 0 ? ` (${qty} pcs)` : ''}`
              : (qty > 0 ? `Weight pending (${qty} pcs)` : 'Weight pending'))
          : `× ${qty}`,
      });
    });
  }

  // Merge extraServices (e.g. Shirt/Pant added from Manager Web / Rider App)
  if (Array.isArray(order?.extraServices)) {
    order.extraServices.forEach((extra, idx) => {
      if (!extra || typeof extra !== 'object') return;
      const rawName = extra.name || extra.serviceName || extra.service || '';
      const name = cleanServiceName(rawName);
      const nk = normKey(name);
      if (!nk || seen.has(nk)) return;
      seen.add(nk);
      const bdKg = findBd(bdKgItems, name);
      const bdPc = findBd(bdPcItems, name);
      const isKg = Boolean(bdKg) || cleanLower(extra.unit) === 'kg';
      const qty = Number(extra.quantity ?? extra.qty ?? extra.pieces ?? bdPc?.quantity ?? 1) || 1;
      const weight = isKg ? Number(extra.weight ?? extra.weightKg ?? bdKg?.weight ?? 0) || 0 : 0;
      const rate = Number(extra.rate ?? extra.price ?? bdKg?.rate ?? bdPc?.rate ?? ratesMap[rawName] ?? ratesMap[name] ?? 0) || 0;
      const bdAmt = Number(isKg ? (bdKg?.subtotal ?? bdKg?.amount) : (bdPc?.subtotal ?? bdPc?.amount)) || 0;
      const amount = bdAmt || Number(costsMap[rawName] ?? costsMap[name] ?? 0) || (rate > 0 ? Math.round((isKg ? weight : qty) * rate) : 0);
      out.push({
        key: `extra_${name}_${idx}`,
        name,
        qty,
        weight,
        unit: isKg ? 'kg' : 'piece',
        rate,
        amount,
        displayQty: isKg && weight > 0 ? `${weight} kg (${qty} pcs)` : `× ${qty}`,
      });
    });
  }

  // Include any billed breakdown lines missing from services / extraServices
  [...bdKgItems.map((it) => ({ it, isKg: true })), ...bdPcItems.map((it) => ({ it, isKg: false }))].forEach(({ it, isKg }, idx) => {
    const name = cleanServiceName(it?.name || it?.serviceName || it?.service || '');
    const nk = normKey(name);
    if (!nk || seen.has(nk)) return;
    seen.add(nk);
    const qty = Number(it?.quantity ?? it?.qty ?? it?.pieces ?? (isKg ? 0 : 1)) || 0;
    const weight = isKg ? Number(it?.weight ?? it?.kg ?? 0) || 0 : 0;
    const rate = Number(it?.rate ?? 0) || 0;
    const amount = Number(it?.subtotal ?? it?.amount ?? 0) || (rate > 0 ? Math.round((isKg ? weight : qty) * rate) : 0);
    out.push({
      key: `bd_${name}_${idx}`,
      name,
      qty,
      weight,
      unit: isKg ? 'kg' : 'piece',
      rate,
      amount,
      displayQty: isKg && weight > 0 ? `${weight} kg${qty > 0 ? ` (${qty} pcs)` : ''}` : `× ${qty > 0 ? qty : 1}`,
    });
  });

  if (out.length > 0) return out;

  if (typeof order?.service === 'string' && order.service.trim()) {
    const name = cleanServiceName(order.service);
    const qty = Number(order.clothesCount ?? order.totalPieces ?? order.totalItems ?? 1) || 1;
    const weight = Number(order.clothesWeightKg ?? order.weight ?? 0) || 0;
    const rate = Number(ratesMap[order.service] ?? ratesMap[name] ?? 0) || 0;
    return [
      {
        key: name,
        name,
        qty,
        weight,
        unit: weight > 0 ? 'kg' : 'piece',
        rate,
        amount: rate > 0 ? Math.round((weight > 0 ? weight : qty) * rate) : 0,
        displayQty: weight > 0 ? `${weight} kg (${qty} pcs)` : `× ${qty}`,
      },
    ];
  }

  return [];
}

export function formatWalkInCollectionSchedule(order, formatSlot = (s) => s) {
  const rawDate = String(order?.dropDate || order?.dropDay || '').trim();
  const rawSlot = String(
    order?.dropSlot || order?.walkInRequestedTime || order?.deliveryTime || order?.dropTime || ''
  ).trim();
  const formattedSlot = rawSlot ? formatSlot(rawSlot) : '';

  let formattedDate = '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
    const [y, m, d] = rawDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    if (!Number.isNaN(dt.getTime())) {
      formattedDate = dt.toLocaleDateString('en-IN', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      });
    }
  } else if (rawDate) {
    formattedDate = rawDate;
  }

  if (formattedDate && formattedSlot) {
    return `${formattedDate} · ${formattedSlot}`;
  }
  if (formattedDate) return formattedDate;
  if (formattedSlot) return formattedSlot;

  const info = getOrderFulfillmentInfo(order);
  return info.isStorePickup ? 'Ready in 24–48h at store' : 'Scheduled';
}
