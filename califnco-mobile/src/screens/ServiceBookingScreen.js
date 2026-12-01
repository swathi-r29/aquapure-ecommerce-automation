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
import { COLORS } from '../theme';
import AppHeader from '../components/AppHeader';

const SERVICE_TYPES = [
  { id: 'Filter Replacement', icon: 'layers-outline', desc: 'Sediment, Carbon & RO Membrane' },
  { id: 'AMC Checkup', icon: 'shield-checkmark-outline', desc: 'Routine TDS & hygiene service' },
  { id: 'Low Flow / Repair', icon: 'build-outline', desc: 'Pump, leakage or noise check' },
  { id: 'New Installation', icon: 'water-outline', desc: 'Wall-mount or under-sink setup' }
];

const DAYS = ['Tomorrow', 'Day After', 'This Weekend'];
const SLOTS = ['10 AM – 1 PM', '2 PM – 5 PM', '5 PM – 8 PM'];

export default function ServiceBookingScreen({
  user,
  deliveryAddress,
  onOpenAddresses,
  onSubmitService,
  onBack,
  onOpenProfile
}) {
  const [serviceType, setServiceType] = useState('Filter Replacement');
  const [selectedDay, setSelectedDay] = useState('Tomorrow');
  const [selectedSlot, setSelectedSlot] = useState('10 AM – 1 PM');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [issueNotes, setIssueNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleConfirm = async () => {
    if (!issueNotes.trim()) {
      Alert.alert('Describe Issue', 'Please add brief details about the service needed.');
      return;
    }
    setSubmitting(true);
    try {
      await onSubmitService({
        customerName: customerName.trim() || user?.name || 'App Customer',
        serviceType,
        issue: `${serviceType}: ${issueNotes.trim()}`,
        preferredSlot: `${selectedDay}, ${selectedSlot}`,
        deliveryAddress
      });
    } catch (err) {
      Alert.alert('Submission Error', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="Book a Technician"
        showBack
        onBack={onBack}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Select Service Type</Text>
        <View style={styles.typeGrid}>
          {SERVICE_TYPES.map((st) => {
            const active = serviceType === st.id;
            return (
              <TouchableOpacity
                key={st.id}
                style={[styles.typeCard, active && styles.typeCardActive]}
                onPress={() => setServiceType(st.id)}
              >
                <View
                  style={[
                    styles.typeIcon,
                    active && styles.typeIconActive
                  ]}
                >
                  <Ionicons
                    name={st.icon}
                    size={20}
                    color={active ? COLORS.white : COLORS.navy}
                  />
                </View>
                <Text style={styles.typeTitle}>{st.id}</Text>
                <Text style={styles.typeDesc}>{st.desc}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Visit Address */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Service Location</Text>
            <TouchableOpacity onPress={onOpenAddresses}>
              <Text style={styles.changeLink}>Change</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.addrBox}>
            <Ionicons name="location-outline" size={16} color={COLORS.teal} />
            <Text style={styles.addrText}>{deliveryAddress}</Text>
          </View>
        </View>

        {/* Preferred Day & Time Slot */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
            Preferred Date & Time Slot
          </Text>

          <View style={styles.chipRow}>
            {DAYS.map((d) => {
              const active = selectedDay === d;
              return (
                <TouchableOpacity
                  key={d}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSelectedDay(d)}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.chipRow, { marginTop: 8 }]}>
            {SLOTS.map((s) => {
              const active = selectedSlot === s;
              return (
                <TouchableOpacity
                  key={s}
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setSelectedSlot(s)}
                >
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {s}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Contact & Issue Details */}
        <View style={styles.card}>
          <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
            Contact & Issue Details
          </Text>
          <TextInput
            style={styles.input}
            placeholder="Your Name"
            placeholderTextColor={COLORS.textLight}
            value={customerName}
            onChangeText={setCustomerName}
          />
          <TextInput
            style={[styles.input, { height: 96, textAlignVertical: 'top', paddingTop: 12 }]}
            placeholder="Describe issue (e.g. Low water flow, TDS checkup, filter change...)"
            placeholderTextColor={COLORS.textLight}
            multiline
            numberOfLines={4}
            value={issueNotes}
            onChangeText={setIssueNotes}
          />
        </View>

        <TouchableOpacity
          style={styles.submitBtn}
          onPress={handleConfirm}
          disabled={submitting}
        >
          {submitting ? (
            <ActivityIndicator color={COLORS.white} />
          ) : (
            <>
              <Text style={styles.submitText}>Confirm Technician Visit</Text>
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
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10
  },
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  typeCard: {
    width: '48.5%',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 13,
    marginBottom: 10,
    borderWidth: 1.5,
    borderColor: COLORS.border
  },
  typeCardActive: {
    backgroundColor: COLORS.blueSoft,
    borderColor: COLORS.navy
  },
  typeIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8
  },
  typeIconActive: { backgroundColor: COLORS.navy },
  typeTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  typeDesc: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  cardTitle: { fontSize: 14.5, fontWeight: '800', color: COLORS.text },
  changeLink: { fontSize: 12.5, fontWeight: '700', color: COLORS.teal },
  addrBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.bg,
    borderRadius: 10,
    padding: 10
  },
  addrText: { flex: 1, fontSize: 12.5, color: COLORS.text },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 13.5,
    color: COLORS.text,
    backgroundColor: COLORS.bg,
    marginBottom: 10
  },
  submitBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 16,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 4
  },
  submitText: { color: COLORS.white, fontSize: 15, fontWeight: '700' }
});
