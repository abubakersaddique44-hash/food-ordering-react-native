import React, { useMemo, useState } from 'react';
import {
  Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar,
  StyleSheet, Text, TextInput, View
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';

const COLORS = {
  orange: '#F36B35', orangeLight: '#FFF0E8', ink: '#202124',
  muted: '#858585', line: '#F0EFED', cream: '#FFF8F1',
  white: '#FFFFFF', green: '#27845B', dark: '#252525'
};

const FOODS = [
  { id: '1', name: 'Classic Beef Burger', category: 'Burgers', price: 850, rating: 4.8, time: '20-25 min', tag: 'Best seller', emoji: '🍔', color: '#FFE3CE', description: 'Juicy grilled beef patty with cheddar cheese, fresh lettuce, tomato and our signature house sauce.', restaurant: 'Burger House' },
  { id: '2', name: 'Pepperoni Pizza', category: 'Pizza', price: 1450, rating: 4.9, time: '25-30 min', tag: 'Popular', emoji: '🍕', color: '#FFE9C8', description: 'Stone-baked pizza topped with mozzarella, pepperoni and a rich tomato sauce.', restaurant: 'Pizza Corner' },
  { id: '3', name: 'Crispy Chicken Wrap', category: 'Chicken', price: 690, rating: 4.7, time: '15-20 min', tag: 'New', emoji: '🌯', color: '#E5F0D8', description: 'Golden crispy chicken, crunchy salad and creamy garlic dressing in a soft tortilla.', restaurant: 'The Wrap Spot' },
  { id: '4', name: 'Creamy Alfredo Pasta', category: 'Pasta', price: 980, rating: 4.6, time: '20-25 min', tag: '', emoji: '🍝', color: '#F5E7D7', description: 'Penne pasta tossed in a silky parmesan cream sauce with herbs.', restaurant: 'Pasta Avenue' },
  { id: '5', name: 'Loaded French Fries', category: 'Snacks', price: 450, rating: 4.5, time: '10-15 min', tag: '', emoji: '🍟', color: '#FFF0C8', description: 'Crispy golden fries loaded with cheese sauce and a sprinkle of herbs.', restaurant: 'Snack Lab' },
  { id: '6', name: 'Chocolate Milkshake', category: 'Drinks', price: 520, rating: 4.8, time: '5-10 min', tag: '', emoji: '🥤', color: '#EADCF2', description: 'Thick chocolate milkshake blended with creamy vanilla ice cream.', restaurant: 'Shake Studio' }
];
const CATEGORIES = [
  { name: 'All', emoji: '✨' }, { name: 'Burgers', emoji: '🍔' },
  { name: 'Pizza', emoji: '🍕' }, { name: 'Chicken', emoji: '🍗' },
  { name: 'Pasta', emoji: '🍝' }, { name: 'Snacks', emoji: '🍟' },
  { name: 'Drinks', emoji: '🥤' }
];
const money = (n) => 'Rs. ' + Number(n).toLocaleString('en-PK');

function FoodCard({ food, onPress, onAdd }) {
  return (
    <Pressable style={styles.foodCard} onPress={() => onPress(food)}>
      <View style={[styles.foodArt, { backgroundColor: food.color }]}>
        <Text style={styles.foodEmoji}>{food.emoji}</Text>
        {!!food.tag && <View style={styles.tag}><Text style={styles.tagText}>{food.tag}</Text></View>}
        <Pressable style={styles.quickAdd} onPress={(e) => { e.stopPropagation?.(); onAdd(food); }}>
          <Text style={styles.quickAddText}>＋</Text>
        </Pressable>
      </View>
      <View style={styles.foodInfo}>
        <Text style={styles.foodName} numberOfLines={1}>{food.name}</Text>
        <Text style={styles.foodRestaurant}>{food.restaurant} · {food.time}</Text>
        <View style={styles.foodBottom}>
          <Text style={styles.foodPrice}>{money(food.price)}</Text>
          <Text style={styles.rating}>★ {food.rating}</Text>
        </View>
      </View>
    </Pressable>
  );
}

export default function App() {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({});
  const [activeTab, setActiveTab] = useState('Home');
  const [selectedFood, setSelectedFood] = useState(null);
  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [orders, setOrders] = useState([]);
  const [address, setAddress] = useState('House 24, Main Boulevard, Lahore');
  const [customerName, setCustomerName] = useState('');
  const [payment, setPayment] = useState('Cash on Delivery');

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const cartCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal > 0 ? 120 : 0;
  const total = subtotal + delivery;

  const visibleFoods = FOODS.filter((food) =>
    (category === 'All' || food.category === category) &&
    (food.name.toLowerCase().includes(search.toLowerCase()) ||
     food.restaurant.toLowerCase().includes(search.toLowerCase()))
  );

  const addToCart = (food) => {
    setCart((old) => ({
      ...old,
      [food.id]: old[food.id] ? { ...old[food.id], qty: old[food.id].qty + 1 } : { ...food, qty: 1 }
    }));
  };
  const changeQty = (id, delta) => {
    setCart((old) => {
      const next = { ...old };
      if (!next[id]) return old;
      const qty = next[id].qty + delta;
      if (qty <= 0) delete next[id];
      else next[id] = { ...next[id], qty };
      return next;
    });
  };
  const clearCart = () => {
    Alert.alert('Clear cart?', 'Remove all items from your cart?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Clear cart', style: 'destructive', onPress: () => setCart({}) }
    ]);
  };

  const placeOrder = () => {
    if (!cartCount) return;
    if (!customerName.trim()) {
      Alert.alert('Name required', 'Please enter your name before placing the order.');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Delivery address required', 'Please enter your delivery address.');
      return;
    }
    const order = {
      id: 'BB' + Date.now().toString().slice(-7),
      items: cartItems,
      total,
      customerName: customerName.trim(),
      date: new Date().toLocaleString(),
      status: 'Confirmed',
      address: address.trim(),
      payment
    };
    setOrders((old) => [order, ...old]);
    setCart({});
    setCheckoutVisible(false);
    setActiveTab('Orders');
    Alert.alert('Order placed! 🎉', 'Your order ' + order.id + ' has been confirmed.');
  };

  const renderHome = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.locationRow}>
        <View>
          <Text style={styles.eyebrow}>DELIVERING TO</Text>
          <Text style={styles.location}>⌖  Lahore, Pakistan  ▾</Text>
        </View>
        <View style={styles.avatar}><Text style={styles.avatarText}>B</Text></View>
      </View>
      <View style={styles.greeting}>
        <Text style={styles.greetingTitle}>Hungry? <Text style={{ color: COLORS.orange }}>We've got you.</Text></Text>
        <Text style={styles.greetingSub}>Discover delicious food near you.</Text>
      </View>
      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput autoCapitalize="none" autoCorrect={false} returnKeyType="search" value={search} onChangeText={setSearch} placeholder="Search food or restaurants..." placeholderTextColor="#A5A5A5" style={styles.searchInput} />
        {!!search && <Pressable onPress={() => setSearch('')}><Text style={styles.clearSearch}>✕</Text></Pressable>}
      </View>
      <View style={styles.banner}>
        <View style={styles.bannerCopy}>
          <Text style={styles.bannerPill}>BITEBOX SPECIAL</Text>
          <Text style={styles.bannerTitle}>Good food.{ '\n' }Good mood.</Text>
          <Text style={styles.bannerSub}>Your first order deserves a treat!</Text>
          <Pressable style={styles.bannerButton} onPress={() => { setCategory("All"); setSearch(""); }}><Text style={styles.bannerButtonText}>Explore menu  →</Text></Pressable>
        </View>
        <Text style={styles.bannerEmoji}>🍔</Text>
        <View style={styles.bannerCircle} />
      </View>
      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle}>Explore categories</Text>
        <Text style={styles.sectionHint}>Find your craving</Text>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryList}>
        {CATEGORIES.map((item) => (
          <Pressable key={item.name} onPress={() => setCategory(item.name)} style={[styles.categoryItem, category === item.name && styles.categorySelected]}>
            <Text style={styles.categoryEmoji}>{item.emoji}</Text>
            <Text style={[styles.categoryName, category === item.name && styles.categoryNameSelected]}>{item.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.sectionHeading}>
        <View><Text style={styles.sectionTitle}>{search ? 'Search results' : 'Popular right now'}</Text><Text style={styles.sectionHint}>{visibleFoods.length} delicious options for you</Text></View>
        <Text style={styles.seeAll} onPress={() => { setCategory('All'); setSearch(''); }}>See all</Text>
      </View>
      <View style={styles.foodGrid}>
        {visibleFoods.map((food) => <FoodCard key={food.id} food={food} onPress={setSelectedFood} onAdd={addToCart} />)}
      </View>
      {visibleFoods.length === 0 && <View style={styles.emptyState}><Text style={styles.emptyEmoji}>🍽️</Text><Text style={styles.emptyTitle}>No dishes found</Text><Text style={styles.emptyText}>Try another search or category.</Text><Pressable style={styles.primaryButton} onPress={() => { setCategory("All"); setSearch(""); }}><Text style={styles.primaryButtonText}>Clear filters</Text></Pressable></View>}
      <View style={styles.bottomSpace} />
    </ScrollView>
  );

  const renderCart = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.pageContent}>
      <Text style={styles.pageTitle}>My Cart 🛒</Text>
      <Text style={styles.pageSubtitle}>{cartCount} item(s) in your basket</Text>
      {cartItems.length === 0 ? (
        <View style={styles.emptyState}><Text style={styles.emptyEmoji}>🛍️</Text><Text style={styles.emptyTitle}>Your cart is empty</Text><Text style={styles.emptyText}>Add something delicious from the home screen.</Text><Pressable style={styles.primaryButton} onPress={() => setActiveTab('Home')}><Text style={styles.primaryButtonText}>Explore food</Text></Pressable></View>
      ) : (
        <>
          {cartItems.map((item) => (
            <View key={item.id} style={styles.cartRow}>
              <View style={[styles.cartFoodArt, { backgroundColor: item.color }]}><Text style={{ fontSize: 34 }}>{item.emoji}</Text></View>
              <View style={styles.cartDetails}><Text style={styles.cartFoodName}>{item.name}</Text><Text style={styles.foodRestaurant}>{item.restaurant}</Text><Text style={styles.foodPrice}>{money(item.price)}</Text></View>
              <View style={styles.qtyControl}><Pressable onPress={() => changeQty(item.id, -1)} style={styles.qtyButton}><Text style={styles.qtyButtonText}>−</Text></Pressable><Text style={styles.qtyNumber}>{item.qty}</Text><Pressable onPress={() => changeQty(item.id, 1)} style={styles.qtyButton}><Text style={styles.qtyButtonText}>＋</Text></Pressable></View>
            </View>
          ))}
          <View style={styles.summaryCard}>
            <View style={styles.summaryHeader}><Text style={styles.summaryTitle}>Order summary</Text><Pressable onPress={clearCart}><Text style={styles.clearCartText}>Clear cart</Text></Pressable></View>
            <SummaryRow label="Subtotal" value={money(subtotal)} />
            <SummaryRow label="Delivery fee" value={money(delivery)} />
            <View style={styles.summaryDivider} />
            <SummaryRow label="Total" value={money(total)} bold />
          </View>
          <Pressable style={styles.primaryButton} onPress={() => setCheckoutVisible(true)}><Text style={styles.primaryButtonText}>Proceed to checkout  →</Text></Pressable>
        </>
      )}
    </ScrollView>
  );

  const renderOrders = () => (
    <ScrollView contentContainerStyle={styles.pageContent}>
      <Text style={styles.pageTitle}>Your Orders 📦</Text>
      <Text style={styles.pageSubtitle}>All your delicious moments in one place.</Text>
      {orders.length === 0 ? <View style={styles.emptyState}><Text style={styles.emptyEmoji}>🧾</Text><Text style={styles.emptyTitle}>No orders yet</Text><Text style={styles.emptyText}>Your placed orders will appear here.</Text><Pressable style={styles.primaryButton} onPress={() => setActiveTab('Home')}><Text style={styles.primaryButtonText}>Order something tasty</Text></Pressable></View> :
        orders.map((order) => (
          <View key={order.id} style={styles.orderCard}>
            <View style={styles.orderTop}><Text style={styles.orderId}>Order #{order.id}</Text><Text style={styles.statusPill}>{order.status}</Text></View>
            <Text style={styles.orderDate}>{order.date}</Text>
            <Text style={styles.orderDate}>Customer: {order.customerName}</Text>
            <Text style={styles.orderDate}>Delivery to: {order.address}</Text>
            <Text style={styles.orderDate}>Items: {order.items.reduce((sum, item) => sum + item.qty, 0)}</Text>
            <Text style={styles.orderItems}>{order.items.map((i) => i.name + ' × ' + i.qty).join(', ')}</Text>
            <View style={styles.summaryDivider} />
            <View style={styles.orderBottom}><Text style={styles.foodPrice}>{money(order.total)}</Text><Text style={styles.orderPayment}>{order.payment}</Text></View>
          </View>
        ))
      }
    </ScrollView>
  );

  const saveProfile = () => {
    if (!customerName.trim()) {
      Alert.alert('Name required', 'Please enter your name before saving your profile.');
      return;
    }
    if (!address.trim()) {
      Alert.alert('Address required', 'Please enter your delivery address before saving.');
      return;
    }
    Alert.alert('Profile saved', 'Your details are updated for this session.');
  };

  const renderProfile = () => (
    <ScrollView contentContainerStyle={styles.pageContent}>
      <Text style={styles.pageTitle}>My Profile 👤</Text>
      <View style={styles.profileHero}><View style={styles.profileAvatar}><Text style={{ fontSize: 34 }}>🙂</Text></View><Text style={styles.profileName}>{customerName || 'Welcome to BiteBox'}</Text><Text style={styles.profileCaption}>Your food, your way.</Text></View>
      <View style={styles.profileCard}>
        <Text style={styles.inputLabel}>Your name</Text><TextInput autoCapitalize="words" value={customerName} onChangeText={setCustomerName} placeholder="Enter your name" style={styles.formInput} />
        <Text style={styles.inputLabel}>Delivery address</Text><TextInput value={address} onChangeText={setAddress} placeholder="Enter your address" style={[styles.formInput, { minHeight: 76 }]} multiline />
        <Pressable style={styles.primaryButton} onPress={saveProfile}><Text style={styles.primaryButtonText}>Save details</Text></Pressable>
      </View>
      <Text style={styles.profileFoot}>BiteBox · Made for food lovers ❤️</Text>
    </ScrollView>
  );

  return (
    <View style={styles.app}>
      <ExpoStatusBar style="dark" />
      <View style={styles.header}>
        <View style={styles.brandMark}><Text style={styles.brandMarkText}>b.</Text></View>
        <View style={styles.brandTextWrap}><Text style={styles.brandName}>bitebox</Text><Text style={styles.brandTagline}>FOOD, MADE HAPPY</Text></View>
        <Pressable style={styles.headerCart} onPress={() => setActiveTab('Cart')}><Text style={styles.headerCartIcon}>🛒</Text>{cartCount > 0 && <View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{cartCount}</Text></View>}</Pressable>
      </View>
      <View style={styles.main}>
        {activeTab === 'Home' && renderHome()}
        {activeTab === 'Cart' && renderCart()}
        {activeTab === 'Orders' && renderOrders()}
        {activeTab === 'Profile' && renderProfile()}
      </View>
      <View style={styles.tabBar}>
        {[
          { name: 'Home', icon: '⌂' }, { name: 'Cart', icon: '🛒' },
          { name: 'Orders', icon: '▤' }, { name: 'Profile', icon: '♙' }
        ].map((tab) => (
          <Pressable key={tab.name} onPress={() => setActiveTab(tab.name)} style={styles.tabItem}>
            <Text style={[styles.tabIcon, activeTab === tab.name && styles.tabIconActive]}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, activeTab === tab.name && styles.tabLabelActive]}>{tab.name}</Text>
            {activeTab === tab.name && <View style={styles.tabDot} />}
          </Pressable>
        ))}
      </View>

      <Modal visible={!!selectedFood} animationType="slide" transparent onRequestClose={() => setSelectedFood(null)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.detailSheet}>
            <ScrollView showsVerticalScrollIndicator={false}>
            <Pressable style={styles.modalClose} onPress={() => setSelectedFood(null)}><Text style={styles.modalCloseText}>✕</Text></Pressable>
            {selectedFood && <>
              <View style={[styles.detailArt, { backgroundColor: selectedFood.color }]}><Text style={styles.detailEmoji}>{selectedFood.emoji}</Text></View>
              <Text style={styles.detailName}>{selectedFood.name}</Text>
              <Text style={styles.detailMeta}>★ {selectedFood.rating}   ·   {selectedFood.time}   ·   {selectedFood.restaurant}</Text>
              <Text style={styles.detailDescription}>{selectedFood.description}</Text>
              <View style={styles.detailFooter}><Text style={styles.detailPrice}>{money(selectedFood.price)}</Text><Pressable style={styles.addButton} onPress={() => { addToCart(selectedFood); setSelectedFood(null); }}><Text style={styles.primaryButtonText}>Add to cart  ＋</Text></Pressable></View>
            </>}
            </ScrollView>
          </View>
        </View>
      </Modal>

      <Modal visible={checkoutVisible} animationType="slide" transparent onRequestClose={() => setCheckoutVisible(false)}>
        <View style={styles.modalBackdrop}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardAvoider}>
          <View style={styles.checkoutSheet}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
            <View style={styles.sheetHandle} />
            <View style={styles.checkoutHeading}><Text style={styles.pageTitle}>Checkout</Text><Pressable onPress={() => setCheckoutVisible(false)}><Text style={styles.modalCloseText}>✕</Text></Pressable></View>
            <Text style={styles.inputLabel}>Customer name</Text>
            <TextInput autoCapitalize="words" value={customerName} onChangeText={setCustomerName} style={styles.formInput} placeholder="Enter your name" />
            <Text style={styles.inputLabel}>Delivery address</Text>
            <TextInput value={address} onChangeText={setAddress} style={styles.formInput} multiline />
            <Text style={styles.inputLabel}>Payment method</Text>
            {['Cash on Delivery', 'Card on Delivery'].map((method) => <Pressable key={method} onPress={() => setPayment(method)} style={styles.paymentOption}><Text style={styles.paymentRadio}>{payment === method ? '🔘' : '⚪'}</Text><Text style={styles.paymentText}>{method}</Text></Pressable>)}
            <View style={styles.summaryCard}><SummaryRow label="Subtotal" value={money(subtotal)} /><SummaryRow label="Delivery fee" value={money(delivery)} /><View style={styles.summaryDivider} /><SummaryRow label="Total to pay" value={money(total)} bold /></View>
            <Pressable style={styles.primaryButton} onPress={placeOrder}><Text style={styles.primaryButtonText}>Place order · {money(total)}</Text></Pressable>
            <Text style={styles.secureNote}>🔒 Your order details stay on this device in this demo.</Text>
            </ScrollView>
          </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

