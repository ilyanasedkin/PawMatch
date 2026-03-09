import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import SwipeDeck from '../components/SwipeDeck';
import SwipeCard from '../components/SwipeCard';
import FilterBar from '../components/FilterBar';
import MatchModal from '../components/MatchModal';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DECK_HEIGHT = SCREEN_HEIGHT * 0.60;

const DiscoverScreen = ({ navigation }) => {
  const { user } = useAuth();
  const {
    speciesFilter,
    setSpeciesFilter,
    getDiscoverFeed,
    likePet,
    passPet,
    pendingMatch,
    clearPendingMatch,
  } = useApp();

  const [feedKey, setFeedKey] = useState(0);
  const deckRef = useRef(null);
  const feed = getDiscoverFeed();

  const handleSwipeRight = useCallback(async (pet) => {
    await likePet(pet);
  }, [likePet]);

  const handleSwipeLeft = useCallback(async (pet) => {
    await passPet(pet.id);
  }, [passPet]);

  const handleSwipedAll = useCallback(() => {
    // All cards swiped
  }, []);

  const handleLike = () => {
    if (deckRef.current) deckRef.current('right');
    else SwipeDeck.swipeRight();
  };

  const handlePass = () => {
    if (deckRef.current) deckRef.current('left');
    else SwipeDeck.swipeLeft();
  };

  const handleSuperLike = useCallback(async () => {
    const currentPets = getDiscoverFeed();
    if (currentPets.length > 0) {
      await likePet(currentPets[0]);
      SwipeDeck.swipeRight();
    }
  }, [getDiscoverFeed, likePet]);

  const handleMatchMessage = () => {
    clearPendingMatch();
    navigation.getParent()?.navigate('MatchesTab', {
      screen: 'Chat',
      params: { match: pendingMatch },
    });
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>🐾</Text>
      <Text style={styles.emptyTitle}>You've seen them all!</Text>
      <Text style={styles.emptySubtitle}>
        Check back later for new pets looking for a home.
      </Text>
      <TouchableOpacity
        style={styles.resetBtn}
        onPress={() => setFeedKey((k) => k + 1)}
        activeOpacity={0.8}
      >
        <Text style={styles.resetBtnText}>Start Over</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Text style={styles.logoEmoji}>🐾</Text>
          <Text style={styles.logoText}>PawMatch</Text>
        </View>
        <TouchableOpacity style={styles.filterIconBtn}>
          <Text style={styles.filterIcon}>⚙️</Text>
        </TouchableOpacity>
      </View>

      {/* Filter bar */}
      <FilterBar selected={speciesFilter} onSelect={setSpeciesFilter} />

      {/* Deck */}
      <View style={styles.deckContainer} key={feedKey}>
        {feed.length > 0 ? (
          <SwipeDeck
            data={feed}
            keyExtractor={(p) => p.id}
            renderCard={(pet) => (
              <SwipeCard
                pet={pet}
                onPress={() => navigation.navigate('PetProfile', { pet })}
              />
            )}
            onSwipeRight={handleSwipeRight}
            onSwipeLeft={handleSwipeLeft}
            onSwipedAll={handleSwipedAll}
            renderEmpty={renderEmpty}
          />
        ) : (
          renderEmpty()
        )}
      </View>

      {/* Action Buttons */}
      {feed.length > 0 && (
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={[styles.actionBtn, styles.passBtn]}
            onPress={handlePass}
            activeOpacity={0.8}
          >
            <Text style={styles.passIcon}>✕</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.superLikeBtn]}
            onPress={handleSuperLike}
            activeOpacity={0.8}
          >
            <Text style={styles.superLikeIcon}>★</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionBtn, styles.likeBtn]}
            onPress={handleLike}
            activeOpacity={0.8}
          >
            <Text style={styles.likeIcon}>♥</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Match Modal */}
      <MatchModal
        visible={!!pendingMatch}
        match={pendingMatch}
        onClose={clearPendingMatch}
        onMessage={handleMatchMessage}
      />
    </SafeAreaView>
  );
};

export default DiscoverScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoEmoji: { fontSize: 22, marginRight: 6 },
  logoText: {
    fontSize: typography.xl,
    fontWeight: '800',
    color: colors.primary,
    letterSpacing: -0.5,
  },
  filterIconBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  filterIcon: { fontSize: 18 },
  deckContainer: {
    flex: 1,
    marginHorizontal: spacing.base,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: spacing.xl,
    paddingTop: spacing.sm,
    gap: spacing.base,
  },
  actionBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 50,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  passBtn: {
    width: 60,
    height: 60,
    backgroundColor: colors.white,
    shadowColor: colors.pass,
    borderWidth: 2,
    borderColor: colors.border,
  },
  superLikeBtn: {
    width: 52,
    height: 52,
    backgroundColor: colors.white,
    shadowColor: colors.superLike,
    borderWidth: 2,
    borderColor: colors.border,
  },
  likeBtn: {
    width: 68,
    height: 68,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
  },
  passIcon: {
    fontSize: 24,
    color: colors.pass,
    fontWeight: '700',
  },
  superLikeIcon: {
    fontSize: 22,
    color: colors.superLike,
    fontWeight: '700',
  },
  likeIcon: {
    fontSize: 28,
    color: colors.white,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing['2xl'],
  },
  emptyEmoji: { fontSize: 72, marginBottom: spacing.base },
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
  resetBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  resetBtnText: {
    color: colors.white,
    fontSize: typography.base,
    fontWeight: '700',
  },
});
