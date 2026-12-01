import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useTheme } from '../../theme';
import { getProductImageSource, getProductMeta } from '../../data/productHelpers';
import AppHeader from '../../components/AppHeader';
import ImageLightboxModal from '../../components/ImageLightboxModal';

export default function DealerProductDetailsScreen({
  product,
  user,
  onBack,
  onAddToCart,
  onOpenProfile
}) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const moq = product.min || 1;
  const [batchQty, setBatchQty] = useState(moq);
  const [lightboxVisible, setLightboxVisible] = useState(false);

  const who = Number(product.who || 0);
  const ret = Number(product.ret || 0);
  const spread = Math.max(0, ret - who);
  const marginPct = ret > 0 ? Math.round((spread / ret) * 100) : 0;

  const dealerOutlay = who * batchQty;
  const msrpRealization = ret * batchQty;
  const totalProfit = Math.max(0, msrpRealization - dealerOutlay);
  const meta = getProductMeta(product, true);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Dealer Product Specs"
        showBack
        onBack={onBack}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          activeOpacity={0.92}
          style={[styles.heroCard, { backgroundColor: colors.card, borderColor: colors.border }]}
          onPress={() => setLightboxVisible(true)}
        >
          <Image
            source={getProductImageSource(product)}
            style={styles.heroImg}
          />
          <View style={styles.skuBadge}>
            <Text style={styles.skuText}>
              SKU: AQP-{product.id.slice(0, 5).toUpperCase()} • Tap to Zoom
            </Text>
          </View>
        </TouchableOpacity>

        <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>

        {/* Dark Navy Wholesale Margin Card */}
        <View style={styles.rateCard}>
          <View style={styles.rateTop}>
            <View>
              <Text style={styles.rateEyebrow}>WHOLESALE DEALER RATE</Text>
              <Text style={styles.whoPrice}>
                ₹{who.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={styles.rateEyebrow}>CUSTOMER MSRP</Text>
              <Text style={styles.retPrice}>
                ₹{ret.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>

          <View style={styles.spreadBox}>
            <View>
              <Text style={styles.spreadLabel}>Gross Dealer Spread:</Text>
              <Text style={styles.spreadVal}>
                ₹{spread.toLocaleString('en-IN')} / unit
              </Text>
            </View>
            <View style={styles.marginPill}>
              <Text style={styles.marginPillText}>{marginPct}% Margin</Text>
            </View>
          </View>
        </View>

        {/* Batch Margin Estimator */}
        <View style={styles.card}>
          <View style={styles.estHeader}>
            <Text style={styles.cardTitle}>Batch Margin Estimator</Text>
            <View style={styles.stepper}>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => setBatchQty((q) => Math.max(moq, q - moq))}
              >
                <Text style={styles.stepText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.qtyVal}>{batchQty} units</Text>
              <TouchableOpacity
                style={styles.stepBtn}
                onPress={() => setBatchQty((q) => q + moq)}
              >
                <Text style={styles.stepText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.estGrid}>
            <View style={styles.estBox}>
              <Text style={styles.estLabel}>Dealer Outlay ({batchQty})</Text>
              <Text style={styles.estVal}>
                ₹{dealerOutlay.toLocaleString('en-IN')}
              </Text>
            </View>
            <View style={styles.estBox}>
              <Text style={styles.estLabel}>MSRP Realization</Text>
              <Text style={styles.estVal}>
                ₹{msrpRealization.toLocaleString('en-IN')}
              </Text>
            </View>
          </View>

          <View style={styles.profitBanner}>
            <Text style={styles.profitLabel}>Estimated Net Spread</Text>
            <Text style={styles.profitVal}>
              +₹{totalProfit.toLocaleString('en-IN')} Total Profit
            </Text>
          </View>
        </View>

        {/* Technical Specs */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 8 }]}>
            Technical & Engineering Specs
          </Text>
          {meta.specs.map((s) => (
            <View key={s.label} style={styles.specRow}>
              <Text style={styles.specLabel}>{s.label}</Text>
              <Text style={styles.specVal}>{s.value}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View
        style={[
          styles.bottomBar,
          { paddingBottom: Math.max(insets.bottom, 12) + 4 }
        ]}
      >
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => onAddToCart(product, batchQty)}
        >
          <Ionicons name="cart-outline" size={18} color={COLORS.white} />
          <Text style={styles.addBtnText}>
            Add {batchQty} Units (₹{dealerOutlay.toLocaleString('en-IN')})
          </Text>
        </TouchableOpacity>
      </View>
      <ImageLightboxModal
        visible={lightboxVisible}
        source={getProductImageSource(product)}
        title={product.name}
        subtitle={`Wholesale ₹${who.toLocaleString('en-IN')} • MOQ ${moq} pcs`}
        onClose={() => setLightboxVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 110 },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    height: 220,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    position: 'relative'
  },
  heroImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  skuBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(11, 34, 64, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10
  },
  skuText: { color: COLORS.white, fontSize: 11, fontWeight: '700' },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12
  },
  rateCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12
  },
  rateTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  rateEyebrow: {
    fontSize: 10,
    fontWeight: '700',
    color: '#94A3B8',
    letterSpacing: 0.6
  },
  whoPrice: { fontSize: 24, fontWeight: '800', color: COLORS.white, marginTop: 2 },
  retPrice: { fontSize: 18, fontWeight: '700', color: '#CBD5E1', marginTop: 2 },
  spreadBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 12
  },
  spreadLabel: { fontSize: 11, color: '#CBD5E1' },
  spreadVal: { fontSize: 15, fontWeight: '800', color: COLORS.white, marginTop: 1 },
  marginPill: {
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10
  },
  marginPillText: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  estHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  cardTitle: { fontSize: 15, fontWeight: '800', color: COLORS.text },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepText: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  qtyVal: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  estGrid: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  estBox: {
    flex: 1,
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    padding: 10
  },
  estLabel: { fontSize: 11, color: COLORS.textMuted },
  estVal: { fontSize: 15, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  profitBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.mintLight,
    borderRadius: 10,
    padding: 10
  },
  profitLabel: { fontSize: 12, fontWeight: '700', color: COLORS.tealDark },
  profitVal: { fontSize: 13.5, fontWeight: '800', color: COLORS.tealDark },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft
  },
  specLabel: { fontSize: 12.5, color: COLORS.textMuted },
  specVal: { fontSize: 12.5, fontWeight: '700', color: COLORS.text },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingTop: 12
  },
  addBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  addBtnText: { color: COLORS.white, fontSize: 14.5, fontWeight: '700' }
});
