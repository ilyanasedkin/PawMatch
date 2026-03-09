import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { colors, typography, spacing, radius } from '../theme/colors';
import { SPECIES } from '../data/mockPets';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const CARD_HEIGHT = SCREEN_HEIGHT * 0.58;

const SwipeCard = ({ pet, onPress }) => {
  const speciesInfo = SPECIES.find((s) => s.id === pet.species);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={0.97}
    >
      <ImageBackground
        source={{ uri: pet.photos[0] }}
        style={styles.image}
        imageStyle={styles.imageStyle}
        resizeMode="cover"
      >
        {/* Gradient overlay */}
        <View style={styles.gradient} />

        {/* Top badges */}
        <View style={styles.topRow}>
          <View style={styles.speciesBadge}>
            <Text style={styles.speciesEmoji}>{speciesInfo?.emoji || '🐾'}</Text>
            <Text style={styles.speciesLabel}>{speciesInfo?.label || 'Pet'}</Text>
          </View>
          {pet.photos.length > 1 && (
            <View style={styles.photoBadge}>
              <Text style={styles.photoBadgeText}>📷 {pet.photos.length}</Text>
            </View>
          )}
        </View>

        {/* Bottom info */}
        <View style={styles.infoContainer}>
          <View style={styles.nameRow}>
            <Text style={styles.name}>{pet.name}</Text>
            <Text style={styles.age}>
              {pet.age} {pet.ageUnit}
            </Text>
          </View>
          <Text style={styles.breed}>{pet.breed}</Text>
          <Text style={styles.tagline} numberOfLines={1}>
            {pet.tagline}
          </Text>

          <View style={styles.metaRow}>
            <View style={styles.metaChip}>
              <Text style={styles.metaText}>📍 {pet.location}</Text>
            </View>
            {pet.vaccinated && (
              <View style={[styles.metaChip, styles.healthChip]}>
                <Text style={styles.metaText}>💉 Vaccinated</Text>
              </View>
            )}
            {pet.goodWithKids && (
              <View style={[styles.metaChip, styles.healthChip]}>
                <Text style={styles.metaText}>👶 Kid-friendly</Text>
              </View>
            )}
          </View>
        </View>
      </ImageBackground>
    </TouchableOpacity>
  );
};

export default SwipeCard;

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.border,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  image: {
    flex: 1,
    justifyContent: 'space-between',
  },
  imageStyle: {
    borderRadius: radius.xl,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: radius.xl,
    backgroundColor: 'transparent',
    // Simulated gradient: dark at bottom, transparent at top
    background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: spacing.base,
    paddingTop: spacing.base,
  },
  speciesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 4,
  },
  speciesEmoji: { fontSize: 14 },
  speciesLabel: {
    fontSize: typography.xs,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  photoBadge: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  photoBadgeText: { fontSize: typography.xs, color: colors.white, fontWeight: '600' },
  infoContainer: {
    padding: spacing.base,
    paddingBottom: spacing.lg,
    backgroundColor: 'transparent',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 3,
  },
  name: {
    fontSize: typography['2xl'],
    fontWeight: '800',
    color: colors.white,
    marginRight: spacing.sm,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  age: {
    fontSize: typography.base,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  breed: {
    fontSize: typography.sm,
    color: 'rgba(255,255,255,0.75)',
    marginBottom: spacing.xs,
    fontWeight: '500',
  },
  tagline: {
    fontSize: typography.sm,
    color: 'rgba(255,255,255,0.9)',
    marginBottom: spacing.sm,
    fontStyle: 'italic',
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  metaChip: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  healthChip: {
    backgroundColor: 'rgba(72,187,120,0.3)',
  },
  metaText: {
    fontSize: typography.xs,
    color: colors.white,
    fontWeight: '600',
  },
});
