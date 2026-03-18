import { Pressable, StyleSheet, Text } from "react-native";

type ActionButtonProps = {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary';
};

export default function ActionButton({
    title,
    onPress,
    variant = 'primary',
}: ActionButtonProps) {
    return (
        <Pressable
            onPress={onPress}
            style={({ pressed }) => [
                styles.actionButton,
                variant === 'primary' ? styles.primaryButton : styles.secondaryButton,
                pressed && styles.pressedButton,
            ]}>
            <Text style={styles.actionButtonText}>{title}</Text>
        </Pressable>
    );
}

const styles = StyleSheet.create({
    actionButton: {
        flex: 1,
        minHeight: 54,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 16,
    },
    primaryButton: {
        backgroundColor: '#0f766e',
    },
    secondaryButton: {
        backgroundColor: '#dc6b2f',
    },
    actionButtonText: {
        color: '#ffffff',
        fontSize: 15,
        fontWeight: '700',
    },
    pressedButton: {
        opacity: 0.86,
    },
})