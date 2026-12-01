import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Image
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useTheme } from '../theme';
import {
  CATEGORIES,
  getProductImageSource,
  getProductMeta
} from '../data/productHelpers';
import AppHeader from '../components/AppHeader';

const CATEGORY_ICONS = {
  'Water Purifiers': 'water-outline',
  'Water Dispensers': 'cafe-outline',
  'Booster Pumps': 'speedometer-outline',
  'Filter Cartridges': 'layers-outline',
  'Spares & Fittings': 'build-outline',
  All: 'grid-outline'
};

export default function CategoriesScreen({
  user,
  isDealer,
  products,
  onSelectProduct,
  onAddToCart,
  onOpenProfile
}) {
  const [selectedCat, setSelectedCat] = useState('All');
  const { colors } = useTheme();

  const visibleProducts =
    selectedCat === 'All'
      ? products
      : products.filter((p) => p.cat === selectedCat);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Categories"
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>Browse by Category</Text>
        <View style={styles.catGrid}>
          {CATEGORIES.map((cat) => {
            const active = selectedCat === cat;
            const count =
              cat === 'All'
                ? products.length
                : products.filter((p) => p.cat === cat).length;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catCard, active && styles.catCardActive]}
                onPress={() => setSelectedCat(cat)}
              >
                <View
                  style={[
                    styles.catIconBox,
                    active && styles.catIconBoxActive
                  ]}
                >
                  <Ionicons
                    name={CATEGORY_ICONS[cat] || 'water-outline'}
                    size={20}
                    color={active ? COLORS.navy : COLORS.teal}
                  />
                </View>
                <Text
                  style={[styles.catName, active && styles.catNameActive]}
                  numberOfLines={1}
                >
                  {cat}
                </Text>
                <Text style={[styles.catCount, active && styles.catCountActive]}>
                  {count} items
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <Text style={[styles.heading, { marginTop: 18 }]}>
          {selectedCat} ({visibleProducts.length})
        </Text>

        {visibleProducts.map((item) => {
          const meta = getProductMeta(item, isDealer);
          return (
            <TouchableOpacity
              key={item.id}
              style={styles.listRow}
              onPress={() => onSelectProduct(item)}
            >
              <Image
                source={getProductImageSource(item)}
                style={styles.thumb}
              />
              <View style={styles.rowInfo}>
                <Text style={styles.rowCat}>{item.cat}</Text>
                <Text style={styles.rowTitle} numberOfLines={2}>
                  {item.name}
                </Text>
                <View style={styles.rowBottom}>
                  <Text style={styles.rowPrice}>
                    ₹{meta.price.toLocaleString('en-IN')}
                  </Text>
                  <TouchableOpacity
                    style={styles.rowAdd}
                    onPress={() => onAddToCart(item)}
                  >
                    <Ionicons name="add" size={16} color={COLORS.navy} />
                    <Text style={styles.rowAddText}>Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 16, paddingBottom: 100 },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12
  },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  catCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  catCardActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy
  },
  catIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: COLORS.cyanSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  catIconBoxActive: {
    backgroundColor: COLORS.cyanBright
  },
  catName: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.text
  },
  catNameActive: {
    color: COLORS.white
  },
  catCount: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 2
  },
  catCountActive: {
    color: '#CBD5E1'
  },
  listRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center'
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: COLORS.borderSoft
  },
  rowInfo: {
    flex: 1,
    marginLeft: 12
  },
  rowCat: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.teal,
    textTransform: 'uppercase'
  },
  rowTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 2
  },
  rowBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8
  },
  rowPrice: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text
  },
  rowAdd: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    gap: 2
  },
  rowAddText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navy
  }
});
