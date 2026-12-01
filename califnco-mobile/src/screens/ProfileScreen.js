import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
  Share,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RAZORPAY_TEST_CONFIG, useTheme } from '../theme';
import AppHeader from '../components/AppHeader';

export default function ProfileScreen({
  user,
  isDealer,
  onToggleDealer,
  deliveryAddress,
  ordersCount = 0,
  servicesCount = 0,
  wishlistCount = 0,
  onOpenOrders,
  onOpenWishlist,
  onOpenAddresses,
  onOpenServiceModal,
  onBellPress,
  onSignOut
}) {
  const [filterAlerts, setFilterAlerts] = useState(true);
  const [waterQualityAlerts, setWaterQualityAlerts] = useState(true);
  const { isDark, colors, toggleTheme } = useTheme();

  const cleanPrefix = (user?.name || 'AQUA')
    .replace(/[^A-Za-z]/g, '')
    .slice(0, 4)
    .toUpperCase()
    .padEnd(4, 'X');
  const suffix = (user?.id || '2026').slice(-4).toUpperCase();
  const referralCode = `AQUA-${cleanPrefix}${suffix}`;

  const handleShareReferral = async () => {
    try {
      await Share.share({
        message: `Get pure RO water with AquaPure by Califnco! Use my referral code ${referralCode} to unlock ₹500 OFF your first purifier or service booking.`
      });
    } catch (err) {
      Alert.alert('Referral Code', `Share code: ${referralCode}`);
    }
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <AppHeader
        title="Profile"
        showBell
        onBellPress={onBellPress}
        userName={user?.name}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* User Identity Card */}
        <View
          style={[
            styles.profileCard,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
        >
          <View style={styles.avatarLg}>
            <Text style={styles.avatarLgText}>
              {(user?.name || 'U').slice(0, 2).toUpperCase()}
            </Text>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={[styles.name, { color: colors.text }]}>
              {user?.name || 'Customer'}
            </Text>
            <Text style={[styles.email, { color: colors.textMuted }]}>
              {user?.email || 'No email provided'}
            </Text>
            <View style={styles.memberBadge}>
              <Ionicons name="ribbon" size={11} color={COLORS.tealDark} />
              <Text style={styles.memberBadgeText}>
                {isDealer ? 'Authorized Dealer (B2B)' : 'Customer Account'}
              </Text>
            </View>
          </View>
        </View>

        {/* Live Account Summary */}
        <View style={styles.statsGrid}>
          <TouchableOpacity
            style={[
              styles.statBox,
              { backgroundColor: colors.card, borderColor: colors.border }
            ]}
            onPress={onOpenOrders}
          >
            <Text style={[styles.statVal, { color: colors.navy }]}>
              {ordersCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Orders
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statBox,
              { backgroundColor: colors.card, borderColor: colors.border }
            ]}
            onPress={onOpenOrders}
          >
            <Text style={[styles.statVal, { color: colors.navy }]}>
              {servicesCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Service Tickets
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.statBox,
              { backgroundColor: colors.card, borderColor: colors.border }
            ]}
            onPress={onOpenWishlist}
          >
            <Text style={[styles.statVal, { color: colors.navy }]}>
              {wishlistCount}
            </Text>
            <Text style={[styles.statLabel, { color: colors.textMuted }]}>
              Wishlist
            </Text>
          </TouchableOpacity>
        </View>

        {/* Referral & Rewards Card */}
        <View style={styles.referralCard}>
          <View style={styles.referralTop}>
            <View style={{ flex: 1 }}>
              <Text style={styles.referralEyebrow}>REFER & EARN ₹500</Text>
              <Text style={styles.referralTitle}>
                Invite friends to AquaPure
              </Text>
              <Text style={styles.referralSub}>
                They get ₹500 off; you earn ₹500 service credit per order.
              </Text>
            </View>
            <View style={styles.referralIconBox}>
              <Ionicons name="gift-outline" size={24} color={COLORS.cyanBright} />
            </View>
          </View>
          <View style={styles.referralBottom}>
            <View style={styles.refCodePill}>
              <Text style={styles.refCodeText}>{referralCode}</Text>
            </View>
            <TouchableOpacity
              style={styles.shareRefBtn}
              onPress={handleShareReferral}
            >
              <Ionicons name="share-social-outline" size={16} color={COLORS.navy} />
              <Text style={styles.shareRefText}>Share Invite</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Account & Services */}
        <Text style={[styles.groupHeading, { color: colors.text }]}>
          Account & Services
        </Text>
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
        >
          <TouchableOpacity style={styles.menuRow} onPress={onOpenOrders}>
            <View style={[styles.menuIcon, { backgroundColor: colors.blueSoft }]}>
              <Ionicons name="cube-outline" size={18} color={colors.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Orders & Service Requests
              </Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                Live status from Firestore ({ordersCount} orders, {servicesCount}{' '}
                services)
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.borderSoft }]} />

          <TouchableOpacity
            style={styles.menuRow}
            onPress={onOpenWishlist}
          >
            <View style={[styles.menuIcon, { backgroundColor: colors.blueSoft }]}>
              <Ionicons name="heart-outline" size={18} color={colors.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Saved Wishlist
              </Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                {wishlistCount} saved {wishlistCount === 1 ? 'product' : 'products'}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.borderSoft }]} />

          <TouchableOpacity
            style={styles.menuRow}
            onPress={onOpenServiceModal}
          >
            <View style={[styles.menuIcon, { backgroundColor: colors.blueSoft }]}>
              <Ionicons name="construct-outline" size={18} color={colors.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Book Technician Visit
              </Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                Submit a service or installation request
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.borderSoft }]} />

          <TouchableOpacity style={styles.menuRow} onPress={onOpenAddresses}>
            <View style={[styles.menuIcon, { backgroundColor: colors.blueSoft }]}>
              <Ionicons name="location-outline" size={18} color={colors.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Delivery Addresses
              </Text>
              <Text
                style={[styles.menuSub, { color: colors.textMuted }]}
                numberOfLines={2}
              >
                {deliveryAddress}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textLight} />
          </TouchableOpacity>

          <View style={[styles.divider, { backgroundColor: colors.borderSoft }]} />

          <View style={styles.menuRow}>
            <View style={[styles.menuIcon, { backgroundColor: colors.blueSoft }]}>
              <Ionicons name="card-outline" size={18} color={colors.navy} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Payment Gateway
              </Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                Razorpay Test Mode ({RAZORPAY_TEST_CONFIG.keyId})
              </Text>
            </View>
          </View>
        </View>

        {/* Preferences & Alerts */}
        <Text style={[styles.groupHeading, { color: colors.text }]}>
          Preferences & Alerts
        </Text>
        <View
          style={[
            styles.sectionCard,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
        >
          <View style={styles.menuRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Dark Mode
              </Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                Switch between Aqua Light and Midnight Dark theme
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: COLORS.border, true: COLORS.teal }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.borderSoft }]} />

          <View style={styles.menuRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Order Status Alerts
              </Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                Updates when order status changes in Admin
              </Text>
            </View>
            <Switch
              value={filterAlerts}
              onValueChange={setFilterAlerts}
              trackColor={{ false: COLORS.border, true: COLORS.teal }}
              thumbColor="#FFFFFF"
            />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.borderSoft }]} />

          <View style={styles.menuRow}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.menuTitle, { color: colors.text }]}>
                Service Desk Alerts
              </Text>
              <Text style={[styles.menuSub, { color: colors.textMuted }]}>
                Notifications for technician assignments
              </Text>
            </View>
            <Switch
              value={waterQualityAlerts}
              onValueChange={setWaterQualityAlerts}
              trackColor={{ false: COLORS.border, true: COLORS.teal }}
              thumbColor="#FFFFFF"
            />
          </View>
        </View>

        {/* Dealer Mode Switch */}
        <TouchableOpacity
          style={[
            styles.dealerBtn,
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
          onPress={onToggleDealer}
        >
          <Ionicons name="storefront-outline" size={18} color={colors.navy} />
          <Text style={[styles.dealerBtnText, { color: colors.navy }]}>
            {isDealer
              ? 'Switch to Customer Retail Mode'
              : 'Switch to Authorized Dealer Mode (B2B)'}
          </Text>
        </TouchableOpacity>

        {/* Sign Out */}
        <TouchableOpacity
          style={[styles.signOutBtn, { backgroundColor: colors.card }]}
          onPress={onSignOut}
        >
          <Ionicons name="log-out-outline" size={18} color={COLORS.danger} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 100 },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  avatarLg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarLgText: { color: COLORS.white, fontSize: 18, fontWeight: '800' },
  name: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  email: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  memberBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.mintLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
    marginTop: 6
  },
  memberBadgeText: { fontSize: 10.5, fontWeight: '700', color: COLORS.tealDark },
  statsGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16
  },
  statBox: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  statVal: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  statLabel: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  groupHeading: {
    fontSize: 14.5,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 8
  },
  sectionCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 13,
    gap: 10
  },
  menuIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.blueSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  menuTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  menuSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 1 },
  divider: { height: 1, backgroundColor: COLORS.borderSoft },
  dealerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10
  },
  dealerBtnText: { fontSize: 13.5, fontWeight: '700', color: COLORS.navy },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: '#FECACA',
    marginBottom: 16
  },
  signOutText: { fontSize: 13.5, fontWeight: '700', color: COLORS.danger },
  referralCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 18,
    padding: 15,
    marginBottom: 16
  },
  referralTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12
  },
  referralEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.cyanBright,
    letterSpacing: 0.7
  },
  referralTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2
  },
  referralSub: {
    fontSize: 11.5,
    color: '#CBD5E1',
    marginTop: 2
  },
  referralIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10
  },
  referralBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10
  },
  refCodePill: {
    flex: 1,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.cyanBright,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(103, 232, 249, 0.08)'
  },
  refCodeText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 1
  },
  shareRefBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10
  },
  shareRefText: {
    fontSize: 12.5,
    fontWeight: '800',
    color: COLORS.navy
  }
});
