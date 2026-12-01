import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme';
import { CATEGORIES, getProductImageSource } from '../../data/productHelpers';
import AppHeader from '../../components/AppHeader';

export default function DealerCatalogScreen({
  user,
  products = [],
  cart = [],
  onSelectProduct,
  onAddToCart,
  onUpdateCartQty,
  onOpenCart,
  onBellPress,
  onOpenProfile
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [sortBy, setSortBy] = useState('margin'); // 'margin' | 'price_asc'

  const getCartQty = (id) => {
    const found = cart.find((c) => c.id === id);
    return found ? found.quantity : 0;
  };

  const filtered = products
    .filter((item) => {
      const matchesCat = activeCategory === 'All' || item.cat === activeCategory;
      const matchesSearch = (item.name || '')
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    })
    .sort((a, b) => {
      const wa = Number(a.who || 0);
      const ra = Number(a.ret || 0);
      const wb = Number(b.who || 0);
      const rb = Number(b.ret || 0);
      if (sortBy === 'price_asc') return wa - wb;
      const ma = ra > 0 ? (ra - wa) / ra : 0;
      const mb = rb > 0 ? (rb - wb) / rb : 0;
      return mb - ma;
    });

  return (
    <View style={styles.root}>
      <AppHeader
        title="Wholesale Catalog"
        showBell
        onBellPress={onBellPress}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Tier Banner */}
        <View style={styles.tierBanner}>
          <View style={styles.tierRow}>
            <Text style={styles.tierTitle}>
              Wholesale Tier: {user?.targetTier || 'Gold Partner'}
            </Text>
            <View style={styles.activePill}>
              <Text style={styles.activeText}>TIER ACTIVE</Text>
            </View>
          </View>
          <Text style={styles.tierSub}>
            Wholesale MOQ pricing applied across all catalog items.
          </Text>
        </View>

        {/* Search + Sort */}
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search SKU, model name, spares..."
            placeholderTextColor={COLORS.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity
            style={styles.sortBtn}
            onPress={() =>
              setSortBy((s) => (s === 'margin' ? 'price_asc' : 'margin'))
            }
          >
            <Ionicons name="swap-vertical" size={16} color={COLORS.navy} />
            <Text style={styles.sortText}>
              {sortBy === 'margin' ? 'Margin' : 'Price'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.catScroll}
        >
          {['All', ...CATEGORIES.filter((c) => c !== 'All')].map((cat) => {
            const active = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catPill, active && styles.catPillActive]}
                onPress={() => setActiveCategory(cat)}
              >
                <Text
                  style={[styles.catText, active && styles.catTextActive]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Wholesale Product Cards */}
        {filtered.map((item) => {
          const who = Number(item.who || 0);
          const ret = Number(item.ret || 0);
          const moq = item.min || 1;
          const marginPct = ret > 0 ? Math.round(((ret - who) / ret) * 100) : 0;
          const profitPerUnit = Math.max(0, ret - who);
          const qty = getCartQty(item.id);

          return (
            <TouchableOpacity
              key={item.id}
              style={styles.card}
              onPress={() => onSelectProduct(item)}
            >
              <View style={styles.cardTop}>
                <Image
                  source={getProductImageSource(item)}
                  style={styles.thumb}
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.skuRow}>
                    <Text style={styles.skuText}>
                      SKU: AQP-{item.id.slice(0, 5).toUpperCase()}
                    </Text>
                    <View style={styles.marginBadge}>
                      <Text style={styles.marginText}>{marginPct}% Margin</Text>
                    </View>
                  </View>

                  <Text style={styles.prodName} numberOfLines={2}>
                    {item.name}
                  </Text>
                  <Text style={styles.moqText}>
                    MOQ: {moq} units • Profit: ₹
                    {profitPerUnit.toLocaleString('en-IN')}/unit
                  </Text>
                </View>
              </View>

              <View style={styles.cardBottom}>
                <View>
                  <Text style={styles.whoPrice}>
                    ₹{who.toLocaleString('en-IN')}{' '}
                    <Text style={styles.unitLabel}>/ unit</Text>
                  </Text>
                  <Text style={styles.batchText}>
                    Min Batch ({moq}): ₹{(who * moq).toLocaleString('en-IN')}
                  </Text>
                </View>

                {qty > 0 ? (
                  <View style={styles.qtyPill}>
                    <TouchableOpacity
                      style={styles.qtyStep}
                      onPress={() => onUpdateCartQty(item.id, -1)}
                    >
                      <Text style={styles.qtyStepText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyCount}>{qty}</Text>
                    <TouchableOpacity
                      style={styles.qtyStep}
                      onPress={() => onUpdateCartQty(item.id, 1)}
                    >
                      <Text style={styles.qtyStepText}>+</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => onAddToCart(item, moq)}
                  >
                    <Ionicons name="cart-outline" size={14} color={COLORS.white} />
                    <Text style={styles.addBtnText}>Add ({moq})</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {cart.length > 0 && (
        <TouchableOpacity style={styles.floatingBar} onPress={onOpenCart}>
          <Text style={styles.floatingText}>
            {cart.reduce((s, i) => s + i.quantity, 0)} Units in Bulk Cart
          </Text>
          <Text style={styles.floatingCta}>View Cart →</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 120 },
  tierBanner: {
    backgroundColor: COLORS.navy,
    borderRadius: 16,
    padding: 14,
    marginBottom: 12
  },
  tierRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  tierTitle: { fontSize: 15, fontWeight: '800', color: COLORS.white },
  activePill: {
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  activeText: { fontSize: 10, fontWeight: '800', color: COLORS.navy },
  tierSub: { fontSize: 11.5, color: '#CBD5E1', marginTop: 4 },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  searchInput: { flex: 1, marginLeft: 8, fontSize: 13.5, color: COLORS.text },
  sortBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10
  },
  sortText: { fontSize: 11.5, fontWeight: '700', color: COLORS.navy },
  catScroll: { paddingBottom: 12, gap: 8 },
  catPill: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 18,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8
  },
  catPillActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  catText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  catTextActive: { color: COLORS.white, fontWeight: '700' },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  thumb: {
    width: 70,
    height: 70,
    borderRadius: 12,
    backgroundColor: COLORS.borderSoft
  },
  skuRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  skuText: { fontSize: 10.5, fontWeight: '700', color: COLORS.textMuted },
  marginBadge: {
    backgroundColor: COLORS.mintLight,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8
  },
  marginText: { fontSize: 10.5, fontWeight: '800', color: COLORS.tealDark },
  prodName: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 3
  },
  moqText: { fontSize: 11.5, color: COLORS.teal, marginTop: 3 },
  cardBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSoft,
    paddingTop: 10
  },
  whoPrice: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  unitLabel: { fontSize: 11.5, fontWeight: '600', color: COLORS.textMuted },
  batchText: { fontSize: 11, color: COLORS.textMuted, marginTop: 1 },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.navy,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10
  },
  addBtnText: { color: COLORS.white, fontSize: 12.5, fontWeight: '700' },
  qtyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 5,
    gap: 10
  },
  qtyStep: { width: 22, height: 22, alignItems: 'center', justifyContent: 'center' },
  qtyStepText: { color: COLORS.white, fontSize: 15, fontWeight: '700' },
  qtyCount: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  floatingBar: {
    position: 'absolute',
    bottom: 12,
    left: 14,
    right: 14,
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 13,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  floatingText: { color: COLORS.white, fontSize: 13.5, fontWeight: '700' },
  floatingCta: { color: COLORS.cyanBright, fontSize: 13.5, fontWeight: '800' }
});
