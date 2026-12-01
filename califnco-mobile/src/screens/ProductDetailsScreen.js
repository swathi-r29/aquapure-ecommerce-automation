import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  Image,
  TouchableOpacity,
  Animated
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useTheme } from '../theme';
import { getProductImageSource, getProductMeta } from '../data/productHelpers';
import AppHeader from '../components/AppHeader';
import ImageLightboxModal from '../components/ImageLightboxModal';

export default function ProductDetailsScreen({
  product,
  user,
  isDealer,
  isWishlisted,
  onToggleWishlist,
  onBack,
  onAddToCart,
  onBuyNow,
  onOpenProfile
}) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const minQty = isDealer ? product.min || 1 : 1;
  const [quantity, setQuantity] = useState(minQty);
  const [specsOpen, setSpecsOpen] = useState(true);
  const [featuresOpen, setFeaturesOpen] = useState(false);
  const [lightboxVisible, setLightboxVisible] = useState(false);
  const fadeSlide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeSlide, {
      toValue: 1,
      duration: 280,
      useNativeDriver: true
    }).start();
  }, [fadeSlide]);

  const meta = getProductMeta(product, isDealer);

  const handleQtyDelta = (delta) => {
    setQuantity((prev) => Math.max(minQty, prev + delta));
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Product Details"
        showBack
        onBack={onBack}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Product Image Card (Tap to Zoom) */}
        <Animated.View
          style={[
            styles.heroCard,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
              opacity: fadeSlide,
              transform: [
                {
                  translateY: fadeSlide.interpolate({
                    inputRange: [0, 1],
                    outputRange: [12, 0]
                  })
                }
              ]
            }
          ]}
        >
          <TouchableOpacity
            activeOpacity={0.92}
            style={{ flex: 1 }}
            onPress={() => setLightboxVisible(true)}
          >
            <Image
              source={getProductImageSource(product)}
              style={styles.heroImage}
            />
          </TouchableOpacity>
          <View style={styles.brandPill}>
            <Ionicons name="water" size={12} color={COLORS.teal} />
            <Text style={styles.brandPillText}>AquaPure</Text>
          </View>
          <TouchableOpacity
            style={styles.heartBtn}
            onPress={() => onToggleWishlist(product.id)}
          >
            <Ionicons
              name={isWishlisted ? 'heart' : 'heart-outline'}
              size={20}
              color={isWishlisted ? COLORS.danger : COLORS.navy}
            />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.zoomHintPill}
            onPress={() => setLightboxVisible(true)}
          >
            <Ionicons name="expand-outline" size={13} color={COLORS.navy} />
            <Text style={styles.zoomHintText}>Tap to Zoom</Text>
          </TouchableOpacity>
        </Animated.View>

        {/* Stock & Rating Row */}
        <View style={styles.statusRow}>
          <View style={styles.inStockPill}>
            <View style={styles.greenDot} />
            <Text style={styles.inStockText}>In Stock</Text>
          </View>
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={14} color={COLORS.teal} />
            <Text style={styles.ratingBold}>{meta.rating}</Text>
            <Text style={styles.ratingCount}>
              ({meta.reviews} verified reviews)
            </Text>
          </View>
        </View>

        {/* Title & Price */}
        <Text style={[styles.title, { color: colors.text }]}>{product.name}</Text>

        <View style={styles.priceRow}>
          <Text style={[styles.price, { color: colors.navy }]}>
            ₹{meta.price.toLocaleString('en-IN')}
          </Text>
          <Text style={styles.mrp}>₹{meta.mrp.toLocaleString('en-IN')}</Text>
          <View style={styles.offPill}>
            <Text style={styles.offPillText}>{meta.discountPct}% OFF</Text>
          </View>
        </View>
        <Text style={styles.taxNote}>
          {isDealer
            ? `Wholesale B2B Rate • Minimum Order Qty: ${minQty} pcs`
            : 'Inclusive of all taxes • Free standard installation'}
        </Text>

        {/* 2x2 Feature Highlights */}
        <View style={styles.highlightsGrid}>
          {meta.highlights.map((h) => (
            <View key={h.label} style={styles.highlightCard}>
              <View style={[styles.highlightIcon, { backgroundColor: h.tint }]}>
                <Ionicons name={h.icon} size={18} color={h.color} />
              </View>
              <Text style={styles.highlightLabel}>{h.label}</Text>
            </View>
          ))}
        </View>

        {/* Quantity Selector Card */}
        <View style={styles.qtyCard}>
          <View>
            <Text style={styles.qtyTitle}>Quantity</Text>
            <Text style={styles.qtySub}>Ships within 24 hours</Text>
          </View>
          <View style={styles.qtyStepper}>
            <TouchableOpacity
              style={styles.stepBtnLight}
              onPress={() => handleQtyDelta(-1)}
            >
              <Ionicons name="remove" size={18} color={COLORS.navy} />
            </TouchableOpacity>
            <Text style={styles.qtyValue}>{quantity}</Text>
            <TouchableOpacity
              style={styles.stepBtnDark}
              onPress={() => handleQtyDelta(1)}
            >
              <Ionicons name="add" size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Technical Specifications Accordion */}
        <View style={styles.accordionCard}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setSpecsOpen((p) => !p)}
          >
            <View style={styles.accordionTitleRow}>
              <Ionicons name="layers-outline" size={18} color={COLORS.navy} />
              <Text style={styles.accordionTitle}>
                Technical Specifications
              </Text>
            </View>
            <Ionicons
              name={specsOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          {specsOpen && (
            <View style={styles.specsBody}>
              {meta.specs.map((row, idx) => (
                <View
                  key={row.label}
                  style={[
                    styles.specRow,
                    idx % 2 === 0 && styles.specRowAlt
                  ]}
                >
                  <Text style={styles.specLabel}>{row.label}</Text>
                  <Text style={styles.specValue}>{row.value}</Text>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Key Features & Benefits Accordion */}
        <View style={styles.accordionCard}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={() => setFeaturesOpen((p) => !p)}
          >
            <View style={styles.accordionTitleRow}>
              <Ionicons name="sparkles-outline" size={18} color={COLORS.teal} />
              <Text style={styles.accordionTitle}>
                Key Features & Benefits
              </Text>
            </View>
            <Ionicons
              name={featuresOpen ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={COLORS.textMuted}
            />
          </TouchableOpacity>

          {featuresOpen && (
            <View style={styles.featuresBody}>
              <Text style={styles.featureBullet}>
                • Multi-stage purification removes dissolved impurities, heavy
                metals & bacteria.
              </Text>
              <Text style={styles.featureBullet}>
                • Retains essential natural minerals for balanced pH and great
                taste.
              </Text>
              <Text style={styles.featureBullet}>
                • Smart filter change indicator & energy-saving auto shut-off.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: Math.max(insets.bottom, 12) + 4,
            backgroundColor: colors.card,
            borderTopColor: colors.border
          }
        ]}
      >
        <TouchableOpacity
          style={styles.addCartBtn}
          onPress={() => onAddToCart(product, quantity)}
        >
          <Ionicons name="cart-outline" size={18} color={COLORS.navy} />
          <Text style={styles.addCartText}>Add to Cart</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.buyNowBtn}
          onPress={() => onBuyNow(product, quantity)}
        >
          <Text style={styles.buyNowText}>Buy Now</Text>
          <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      <ImageLightboxModal
        visible={lightboxVisible}
        source={getProductImageSource(product)}
        title={product.name}
        subtitle={`₹${meta.price.toLocaleString('en-IN')} • ${product.cat}`}
        onClose={() => setLightboxVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flex: 1 },
  scrollContent: { padding: 16, paddingBottom: 110 },
  heroCard: {
    backgroundColor: COLORS.white,
    borderRadius: 22,
    height: 280,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  heroImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover'
  },
  brandPill: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14
  },
  brandPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.navy
  },
  heartBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3
  },
  dotsRow: {
    position: 'absolute',
    bottom: 12,
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 6
  },
  zoomHintPill: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.92)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 14
  },
  zoomHintText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.navy
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: 'rgba(255,255,255,0.6)'
  },
  dotActive: {
    width: 22,
    backgroundColor: COLORS.navy
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  inStockPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.successBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  greenDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: COLORS.tealDark
  },
  inStockText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.tealDark
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4
  },
  ratingBold: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text
  },
  ratingCount: {
    fontSize: 12,
    color: COLORS.textMuted
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 28,
    marginBottom: 8
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  price: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.navy
  },
  mrp: {
    fontSize: 15,
    color: COLORS.textLight,
    textDecorationLine: 'line-through'
  },
  offPill: {
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  offPillText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.navy
  },
  taxNote: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 4,
    marginBottom: 16
  },
  highlightsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 14
  },
  highlightCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  highlightIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center'
  },
  highlightLabel: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text
  },
  qtyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  qtyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text
  },
  qtySub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2
  },
  qtyStepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14
  },
  stepBtnLight: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  stepBtnDark: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center'
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text
  },
  accordionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  accordionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  accordionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text
  },
  specsBody: {
    marginTop: 12
  },
  specRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8
  },
  specRowAlt: {
    backgroundColor: COLORS.bg
  },
  specLabel: {
    fontSize: 12.5,
    color: COLORS.textMuted
  },
  specValue: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text
  },
  featuresBody: {
    marginTop: 10,
    gap: 6
  },
  featureBullet: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    paddingTop: 12,
    flexDirection: 'row',
    gap: 12
  },
  addCartBtn: {
    flex: 1,
    backgroundColor: COLORS.blueSoft,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  addCartText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.navy
  },
  buyNowBtn: {
    flex: 1,
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8
  },
  buyNowText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: COLORS.white
  }
});
