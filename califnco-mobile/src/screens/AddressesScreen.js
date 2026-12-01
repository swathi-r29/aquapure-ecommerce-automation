import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import { getCurrentOsmAddress, searchOsmPlaces } from '../utils/location';
import AppHeader from '../components/AppHeader';

export default function AddressesScreen({
  user,
  addresses = [],
  selectedAddressId,
  onSelectAddress,
  onSaveAddress,
  onDeleteAddress,
  onBack,
  onOpenProfile
}) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [label, setLabel] = useState('Home');
  const [line, setLine] = useState('');
  const [cityPin, setCityPin] = useState('');
  const [phone, setPhone] = useState('');
  const [locLoading, setLocLoading] = useState(false);
  const [osmQuery, setOsmQuery] = useState('');
  const [osmResults, setOsmResults] = useState([]);

  const handleDetectLocation = async () => {
    setLocLoading(true);
    try {
      const res = await getCurrentOsmAddress();
      if (res.line) setLine(res.line);
      if (res.cityPin) setCityPin(res.cityPin);
    } catch (err) {
      Alert.alert('Location Error', err.message);
    } finally {
      setLocLoading(false);
    }
  };

  const handleOsmSearch = async (txt) => {
    setOsmQuery(txt);
    if (txt.trim().length >= 3) {
      const hits = await searchOsmPlaces(txt);
      setOsmResults(hits);
    } else {
      setOsmResults([]);
    }
  };

  const openAddModal = () => {
    setEditingId(null);
    setLabel('Home');
    setLine('');
    setCityPin('');
    setPhone(user?.phone || '');
    setModalOpen(true);
  };

  const openEditModal = (addr) => {
    setEditingId(addr.id);
    setLabel(addr.label || 'Home');
    setLine(addr.line || '');
    setCityPin(addr.cityPin || '');
    setPhone(addr.phone || '');
    setModalOpen(true);
  };

  const handleSave = () => {
    if (!line.trim() || !cityPin.trim()) {
      Alert.alert('Required', 'Please enter street address and city/pincode.');
      return;
    }
    onSaveAddress({
      id: editingId || `addr-${Date.now()}`,
      label: label.trim() || 'Home',
      line: line.trim(),
      cityPin: cityPin.trim(),
      phone: phone.trim() || null
    });
    setModalOpen(false);
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="Saved Addresses"
        showBack
        onBack={onBack}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity style={styles.addNewBtn} onPress={openAddModal}>
          <Ionicons name="add-circle-outline" size={20} color={COLORS.white} />
          <Text style={styles.addNewText}>Add New Delivery Address</Text>
        </TouchableOpacity>

        {addresses.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons
              name="location-outline"
              size={42}
              color={COLORS.textLight}
            />
            <Text style={styles.emptyTitle}>No saved addresses</Text>
            <Text style={styles.emptySub}>
              Add your Home or Office address for faster checkout and technician
              visits.
            </Text>
          </View>
        ) : (
          addresses.map((addr) => {
            const isSelected = addr.id === selectedAddressId;
            return (
              <TouchableOpacity
                key={addr.id}
                style={[styles.card, isSelected && styles.cardSelected]}
                onPress={() => {
                  onSelectAddress(addr.id);
                  onBack();
                }}
              >
                <View style={styles.cardTop}>
                  <View style={styles.labelRow}>
                    <View
                      style={[
                        styles.iconBox,
                        isSelected && styles.iconBoxSelected
                      ]}
                    >
                      <Ionicons
                        name={
                          addr.label?.toLowerCase() === 'office'
                            ? 'business-outline'
                            : 'home-outline'
                        }
                        size={18}
                        color={isSelected ? COLORS.white : COLORS.navy}
                      />
                    </View>
                    <Text style={styles.labelText}>{addr.label}</Text>
                    {isSelected && (
                      <View style={styles.primaryPill}>
                        <Text style={styles.primaryText}>Primary</Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      onPress={() => openEditModal(addr)}
                      style={styles.iconAction}
                    >
                      <Ionicons
                        name="pencil-outline"
                        size={16}
                        color={COLORS.teal}
                      />
                    </TouchableOpacity>
                    {addresses.length > 1 && (
                      <TouchableOpacity
                        onPress={() => onDeleteAddress(addr.id)}
                        style={styles.iconAction}
                      >
                        <Ionicons
                          name="trash-outline"
                          size={16}
                          color={COLORS.danger}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>

                <Text style={styles.addrLine}>{addr.line}</Text>
                <Text style={styles.addrCity}>{addr.cityPin}</Text>
                {addr.phone && (
                  <Text style={styles.addrPhone}>Phone: {addr.phone}</Text>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Text style={styles.modalTitle}>
              {editingId ? 'Edit Address' : 'Add New Address'}
            </Text>

            <TouchableOpacity
              style={styles.gpsBtn}
              onPress={handleDetectLocation}
              disabled={locLoading}
            >
              {locLoading ? (
                <ActivityIndicator size="small" color={COLORS.navy} />
              ) : (
                <Ionicons name="locate" size={16} color={COLORS.navy} />
              )}
              <Text style={styles.gpsBtnText}>
                {locLoading ? 'Detecting GPS...' : 'Use Current Location (OpenStreetMap)'}
              </Text>
            </TouchableOpacity>

            <TextInput
              style={styles.input}
              placeholder="Search area / pincode on OpenStreetMap..."
              placeholderTextColor={COLORS.textLight}
              value={osmQuery}
              onChangeText={handleOsmSearch}
            />

            {osmResults.map((r) => (
              <TouchableOpacity
                key={r.id}
                style={styles.osmRow}
                onPress={() => {
                  setLine(r.line);
                  setCityPin(r.cityPin);
                  setOsmQuery('');
                  setOsmResults([]);
                }}
              >
                <Ionicons name="location-outline" size={14} color={COLORS.teal} />
                <Text style={styles.osmText} numberOfLines={2}>
                  {r.displayName}
                </Text>
              </TouchableOpacity>
            ))}

            <View style={styles.chipRow}>
              {['Home', 'Office', 'Other'].map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[styles.chip, label === tag && styles.chipActive]}
                  onPress={() => setLabel(tag)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      label === tag && styles.chipTextActive
                    ]}
                  >
                    {tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.input}
              placeholder="House / Flat No., Street, Landmark"
              placeholderTextColor={COLORS.textLight}
              value={line}
              onChangeText={setLine}
            />
            <TextInput
              style={styles.input}
              placeholder="City, Pincode (e.g. Bengaluru, 560038)"
              placeholderTextColor={COLORS.textLight}
              value={cityPin}
              onChangeText={setCityPin}
            />
            <TextInput
              style={styles.input}
              placeholder="Contact Phone (Optional)"
              placeholderTextColor={COLORS.textLight}
              keyboardType="phone-pad"
              value={phone}
              onChangeText={setPhone}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={() => setModalOpen(false)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveText}>Save Address</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: 14, paddingBottom: 40 },
  addNewBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 14
  },
  addNewText: { color: COLORS.white, fontSize: 14, fontWeight: '700' },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginTop: 10
  },
  emptySub: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 5,
    lineHeight: 18
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    marginBottom: 12
  },
  cardSelected: {
    backgroundColor: COLORS.blueSoft,
    borderColor: COLORS.navy
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.borderSoft,
    alignItems: 'center',
    justifyContent: 'center'
  },
  iconBoxSelected: { backgroundColor: COLORS.navy },
  labelText: { fontSize: 14.5, fontWeight: '800', color: COLORS.text },
  primaryPill: {
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8
  },
  primaryText: { fontSize: 10, fontWeight: '800', color: COLORS.navy },
  actionsRow: { flexDirection: 'row', gap: 8 },
  iconAction: { padding: 4 },
  addrLine: { fontSize: 13.5, color: COLORS.text, fontWeight: '600' },
  addrCity: { fontSize: 12.5, color: COLORS.textSecondary, marginTop: 2 },
  addrPhone: { fontSize: 11.5, color: COLORS.textMuted, marginTop: 4 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end'
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    padding: 20
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12
  },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 16,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  chipActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  chipText: { fontSize: 12.5, fontWeight: '600', color: COLORS.textMuted },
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
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 6
  },
  cancelBtn: { paddingHorizontal: 14, paddingVertical: 11 },
  cancelText: { color: COLORS.textMuted, fontWeight: '600' },
  saveBtn: {
    backgroundColor: COLORS.navy,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12
  },
  saveText: { color: COLORS.white, fontWeight: '700' },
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
  gpsBtnText: { fontSize: 12.5, fontWeight: '700', color: COLORS.navy },
  osmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 7,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft
  },
  osmText: { flex: 1, fontSize: 12, color: COLORS.textSecondary }
});
