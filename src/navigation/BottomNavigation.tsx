import { Pressable, StyleSheet, Text, View } from 'react-native';
import ProfileScreen from '../features/profile/screens/ProfileScreen';
import ActivityScreen from '../features/activity/screens/ActivityScreen';
import DashboardScreen from '../features/dashboard/screens/DashboardScreen';
import { AppTabParamList } from './types';

type TabName = keyof AppTabParamList;

type TabConfig = {
    key: TabName;
    title: string;
    badge: string;
    component: React.ComponentType;
};
const tabs: TabConfig[] = [
    {
        key: 'Today',
        title: 'Today',
        badge: 'T',
        component: DashboardScreen,
    },
    {
        key: 'Progress',
        title: 'Progress',
        badge: 'P',
        component: ActivityScreen,
    },
    {
        key: 'Profile',
        title: 'Profile',
        badge: 'P',
        component: ProfileScreen,
    },
];

interface props {
    activeTab: string;
    setActiveTab: any;
}
const BottomNavigation = ({ activeTab, setActiveTab }: props) => {
    return (
        <View style={styles.tabBar}>
            {tabs.map(tab => {
                const focused = tab.key === activeTab;

                return (
                    <Pressable
                        key={tab.key}
                        onPress={() => setActiveTab(tab.key)}
                        style={({ pressed }) => [
                            styles.tabButton,
                            pressed && styles.tabButtonPressed,
                        ]}
                    >
                        <View
                            style={[
                                styles.iconWrap,
                                focused ? styles.iconWrapFocused : styles.iconWrapIdle,
                            ]}
                        >
                            <Text
                                style={[styles.iconText, focused && styles.iconTextFocused]}
                            >
                                {tab.badge}
                            </Text>
                        </View>
                        <Text style={[styles.tabLabel, focused && styles.tabLabelFocused]}>
                            {tab.title}
                        </Text>
                    </Pressable>
                );
            })}
        </View>
    );
};

export { BottomNavigation };

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f4efe6',
    },
    content: {
        flex: 1,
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
