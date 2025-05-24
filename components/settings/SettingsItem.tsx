import { View, Text, StyleSheet, Switch, Platform } from 'react-native';

interface SettingsItemProps {
  label: string;
  value: boolean;
  onValueChange: (val: boolean) => void;
  disabled?: boolean;
  description?: string;
  containerStyle?: object; // Propriedade adicionada para estilos personalizados no container
}

export default function SettingsItem({
  label,
  value,
  onValueChange,
  disabled = false,
  description,
  containerStyle = {}, // Estilo padrão vazio se não for passado
}: SettingsItemProps) {
  return (
    <View style={[styles.container, containerStyle]}>
      <View style={{ flex: 1 }}>
        <Text style={[styles.label, disabled && styles.disabledLabel]}>{label}</Text>
        {description && <Text style={[styles.description, disabled && styles.disabledDescription]}>{description}</Text>}
      </View>
      <Switch
        trackColor={{ false: '#ccc', true: '#6698ff' }}
        thumbColor={Platform.OS === 'android' ? (value ? '#2163eb' : '#f4f3f4') : undefined}
        ios_backgroundColor="#ccc"
        onValueChange={onValueChange}
        value={value}
        disabled={disabled}
        style={disabled && styles.disabledSwitch} // Estilo adicional para o Switch quando desabilitado
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 1,
    minHeight: 60,
    overflow: 'hidden', // Garante que o conteúdo respeite o borderRadius
  },
  label: {
    color: '#1a2d5a',
    fontSize: 16,
    fontWeight: '500',
  },
  description: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 2,
    maxWidth: 220,
  },
  disabledLabel: {
    color: '#a0a0a0', // Cor mais clara para indicar desabilitado
  },
  disabledDescription: {
    color: '#b0b0b0', // Cor mais clara para a descrição quando desabilitado
  },
  disabledSwitch: {
    opacity: 0.5, // Reduz a opacidade do Switch para indicar que está desabilitado
  },
});
