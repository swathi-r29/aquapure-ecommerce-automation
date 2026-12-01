import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  ScrollView,
  TouchableOpacity,
  Share
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';

export default function InvoiceModal({ visible, order, onClose }) {
  if (!order) return null;

  const total = Number(order.totalAmount || 0);
  const taxableValue = Math.round(total / 1.18);
  const gstAmount = total - taxableValue;
  const orderNum =
    order.orderNumber || `#${(order.id || 'ORDER').slice(0, 8).toUpperCase()}`;

  const dateStr = order.createdAt?.seconds
    ? new Date(order.createdAt.seconds * 1000).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : 'Recent';

  const handleShare = async () => {
    const lines = [
      `AquaPure by Califnco — Tax Invoice`,
      `Order: ${orderNum}`,
      `Date: ${dateStr}`,
      `Customer: ${order.customerName || 'Customer'}`,
      `Items: ${(order.items || []).map((i) => `${i.name} x${i.quantity}`).join(', ')}`,
      `Taxable Value: ₹${taxableValue.toLocaleString('en-IN')}`,
      `GST (18%): ₹${gstAmount.toLocaleString('en-IN')}`,
      `Total Paid: ₹${total.toLocaleString('en-IN')}`,
      order.razorpayPaymentId
        ? `Razorpay Test ID: ${order.razorpayPaymentId}`
        : `Payment: Pay on Delivery`
    ];
    try {
      await Share.share({ message: lines.join('\n') });
    } catch (_) {}
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.eyebrow}>TAX INVOICE • GST 18%</Text>
              <Text style={styles.title}>{orderNum}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
              <Ionicons name="close" size={24} color={COLORS.text} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={styles.body}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.metaCard}>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Billed To</Text>
                <Text style={styles.metaVal}>
                  {order.customerName || 'Customer'}
                </Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Invoice Date</Text>
                <Text style={styles.metaVal}>{dateStr}</Text>
              </View>
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Payment</Text>
                <Text style={styles.metaVal}>
                  {order.paymentStatus === 'paid_test_mode'
                    ? 'Razorpay (Test Mode)'
                    : 'Pay on Delivery'}
                </Text>
              </View>
              {order.razorpayPaymentId && (
                <View style={styles.metaRow}>
                  <Text style={styles.metaLabel}>Transaction ID</Text>
                  <Text style={styles.metaTeal}>{order.razorpayPaymentId}</Text>
                </View>
              )}
              {order.deliveryAddress && (
                <View style={[styles.metaRow, { alignItems: 'flex-start' }]}>
                  <Text style={styles.metaLabel}>Address</Text>
                  <Text style={[styles.metaVal, { flex: 1, textAlign: 'right' }]}>
                    {order.deliveryAddress}
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.secHeading}>ITEMIZED SUMMARY</Text>
            <View style={styles.itemsCard}>
              {(order.items || []).map((item, idx) => (
                <View key={`${item.id || idx}`} style={styles.itemRow}>
                  <View style={{ flex: 1, paddingRight: 10 }}>
                    <Text style={styles.itemName}>{item.name}</Text>
                    <Text style={styles.itemSub}>
                      Qty: {item.quantity} × ₹
                      {(item.unitPrice || 0).toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <Text style={styles.itemTotal}>
                    ₹
                    {(
                      (item.unitPrice || 0) * (item.quantity || 1)
                    ).toLocaleString('en-IN')}
                  </Text>
                </View>
              ))}

              {order.amcIncluded && (
                <View style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemName}>AquaPure Care AMC (1 Year)</Text>
                    <Text style={styles.itemSub}>Protection Plan</Text>
                  </View>
                  <Text style={styles.itemTotal}>₹1,999</Text>
                </View>
              )}

              <View style={styles.divider} />

              <View style={styles.calcRow}>
                <Text style={styles.calcLabel}>Taxable Value</Text>
                <Text style={styles.calcVal}>
                  ₹{taxableValue.toLocaleString('en-IN')}
                </Text>
              </View>
              <View style={styles.calcRow}>
                <Text style={styles.calcLabel}>CGST + SGST (18%)</Text>
                <Text style={styles.calcVal}>
                  ₹{gstAmount.toLocaleString('en-IN')}
                </Text>
              </View>
              {order.discountAmount > 0 && (
                <View style={styles.calcRow}>
                  <Text style={styles.calcLabel}>
                    Coupon ({order.couponCode || 'DISCOUNT'})
                  </Text>
                  <Text style={styles.discountVal}>
                    -₹{order.discountAmount.toLocaleString('en-IN')}
                  </Text>
                </View>
              )}

              <View style={styles.totalBox}>
                <Text style={styles.totalLabel}>Total Amount</Text>
                <Text style={styles.totalVal}>
                  ₹{total.toLocaleString('en-IN')}
                </Text>
              </View>
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity style={styles.shareBtn} onPress={handleShare}>
              <Ionicons name="share-outline" size={18} color={COLORS.white} />
              <Text style={styles.shareText}>Share / Save Receipt</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end'
  },
  sheet: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '88%'
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 18,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border
  },
  eyebrow: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.teal,
    letterSpacing: 0.8
  },
  title: { fontSize: 18, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  body: { padding: 16 },
  metaCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 8,
    marginBottom: 14
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12
  },
  metaLabel: { fontSize: 12.5, color: COLORS.textMuted },
  metaVal: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  metaTeal: { fontSize: 12, fontWeight: '700', color: COLORS.tealDark },
  secHeading: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
    marginBottom: 8
  },
  itemsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 7
  },
  itemName: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  itemSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  itemTotal: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },
  calcRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4
  },
  calcLabel: { fontSize: 12.5, color: COLORS.textSecondary },
  calcVal: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  discountVal: { fontSize: 12.5, fontWeight: '700', color: COLORS.tealDark },
  totalBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.blueSoft,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 10
  },
  totalLabel: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy },
  totalVal: { fontSize: 17, fontWeight: '800', color: COLORS.navy },
  footer: {
    padding: 16,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border
  },
  shareBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  shareText: { color: COLORS.white, fontSize: 14.5, fontWeight: '700' }
});
