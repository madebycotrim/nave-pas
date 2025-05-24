import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

interface SettingsButtonProps {
    label: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
}

export default function SettingsButton({ label, onPress, loading = false, disabled = false }: SettingsButtonProps) {
    return (
        <TouchableOpacity
            style={[styles.button, disabled && styles.disabled]}
            onPress={onPress}
            disabled={disabled}
        >
            {loading ? (
                <ActivityIndicator color="#1f1f1f" />
            ) : (
                <Text style={styles.label}>{label}</Text>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    button: {
        backgroundColor: '#fff',
        borderRadius: 10,
        paddingVertical: 14,
        paddingHorizontal: 20,
        marginBottom: 12,
        alignItems: 'center',
        elevation: 1,
    },
    label: {
        color: '#1a2d5a',
        fontSize: 16,
        fontWeight: '500',
    },
    disabled: {
        opacity: 0.5,
    },
});
