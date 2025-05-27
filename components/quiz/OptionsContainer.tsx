import { StyleSheet, View, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface OptionsContainerProps {
  question: {
    options: string[] | null;
    type: 'multiple' | 'truefalse';
  };
  selectedAnswer: string | boolean | null;
  onAnswer: (answer: string | boolean) => void;
  isAnswered: boolean;
  isCorrect: boolean | null;
  correctAnswer: string | boolean | null;
  showVisualFeedback: boolean;
  showSelectedHighlight: boolean;
  simulatedMode?: boolean;
}

export default function OptionsContainer({
  question,
  selectedAnswer,
  onAnswer,
  isAnswered,
  isCorrect,
  correctAnswer,
  showVisualFeedback,
  showSelectedHighlight,
  simulatedMode = false,
}: OptionsContainerProps) {
  const getButtonStyle = (option: string | boolean) => {
    const isSelected = selectedAnswer === option;
    const isCorrectOption = correctAnswer === option || 
      (question.type === 'truefalse' && typeof correctAnswer === 'boolean' && typeof option === 'boolean' && correctAnswer === option);

    return [
      styles.optionButton,
      isSelected && styles.selectedOption,
      showVisualFeedback && isAnswered && isSelected && isCorrect && styles.correctOption,
      showVisualFeedback && isAnswered && isSelected && !isCorrect && styles.incorrectOption,
      showVisualFeedback && isAnswered && isCorrectOption && styles.correctOption,
    ];
  };

  const getIconColor = (option: string | boolean) => {
    const isSelected = selectedAnswer === option;
    const isCorrectOption = correctAnswer === option || 
      (question.type === 'truefalse' && typeof correctAnswer === 'boolean' && typeof option === 'boolean' && correctAnswer === option);

    if (showVisualFeedback && isAnswered) {
      if (isSelected && isCorrect) return '#28a745'; // Green for correct
      if (isSelected && !isCorrect) return '#dc3545'; // Red for incorrect
      if (isCorrectOption) return '#28a745'; // Green for correct option
    }
    return '#2563eb'; // Default blue for selected without feedback
  };

  const getIconName = (option: string | boolean) => {
    const isSelected = selectedAnswer === option;
    if (isAnswered && isSelected) {
      return 'checkmark-done-outline';
    }
    return 'checkmark-outline';
  };

  const renderOptions = () => {
    if (!question.options && question.type === 'truefalse') {
      return (
        <>
          <TouchableOpacity
            style={getButtonStyle(true)}
            onPress={() => onAnswer(true)}
            disabled={isAnswered}
            accessibilityLabel="Opção Certo"
          >
            <View style={styles.optionContent}>
              <Text style={styles.optionText}>Certo</Text>
              {selectedAnswer === true && (
                <Ionicons
                  name={getIconName(true)}
                  size={18}
                  color={getIconColor(true)}
                  style={styles.selectedIcon}
                />
              )}
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            style={getButtonStyle(false)}
            onPress={() => onAnswer(false)}
            disabled={isAnswered}
            accessibilityLabel="Opção Errado"
          >
            <View style={styles.optionContent}>
              <Text style={styles.optionText}>Errado</Text>
              {selectedAnswer === false && (
                <Ionicons
                  name={getIconName(false)}
                  size={18}
                  color={getIconColor(false)}
                  style={styles.selectedIcon}
                />
              )}
            </View>
          </TouchableOpacity>
          {simulatedMode && (
            <TouchableOpacity
              style={getButtonStyle('em_branco')}
              onPress={() => onAnswer('em_branco')}
              disabled={isAnswered}
              accessibilityLabel="Opção Em Branco"
            >
              <View style={styles.optionContent}>
                <Text style={styles.optionText}>Em Branco</Text>
                {selectedAnswer === 'em_branco' && (
                  <Ionicons
                    name={getIconName('em_branco')}
                    size={18}
                    color={getIconColor('em_branco')}
                    style={styles.selectedIcon}
                  />
                )}
              </View>
            </TouchableOpacity>
          )}
        </>
      );
    } else if (question.options) {
      const optionsToRender = simulatedMode 
        ? [...question.options, 'Em Branco'] 
        : question.options;
      return optionsToRender.map((option, index) => (
        <TouchableOpacity
          key={index}
          style={getButtonStyle(option)}
          onPress={() => onAnswer(option)}
          disabled={isAnswered}
          accessibilityLabel={`Opção ${option}`}
        >
          <View style={styles.optionContent}>
            <Text style={styles.optionText}>{option}</Text>
            {selectedAnswer === option && (
              <Ionicons
                name={getIconName(option)}
                size={18}
                color={getIconColor(option)}
                style={styles.selectedIcon}
              />
            )}
          </View>
        </TouchableOpacity>
      ));
    }
    return null;
  };

  return <View style={styles.optionsContainer}>{renderOptions()}</View>;
}

const styles = StyleSheet.create({
  optionsContainer: {
    width: '95%',
    maxWidth: 500,
    marginTop: 15,
    alignSelf: 'center',
  },
  optionButton: {
    backgroundColor: '#fff',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 12,
    minHeight: 48,
  },
  selectedOption: {
    borderColor: '#2563eb',
    borderWidth: 2,
  },
  correctOption: {
    backgroundColor: '#d4edda',
    borderColor: '#28a745',
  },
  incorrectOption: {
    backgroundColor: '#f8d7da',
    borderColor: '#dc3545',
  },
  optionText: {
    fontSize: 14,
    color: '#333',
    flexShrink: 1,
    flexWrap: 'wrap',
    textAlign: 'left',
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    width: '100%',
  },
  selectedIcon: {
    marginLeft: 8,
  },
});
