import { Pressable, StyleSheet, Text, View } from "react-native";

type QuickAddCardProps = {
    title: string;
    value: string;
    tint: string;
    buttons: Array<{
        label: string;
        onPress: () => void;
    }>;
};

export default function QuickAddCard({ title, value, tint, buttons }: QuickAddCardProps) {
    return (
        <View style={styles.quickAddCard}>
            <View style={[styles.quickAddMarker, { backgroundColor: tint }]} />
            <Text style={styles.quickAddTitle}>{title}</Text>
            <Text style={styles.quickAddValue}>{value}</Text>
            <View style={styles.quickAddButtons}>
                {buttons.map(button => (
                    <Pressable
                        key={button.label}
                        onPress={button.onPress}
                        style={({ pressed }) => [
                            styles.quickAddButton,
                            pressed && styles.pressedButton,
                        ]}>
                        <Text style={styles.quickAddButtonText}>{button.label}</Text>
                    </Pressable>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    quickAddCard: {
        borderRadius: 20,
        padding: 16,
        backgroundColor: '#fffcf6',
    },
    quickAddMarker: {
        width: 32,
        height: 4,
        borderRadius: 999,
        marginBottom: 12,
    },
    quickAddTitle: {
        color: '#667085',
        fontSize: 14,
        fontWeight: '700',
    },
    quickAddValue: {
        color: '#14212f',
        fontSize: 26,
        fontWeight: '800',
        marginTop: 6,
        marginBottom: 14,
    },
    quickAddButtons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
    },
    quickAddButton: {
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#efe9dc',
    },
    quickAddButtonText: {
        color: '#17332c',
        fontSize: 13,
        fontWeight: '700',
    },
    pressedButton: {
        opacity: 0.6
    }
})