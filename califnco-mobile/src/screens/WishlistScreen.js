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
import { COLORS } from '../theme';
import { getProductImageSource, getProductMeta } from '../data/productHelpers';
import AppHeader from '../components/AppHeader';

export default function WishlistScreen({
  user,
  isDealer,
  products = [],
  wishlist = [],
  onBack,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onExplore,
  onOpenProfile
}) {
  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <View style={styles.root}>
      <AppHeader
        title="Saved Wishlist"
        showBack
        onBack={onBack}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {savedProducts.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons
              name="heart-outline"
              size={44}
              color={COLORS.textLight}
            />
            <Text style={styles.emptyTitle}>No saved items yet</Text>
            <Text style={styles.emptySub}>
              Tap the heart icon on any purifier or accessory to save it here
              for later.
            </Text>
            <TouchableOpacity style={styles.exploreBtn} onPress={onExplore}>
              <Text style={styles.exploreBtnText}>Explore Products</Text>
            </TouchableOpacity>
          </View>
        ) : (
          savedProducts.map((item) => {
            const meta = getProductMeta(item, isDealer);
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                onPress={() => onSelectProduct(item)}
              >
                <Image
                  source={getProductImageSource(item)}
                  style={styles.thumb}
                />
                <View style={styles.body}>
                  <View style={styles.topRow}>
                    <Text style={styles.cat}>{item.cat}</Text>
                    <TouchableOpacity
                      onPress={() => onToggleWishlist(item.id)}
                      style={{ padding: 4 }}
                    >
                      <Ionicons name="heart" size={18} color={COLORS.danger} />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.title} numberOfLines={2}>
                    {item.name}
                  </Text>

                  <View style={styles.bottomRow}>
                    <Text style={styles.price}>
                      ₹{meta.price.toLocaleString('en-IN')}
                    </Text>
                    <TouchableOpacity
                      style={styles.addBtn}
                      onPress={() => onAddToCart(item)}
                    >
                      <Ionicons
                        name="cart-outline"
                        size={14}
                        color={COLORS.navy}
                      />
                      <Text style={styles.addBtnText}>Add to Cart</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 40 },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 16
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 12
  },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 16,
    lineHeight: 18
  },
  exploreBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12
  },
  exploreBtnText: { color: COLORS.white, fontSize: 13, fontWeight: '700' },
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12,
    alignItems: 'center'
  },
  thumb: {
    width: 78,
    height: 78,
    borderRadius: 12,
    backgroundColor: COLORS.borderSoft
  },
  body: { flex: 1, marginLeft: 12 },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  cat: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.teal,
    textTransform: 'uppercase'
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10
  },
  price: { fontSize: 15.5, fontWeight: '800', color: COLORS.navy },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10
  },
  addBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.navy }
});
