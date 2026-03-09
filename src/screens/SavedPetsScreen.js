import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { HealthBadges } from '../components/Badge';
import { SPECIES } from '../data/mockPets';

const SavedPetsScreen = ({ navigation }) => {
  const { getLikedPetDetails } = useApp();
  const savedPets = getLikedPetDetails();

  const renderPet = ({ item }) => {
    const speciesInfo = SPECIES.find((s) => s.id === item.species);
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('PetProfileFromSaved', { pet: item })}
        activeOpacity={0.85}
      >
        <Image
          source={{ uri: item.photos[0] }}
          style={styles.cardImage}
          resizeMode="cover"
        />
        <View style={styles.cardInfo}>
          <View style={styles.cardTop}>
            <Text style={styles.petName}>{item.name}</Text>
            <View style={styles.speciesBadge}>
              <Text style={styles.speciesEmoji}>{speciesInfo?.emoji}</Text>
            </View>
          </View>
          <Text style={styles.breedText}>
            {item.breed} · {item.age} {item.ageUnit}
          </Text>
          <Text style={styles.locationText}>📍 {item.location}</Text>
          <View style={styles.badgesRow}>
            <HealthBadges pet={item} small />
          </View>
          <Text style={styles.tagline} numberOfLines={1}>{item.tagline}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>❤️</Text>
      <Text style={styles.emptyTitle}>No saved pets yet</Text>
      <Text style={styles.emptySubtitle}>
        Swipe right on pets you love and they'll appear here!
      </Text>
      <TouchableOpacity
        style={styles.discoverBtn}
        onPress={() => navigation.getParent()?.navigate('DiscoverTab')}
        activeOpacity={0.85}
      >
        <Text style={styles.discoverBtnText}>Discover Pets 🐾</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Saved Pets</Text>
        <View style={styles.headerCount}>
          <Text style={styles.headerCountText}>{savedPets.length}</Text>
        </View>
      </View>

      <FlatList
        data={savedPets}
        keyExtractor={(item) => item.id}
        renderItem={renderPet}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={savedPets.length === 0 ? styles.emptyFlex : styles.listContent}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
    </SafeAreaView>
  );
};

export default SavedPetsScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.sm,
  },
  headerTitle: {
    fontSize: typography.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  headerCount: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    minWidth: 26,
    alignItems: 'center',
  },
  headerCountText: {
    color: colors.white,
    fontSize: typography.xs,
    fontWeight: '700',
  },
  listContent: { padding: spacing.base },
  card: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    overflow: 'hidden',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardImage: {
    width: 110,
    height: 130,
    backgroundColor: colors.border,
  },
  cardInfo: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3,
  },
  petName: {
    fontSize: typography.lg,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  speciesBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speciesEmoji: { fontSize: 16 },
  breedText: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    marginBottom: 3,
  },
  locationText: {
    fontSize: typography.xs,
    color: colors.textLight,
    marginBottom: spacing.xs,
  },
  badgesRow: {
    marginBottom: spacing.xs,
  },
  tagline: {
    fontSize: typography.xs,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  separator: {
    height: spacing.sm,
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
    lineHeight: 22,
    marginBottom: spacing.xl,
  },
  discoverBtn: {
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
  discoverBtnText: { color: colors.white, fontSize: typography.base, fontWeight: '700' },
});
