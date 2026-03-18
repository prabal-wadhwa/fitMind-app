import { Pressable, StyleSheet, Text } from "react-native";

type ChipOptionProps<T extends string> = {
    label: string;
    value: T;
    selectedValue: T;
    onSelect: (value: T) => void;
};

export default function ChipOption<T extends string>({
    label,
    value,
    selectedValue,
    onSelect,
}: ChipOptionProps<T>) {
    const selected = value === selectedValue;

    return (
        <Pressable
            onPress={() => onSelect(value)}
            style={({ pressed }) => [
                styles.choiceChip,
                selected && styles.choiceChipSelected,
                pressed && styles.pressedButton,
            ]}>
            <Text
                style={[styles.choiceChipText, selected && styles.choiceChipTextSelected]}>
                {label}
            </Text>
        </Pressable>
    );
}


const styles = StyleSheet.create({
    choiceChip: {
        borderRadius: 999,
        paddingHorizontal: 14,
        paddingVertical: 10,
        backgroundColor: '#ede7da',
    },
    choiceChipSelected: {
        backgroundColor: '#16362e',
    },
    choiceChipText: {
        color: '#374151',
        fontSize: 13,
        fontWeight: '700',
    },
    choiceChipTextSelected: {
        color: '#ffffff',
    },
    pressedButton: {
        opacity: 0.86,
    },
})