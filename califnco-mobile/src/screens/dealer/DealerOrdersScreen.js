import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme';
import AppHeader from '../../components/AppHeader';
import InvoiceModal from '../../components/InvoiceModal';

export default function DealerOrdersScreen({
  user,
  orders = [],
  onOpenKyc,
  onBellPress,
  onOpenProfile
}) {
  const [tab, setTab] = useState('active');
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  const dealerOrders = orders.filter((o) => o.role === 'dealer');
  const activeOrders = dealerOrders.filter((o) => o.status !== 'delivered');
  const completedOrders = dealerOrders.filter((o) => o.status === 'delivered');
  const totalVolume = dealerOrders.reduce(
    (s, o) => s + Number(o.totalAmount || 0),
    0
  );

  const visibleOrders = tab === 'active' ? activeOrders : completedOrders;

  const formatDate = (ts) => {
    if (!ts?.seconds) return 'Recent';
    return new Date(ts.seconds * 1000).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="Dealer Orders & Tax"
        showBell
        onBellPress={onBellPress}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Partner Banner */}
        <View style={styles.banner}>
          <Text style={styles.firmName}>
            {user?.name || 'Authorized Dealer'}
          </Text>
          <Text style={styles.gstText}>
            {user?.gstin ? `GSTIN: ${user.gstin}` : user?.email}
          </Text>
          <View style={styles.metricsRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Total B2B Volume</Text>
              <Text style={styles.metricVal}>
                ₹{totalVolume.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Partner Status</Text>
              <Text style={[styles.metricVal, { color: COLORS.cyanBright }]}>
                {(user?.status || 'approved').toUpperCase()}
              </Text>
            </View>
          </View>
        </View>

        {/* Segment Tabs */}
        <View style={styles.segRow}>
          <TouchableOpacity
            style={[styles.segBtn, tab === 'active' && styles.segBtnActive]}
            onPress={() => setTab('active')}
          >
            <Text
              style={[styles.segText, tab === 'active' && styles.segTextActive]}
            >
              Active Orders ({activeOrders.length})
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.segBtn, tab === 'completed' && styles.segBtnActive]}
            onPress={() => setTab('completed')}
          >
            <Text
              style={[
                styles.segText,
                tab === 'completed' && styles.segTextActive
              ]}
            >
              Completed ({completedOrders.length})
            </Text>
          </TouchableOpacity>
        </View>

        {visibleOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons name="cube-outline" size={40} color={COLORS.textLight} />
            <Text style={styles.emptyTitle}>No {tab} B2B orders</Text>
            <Text style={styles.emptySub}>
              Wholesale orders placed from your Bulk Cart will appear here in
              real time.
            </Text>
          </View>
        ) : (
          visibleOrders.map((o) => (
            <View key={o.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.orderNum}>
                    {o.orderNumber || `#${o.id.slice(0, 8).toUpperCase()}`}
                  </Text>
                  <Text style={styles.orderDate}>{formatDate(o.createdAt)}</Text>
                </View>
                <View style={styles.statusPill}>
                  <Text style={styles.statusText}>
                    {(o.status || 'placed').toUpperCase()}
                  </Text>
                </View>
              </View>

              <Text style={styles.itemsText}>
                {o.items?.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
              </Text>

              <View style={styles.totalRow}>
                <Text style={styles.payLabel}>
                  {o.paymentStatus === 'paid_test_mode'
                    ? 'Razorpay Test Paid'
                    : 'Pay on Delivery / Net-30'}
                </Text>
                <Text style={styles.totalAmt}>
                  ₹{(o.totalAmount || 0).toLocaleString('en-IN')}
                </Text>
              </View>

              <TouchableOpacity
                style={styles.invoiceBtn}
                onPress={() => setInvoiceOrder(o)}
              >
                <Ionicons
                  name="document-text-outline"
                  size={15}
                  color={COLORS.navy}
                />
                <Text style={styles.invoiceText}>
                  E-Way Bill / GST Tax Invoice
                </Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        {/* Dealer Operations */}
        <Text style={styles.secHeading}>Dealer Operations & Tax</Text>
        <View style={styles.opsCard}>
          <TouchableOpacity style={styles.opsRow} onPress={onOpenKyc}>
            <Ionicons name="ribbon-outline" size={18} color={COLORS.navy} />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <Text style={styles.opsTitle}>
                Authorized Dealer Certificate & KYC
              </Text>
              <Text style={styles.opsSub}>
                View or update GSTIN & warehouse details
              </Text>
            </View>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={COLORS.textLight}
            />
          </TouchableOpacity>
        </View>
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
  scrollContent: { padding: 14, paddingBottom: 100 },
  banner: {
    backgroundColor: COLORS.navy,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14
  },
  firmName: { fontSize: 18, fontWeight: '800', color: COLORS.white },
  gstText: { fontSize: 11.5, color: '#CBD5E1', marginTop: 2, marginBottom: 12 },
  metricsRow: { flexDirection: 'row', gap: 10 },
  metricBox: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 10
  },
  metricLabel: { fontSize: 10.5, color: '#CBD5E1' },
  metricVal: { fontSize: 15.5, fontWeight: '800', color: COLORS.white, marginTop: 2 },
  segRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center'
  },
  segBtnActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  segText: { fontSize: 12.5, fontWeight: '600', color: COLORS.textMuted },
  segTextActive: { color: COLORS.white, fontWeight: '700' },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  emptyTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 10 },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4
  },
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
    marginBottom: 8
  },
  orderNum: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  orderDate: { fontSize: 11.5, color: COLORS.textMuted },
  statusPill: {
    backgroundColor: COLORS.cyanSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10
  },
  statusText: { fontSize: 10.5, fontWeight: '800', color: COLORS.tealDark },
  itemsText: { fontSize: 13, color: COLORS.textSecondary, marginBottom: 10 },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
    paddingTop: 8
  },
  payLabel: { fontSize: 11.5, color: COLORS.textMuted, fontWeight: '600' },
  totalAmt: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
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
  invoiceText: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy },
  secHeading: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 6,
    marginBottom: 8
  },
  opsCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  opsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14
  },
  opsTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  opsSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 1 }
});
