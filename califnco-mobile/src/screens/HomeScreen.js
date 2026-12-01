import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
  Alert,
  Animated
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useTheme } from '../theme';
import {
  getCurrentOsmAddress,
  searchOsmPlaces
} from '../utils/location';
import {
  CATEGORIES,
  getProductImageSource,
  getProductMeta
} from '../data/productHelpers';
import AppHeader from '../components/AppHeader';

export default function HomeScreen({
  user,
  isDealer,
  products,
  loading,
  cart,
  wishlist,
  locationText,
  onUpdateLocation,
  onToggleWishlist,
  onAddToCart,
  onUpdateCartQty,
  onSelectProduct,
  onOpenServiceModal,
  onBellPress,
  onOpenCategories,
  onOpenProfile,
  onOpenWishlist,
  onToggleDealer
}) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [priceRange, setPriceRange] = useState('all');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [tempLocation, setTempLocation] = useState(locationText);
  const [locLoading, setLocLoading] = useState(false);
  const [osmSuggestions, setOsmSuggestions] = useState([]);
  const { colors } = useTheme();
  const bannerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(bannerAnim, {
      toValue: 1,
      duration: 380,
      useNativeDriver: true
    }).start();
  }, [bannerAnim]);

  const handleUseCurrentGps = async () => {
    setLocLoading(true);
    try {
      const res = await getCurrentOsmAddress();
      onUpdateLocation(res.shortLocation);
      setTempLocation(res.shortLocation);
      setOsmSuggestions([]);
      setLocationModalVisible(false);
    } catch (err) {
      Alert.alert('Location Error', err.message);
    } finally {
      setLocLoading(false);
    }
  };

  const handleSearchOsm = async (txt) => {
    setTempLocation(txt);
    if (txt.trim().length >= 3) {
      const hits = await searchOsmPlaces(txt);
      setOsmSuggestions(hits);
    } else {
      setOsmSuggestions([]);
    }
  };

  const filteredProducts = products
    .filter((item) => {
      const matchesCat = activeCategory === 'All' || item.cat === activeCategory;
      const matchesSearch = (item.name || '')
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const p = Number(isDealer ? item.who : item.ret) || 0;
      const matchesPrice =
        priceRange === 'all' ||
        (priceRange === 'under5k' && p < 5000) ||
        (priceRange === '5k15k' && p >= 5000 && p <= 15000) ||
        (priceRange === 'above15k' && p > 15000);
      return matchesCat && matchesSearch && matchesPrice;
    })
    .sort((a, b) => {
      const pa = Number(isDealer ? a.who : a.ret) || 0;
      const pb = Number(isDealer ? b.who : b.ret) || 0;
      if (sortBy === 'price_asc') return pa - pb;
      if (sortBy === 'price_desc') return pb - pa;
      if (sortBy === 'name_asc') return (a.name || '').localeCompare(b.name || '');
      return 0;
    });

  const getCartQty = (id) => {
    const found = cart.find((c) => c.id === id);
    return found ? found.quantity : 0;
  };

  const featuredBannerProduct = products[0];

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Home"
        showBell
        showWishlist
        wishlistCount={wishlist.length}
        onWishlistPress={onOpenWishlist}
        userName={user?.name}
        onBellPress={onBellPress || onOpenServiceModal}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Greeting + Location Pill */}
        <View style={styles.greetingRow}>
          <View>
            <Text style={[styles.greetingSub, { color: colors.textMuted }]}>
              Good morning,
            </Text>
            <Text style={[styles.greetingName, { color: colors.text }]}>
              {user?.name || 'Sarah'}
              {isDealer ? ' • Dealer' : ''}
            </Text>
          </View>

          <TouchableOpacity
            style={[
              styles.locationPill,
              { backgroundColor: colors.card, borderColor: colors.border }
            ]}
            onPress={() => {
              setTempLocation(locationText);
              setLocationModalVisible(true);
            }}
          >
            <Ionicons name="location-outline" size={14} color={colors.teal} />
            <Text
              style={[styles.locationText, { color: colors.text }]}
              numberOfLines={1}
            >
              {locationText}
            </Text>
            <Ionicons name="chevron-down" size={14} color={colors.textMuted} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View
          style={[
            styles.searchBar,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
        >
          <Ionicons name="search" size={18} color={colors.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="Search RO purifiers, filters, parts..."
            placeholderTextColor={colors.textLight}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          <TouchableOpacity
            style={[styles.filterBtn, { backgroundColor: colors.blueSoft }]}
            onPress={() => setFilterModalVisible(true)}
            accessibilityLabel="Sort and Filter"
          >
            <Ionicons name="options-outline" size={18} color={colors.navy} />
          </TouchableOpacity>
        </View>

        {/* Limited Offer Promo Banner */}
        <Animated.View
          style={[
            styles.promoBanner,
            {
              opacity: bannerAnim,
              transform: [
                {
                  translateY: bannerAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [10, 0]
                  })
                }
              ]
            }
          ]}
        >
          <View style={styles.promoLeft}>
            <View style={styles.promoBadge}>
              <Text style={styles.promoBadgeText}>
                {isDealer ? 'WHOLESALE B2B' : 'LIMITED OFFER'}
              </Text>
            </View>
            <Text style={styles.promoTitle}>Pure Water. Better Living.</Text>
            <Text style={styles.promoSub}>
              {isDealer
                ? 'Bulk dealer pricing & priority dispatch'
                : 'Up to 20% off Smart RO+UV Purifiers'}
            </Text>
            <TouchableOpacity
              style={styles.promoBtn}
              onPress={() => {
                if (featuredBannerProduct) {
                  onSelectProduct(featuredBannerProduct);
                } else {
                  setActiveCategory('Water Purifiers');
                }
              }}
            >
              <Text style={styles.promoBtnText}>Shop Now</Text>
              <Ionicons name="arrow-forward" size={14} color={COLORS.white} />
            </TouchableOpacity>
          </View>

          <Image
            source={
              featuredBannerProduct
                ? getProductImageSource(featuredBannerProduct)
                : require('../../assets/products/aquaflow.jpg')
            }
            style={styles.promoImage}
          />
        </Animated.View>

        {/* Horizontal Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryScroll}
        >
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.catPill, active && styles.catPillActive]}
                onPress={() => setActiveCategory(cat)}
              >
                <Text
                  style={[
                    styles.catPillText,
                    active && styles.catPillTextActive
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Featured Section Header */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Featured & Best Sellers
          </Text>
          <TouchableOpacity onPress={onOpenCategories}>
            <Text style={[styles.seeAllText, { color: colors.teal }]}>
              See all
            </Text>
          </TouchableOpacity>
        </View>

        {/* 2-Column Product Grid */}
        {loading ? (
          <View style={styles.loaderBox}>
            <ActivityIndicator size="large" color={COLORS.teal} />
          </View>
        ) : filteredProducts.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>
              No products match your search.
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filteredProducts.map((item) => {
              const meta = getProductMeta(item, isDealer);
              const qty = getCartQty(item.id);
              const isFav = wishlist.includes(item.id);

              return (
                <TouchableOpacity
                  key={item.id}
                  activeOpacity={0.9}
                  style={[
                    styles.card,
                    { backgroundColor: colors.card, borderColor: colors.border }
                  ]}
                  onPress={() => onSelectProduct(item)}
                >
                  <View style={styles.cardImageWrap}>
                    <Image
                      source={getProductImageSource(item)}
                      style={styles.cardImage}
                    />
                    <View
                      style={[
                        styles.discountBadge,
                        meta.badge === 'NEW' && styles.newBadge
                      ]}
                    >
                      <Text
                        style={[
                          styles.discountText,
                          meta.badge === 'NEW' && styles.newBadgeText
                        ]}
                      >
                        {meta.badge}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.heartBtn}
                      onPress={() => onToggleWishlist(item.id)}
                    >
                      <Ionicons
                        name={isFav ? 'heart' : 'heart-outline'}
                        size={16}
                        color={isFav ? COLORS.danger : COLORS.navy}
                      />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardBody}>
                    <View style={styles.ratingRow}>
                      <Ionicons name="star" size={12} color={COLORS.teal} />
                      <Text style={styles.ratingText}>
                        {meta.rating} ({meta.reviews})
                      </Text>
                    </View>

                    <Text
                      style={[styles.cardTitle, { color: colors.text }]}
                      numberOfLines={2}
                    >
                      {item.name}
                    </Text>
                    <Text
                      style={[styles.cardSub, { color: colors.textMuted }]}
                      numberOfLines={1}
                    >
                      {isDealer
                        ? `MOQ: ${item.min || 1} pcs • ${item.cat}`
                        : meta.subtitle}
                    </Text>

                    <View style={styles.priceActionRow}>
                      <View>
                        <Text style={[styles.priceText, { color: colors.navy }]}>
                          ₹{meta.price.toLocaleString('en-IN')}
                        </Text>
                        <Text style={styles.mrpText}>
                          ₹{meta.mrp.toLocaleString('en-IN')}
                        </Text>
                      </View>

                      {qty > 0 ? (
                        <View style={styles.qtyPill}>
                          <TouchableOpacity
                            onPress={() => onUpdateCartQty(item.id, -1)}
                            style={styles.qtyStep}
                          >
                            <Text style={styles.qtyStepText}>-</Text>
                          </TouchableOpacity>
                          <Text style={styles.qtyCount}>{qty}</Text>
                          <TouchableOpacity
                            onPress={() => onUpdateCartQty(item.id, 1)}
                            style={styles.qtyStep}
                          >
                            <Text style={styles.qtyStepText}>+</Text>
                          </TouchableOpacity>
                        </View>
                      ) : (
                        <TouchableOpacity
                          style={styles.addBtn}
                          onPress={() => onAddToCart(item)}
                        >
                          <Ionicons
                            name="cart-outline"
                            size={14}
                            color={COLORS.navy}
                          />
                          <Text style={styles.addBtnText}>Add</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* AquaPure Care Dark Navy Banner */}
        <View style={styles.careBanner}>
          <View style={styles.careLeft}>
            <View style={styles.careEyebrowRow}>
              <Ionicons
                name="shield-checkmark-outline"
                size={14}
                color={COLORS.cyanBright}
              />
              <Text style={styles.careEyebrow}>AQUAPURE CARE</Text>
            </View>
            <Text style={styles.careTitle}>
              Need Filter Replacement or AMC?
            </Text>
            <Text style={styles.careSub}>
              Book a Certified Technician at your doorstep
            </Text>
            <TouchableOpacity
              style={styles.careBtn}
              onPress={onOpenServiceModal}
            >
              <Text style={styles.careBtnText}>Book a Technician</Text>
              <Ionicons
                name="calendar-outline"
                size={15}
                color={COLORS.navy}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.careIconCircle}>
            <Ionicons
              name="construct-outline"
              size={28}
              color={COLORS.cyanBright}
            />
          </View>
        </View>
      </ScrollView>

      {/* Sort & Filter Bottom Sheet */}
      <Modal
        visible={filterModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <View style={styles.sheetBackdrop}>
          <View style={styles.filterSheet}>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Sort & Filter</Text>
              <TouchableOpacity onPress={() => setFilterModalVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.filterLabel}>Sort By</Text>
            <View style={styles.chipWrap}>
              {[
                { id: 'featured', label: 'Featured' },
                { id: 'price_asc', label: 'Price: Low → High' },
                { id: 'price_desc', label: 'Price: High → Low' },
                { id: 'name_asc', label: 'Name: A → Z' }
              ].map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.filterChip,
                    sortBy === opt.id && styles.filterChipActive
                  ]}
                  onPress={() => setSortBy(opt.id)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      sortBy === opt.id && styles.filterChipTextActive
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.filterLabel}>Price Range</Text>
            <View style={styles.chipWrap}>
              {[
                { id: 'all', label: 'All Prices' },
                { id: 'under5k', label: 'Under ₹5,000' },
                { id: '5k15k', label: '₹5,000 – ₹15,000' },
                { id: 'above15k', label: 'Above ₹15,000' }
              ].map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={[
                    styles.filterChip,
                    priceRange === opt.id && styles.filterChipActive
                  ]}
                  onPress={() => setPriceRange(opt.id)}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      priceRange === opt.id && styles.filterChipTextActive
                    ]}
                  >
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.filterLabel}>Pricing Mode</Text>
            <View style={styles.chipWrap}>
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  !isDealer && styles.filterChipActive
                ]}
                onPress={() => {
                  if (isDealer) onToggleDealer();
                }}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    !isDealer && styles.filterChipTextActive
                  ]}
                >
                  Customer (Retail)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.filterChip,
                  isDealer && styles.filterChipActive
                ]}
                onPress={() => {
                  if (!isDealer) onToggleDealer();
                }}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    isDealer && styles.filterChipTextActive
                  ]}
                >
                  Authorized Dealer (B2B)
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.sheetActions}>
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => {
                  setSortBy('featured');
                  setPriceRange('all');
                }}
              >
                <Text style={styles.resetText}>Reset</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.applyBtn}
                onPress={() => setFilterModalVisible(false)}
              >
                <Text style={styles.applyText}>Apply Filters</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Location Picker Modal */}
      <Modal
        visible={locationModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLocationModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.locModal}>
            <Text style={styles.locModalTitle}>Delivery Location (OpenStreetMap)</Text>

            <TouchableOpacity
              style={styles.gpsBtn}
              onPress={handleUseCurrentGps}
              disabled={locLoading}
            >
              {locLoading ? (
                <ActivityIndicator size="small" color={COLORS.navy} />
              ) : (
                <Ionicons name="locate" size={16} color={COLORS.navy} />
              )}
              <Text style={styles.gpsBtnText}>
                {locLoading ? 'Detecting GPS...' : 'Use Current GPS Location'}
              </Text>
            </TouchableOpacity>

            <TextInput
              style={styles.locInput}
              value={tempLocation}
              onChangeText={handleSearchOsm}
              placeholder="Search city or pincode (e.g. Indiranagar)"
              placeholderTextColor={COLORS.textLight}
            />

            {osmSuggestions.map((s) => (
              <TouchableOpacity
                key={s.id}
                style={styles.osmSuggestRow}
                onPress={() => {
                  onUpdateLocation(s.shortLocation);
                  setOsmSuggestions([]);
                  setLocationModalVisible(false);
                }}
              >
                <Ionicons name="location-outline" size={14} color={COLORS.teal} />
                <Text style={styles.osmSuggestText} numberOfLines={2}>
                  {s.displayName}
                </Text>
              </TouchableOpacity>
            ))}

            <View style={styles.locActions}>
              <TouchableOpacity
                style={styles.locCancel}
                onPress={() => setLocationModalVisible(false)}
              >
                <Text style={styles.locCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.locSave}
                onPress={() => {
                  if (tempLocation.trim()) {
                    onUpdateLocation(tempLocation.trim());
                  }
                  setLocationModalVisible(false);
                }}
              >
                <Text style={styles.locSaveText}>Update</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg
  },
  scroll: {
    flex: 1
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 100
  },
  greetingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14
  },
  greetingSub: {
    fontSize: 13,
    color: COLORS.textMuted
  },
  greetingName: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    marginTop: 1
  },
  locationPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 5,
    maxWidth: 180
  },
  locationText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text,
    flexShrink: 1
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 13.5,
    color: COLORS.text
  },
  filterBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  promoBanner: {
    backgroundColor: COLORS.mintBg,
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  promoLeft: {
    flex: 1,
    paddingRight: 10
  },
  promoBadge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8
  },
  promoBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.tealDark,
    letterSpacing: 0.5
  },
  promoTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 22
  },
  promoSub: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 12
  },
  promoBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.navy,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  promoBtnText: {
    color: COLORS.white,
    fontSize: 12.5,
    fontWeight: '700'
  },
  promoImage: {
    width: 96,
    height: 112,
    borderRadius: 14,
    resizeMode: 'cover'
  },
  categoryScroll: {
    paddingBottom: 14,
    gap: 8
  },
  catPill: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 8
  },
  catPillActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy
  },
  catPillText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.text
  },
  catPillTextActive: {
    color: COLORS.white
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text
  },
  seeAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.teal
  },
  loaderBox: {
    paddingVertical: 40,
    alignItems: 'center'
  },
  emptyBox: {
    paddingVertical: 32,
    alignItems: 'center'
  },
  emptyText: {
    color: COLORS.textMuted,
    fontSize: 14
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  card: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    shadowColor: '#0F172A',
    shadowOpacity: 0.04,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2
  },
  cardImageWrap: {
    position: 'relative',
    backgroundColor: COLORS.borderSoft,
    height: 132
  },
  cardImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: COLORS.tealDark,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10
  },
  newBadge: {
    backgroundColor: COLORS.mintBg
  },
  discountText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800'
  },
  newBadgeText: {
    color: COLORS.tealDark
  },
  heartBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2
  },
  cardBody: {
    padding: 10
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4
  },
  ratingText: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textSecondary
  },
  cardTitle: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.text,
    minHeight: 36
  },
  cardSub: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 8
  },
  priceActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  priceText: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text
  },
  mrpText: {
    fontSize: 11,
    color: COLORS.textLight,
    textDecorationLine: 'line-through'
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
    gap: 4
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navy
  },
  qtyPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.navy,
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 4,
    gap: 6
  },
  qtyStep: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center'
  },
  qtyStepText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14
  },
  qtyCount: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 12
  },
  careBanner: {
    backgroundColor: COLORS.navyCard,
    borderRadius: 20,
    padding: 18,
    marginTop: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  careLeft: {
    flex: 1,
    paddingRight: 12
  },
  careEyebrowRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6
  },
  careEyebrow: {
    fontSize: 10.5,
    fontWeight: '700',
    color: COLORS.cyanBright,
    letterSpacing: 0.8
  },
  careTitle: {
    fontSize: 16.5,
    fontWeight: '800',
    color: COLORS.white,
    lineHeight: 22
  },
  careSub: {
    fontSize: 12,
    color: '#CBD5E1',
    marginTop: 4,
    marginBottom: 14
  },
  careBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6
  },
  careBtnText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.navy
  },
  careIconCircle: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 24
  },
  locModal: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 20
  },
  locModalTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 12
  },
  locInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 14,
    color: COLORS.text,
    marginBottom: 14
  },
  locActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10
  },
  locCancel: {
    paddingHorizontal: 14,
    paddingVertical: 9
  },
  locCancelText: {
    color: COLORS.textMuted,
    fontWeight: '600'
  },
  locSave: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 10
  },
  locSaveText: {
    color: COLORS.white,
    fontWeight: '700'
  },
  gpsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.cyanSoft,
    borderWidth: 1,
    borderColor: COLORS.cyanBright,
    borderRadius: 12,
    paddingVertical: 10,
    marginBottom: 10
  },
  gpsBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  osmSuggestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft
  },
  osmSuggestText: { flex: 1, fontSize: 12, color: COLORS.textSecondary },
  sheetBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end'
  },
  filterSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14
  },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  filterLabel: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.textMuted,
    marginBottom: 8,
    marginTop: 6
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 10
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  filterChipActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary
  },
  filterChipTextActive: {
    color: COLORS.white,
    fontWeight: '700'
  },
  sheetActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12
  },
  resetBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center'
  },
  resetText: { fontSize: 14, fontWeight: '700', color: COLORS.textSecondary },
  applyBtn: {
    flex: 2,
    paddingVertical: 13,
    borderRadius: 12,
    backgroundColor: COLORS.navy,
    alignItems: 'center'
  },
  applyText: { fontSize: 14, fontWeight: '700', color: COLORS.white }
});
