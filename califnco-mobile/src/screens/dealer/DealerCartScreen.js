import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme';
import { getProductImageSource } from '../../data/productHelpers';
import AppHeader from '../../components/AppHeader';

export default function DealerCartScreen({
  user,
  cart = [],
  deliveryAddress,
  paymentTerm: paymentTermProp,
  onChangePaymentTerm,
  onOpenAddresses,
  onUpdateCartQty,
  onRemoveItem,
  onProceedToCheckout,
  onOpenCatalog,
  onBellPress,
  onOpenProfile
}) {
  const [palletPacking, setPalletPacking] = useState(true);
  const [marketingKit, setMarketingKit] = useState(true);
  const [localPaymentTerm, setLocalPaymentTerm] = useState('razorpay');
  const paymentTerm = paymentTermProp || localPaymentTerm;
  const setPaymentTerm = onChangePaymentTerm || setLocalPaymentTerm;

  const totalUnits = cart.reduce((s, i) => s + i.quantity, 0);
  const wholesaleSubtotal = cart.reduce(
    (s, i) => s + Number(i.who || 0) * i.quantity,
    0
  );
  const retailValue = cart.reduce(
    (s, i) => s + Number(i.ret || 0) * i.quantity,
    0
  );
  const grossProfit = Math.max(0, retailValue - wholesaleSubtotal);

  return (
    <View style={styles.root}>
      <AppHeader
        title="Bulk Wholesale Cart"
        showBell
        onBellPress={onBellPress}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Top Banner */}
        <View style={styles.topRow}>
          <Text style={styles.eyebrow}>B2B WHOLESALE PROCUREMENT</Text>
          <View style={styles.countPill}>
            <Text style={styles.countText}>
              {cart.length} Items • {totalUnits} Units
            </Text>
          </View>
        </View>

        {/* Warehouse Address */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Dispatch Warehouse</Text>
            <TouchableOpacity onPress={onOpenAddresses}>
              <Text style={styles.changeText}>Change</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.addrText}>{deliveryAddress}</Text>
        </View>

        {cart.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="cube-outline" size={42} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>Bulk cart is empty</Text>
            <Text style={styles.emptySub}>
              Add MOQ batches from the Wholesale Catalog to generate a B2B
              order.
            </Text>
            <TouchableOpacity
              style={styles.browseBtn}
              onPress={onOpenCatalog}
            >
              <Text style={styles.browseText}>Open Wholesale Catalog</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {cart.map((item) => {
              const who = Number(item.who || 0);
              const ret = Number(item.ret || 0);
              const itemTotal = who * item.quantity;
              const itemProfit = Math.max(0, (ret - who) * item.quantity);

              return (
                <View key={item.id} style={styles.itemCard}>
                  <View style={styles.itemTop}>
                    <Image
                      source={getProductImageSource(item)}
                      style={styles.thumb}
                    />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <View style={styles.itemTitleRow}>
                        <Text style={styles.itemName} numberOfLines={2}>
                          {item.name}
                        </Text>
                        <TouchableOpacity onPress={() => onRemoveItem(item.id)}>
                          <Ionicons
                            name="trash-outline"
                            size={16}
                            color={COLORS.textMuted}
                          />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.itemPrice}>
                        ₹{who.toLocaleString('en-IN')} / unit • MOQ:{' '}
                        {item.min || 1}
                      </Text>
                      <Text style={styles.marginLine}>
                        Est. Gross Profit: ₹{itemProfit.toLocaleString('en-IN')}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.itemBottom}>
                    <View style={styles.stepper}>
                      <TouchableOpacity
                        style={styles.stepBtn}
                        onPress={() => onUpdateCartQty(item.id, -1)}
                      >
                        <Text style={styles.stepText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{item.quantity} units</Text>
                      <TouchableOpacity
                        style={styles.stepBtn}
                        onPress={() => onUpdateCartQty(item.id, 1)}
                      >
                        <Text style={styles.stepText}>+</Text>
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.batchTotal}>
                      ₹{itemTotal.toLocaleString('en-IN')}
                    </Text>
                  </View>
                </View>
              );
            })}

            {/* Pallet & Logistics Options */}
            <View style={styles.card}>
              <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
                Pallet & Logistics Options
              </Text>

              <TouchableOpacity
                style={styles.optRow}
                onPress={() => setPalletPacking((p) => !p)}
              >
                <Ionicons
                  name={palletPacking ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={COLORS.navy}
                />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.optTitle}>
                    Wooden Pallet Packing + Strapping
                  </Text>
                  <Text style={styles.optSub}>
                    Moisture-resistant bulk transit protection
                  </Text>
                </View>
                <Text style={styles.freeTag}>FREE</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.optRow, { marginTop: 8 }]}
                onPress={() => setMarketingKit((p) => !p)}
              >
                <Ionicons
                  name={marketingKit ? 'checkbox' : 'square-outline'}
                  size={20}
                  color={COLORS.navy}
                />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.optTitle}>
                    Marketing Standees & Brochures
                  </Text>
                  <Text style={styles.optSub}>
                    Showroom POS display kit included
                  </Text>
                </View>
                <Text style={styles.freeTag}>FREE</Text>
              </TouchableOpacity>
            </View>

            {/* Commercial Payment Terms */}
            <View style={styles.card}>
              <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
                Commercial Payment Terms
              </Text>

              <TouchableOpacity
                style={[
                  styles.payOpt,
                  paymentTerm === 'razorpay' && styles.payOptActive
                ]}
                onPress={() => setPaymentTerm('razorpay')}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.optTitle}>
                    Corporate Card / Razorpay Test Mode
                  </Text>
                  <Text style={styles.optSub}>
                    Instant UPI, Cards or NetBanking settlement
                  </Text>
                </View>
                <Ionicons
                  name={
                    paymentTerm === 'razorpay'
                      ? 'radio-button-on'
                      : 'radio-button-off'
                  }
                  size={20}
                  color={COLORS.navy}
                />
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.payOpt,
                  paymentTerm === 'net30' && styles.payOptActive
                ]}
                onPress={() => setPaymentTerm('net30')}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.optTitle}>
                    Net-30 Commercial Credit / Pay Later
                  </Text>
                  <Text style={styles.optSub}>
                    Pay invoice within 30 days of dispatch
                  </Text>
                </View>
                <Ionicons
                  name={
                    paymentTerm === 'net30'
                      ? 'radio-button-on'
                      : 'radio-button-off'
                  }
                  size={20}
                  color={COLORS.navy}
                />
              </TouchableOpacity>
            </View>

            {/* Price Breakdown */}
            <View style={styles.card}>
              <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
                Price Breakdown
              </Text>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>
                  Wholesale Subtotal ({totalUnits} units)
                </Text>
                <Text style={styles.rowVal}>
                  ₹{wholesaleSubtotal.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>GST (18% ITC Claimable)</Text>
                <Text style={styles.rowVal}>Included</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.rowLabel}>Insured Commercial Freight</Text>
                <Text style={styles.freeTag}>FREE</Text>
              </View>

              <View style={styles.divider} />

              <View style={styles.row}>
                <Text style={styles.totalLabel}>Total Payable</Text>
                <Text style={styles.totalVal}>
                  ₹{wholesaleSubtotal.toLocaleString('en-IN')}
                </Text>
              </View>

              <View style={styles.profitBox}>
                <Text style={styles.profitLabel}>
                  Est. Retail Market Value: ₹{retailValue.toLocaleString('en-IN')}
                </Text>
                <Text style={styles.profitVal}>
                  Est. Gross Profit: ₹{grossProfit.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {cart.length > 0 && (
        <View style={styles.bottomBar}>
          <View>
            <Text style={styles.bottomLabel}>Total Payable</Text>
            <Text style={styles.bottomPrice}>
              ₹{wholesaleSubtotal.toLocaleString('en-IN')}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={onProceedToCheckout}
          >
            <Text style={styles.checkoutText}>Proceed to Bulk Checkout</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 110 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.teal,
    letterSpacing: 0.6
  },
  countPill: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10
  },
  countText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.text },
  changeText: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
  addrText: { fontSize: 12.5, color: COLORS.textSecondary },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  emptyTitle: { fontSize: 15.5, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 5,
    marginBottom: 14
  },
  browseBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12
  },
  browseText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  itemCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10
  },
  itemTop: { flexDirection: 'row', alignItems: 'center' },
  thumb: {
    width: 62,
    height: 62,
    borderRadius: 10,
    backgroundColor: COLORS.borderSoft
  },
  itemTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start'
  },
  itemName: { flex: 1, fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  itemPrice: { fontSize: 12, color: COLORS.textMuted, marginTop: 3 },
  marginLine: { fontSize: 11.5, fontWeight: '700', color: COLORS.tealDark, marginTop: 2 },
  itemBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
    paddingTop: 10,
    marginTop: 10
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
  stepText: { fontSize: 15, fontWeight: '700', color: COLORS.navy },
  qtyText: { fontSize: 12.5, fontWeight: '700', color: COLORS.text, paddingHorizontal: 8 },
  batchTotal: { fontSize: 15.5, fontWeight: '800', color: COLORS.navy },
  optRow: { flexDirection: 'row', alignItems: 'center' },
  optTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  optSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 1 },
  freeTag: { fontSize: 11.5, fontWeight: '800', color: COLORS.tealDark },
  payOpt: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 8
  },
  payOptActive: {
    backgroundColor: COLORS.cyanSoft,
    borderColor: COLORS.teal
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4
  },
  rowLabel: { fontSize: 13, color: COLORS.textSecondary },
  rowVal: { fontSize: 13, fontWeight: '700', color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  totalLabel: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  totalVal: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  profitBox: {
    backgroundColor: COLORS.mintLight,
    borderRadius: 10,
    padding: 10,
    marginTop: 10,
    gap: 3
  },
  profitLabel: { fontSize: 11.5, color: COLORS.textSecondary },
  profitVal: { fontSize: 13, fontWeight: '800', color: COLORS.tealDark },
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
  bottomLabel: { fontSize: 11, color: COLORS.textMuted },
  bottomPrice: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  checkoutBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  checkoutText: { color: COLORS.white, fontSize: 13.5, fontWeight: '700' }
});
