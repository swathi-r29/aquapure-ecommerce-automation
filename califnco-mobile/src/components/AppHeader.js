import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, useTheme } from '../theme';

export default function AppHeader({
  title = 'Home',
  showBack = false,
  onBack,
  showBell = false,
  onBellPress,
  showWishlist = false,
  onWishlistPress,
  wishlistCount = 0,
  onAvatarPress,
  userName = 'Sarah'
}) {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const topPad = Math.max(
    insets.top,
    Platform.OS === 'android' ? StatusBar.currentHeight || 28 : 16
  );

  const initials = (userName || 'S')
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: topPad + 6,
          backgroundColor: colors.card,
          borderBottomColor: colors.border
        }
      ]}
    >
      <View style={styles.leftRow}>
        {showBack && (
          <TouchableOpacity onPress={onBack} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={22} color={colors.text} />
          </TouchableOpacity>
        )}
        <View
          style={[
            styles.logoBadge,
            { backgroundColor: colors.cyanSoft, borderColor: colors.border }
          ]}
        >
          <Ionicons name="water" size={16} color={colors.teal} />
        </View>
        <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
          {title}
        </Text>
      </View>

      <View style={styles.rightRow}>
        {showWishlist && (
          <TouchableOpacity style={styles.bellBtn} onPress={onWishlistPress}>
            <Ionicons name="heart-outline" size={22} color={colors.text} />
            {wishlistCount > 0 && <View style={styles.bellDot} />}
          </TouchableOpacity>
        )}
        {showBell && (
          <TouchableOpacity style={styles.bellBtn} onPress={onBellPress}>
            <Ionicons
              name="notifications-outline"
              size={22}
              color={colors.text}
            />
            <View style={styles.bellDot} />
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.avatar} onPress={onAvatarPress}>
          <Text style={styles.avatarText}>{initials}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft
  },
  leftRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 10
  },
  backBtn: {
    marginRight: 10,
    padding: 4
  },
  logoBadge: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: COLORS.cyanSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    flexShrink: 1
  },
  rightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12
  },
  bellBtn: {
    position: 'relative',
    padding: 4
  },
  bellDot: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.teal,
    borderWidth: 1.5,
    borderColor: COLORS.white
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.navy,
    alignItems: 'center',
    justifyContent: 'center'
  },
  avatarText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700'
  }
});
