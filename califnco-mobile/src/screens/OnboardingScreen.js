import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from 'firebase/auth';
import { db, auth } from '../../firebase';
import { COLORS } from '../theme';

export default function OnboardingScreen({ onComplete }) {
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState('welcome'); // 'welcome' | 'signup' | 'signin'
  const [selectedRole, setSelectedRole] = useState('customer');

  // Form states
  const [fullName, setFullName] = useState('');
  const [firmName, setFirmName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleSignUp = async () => {
    const cleanEmail = email.trim().toLowerCase();
    const displayName =
      selectedRole === 'dealer'
        ? firmName.trim() || fullName.trim()
        : fullName.trim();

    if (!displayName) {
      Alert.alert(
        'Required',
        selectedRole === 'dealer'
          ? 'Please enter your name or dealership firm name.'
          : 'Please enter your full name.'
      );
      return;
    }
    if (!cleanEmail || !cleanEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      Alert.alert(
        'Weak Password',
        'Password must be at least 6 characters long.'
      );
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const existingQ = query(
        collection(db, 'users'),
        where('email', '==', cleanEmail)
      );
      const existingSnap = await getDocs(existingQ);
      if (!existingSnap.empty) {
        setSubmitting(false);
        Alert.alert(
          'Account Exists',
          'An account with this email already exists. Please Sign In.'
        );
        setStep('signin');
        return;
      }

      const userPayload = {
        name: displayName,
        contactPerson: fullName.trim() || displayName,
        email: cleanEmail,
        phone: phone.trim() || null,
        password,
        role: selectedRole,
        status: selectedRole === 'dealer' ? 'pending' : 'active',
        createdAt: serverTimestamp()
      };

      let uid = null;
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        uid = cred.user.uid;
      } catch (authErr) {
        if (authErr.code === 'auth/email-already-in-use') {
          setSubmitting(false);
          Alert.alert('Account Exists', 'An account with this email already exists. Please Sign In.');
          setStep('signin');
          return;
        }
        // Fallback to Firestore-only ID if Email/Password provider isn't enabled in Firebase Console
      }

      if (uid) {
        await setDoc(doc(db, 'users', uid), { ...userPayload, uid });
      } else {
        const docRef = await addDoc(collection(db, 'users'), userPayload);
        uid = docRef.id;
      }

      if (selectedRole === 'dealer') {
        Alert.alert(
          'Dealer Account Created',
          'Your dealer registration has been sent to the Admin Dashboard for verification.'
        );
      }

      onComplete({
        id: uid,
        name: userPayload.name,
        email: userPayload.email,
        phone: userPayload.phone,
        role: userPayload.role,
        status: userPayload.status
      });
    } catch (err) {
      Alert.alert('Sign Up Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignIn = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      Alert.alert('Sign In', 'Please enter your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const userSnap = await getDoc(doc(db, 'users', cred.user.uid));
        if (userSnap.exists()) {
          const data = userSnap.data();
          onComplete({
            id: userSnap.id,
            name: data.name || cleanEmail.split('@')[0],
            email: data.email || cleanEmail,
            phone: data.phone || null,
            role: data.role || selectedRole,
            status: data.status || 'active'
          });
          return;
        }
      } catch (_) {
        // Fallback to Firestore users lookup if Auth isn't enabled or legacy account
      }

      const q = query(
        collection(db, 'users'),
        where('email', '==', cleanEmail)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        setSubmitting(false);
        Alert.alert(
          'Account Not Found',
          'No account found with this email. Please Sign Up first.'
        );
        return;
      }

      const userDoc = snap.docs[0];
      const data = userDoc.data();
      if (data.password && data.password !== password) {
        setSubmitting(false);
        Alert.alert('Incorrect Password', 'Please check your password.');
        return;
      }

      onComplete({
        id: userDoc.id,
        name: data.name || cleanEmail.split('@')[0],
        email: data.email || cleanEmail,
        phone: data.phone || null,
        role: data.role || selectedRole,
        status: data.status || 'active'
      });
    } catch (err) {
      Alert.alert('Sign In Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async () => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      Alert.alert('Invalid Email', 'Please enter your registered email.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak Password', 'New password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const q = query(
        collection(db, 'users'),
        where('email', '==', cleanEmail)
      );
      const snap = await getDocs(q);
      if (snap.empty) {
        setSubmitting(false);
        Alert.alert('Not Found', 'No account found with this email.');
        return;
      }
      await updateDoc(doc(db, 'users', snap.docs[0].id), { password });
      setConfirmPassword('');
      Alert.alert('Password Updated', 'You can now sign in with your new password.');
      setStep('signin');
    } catch (err) {
      Alert.alert('Reset Failed', err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View
        style={[
          styles.topAccentBar,
          { paddingTop: Math.max(insets.top, 12) }
        ]}
      >
        <View style={styles.topAccentLeft} />
        <View style={styles.topAccentRight} />
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 24) }
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {step !== 'welcome' && (
          <TouchableOpacity
            style={styles.backRow}
            onPress={() => setStep('welcome')}
          >
            <Ionicons name="arrow-back" size={20} color={COLORS.navy} />
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        )}

        {/* Brand Header */}
        <View style={styles.brandSection}>
          <View style={styles.logoWrapper}>
            <View style={styles.decorCircleTopRight} />
            <View style={styles.decorCircleBottomLeft} />
            <View style={styles.logoCard}>
              <View style={styles.logoInnerRow}>
                <Ionicons name="water" size={26} color={COLORS.teal} />
                <View style={{ marginLeft: 6 }}>
                  <Text style={styles.logoMiniTitle}>AquaPure</Text>
                  <Text style={styles.logoMiniSub}>WATER PURIFIERS</Text>
                </View>
              </View>
            </View>
          </View>

          <Text style={styles.brandTitle}>AquaPure</Text>
          <Text style={styles.brandTagline}>Pure Water. Better Living.</Text>
        </View>

        {step === 'welcome' && (
          <>
            <Text style={styles.sectionLabel}>CHOOSE YOUR EXPERIENCE</Text>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.roleCard,
                selectedRole === 'customer' && styles.roleCardSelected
              ]}
              onPress={() => setSelectedRole('customer')}
            >
              <View
                style={[
                  styles.roleIconBox,
                  selectedRole === 'customer' && styles.roleIconBoxSelected
                ]}
              >
                <Ionicons
                  name="water-outline"
                  size={22}
                  color={
                    selectedRole === 'customer' ? COLORS.white : COLORS.navy
                  }
                />
              </View>
              <View style={styles.roleTextWrap}>
                <Text style={styles.roleTitle}>Continue as Customer</Text>
                <Text style={styles.roleDesc}>
                  Shop purifiers, book service & track orders
                </Text>
              </View>
              <Ionicons
                name={
                  selectedRole === 'customer'
                    ? 'checkmark-circle-outline'
                    : 'ellipse-outline'
                }
                size={24}
                color={
                  selectedRole === 'customer' ? COLORS.navy : COLORS.textLight
                }
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.85}
              style={[
                styles.roleCard,
                selectedRole === 'dealer' && styles.roleCardSelected
              ]}
              onPress={() => setSelectedRole('dealer')}
            >
              <View
                style={[
                  styles.roleIconBox,
                  selectedRole === 'dealer' && styles.roleIconBoxSelected
                ]}
              >
                <Ionicons
                  name="storefront-outline"
                  size={22}
                  color={selectedRole === 'dealer' ? COLORS.white : COLORS.navy}
                />
              </View>
              <View style={styles.roleTextWrap}>
                <Text style={styles.roleTitle}>
                  Continue as Authorized Dealer
                </Text>
                <Text style={styles.roleDesc}>
                  Wholesale pricing & bulk orders
                </Text>
              </View>
              <Ionicons
                name={
                  selectedRole === 'dealer'
                    ? 'checkmark-circle-outline'
                    : 'ellipse-outline'
                }
                size={24}
                color={
                  selectedRole === 'dealer' ? COLORS.navy : COLORS.textLight
                }
              />
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.getStartedBtn}
              onPress={() => setStep('signup')}
            >
              <Text style={styles.getStartedText}>Create Account</Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
            </TouchableOpacity>

            <View style={styles.alreadyRow}>
              <Text style={styles.alreadyText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => setStep('signin')}>
                <Text style={styles.signInLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {step === 'signup' && (
          <View style={styles.authCard}>
            <View style={styles.authHeader}>
              <Text style={styles.authTitle}>Create Account</Text>
              <View style={styles.aquaIdBadge}>
                <Text style={styles.aquaIdText}>
                  {selectedRole === 'dealer' ? 'Dealer B2B' : 'Customer'}
                </Text>
              </View>
            </View>

            {/* Role Toggle Pills */}
            <View style={styles.rolePillRow}>
              <TouchableOpacity
                style={[
                  styles.rolePill,
                  selectedRole === 'customer' && styles.rolePillActive
                ]}
                onPress={() => setSelectedRole('customer')}
              >
                <Text
                  style={[
                    styles.rolePillText,
                    selectedRole === 'customer' && styles.rolePillTextActive
                  ]}
                >
                  Customer
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.rolePill,
                  selectedRole === 'dealer' && styles.rolePillActive
                ]}
                onPress={() => setSelectedRole('dealer')}
              >
                <Text
                  style={[
                    styles.rolePillText,
                    selectedRole === 'dealer' && styles.rolePillTextActive
                  ]}
                >
                  Authorized Dealer
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="person-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Full Name"
                placeholderTextColor={COLORS.textLight}
              />
            </View>

            {selectedRole === 'dealer' && (
              <View style={styles.inputBox}>
                <Ionicons
                  name="storefront-outline"
                  size={18}
                  color={COLORS.textMuted}
                />
                <TextInput
                  style={styles.input}
                  value={firmName}
                  onChangeText={setFirmName}
                  placeholder="Dealership / Firm Name"
                  placeholderTextColor={COLORS.textLight}
                />
              </View>
            )}

            <View style={styles.inputBox}>
              <Ionicons
                name="call-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                placeholder="Phone Number (Optional)"
                placeholderTextColor={COLORS.textLight}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Email address"
                placeholderTextColor={COLORS.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Password (min 6 chars)"
                placeholderTextColor={COLORS.textLight}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((p) => !p)}>
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm Password"
                placeholderTextColor={COLORS.textLight}
                secureTextEntry={!showPassword}
              />
            </View>

            {selectedRole === 'dealer' && (
              <Text style={styles.dealerNote}>
                Dealer registrations are synced live to Califnco Admin for
                approval.
              </Text>
            )}

            <TouchableOpacity
              style={styles.primaryAuthBtn}
              onPress={handleSignUp}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.getStartedText}>Sign Up</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color={COLORS.white}
                  />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.alreadyRow}>
              <Text style={styles.alreadyText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => setStep('signin')}>
                <Text style={styles.signInLink}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 'signin' && (
          <View style={styles.authCard}>
            <View style={styles.authHeader}>
              <Text style={styles.authTitle}>Sign In</Text>
              <View style={styles.aquaIdBadge}>
                <Text style={styles.aquaIdText}>AquaPure ID</Text>
              </View>
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Email address"
                placeholderTextColor={COLORS.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                placeholderTextColor={COLORS.textLight}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((p) => !p)}>
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => {
                setPassword('');
                setConfirmPassword('');
                setStep('forgot');
              }}
              style={{ alignSelf: 'flex-end', marginBottom: 8 }}
            >
              <Text style={styles.signInLink}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.primaryAuthBtn}
              onPress={handleSignIn}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.getStartedText}>Sign In</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color={COLORS.white}
                  />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.alreadyRow}>
              <Text style={styles.alreadyText}>New to AquaPure? </Text>
              <TouchableOpacity onPress={() => setStep('signup')}>
                <Text style={styles.signInLink}>Create Account</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 'forgot' && (
          <View style={styles.authCard}>
            <View style={styles.authHeader}>
              <Text style={styles.authTitle}>Reset Password</Text>
              <View style={styles.aquaIdBadge}>
                <Text style={styles.aquaIdText}>AquaPure ID</Text>
              </View>
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="mail-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Registered email address"
                placeholderTextColor={COLORS.textLight}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="lock-closed-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                placeholder="New password (min 6 chars)"
                placeholderTextColor={COLORS.textLight}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity onPress={() => setShowPassword((p) => !p)}>
                <Ionicons
                  name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                  size={18}
                  color={COLORS.textMuted}
                />
              </TouchableOpacity>
            </View>

            <View style={styles.inputBox}>
              <Ionicons
                name="shield-checkmark-outline"
                size={18}
                color={COLORS.textMuted}
              />
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor={COLORS.textLight}
                secureTextEntry={!showPassword}
              />
            </View>

            <TouchableOpacity
              style={styles.primaryAuthBtn}
              onPress={handleResetPassword}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Text style={styles.getStartedText}>Update Password</Text>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={18}
                    color={COLORS.white}
                  />
                </>
              )}
            </TouchableOpacity>

            <View style={styles.alreadyRow}>
              <TouchableOpacity onPress={() => setStep('signin')}>
                <Text style={styles.signInLink}>Back to Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  topAccentBar: { flexDirection: 'row', height: 16, overflow: 'hidden' },
  topAccentLeft: { flex: 1, backgroundColor: COLORS.navy },
  topAccentRight: { flex: 1, backgroundColor: COLORS.cyan },
  scrollContent: { paddingHorizontal: 20, paddingTop: 16 },
  backRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8
  },
  backText: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  brandSection: { alignItems: 'center', marginBottom: 22 },
  logoWrapper: {
    position: 'relative',
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10
  },
  decorCircleTopRight: {
    position: 'absolute',
    top: 4,
    right: 6,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.cyanBright,
    opacity: 0.7
  },
  decorCircleBottomLeft: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: COLORS.blueBorder,
    opacity: 0.8
  },
  logoCard: {
    width: 82,
    height: 82,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B2240',
    shadowOpacity: 0.08,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    borderWidth: 1,
    borderColor: COLORS.borderSoft
  },
  logoInnerRow: { flexDirection: 'row', alignItems: 'center' },
  logoMiniTitle: { fontSize: 10, fontWeight: '800', color: COLORS.navy },
  logoMiniSub: {
    fontSize: 5,
    fontWeight: '700',
    color: COLORS.teal,
    letterSpacing: 0.4
  },
  brandTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: COLORS.navy,
    letterSpacing: -0.5
  },
  brandTagline: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.teal,
    marginTop: 3
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    color: COLORS.textSecondary,
    marginBottom: 12
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border
  },
  roleCardSelected: {
    backgroundColor: COLORS.blueSoft,
    borderColor: COLORS.blueBorder
  },
  roleIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: COLORS.borderSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14
  },
  roleIconBoxSelected: { backgroundColor: COLORS.navy },
  roleTextWrap: { flex: 1, paddingRight: 8 },
  roleTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  roleDesc: { fontSize: 12, color: COLORS.teal, marginTop: 3 },
  getStartedBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 16,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 8
  },
  getStartedText: { color: COLORS.white, fontSize: 15.5, fontWeight: '700' },
  alreadyRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16
  },
  alreadyText: { fontSize: 13, color: COLORS.textMuted },
  signInLink: { fontSize: 13, fontWeight: '700', color: COLORS.teal },
  authCard: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  authHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14
  },
  authTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  aquaIdBadge: {
    backgroundColor: COLORS.cyanBright,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12
  },
  aquaIdText: { fontSize: 11, fontWeight: '700', color: COLORS.navy },
  rolePillRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14
  },
  rolePill: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center'
  },
  rolePillActive: {
    backgroundColor: COLORS.navy,
    borderColor: COLORS.navy
  },
  rolePillText: { fontSize: 12.5, fontWeight: '600', color: COLORS.textMuted },
  rolePillTextActive: { color: COLORS.white, fontWeight: '700' },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    height: 46,
    marginBottom: 10,
    gap: 10
  },
  input: { flex: 1, fontSize: 13.5, color: COLORS.text },
  dealerNote: {
    fontSize: 11.5,
    color: COLORS.tealDark,
    marginBottom: 10,
    marginTop: 2
  },
  primaryAuthBtn: {
    backgroundColor: COLORS.navy,
    borderRadius: 14,
    paddingVertical: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6
  }
});
