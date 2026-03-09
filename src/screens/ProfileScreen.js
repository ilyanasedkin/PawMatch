import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../theme/colors';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';

const ProfileScreen = () => {
  const { user, updateUser, switchRole, logout, isGiver } = useAuth();
  const { matches, myListings, getLikedPetDetails } = useApp();

  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(user?.name || '');

  const stats = isGiver
    ? [
        { label: 'Listed', value: myListings.length, emoji: '🐾' },
        { label: 'Active', value: myListings.filter((l) => l.status === 'active').length, emoji: '🟢' },
        { label: 'Rehomed', value: myListings.filter((l) => l.status === 'rehomed').length, emoji: '🏠' },
        { label: 'Matches', value: matches.length, emoji: '💬' },
      ]
    : [
        { label: 'Liked', value: getLikedPetDetails().length, emoji: '❤️' },
        { label: 'Matches', value: matches.length, emoji: '💬' },
        { label: 'Chats', value: matches.filter((m) => m.lastMessage).length, emoji: '🗨️' },
      ];

  const handleSaveName = async () => {
    if (!nameInput.trim()) return;
    await updateUser({ name: nameInput.trim() });
    setEditingName(false);
  };

  const handleSwitchRole = () => {
    const newRole = isGiver ? 'finder' : 'giver';
    Alert.alert(
      'Switch Role?',
      `Switch to ${newRole === 'giver' ? '🐾 Rehoming' : '🏠 Adopting'} mode?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Switch',
          onPress: async () => {
            await switchRole();
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: logout },
    ]);
  };

  const MenuItem = ({ emoji, label, onPress, rightElement, danger }) => (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.menuEmoji}>{emoji}</Text>
      <Text style={[styles.menuLabel, danger && styles.menuLabelDanger]}>{label}</Text>
      {rightElement || <Text style={styles.menuArrow}>›</Text>}
    </TouchableOpacity>
  );

  const initials = user?.name
    ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)
    : '?';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Profile</Text>
        </View>

        {/* Avatar + Name */}
        <View style={styles.avatarSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>

          {editingName ? (
            <View style={styles.nameEditRow}>
              <TextInput
                style={styles.nameInput}
                value={nameInput}
                onChangeText={setNameInput}
                autoFocus
                onBlur={handleSaveName}
                returnKeyType="done"
                onSubmitEditing={handleSaveName}
              />
              <TouchableOpacity onPress={handleSaveName} style={styles.saveNameBtn}>
                <Text style={styles.saveNameText}>Save</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <TouchableOpacity onPress={() => setEditingName(true)} style={styles.nameRow}>
              <Text style={styles.userName}>{user?.name}</Text>
              <Text style={styles.editPencil}>✏️</Text>
            </TouchableOpacity>
          )}

          <Text style={styles.userEmail}>{user?.email}</Text>

          {/* Role badge */}
          <View style={[styles.roleBadge, isGiver ? styles.roleBadgeGiver : styles.roleBadgeFinder]}>
            <Text style={styles.roleBadgeText}>
              {isGiver ? '🐾 Rehoming Mode' : '🏠 Adopting Mode'}
            </Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {stats.map((s, i) => (
            <View key={i} style={[styles.statItem, i < stats.length - 1 && styles.statItemBorder]}>
              <Text style={styles.statEmoji}>{s.emoji}</Text>
              <Text style={styles.statValue}>{s.value}</Text>
              <Text style={styles.statLabel}>{s.label}</Text>
            </View>
          ))}
        </View>

        {/* Settings sections */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account</Text>
          <View style={styles.menuCard}>
            <MenuItem
              emoji="🔄"
              label={`Switch to ${isGiver ? 'Adopting' : 'Rehoming'} mode`}
              onPress={handleSwitchRole}
            />
            <View style={styles.menuDivider} />
            <MenuItem emoji="✉️" label={user?.email || 'Email'} onPress={() => {}} />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.menuCard}>
            <View style={styles.menuItem}>
              <Text style={styles.menuEmoji}>🔔</Text>
              <Text style={styles.menuLabel}>Push Notifications</Text>
              <Switch
                value={true}
                onValueChange={() => {}}
                trackColor={{ false: colors.border, true: colors.primary + '80' }}
                thumbColor={colors.primary}
                ios_backgroundColor={colors.border}
              />
            </View>
            <View style={styles.menuDivider} />
            <View style={styles.menuItem}>
              <Text style={styles.menuEmoji}>📍</Text>
              <Text style={styles.menuLabel}>Location Services</Text>
              <Switch
                value={false}
                onValueChange={() => {}}
                trackColor={{ false: colors.border, true: colors.primary + '80' }}
                thumbColor={colors.white}
                ios_backgroundColor={colors.border}
              />
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.menuCard}>
            <MenuItem emoji="❓" label="FAQ" onPress={() => Alert.alert('FAQ', 'Coming soon!')} />
            <View style={styles.menuDivider} />
            <MenuItem
              emoji="📧"
              label="Contact Support"
              onPress={() => Alert.alert('Support', 'Email us at hello@pawmatch.app')}
            />
            <View style={styles.menuDivider} />
            <MenuItem
              emoji="⭐"
              label="Rate PawMatch"
              onPress={() => Alert.alert('Thank you!', 'Your feedback helps us improve 🐾')}
            />
            <View style={styles.menuDivider} />
            <MenuItem
              emoji="📄"
              label="Privacy Policy"
              onPress={() => Alert.alert('Privacy Policy', 'Coming soon!')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.menuCard}>
            <MenuItem
              emoji="🚪"
              label="Log out"
              onPress={handleLogout}
              danger
              rightElement={<View />}
            />
          </View>
        </View>

        <Text style={styles.version}>PawMatch v1.0.0 · Made with ❤️ for pets</Text>
        <View style={{ height: spacing['3xl'] }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: {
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
  avatarSection: {
    alignItems: 'center',
    paddingVertical: spacing['2xl'],
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarText: {
    fontSize: typography['2xl'],
    fontWeight: '800',
    color: colors.white,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  userName: {
    fontSize: typography.xl,
    fontWeight: '800',
    color: colors.textPrimary,
  },
  editPencil: { fontSize: 16 },
  nameEditRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  nameInput: {
    fontSize: typography.xl,
    fontWeight: '700',
    color: colors.textPrimary,
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
    minWidth: 150,
    paddingBottom: 2,
  },
  saveNameBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  saveNameText: { color: colors.white, fontWeight: '700', fontSize: typography.sm },
  userEmail: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  roleBadge: {
    borderRadius: radius.full,
    paddingHorizontal: spacing.base,
    paddingVertical: 6,
  },
  roleBadgeGiver: { backgroundColor: '#FFF5F5' },
  roleBadgeFinder: { backgroundColor: '#F0FFFD' },
  roleBadgeText: { fontSize: typography.sm, fontWeight: '700', color: colors.textPrimary },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    marginTop: spacing.sm,
    marginBottom: spacing.sm,
    paddingVertical: spacing.base,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statItemBorder: {
    borderRightWidth: 1,
    borderRightColor: colors.border,
  },
  statEmoji: { fontSize: 22, marginBottom: 4 },
  statValue: {
    fontSize: typography.xl,
    fontWeight: '800',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: typography.xs,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  section: { marginBottom: spacing.sm },
  sectionTitle: {
    fontSize: typography.sm,
    fontWeight: '700',
    color: colors.textSecondary,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  menuCard: {
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.base,
  },
  menuEmoji: { fontSize: 20, marginRight: spacing.md },
  menuLabel: {
    flex: 1,
    fontSize: typography.base,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  menuLabelDanger: { color: colors.danger },
  menuArrow: { fontSize: 20, color: colors.textLight },
  menuDivider: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginLeft: 20 + spacing.md + spacing.base,
  },
  version: {
    textAlign: 'center',
    fontSize: typography.xs,
    color: colors.textLight,
    paddingVertical: spacing.xl,
  },
});
