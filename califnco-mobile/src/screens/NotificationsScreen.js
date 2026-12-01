import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../theme';
import AppHeader from '../components/AppHeader';

export default function NotificationsScreen({
  user,
  orders = [],
  services = [],
  onBack,
  onTrackOrder,
  onOpenProfile
}) {
  const [filter, setFilter] = useState('all');

  const formatTime = (ts) => {
    if (!ts?.seconds) return 'Just now';
    return new Date(ts.seconds * 1000).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const orderNotifs = orders.map((o) => ({
    id: `order-${o.id}`,
    category: 'orders',
    icon: o.status === 'delivered' ? 'checkmark-circle-outline' : 'car-outline',
    iconBg: o.status === 'delivered' ? COLORS.mintLight : COLORS.cyanSoft,
    iconColor: o.status === 'delivered' ? COLORS.tealDark : COLORS.teal,
    title: `Order ${o.orderNumber || `#${o.id.slice(0, 6).toUpperCase()}`}: ${(o.status || 'placed').toUpperCase()}`,
    body: `${o.items?.map((i) => `${i.name} (x${i.quantity})`).join(', ') || 'Purifier Order'} • ₹${(o.totalAmount || 0).toLocaleString('en-IN')}`,
    time: formatTime(o.createdAt),
    action: 'View Order >'
  }));

  const serviceNotifs = services.map((s) => ({
    id: `srv-${s.id}`,
    category: 'services',
    icon: 'build-outline',
    iconBg: COLORS.blueSoft,
    iconColor: COLORS.navy,
    title: `Service Ticket: ${(s.status || 'open').toUpperCase()}`,
    body: `${s.issue || 'Technician request'} (${s.preferredSlot || 'Next Available Slot'})`,
    time: formatTime(s.createdAt),
    action: 'View Ticket >'
  }));

  const allNotifs = [...orderNotifs, ...serviceNotifs];
  const visibleNotifs =
    filter === 'all'
      ? allNotifs
      : allNotifs.filter((n) => n.category === filter);

  const latestActiveOrder = orders.find((o) => o.status !== 'delivered');

  return (
    <View style={styles.root}>
      <AppHeader
        title="Notifications"
        showBack
        onBack={onBack}
        userName={user?.name}
        onAvatarPress={onOpenProfile}
      />

      <View style={styles.filterRow}>
        {[
          { id: 'all', label: `All (${allNotifs.length})` },
          { id: 'orders', label: `Orders (${orderNotifs.length})` },
          { id: 'services', label: `Services (${serviceNotifs.length})` }
        ].map((pill) => {
          const active = filter === pill.id;
          return (
            <TouchableOpacity
              key={pill.id}
              style={[styles.pill, active && styles.pillActive]}
              onPress={() => setFilter(pill.id)}
            >
              <Text style={[styles.pillText, active && styles.pillTextActive]}>
                {pill.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {latestActiveOrder && (
          <View style={styles.dispatchCard}>
            <View style={styles.dispatchTop}>
              <View style={styles.liveBadge}>
                <Text style={styles.liveBadgeText}>
                  • {(latestActiveOrder.status || 'placed').toUpperCase()}
                </Text>
              </View>
              <Text style={styles.dispatchOrder}>
                {latestActiveOrder.orderNumber || `#${latestActiveOrder.id.slice(0, 6).toUpperCase()}`}
              </Text>
            </View>

            <Text style={styles.dispatchTitle}>
              Active Order Update
            </Text>
            <Text style={styles.dispatchSub}>
              {latestActiveOrder.items
                ?.map((i) => `${i.name} (x${i.quantity})`)
                .join(', ')}
            </Text>

            <TouchableOpacity
              style={styles.trackTechBtn}
              onPress={onTrackOrder}
            >
              <Ionicons name="navigate" size={15} color={COLORS.navy} />
              <Text style={styles.trackTechText}>Track Order</Text>
            </TouchableOpacity>
          </View>
        )}

        {visibleNotifs.length === 0 ? (
          <View style={styles.emptyCard}>
            <Ionicons
              name="notifications-off-outline"
              size={40}
              color={COLORS.textLight}
            />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
            <Text style={styles.emptySub}>
              Real-time updates for your orders and technician service requests
              will appear here.
            </Text>
          </View>
        ) : (
          visibleNotifs.map((item) => (
            <TouchableOpacity
              key={item.id}
              style={styles.notifCard}
              onPress={onTrackOrder}
            >
              <View
                style={[styles.notifIcon, { backgroundColor: item.iconBg }]}
              >
                <Ionicons name={item.icon} size={18} color={item.iconColor} />
              </View>

              <View style={{ flex: 1 }}>
                <Text style={styles.notifTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <Text style={styles.notifBody}>{item.body}</Text>
                <View style={styles.notifFooter}>
                  <Text style={styles.notifTime}>{item.time}</Text>
                  <Text style={styles.notifAction}>{item.action}</Text>
                </View>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.white,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSoft
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 18,
    backgroundColor: COLORS.bg,
    borderWidth: 1,
    borderColor: COLORS.border
  },
  pillActive: { backgroundColor: COLORS.navy, borderColor: COLORS.navy },
  pillText: { fontSize: 11.5, fontWeight: '600', color: COLORS.textSecondary },
  pillTextActive: { color: COLORS.white, fontWeight: '700' },
  scrollContent: { padding: 14, paddingBottom: 40 },
  dispatchCard: {
    backgroundColor: COLORS.navy,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16
  },
  dispatchTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  liveBadge: {
    backgroundColor: 'rgba(92, 225, 230, 0.18)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 10
  },
  liveBadgeText: { fontSize: 10, fontWeight: '800', color: COLORS.cyanBright },
  dispatchOrder: { fontSize: 11.5, color: '#CBD5E1', fontWeight: '600' },
  dispatchTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 6
  },
  dispatchSub: { fontSize: 12, color: '#CBD5E1', lineHeight: 18, marginBottom: 14 },
  trackTechBtn: {
    backgroundColor: COLORS.cyanBright,
    borderRadius: 12,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6
  },
  trackTechText: { fontSize: 13.5, fontWeight: '800', color: COLORS.navy },
  emptyCard: {
    backgroundColor: COLORS.white,
    borderRadius: 18,
    padding: 28,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 12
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
  notifCard: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 10,
    gap: 12
  },
  notifIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center'
  },
  notifTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.text },
  notifBody: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
    marginTop: 4
  },
  notifFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8
  },
  notifTime: { fontSize: 11, color: COLORS.textMuted },
  notifAction: { fontSize: 11.5, fontWeight: '700', color: COLORS.teal }
});
