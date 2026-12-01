import React from 'react';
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

export default function DealerApprovalScreen({
  user,
  onEditKyc,
  onSwitchToCustomer,
  onOpenProfile
}) {
  const isRejected = user?.status === 'rejected';

  const milestones = [
    {
      title: 'Application Submitted',
      sub: 'Account & dealer profile created in Firestore',
      status: 'Completed',
      done: true
    },
    {
      title: 'GST & Business Verification',
      sub: 'Reviewed live by Califnco Admin Team',
      status: isRejected ? 'Rejected' : 'In Progress',
      active: !isRejected
    },
    {
      title: 'Wholesale Catalog & Credit Activated',
      sub: 'Unlocks B2B MOQ pricing & bulk checkout',
      status: 'Pending',
      done: false
    }
  ];

  return (
    <View style={styles.root}>
      <AppHeader
        title="Dealer Approval Pending"
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.statusBanner}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              {isRejected ? '• APPLICATION REJECTED' : '• APPLICATION UNDER REVIEW'}
            </Text>
          </View>
          <Text style={styles.firmTitle}>{user?.name || 'Authorized Dealer'}</Text>
          <Text style={styles.metaText}>
            {user?.email} {user?.gstin ? `• GSTIN: ${user.gstin}` : ''}
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Verification Milestones</Text>
          {milestones.map((m, i) => (
            <View key={m.title} style={styles.mRow}>
              <View style={styles.mLeft}>
                <View
                  style={[
                    styles.dot,
                    m.done && styles.dotDone,
                    m.active && styles.dotActive
                  ]}
                >
                  {m.done && (
                    <Ionicons name="checkmark" size={11} color={COLORS.white} />
                  )}
                </View>
                {i < milestones.length - 1 && <View style={styles.line} />}
              </View>
              <View style={styles.mBody}>
                <View style={styles.mTitleRow}>
                  <Text style={styles.mTitle}>{m.title}</Text>
                  <Text
                    style={[
                      styles.mStatus,
                      m.done && { color: COLORS.tealDark },
                      m.active && { color: COLORS.navy }
                    ]}
                  >
                    {m.status}
                  </Text>
                </View>
                <Text style={styles.mSub}>{m.sub}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Wholesale Advantages Preview */}
        <View style={styles.advCard}>
          <Text style={styles.advEyebrow}>WHILE YOU WAIT</Text>
          <Text style={styles.advTitle}>Wholesale Advantages</Text>
          <View style={styles.advList}>
            <Text style={styles.advItem}>
              • Up to 35% Off Retail MSRP on purifiers & spares
            </Text>
            <Text style={styles.advItem}>
              • Net-30 Commercial Credit & GST ITC Invoices
            </Text>
            <Text style={styles.advItem}>
              • Priority Pallet Dispatch & Express Spare Parts
            </Text>
          </View>
        </View>

        <TouchableOpacity style={styles.primaryBtn} onPress={onEditKyc}>
          <Ionicons name="document-text-outline" size={18} color={COLORS.white} />
          <Text style={styles.primaryText}>
            {user?.kycSubmitted ? 'Update Business / GST Details' : 'Complete Business KYC'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.secondaryBtn}
          onPress={onSwitchToCustomer}
        >
          <Text style={styles.secondaryText}>
            Switch to Customer Retail Mode
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 40 },
  statusBanner: {
    backgroundColor: COLORS.blueSoft,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.blueBorder,
    marginBottom: 14
  },
  badge: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.white,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    marginBottom: 8
  },
  badgeText: { fontSize: 10.5, fontWeight: '800', color: COLORS.tealDark },
  firmTitle: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  metaText: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 14
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12
  },
  mRow: { flexDirection: 'row', minHeight: 54 },
  mLeft: { width: 24, alignItems: 'center' },
  dot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center'
  },
  dotDone: { backgroundColor: COLORS.teal },
  dotActive: {
    backgroundColor: COLORS.cyanBright,
    borderWidth: 3,
    borderColor: COLORS.navy
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: COLORS.border,
    marginVertical: 2
  },
  mBody: { flex: 1, paddingLeft: 10, paddingBottom: 12 },
  mTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  mTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  mStatus: { fontSize: 11, fontWeight: '700', color: COLORS.textMuted },
  mSub: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  advCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 18,
    padding: 16,
    marginBottom: 14
  },
  advEyebrow: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.cyanBright,
    letterSpacing: 0.8
  },
  advTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
    marginTop: 2,
    marginBottom: 8
  },
  advList: { gap: 5 },
  advItem: { fontSize: 12.5, color: '#E2E8F0' },
  primaryBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 10
  },
  primaryText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: COLORS.white,
    borderRadius: 14,
    paddingVertical: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center'
  },
  secondaryText: { fontSize: 13.5, fontWeight: '700', color: COLORS.navy }
});
