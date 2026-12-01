import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useTheme } from '../theme';
import AppHeader from '../components/AppHeader';
import InvoiceModal from '../components/InvoiceModal';

const STATUS_STEP_INDEX = {
  placed: 0,
  processing: 1,
  dispatched: 2,
  delivered: 3
};

export default function OrdersScreen({
  user,
  orders = [],
  services = [],
  onOpenServiceModal,
  onBellPress,
  onOpenProfile
}) {
  const [segment, setSegment] = useState('active');
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const { colors } = useTheme();

  const activeOrders = orders.filter((o) => o.status !== 'delivered');
  const completedOrders = orders.filter((o) => o.status === 'delivered');

  const formatDate = (ts) => {
    if (!ts?.seconds) return 'Just now';
    return new Date(ts.seconds * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const renderTimeline = (status) => {
    const idx = STATUS_STEP_INDEX[status] ?? 0;
    const steps = [
      { label: 'Order Placed', sub: 'Synced to Califnco Admin' },
      { label: 'Processing', sub: 'Quality check & packaging' },
      { label: 'Dispatched', sub: 'Out for delivery & installation' },
      { label: 'Delivered', sub: 'Completed at doorstep' }
    ];

    return (
      <View style={styles.timelineList}>
        {steps.map((step, i) => {
          const done = i <= idx;
          const active = i === idx;
          return (
            <View key={step.label} style={styles.timelineRow}>
              <View style={styles.timelineLeftCol}>
                <View
                  style={[
                    styles.tDot,
                    done && styles.tDotDone,
                    active && styles.tDotActive
                  ]}
                >
                  {done && (
                    <Ionicons name="checkmark" size={10} color={COLORS.white} />
                  )}
                </View>
                {i < steps.length - 1 && (
                  <View
                    style={[styles.tLine, i < idx && styles.tLineDone]}
                  />
                )}
              </View>
              <View style={styles.timelineContent}>
                <Text
                  style={[
                    styles.tTitle,
                    active && { color: COLORS.tealDark }
                  ]}
                >
                  {step.label}
                </Text>
                <Text style={styles.tSub}>{step.sub}</Text>
              </View>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Orders"
        showBell
        onBellPress={onBellPress}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <View style={styles.segmentBar}>
        {[
          { id: 'active', label: `Active (${activeOrders.length})` },
          { id: 'completed', label: `Completed (${completedOrders.length})` },
          { id: 'amc', label: `Services (${services.length})` }
        ].map((tab) => {
          const active = segment === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[styles.segBtn, active && styles.segBtnActive]}
              onPress={() => setSegment(tab.id)}
            >
              <Text style={[styles.segText, active && styles.segTextActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {segment === 'active' &&
          (activeOrders.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="receipt-outline"
                size={42}
                color={COLORS.textLight}
              />
              <Text style={styles.emptyTitle}>No active orders</Text>
              <Text style={styles.emptySub}>
                Orders you place from the Cart will appear here with live
                status updates.
              </Text>
            </View>
          ) : (
            activeOrders.map((order) => (
              <View key={order.id} style={styles.card}>
                <View style={styles.orderHeaderRow}>
                  <View>
                    <Text style={styles.orderNum}>
                      {order.orderNumber || `#${order.id.slice(0, 8).toUpperCase()}`}
                    </Text>
                    <Text style={styles.orderSub}>
                      {formatDate(order.createdAt)} • {order.role || 'customer'}
                    </Text>
                  </View>
                  <View style={styles.outBadge}>
                    <Text style={styles.outBadgeText}>
                      {(order.status || 'placed').toUpperCase()}
                    </Text>
                  </View>
                </View>

                <View style={styles.itemBox}>
                  <View style={styles.itemIconBox}>
                    <Ionicons name="water" size={20} color={COLORS.teal} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.itemName} numberOfLines={2}>
                      {order.items
                        ?.map((i) => `${i.name} (x${i.quantity})`)
                        .join(', ') || 'Order Items'}
                    </Text>
                    <Text style={styles.itemMeta}>
                      {order.paymentStatus === 'paid_test_mode'
                        ? `Razorpay Test${order.razorpayPaymentId ? ` • ${order.razorpayPaymentId}` : ''}`
                        : 'Pay on Delivery'}
                    </Text>
                  </View>
                  <Text style={styles.itemPrice}>
                    ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
                  </Text>
                </View>

                {order.deliveryAddress && (
                  <Text style={styles.addressLine}>
                    Deliver to: {order.deliveryAddress}
                  </Text>
                )}

                <Text style={styles.timelineHeading}>ORDER TIMELINE</Text>
                {renderTimeline(order.status || 'placed')}

                <TouchableOpacity
                  style={styles.invoiceBtn}
                  onPress={() => setInvoiceOrder(order)}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={15}
                    color={COLORS.navy}
                  />
                  <Text style={styles.invoiceBtnText}>View Tax Invoice</Text>
                </TouchableOpacity>
              </View>
            ))
          ))}

        {segment === 'completed' &&
          (completedOrders.length === 0 ? (
            <View style={styles.emptyCard}>
              <Ionicons
                name="checkmark-done-circle-outline"
                size={42}
                color={COLORS.textLight}
              />
              <Text style={styles.emptyTitle}>No completed orders yet</Text>
              <Text style={styles.emptySub}>
                Delivered orders will be listed here.
              </Text>
            </View>
          ) : (
            completedOrders.map((order) => (
              <View key={order.id} style={styles.card}>
                <View style={styles.orderHeaderRow}>
                  <Text style={styles.pastNum}>
                    {order.orderNumber || `#${order.id.slice(0, 8)}`} •{' '}
                    {formatDate(order.createdAt)}
                  </Text>
                  <View style={styles.deliveredPill}>
                    <Text style={styles.deliveredPillText}>DELIVERED</Text>
                  </View>
                </View>
                <Text style={styles.itemName}>
                  {order.items
                    ?.map((i) => `${i.name} (x${i.quantity})`)
                    .join(', ')}
                </Text>
                <Text style={styles.itemMeta}>
                  Total: ₹{(order.totalAmount || 0).toLocaleString('en-IN')}
                </Text>

                <TouchableOpacity
                  style={styles.invoiceBtn}
                  onPress={() => setInvoiceOrder(order)}
                >
                  <Ionicons
                    name="document-text-outline"
                    size={15}
                    color={COLORS.navy}
                  />
                  <Text style={styles.invoiceBtnText}>View Receipt / Invoice</Text>
                </TouchableOpacity>
              </View>
            ))
          ))}

        {segment === 'amc' && (
          <>
            <TouchableOpacity
              style={styles.bookServiceBtn}
              onPress={onOpenServiceModal}
            >
              <Ionicons name="add-circle-outline" size={18} color={COLORS.white} />
              <Text style={styles.bookServiceText}>
                Book New Service / Technician Visit
              </Text>
            </TouchableOpacity>

            {services.length === 0 ? (
              <View style={styles.emptyCard}>
                <Ionicons
                  name="construct-outline"
                  size={42}
                  color={COLORS.textLight}
                />
                <Text style={styles.emptyTitle}>No service tickets yet</Text>
                <Text style={styles.emptySub}>
                  Book a technician visit above and track it live here.
                </Text>
              </View>
            ) : (
              services.map((srv) => (
                <View key={srv.id} style={styles.card}>
                  <View style={styles.orderHeaderRow}>
                    <Text style={styles.orderNum}>
                      {srv.customerName || 'Service Ticket'}
                    </Text>
                    <View style={styles.outBadge}>
                      <Text style={styles.outBadgeText}>
                        {(srv.status || 'open').toUpperCase()}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.itemName}>{srv.issue}</Text>
                  <Text style={styles.itemMeta}>
                    Slot: {srv.preferredSlot || 'Next Available'} •{' '}
                    {formatDate(srv.createdAt)}
                  </Text>
                </View>
              ))
            )}
          </>
        )}
      </ScrollView>

      <InvoiceModal
        visible={!!invoiceOrder}
        order={invoiceOrder}
        onClose={() => setInvoiceOrder(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  segmentBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft
  },
  segBtn: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: COLORS.bg
  },
  segBtnActive: { backgroundColor: COLORS.navy },
  segText: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted },
  segTextActive: { color: COLORS.white, fontWeight: '700' },
  scrollContent: { padding: 14, paddingBottom: 100 },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 12
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 10
  },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 5,
    lineHeight: 18
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  orderHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  orderNum: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  orderSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 1 },
  outBadge: {
    backgroundColor: COLORS.cyanSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10
  },
  outBadgeText: { fontSize: 10.5, fontWeight: '800', color: COLORS.tealDark },
  itemBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10
  },
  itemIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.cyanSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  itemName: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  itemMeta: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  itemPrice: { fontSize: 14.5, fontWeight: '800', color: COLORS.navy },
  addressLine: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginBottom: 10
  },
  timelineHeading: {
    fontSize: 10.5,
    fontWeight: '800',
    color: COLORS.textMuted,
    letterSpacing: 0.8,
    marginBottom: 8
  },
  timelineList: { marginTop: 2 },
  timelineRow: { flexDirection: 'row', minHeight: 40 },
  timelineLeftCol: { width: 22, alignItems: 'center' },
  tDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tDotDone: { backgroundColor: COLORS.teal },
  tDotActive: {
    backgroundColor: COLORS.cyanBright,
    borderWidth: 3,
    borderColor: COLORS.navy
  },
  tLine: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.border,
    marginVertical: 2
  },
  tLineDone: { backgroundColor: COLORS.teal },
  timelineContent: { flex: 1, paddingBottom: 8, paddingLeft: 8 },
  tTitle: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  tSub: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  pastNum: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  deliveredPill: {
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10
  },
  deliveredPillText: { fontSize: 10.5, fontWeight: '700', color: COLORS.tealDark },
  bookServiceBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14
  },
  bookServiceText: { color: COLORS.white, fontSize: 13.5, fontWeight: '700' },
  invoiceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 10,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: COLORS.blueSoft,
    borderWidth: 1,
    borderColor: COLORS.blueBorder
  },
  invoiceBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy }
});
