import React, { useCallback } from 'react';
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

const MatchesScreen = ({ navigation }) => {
  const { matches } = useApp();

  const sortedMatches = [...matches].sort((a, b) => {
    const aTime = a.lastMessageAt || a.matchedAt;
    const bTime = b.lastMessageAt || b.matchedAt;
    return new Date(bTime) - new Date(aTime);
  });

  const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const renderMatch = useCallback(
    ({ item }) => (
      <TouchableOpacity
        style={styles.matchItem}
        onPress={() => navigation.navigate('Chat', { match: item })}
        activeOpacity={0.75}
      >
        <View style={styles.avatarWrapper}>
          <Image
            source={{ uri: item.pet.photos[0] }}
            style={styles.avatar}
            resizeMode="cover"
          />
          {item.unread && <View style={styles.unreadDot} />}
        </View>

        <View style={styles.matchInfo}>
          <View style={styles.matchTopRow}>
            <Text style={[styles.petNameText, item.unread && styles.petNameUnread]}>
              {item.pet.name}
            </Text>
            <Text style={styles.timeText}>
              {formatTime(item.lastMessageAt || item.matchedAt)}
            </Text>
          </View>
          <Text style={styles.ownerText}>{item.pet.ownerName} · {item.pet.location}</Text>
          {item.lastMessage ? (
            <Text
              style={[styles.lastMessage, item.unread && styles.lastMessageUnread]}
              numberOfLines={1}
            >
              {item.lastMessage}
            </Text>
          ) : (
            <Text style={styles.newMatchText}>🎉 New match! Say hello</Text>
          )}
        </View>
      </TouchableOpacity>
    ),
    [navigation]
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyEmoji}>💬</Text>
      <Text style={styles.emptyTitle}>No matches yet</Text>
      <Text style={styles.emptySubtitle}>
        Start swiping to connect with pets waiting for a new home!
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
        <Text style={styles.headerTitle}>Matches & Inbox</Text>
        <View style={styles.headerRight}>
          {matches.filter((m) => m.unread).length > 0 && (
            <View style={styles.headerBadge}>
              <Text style={styles.headerBadgeText}>
                {matches.filter((m) => m.unread).length} new
              </Text>
            </View>
          )}
        </View>
      </View>

      <FlatList
        data={sortedMatches}
        keyExtractor={(item) => item.petId}
        renderItem={renderMatch}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={sortedMatches.length === 0 ? styles.emptyFlex : styles.listContent}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default MatchesScreen;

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
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerBadge: {
    backgroundColor: colors.primary,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  headerBadgeText: { color: colors.white, fontSize: typography.xs, fontWeight: '700' },
  listContent: { paddingBottom: spacing.xl },
  matchItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    backgroundColor: colors.white,
  },
  avatarWrapper: {
    position: 'relative',
    marginRight: spacing.md,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.border,
  },
  unreadDot: {
    position: 'absolute',
    top: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.white,
  },
  matchInfo: { flex: 1 },
  matchTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  petNameText: {
    fontSize: typography.base,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  petNameUnread: { fontWeight: '800' },
  timeText: {
    fontSize: typography.xs,
    color: colors.textLight,
  },
  ownerText: {
    fontSize: typography.xs,
    color: colors.textLight,
    marginBottom: 3,
  },
  lastMessage: {
    fontSize: typography.sm,
    color: colors.textSecondary,
  },
  lastMessageUnread: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  newMatchText: {
    fontSize: typography.sm,
    color: colors.primary,
    fontWeight: '600',
  },
  separator: {
    height: 1,
    backgroundColor: colors.borderLight,
    marginLeft: 62 + spacing.base + spacing.md,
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
    paddingVertical: spacing.md,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  discoverBtnText: { color: colors.white, fontSize: typography.base, fontWeight: '700' },
});
