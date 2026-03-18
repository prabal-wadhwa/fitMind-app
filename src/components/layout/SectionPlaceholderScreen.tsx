import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type QuickAction = {
  label: string;
  onPress?: () => void;
};

type SectionPlaceholderScreenProps = {
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  actions?: QuickAction[];
};

export default function SectionPlaceholderScreen({
  eyebrow,
  title,
  description,
  bullets,
  actions = [],
}: SectionPlaceholderScreenProps) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <Text style={styles.eyebrow}>{eyebrow}</Text>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.description}>{description}</Text>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.sectionTitle}>Suggested modules</Text>
          {bullets.map(item => (
            <View key={item} style={styles.listRow}>
              <View style={styles.bullet} />
              <Text style={styles.listText}>{item}</Text>
            </View>
          ))}
        </View>

        {actions.length ? (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>Quick actions</Text>
            <View style={styles.actionRow}>
              {actions.map(action => (
                <Pressable
                  key={action.label}
                  onPress={action.onPress}
                  style={({ pressed }) => [
                    styles.actionButton,
                    pressed && styles.actionButtonPressed,
                  ]}>
                  <Text style={styles.actionButtonText}>{action.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4efe6',
  },
  content: {
    padding: 20,
    gap: 18,
  },
  heroCard: {
    borderRadius: 28,
    padding: 22,
    backgroundColor: '#17352d',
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
    fontSize: 34,
    fontWeight: '800',
    marginTop: 10,
  },
  description: {
    color: '#d5eee2',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
  },
  sectionCard: {
    borderRadius: 24,
    padding: 20,
    backgroundColor: '#fffaf1',
  },
  sectionTitle: {
    color: '#14212f',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 12,
  },
  bullet: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 7,
    backgroundColor: '#dc6b2f',
  },
  listText: {
    flex: 1,
    color: '#445164',
    fontSize: 15,
    lineHeight: 22,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  actionButton: {
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#efe5d6',
  },
  actionButtonPressed: {
    opacity: 0.82,
  },
  actionButtonText: {
    color: '#17352d',
    fontSize: 14,
    fontWeight: '700',
  },
});
