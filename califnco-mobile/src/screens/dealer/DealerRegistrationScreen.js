import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../../firebase';
import { COLORS } from '../../theme';
import AppHeader from '../../components/AppHeader';

const ENTITIES = ['Proprietorship', 'Partnership', 'Pvt Ltd'];
const TIERS = [
  { id: 'Silver Tier', desc: '10–50 units / month • Standard Wholesale Margin' },
  { id: 'Gold Tier', desc: '51–200 units / month • Priority Logistics' },
  { id: 'Platinum Hub', desc: '200+ units / month • Consignment Support' }
];

export default function DealerRegistrationScreen({
  user,
  onSubmitted,
  onBack,
  onOpenProfile
}) {
  const [businessName, setBusinessName] = useState(user?.name || '');
  const [gstin, setGstin] = useState(user?.gstin || '');
  const [entityType, setEntityType] = useState(user?.entityType || 'Pvt Ltd');
  const [panOrLicence, setPanOrLicence] = useState(user?.panOrLicence || '');
  const [contactPerson, setContactPerson] = useState(
    user?.contactPerson || user?.name || ''
  );
  const [phone, setPhone] = useState(user?.phone || '');
  const [warehouseAddress, setWarehouseAddress] = useState(
    user?.warehouseAddress || ''
  );
  const [targetTier, setTargetTier] = useState(user?.targetTier || 'Gold Tier');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!businessName.trim() || !gstin.trim() || !warehouseAddress.trim()) {
      Alert.alert(
        'Required Fields',
        'Please enter Business Name, GSTIN, and Warehouse Address.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const kycData = {
        name: businessName.trim(),
        gstin: gstin.trim().toUpperCase(),
        entityType,
        panOrLicence: panOrLicence.trim().toUpperCase() || null,
        contactPerson: contactPerson.trim() || businessName.trim(),
        phone: phone.trim() || null,
        warehouseAddress: warehouseAddress.trim(),
        targetTier,
        kycSubmitted: true,
        status: 'pending'
      };

      if (user?.id) {
        await updateDoc(doc(db, 'users', user.id), kycData);
      }

      onSubmitted(kycData);
    } catch (err) {
      Alert.alert('Submission Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="Dealer Registration & KYC"
        showBack
        onBack={onBack}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.officialPill}>
            <Text style={styles.officialText}>OFFICIAL NETWORK</Text>
          </View>
          <Text style={styles.heroTitle}>AquaPure Partner Network</Text>
          <Text style={styles.heroSub}>
            Authorized Dealership & Bulk Wholesale Onboarding
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Business Information</Text>

          <Text style={styles.label}>Registered Business / Firm Name</Text>
          <TextInput
            style={styles.input}
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="e.g. Apex Water Solutions Pvt Ltd"
            placeholderTextColor={COLORS.textLight}
          />

          <Text style={styles.label}>GSTIN / Tax Identification</Text>
          <TextInput
            style={styles.input}
            value={gstin}
            onChangeText={setGstin}
            placeholder="e.g. 29AABCA1234F1Z5"
            placeholderTextColor={COLORS.textLight}
            autoCapitalize="characters"
          />

          <Text style={styles.label}>Entity Classification</Text>
          <View style={styles.chipRow}>
            {ENTITIES.map((e) => {
              const active = entityType === e;
              return (
                <TouchableOpacity
                  key={e}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setEntityType(e)}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {e}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Commercial PAN / Trade Licence No.</Text>
          <TextInput
            style={styles.input}
            value={panOrLicence}
            onChangeText={setPanOrLicence}
            placeholder="e.g. AABCA1234F"
            placeholderTextColor={COLORS.textLight}
            autoCapitalize="characters"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Contact & Dispatch Hub</Text>

          <Text style={styles.label}>Designated Partner / Signatory</Text>
          <TextInput
            style={styles.input}
            value={contactPerson}
            onChangeText={setContactPerson}
            placeholder="Full Name"
            placeholderTextColor={COLORS.textLight}
          />

          <Text style={styles.label}>WhatsApp / Mobile Number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="+91 98XXX XXXXX"
            placeholderTextColor={COLORS.textLight}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Warehouse / Showroom Address</Text>
          <TextInput
            style={[
              styles.input,
              { height: 80, textAlignVertical: 'top', paddingTop: 10 }
            ]}
            value={warehouseAddress}
            onChangeText={setWarehouseAddress}
            placeholder="Plot / Street, Industrial Area, City, Pincode"
            placeholderTextColor={COLORS.textLight}
            multiline
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Target Tier & Volume</Text>
          {TIERS.map((t) => {
            const active = targetTier === t.id;
            return (
              <TouchableOpacity
                key={t.id}
                style={[styles.tierRow, active && styles.tierRowActive]}
                onPress={() => setTargetTier(t.id)}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.tierTitle}>{t.id}</Text>
                  <Text style={styles.tierDesc}>{t.desc}</Text>
                </View>
                <Ionicons
                  name={active ? 'checkmark-circle' : 'ellipse-outline'}
                  size={22}
                  color={active ? COLORS.navy : COLORS.textLight}
                />
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleSubmit}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={styles.submitText}>Submit for Admin Approval</Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 40 },
  heroCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 18,
    padding: 18,
    marginBottom: 14
  },
  officialPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(92, 225, 230, 0.18)',
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    marginBottom: 8
  },
  officialText: {
    fontSize: 10,
    fontWeight: '800',
    color: COLORS.cyanBright,
    letterSpacing: 0.8
  },
  heroTitle: { fontSize: 19, fontWeight: '800', color: COLORS.white },
  heroSub: { fontSize: 12, color: '#CBD5E1', marginTop: 4 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10
  },
  label: {
    fontSize: 11.5,
    fontWeight: '700',
    color: COLORS.textMuted,
    marginBottom: 5,
    marginTop: 4
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    fontSize: 13.5,
    color: COLORS.text,
    backgroundColor: COLORS.bg,
    marginBottom: 8
  },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  chip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center'
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white, fontWeight: '700' },
  tierRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    marginBottom: 8
  },
  tierRowActive: {
    backgroundColor: COLORS.blueSoft,
    borderColor: COLORS.navy
  },
  tierTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  tierDesc: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 2 },
  submitBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4
  },
  submitText: { color: COLORS.white, fontSize: 15, fontWeight: '700' }
});
