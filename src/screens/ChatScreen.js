import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography, spacing, radius } from '../theme/colors';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';

const ChatScreen = ({ route, navigation }) => {
  const { match } = route.params;
  const { user } = useAuth();
  const { fetchMessages, sendMessage, readMatch } = useApp();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  useEffect(() => {
    loadMessages();
    readMatch(match.petId);
  }, [match.petId]);

  const loadMessages = async () => {
    const msgs = await fetchMessages(match.petId);
    setMessages(msgs);
  };

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setText('');
    try {
      const msg = await sendMessage(match.petId, trimmed);
      setMessages((prev) => [...prev, msg]);
      // Reload after a delay to get the auto-reply
      setTimeout(loadMessages, 2000);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    listRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(scrollToBottom, 100);
    }
  }, [messages]);

  const renderMessage = useCallback(
    ({ item, index }) => {
      const isOwn = item.senderId === user?.id;
      const prevItem = messages[index - 1];
      const isFirstInGroup = !prevItem || prevItem.senderId !== item.senderId;

      return (
        <View
          style={[
            styles.messageWrapper,
            isOwn ? styles.messageWrapperOwn : styles.messageWrapperOther,
          ]}
        >
          {!isOwn && isFirstInGroup && (
            <Image
              source={{ uri: match.pet.photos[0] }}
              style={styles.messagePetAvatar}
            />
          )}
          {!isOwn && !isFirstInGroup && <View style={styles.avatarSpacer} />}
          <View
            style={[
              styles.messageBubble,
              isOwn ? styles.messageBubbleOwn : styles.messageBubbleOther,
            ]}
          >
            <Text style={[styles.messageText, isOwn && styles.messageTextOwn]}>
              {item.text}
            </Text>
          </View>
        </View>
      );
    },
    [user?.id, messages, match.pet.photos]
  );

  const renderHeader = () => (
    <View style={styles.chatHeader}>
      <Text style={styles.chatHeaderEmoji}>💬</Text>
      <Text style={styles.chatHeaderTitle}>You matched with {match.pet.name}!</Text>
      <Text style={styles.chatHeaderSubtitle}>
        Say hello to {match.pet.ownerName} and ask about {match.pet.name}.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.headerPetInfo}
          onPress={() => navigation.navigate('PetProfileFromMatch', { pet: match.pet })}
          activeOpacity={0.8}
        >
          <Image source={{ uri: match.pet.photos[0] }} style={styles.headerAvatar} />
          <View>
            <Text style={styles.headerPetName}>{match.pet.name}</Text>
            <Text style={styles.headerOwnerName}>with {match.pet.ownerName}</Text>
          </View>
        </TouchableOpacity>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={scrollToBottom}
        />

        {/* Input */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder={`Message about ${match.pet.name}...`}
            placeholderTextColor={colors.textMuted}
            multiline
            maxLength={500}
            onSubmitEditing={handleSend}
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!text.trim() || sending) && styles.sendBtnDisabled]}
            onPress={handleSend}
            disabled={!text.trim() || sending}
            activeOpacity={0.8}
          >
            <Text style={styles.sendIcon}>↑</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 28,
    color: colors.textPrimary,
    fontWeight: '300',
    marginTop: -2,
  },
  headerPetInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.border,
  },
  headerPetName: {
    fontSize: typography.base,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  headerOwnerName: {
    fontSize: typography.xs,
    color: colors.textSecondary,
  },
  messageList: {
    padding: spacing.base,
    paddingBottom: spacing.sm,
  },
  chatHeader: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.base,
    marginBottom: spacing.base,
  },
  chatHeaderEmoji: { fontSize: 40, marginBottom: spacing.sm },
  chatHeaderTitle: {
    fontSize: typography.base,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  chatHeaderSubtitle: {
    fontSize: typography.sm,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  messageWrapper: {
    flexDirection: 'row',
    marginBottom: spacing.xs,
    alignItems: 'flex-end',
  },
  messageWrapperOwn: {
    justifyContent: 'flex-end',
  },
  messageWrapperOther: {
    justifyContent: 'flex-start',
  },
  messagePetAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
    marginRight: spacing.xs,
    backgroundColor: colors.border,
  },
  avatarSpacer: {
    width: 28 + spacing.xs,
  },
  messageBubble: {
    maxWidth: '72%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
  },
  messageBubbleOwn: {
    backgroundColor: colors.primary,
    borderBottomRightRadius: 4,
  },
  messageBubbleOther: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 4,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
    elevation: 1,
  },
  messageText: {
    fontSize: typography.base,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  messageTextOwn: {
    color: colors.white,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: spacing.xs,
  },
  input: {
    flex: 1,
    minHeight: 42,
    maxHeight: 120,
    backgroundColor: colors.background,
    borderRadius: 21,
    paddingHorizontal: spacing.base,
    paddingTop: Platform.OS === 'ios' ? 11 : 8,
    paddingBottom: 8,
    fontSize: typography.base,
    color: colors.textPrimary,
    borderWidth: 1.5,
    borderColor: colors.border,
  },
  sendBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  sendBtnDisabled: {
    backgroundColor: colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  sendIcon: {
    fontSize: 18,
    color: colors.white,
    fontWeight: '700',
  },
});
