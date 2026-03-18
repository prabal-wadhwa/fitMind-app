import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sendMessageToAI } from '../../../services/chatbot';

type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
};

type ChatScreenProps = {
  onClose?: () => void;
};

const INITIAL_MESSAGE: Message = {
  id: 'welcome-message',
  text: 'Hi, I am your AI fitness coach. Ask me about workouts, recovery, hydration, nutrition, or daily routines.',
  sender: 'bot',
};

export default function ChatScreen({ onClose }: ChatScreenProps) {
  const listRef = useRef<FlatList<Message>>(null);
  const [messages, setMessages] = useState<Message[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      listRef.current?.scrollToEnd({ animated: true });
    }, 80);

    return () => clearTimeout(timer);
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();

    if (!trimmed || isSending) {
      return;
    }

    const userMessage: Message = {
      id: `${Date.now()}-user`,
      text: trimmed,
      sender: 'user',
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsSending(true);

    try {
      const reply = await sendMessageToAI(trimmed);

      const botMessage: Message = {
        id: `${Date.now()}-bot`,
        text: reply,
        sender: 'bot',
      };

      setMessages(prev => [...prev, botMessage]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardWrap}>
        <View style={styles.heroCard}>
          <View style={styles.heroGlowTop} />
          <View style={styles.heroGlowBottom} />
          <View style={styles.heroHeader}>
            <View style={styles.heroCopy}>
              <Text style={styles.eyebrow}>AI chat</Text>
              <Text style={styles.title}>Wellness Coach</Text>
              <Text style={styles.subtitle}>
                Ask for quick training advice, motivation, or habit ideas.
              </Text>
            </View>

            {onClose ? (
              <Pressable
                onPress={onClose}
                style={({ pressed }) => [
                  styles.closeButton,
                  pressed && styles.pressedState,
                ]}>
                <Text style={styles.closeButtonText}>Close</Text>
              </Pressable>
            ) : null}
          </View>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messageList}
          renderItem={({ item }) => {
            const fromUser = item.sender === 'user';

            return (
              <View
                style={[
                  styles.messageRow,
                  fromUser ? styles.messageRowUser : styles.messageRowBot,
                ]}>
                <View
                  style={[
                    styles.messageBubble,
                    fromUser ? styles.messageBubbleUser : styles.messageBubbleBot,
                  ]}>
                  <Text
                    style={[
                      styles.messageText,
                      fromUser ? styles.messageTextUser : styles.messageTextBot,
                    ]}>
                    {item.text}
                  </Text>
                </View>
              </View>
            );
          }}
          ListFooterComponent={
            isSending ? (
              <View style={styles.loadingRow}>
                <View style={styles.loadingBubble}>
                  <ActivityIndicator size="small" color="#17352d" />
                  <Text style={styles.loadingText}>Coach is thinking...</Text>
                </View>
              </View>
            ) : null
          }
        />

        <View style={styles.composerCard}>
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Ask about your fitness routine..."
            placeholderTextColor="#8b8e8a"
            style={styles.input}
            multiline
          />
          <Pressable
            onPress={handleSend}
            style={({ pressed }) => [
              styles.sendButton,
              pressed && styles.pressedState,
              (!input.trim() || isSending) && styles.sendButtonDisabled,
            ]}
            disabled={!input.trim() || isSending}>
            <Text style={styles.sendButtonText}>
              {isSending ? '...' : 'Send'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4efe6',
  },
  keyboardWrap: {
    flex: 1,
  },
  heroCard: {
    position: 'relative',
    overflow: 'hidden',
    marginHorizontal: 18,
    marginTop: 14,
    borderRadius: 28,
    padding: 20,
    backgroundColor: '#17352d',
  },
  heroGlowTop: {
    position: 'absolute',
    top: -28,
    right: -12,
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: 'rgba(115, 215, 170, 0.18)',
  },
  heroGlowBottom: {
    position: 'absolute',
    bottom: -36,
    left: -18,
    width: 142,
    height: 142,
    borderRadius: 71,
    backgroundColor: 'rgba(255, 189, 99, 0.14)',
  },
  heroHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  heroCopy: {
    flex: 1,
  },
  eyebrow: {
    color: '#98e0c0',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#fffaf1',
    fontSize: 28,
    fontWeight: '900',
    marginTop: 8,
  },
  subtitle: {
    color: '#d5eee2',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 8,
  },
  closeButton: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  closeButtonText: {
    color: '#fffaf1',
    fontSize: 12,
    fontWeight: '800',
  },
  messageList: {
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
  },
  messageRow: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  messageRowUser: {
    justifyContent: 'flex-end',
  },
  messageRowBot: {
    justifyContent: 'flex-start',
  },
  messageBubble: {
    maxWidth: '84%',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  messageBubbleUser: {
    backgroundColor: '#dc6b2f',
    borderBottomRightRadius: 8,
  },
  messageBubbleBot: {
    backgroundColor: '#fffaf1',
    borderBottomLeftRadius: 8,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 22,
  },
  messageTextUser: {
    color: '#fffaf1',
  },
  messageTextBot: {
    color: '#17352d',
  },
  loadingRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginTop: 4,
    marginBottom: 8,
  },
  loadingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 12,
    backgroundColor: '#fffaf1',
  },
  loadingText: {
    color: '#667085',
    fontSize: 13,
    fontWeight: '600',
  },
  composerCard: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
    marginHorizontal: 18,
    marginBottom: 16,
    marginTop: 8,
    borderRadius: 24,
    padding: 12,
    backgroundColor: '#fffaf1',
  },
  input: {
    flex: 1,
    minHeight: 52,
    maxHeight: 120,
    color: '#14212f',
    fontSize: 15,
    paddingHorizontal: 6,
    paddingVertical: 10,
  },
  sendButton: {
    minWidth: 74,
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    paddingHorizontal: 16,
    backgroundColor: '#17352d',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  sendButtonText: {
    color: '#fffaf1',
    fontSize: 14,
    fontWeight: '800',
  },
  pressedState: {
    opacity: 0.88,
  },
});
