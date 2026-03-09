import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Alert,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { StatusBadge } from '../components/Badge';
import { SPECIES } from '../data/mockPets';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = (SCREEN_WIDTH - spacing.base * 2 - spacing.sm) / 2;

const MyListingsScreen = ({ navigation }) => {
  const { myListings, setListingStatus, removeListing } = useApp();
  const [filter, setFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All' },
    { id: 'active', label: '🟢 Active' },
    { id: 'draft', label: '📝 Draft' },
    { id: 'rehomed', label: '🏠 Rehomed' },
  ];

  const filteredListings = filter === 'all'
    ? myListings
    : myListings.filter((l) => l.status === filter);

  const handleLongPress = (listing) => {
    const options = [];
    if (listing.status !== 'active') {
      options.push({
        text: '🟢 Mark as Active',
        onPress: () => setListingStatus(listing.id, 'active'),
      });
    }
    if (listing.status !== 'rehomed') {
      options.push({
        text: '🏠 Mark as Rehomed',
        onPress: () => setListingStatus(listing.id, 'rehomed'),
      });
    }
    if (listing.status !== 'draft') {
      options.push({
        text: '📝 Move to Draft',
        onPress: () => setListingStatus(listing.id, 'draft'),
      });
    }
    options.push({
      text: '✏️ Edit Listing',
      onPress: () => navigation.navigate('EditPet', { pet: listing }),
    });
    options.push({
      text: '🗑 Delete',
      style: 'destructive',
      onPress: () => {
        Alert.alert(
          'Delete listing?',
          `Are you sure you want to delete ${listing.name}'s listing?`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Delete', style: 'destructive', onPress: () => removeListing(listing.id) },
          ]
        );
      },
    });
    options.push({ text: 'Cancel', style: 'cancel' });
    Alert.alert(listing.name, 'Manage this listing', options);
  };

  const renderListing = ({ item }) => {
    const speciesInfo = SPECIES.find((s) => s.id === item.species);
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('EditPet', { pet: item })}
        onLongPress={() => handleLongPress(item)}
        activeOpacity={0.85}
        delayLongPress={400}
      >
        <Image
          source={{ uri: item.photos[0] }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.cardOverlay} />
        <View style={styles.cardContent}>
          <View style={styles.statusRow}>
            <StatusBadge status={item.status} />
          </View>
          <View style={styles.cardBottom}>
            <Text style={styles.cardName}>{item.name}</Text>
            <Text style={styles.cardBreed}>
              {speciesInfo?.emoji} {item.breed}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>🐾</Text>
      <Text style={styles.emptyTitle}>
        {filter === 'all' ? 'No listings yet' : `No ${filter} listings`}
      </Text>
      <Text style={styles.emptySubtitle}>
        {filter === 'all'
          ? 'Start by listing a pet looking for a new home.'
          : 'Change the filter to see other listings.'}
      </Text>
      {filter === 'all' && (
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddPet')}
          activeOpacity={0.85}
        >
          <Text style={styles.addBtnText}>+ Add a Pet</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Listings</Text>
        <TouchableOpacity
          style={styles.addIconBtn}
          onPress={() => navigation.navigate('AddPet')}
          activeOpacity={0.8}
        >
          <Text style={styles.addIconText}>+</Text>
        </TouchableOpacity>
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {filters.map((f) => (
          <TouchableOpacity
            key={f.id}
            style={[styles.filterTab, filter === f.id && styles.filterTabActive]}
            onPress={() => setFilter(f.id)}
            activeOpacity={0.8}
          >
            <Text style={[styles.filterTabText, filter === f.id && styles.filterTabTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredListings}
        keyExtractor={(item) => item.id}
        renderItem={renderListing}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={filteredListings.length === 0 ? styles.emptyFlex : styles.grid}
        ListEmptyComponent={renderEmpty}
        showsVerticalScrollIndicator={false}
      />

      {/* FAB */}
      {filteredListings.length > 0 && (
        <TouchableOpacity
          style={styles.fab}
          onPress={() => navigation.navigate('AddPet')}
          activeOpacity={0.85}
        >
          <Text style={styles.fabText}>+ Add Pet</Text>
        </TouchableOpacity>
      )}
    </SafeAreaView>
  );
};

export default MyListingsScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: typography.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  addIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addIconText: { color: colors.white, fontSize: 22, fontWeight: '400', marginTop: -2 },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.xs,
  },
  filterTab: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: radius.full,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  filterTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterTabText: { fontSize: typography.xs, color: colors.textSecondary, fontWeight: '600' },
  filterTabTextActive: { color: colors.white },
  grid: { padding: spacing.base, gap: spacing.sm },
  row: { gap: spacing.sm, marginBottom: spacing.sm },
  card: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.3,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.border,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 3,
  },
  cardImage: { width: '100%', height: '100%' },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  cardContent: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'space-between',
    padding: spacing.sm,
  },
  statusRow: { alignItems: 'flex-start' },
  cardBottom: {},
  cardName: {
    fontSize: typography.base,
    fontWeight: '800',
    color: colors.white,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  cardBreed: {
    fontSize: typography.xs,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 2,
  },
  emptyFlex: { flex: 1 },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing['3xl'],
  },
  emptyEmoji: { fontSize: 64, marginBottom: spacing.base },
  emptyTitle: {
    fontSize: typography.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  emptySubtitle: {
    fontSize: typography.base,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  addBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.base,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  addBtnText: { color: colors.white, fontSize: typography.base, fontWeight: '700' },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.base,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: { color: colors.white, fontSize: typography.base, fontWeight: '700' },
});
