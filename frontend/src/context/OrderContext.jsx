import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { placeCartDetailsOrder } from '../services/orderService';
import { extractOrderServiceEntries } from '../utils/orderFulfillment';
import { trackEvent, trackRevenue } from '../utils/analytics';

const OrderContext = createContext();

const CART_STORAGE_KEY = 'andes_web_cart_v2';
const CART_MODE_STORAGE_KEY = 'andes_web_cart_mode_v2';
const CART_BILLING_MODE_STORAGE_KEY = 'andes_web_cart_billing_mode_v2';

export const useOrder = () => useContext(OrderContext);

const readStoredCart = () => {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const readStoredMode = () => {
  try {
    const mode = localStorage.getItem(CART_MODE_STORAGE_KEY);
    return mode === 'regular' || mode === 'instant' ? mode : null;
  } catch {
    return null;
  }
};

const readStoredBillingMode = (initialCart) => {
  if (!Array.isArray(initialCart) || initialCart.length === 0) return '';
  try {
    const mode = localStorage.getItem(CART_BILLING_MODE_STORAGE_KEY);
    return mode === 'plan' ? 'plan' : 'paid';
  } catch {
    return 'paid';
  }
};

export const OrderProvider = ({ children }) => {
  const { currentUser } = useAuth();
  const [cart, setCart] = useState(readStoredCart);
  const [preferences, setPreferences] = useState({});
  const [schedule, setSchedule] = useState({ pickup: null, delivery: null });
  const [cartMode, setCartMode] = useState(readStoredMode);
  const [cartBillingMode, setCartBillingMode] = useState(() =>
    readStoredBillingMode(readStoredCart())
  );

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    if (cart.length === 0) {
      if (cartMode !== null) setCartMode(null);
      if (cartBillingMode !== '') setCartBillingMode('');
      try {
        localStorage.removeItem(CART_MODE_STORAGE_KEY);
        localStorage.removeItem(CART_BILLING_MODE_STORAGE_KEY);
      } catch {
        // ignore storage errors
      }
      return;
    }
    try {
      if (cartMode) {
        localStorage.setItem(CART_MODE_STORAGE_KEY, cartMode);
      } else {
        localStorage.removeItem(CART_MODE_STORAGE_KEY);
      }
      if (cartBillingMode) {
        localStorage.setItem(CART_BILLING_MODE_STORAGE_KEY, cartBillingMode);
      }
    } catch {
      // ignore storage errors
    }
  }, [cart.length, cartMode, cartBillingMode]);

  const addToCart = useCallback(
    (item, quantity = 1, serviceMode = 'regular', options = {}) => {
      const { asPlan, forceReplace = false, unlimited = false } = options || {};
      const plan =
        typeof asPlan === 'boolean'
          ? asPlan
          : cartBillingMode === 'plan' && cart.some((i) => i.id === item.id);
      const wantBillingMode = unlimited ? 'plan' : plan ? 'plan' : 'paid';

      if (!forceReplace) {
        if (cart.length > 0 && cartMode && cartMode !== serviceMode) {
          return {
            conflict: true,
            conflictType: 'service_mode',
            currentMode: cartMode,
            wantMode: serviceMode,
          };
        }
        if (
          !unlimited &&
          cart.length > 0 &&
          cartBillingMode &&
          cartBillingMode !== wantBillingMode
        ) {
          return {
            conflict: true,
            conflictType: 'billing_mode',
            currentBillingMode: cartBillingMode,
            wantBillingMode,
          };
        }
      }

      if (forceReplace) {
        setCartMode(serviceMode);
        setCartBillingMode(wantBillingMode);
        setCart([{ ...item, quantity, serviceMode }]);
      } else {
        if (cart.length === 0 || !cartMode) {
          setCartMode(serviceMode);
        }
        if (cart.length === 0 || !cartBillingMode) {
          setCartBillingMode(wantBillingMode);
        }
        setCart((prev) => {
          const existing = prev.find((i) => i.id === item.id);
          if (existing) {
            return prev.map((i) =>
              i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
            );
          }
          return [...prev, { ...item, quantity, serviceMode }];
        });
      }

      trackEvent('Service Added to Cart', {
        service_id: item.serviceId || item.id,
        service_name: item.displayName || item.name,
        category: item.mainCategory || 'general',
        price: Number(item.price || 0),
        quantity: Number(quantity || 1),
        mode: serviceMode,
        service_mode: serviceMode === 'instant' ? 'instant_4h' : 'standard_24h',
        billing_mode: wantBillingMode,
        force_replace: Boolean(forceReplace),
        cart_item_count_before: cart.length,
      });
      return { conflict: false };
    },
    [cart, cartMode, cartBillingMode]
  );

  const removeFromCart = useCallback((itemId) => {
    setCart((prev) => {
      const removed = prev.find((i) => i.id === itemId);
      trackEvent('Service Removed from Cart', {
        service_id: itemId,
        service_name: removed?.displayName || removed?.name,
        category: removed?.mainCategory || 'general',
        mode: removed?.serviceMode || cartMode || 'regular',
      });
      return prev.filter((i) => i.id !== itemId);
    });
  }, [cartMode]);

  const updateQuantity = useCallback((itemId, newQuantity) => {
    if (newQuantity < 1) {
      setCart((prev) => {
        const removed = prev.find((i) => i.id === itemId);
        trackEvent('Service Removed from Cart', {
          service_id: itemId,
          service_name: removed?.displayName || removed?.name,
          reason: 'quantity_zero',
        });
        return prev.filter((i) => i.id !== itemId);
      });
      return;
    }
    setCart((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing && existing.quantity !== newQuantity) {
        trackEvent('Cart Quantity Updated', {
          service_id: itemId,
          service_name: existing.displayName || existing.name,
          previous_quantity: existing.quantity,
          new_quantity: newQuantity,
          mode: existing.serviceMode || cartMode || 'regular',
        });
      }
      return prev.map((i) => (i.id === itemId ? { ...i, quantity: newQuantity } : i));
    });
  }, [cartMode]);

  const clearCart = useCallback(() => {
    setCart([]);
    setCartMode(null);
    setCartBillingMode('');
    trackEvent('Cart Cleared');
  }, []);

  /**
   * Populate the cart from a previous `cartdetails` order so one-click Reorder works.
   */
  const reorderFromOrder = useCallback((order, catalogServices = []) => {
    const entries = extractOrderServiceEntries(order);
    const isInstant = Boolean(order?.ultraFastDelivery);
    const mode = isInstant ? 'instant' : 'regular';

    const items = [];
    entries.forEach((entry) => {
      const qty = entry.unit === 'kg' && entry.weight > 0 ? entry.weight : Number(entry.qty || 0);
      if (qty <= 0) return;
      const cleanName = entry.name;
      const match = catalogServices.find(
        (s) =>
          Boolean(s.instantOnly) === isInstant &&
          (s.name?.toLowerCase() === cleanName.toLowerCase() ||
            s.displayName?.toLowerCase() === cleanName.toLowerCase())
      );

      if (match) {
        items.push({
          id: match.id,
          serviceId: match.serviceId || match.id,
          name: match.name,
          displayName: match.displayName || match.name,
          price: match.price,
          unit: match.unit,
          mainCategory: match.mainCategory || 'general',
          isSpecialKgService: Boolean(match.isSpecialKgService),
          image: match.image || null,
          quantity: qty,
          serviceMode: mode,
        });
      } else {
        const rate = Number(entry.rate || 0);
        if (rate <= 0) return;
        const unit = entry.unit || 'piece';
        items.push({
          id: `reorder_${entry.key}`,
          serviceId: entry.key,
          name: cleanName,
          displayName: cleanName,
          price: rate,
          unit: unit === 'regular' || unit === 'instant' ? 'piece' : unit,
          mainCategory: 'general',
          isSpecialKgService: unit === 'kg',
          image: null,
          quantity: qty,
          serviceMode: mode,
        });
      }
    });

    if (items.length === 0) return false;
    setCart(items);
    setCartMode(mode);
    setCartBillingMode('paid');
    trackEvent('Reorder Clicked', { item_count: items.length, mode });
    return true;
  }, []);

  const placeOrder = useCallback(
    async (orderDetails) => {
      if (!currentUser) {
        throw new Error('Please sign in to place your order.');
      }

      const finalName = String(
        orderDetails.customerName ||
          currentUser.name ||
          currentUser.fullName ||
          currentUser.displayName ||
          ''
      ).trim();
      if (finalName.length < 2) {
        throw new Error('Please enter your full name to place an order.');
      }

      const finalPhone = orderDetails.userPhone || currentUser.mobile || currentUser.phoneNumber || '';
      if (!finalPhone || String(finalPhone).replace(/\D/g, '').length < 10) {
        throw new Error('A valid 10-digit mobile number is required to place an order.');
      }

      const created = await placeCartDetailsOrder({
        user: currentUser,
        customerName: finalName,
        cart,
        cartMode: orderDetails.ultraFastDelivery ? 'instant' : cartMode || 'regular',
        addressObj: orderDetails.deliveryAddress,
        contactPhone: finalPhone,
        pickupDate: orderDetails.pickupDate,
        pickupTime: orderDetails.pickupTime || orderDetails.deliverySlot || 'Today · 6:00 PM - 10:00 PM',
        dropDate: orderDetails.dropDate,
        dropTime: orderDetails.dropTime || 'Tomorrow · 6:00 PM - 10:00 PM',
        addPaperBag: false,
        riderTip: Math.max(0, Number(orderDetails.riderTip || 0)),
        convenienceFee: Number(orderDetails.convenienceFee || 0),
        deliveryFee: Number(orderDetails.deliveryFee || 0),
        otherCharges: Number(orderDetails.otherCharges || 0),
        couponCode: orderDetails.couponCode || null,
        couponDiscount: Number(orderDetails.couponDiscount || 0),
        walletAmountUsed: Number(orderDetails.walletAmountUsed || 0),
        paymentMethod: orderDetails.paymentMethod || 'cod',
        paymentId: orderDetails.paymentId || null,
        paymentStatus: orderDetails.paymentStatus || 'pending',
        paymentGateway: orderDetails.paymentGateway || null,
        proceedWithIroningAnyway: Boolean(orderDetails.proceedWithIroningAnyway),
        specialInstructions: String(orderDetails.specialInstructions || '').trim(),
        highDemandAreaHit: Boolean(orderDetails.highDemandAreaHit),
        subscriptionOrderFields: orderDetails.subscriptionOrderFields || null,
      });

      const resolvedMode = orderDetails.ultraFastDelivery ? 'instant' : cartMode || 'regular';
      const cartSubtotal = cart.reduce(
        (acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 0),
        0
      );
      const orderTotal = Number(orderDetails.finalTotal ?? cartSubtotal ?? 0);
      const itemCount = cart.reduce((acc, item) => acc + Number(item.quantity || 0), 0);

      trackEvent('Order Placed', {
        order_id: created?.id || null,
        mode: resolvedMode,
        item_count: itemCount,
        total_amount: orderTotal,
        payment_method: orderDetails.paymentMethod || 'cod',
        coupon_code: orderDetails.couponCode || null,
        coupon_discount: Number(orderDetails.couponDiscount || 0),
        wallet_amount_used: Number(orderDetails.walletAmountUsed || 0),
        rider_tip: Math.max(0, Number(orderDetails.riderTip || 0)),
        subscription_covered: Boolean(orderDetails.subscriptionOrderFields),
      });

      if (orderTotal > 0) {
        trackRevenue({
          productId: resolvedMode === 'instant' ? 'laundry_order_instant' : 'laundry_order_regular',
          price: orderTotal,
          quantity: 1,
          revenueType: 'order',
          properties: {
            order_id: created?.id || null,
            payment_method: orderDetails.paymentMethod || 'cod',
            mode: resolvedMode,
          },
        });
      }

      clearCart();
      return created;
    },
    [currentUser, cart, cartMode, clearCart]
  );

  const totalItems = cart.reduce((acc, item) => acc + Number(item.quantity || 0), 0);
  const totalPrice = cart.reduce(
    (acc, item) => acc + Number(item.price || 0) * Number(item.quantity || 0),
    0
  );

  const isPlanCart = cartBillingMode === 'plan' && cart.length > 0;

  const value = {
    cart,
    cartMode,
    cartBillingMode,
    isPlanCart,
    preferences,
    schedule,
    addToCart,
    removeFromCart,
    updateQuantity,
    setPreferences,
    setSchedule,
    placeOrder,
    clearCart,
    reorderFromOrder,
    totalItems,
    totalPrice,
  };

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
};
