import React from 'react';
import {
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import FloatingChatButton from '../components/FloatingChatButton';
import ActivityScreen from '../features/activity/screens/ActivityScreen';
import DashboardScreen from '../features/dashboard/screens/DashboardScreen';
import ProfileScreen from '../features/profile/screens/ProfileScreen';
import type { AppTabParamList } from './types';
import { BottomNavigation } from './BottomNavigation';

type TabName = keyof AppTabParamList;

type TabConfig = {
  key: TabName;
  title: string;
  badge: string;
  description: string;
  component: React.ComponentType;
};

const tabs: TabConfig[] = [
  {
    key: 'Today',
    title: 'Today',
    badge: 'T',
    description: 'Check your live wellness dashboard.',
    component: DashboardScreen,
  },
  {
    key: 'Progress',
    title: 'Progress',
    badge: 'P',
    description: 'Log workouts and review recent activity.',
    component: ActivityScreen,
  },
  {
    key: 'Profile',
    title: 'Profile',
    badge: 'P',
    description: 'Adjust your goals and personal settings.',
    component: ProfileScreen,
  },
];

export default function AppTabsNavigator() {
  const [activeTab, setActiveTab] = React.useState<TabName>('Today');
  const [chatOpen, setChatOpen] = React.useState(false);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const ChatScreen = React.useMemo(
    () =>
      chatOpen
        ? require('../features/chatScreen/screens/chatScreen').default
        : null,
    [chatOpen],
  );

  const currentTab =
    tabs.find(tab => tab.key === activeTab) ?? tabs[0];
  const ActiveScreen = currentTab.component;
  const handleSelectTab = (tab: TabName) => {
    setActiveTab(tab);
    setSidebarOpen(false);
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityLabel="Open sidebar"
        onPress={() => setSidebarOpen(true)}
        style={({ pressed }) => [
          styles.menuButton,
          pressed && styles.menuButtonPressed,
        ]}>
        <Text style={styles.menuButtonIcon}>≡</Text>
      </Pressable>

      <View style={styles.content}>
        <ActiveScreen />
      </View>

      <FloatingChatButton onPress={() => setChatOpen(true)} />
      <BottomNavigation activeTab={activeTab} setActiveTab={handleSelectTab} />

      <Modal
        visible={sidebarOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSidebarOpen(false)}>
        <View style={styles.sidebarModalRoot}>
          <Pressable
            onPress={() => setSidebarOpen(false)}
            style={styles.sidebarBackdrop}
          />
          <View style={styles.sidebarPanel}>
            <View style={styles.sidebarHeader}>
              <Text style={styles.sidebarEyebrow}>Navigation</Text>
              <Text style={styles.sidebarTitle}>StepTracker</Text>
              <Text style={styles.sidebarSubtitle}>
                Move between sections without leaving your current flow.
              </Text>
            </View>

            <View style={styles.sidebarSection}>
              {tabs.map(tab => {
                const focused = tab.key === activeTab;

                return (
                  <Pressable
                    key={tab.key}
                    onPress={() => handleSelectTab(tab.key)}
                    style={({ pressed }) => [
                      styles.sidebarItem,
                      focused && styles.sidebarItemActive,
                      pressed && styles.sidebarItemPressed,
                    ]}>
                    <View
                      style={[
                        styles.sidebarBadge,
                        focused && styles.sidebarBadgeActive,
                      ]}>
                      <Text
                        style={[
                          styles.sidebarBadgeText,
                          focused && styles.sidebarBadgeTextActive,
                        ]}>
                        {tab.badge}
                      </Text>
                    </View>
                    <View style={styles.sidebarItemCopy}>
                      <Text
                        style={[
                          styles.sidebarItemTitle,
                          focused && styles.sidebarItemTitleActive,
                        ]}>
                        {tab.title}
                      </Text>
                      <Text style={styles.sidebarItemDescription}>
                        {tab.description}
                      </Text>
                    </View>
                  </Pressable>
                );
              })}
            </View>

            <Pressable
              onPress={() => {
                setSidebarOpen(false);
                setChatOpen(true);
              }}
              style={({ pressed }) => [
                styles.chatShortcut,
                pressed && styles.sidebarItemPressed,
              ]}>
              <Text style={styles.chatShortcutTitle}>Open AI Coach</Text>
              <Text style={styles.chatShortcutBody}>
                Ask quick questions about workouts, hydration, or recovery.
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={chatOpen}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setChatOpen(false)}>
        {ChatScreen ? <ChatScreen onClose={() => setChatOpen(false)} /> : null}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4efe6',
  },
  content: {
    flex: 1,
  },
  menuButton: {
    position: 'absolute',
    top: 18,
    right: 18,
    zIndex: 30,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(23, 53, 45, 0.92)',
    shadowColor: '#17352d',
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 8,
  },
  menuButtonPressed: {
    opacity: 0.88,
  },
  menuButtonIcon: {
    color: '#fffaf1',
    fontSize: 24,
    fontWeight: '800',
    lineHeight: 24,
    marginTop: -2,
  },
  sidebarModalRoot: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebarBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(9, 18, 15, 0.28)',
  },
  sidebarPanel: {
    width: 300,
    paddingHorizontal: 18,
    paddingTop: 64,
    paddingBottom: 24,
    backgroundColor: '#fffaf1',
    borderLeftWidth: 1,
    borderLeftColor: '#eadfce',
  },
  sidebarHeader: {
    borderRadius: 26,
    padding: 20,
    backgroundColor: '#17352d',
  },
  sidebarEyebrow: {
    color: '#98e0c0',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sidebarTitle: {
    marginTop: 8,
    color: '#fffaf1',
    fontSize: 28,
    fontWeight: '900',
  },
  sidebarSubtitle: {
    marginTop: 8,
    color: '#d7efe3',
    fontSize: 14,
    lineHeight: 20,
  },
  sidebarSection: {
    marginTop: 18,
    gap: 12,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 20,
    padding: 16,
    backgroundColor: '#f6efe4',
  },
  sidebarItemActive: {
    backgroundColor: '#efe5d6',
  },
  sidebarItemPressed: {
    opacity: 0.88,
  },
  sidebarBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fffaf1',
  },
  sidebarBadgeActive: {
    backgroundColor: '#17352d',
  },
  sidebarBadgeText: {
    color: '#667085',
    fontSize: 14,
    fontWeight: '800',
  },
  sidebarBadgeTextActive: {
    color: '#fffaf1',
  },
  sidebarItemCopy: {
    flex: 1,
  },
  sidebarItemTitle: {
    color: '#14212f',
    fontSize: 16,
    fontWeight: '800',
  },
  sidebarItemTitleActive: {
    color: '#17352d',
  },
  sidebarItemDescription: {
    marginTop: 4,
    color: '#667085',
    fontSize: 13,
    lineHeight: 18,
  },
  chatShortcut: {
    marginTop: 18,
    borderRadius: 22,
    padding: 18,
    backgroundColor: '#dc6b2f',
  },
  chatShortcutTitle: {
    color: '#fffaf1',
    fontSize: 16,
    fontWeight: '800',
  },
  chatShortcutBody: {
    marginTop: 6,
    color: '#fff0e4',
    fontSize: 13,
    lineHeight: 18,
  },
  tabBar: {
    flexDirection: 'row',
    minHeight: 76,
    paddingTop: 8,
    paddingBottom: 10,
    paddingHorizontal: 12,
    backgroundColor: '#fffaf1',
    borderTopColor: '#eadfce',
    borderTopWidth: 1,
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#7d7b76',
    marginTop: 6,
  },
  tabLabelFocused: {
    color: '#17352d',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  tabButtonPressed: {
    opacity: 0.85,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapFocused: {
    backgroundColor: '#17352d',
  },
  iconWrapIdle: {
    backgroundColor: '#efe5d6',
  },
  iconText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6b6b66',
  },
  iconTextFocused: {
    color: '#fffaf1',
  },
});
