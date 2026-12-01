import React from 'react';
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

export default function DealerDashboardScreen({
  user,
  products = [],
  orders = [],
  onOpenCatalog,
  onOpenCart,
  onOpenOrders,
  onOpenKyc,
  onSelectProduct,
  onAddToCart,
  onBellPress,
  onOpenProfile
}) {
  const dealerOrders = orders.filter((o) => o.role === 'dealer');
  const pendingOrders = dealerOrders.filter((o) => o.status !== 'delivered');
  const totalVolume = dealerOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount || 0),
    0
  );
  const estMargin = Math.round(totalVolume * 0.28);

  const quickReorderProducts = products.slice(0, 4);

  return (
    <View style={styles.root}>
      <AppHeader
        title="B2B Partner"
        showBell
        onBellPress={onBellPress}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Partner Dark Navy Card */}
        <View style={styles.partnerCard}>
          <View style={styles.partnerTop}>
            <View style={{ flex: 1 }}>
              <View style={styles.b2bPill}>
                <Text style={styles.b2bPillText}>
                  AUTHORIZED PARTNER • {user?.targetTier || 'B2B'}
                </Text>
              </View>
              <Text style={styles.firmName}>
                {user?.name || 'Authorized Dealer'}
              </Text>
              <Text style={styles.gstLine}>
                {user?.gstin ? `GSTIN: ${user.gstin}` : user?.email}
              </Text>
            </View>
          </View>

          <View style={styles.kpiGrid}>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>Total Orders</Text>
              <Text style={styles.kpiVal}>{dealerOrders.length}</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>Pending Dispatch</Text>
              <Text style={styles.kpiVal}>{pendingOrders.length}</Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>Order Volume</Text>
              <Text style={styles.kpiVal}>
                ₹{totalVolume.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.kpiBox}>
              <Text style={styles.kpiLabel}>Est. Gross Margin</Text>
              <Text style={[styles.kpiVal, { color: COLORS.cyanBright }]}>
                ₹{estMargin.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>
        </View>

        {/* Dealer Tools */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Dealer Tools</Text>
          <TouchableOpacity onPress={onOpenCatalog}>
            <Text style={styles.linkText}>Full Catalog →</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.toolsRow}>
          {[
            { label: 'Quick Order', icon: 'flash-outline', onPress: onOpenCatalog },
            { label: 'Bulk Cart', icon: 'cart-outline', onPress: onOpenCart },
            { label: 'Shipments', icon: 'cube-outline', onPress: onOpenOrders },
            { label: 'KYC / Tier', icon: 'ribbon-outline', onPress: onOpenKyc }
          ].map((tool) => (
            <TouchableOpacity
              key={tool.label}
              style={styles.toolBtn}
              onPress={tool.onPress}
            >
              <View style={styles.toolIcon}>
                <Ionicons name={tool.icon} size={20} color={COLORS.navy} />
              </View>
              <Text style={styles.toolLabel}>{tool.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Fast Wholesale Re-order */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Fast Wholesale Re-order</Text>
          <TouchableOpacity onPress={onOpenCatalog}>
            <Text style={styles.linkText}>Catalog →</Text>
          </TouchableOpacity>
        </View>

        {quickReorderProducts.map((item) => {
          const who = Number(item.who || 0);
          const ret = Number(item.ret || 0);
          const marginPct = ret > 0 ? Math.round(((ret - who) / ret) * 100) : 0;
          const moq = item.min || 1;

          return (
            <TouchableOpacity
              key={item.id}
              style={styles.reorderCard}
              onPress={() => onSelectProduct(item)}
            >
              <Image
                source={getProductImageSource(item)}
                style={styles.thumb}
              />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.prodName} numberOfLines={1}>
                  {item.name}
                </Text>
                <Text style={styles.prodSub}>
                  MOQ: {moq} units • {marginPct}% Margin
                </Text>
                <View style={styles.priceActionRow}>
                  <View>
                    <Text style={styles.whoPrice}>
                      ₹{who.toLocaleString('en-IN')}
                    </Text>
                    <Text style={styles.retPrice}>
                      MSRP ₹{ret.toLocaleString('en-IN')}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={styles.addMoqBtn}
                    onPress={() => onAddToCart(item, moq)}
                  >
                    <Text style={styles.addMoqText}>+ Add {moq} Units</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        {/* Recent Shipments */}
        <View style={[styles.sectionHeader, { marginTop: 6 }]}>
          <Text style={styles.sectionTitle}>Recent B2B Orders</Text>
          <TouchableOpacity onPress={onOpenOrders}>
            <Text style={styles.linkText}>View All →</Text>
          </TouchableOpacity>
        </View>

        {dealerOrders.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyText}>
              No wholesale orders placed yet. Add MOQ units to Bulk Cart to
              place your first B2B order.
            </Text>
          </View>
        ) : (
          dealerOrders.slice(0, 2).map((o) => (
            <TouchableOpacity
              key={o.id}
              style={styles.orderRow}
              onPress={onOpenOrders}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.orderNum}>
                  {o.orderNumber || `#${o.id.slice(0, 8).toUpperCase()}`}
                </Text>
                <Text style={styles.orderSub} numberOfLines={1}>
                  {o.items?.map((i) => `${i.name} (x${i.quantity})`).join(', ')}
                </Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.orderAmt}>
                  ₹{(o.totalAmount || 0).toLocaleString('en-IN')}
                </Text>
                <Text style={styles.orderStatus}>
                  {(o.status || 'placed').toUpperCase()}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 100 },
  partnerCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16
  },
  partnerTop: { marginBottom: 14 },
  b2bPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(92, 225, 230, 0.18)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 8
  },
  b2bPillText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.cyanBright,
    letterSpacing: 0.6
  },
  firmName: { fontSize: 19, fontWeight: '800', color: COLORS.white },
  gstLine: { fontSize: 12, color: '#CBD5E1', marginTop: 2 },
  kpiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8
  },
  kpiBox: {
    width: '48.5%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 11
  },
  kpiLabel: { fontSize: 11, color: '#CBD5E1' },
  kpiVal: { fontSize: 17, fontWeight: '800', color: COLORS.white, marginTop: 2 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  sectionTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  linkText: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
  toolsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18
  },
  toolBtn: {
    width: '23.5%',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  toolIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6
  },
  toolLabel: { fontSize: 11, fontWeight: '700', color: COLORS.text },
  reorderCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    alignItems: 'center'
  },
  thumb: {
    width: 66,
    height: 66,
    borderRadius: 12,
    backgroundColor: COLORS.borderSoft
  },
  prodName: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  prodSub: { fontSize: 11.5, color: COLORS.tealDark, marginTop: 2 },
  priceActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8
  },
  whoPrice: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  retPrice: { fontSize: 10.5, color: COLORS.textMuted },
  addMoqBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10
  },
  addMoqText: { color: COLORS.white, fontSize: 11.5, fontWeight: '700' },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  emptyText: { fontSize: 12.5, color: COLORS.textMuted, lineHeight: 18 },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 8
  },
  orderNum: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy },
  orderSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2, maxWidth: 200 },
  orderAmt: { fontSize: 14, fontWeight: '800', color: COLORS.text },
  orderStatus: { fontSize: 10.5, fontWeight: '700', color: COLORS.tealDark, marginTop: 2 }
});
