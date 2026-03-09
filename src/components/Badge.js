import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors, typography, spacing, radius } from '../theme/colors';

const BADGE_VARIANTS = {
  vaccinated: { emoji: '💉', label: 'Vaccinated', bg: colors.successLight, text: '#276749' },
  neutered: { emoji: '✂️', label: 'Neutered', bg: colors.infoLight, text: '#2C5282' },
  microchipped: { emoji: '🔖', label: 'Microchipped', bg: '#EBF4FF', text: '#2B6CB0' },
  goodWithKids: { emoji: '👶', label: 'Good with kids', bg: '#FEFCE8', text: '#92400E' },
  goodWithPets: { emoji: '🐾', label: 'Good with pets', bg: '#FDF2F8', text: '#702459' },
  active: { emoji: '🟢', label: 'Active', bg: colors.successLight, text: '#276749' },
  rehomed: { emoji: '🏠', label: 'Rehomed', bg: colors.infoLight, text: '#2C5282' },
  draft: { emoji: '📝', label: 'Draft', bg: '#F7FAFC', text: colors.textSecondary },
};

const Badge = ({ type, small, style }) => {
  const variant = BADGE_VARIANTS[type];
  if (!variant) return null;

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: variant.bg },
        small && styles.badgeSmall,
        style,
      ]}
    >
      <Text style={[styles.emoji, small && styles.emojiSmall]}>{variant.emoji}</Text>
      <Text style={[styles.label, { color: variant.text }, small && styles.labelSmall]}>
        {variant.label}
      </Text>
    </View>
  );
};

export const StatusBadge = ({ status, style }) => <Badge type={status} style={style} />;

export const HealthBadges = ({ pet, small }) => {
  const badges = [];
  if (pet.vaccinated) badges.push('vaccinated');
  if (pet.neutered) badges.push('neutered');
  if (pet.microchipped) badges.push('microchipped');
  if (pet.goodWithKids) badges.push('goodWithKids');
  if (pet.goodWithPets) badges.push('goodWithPets');

  return (
    <View style={styles.badgeRow}>
      {badges.map((b) => (
        <Badge key={b} type={b} small={small} />
      ))}
    </View>
  );
};

export default Badge;

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    gap: 4,
    alignSelf: 'flex-start',
  },
  badgeSmall: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  emoji: { fontSize: 13 },
  emojiSmall: { fontSize: 11 },
  label: {
    fontSize: typography.xs,
    fontWeight: '600',
  },
  labelSmall: { fontSize: 10 },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
