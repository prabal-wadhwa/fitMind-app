import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type FloatingChatButtonProps = {
  onPress: () => void;
};

export default function FloatingChatButton({
  onPress,
}: FloatingChatButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && styles.buttonPressed,
      ]}>
      <View style={styles.innerGlow} />
      <Text style={styles.icon}>AI</Text>
      <Text style={styles.label}>Coach</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    right: 18,
    bottom: 92,
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#dc6b2f',
    shadowColor: '#dc6b2f',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    elevation: 10,
    overflow: 'hidden',
    zIndex: 20,
  },
  buttonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.97 }],
  },
  innerGlow: {
    position: 'absolute',
    top: -10,
    right: -4,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.22)',
  },
  icon: {
    color: '#fffaf1',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  label: {
    color: '#fff3e8',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
});
