import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';

type SignInScreenProps = {
  onNavigateToSignUp?: () => void;
};

export default function SignInScreen({
  onNavigateToSignUp,
}: SignInScreenProps) {
  const { signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.keyboardWrap}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.heroCard}>
            <View style={styles.heroGlowTop} />
            <View style={styles.heroGlowBottom} />
            <Text style={styles.eyebrow}>Auth section</Text>
            <Text style={styles.logo}>StepTracker</Text>
            <Text style={styles.tagline}>
              Return to your daily wellness rhythm with your steps, sleep, and
              recovery all in one calm space.
            </Text>
            <View style={styles.heroStatRow}>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatValue}>10k</Text>
                <Text style={styles.heroStatLabel}>Daily steps</Text>
              </View>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatValue}>7.8h</Text>
                <Text style={styles.heroStatLabel}>Sleep goal</Text>
              </View>
              <View style={styles.heroStat}>
                <Text style={styles.heroStatValue}>2.5L</Text>
                <Text style={styles.heroStatLabel}>Hydration</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <Text style={styles.title}>Welcome back</Text>
            <Text style={styles.subtitle}>
              Sign in to continue building healthy habits each day.
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Email</Text>
              <TextInput
                autoCapitalize="none"
                keyboardType="email-address"
                onChangeText={setEmail}
                placeholder="you@example.com"
                placeholderTextColor="#8b8e8a"
                style={styles.input}
                value={email}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Password</Text>
              <TextInput
                secureTextEntry
                onChangeText={setPassword}
                placeholder="........"
                placeholderTextColor="#8b8e8a"
                style={styles.input}
                value={password}
              />
            </View>

            <Pressable style={styles.inlineAction}>
              <Text style={styles.forgot}>Forgot password?</Text>
            </Pressable>

            <Pressable
              onPress={signIn}
              style={({ pressed }) => [
                styles.button,
                pressed && styles.buttonPressed,
              ]}>
              <Text style={styles.buttonText}>Sign In</Text>
            </Pressable>

            <View style={styles.switchRow}>
              <Text style={styles.footer}>New here?</Text>
              <Pressable onPress={onNavigateToSignUp}>
                <Text style={styles.link}>Create account</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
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
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    gap: 18,
  },
  heroCard: {
    position: 'relative',
    overflow: 'hidden',
    borderRadius: 30,
    padding: 24,
    backgroundColor: '#17352d',
  },
  heroGlowTop: {
    position: 'absolute',
    top: -30,
    right: -10,
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(115, 215, 170, 0.18)',
  },
  heroGlowBottom: {
    position: 'absolute',
    bottom: -48,
    left: -18,
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 189, 99, 0.15)',
  },
  eyebrow: {
    color: '#98e0c0',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  logo: {
    marginTop: 8,
    color: '#fffaf1',
    fontSize: 34,
    fontWeight: '900',
  },
  tagline: {
    marginTop: 10,
    color: '#d8efe2',
    fontSize: 15,
    lineHeight: 22,
  },
  heroStatRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
  },
  heroStat: {
    flex: 1,
    borderRadius: 18,
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  heroStatValue: {
    color: '#fffaf1',
    fontSize: 18,
    fontWeight: '800',
  },
  heroStatLabel: {
    marginTop: 4,
    color: '#bfe7d4',
    fontSize: 12,
  },
  card: {
    borderWidth: 1,
    borderColor: '#eadfce',
    borderRadius: 24,
    padding: 22,
    backgroundColor: '#fffaf1',
    shadowColor: '#8d7f6d',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 6,
  },
  title: {
    color: '#14212f',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    marginTop: 4,
    marginBottom: 18,
    color: '#667085',
    fontSize: 14,
    lineHeight: 20,
  },
  inputContainer: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 6,
    color: '#344054',
    fontSize: 13,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd2c1',
    borderRadius: 16,
    padding: 14,
    color: '#14212f',
    fontSize: 15,
    backgroundColor: '#fffcf7',
  },
  inlineAction: {
    alignSelf: 'flex-end',
    marginBottom: 18,
  },
  forgot: {
    color: '#dc6b2f',
    fontSize: 13,
    fontWeight: '700',
  },
  button: {
    alignItems: 'center',
    borderRadius: 16,
    paddingVertical: 15,
    backgroundColor: '#dc6b2f',
    shadowColor: '#dc6b2f',
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 4,
  },
  buttonPressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fffaf1',
    fontSize: 15,
    fontWeight: '800',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
  },
  footer: {
    color: '#6b7280',
    fontSize: 13,
  },
  link: {
    color: '#dc6b2f',
    fontSize: 13,
    fontWeight: '800',
  },
});
