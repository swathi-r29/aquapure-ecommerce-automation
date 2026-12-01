import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Modal,
  TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useTheme } from '../theme';
import { getProductImageSource, getProductMeta } from '../data/productHelpers';
import AppHeader from '../components/AppHeader';

export default function CartScreen({
  user,
  isDealer,
  cart,
  deliveryAddress,
  onOpenAddresses,
  onUpdateAddress,
  onUpdateCartQty,
  onRemoveItem,
  amcAdded,
  onToggleAmc,
  couponApplied,
  onToggleCoupon,
  onProceedToCheckout,
  onBrowseProducts,
  onBellPress,
  onOpenProfile
}) {
  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [tempAddress, setTempAddress] = useState(deliveryAddress);
  const { colors } = useTheme();

  const getPrice = (item) => Number(isDealer ? item.who : item.ret) || 0;

  const itemsTotal = cart.reduce(
    (sum, item) => sum + getPrice(item) * item.quantity,
    0
  );
  const mrpTotal = cart.reduce((sum, item) => {
    const meta = getProductMeta(item, isDealer);
    return sum + meta.mrp * item.quantity;
  }, 0);

  const amcPrice = amcAdded ? 1999 : 0;
  const discount =
    couponApplied && itemsTotal > 0
      ? Math.min(1500, Math.round(itemsTotal * 0.1))
      : 0;
  const totalAmount = Math.max(0, itemsTotal + amcPrice - discount);
  const totalSavings = Math.max(0, mrpTotal - itemsTotal) + discount + (amcAdded ? 851 : 0) + 1499;

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Shopping Cart"
        showBell
        onBellPress={onBellPress}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Trust & Cart ID Row */}
        <View style={styles.trustRow}>
          <View style={styles.trustLeft}>
            <Ionicons name="shield-checkmark" size={14} color={COLORS.teal} />
            <Text style={styles.trustText}>
              100% Genuine AquaPure Certified Products
            </Text>
          </View>
          <Text style={styles.cartIdText}>Cart ID: #AQ-8921</Text>
        </View>

        {/* Deliver To Card */}
        <View style={styles.card}>
          <View style={styles.deliverTop}>
            <View style={styles.deliverLeft}>
              <View style={styles.pinBox}>
                <Ionicons name="location-outline" size={18} color={COLORS.teal} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={styles.deliverTitleRow}>
                  <Text style={styles.deliverTitle}>Deliver to: Home</Text>
                  <View style={styles.primaryPill}>
                    <Text style={styles.primaryPillText}>Primary</Text>
                  </View>
                </View>
                <Text style={styles.deliverAddr} numberOfLines={2}>
                  {deliveryAddress}
                </Text>
              </View>
            </View>
            <TouchableOpacity
              onPress={() => {
                if (onOpenAddresses) {
                  onOpenAddresses();
                } else {
                  setTempAddress(deliveryAddress);
                  setAddressModalOpen(true);
                }
              }}
            >
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.etaBox}>
            <Ionicons name="car-outline" size={15} color={COLORS.tealDark} />
            <Text style={styles.etaText}>
              Estimated Delivery: Tomorrow by 2:00 PM (Free Express)
            </Text>
          </View>
        </View>

        {/* Unlocked Free Delivery Banner */}
        <View style={styles.unlockedCard}>
          <View style={styles.unlockedTop}>
            <Text style={styles.unlockedTitle}>
              Unlocked: Free Delivery & Pro Installation
            </Text>
            <Text style={styles.savedPillText}>₹1,499 Saved</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
          <View style={styles.unlockedBottom}>
            <Text style={styles.unlockedSub}>✓ ₹0 Delivery Fee</Text>
            <Text style={styles.unlockedSub}>✓ ₹0 Certified Tech Visit</Text>
          </View>
        </View>

        {/* Items in Bag Header */}
        <View style={styles.bagHeader}>
          <Text style={styles.bagTitle}>Items in Bag ({cart.length})</Text>
          <Text style={styles.warrantySub}>Standard 1-Year Unit Warranty</Text>
        </View>

        {cart.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="bag-outline" size={40} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>Your shopping bag is empty</Text>
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={onBrowseProducts}
            >
              <Text style={styles.browseBtnText}>Explore Purifiers</Text>
            </TouchableOpacity>
          </View>
        ) : (
          cart.map((item) => {
            const meta = getProductMeta(item, isDealer);
            const unitPrice = getPrice(item);
            const savedEach = Math.max(0, meta.mrp - unitPrice);

            return (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemTopRow}>
                  <Image
                    source={getProductImageSource(item)}
                    style={styles.itemThumb}
                  />
                  <View style={styles.itemBody}>
                    <View style={styles.itemNameRow}>
                      <Text style={styles.itemName} numberOfLines={2}>
                        {item.name}
                      </Text>
                      <TouchableOpacity
                        onPress={() => onRemoveItem(item.id)}
                        style={{ padding: 4 }}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={16}
                          color={COLORS.textMuted}
                        />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.itemSub}>{meta.subtitle}</Text>

                    <View style={styles.itemPriceRow}>
                      <Text style={styles.itemPrice}>
                        ₹{unitPrice.toLocaleString('en-IN')}
                      </Text>
                      <Text style={styles.itemMrp}>
                        ₹{meta.mrp.toLocaleString('en-IN')}
                      </Text>
                      {savedEach > 0 && (
                        <Text style={styles.itemSaved}>
                          Saved ₹{savedEach.toLocaleString('en-IN')}
                        </Text>
                      )}
                    </View>

                    <View style={styles.itemControlsRow}>
                      <View style={styles.stepper}>
                        <TouchableOpacity
                          style={styles.stepBtn}
                          onPress={() => onUpdateCartQty(item.id, -1)}
                        >
                          <Text style={styles.stepBtnText}>-</Text>
                        </TouchableOpacity>
                        <Text style={styles.stepQty}>{item.quantity}</Text>
                        <TouchableOpacity
                          style={styles.stepBtn}
                          onPress={() => onUpdateCartQty(item.id, 1)}
                        >
                          <Text style={styles.stepBtnText}>+</Text>
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.inStockText}>In Stock</Text>
                    </View>
                  </View>
                </View>

                <View style={styles.freeKitStrip}>
                  <Ionicons
                    name="checkmark-circle"
                    size={14}
                    color={COLORS.tealDark}
                  />
                  <Text style={styles.freeKitText}>
                    Includes Free Pre-Filter & Install Kit (₹1,200 value)
                  </Text>
                </View>
              </View>
            );
          })
        )}

        {/* AquaPure Care AMC Card */}
        <View style={styles.amcCard}>
          <View style={styles.amcHeader}>
            <View style={styles.amcTitleWrap}>
              <View style={styles.amcIcon}>
                <Ionicons
                  name="shield-checkmark"
                  size={18}
                  color={COLORS.white}
                />
              </View>
              <View>
                <Text style={styles.amcTitle}>AquaPure Care AMC</Text>
                <Text style={styles.amcSub}>
                  1-Year Complete Purifier Protection
                </Text>
              </View>
            </View>
            <View style={styles.amcOffBadge}>
              <Text style={styles.amcOffText}>30% OFF</Text>
            </View>
          </View>

          <View style={styles.amcBullets}>
            <Text style={styles.amcBullet}>
              ✓ 3 Free genuine filter & membrane replacements
            </Text>
            <Text style={styles.amcBullet}>
              ✓ Unlimited breakdown visits & electrical coverage
            </Text>
            <Text style={styles.amcBullet}>
              ✓ Zero labor charges & priority scheduling
            </Text>
          </View>

          <View style={styles.amcFooter}>
            <View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={styles.amcPrice}>₹1,999</Text>
                <Text style={styles.amcMrp}>₹2,850</Text>
              </View>
              <Text style={styles.amcBilled}>Billed annually</Text>
            </View>

            <TouchableOpacity
              style={[styles.amcBtn, amcAdded && styles.amcBtnAdded]}
              onPress={onToggleAmc}
            >
              <Text
                style={[styles.amcBtnText, amcAdded && styles.amcBtnTextAdded]}
              >
                {amcAdded ? 'Added ✓' : '+ Add Plan'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Coupons & Offers */}
        <View style={styles.card}>
          <View style={styles.couponHeader}>
            <Text style={styles.cardTitle}>Coupons & Offers</Text>
            <Text style={styles.activeOffersText}>1 Active</Text>
          </View>

          <View style={styles.couponBox}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Text style={styles.couponCode}>AQUAPURE10</Text>
                <View style={styles.appliedPill}>
                  <Text style={styles.appliedPillText}>
                    {couponApplied ? 'Applied' : 'Available'}
                  </Text>
                </View>
              </View>
              <Text style={styles.couponDesc}>
                -₹{discount.toLocaleString('en-IN')} Instant Cart Discount
              </Text>
            </View>

            <TouchableOpacity onPress={onToggleCoupon}>
              <Text style={styles.removeCouponText}>
                {couponApplied ? 'Remove' : 'Apply'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Price Details Card */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 12 }]}>
            Price Details
          </Text>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>
              Items Total ({cart.length} items)
            </Text>
            <Text style={styles.priceVal}>
              ₹{itemsTotal.toLocaleString('en-IN')}
            </Text>
          </View>

          {amcAdded && (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>AquaPure Care AMC (1 Yr)</Text>
              <Text style={styles.priceVal}>₹1,999</Text>
            </View>
          )}

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Instant Promo Discount</Text>
            <Text style={styles.discountText}>
              -₹{discount.toLocaleString('en-IN')}
            </Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Professional Installation</Text>
            <Text style={styles.freeText}>FREE ₹999</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Insured Shipping & Handling</Text>
            <Text style={styles.freeText}>FREE ₹500</Text>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Estimated Taxes (GST 18%)</Text>
            <Text style={styles.priceVal}>Included</Text>
          </View>

          <View style={styles.totalDivider} />

          <View style={styles.priceRow}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalVal}>
              ₹{totalAmount.toLocaleString('en-IN')}
            </Text>
          </View>

          {cart.length > 0 && (
            <View style={styles.savingsBanner}>
              <Ionicons name="sparkles" size={14} color={COLORS.tealDark} />
              <Text style={styles.savingsBannerText}>
                You save ₹{totalSavings.toLocaleString('en-IN')} on this order!
              </Text>
            </View>
          )}
        </View>

        <View style={styles.securityFooter}>
          <Text style={styles.secText}>🔒 256-Bit SSL Encrypted</Text>
          <Text style={styles.secText}>↺ 7-Day Free Returns</Text>
        </View>
      </ScrollView>

      {/* Sticky Bottom Checkout Bar */}
      {cart.length > 0 && (
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomSub}>Payable Amount</Text>
            <Text style={styles.bottomAmount}>
              ₹{totalAmount.toLocaleString('en-IN')}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={onProceedToCheckout}
          >
            <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      )}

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
                  if (tempAddress.trim()) onUpdateAddress(tempAddress.trim());
                  setAddressModalOpen(false);
                }}
              >
                <Text style={{ color: COLORS.white, fontWeight: '700' }}>
                  Save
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
  scrollContent: { padding: 14, paddingBottom: 110 },
  trustRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  trustLeft: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  trustText: { fontSize: 11, fontWeight: '600', color: COLORS.textSecondary },
  cartIdText: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  deliverTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  deliverLeft: { flexDirection: 'row', flex: 1, gap: 10, paddingRight: 8 },
  pinBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.cyanSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  deliverTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  deliverTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  primaryPill: {
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6
  },
  primaryPillText: { fontSize: 10, fontWeight: '700', color: COLORS.navy },
  deliverAddr: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  changeLink: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
  etaBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.mintLight,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 10
  },
  etaText: { fontSize: 11.5, fontWeight: '600', color: COLORS.tealDark },
  unlockedCard: {
    backgroundColor: COLORS.blueSoft,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.blueBorder,
    marginBottom: 14
  },
  unlockedTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  unlockedTitle: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  savedPillText: { fontSize: 11.5, fontWeight: '800', color: COLORS.tealDark },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.white,
    marginVertical: 8,
    overflow: 'hidden'
  },
  progressFill: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.teal
  },
  unlockedBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  unlockedSub: { fontSize: 11, fontWeight: '600', color: COLORS.tealDark },
  bagHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  bagTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  warrantySub: { fontSize: 11, color: COLORS.textMuted },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 10,
    marginBottom: 14
  },
  browseBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12
  },
  browseBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 13 },
  itemCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  itemTopRow: { flexDirection: 'row', gap: 12 },
  itemThumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: COLORS.borderSoft
  },
  itemBody: { flex: 1 },
  itemNameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  itemName: { flex: 1, fontSize: 14, fontWeight: '700', color: COLORS.text },
  itemSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  itemPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 6
  },
  itemPrice: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  itemMrp: {
    fontSize: 11.5,
    color: COLORS.textLight,
    textDecorationLine: 'line-through'
  },
  itemSaved: { fontSize: 11, fontWeight: '700', color: COLORS.tealDark },
  itemControlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 4
  },
  stepBtn: { width: 26, height: 26, alignItems: 'center', justifyContent: 'center' },
  stepBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.navy },
  stepQty: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: 8
  },
  inStockText: { fontSize: 11.5, fontWeight: '700', color: COLORS.tealDark },
  freeKitStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.mintLight,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 10
  },
  freeKitText: { fontSize: 11, fontWeight: '600', color: COLORS.tealDark },
  amcCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.blueBorder,
    marginBottom: 12
  },
  amcHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10
  },
  amcTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  amcIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center'
  },
  amcTitle: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  amcSub: { fontSize: 11.5, color: COLORS.teal },
  amcOffBadge: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  amcOffText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  amcBullets: { gap: 4, marginBottom: 12 },
  amcBullet: { fontSize: 12, color: COLORS.textSecondary },
  amcFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
    paddingTop: 10
  },
  amcPrice: { fontSize: 16, fontWeight: '800', color: COLORS.text },
  amcMrp: {
    fontSize: 12,
    color: COLORS.textLight,
    textDecorationLine: 'line-through'
  },
  amcBilled: { fontSize: 10.5, color: COLORS.textMuted },
  amcBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10
  },
  amcBtnAdded: {
    backgroundColor: COLORS.successBg
  },
  amcBtnText: { color: COLORS.white, fontSize: 12.5, fontWeight: '700' },
  amcBtnTextAdded: { color: COLORS.tealDark },
  couponHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.text },
  activeOffersText: { fontSize: 12, fontWeight: '700', color: COLORS.teal },
  couponBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.mintLight,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0'
  },
  couponCode: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy },
  appliedPill: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6
  },
  appliedPillText: { fontSize: 10, fontWeight: '700', color: COLORS.tealDark },
  couponDesc: { fontSize: 11.5, color: COLORS.tealDark, marginTop: 3 },
  removeCouponText: { fontSize: 12.5, fontWeight: '700', color: COLORS.danger },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5
  },
  priceLabel: { fontSize: 13, color: COLORS.textSecondary },
  priceVal: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  discountText: { fontSize: 13, fontWeight: '700', color: COLORS.tealDark },
  freeText: { fontSize: 13, fontWeight: '700', color: COLORS.tealDark },
  totalDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 8
  },
  totalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  totalVal: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  savingsBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.blueSoft,
    borderRadius: 10,
    paddingVertical: 8,
    marginTop: 10
  },
  savingsBannerText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  securityFooter: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 18,
    marginTop: 4
  },
  secText: { fontSize: 11, color: COLORS.textMuted, fontWeight: '600' },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  bottomSub: { fontSize: 11, color: COLORS.textMuted },
  bottomAmount: { fontSize: 19, fontWeight: '800', color: COLORS.navy },
  checkoutBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  checkoutBtnText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 24
  },
  addrModal: { backgroundColor: COLORS.white, borderRadius: 18, padding: 20 },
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
  addrActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  saveAddrBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10
  }
});
