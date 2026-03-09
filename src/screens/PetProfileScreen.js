import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { HealthBadges } from '../components/Badge';
import { SPECIES } from '../data/mockPets';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const PHOTO_HEIGHT = SCREEN_WIDTH * 1.1;

const PetProfileScreen = ({ route, navigation }) => {
  const { pet } = route.params;
  const { likePet, passPet, likedPetIds } = useApp();
  const [activePhoto, setActivePhoto] = useState(0);

  const isLiked = likedPetIds.includes(pet.id);
  const speciesInfo = SPECIES.find((s) => s.id === pet.species);

  const handleLike = async () => {
    await likePet(pet);
    navigation.goBack();
  };

  const handlePass = async () => {
    await passPet(pet.id);
    navigation.goBack();
  };

  const handleReport = () => {
    Alert.alert(
      'Report Listing',
      'Why are you reporting this listing?',
      [
        { text: 'Spam or misleading', onPress: () => Alert.alert('Thank you', 'Your report has been submitted.') },
        { text: 'Inappropriate content', onPress: () => Alert.alert('Thank you', 'Your report has been submitted.') },
        { text: 'Suspected scam', onPress: () => Alert.alert('Thank you', 'Your report has been submitted.') },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const InfoRow = ({ label, value }) => (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Photo gallery */}
        <View style={styles.photoSection}>
          <FlatList
            data={pet.photos}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(e) => {
              const idx = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
              setActivePhoto(idx);
            }}
            renderItem={({ item }) => (
              <Image
                source={{ uri: item }}
                style={styles.photo}
                resizeMode="cover"
              />
            )}
            keyExtractor={(_, i) => String(i)}
          />

          {/* Back button */}
          <SafeAreaView style={styles.topOverlay} edges={['top']}>
            <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
              <Text style={styles.backIcon}>‹</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.reportBtn} onPress={handleReport}>
              <Text style={styles.reportIcon}>⚑</Text>
            </TouchableOpacity>
          </SafeAreaView>

          {/* Photo dots */}
          {pet.photos.length > 1 && (
            <View style={styles.photoDots}>
              {pet.photos.map((_, i) => (
                <View
                  key={i}
                  style={[styles.photoDot, i === activePhoto && styles.photoDotActive]}
                />
              ))}
            </View>
          )}
        </View>

        {/* Details */}
        <View style={styles.detailsSection}>
          {/* Name + Species */}
          <View style={styles.nameSection}>
            <View style={styles.nameRow}>
              <Text style={styles.petName}>{pet.name}</Text>
              <Text style={styles.speciesEmoji}>{speciesInfo?.emoji || '🐾'}</Text>
            </View>
            <Text style={styles.breedAge}>
              {pet.breed} · {pet.age} {pet.ageUnit} · {pet.sex}
            </Text>
            <View style={styles.locationRow}>
              <Text style={styles.locationText}>📍 {pet.location}</Text>
              <Text style={styles.ownerText}>Posted by {pet.ownerName}</Text>
            </View>
          </View>

          {/* Tagline */}
          <View style={styles.taglineBox}>
            <Text style={styles.taglineText}>"{pet.tagline}"</Text>
          </View>

          {/* Health & Traits */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Health & Traits</Text>
            <HealthBadges pet={pet} />
          </View>

          {/* Details grid */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Details</Text>
            <View style={styles.infoGrid}>
              <InfoRow label="Species" value={`${speciesInfo?.emoji} ${speciesInfo?.label}`} />
              <InfoRow label="Breed" value={pet.breed} />
              <InfoRow label="Age" value={`${pet.age} ${pet.ageUnit}`} />
              <InfoRow label="Sex" value={pet.sex} />
              <InfoRow label="Size" value={pet.size} />
            </View>
          </View>

          {/* Personality */}
          {pet.personalityTags?.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Personality</Text>
              <View style={styles.tagsRow}>
                {pet.personalityTags.map((tag) => (
                  <View key={tag} style={styles.tag}>
                    <Text style={styles.tagText}>{tag}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Story */}
          {pet.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About {pet.name}</Text>
              <Text style={styles.description}>{pet.description}</Text>
            </View>
          )}

          {/* Bottom padding for action buttons */}
          <View style={{ height: 110 }} />
        </View>
      </ScrollView>

      {/* Floating action buttons */}
      <View style={styles.actionsContainer}>
        <SafeAreaView edges={['bottom']} style={styles.actionsInner}>
          {isLiked ? (
            <View style={styles.alreadyLikedBox}>
              <Text style={styles.alreadyLikedText}>❤️ You've already liked {pet.name}!</Text>
            </View>
          ) : (
            <View style={styles.actionsRow}>
              <TouchableOpacity
                style={[styles.actionBtn, styles.passActionBtn]}
                onPress={handlePass}
                activeOpacity={0.85}
              >
                <Text style={styles.passActionText}>✕ Pass</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionBtn, styles.likeActionBtn]}
                onPress={handleLike}
                activeOpacity={0.85}
              >
                <Text style={styles.likeActionText}>♥ Like</Text>
              </TouchableOpacity>
            </View>
          )}
        </SafeAreaView>
      </View>
    </View>
  );
};

export default PetProfileScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  photoSection: {
    width: SCREEN_WIDTH,
    height: PHOTO_HEIGHT,
    backgroundColor: colors.border,
  },
  photo: {
    width: SCREEN_WIDTH,
    height: PHOTO_HEIGHT,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingTop: spacing.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  backIcon: {
    fontSize: 28,
    color: colors.textPrimary,
    fontWeight: '300',
    marginTop: -2,
  },
  reportBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  reportIcon: { fontSize: 18 },
  photoDots: {
    position: 'absolute',
    bottom: spacing.base,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  photoDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  photoDotActive: {
    backgroundColor: colors.white,
    width: 18,
  },
  detailsSection: {
    backgroundColor: colors.white,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    marginTop: -radius.xl,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.base,
  },
  nameSection: { marginBottom: spacing.base },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  petName: {
    fontSize: typography['3xl'],
    fontWeight: '800',
    color: colors.textPrimary,
    letterSpacing: -0.5,
  },
  speciesEmoji: { fontSize: 28 },
  breedAge: {
    fontSize: typography.base,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  locationText: { fontSize: typography.sm, color: colors.textSecondary, fontWeight: '500' },
  ownerText: {
    fontSize: typography.sm,
    color: colors.textLight,
  },
  taglineBox: {
    backgroundColor: '#FFF5F5',
    borderRadius: radius.md,
    padding: spacing.base,
    marginBottom: spacing.xl,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
  },
  taglineText: {
    fontSize: typography.base,
    color: colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 22,
  },
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    fontSize: typography.base,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  infoGrid: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    fontSize: typography.base,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  infoValue: {
    fontSize: typography.base,
    color: colors.textPrimary,
    fontWeight: '600',
  },
  tagsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tag: {
    backgroundColor: colors.background,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  description: {
    fontSize: typography.base,
    color: colors.textSecondary,
    lineHeight: 24,
  },
  actionsContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 8,
  },
  actionsInner: {
    paddingHorizontal: spacing.base,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: spacing.base,
    borderRadius: radius.full,
    alignItems: 'center',
  },
  passActionBtn: {
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  passActionText: {
    fontSize: typography.base,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  likeActionBtn: {
    backgroundColor: colors.primary,
    flex: 2,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  likeActionText: {
    fontSize: typography.base,
    fontWeight: '700',
    color: colors.white,
  },
  alreadyLikedBox: {
    backgroundColor: '#FFF5F5',
    borderRadius: radius.full,
    padding: spacing.base,
    alignItems: 'center',
  },
  alreadyLikedText: {
    fontSize: typography.base,
    color: colors.primary,
    fontWeight: '600',
  },
});
