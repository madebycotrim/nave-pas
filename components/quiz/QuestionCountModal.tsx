import React, { useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet, TextInput, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

interface QuestionCountModalProps {
  visible: boolean;
  totalQuestions: number;
  onSelectCount: (count: number) => void;
  selectedCount: number | null;
  onStart: () => void;
  onClose: () => void;
  simulatedMode?: boolean; // Adicionado para ativar lógica específica do modo simulado
}

export default function QuestionCountModal({
  visible,
  totalQuestions,
  onSelectCount,
  selectedCount,
  onStart,
  onClose,
  simulatedMode = false,
}: QuestionCountModalProps) {
  const router = useRouter();
  const [questionOptions, setQuestionOptions] = useState<number[]>([]);
  const [customCount, setCustomCount] = useState<string>('');

  useEffect(() => {
    if (totalQuestions > 0) {
      const options: number[] = [];
      if (simulatedMode) {
        // No modo simulado, começa a partir de 10 perguntas
        if (totalQuestions >= 10) {
          const startValue = 10;
          const proportions = [0.5, 0.75, 1];
          options.push(startValue);
          proportions.forEach(prop => {
            const num = Math.floor(totalQuestions * prop);
            if (num >= startValue && !options.includes(num)) {
              options.push(num);
            }
          });
          if (!options.includes(totalQuestions)) {
            options.push(totalQuestions);
          }
          options.sort((a, b) => a - b);
        } else {
          // Se houver menos de 10 perguntas, usa todas disponíveis
          for (let i = 1; i <= totalQuestions; i++) {
            options.push(i);
          }
        }
      } else {
        // Lógica padrão para modo não simulado
        if (totalQuestions <= 4) {
          for (let i = 1; i <= totalQuestions; i++) {
            options.push(i);
          }
        } else {
          const proportions = [0.25, 0.5, 0.75, 1];
          proportions.forEach(prop => {
            const num = Math.floor(totalQuestions * prop);
            if (num >= 1 && !options.includes(num)) {
              options.push(num);
            }
          });
          if (!options.includes(totalQuestions)) {
            options.push(totalQuestions);
          }
          options.sort((a, b) => a - b);
        }
      }
      setQuestionOptions(options);
    }
  }, [totalQuestions, simulatedMode]);

  const handleCustomCount = () => {
    const num = parseInt(customCount, 10);
    if (isNaN(num) || num < 1 || num > totalQuestions) {
      Alert.alert(
        'Valor Inválido',
        `Por favor, insira um número entre 1 e ${totalQuestions}.`
      );
      setCustomCount('');
      return;
    }
    onSelectCount(num);
    setCustomCount(num.toString());
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      accessibilityHint="Selecione a quantidade de perguntas para o quiz"
      statusBarTranslucent={true}
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.modalContainer}
        activeOpacity={1}
        onPress={onClose}
      >
        <KeyboardAwareScrollView
          keyboardShouldPersistTaps="handled"
          enableOnAndroid={true}
          extraScrollHeight={120}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          enableAutomaticScroll={true}
          bounces={false}
          onStartShouldSetResponder={() => true}
        >
          <TouchableOpacity
            style={styles.modalContent}
            activeOpacity={1}
            onPress={() => { }}
          >
            <Text style={styles.modalTitle}>Defina quantas perguntas deseja responder</Text>
            <Text style={styles.modalSubtitle}>
              Total Disponível: {totalQuestions} perguntas
            </Text>
            <View style={styles.optionsContainer}>
              {questionOptions.map((option, index) => (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.optionButton,
                    selectedCount === option && styles.selectedOptionButton,
                  ]}
                  onPress={() => {
                    onSelectCount(option);
                    setCustomCount('');
                  }}
                  activeOpacity={0.7}
                  accessibilityLabel={`Selecionar ${option} perguntas para o quiz`}
                >
                  <Text
                    style={[
                      styles.optionText,
                      selectedCount === option && styles.selectedOptionText,
                    ]}
                  >
                    {option} Pergunta{option !== 1 ? 's' : ''}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.customInputContainer}>
              <Text style={styles.customInputLabel}>Ou insira um número personalizado:</Text>
              <View style={styles.customInputRow}>
                <TextInput
                  style={styles.customInput}
                  value={customCount}
                  onChangeText={setCustomCount}
                  keyboardType="numeric"
                  placeholder="Ex.: 7"
                  placeholderTextColor="#8a8a8a"
                  accessibilityLabel="Inserir quantidade personalizada de perguntas"
                />
                <TouchableOpacity
                  style={styles.customInputButton}
                  onPress={handleCustomCount}
                  activeOpacity={0.7}
                  accessibilityLabel="Confirmar quantidade personalizada de perguntas"
                >
                  <Ionicons
                    name="checkmark-outline"
                    size={24}
                    color={'#fff'}

                  />

                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.buttonContainer}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancel}
                activeOpacity={0.7}
                accessibilityLabel="Desistir e voltar para a tela inicial"
                accessibilityHint="Fecha o modal e retorna à tela inicial"
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.startButton,
                  !selectedCount && styles.disabledStartButton,
                ]}
                onPress={onStart}
                disabled={!selectedCount}
                activeOpacity={0.7}
                accessibilityLabel="Iniciar quiz com a quantidade selecionada"
              >
                <Text style={styles.startButtonText}>Iniciar Quiz! ➔</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </KeyboardAwareScrollView>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
    paddingBottom: 50,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 24,
    width: '92%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 8,
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a2d5a',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#6a7b9c',
    marginBottom: 18,
    textAlign: 'center',
  },
  optionsContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionButton: {
    backgroundColor: '#f8f9fc',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 10,
    width: '100%',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e4e9',
  },
  selectedOptionButton: {
    backgroundColor: '#3b82f6',
    borderColor: '#3b82f6',
  },
  optionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a2d5a',
  },
  selectedOptionText: {
    color: '#fff',
    fontWeight: '700',
  },
  customInputContainer: {
    width: '100%',
    marginBottom: 24,
  },
  customInputLabel: {
    fontSize: 14,
    color: '#1a2d5a',
    marginBottom: 12,
    fontWeight: '500',
  },
  customInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  customInput: {
    flex: 1,
    backgroundColor: '#f8f9fc',
    borderWidth: 1,
    borderColor: '#e0e4e9',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#1a2d5a',
    marginRight: 12,
  },
  customInputButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  customInputButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e4e9',
  },
  cancelButton: {
    backgroundColor: '#ff3b30',
    padding: 14,
    borderRadius: 12,
    marginRight: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',

  },
  startButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledStartButton: {
    backgroundColor: '#b0c4fc',
    opacity: 0.7,
  },
  startButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
});
