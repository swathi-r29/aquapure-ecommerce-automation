import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useTheme } from '../theme';
import { getProductImageSource } from '../data/productHelpers';
import AppHeader from '../components/AppHeader';
import RazorpayTestModal from '../components/RazorpayTestModal';

function getEstimatedDeliveryDate() {
  const eta = new Date();
  eta.setDate(eta.getDate() + 2);
  return eta.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: '2-digit',
    month: 'short'
  });
}

export default function CheckoutScreen({
  user,
  isDealer,
  cart,
  amcAdded: amcProp,
  onToggleAmc,
  couponApplied: couponProp,
  onToggleCoupon,
  initialPaymentMethod = 'razorpay',
  deliveryAddress,
  onOpenAddresses,
  onUpdateAddress,
  onUpdateCartQty,
  onBack,
  onCompleteOrder,
  onTrackOrder,
  onOpenProfile
}) {
  const [paymentMethod, setPaymentMethod] = useState(initialPaymentMethod);
  const [localAmcAdded, setLocalAmcAdded] = useState(false);
  const amcAdded = amcProp !== undefined ? amcProp : localAmcAdded;
  const toggleAmc = onToggleAmc || (() => setLocalAmcAdded((p) => !p));
  const [localCouponApplied, setLocalCouponApplied] = useState(true);
  const couponApplied = couponProp !== undefined ? couponProp : localCouponApplied;
  const toggleCoupon = onToggleCoupon || (() => setLocalCouponApplied((p) => !p));

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [tempAddress, setTempAddress] = useState(deliveryAddress);
  const [razorpayModalOpen, setRazorpayModalOpen] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const { colors } = useTheme();

  const etaDateLabel = getEstimatedDeliveryDate();
  const getPrice = (item) => Number(isDealer ? item.who : item.ret) || 0;

  const subtotal = cart.reduce(
    (sum, item) => sum + getPrice(item) * item.quantity,
    0
  );
  const amcFee = !isDealer && amcAdded && cart.length > 0 ? 1999 : 0;
  const discount =
    !isDealer && couponApplied && subtotal > 0
      ? Math.min(1500, Math.round(subtotal * 0.1))
      : 0;
  const totalPayable = Math.max(0, subtotal + amcFee - discount);
  const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const finalizeOrder = async (paymentDetails = {}) => {
    setSubmitting(true);
    try {
      const orderNum = `#AQP-${Math.floor(10000 + Math.random() * 90000)}`;
      const firstItemName = cart[0]?.name || 'AquaPure Order';
      await onCompleteOrder({
        orderNumber: orderNum,
        totalAmount: totalPayable,
        discountAmount: discount,
        couponCode: !isDealer && couponApplied ? 'AQUAPURE10' : null,
        deliveryAddress,
        paymentMethod,
        paymentStatus:
          paymentMethod === 'razorpay'
            ? 'paid_test_mode'
            : paymentMethod === 'net30'
            ? 'net30_credit'
            : 'pay_on_delivery',
        razorpayPaymentId: paymentDetails.razorpayPaymentId || null
      });
      setConfirmedOrder({
        orderNumber: orderNum,
        itemName: firstItemName,
        totalAmount: totalPayable
      });
    } catch (err) {
      Alert.alert('Checkout Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePlaceOrder = () => {
    if (cart.length === 0) {
      Alert.alert('Cart Empty', 'Add at least one item to place an order.');
      return;
    }
    if (paymentMethod === 'razorpay') {
      setRazorpayModalOpen(true);
    } else {
      finalizeOrder();
    }
  };

  const currentStep = confirmedOrder ? 3 : 2;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Checkout & Order Confirmation"
        showBack
        onBack={onBack}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 3-Step Progress Bar */}
        <View style={styles.stepperCard}>
          <View style={styles.stepItem}>
            <View style={[styles.stepCircle, styles.stepCircleDone]}>
              <Ionicons name="checkmark" size={14} color={COLORS.navy} />
            </View>
            <Text style={styles.stepLabelDone}>Address</Text>
          </View>

          <View style={[styles.stepLine, styles.stepLineActive]} />

          <View style={styles.stepItem}>
            <View
              style={[
                styles.stepCircle,
                currentStep === 2 ? styles.stepCircleActive : styles.stepCircleDone
              ]}
            >
              {currentStep > 2 ? (
                <Ionicons name="checkmark" size={14} color={COLORS.navy} />
              ) : (
                <Text style={styles.stepNumActive}>2</Text>
              )}
            </View>
            <Text
              style={
                currentStep === 2 ? styles.stepLabelActive : styles.stepLabelDone
              }
            >
              Payment
            </Text>
          </View>

          <View
            style={[
              styles.stepLine,
              currentStep === 3 && styles.stepLineActive
            ]}
          />

          <View style={styles.stepItem}>
            <View
              style={[
                styles.stepCircle,
                currentStep === 3 ? styles.stepCircleDone : styles.stepCircleIdle
              ]}
            >
              {currentStep === 3 ? (
                <Ionicons name="checkmark" size={14} color={COLORS.navy} />
              ) : (
                <Text style={styles.stepNumIdle}>3</Text>
              )}
            </View>
            <Text
              style={
                currentStep === 3 ? styles.stepLabelActive : styles.stepLabelIdle
              }
            >
              Confirm
            </Text>
          </View>
        </View>

        {confirmedOrder ? (
          /* Order Confirmed Card */
          <View style={styles.confirmedCard}>
            <View style={styles.confirmedIconWrap}>
              <Ionicons
                name="checkmark-circle-outline"
                size={40}
                color={COLORS.tealDark}
              />
            </View>

            <Text style={styles.confirmedEyebrow}>ORDER CONFIRMED</Text>
            <Text style={styles.confirmedTitle}>
              Thank you for choosing pure water!
            </Text>
            <Text style={styles.confirmedSub}>
              Your {confirmedOrder.itemName} is being prepared for dispatch.
            </Text>

            <View style={styles.confirmedMetaBox}>
              <View style={styles.confirmedMetaRow}>
                <Text style={styles.confirmedMetaLabel}>Order ID</Text>
                <Text style={styles.confirmedMetaVal}>
                  {confirmedOrder.orderNumber}
                </Text>
              </View>
              <View style={styles.confirmedMetaRow}>
                <Text style={styles.confirmedMetaLabel}>Expected Delivery</Text>
                <Text style={styles.confirmedMetaTeal}>
                  {etaDateLabel} • 10 AM - 2 PM
                </Text>
              </View>
            </View>

            <TouchableOpacity style={styles.trackBtn} onPress={onTrackOrder}>
              <Ionicons name="car-outline" size={18} color={COLORS.navy} />
              <Text style={styles.trackBtnText}>Track Order</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {/* Delivery Address Card */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={styles.addrTitleRow}>
                  <View style={styles.pinCircle}>
                    <Ionicons
                      name="location-outline"
                      size={18}
                      color={COLORS.navy}
                    />
                  </View>
                  <View>
                    <Text style={styles.smallMuted}>Delivery Address</Text>
                    <Text style={styles.cardHeading}>Home</Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.changeBtn}
                  onPress={() => {
                    if (onOpenAddresses) {
                      onOpenAddresses();
                    } else {
                      setTempAddress(deliveryAddress);
                      setAddressModalOpen(true);
                    }
                  }}
                >
                  <Text style={styles.changeBtnText}>Change</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.addressBox}>
                <Text style={styles.addressText}>{deliveryAddress}</Text>
              </View>

              <View style={styles.deliveryEtaRow}>
                <Ionicons
                  name="car-outline"
                  size={15}
                  color={COLORS.tealDark}
                />
                <Text style={styles.deliveryEtaText}>
                  Free installation & delivery by {etaDateLabel}
                </Text>
              </View>
            </View>

            {/* Order Summary Card */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardHeading}>Order Summary</Text>
                <View style={styles.itemCountPill}>
                  <Text style={styles.itemCountText}>
                    {totalQty} {totalQty === 1 ? 'Item' : 'Items'}
                  </Text>
                </View>
              </View>

              {cart.length === 0 ? (
                <Text style={styles.emptyCart}>
                  Your cart is empty. Add products from Home to checkout.
                </Text>
              ) : (
                cart.map((item) => (
                  <View key={item.id} style={styles.summaryItemBox}>
                    <Image
                      source={getProductImageSource(item)}
                      style={styles.itemThumb}
                    />
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={styles.itemCat}>{item.cat}</Text>
                      <View style={styles.itemQtyRow}>
                        <Text style={styles.itemQtyText}>
                          Qty: {item.quantity}
                        </Text>
                        <View style={styles.miniStepper}>
                          <TouchableOpacity
                            style={styles.miniStepBtn}
                            onPress={() => onUpdateCartQty(item.id, -1)}
                          >
                            <Text style={styles.miniStepText}>-</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={styles.miniStepBtn}
                            onPress={() => onUpdateCartQty(item.id, 1)}
                          >
                            <Text style={styles.miniStepText}>+</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                    <Text style={styles.itemTotal}>
                      ₹{(getPrice(item) * item.quantity).toLocaleString('en-IN')}
                    </Text>
                  </View>
                ))
              )}

              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>Subtotal</Text>
                <Text style={styles.breakdownVal}>
                  ₹{subtotal.toLocaleString('en-IN')}
                </Text>
              </View>

              {!isDealer && (
                <TouchableOpacity
                  style={styles.breakdownRow}
                  onPress={toggleAmc}
                >
                  <View style={styles.couponRow}>
                    <Text style={styles.breakdownLabel}>AquaPure Care AMC (1 Yr)</Text>
                    <View
                      style={[
                        styles.couponBadge,
                        !amcAdded && styles.couponBadgeOff
                      ]}
                    >
                      <Text style={styles.couponBadgeText}>
                        {amcAdded ? 'ADDED ✓' : '+ ADD ₹1,999'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.breakdownVal}>
                    {amcAdded ? '₹1,999' : '₹0'}
                  </Text>
                </TouchableOpacity>
              )}

              {!isDealer && (
                <TouchableOpacity
                  style={styles.breakdownRow}
                  onPress={toggleCoupon}
                >
                  <View style={styles.couponRow}>
                    <Text style={styles.breakdownLabel}>Coupon</Text>
                    <View
                      style={[
                        styles.couponBadge,
                        !couponApplied && styles.couponBadgeOff
                      ]}
                    >
                      <Text style={styles.couponBadgeText}>
                        {couponApplied ? 'AQUAPURE10' : 'APPLY AQUAPURE10'}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.discountVal}>
                    {couponApplied ? `-₹${discount.toLocaleString('en-IN')}` : '₹0'}
                  </Text>
                </TouchableOpacity>
              )}

              <View style={styles.breakdownRow}>
                <Text style={styles.breakdownLabel}>
                  Delivery & Installation
                </Text>
                <Text style={styles.freeDeliveryText}>Free Delivery</Text>
              </View>

              <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Total</Text>
                <Text style={styles.totalVal}>
                  ₹{totalPayable.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>

            {/* Payment Method Card */}
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <Text style={styles.cardHeading}>Payment Method</Text>
                <View style={styles.testModePill}>
                  <Text style={styles.testModeText}>Test Mode</Text>
                </View>
              </View>

              <TouchableOpacity
                style={[
                  styles.payOption,
                  paymentMethod === 'razorpay' && styles.payOptionSelected
                ]}
                onPress={() => setPaymentMethod('razorpay')}
              >
                <View style={styles.payIconBox}>
                  <Ionicons
                    name="wallet-outline"
                    size={20}
                    color={COLORS.white}
                  />
                </View>
                <View style={styles.payTextWrap}>
                  <View style={styles.payTitleRow}>
                    <Text style={styles.payTitle}>Razorpay</Text>
                    <View style={styles.recPill}>
                      <Text style={styles.recText}>Recommended</Text>
                    </View>
                  </View>
                  <Text style={styles.paySub}>UPI / Cards / NetBanking</Text>
                </View>
                <View
                  style={[
                    styles.radioOuter,
                    paymentMethod === 'razorpay' && styles.radioOuterActive
                  ]}
                >
                  {paymentMethod === 'razorpay' && (
                    <View style={styles.radioInner} />
                  )}
                </View>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.payOption,
                  paymentMethod === 'cod' && styles.payOptionSelected
                ]}
                onPress={() => setPaymentMethod('cod')}
              >
                <View style={[styles.payIconBox, styles.payIconBoxMuted]}>
                  <Ionicons
                    name="cash-outline"
                    size={20}
                    color={COLORS.navy}
                  />
                </View>
                <View style={styles.payTextWrap}>
                  <Text style={styles.payTitle}>Pay on Delivery</Text>
                  <Text style={styles.paySub}>UPI or Cash at doorstep</Text>
                </View>
                <View
                  style={[
                    styles.radioOuter,
                    paymentMethod === 'cod' && styles.radioOuterActive
                  ]}
                >
                  {paymentMethod === 'cod' && (
                    <View style={styles.radioInner} />
                  )}
                </View>
              </TouchableOpacity>

              {isDealer && (
                <TouchableOpacity
                  style={[
                    styles.payOption,
                    paymentMethod === 'net30' && styles.payOptionSelected
                  ]}
                  onPress={() => setPaymentMethod('net30')}
                >
                  <View style={[styles.payIconBox, styles.payIconBoxMuted]}>
                    <Ionicons
                      name="business-outline"
                      size={20}
                      color={COLORS.navy}
                    />
                  </View>
                  <View style={styles.payTextWrap}>
                    <Text style={styles.payTitle}>Net-30 Commercial Credit</Text>
                    <Text style={styles.paySub}>Pay B2B invoice within 30 days</Text>
                  </View>
                  <View
                    style={[
                      styles.radioOuter,
                      paymentMethod === 'net30' && styles.radioOuterActive
                    ]}
                  >
                    {paymentMethod === 'net30' && (
                      <View style={styles.radioInner} />
                    )}
                  </View>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={styles.placeOrderBtn}
                onPress={handlePlaceOrder}
                disabled={submitting || cart.length === 0}
              >
                <Text style={styles.placeOrderText}>
                  {submitting
                    ? 'Processing...'
                    : `Place Order ₹${totalPayable.toLocaleString('en-IN')}`}
                </Text>
                <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      {/* Razorpay Test Account Gateway Modal */}
      <RazorpayTestModal
        visible={razorpayModalOpen}
        amount={totalPayable}
        customerName={user?.name}
        onClose={() => setRazorpayModalOpen(false)}
        onSuccess={(details) => {
          setRazorpayModalOpen(false);
          finalizeOrder(details);
        }}
      />

      {/* Change Address Modal */}
      <Modal
        visible={addressModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddressModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.addrModal}>
            <Text style={styles.addrModalTitle}>Update Delivery Address</Text>
            <TextInput
              style={styles.addrInput}
              value={tempAddress}
              onChangeText={setTempAddress}
              multiline
              numberOfLines={3}
            />
            <View style={styles.addrActions}>
              <TouchableOpacity
                onPress={() => setAddressModalOpen(false)}
                style={{ padding: 10 }}
              >
                <Text style={{ color: COLORS.textMuted, fontWeight: '600' }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.saveAddrBtn}
                onPress={() => {
                  if (tempAddress.trim()) {
                    onUpdateAddress(tempAddress.trim());
                  }
                  setAddressModalOpen(false);
                }}
              >
                <Text style={{ color: COLORS.white, fontWeight: '700' }}>
                  Save Address
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 110 },
  stepperCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  stepItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepCircleDone: {
    backgroundColor: COLORS.cyanBright
  },
  stepCircleActive: {
    backgroundColor: COLORS.navy
  },
  stepCircleIdle: {
    backgroundColor: COLORS.border
  },
  stepNumActive: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700'
  },
  stepNumIdle: {
    color: COLORS.textMuted,
    fontSize: 12,
    fontWeight: '700'
  },
  stepLabelDone: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text
  },
  stepLabelActive: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.navy
  },
  stepLabelIdle: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textMuted
  },
  stepLine: {
    flex: 1,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: 8
  },
  stepLineActive: {
    backgroundColor: COLORS.cyanBright
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  addrTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  pinCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  smallMuted: {
    fontSize: 11.5,
    color: COLORS.textMuted
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text
  },
  changeBtn: {
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 14
  },
  changeBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navy
  },
  addressBox: {
    backgroundColor: COLORS.blueSoft,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10
  },
  addressText: {
    fontSize: 13,
    color: COLORS.text,
    lineHeight: 18
  },
  deliveryEtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  deliveryEtaText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.tealDark
  },
  itemCountPill: {
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  itemCountText: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.navy
  },
  emptyCart: {
    textAlign: 'center',
    color: COLORS.textMuted,
    paddingVertical: 16
  },
  summaryItemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.blueSoft,
    borderRadius: 14,
    padding: 10,
    marginBottom: 12
  },
  itemThumb: {
    width: 56,
    height: 56,
    borderRadius: 10,
    backgroundColor: COLORS.white
  },
  itemInfo: {
    flex: 1,
    marginLeft: 10,
    paddingRight: 8
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text
  },
  itemCat: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2
  },
  itemQtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4
  },
  itemQtyText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary
  },
  miniStepper: {
    flexDirection: 'row',
    gap: 6
  },
  miniStepBtn: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  miniStepText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.navy
  },
  itemTotal: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text
  },
  breakdownRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6
  },
  breakdownLabel: {
    fontSize: 13.5,
    color: COLORS.textSecondary
  },
  breakdownVal: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.text
  },
  couponRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  couponBadge: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  couponBadgeOff: {
    backgroundColor: COLORS.borderSoft
  },
  couponBadgeText: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.tealDark
  },
  discountVal: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.tealDark
  },
  freeDeliveryText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.tealDark
  },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.blueSoft,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 8
  },
  totalLabel: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.text
  },
  totalVal: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.navy
  },
  testModePill: {
    backgroundColor: COLORS.borderSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10
  },
  testModeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.textSecondary
  },
  payOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 10
  },
  payOptionSelected: {
    backgroundColor: COLORS.cyanSoft,
    borderColor: COLORS.cyanBright
  },
  payIconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12
  },
  payIconBoxMuted: {
    backgroundColor: COLORS.borderSoft
  },
  payTextWrap: {
    flex: 1
  },
  payTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  payTitle: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.text
  },
  recPill: {
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8
  },
  recText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.navy
  },
  paySub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2
  },
  radioOuter: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: COLORS.textLight,
    alignItems: 'center',
    justifyContent: 'center'
  },
  radioOuterActive: {
    borderColor: COLORS.navy
  },
  radioInner: {
    width: 11,
    height: 11,
    borderRadius: 5.5,
    backgroundColor: COLORS.navy
  },
  placeOrderBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6
  },
  placeOrderText: {
    color: COLORS.white,
    fontSize: 15.5,
    fontWeight: '700'
  },
  confirmedCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    padding: 22,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  confirmedIconWrap: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: COLORS.successBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14
  },
  confirmedEyebrow: {
    fontSize: 11.5,
    fontWeight: '800',
    color: COLORS.tealDark,
    letterSpacing: 1
  },
  confirmedTitle: {
    fontSize: 21,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
    marginTop: 6
  },
  confirmedSub: {
    fontSize: 13,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 19
  },
  confirmedMetaBox: {
    width: '100%',
    backgroundColor: COLORS.blueSoft,
    borderRadius: 14,
    padding: 14,
    gap: 8,
    marginBottom: 16
  },
  confirmedMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  confirmedMetaLabel: {
    fontSize: 13,
    color: COLORS.textMuted
  },
  confirmedMetaVal: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text
  },
  confirmedMetaTeal: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.tealDark
  },
  trackBtn: {
    width: '100%',
    backgroundColor: COLORS.cyanBright,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  trackBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.navy
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 24
  },
  addrModal: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 20
  },
  addrModalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12
  },
  addrInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 13.5,
    color: COLORS.text,
    textAlignVertical: 'top',
    marginBottom: 14
  },
  addrActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10
  },
  saveAddrBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10
  }
});
