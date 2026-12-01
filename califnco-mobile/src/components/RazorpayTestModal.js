import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  Modal,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RAZORPAY_TEST_CONFIG } from '../theme';

export default function RazorpayTestModal({
  visible,
  amount,
  customerName,
  onClose,
  onSuccess
}) {
  const [method, setMethod] = useState('upi');
  const [upiId, setUpiId] = useState(RAZORPAY_TEST_CONFIG.testUpiId);
  const [cardNumber, setCardNumber] = useState('4111 1111 1111 1111');
  const [bank, setBank] = useState('HDFC Bank');
  const [processing, setProcessing] = useState(false);

  const handleSimulateSuccess = () => {
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      const randomId = Math.random().toString(36).substring(2, 12).toUpperCase();
      onSuccess({
        razorpayPaymentId: `pay_test_${randomId}`,
        razorpayKeyId: RAZORPAY_TEST_CONFIG.keyId,
        paymentChannel: method
      });
    }, 900);
  };

  const handleSimulateFailure = () => {
    Alert.alert(
      'Payment Failed (Test Mode)',
      'Razorpay Test Gateway simulated a declined transaction. Please retry or choose Pay on Delivery.'
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Razorpay Header */}
          <View style={styles.header}>
            <View>
              <View style={styles.merchantRow}>
                <View style={styles.rzpLogo}>
                  <Ionicons name="flash" size={16} color={COLORS.white} />
                </View>
                <View>
                  <Text style={styles.merchantName}>
                    {RAZORPAY_TEST_CONFIG.merchantName}
                  </Text>
                  <Text style={styles.keyText}>
                    Key: {RAZORPAY_TEST_CONFIG.keyId}
                  </Text>
                </View>
              </View>
            </View>

            <View style={styles.headerRight}>
              <View style={styles.testBadge}>
                <Text style={styles.testBadgeText}>TEST MODE</Text>
              </View>
              <TouchableOpacity onPress={onClose} style={{ padding: 4 }}>
                <Ionicons name="close" size={22} color={COLORS.white} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Amount Banner */}
          <View style={styles.amountBar}>
            <Text style={styles.amountLabel}>
              Paying as {customerName || 'Guest'}
            </Text>
            <Text style={styles.amountValue}>
              ₹{amount.toLocaleString('en-IN')}
            </Text>
          </View>

          {/* Payment Tabs */}
          <View style={styles.tabsRow}>
            {[
              { id: 'upi', label: 'UPI', icon: 'qr-code-outline' },
              { id: 'card', label: 'Card', icon: 'card-outline' },
              { id: 'netbanking', label: 'NetBanking', icon: 'business-outline' }
            ].map((t) => {
              const active = method === t.id;
              return (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.tabBtn, active && styles.tabBtnActive]}
                  onPress={() => setMethod(t.id)}
                >
                  <Ionicons
                    name={t.icon}
                    size={16}
                    color={active ? COLORS.navy : COLORS.textMuted}
                  />
                  <Text style={[styles.tabText, active && styles.tabTextActive]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Method Body */}
          <View style={styles.body}>
            {method === 'upi' && (
              <View>
                <Text style={styles.fieldLabel}>Test UPI ID</Text>
                <TextInput
                  style={styles.input}
                  value={upiId}
                  onChangeText={setUpiId}
                  autoCapitalize="none"
                />
                <Text style={styles.hint}>
                  Use `success@razorpay` for instant test approval.
                </Text>
              </View>
            )}

            {method === 'card' && (
              <View>
                <Text style={styles.fieldLabel}>Test Card Number</Text>
                <TextInput
                  style={styles.input}
                  value={cardNumber}
                  onChangeText={setCardNumber}
                  keyboardType="numeric"
                />
                <View style={styles.cardMetaRow}>
                  <Text style={styles.hint}>Expiry: 12/29 • CVV: 123</Text>
                </View>
              </View>
            )}

            {method === 'netbanking' && (
              <View>
                <Text style={styles.fieldLabel}>Select Test Bank</Text>
                <View style={styles.bankRow}>
                  {['HDFC Bank', 'ICICI Bank', 'SBI'].map((b) => (
                    <TouchableOpacity
                      key={b}
                      style={[
                        styles.bankChip,
                        bank === b && styles.bankChipActive
                      ]}
                      onPress={() => setBank(b)}
                    >
                      <Text
                        style={[
                          styles.bankText,
                          bank === b && styles.bankTextActive
                        ]}
                      >
                        {b}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.payBtn}
              onPress={handleSimulateSuccess}
              disabled={processing}
            >
              {processing ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.payBtnText}>
                  Pay ₹{amount.toLocaleString('en-IN')} (Test Success)
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.failBtn}
              onPress={handleSimulateFailure}
              disabled={processing}
            >
              <Text style={styles.failBtnText}>Simulate Test Failure</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end'
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden'
  },
  header: {
    backgroundColor: COLORS.navy,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  merchantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10
  },
  rzpLogo: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.teal,
    alignItems: 'center',
    justifyContent: 'center'
  },
  merchantName: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700'
  },
  keyText: {
    color: '#94A3B8',
    fontSize: 11,
    marginTop: 2
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  testBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8
  },
  testBadgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#92400E'
  },
  amountBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.blueSoft,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border
  },
  amountLabel: {
    fontSize: 12.5,
    color: COLORS.textSecondary,
    fontWeight: '600'
  },
  amountValue: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.navy
  },
  tabsRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 14,
    gap: 8
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  tabBtnActive: {
    backgroundColor: COLORS.cyanSoft,
    borderColor: COLORS.teal
  },
  tabText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.textMuted
  },
  tabTextActive: {
    color: COLORS.navy,
    fontWeight: '700'
  },
  body: {
    padding: 18,
    paddingBottom: 28
  },
  fieldLabel: {
    fontSize: 12.5,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 6
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    fontSize: 14,
    color: COLORS.text,
    backgroundColor: COLORS.bg
  },
  hint: {
    fontSize: 11.5,
    color: COLORS.textMuted,
    marginTop: 6
  },
  cardMetaRow: {
    marginTop: 4
  },
  bankRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4
  },
  bankChip: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg
  },
  bankChipActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy
  },
  bankText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.text
  },
  bankTextActive: {
    color: COLORS.white
  },
  payBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 18
  },
  payBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700'
  },
  failBtn: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 6
  },
  failBtnText: {
    color: COLORS.danger,
    fontSize: 12.5,
    fontWeight: '600'
  }
});