function SummaryRow({ label, value, bold }) {
  return <View style={styles.summaryRow}><Text style={[styles.summaryLabel, bold && styles.summaryBold]}>{label}</Text><Text style={[styles.summaryValue, bold && styles.summaryBold]}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  app: { flex: 1, backgroundColor: COLORS.cream, paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight || 0 : 0 },
  header: { height: 66, paddingHorizontal: 22, flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.cream },
  brandMark: { width: 39, height: 39, borderRadius: 13, backgroundColor: COLORS.orange, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: COLORS.white, fontSize: 24, fontWeight: '900', fontStyle: 'italic' },
  brandTextWrap: { marginLeft: 10 },
  brandName: { color: COLORS.ink, fontSize: 20, fontWeight: '900', letterSpacing: -0.7 },
  brandTagline: { color: COLORS.muted, fontSize: 8, fontWeight: '800', letterSpacing: 1.6, marginTop: -2 },
  headerCart: { marginLeft: 'auto', width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center' },
  headerCartIcon: { fontSize: 19 },
  cartBadge: { position: 'absolute', right: -3, top: -4, backgroundColor: COLORS.orange, borderRadius: 9, minWidth: 18, height: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  cartBadgeText: { color: COLORS.white, fontSize: 10, fontWeight: '800' },
  main: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 22 },
  locationRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  eyebrow: { color: COLORS.muted, fontSize: 9, fontWeight: '800', letterSpacing: 1.4 },
  location: { color: COLORS.ink, fontSize: 13, fontWeight: '800', marginTop: 4 },
  avatar: { width: 40, height: 40, borderRadius: 14, backgroundColor: '#FBE0D1', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.orange, fontWeight: '900', fontSize: 17 },
  greeting: { marginTop: 23 },
  greetingTitle: { color: COLORS.ink, fontSize: 26, fontWeight: '900', letterSpacing: -1 },
  greetingSub: { color: COLORS.muted, fontSize: 12, marginTop: 5 },
  searchBox: { height: 48, backgroundColor: COLORS.white, borderRadius: 15, marginTop: 18, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#F2EFEC' },
  searchIcon: { fontSize: 25, color: COLORS.orange, marginRight: 9 },
  searchInput: { flex: 1, color: COLORS.ink, fontSize: 12 },
  clearSearch: { color: COLORS.muted, padding: 5 },
  banner: { height: 158, backgroundColor: COLORS.orange, borderRadius: 21, marginTop: 20, padding: 17, overflow: 'hidden', flexDirection: 'row' },
  bannerCopy: { zIndex: 2 },
  bannerPill: { color: '#FFE5D8', fontSize: 8, fontWeight: '900', letterSpacing: 1.5 },
  bannerTitle: { color: COLORS.white, fontSize: 25, fontWeight: '900', lineHeight: 27, marginTop: 7, letterSpacing: -0.5 },
  bannerSub: { color: '#FFF0E8', fontSize: 9, marginTop: 6 },
  bannerButton: { backgroundColor: COLORS.white, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 9, alignSelf: 'flex-start', marginTop: 9 },
  bannerButtonText: { color: COLORS.orange, fontSize: 9, fontWeight: '900' },
  bannerEmoji: { fontSize: 91, position: 'absolute', right: 10, bottom: 8, zIndex: 2 },
  bannerCircle: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: '#F98A5F', right: -18, top: 23 },
  sectionHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 23, marginBottom: 12 },
  sectionTitle: { color: COLORS.ink, fontSize: 16, fontWeight: '900', letterSpacing: -0.3 },
  sectionHint: { color: COLORS.muted, fontSize: 10, marginTop: 3 },
  categoryList: { paddingBottom: 2, gap: 9 },
  categoryItem: { width: 66, height: 78, borderRadius: 15, backgroundColor: COLORS.white, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#F1EFEC' },
  categorySelected: { backgroundColor: COLORS.orangeLight, borderColor: COLORS.orange },
  categoryEmoji: { fontSize: 23, marginBottom: 5 },
  categoryName: { color: COLORS.muted, fontSize: 9, fontWeight: '700' },
  categoryNameSelected: { color: COLORS.orange, fontWeight: '900' },
  seeAll: { color: COLORS.orange, fontSize: 10, fontWeight: '900' },
  foodGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 13 },
  foodCard: { width: '48.2%', backgroundColor: COLORS.white, borderRadius: 17, overflow: 'hidden', borderWidth: 1, borderColor: '#F1EFEC' },
  foodArt: { height: 112, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  foodEmoji: { fontSize: 61 },
  tag: { position: 'absolute', top: 9, left: 8, backgroundColor: COLORS.white, borderRadius: 6, paddingHorizontal: 7, paddingVertical: 4 },
  tagText: { color: COLORS.orange, fontSize: 8, fontWeight: '900' },
  quickAdd: { position: 'absolute', right: 8, bottom: 8, width: 27, height: 27, borderRadius: 9, backgroundColor: COLORS.orange, alignItems: 'center', justifyContent: 'center' },
  quickAddText: { color: COLORS.white, fontSize: 19, fontWeight: '700', marginTop: -2 },
  foodInfo: { padding: 10 },
  foodName: { color: COLORS.ink, fontSize: 11, fontWeight: '900' },
  foodRestaurant: { color: COLORS.muted, fontSize: 8, marginTop: 4 },
  foodBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 9 },
  foodPrice: { color: COLORS.ink, fontSize: 11, fontWeight: '900' },
  rating: { color: '#C28B22', fontSize: 9, fontWeight: '900' },
  bottomSpace: { height: 10 },
  tabBar: { height: 66, backgroundColor: COLORS.white, flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', borderTopWidth: 1, borderTopColor: COLORS.line, paddingBottom: 5 },
  tabItem: { alignItems: 'center', justifyContent: 'center', minWidth: 55, height: 56 },
  tabIcon: { color: '#A6A6A6', fontSize: 20, height: 25 },
  tabIconActive: { color: COLORS.orange, fontWeight: '900' },
  tabLabel: { color: '#A6A6A6', fontSize: 9, fontWeight: '700', marginTop: 1 },
  tabLabelActive: { color: COLORS.orange, fontWeight: '900' },
  tabDot: { width: 4, height: 4, borderRadius: 2, backgroundColor: COLORS.orange, marginTop: 3 },
  pageContent: { padding: 21, paddingBottom: 35 },
  pageTitle: { color: COLORS.ink, fontSize: 24, fontWeight: '900', letterSpacing: -0.8 },
  pageSubtitle: { color: COLORS.muted, fontSize: 11, marginTop: 5, marginBottom: 21 },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingVertical: 65, paddingHorizontal: 25 },
  emptyEmoji: { fontSize: 54, marginBottom: 15 },
  emptyTitle: { color: COLORS.ink, fontSize: 17, fontWeight: '900' },
  emptyText: { color: COLORS.muted, fontSize: 11, textAlign: 'center', marginTop: 7, lineHeight: 18, marginBottom: 19 },
  primaryButton: { backgroundColor: COLORS.orange, borderRadius: 14, minHeight: 49, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18, marginTop: 14 },
  primaryButtonText: { color: COLORS.white, fontSize: 12, fontWeight: '900' },
  cartRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 16, padding: 11, marginBottom: 11, borderWidth: 1, borderColor: COLORS.line },
  cartFoodArt: { width: 64, height: 64, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  cartDetails: { flex: 1, marginLeft: 11 },
  cartFoodName: { color: COLORS.ink, fontSize: 11, fontWeight: '900' },
  qtyControl: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  qtyButton: { width: 25, height: 25, borderRadius: 8, backgroundColor: COLORS.orangeLight, alignItems: 'center', justifyContent: 'center' },
  qtyButtonText: { color: COLORS.orange, fontWeight: '900', fontSize: 15 },
  qtyNumber: { color: COLORS.ink, fontSize: 11, fontWeight: '900' },
  summaryCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 16, marginTop: 10, borderWidth: 1, borderColor: COLORS.line },
  summaryTitle: { color: COLORS.ink, fontSize: 14, fontWeight: '900', marginBottom: 13 },
  summaryHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  clearCartText: { color: COLORS.orange, fontSize: 10, fontWeight: '900' },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 6 },
  summaryLabel: { color: COLORS.muted, fontSize: 11 },
  summaryValue: { color: COLORS.ink, fontSize: 11, fontWeight: '700' },
  summaryBold: { color: COLORS.ink, fontWeight: '900', fontSize: 13 },
  summaryDivider: { height: 1, backgroundColor: COLORS.line, marginVertical: 9 },
  orderCard: { backgroundColor: COLORS.white, borderRadius: 16, padding: 15, marginBottom: 12, borderWidth: 1, borderColor: COLORS.line },
  orderTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderId: { color: COLORS.ink, fontSize: 12, fontWeight: '900' },
  statusPill: { color: COLORS.green, backgroundColor: '#E7F5ED', borderRadius: 8, paddingHorizontal: 9, paddingVertical: 5, fontSize: 9, fontWeight: '900' },
  orderDate: { color: COLORS.muted, fontSize: 9, marginTop: 7 },
  orderItems: { color: COLORS.ink, fontSize: 10, lineHeight: 17, marginTop: 12 },
  orderBottom: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  orderPayment: { color: COLORS.muted, fontSize: 9 },
  profileHero: { alignItems: 'center', paddingVertical: 25 },
  profileAvatar: { width: 75, height: 75, borderRadius: 25, backgroundColor: COLORS.orangeLight, alignItems: 'center', justifyContent: 'center' },
  profileName: { color: COLORS.ink, fontSize: 17, fontWeight: '900', marginTop: 12 },
  profileCaption: { color: COLORS.muted, fontSize: 10, marginTop: 4 },
  profileCard: { backgroundColor: COLORS.white, borderRadius: 17, padding: 16, borderWidth: 1, borderColor: COLORS.line },
  inputLabel: { color: COLORS.ink, fontSize: 10, fontWeight: '900', marginTop: 12, marginBottom: 7 },
  formInput: { backgroundColor: '#FAF9F7', borderWidth: 1, borderColor: COLORS.line, borderRadius: 11, padding: 12, fontSize: 11, color: COLORS.ink, minHeight: 44, textAlignVertical: 'top' },
  profileFoot: { color: COLORS.muted, textAlign: 'center', fontSize: 9, marginTop: 23 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(20,18,16,0.48)', justifyContent: 'flex-end' },
  detailSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 20, paddingBottom: 32, maxHeight: '90%' },
  modalClose: { alignSelf: 'flex-end', width: 30, height: 30, borderRadius: 10, backgroundColor: '#F5F3F1', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  modalCloseText: { color: COLORS.ink, fontSize: 15, fontWeight: '700' },
  detailArt: { height: 180, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  detailEmoji: { fontSize: 100 },
  detailName: { color: COLORS.ink, fontSize: 22, fontWeight: '900', marginTop: 17 },
  detailMeta: { color: '#B18439', fontSize: 10, marginTop: 7, fontWeight: '800' },
  detailDescription: { color: COLORS.muted, fontSize: 12, lineHeight: 20, marginTop: 13 },
  detailFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 21 },
  detailPrice: { color: COLORS.ink, fontSize: 18, fontWeight: '900' },
  addButton: { backgroundColor: COLORS.orange, borderRadius: 13, paddingHorizontal: 17, paddingVertical: 14 },
  checkoutSheet: { backgroundColor: COLORS.white, borderTopLeftRadius: 25, borderTopRightRadius: 25, padding: 21, paddingBottom: 30, maxHeight: '90%' },
  keyboardAvoider: { width: '100%', justifyContent: 'flex-end' },
  sheetHandle: { width: 42, height: 4, borderRadius: 3, backgroundColor: '#E4E1DE', alignSelf: 'center', marginBottom: 15 },
  checkoutHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 9 },
  paymentOption: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  paymentRadio: { fontSize: 15, marginRight: 10 },
  paymentText: { color: COLORS.ink, fontSize: 11, fontWeight: '700' },
  secureNote: { color: COLORS.muted, textAlign: 'center', fontSize: 9, marginTop: 11 }
});