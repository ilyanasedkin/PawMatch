import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  Image,
  Animated,
  Dimensions,
} from 'react-native';
import { colors, typography, spacing, radius } from '../theme/colors';

const { width } = Dimensions.get('window');

const MatchModal = ({ visible, match, onClose, onMessage }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 5,
          tension: 60,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      scaleAnim.setValue(0);
      opacityAnim.setValue(0);
    }
  }, [visible]);

  if (!match) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <Animated.View
          style={[
            styles.container,
            { transform: [{ scale: scaleAnim }], opacity: opacityAnim },
          ]}
        >
          {/* Confetti-style emoji burst */}
          <View style={styles.confetti}>
            {['🎉', '🐾', '❤️', '✨', '🎊', '💕'].map((e, i) => (
              <Text key={i} style={[styles.confettiEmoji, { transform: [{ rotate: `${i * 60}deg` }] }]}>
                {e}
              </Text>
            ))}
          </View>

          <Text style={styles.matchTitle}>It's a Match!</Text>
          <Text style={styles.matchSubtitle}>
            You and {match.pet.ownerName} both liked each other 🐾
          </Text>

          {/* Pet image */}
          <View style={styles.petImageWrapper}>
            <Image
              source={{ uri: match.pet.photos[0] }}
              style={styles.petImage}
              resizeMode="cover"
            />
            <View style={styles.heartBadge}>
              <Text style={styles.heartEmoji}>❤️</Text>
            </View>
          </View>

          <Text style={styles.petName}>{match.pet.name}</Text>
          <Text style={styles.petBreed}>{match.pet.breed} · {match.pet.location}</Text>

          {/* Buttons */}
          <TouchableOpacity style={styles.messageBtn} onPress={onMessage} activeOpacity={0.85}>
            <Text style={styles.messageBtnText}>💬 Send a Message</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.laterBtn} onPress={onClose} activeOpacity={0.8}>
            <Text style={styles.laterBtnText}>Maybe Later</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

export default MatchModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing['2xl'],
  },
  container: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    padding: spacing['2xl'],
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 16 },
    shadowOpacity: 0.25,
    shadowRadius: 32,
    elevation: 20,
  },
  confetti: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  confettiEmoji: {
    position: 'absolute',
    fontSize: 24,
  },
  matchTitle: {
    fontSize: typography['3xl'],
    fontWeight: '800',
    color: colors.primary,
    marginBottom: spacing.xs,
    letterSpacing: -0.5,
  },
  matchSubtitle: {
    fontSize: typography.base,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  petImageWrapper: {
    position: 'relative',
    marginBottom: spacing.base,
  },
  petImage: {
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 4,
    borderColor: colors.primary,
  },
  heartBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  heartEmoji: { fontSize: 20 },
  petName: {
    fontSize: typography.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  petBreed: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    marginBottom: spacing.xl,
  },
  messageBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingVertical: spacing.base,
    paddingHorizontal: spacing['2xl'],
    width: '100%',
    alignItems: 'center',
    marginBottom: spacing.sm,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  messageBtnText: {
    color: colors.white,
    fontSize: typography.base,
    fontWeight: '700',
  },
  laterBtn: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xl,
  },
  laterBtnText: {
    color: colors.textSecondary,
    fontSize: typography.base,
    fontWeight: '500',
  },
});
