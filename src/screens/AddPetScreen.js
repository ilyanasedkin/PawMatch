import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Alert,
  Switch,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { colors, typography, spacing, radius } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { SPECIES, SIZE_OPTIONS, SEX_OPTIONS, PERSONALITY_TAGS } from '../data/mockPets';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TOTAL_STEPS = 5;

const AddPetScreen = ({ route, navigation }) => {
  const { addListing } = useApp();
  const { user } = useAuth();
  const editingPet = route.params?.pet;

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Form state
  const [photos, setPhotos] = useState(editingPet?.photos || []);
  const [name, setName] = useState(editingPet?.name || '');
  const [species, setSpecies] = useState(editingPet?.species || '');
  const [breed, setBreed] = useState(editingPet?.breed || '');
  const [age, setAge] = useState(editingPet?.age?.toString() || '');
  const [ageUnit, setAgeUnit] = useState(editingPet?.ageUnit || 'years');
  const [sex, setSex] = useState(editingPet?.sex || '');
  const [size, setSize] = useState(editingPet?.size || '');
  const [vaccinated, setVaccinated] = useState(editingPet?.vaccinated || false);
  const [neutered, setNeutered] = useState(editingPet?.neutered || false);
  const [microchipped, setMicrochipped] = useState(editingPet?.microchipped || false);
  const [goodWithKids, setGoodWithKids] = useState(editingPet?.goodWithKids || false);
  const [goodWithPets, setGoodWithPets] = useState(editingPet?.goodWithPets || false);
  const [selectedTags, setSelectedTags] = useState(editingPet?.personalityTags || []);
  const [description, setDescription] = useState(editingPet?.description || '');
  const [tagline, setTagline] = useState(editingPet?.tagline || '');
  const [location, setLocation] = useState(editingPet?.location || '');

  const pickPhoto = async () => {
    if (photos.length >= 5) {
      Alert.alert('Photo limit', 'You can add up to 5 photos.');
      return;
    }
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow photo access to add pet photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotos((prev) => [...prev, result.assets[0].uri]);
    }
  };

  const takePhoto = async () => {
    if (photos.length >= 5) return;
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission required', 'Allow camera access to take photos.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [3, 4],
      quality: 0.85,
    });
    if (!result.canceled && result.assets[0]) {
      setPhotos((prev) => [...prev, result.assets[0].uri]);
    }
  };

  const removePhoto = (index) => {
    setPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  const toggleTag = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const validateStep = () => {
    switch (step) {
      case 1:
        if (photos.length === 0) {
          Alert.alert('Photos required', 'Please add at least one photo of your pet.');
          return false;
        }
        return true;
      case 2:
        if (!name.trim()) { Alert.alert('', 'Please enter your pet\'s name.'); return false; }
        if (!species) { Alert.alert('', 'Please select a species.'); return false; }
        if (!age || isNaN(Number(age))) { Alert.alert('', 'Please enter a valid age.'); return false; }
        if (!sex) { Alert.alert('', 'Please select sex.'); return false; }
        if (!size) { Alert.alert('', 'Please select size.'); return false; }
        return true;
      case 4:
        if (!tagline.trim()) { Alert.alert('', 'Please add a short tagline.'); return false; }
        return true;
      case 5:
        if (!location.trim()) { Alert.alert('', 'Please enter your city.'); return false; }
        return true;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step < TOTAL_STEPS) setStep((s) => s + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep((s) => s - 1);
    else navigation.goBack();
  };

  const handleSave = async (status) => {
    if (!validateStep()) return;
    setSaving(true);
    try {
      const listing = {
        id: editingPet?.id || `pet_${Date.now()}`,
        name: name.trim(),
        species,
        breed: breed.trim() || 'Mixed',
        age: Number(age),
        ageUnit,
        sex,
        size,
        vaccinated,
        neutered,
        microchipped,
        goodWithKids,
        goodWithPets,
        personalityTags: selectedTags,
        description: description.trim(),
        tagline: tagline.trim(),
        location: location.trim(),
        photos,
        ownerName: user.name.split(' ')[0],
        ownerId: user.id,
        status,
        postedAt: editingPet?.postedAt || new Date().toISOString().split('T')[0],
      };
      await addListing(listing);
      Alert.alert(
        status === 'draft' ? 'Draft saved' : 'Published! 🎉',
        status === 'draft'
          ? `${name}'s listing has been saved as a draft.`
          : `${name} is now live and looking for a home!`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } finally {
      setSaving(false);
    }
  };

  // --- Step renderers ---

  const renderStep1 = () => (
    <View>
      <Text style={styles.stepTitle}>Add Photos</Text>
      <Text style={styles.stepSubtitle}>Clear, bright photos get 3x more interest (up to 5)</Text>

      <View style={styles.photoGrid}>
        {photos.map((uri, i) => (
          <View key={i} style={styles.photoThumb}>
            <Image source={{ uri }} style={styles.thumbImage} />
            {i === 0 && <View style={styles.mainBadge}><Text style={styles.mainBadgeText}>Main</Text></View>}
            <TouchableOpacity style={styles.removePhotoBtn} onPress={() => removePhoto(i)}>
              <Text style={styles.removePhotoText}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
        {photos.length < 5 && (
          <TouchableOpacity style={styles.addPhotoBtn} onPress={pickPhoto} activeOpacity={0.8}>
            <Text style={styles.addPhotoIcon}>+</Text>
            <Text style={styles.addPhotoText}>Add Photo</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.photoActions}>
        <TouchableOpacity style={styles.photoActionBtn} onPress={takePhoto} activeOpacity={0.8}>
          <Text style={styles.photoActionText}>📷 Take Photo</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.photoActionBtn} onPress={pickPhoto} activeOpacity={0.8}>
          <Text style={styles.photoActionText}>🖼 Choose from Library</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View>
      <Text style={styles.stepTitle}>Basic Information</Text>
      <Text style={styles.stepSubtitle}>Tell us about your pet</Text>

      <FieldGroup label="Pet's Name *">
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="e.g. Luna, Buddy, Mango"
          placeholderTextColor={colors.textMuted}
        />
      </FieldGroup>

      <FieldGroup label="Species *">
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            {SPECIES.filter((s) => s.id !== 'all').map((s) => (
              <TouchableOpacity
                key={s.id}
                style={[styles.chip, species === s.id && styles.chipActive]}
                onPress={() => setSpecies(s.id)}
                activeOpacity={0.8}
              >
                <Text style={styles.chipEmoji}>{s.emoji}</Text>
                <Text style={[styles.chipLabel, species === s.id && styles.chipLabelActive]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </FieldGroup>

      <FieldGroup label="Breed">
        <TextInput
          style={styles.input}
          value={breed}
          onChangeText={setBreed}
          placeholder="e.g. Golden Retriever, Domestic Shorthair"
          placeholderTextColor={colors.textMuted}
        />
      </FieldGroup>

      <FieldGroup label="Age *">
        <View style={styles.ageRow}>
          <TextInput
            style={[styles.input, styles.ageInput]}
            value={age}
            onChangeText={setAge}
            placeholder="e.g. 2"
            placeholderTextColor={colors.textMuted}
            keyboardType="numeric"
          />
          <View style={styles.ageUnitRow}>
            {['weeks', 'months', 'years'].map((u) => (
              <TouchableOpacity
                key={u}
                style={[styles.chip, ageUnit === u && styles.chipActive]}
                onPress={() => setAgeUnit(u)}
                activeOpacity={0.8}
              >
                <Text style={[styles.chipLabel, ageUnit === u && styles.chipLabelActive]}>{u}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </FieldGroup>

      <FieldGroup label="Sex *">
        <View style={styles.chipRow}>
          {SEX_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.chip, sex === s && styles.chipActive]}
              onPress={() => setSex(s)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipLabel, sex === s && styles.chipLabelActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </FieldGroup>

      <FieldGroup label="Size *">
        <View style={styles.chipRow}>
          {SIZE_OPTIONS.map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.chip, size === s && styles.chipActive]}
              onPress={() => setSize(s)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipLabel, size === s && styles.chipLabelActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </FieldGroup>
    </View>
  );

  const renderStep3 = () => (
    <View>
      <Text style={styles.stepTitle}>Health Information</Text>
      <Text style={styles.stepSubtitle}>Be honest — this helps adopters make the right decision</Text>

      {[
        { key: 'vaccinated', label: 'Vaccinated', emoji: '💉', value: vaccinated, setter: setVaccinated },
        { key: 'neutered', label: 'Neutered / Spayed', emoji: '✂️', value: neutered, setter: setNeutered },
        { key: 'microchipped', label: 'Microchipped', emoji: '🔖', value: microchipped, setter: setMicrochipped },
        { key: 'goodWithKids', label: 'Good with children', emoji: '👶', value: goodWithKids, setter: setGoodWithKids },
        { key: 'goodWithPets', label: 'Good with other pets', emoji: '🐾', value: goodWithPets, setter: setGoodWithPets },
      ].map((item) => (
        <View key={item.key} style={styles.toggleRow}>
          <Text style={styles.toggleEmoji}>{item.emoji}</Text>
          <Text style={styles.toggleLabel}>{item.label}</Text>
          <Switch
            value={item.value}
            onValueChange={item.setter}
            trackColor={{ false: colors.border, true: colors.primary + '80' }}
            thumbColor={item.value ? colors.primary : colors.white}
            ios_backgroundColor={colors.border}
          />
        </View>
      ))}
    </View>
  );

  const renderStep4 = () => (
    <View>
      <Text style={styles.stepTitle}>Personality & Story</Text>
      <Text style={styles.stepSubtitle}>Help adopters fall in love with {name || 'your pet'}!</Text>

      <FieldGroup label="Personality Tags">
        <View style={styles.tagsGrid}>
          {PERSONALITY_TAGS.map((tag) => (
            <TouchableOpacity
              key={tag}
              style={[styles.tag, selectedTags.includes(tag) && styles.tagActive]}
              onPress={() => toggleTag(tag)}
              activeOpacity={0.8}
            >
              <Text style={[styles.tagLabel, selectedTags.includes(tag) && styles.tagLabelActive]}>
                {tag}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </FieldGroup>

      <FieldGroup label="One-line tagline *">
        <TextInput
          style={styles.input}
          value={tagline}
          onChangeText={setTagline}
          placeholder="e.g. Purr-fectly sweet and loves cuddles"
          placeholderTextColor={colors.textMuted}
          maxLength={80}
        />
        <Text style={styles.charCount}>{tagline.length}/80</Text>
      </FieldGroup>

      <FieldGroup label="Full Story">
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder={`Tell adopters everything about ${name || 'your pet'}. Personality, daily routine, what they love, what they need...`}
          placeholderTextColor={colors.textMuted}
          multiline
          numberOfLines={6}
          textAlignVertical="top"
          maxLength={1000}
        />
        <Text style={styles.charCount}>{description.length}/1000</Text>
      </FieldGroup>
    </View>
  );

  const renderStep5 = () => (
    <View>
      <Text style={styles.stepTitle}>Your Location</Text>
      <Text style={styles.stepSubtitle}>Only your city is shown — never your full address</Text>

      <FieldGroup label="City *">
        <TextInput
          style={styles.input}
          value={location}
          onChangeText={setLocation}
          placeholder="e.g. Austin, TX"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="words"
        />
      </FieldGroup>

      {/* Summary card */}
      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Ready to publish?</Text>
        {photos.length > 0 && (
          <Image source={{ uri: photos[0] }} style={styles.summaryPhoto} />
        )}
        <Text style={styles.summaryName}>{name || '—'}</Text>
        <Text style={styles.summaryBreed}>
          {breed || '—'} · {age} {ageUnit} · {sex}
        </Text>
        <Text style={styles.summaryLocation}>📍 {location || '—'}</Text>
      </View>

      {/* Save buttons */}
      <TouchableOpacity
        style={styles.draftBtn}
        onPress={() => handleSave('draft')}
        disabled={saving}
        activeOpacity={0.8}
      >
        <Text style={styles.draftBtnText}>💾 Save as Draft</Text>
      </TouchableOpacity>
    </View>
  );

  const stepContent = [renderStep1, renderStep2, renderStep3, renderStep4, renderStep5];

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.headerBack}>
          <Text style={styles.headerBackText}>{step === 1 ? 'Cancel' : '‹ Back'}</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {editingPet ? 'Edit Listing' : 'Add a Pet'}
        </Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Progress bar */}
      <View style={styles.progressBar}>
        <View style={[styles.progressFill, { width: `${(step / TOTAL_STEPS) * 100}%` }]} />
      </View>
      <Text style={styles.progressText}>Step {step} of {TOTAL_STEPS}</Text>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {stepContent[step - 1]()}
        <View style={{ height: spacing['3xl'] }} />
      </ScrollView>

      {/* Bottom actions */}
      <View style={styles.bottomActions}>
        {step < TOTAL_STEPS ? (
          <TouchableOpacity style={styles.nextBtn} onPress={handleNext} activeOpacity={0.85}>
            <Text style={styles.nextBtnText}>Continue →</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={[styles.nextBtn, saving && styles.btnDisabled]}
            onPress={() => handleSave('active')}
            disabled={saving}
            activeOpacity={0.85}
          >
            {saving ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Text style={styles.nextBtnText}>🐾 Publish Listing</Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

const FieldGroup = ({ label, children }) => (
  <View style={styles.fieldGroup}>
    <Text style={styles.fieldLabel}>{label}</Text>
    {children}
  </View>
);

export default AddPetScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerBack: { paddingVertical: spacing.xs },
  headerBackText: { color: colors.primary, fontSize: typography.base, fontWeight: '600' },
  headerTitle: { fontSize: typography.base, fontWeight: '700', color: colors.textPrimary },
  progressBar: {
    height: 4,
    backgroundColor: colors.border,
  },
  progressFill: {
    height: 4,
    backgroundColor: colors.primary,
    borderRadius: 2,
  },
  progressText: {
    fontSize: typography.xs,
    color: colors.textLight,
    textAlign: 'center',
    paddingVertical: spacing.xs,
    backgroundColor: colors.white,
  },
  scroll: {
    padding: spacing.base,
    paddingTop: spacing.xl,
  },
  stepTitle: {
    fontSize: typography['2xl'],
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    letterSpacing: -0.5,
  },
  stepSubtitle: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
    lineHeight: 20,
  },
  photoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.base,
  },
  photoThumb: {
    width: (SCREEN_WIDTH - spacing.base * 2 - spacing.sm * 2) / 3,
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    overflow: 'hidden',
    position: 'relative',
  },
  thumbImage: { width: '100%', height: '100%', borderRadius: radius.md },
  mainBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  mainBadgeText: { color: colors.white, fontSize: 9, fontWeight: '700' },
  removePhotoBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removePhotoText: { color: colors.white, fontSize: 11, fontWeight: '700' },
  addPhotoBtn: {
    width: (SCREEN_WIDTH - spacing.base * 2 - spacing.sm * 2) / 3,
    aspectRatio: 3 / 4,
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
  },
  addPhotoIcon: { fontSize: 28, color: colors.primary, marginBottom: 4 },
  addPhotoText: { fontSize: typography.xs, color: colors.textSecondary, fontWeight: '500' },
  photoActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  photoActionBtn: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  photoActionText: { fontSize: typography.sm, color: colors.textPrimary, fontWeight: '600' },
  fieldGroup: { marginBottom: spacing.xl },
  fieldLabel: {
    fontSize: typography.sm,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.sm,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    fontSize: typography.base,
    color: colors.textPrimary,
  },
  textArea: {
    minHeight: 120,
    paddingTop: spacing.md,
  },
  charCount: {
    fontSize: typography.xs,
    color: colors.textLight,
    textAlign: 'right',
    marginTop: 4,
  },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    gap: 4,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipEmoji: { fontSize: 14 },
  chipLabel: { fontSize: typography.sm, color: colors.textSecondary, fontWeight: '500' },
  chipLabelActive: { color: colors.white, fontWeight: '600' },
  ageRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  ageInput: { width: 80 },
  ageUnitRow: { flex: 1, flexDirection: 'row', gap: spacing.xs },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.base,
    marginBottom: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleEmoji: { fontSize: 22, marginRight: spacing.md },
  toggleLabel: { flex: 1, fontSize: typography.base, color: colors.textPrimary, fontWeight: '500' },
  tagsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: {
    backgroundColor: colors.white,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  tagActive: {
    backgroundColor: '#FFF5F5',
    borderColor: colors.primary,
  },
  tagLabel: { fontSize: typography.sm, color: colors.textSecondary, fontWeight: '500' },
  tagLabelActive: { color: colors.primary, fontWeight: '600' },
  summaryCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  summaryTitle: {
    fontSize: typography.base,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.md,
  },
  summaryPhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: spacing.md,
  },
  summaryName: { fontSize: typography.xl, fontWeight: '800', color: colors.textPrimary },
  summaryBreed: { fontSize: typography.sm, color: colors.textSecondary, marginTop: 2 },
  summaryLocation: { fontSize: typography.sm, color: colors.textSecondary, marginTop: 4 },
  draftBtn: {
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: radius.full,
    paddingVertical: spacing.base,
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  draftBtnText: { fontSize: typography.base, color: colors.textSecondary, fontWeight: '600' },
  bottomActions: {
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  nextBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: spacing.base,
    alignItems: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  nextBtnText: { color: colors.white, fontSize: typography.base, fontWeight: '700' },
  btnDisabled: { opacity: 0.7 },
});
