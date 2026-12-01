import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert
} from 'react-native';
import {
  SafeAreaProvider,
  SafeAreaView,
  useSafeAreaInsets
} from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  onSnapshot,
  addDoc,
  doc,
  updateDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from './firebase';
import { COLORS, ThemeProvider, useTheme } from './src/theme';
import {
  registerForPushNotifications,
  getFcmDeviceToken,
  sendLocalPushNotification,
  sendEmailAlert,
  sendSmsAlert
} from './src/utils/notifications';
import OnboardingScreen from './src/screens/OnboardingScreen';
import HomeScreen from './src/screens/HomeScreen';
import CategoriesScreen from './src/screens/CategoriesScreen';
import CartScreen from './src/screens/CartScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import WishlistScreen from './src/screens/WishlistScreen';
import AddressesScreen from './src/screens/AddressesScreen';
import ServiceBookingScreen from './src/screens/ServiceBookingScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import ProductDetailsScreen from './src/screens/ProductDetailsScreen';
import CheckoutScreen from './src/screens/CheckoutScreen';
import DealerRegistrationScreen from './src/screens/dealer/DealerRegistrationScreen';
import DealerApprovalScreen from './src/screens/dealer/DealerApprovalScreen';
import DealerDashboardScreen from './src/screens/dealer/DealerDashboardScreen';
import DealerCatalogScreen from './src/screens/dealer/DealerCatalogScreen';
import DealerProductDetailsScreen from './src/screens/dealer/DealerProductDetailsScreen';
import DealerCartScreen from './src/screens/dealer/DealerCartScreen';
import DealerOrdersScreen from './src/screens/dealer/DealerOrdersScreen';

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function MainApp() {
  const insets = useSafeAreaInsets();
  const { isDark, colors } = useTheme();
  const [user, setUser] = useState(null);
  const [isDealer, setIsDealer] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showAddresses, setShowAddresses] = useState(false);
  const [showDealerKyc, setShowDealerKyc] = useState(false);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState([]);
  const [amcAdded, setAmcAdded] = useState(false);
  const [couponApplied, setCouponApplied] = useState(true);
  const [dealerPaymentTerm, setDealerPaymentTerm] = useState('razorpay');
  const [wishlist, setWishlist] = useState([]);
  const [locationText, setLocationText] = useState('Bengaluru, 560001');
  const [addresses, setAddresses] = useState([
    {
      id: 'addr-default',
      label: 'Home',
      line: '42 MG Road, Indiranagar',
      cityPin: 'Bengaluru, 560038',
      phone: ''
    }
  ]);
  const [selectedAddressId, setSelectedAddressId] = useState('addr-default');

  const activeAddressObj =
    addresses.find((a) => a.id === selectedAddressId) || addresses[0];
  const deliveryAddress = activeAddressObj
    ? `${activeAddressObj.label} • ${activeAddressObj.line}, ${activeAddressObj.cityPin}`
    : 'Bengaluru, 560001';

  // Service Desk Screen
  const [serviceModalVisible, setServiceModalVisible] = useState(false);

  useEffect(() => {
    registerForPushNotifications();

    const unsubProducts = onSnapshot(
      collection(db, 'products'),
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        setProducts(items);
        setLoading(false);
      },
      (error) => {
        Alert.alert('Firestore Error', error.message);
        setLoading(false);
      }
    );

    const unsubOrders = onSnapshot(
      collection(db, 'orders'),
      (snapshot) => {
        const items = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data()
        }));
        items.sort(
          (a, b) =>
            (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0)
        );
        setOrders(items);
      },
      () => {}
    );

    const unsubServices = onSnapshot(
      collection(db, 'services'),
      (snapshot) => {
        setServices(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      () => {}
    );

    return () => {
      unsubProducts();
      unsubOrders();
      unsubServices();
    };
  }, []);

  // Live listener on current user doc for real-time Dealer Approval updates + FCM token sync
  useEffect(() => {
    if (!user?.id) return;
    getFcmDeviceToken().then((fcmToken) => {
      if (fcmToken) {
        updateDoc(doc(db, 'users', user.id), {
          fcmToken,
          fcmUpdatedAt: serverTimestamp()
        }).catch(() => {});
      }
    });
    const unsubUser = onSnapshot(doc(db, 'users', user.id), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setUser((prev) => {
          if (prev?.status === 'pending' && data.status === 'approved') {
            sendLocalPushNotification(
              'Dealer Account Approved',
              'Your B2B Wholesale Portal is now unlocked!'
            );
          }
          return { ...prev, ...data, id: snap.id };
        });
      }
    });
    return () => unsubUser();
  }, [user?.id]);

  const handleOnboardingComplete = (userInfo) => {
    setUser(userInfo);
    setIsDealer(userInfo.role === 'dealer');
    setActiveTab('home');
  };

  const toggleDealerMode = () => {
    const nextMode = !isDealer;
    setIsDealer(nextMode);
    if (nextMode) {
      setCart((prev) =>
        prev.map((item) => {
          const minQty = item.min || 1;
          return item.quantity < minQty ? { ...item, quantity: minQty } : item;
        })
      );
    }
  };

  const toggleWishlist = (id) => {
    setWishlist((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addToCart = (product, qtyToAdd) => {
    const minQty = isDealer ? product.min || 1 : 1;
    const addAmt = qtyToAdd || minQty;
    setCart((prev) => {
      const existing = prev.find((i) => i.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.id === product.id
            ? { ...i, quantity: Math.max(i.quantity + addAmt, minQty) }
            : i
        );
      }
      return [...prev, { ...product, quantity: Math.max(addAmt, minQty) }];
    });
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === id) {
            const minQty = isDealer ? item.min || 1 : 1;
            const nextQty = item.quantity + delta;
            if (delta < 0 && item.quantity <= minQty) {
              if (isDealer && minQty > 1) {
                Alert.alert(
                  'Minimum Bulk Quantity',
                  `Dealer MOQ for ${item.name} is ${minQty} pcs. Item removed from cart.`
                );
              }
              return null;
            }
            return nextQty >= minQty
              ? { ...item, quantity: nextQty }
              : { ...item, quantity: minQty };
          }
          return item;
        })
        .filter(Boolean)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  };

  const handleSaveAddress = async (addr) => {
    const exists = addresses.some((a) => a.id === addr.id);
    const nextList = exists
      ? addresses.map((a) => (a.id === addr.id ? addr : a))
      : [...addresses, addr];
    setAddresses(nextList);
    setSelectedAddressId(addr.id);
    if (user?.id) {
      try {
        await updateDoc(doc(db, 'users', user.id), { addresses: nextList });
      } catch (_) {}
    }
  };

  const handleDeleteAddress = async (id) => {
    const nextList = addresses.filter((a) => a.id !== id);
    setAddresses(nextList);
    if (selectedAddressId === id && nextList[0]) {
      setSelectedAddressId(nextList[0].id);
    }
    if (user?.id) {
      try {
        await updateDoc(doc(db, 'users', user.id), { addresses: nextList });
      } catch (_) {}
    }
  };

  const handleCompleteOrder = async (checkoutData) => {
    const getPrice = (i) => Number(isDealer ? i.who : i.ret) || 0;
    const orderPayload = {
      orderNumber: checkoutData.orderNumber,
      customerName:
        user?.name || (isDealer ? 'Apex Aqua Dealers' : 'Guest Customer'),
      customerEmail: user?.email || null,
      role: isDealer ? 'dealer' : 'customer',
      items: cart.map((i) => ({
        id: i.id,
        name: i.name,
        quantity: i.quantity,
        unitPrice: getPrice(i)
      })),
      amcIncluded: Boolean(!isDealer && amcAdded),
      totalAmount: checkoutData.totalAmount,
      discountAmount: checkoutData.discountAmount || 0,
      couponCode: checkoutData.couponCode || null,
      deliveryAddress: checkoutData.deliveryAddress,
      paymentMethod: checkoutData.paymentMethod,
      paymentStatus: checkoutData.paymentStatus,
      razorpayPaymentId: checkoutData.razorpayPaymentId,
      status: 'placed',
      createdAt: serverTimestamp()
    };

    await addDoc(collection(db, 'orders'), orderPayload);
    const orderMsg = `Your ${checkoutData.orderNumber} order of ₹${orderPayload.totalAmount.toLocaleString('en-IN')} has been confirmed.`;
    sendLocalPushNotification(`Order Confirmed (${checkoutData.orderNumber})`, orderMsg);
    sendEmailAlert({
      toEmail: user?.email,
      toName: user?.name,
      subject: `AquaPure Order Confirmed - ${checkoutData.orderNumber}`,
      message: orderMsg
    });
    sendSmsAlert({
      phone: user?.phone || activeAddressObj?.phone,
      message: `AquaPure: ${orderMsg}`
    });
    setCart([]);
    setAmcAdded(false);
  };

  const submitServiceRequest = async (payload) => {
    await addDoc(collection(db, 'services'), {
      customerName: payload.customerName,
      serviceType: payload.serviceType,
      issue: payload.issue,
      preferredSlot: payload.preferredSlot,
      deliveryAddress: payload.deliveryAddress,
      status: 'open',
      createdAt: serverTimestamp()
    });
    setServiceModalVisible(false);
    setActiveTab('orders');
    const srvMsg = `${payload.serviceType} scheduled for ${payload.preferredSlot}.`;
    sendLocalPushNotification('Technician Visit Booked', srvMsg);
    sendEmailAlert({
      toEmail: user?.email,
      toName: payload.customerName,
      subject: 'AquaPure Technician Visit Booked',
      message: srvMsg
    });
    sendSmsAlert({
      phone: user?.phone || activeAddressObj?.phone,
      message: `AquaPure Service: ${srvMsg}`
    });
    Alert.alert(
      'Technician Booked',
      'Your doorstep service request has been submitted and synced.'
    );
  };

  if (!user) {
    return (
      <>
        <StatusBar style="light" />
        <OnboardingScreen onComplete={handleOnboardingComplete} />
      </>
    );
  }

  if (serviceModalVisible) {
    return (
      <>
        <StatusBar style="dark" />
        <ServiceBookingScreen
          user={user}
          deliveryAddress={deliveryAddress}
          onOpenAddresses={() => setShowAddresses(true)}
          onSubmitService={submitServiceRequest}
          onBack={() => setServiceModalVisible(false)}
          onOpenProfile={() => {
            setServiceModalVisible(false);
            setActiveTab('profile');
          }}
        />
      </>
    );
  }

  if (showNotifications) {
    return (
      <>
        <StatusBar style="dark" />
        <NotificationsScreen
          user={user}
          orders={orders}
          services={services}
          onBack={() => setShowNotifications(false)}
          onTrackOrder={() => {
            setShowNotifications(false);
            setActiveTab('orders');
          }}
          onOpenProfile={() => {
            setShowNotifications(false);
            setActiveTab('profile');
          }}
        />
      </>
    );
  }

  if (showAddresses) {
    return (
      <>
        <StatusBar style="dark" />
        <AddressesScreen
          user={user}
          addresses={addresses}
          selectedAddressId={selectedAddressId}
          onSelectAddress={setSelectedAddressId}
          onSaveAddress={handleSaveAddress}
          onDeleteAddress={handleDeleteAddress}
          onBack={() => setShowAddresses(false)}
          onOpenProfile={() => {
            setShowAddresses(false);
            setActiveTab('profile');
          }}
        />
      </>
    );
  }

  if (showWishlist) {
    return (
      <>
        <StatusBar style="dark" />
        <WishlistScreen
          user={user}
          isDealer={isDealer}
          products={products}
          wishlist={wishlist}
          onBack={() => setShowWishlist(false)}
          onToggleWishlist={toggleWishlist}
          onAddToCart={(prod) => {
            addToCart(prod);
            Alert.alert('Added to Cart', `${prod.name} added to your bag.`);
          }}
          onSelectProduct={(prod) => {
            setShowWishlist(false);
            setSelectedProduct(prod);
          }}
          onExplore={() => {
            setShowWishlist(false);
            setActiveTab('home');
          }}
          onOpenProfile={() => {
            setShowWishlist(false);
            setActiveTab('profile');
          }}
        />
      </>
    );
  }

  if (showCheckout) {
    return (
      <>
        <StatusBar style="dark" />
        <CheckoutScreen
          user={user}
          isDealer={isDealer}
          cart={cart}
          amcAdded={amcAdded}
          onToggleAmc={() => setAmcAdded((p) => !p)}
          couponApplied={couponApplied}
          onToggleCoupon={() => setCouponApplied((p) => !p)}
          initialPaymentMethod={isDealer ? dealerPaymentTerm : 'razorpay'}
          deliveryAddress={deliveryAddress}
          onOpenAddresses={() => setShowAddresses(true)}
          onUpdateAddress={(txt) =>
            handleSaveAddress({
              id: activeAddressObj?.id || 'addr-default',
              label: activeAddressObj?.label || 'Home',
              line: txt,
              cityPin: activeAddressObj?.cityPin || '',
              phone: activeAddressObj?.phone || ''
            })
          }
          onUpdateCartQty={updateCartQty}
          onBack={() => setShowCheckout(false)}
          onCompleteOrder={handleCompleteOrder}
          onTrackOrder={() => {
            setShowCheckout(false);
            setActiveTab('orders');
          }}
          onOpenProfile={() => {
            setShowCheckout(false);
            setActiveTab('profile');
          }}
        />
      </>
    );
  }

  if (showDealerKyc) {
    return (
      <>
        <StatusBar style="dark" />
        <DealerRegistrationScreen
          user={user}
          onSubmitted={(kycData) => {
            setUser((prev) => ({ ...prev, ...kycData }));
            setShowDealerKyc(false);
          }}
          onBack={() => setShowDealerKyc(false)}
          onOpenProfile={() => {
            setShowDealerKyc(false);
            setActiveTab('profile');
          }}
        />
      </>
    );
  }

  if (isDealer && user?.status !== 'approved') {
    return (
      <>
        <StatusBar style="dark" />
        <DealerApprovalScreen
          user={user}
          onEditKyc={() => setShowDealerKyc(true)}
          onSwitchToCustomer={() => {
            setIsDealer(false);
            setActiveTab('home');
          }}
          onOpenProfile={() => {
            setIsDealer(false);
            setActiveTab('profile');
          }}
        />
      </>
    );
  }

  if (selectedProduct) {
    if (isDealer) {
      return (
        <>
          <StatusBar style="dark" />
          <DealerProductDetailsScreen
            product={selectedProduct}
            user={user}
            onBack={() => setSelectedProduct(null)}
            onAddToCart={(prod, qty) => {
              addToCart(prod, qty);
              Alert.alert('Added to Bulk Cart', `${prod.name} (x${qty}) added.`);
            }}
            onOpenProfile={() => {
              setSelectedProduct(null);
              setActiveTab('profile');
            }}
          />
        </>
      );
    }
    return (
      <>
        <StatusBar style="dark" />
        <ProductDetailsScreen
          product={selectedProduct}
          user={user}
          isDealer={isDealer}
          isWishlisted={wishlist.includes(selectedProduct.id)}
          onToggleWishlist={toggleWishlist}
          onBack={() => setSelectedProduct(null)}
          onAddToCart={(prod, qty) => {
            addToCart(prod, qty);
            Alert.alert('Added to Cart', `${prod.name} (x${qty}) added.`);
          }}
          onBuyNow={(prod, qty) => {
            addToCart(prod, qty);
            setSelectedProduct(null);
            setShowCheckout(true);
          }}
          onOpenProfile={() => {
            setSelectedProduct(null);
            setActiveTab('profile');
          }}
        />
      </>
    );
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />

      <View style={styles.content}>
        {activeTab === 'home' &&
          (isDealer ? (
            <DealerDashboardScreen
              user={user}
              products={products}
              orders={orders}
              onOpenCatalog={() => setActiveTab('categories')}
              onOpenCart={() => setActiveTab('cart')}
              onOpenOrders={() => setActiveTab('orders')}
              onOpenKyc={() => setShowDealerKyc(true)}
              onSelectProduct={setSelectedProduct}
              onAddToCart={(prod, qty) => addToCart(prod, qty)}
              onBellPress={() => setShowNotifications(true)}
              onOpenProfile={() => setActiveTab('profile')}
            />
          ) : (
            <HomeScreen
              user={user}
              isDealer={isDealer}
              products={products}
              loading={loading}
              cart={cart}
              wishlist={wishlist}
              locationText={locationText}
              onUpdateLocation={setLocationText}
              onToggleWishlist={toggleWishlist}
              onAddToCart={(prod) => addToCart(prod)}
              onUpdateCartQty={updateCartQty}
              onSelectProduct={setSelectedProduct}
              onOpenServiceModal={() => setServiceModalVisible(true)}
              onBellPress={() => setShowNotifications(true)}
              onOpenCategories={() => setActiveTab('categories')}
              onOpenProfile={() => setActiveTab('profile')}
              onOpenWishlist={() => setShowWishlist(true)}
              onToggleDealer={toggleDealerMode}
            />
          ))}

        {activeTab === 'categories' &&
          (isDealer ? (
            <DealerCatalogScreen
              user={user}
              products={products}
              cart={cart}
              onSelectProduct={setSelectedProduct}
              onAddToCart={(prod, qty) => addToCart(prod, qty)}
              onUpdateCartQty={updateCartQty}
              onOpenCart={() => setActiveTab('cart')}
              onBellPress={() => setShowNotifications(true)}
              onOpenProfile={() => setActiveTab('profile')}
            />
          ) : (
            <CategoriesScreen
              user={user}
              isDealer={isDealer}
              products={products}
              onSelectProduct={setSelectedProduct}
              onAddToCart={(prod) => addToCart(prod)}
              onOpenProfile={() => setActiveTab('profile')}
            />
          ))}

        {activeTab === 'cart' &&
          (isDealer ? (
            <DealerCartScreen
              user={user}
              cart={cart}
              deliveryAddress={deliveryAddress}
              paymentTerm={dealerPaymentTerm}
              onChangePaymentTerm={setDealerPaymentTerm}
              onOpenAddresses={() => setShowAddresses(true)}
              onUpdateCartQty={updateCartQty}
              onRemoveItem={removeFromCart}
              onProceedToCheckout={() => setShowCheckout(true)}
              onOpenCatalog={() => setActiveTab('categories')}
              onBellPress={() => setShowNotifications(true)}
              onOpenProfile={() => setActiveTab('profile')}
            />
          ) : (
            <CartScreen
              user={user}
              isDealer={isDealer}
              cart={cart}
              deliveryAddress={deliveryAddress}
              onOpenAddresses={() => setShowAddresses(true)}
              onUpdateAddress={(txt) =>
                handleSaveAddress({
                  id: activeAddressObj?.id || 'addr-default',
                  label: activeAddressObj?.label || 'Home',
                  line: txt,
                  cityPin: activeAddressObj?.cityPin || '',
                  phone: activeAddressObj?.phone || ''
                })
              }
              onUpdateCartQty={updateCartQty}
              onRemoveItem={removeFromCart}
              amcAdded={amcAdded}
              onToggleAmc={() => setAmcAdded((p) => !p)}
              couponApplied={couponApplied}
              onToggleCoupon={() => setCouponApplied((p) => !p)}
              onProceedToCheckout={() => setShowCheckout(true)}
              onBrowseProducts={() => setActiveTab('home')}
              onBellPress={() => setShowNotifications(true)}
              onOpenProfile={() => setActiveTab('profile')}
            />
          ))}

        {activeTab === 'orders' &&
          (isDealer ? (
            <DealerOrdersScreen
              user={user}
              orders={orders}
              onOpenKyc={() => setShowDealerKyc(true)}
              onBellPress={() => setShowNotifications(true)}
              onOpenProfile={() => setActiveTab('profile')}
            />
          ) : (
            <OrdersScreen
              user={user}
              orders={orders}
              services={services}
              onOpenServiceModal={() => setServiceModalVisible(true)}
              onBellPress={() => setShowNotifications(true)}
              onOpenProfile={() => setActiveTab('profile')}
            />
          ))}

        {activeTab === 'profile' && (
          <ProfileScreen
            user={user}
            isDealer={isDealer}
            onToggleDealer={toggleDealerMode}
            deliveryAddress={deliveryAddress}
            ordersCount={orders.length}
            servicesCount={services.length}
            wishlistCount={wishlist.length}
            onOpenOrders={() => setActiveTab('orders')}
            onOpenWishlist={() => setShowWishlist(true)}
            onOpenAddresses={() => setShowAddresses(true)}
            onOpenServiceModal={() => setServiceModalVisible(true)}
            onBellPress={() => setShowNotifications(true)}
            onSignOut={() => {
              setUser(null);
              setCart([]);
              setSelectedProduct(null);
              setShowCheckout(false);
              setShowNotifications(false);
            }}
          />
        )}
      </View>

      {/* Bottom Tab Bar */}
      <View
        style={[
          styles.tabBar,
          {
            paddingBottom: Math.max(insets.bottom, 10),
            backgroundColor: colors.card,
            borderTopColor: colors.border
          }
        ]}
      >
        {[
          {
            id: 'home',
            label: isDealer ? 'Dashboard' : 'Home',
            icon: 'home-outline',
            activeIcon: 'home'
          },
          {
            id: 'categories',
            label: 'Products',
            icon: 'grid-outline',
            activeIcon: 'grid'
          },
          {
            id: 'cart',
            label: isDealer ? 'Bulk Cart' : 'Cart',
            icon: 'cart-outline',
            activeIcon: 'cart',
            badge: cartCount
          },
          {
            id: 'orders',
            label: 'Orders',
            icon: 'receipt-outline',
            activeIcon: 'receipt'
          },
          {
            id: 'profile',
            label: 'Profile',
            icon: 'person-outline',
            activeIcon: 'person'
          }
        ].map((tab) => {
          const active = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={styles.tabItem}
              onPress={() => setActiveTab(tab.id)}
            >
              <View style={styles.tabIconWrap}>
                <Ionicons
                  name={active ? tab.activeIcon : tab.icon}
                  size={22}
                  color={active ? colors.navy : colors.textMuted}
                />
                {tab.badge > 0 && (
                  <View style={styles.tabBadge}>
                    <Text style={styles.tabBadgeText}>{tab.badge}</Text>
                  </View>
                )}
              </View>
              <Text
                style={[
                  styles.tabLabel,
                  { color: colors.textMuted },
                  active && [styles.tabLabelActive, { color: colors.navy }]
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bg },
  content: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 8,
    paddingHorizontal: 6
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabIconWrap: {
    position: 'relative',
    paddingHorizontal: 6
  },
  tabBadge: {
    position: 'absolute',
    top: -4,
    right: -2,
    backgroundColor: COLORS.tealDark,
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center'
  },
  tabBadgeText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800'
  },
  tabLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 3,
    fontWeight: '500'
  },
  tabLabelActive: {
    color: COLORS.navy,
    fontWeight: '700'
  },
  modalContainer: { flex: 1, backgroundColor: COLORS.white },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border
  },
  modalTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginBottom: 6
  },
  customerInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    marginBottom: 14,
    color: COLORS.text,
    backgroundColor: COLORS.bg
  },
  submitServiceBtn: {
    backgroundColor: COLORS.navy,
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 8
  },
  submitServiceText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700'
  }
});
