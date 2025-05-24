import { TouchableOpacity, Text, StyleSheet } from 'react-native';

interface ClearButtonProps {
  onPress: () => void;
  label?: string;
  disabled?: boolean;
}

export default function ClearButton({
  onPress,
  label = 'Limpar Dados',
  disabled = false,
}: ClearButtonProps) {
  return (
    <TouchableOpacity
      style={[styles.button, disabled && styles.disabled]}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#ff4d4d',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginTop: 15,
    alignItems: 'center',
    elevation: 1,
  },
  disabled: {
    opacity: 0.5,
  },
  label: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
  },
});
