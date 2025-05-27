import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

interface ResultScreenProps {
  sessionScore: number;
  sessionTotalAnswered: number;
  sessionStreak: number; // Agora representa a maior sequência
  onRestart: () => void;
  simulatedMode?: boolean; // Adicionado para ativar a lógica de pontuação do PAS
  trueFalseCorrect?: number; // Número de acertos em questões de Certo ou Errado (Tipo A)
  trueFalseIncorrect?: number; // Número de erros em questões de Certo ou Errado (Tipo A)
  trueFalseBlank?: number; // Número de respostas "Em Branco" em questões de Certo ou Errado (Tipo A)
  multipleChoiceCorrect?: number; // Número de acertos em questões de Múltipla Escolha (Tipo C)
  multipleChoiceIncorrect?: number; // Número de erros em questões de Múltipla Escolha (Tipo C)
  multipleChoiceBlank?: number; // Número de respostas "Em Branco" em questões de Múltipla Escolha (Tipo C)
}

export default function ResultScreen({
  sessionScore,
  sessionTotalAnswered,
  sessionStreak,
  onRestart,
  simulatedMode = false,
  trueFalseCorrect = 0,
  trueFalseIncorrect = 0,
  trueFalseBlank = 0,
  multipleChoiceCorrect = 0,
  multipleChoiceIncorrect = 0,
  multipleChoiceBlank = 0,
}: ResultScreenProps) {
  const errors = Math.max(0, sessionTotalAnswered - sessionScore);
  // Inicializa a precisão com base no modo normal
  const accuracy = sessionTotalAnswered > 0 ? Number(((sessionScore / sessionTotalAnswered) * 100).toFixed(1)) : 0;

  // Estado para controlar o accordion
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);

  // Ajuste da pontuação para o modo simulado com as regras específicas para Tipo A e Tipo C
  let adjustedScore = sessionScore;
  let adjustedCorrect = sessionScore;
  let adjustedErrors = errors;
  let adjustedAccuracy = accuracy;
  if (simulatedMode) {
    // Regra para Tipo A (Certo ou Errado): +1 por acerto, -1 por erro
    const trueFalseScore = trueFalseCorrect * 1 + trueFalseIncorrect * -1;
    // Regra para Tipo C (Múltipla Escolha): +2 por acerto, -0.667 por erro
    const multipleChoiceScore = multipleChoiceCorrect * 2 + multipleChoiceIncorrect * -0.667;
    // Ajusta a pontuação total combinando os scores de ambos os tipos
    adjustedScore = Math.round(trueFalseScore + multipleChoiceScore);
    // Ajusta os valores de acertos e erros para exibição no stats
    // Para Tipo A, 1 erro anula 1 acerto
    const netTrueFalseCorrect = Math.max(0, trueFalseCorrect - trueFalseIncorrect);
    const netTrueFalseIncorrect = Math.max(0, trueFalseIncorrect - trueFalseCorrect);
    // Para Tipo C, os acertos e erros são mantidos como estão, já que a pontuação ajustada é exibida separadamente
    adjustedCorrect = netTrueFalseCorrect + multipleChoiceCorrect;
    adjustedErrors = netTrueFalseIncorrect + multipleChoiceIncorrect;
    // Recalcula a precisão com os valores ajustados no modo simulado
    adjustedAccuracy = sessionTotalAnswered > 0 ? Number(((adjustedCorrect / sessionTotalAnswered) * 100).toFixed(1)) : 0;
  }

  // Usa a precisão ajustada no modo simulado
  const finalAccuracy = simulatedMode ? adjustedAccuracy : accuracy;

  // Ajuste das mensagens de feedback com base no modo simulado
  let message = '';
  let subMessage = '';
  if (simulatedMode) {
    // No modo simulado, usamos a pontuação ajustada para determinar as mensagens
    // Consideramos um valor máximo possível para calcular a performance (assumindo +2 por questão)
    const maxPossibleScore = sessionTotalAnswered * 2;
    const simulatedPerformance = maxPossibleScore > 0 ? (adjustedScore / maxPossibleScore) * 100 : 0;
    if (simulatedPerformance >= 80) {
      message = 'Excelente! Você arrasou!';
      subMessage = 'Seu desempenho foi incrível, continue assim!';
    } else if (simulatedPerformance >= 50) {
      message = 'Muito bom! Continue assim!';
      subMessage = 'Você está no caminho certo, melhore ainda mais!';
    } else {
      message = 'Não desista! Tente novamente!';
      subMessage = 'Cada tentativa é um passo para o sucesso!';
    }
  } else {
    // No modo normal, usamos a precisão (accuracy)
    if (accuracy >= 80) {
      message = 'Excelente! Você arrasou!';
      subMessage = 'Seu desempenho foi incrível, continue assim!';
    } else if (accuracy >= 50) {
      message = 'Muito bom! Continue assim!';
      subMessage = 'Você está no caminho certo, melhore ainda mais!';
    } else {
      message = 'Não desista! Tente novamente!';
      subMessage = 'Cada tentativa é um passo para o sucesso!';
    }
  }

  // Define o valor a ser exibido para a maior sequência, mostrando 0 se for menor que 3
  const displayStreak = sessionStreak >= 3 ? sessionStreak : 0;

  // Define os rótulos de Acertos e Erros com base na quantidade
  const correctLabel = (simulatedMode ? adjustedCorrect : sessionScore) === 1 ? 'Acerto' : 'Acertos';
  const errorsLabel = (simulatedMode ? adjustedErrors : errors) === 1 ? 'Erro' : 'Erros';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={true}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Resultado da Missão</Text>
        <Text style={styles.subtitle}>Veja como você se saiu</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.resultBox}>
          <Ionicons
            name={finalAccuracy >= 80 ? 'star' : finalAccuracy >= 50 ? 'thumbs-up' : 'refresh'}
            size={50}
            color={finalAccuracy >= 80 ? '#2196F3' : finalAccuracy >= 50 ? '#1976D2' : '#90A4AE'}
            style={styles.icon}
          />
          <Text style={styles.message}>{message}</Text>
          <Text style={styles.subMessage}>{subMessage}</Text>
          {simulatedMode && (
            <>
              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => setIsAccordionOpen(!isAccordionOpen)}
                activeOpacity={0.7}
                accessibilityLabel="Relatório de Desempenho"
                accessibilityRole="button"
              >
                <Text style={styles.detailsButtonText}>Relatório de Desempenho</Text>
                <Ionicons
                  name={isAccordionOpen ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color="#333"
                />
              </TouchableOpacity>
              {isAccordionOpen && (
                <View style={styles.accordionCard}>
                  <Text style={styles.accordionText}>
                    🚀 <Text style={{ fontWeight: 'bold' }}>Como funciona a pontuação no modo simulado:</Text>
                  </Text>
                  <Text style={styles.accordionText}>
                    • <Text style={{ fontWeight: 'bold' }}>Tipo A (Certo ou Errado):</Text> +1 por acerto, -1 por erro. Em branco não altera nada.
                  </Text>
                  <Text style={styles.accordionText}>
                    • <Text style={{ fontWeight: 'bold' }}>Tipo C (Múltipla Escolha):</Text> +2 por acerto, -0,667 por erro. Em branco = 0.
                  </Text>
                  <Text style={styles.accordionText}>
                    🧠 Responder tudo nem sempre é a melhor estratégia. Pense bem antes de chutar!
                  </Text>
                  {(trueFalseCorrect > 0 ||
                    trueFalseIncorrect > 0 ||
                    trueFalseBlank > 0 ||
                    multipleChoiceCorrect > 0 ||
                    multipleChoiceIncorrect > 0 ||
                    multipleChoiceBlank > 0) && (
                      <View style={styles.performanceBox}>
                        <Text style={styles.detailsTitle}>Resumo da Tentativa</Text>
                        <View style={styles.summarySection}>
                          <Text style={styles.summaryCategory}>Tipo A (Certo ou Errado):</Text>
                          <View style={styles.summaryRow}>
                            <View style={styles.summaryItem}>
                              <Ionicons name="checkmark-circle-outline" size={16} color="#4CAF50" style={styles.summaryIcon} />
                              <Text style={styles.summaryText}>Corretas: {trueFalseCorrect}</Text>
                            </View>
                            <View style={styles.summaryItem}>
                              <Ionicons name="close-circle-outline" size={16} color="#F44336" style={styles.summaryIcon} />
                              <Text style={styles.summaryText}>Erradas: {trueFalseIncorrect}</Text>
                            </View>
                            <View style={styles.summaryItem}>
                              <Ionicons name="radio-button-off-outline" size={16} color="#94a3b8" style={styles.summaryIcon} />
                              <Text style={styles.summaryText}>Em branco: {trueFalseBlank}</Text>
                            </View>
                          </View>
                        </View>
                        <View style={styles.summarySection}>
                          <Text style={styles.summaryCategory}>Tipo C (Múltipla Escolha):</Text>
                          <View style={styles.summaryRow}>
                            <View style={styles.summaryItem}>
                              <Ionicons name="checkmark-circle-outline" size={16} color="#4CAF50" style={styles.summaryIcon} />
                              <Text style={styles.summaryText}>Corretas: {multipleChoiceCorrect}</Text>
                            </View>
                            <View style={styles.summaryItem}>
                              <Ionicons name="close-circle-outline" size={16} color="#F44336" style={styles.summaryIcon} />
                              <Text style={styles.summaryText}>Erradas: {multipleChoiceIncorrect}</Text>
                            </View>
                            <View style={styles.summaryItem}>
                              <Ionicons name="radio-button-off-outline" size={16} color="#94a3b8" style={styles.summaryIcon} />
                              <Text style={styles.summaryText}>Em branco: {multipleChoiceBlank}</Text>
                            </View>
                          </View>
                        </View>
                      </View>
                    )}
                </View>
              )}
            </>
          )}
          <View style={styles.statsContainer}>
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="checkmark-circle-outline" size={24} color="#4CAF50" style={styles.statIcon} />
                <Text style={styles.statValue}>{simulatedMode ? adjustedCorrect : sessionScore}</Text>
                <Text style={styles.statLabel}>{correctLabel}</Text>
              </View>
              <View style={styles.separatorLine} />
              <View style={styles.statItem}>
                <Ionicons name="close-circle-outline" size={24} color="#F44336" style={styles.statIcon} />
                <Text style={styles.statValue}>{simulatedMode ? adjustedErrors : errors}</Text>
                <Text style={styles.statLabel}>{errorsLabel}</Text>
              </View>
              <View style={styles.separatorLine} />
              <View style={[styles.statItem, sessionStreak >= 5 && styles.streakHighlight]}>
                <Ionicons name="flame-outline" size={24} color="#FF5252" style={styles.statIcon} />
                <Text style={[styles.statValue, sessionStreak >= 5 && styles.streakValue]}>{displayStreak}</Text>
                <Text style={[styles.statLabel, sessionStreak >= 5 && styles.streakLabel]}>Streak</Text>
              </View>
            </View>
            {simulatedMode && (
              <View style={styles.finalScoreRow}>
                <View style={styles.finalScoreItem}>
                  <Ionicons name="ribbon-outline" size={24} color="#673AB7" style={styles.statIcon} />
                  <Text style={styles.statValue}>{adjustedScore}</Text>
                  <Text style={styles.statLabel}>Nota Final</Text>
                </View>
              </View>
            )}
          </View>
          <View style={styles.progressContainer}>
            <Text style={styles.progressLabel}>Precisão: {finalAccuracy}%</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${finalAccuracy}%` }]} />
            </View>
            <Text style={styles.totalQuestions}>Total de questões: {sessionTotalAnswered}</Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.button}
          onPress={onRestart}
          activeOpacity={0.7}
          accessibilityLabel="Voltar para a Base"
          accessibilityRole="button"
        >
          <Ionicons name="home-outline" size={20} color="#FFFFFF" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Voltar para a Base</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingTop: 25,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 25,
  },
  header: {
    alignItems: 'center',
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    fontWeight: '500',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
  },
  resultBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  icon: {
    marginBottom: 20,
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 50,
  },
  message: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
    textAlign: 'center',
  },
  subMessage: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
    paddingHorizontal: 10,
    lineHeight: 20,
  },
  detailsButton: {
    width: '100%',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#fff',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailsButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  accordionCard: {
    width: '100%',
    backgroundColor: '#e0e7ff',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    padding: 15,
    marginTop: -25,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#c7d2fe',
    overflow: 'hidden',
    zIndex: -1,
  },
  accordionText: {
    fontSize: 14,
    color: '#3730a3',
    marginTop: 10,
    marginBottom: 10,
  },
  statsContainer: {
    alignItems: 'center',
    marginTop: 10,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    alignItems: 'center',
    marginBottom: 10,
  },
  finalScoreRow: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  statItem: {
    alignItems: 'center',
    minWidth: 90,
    flexShrink: 1,
  },
  finalScoreItem: {
    alignItems: 'center',
    minWidth: 90,
    flexShrink: 1,
    backgroundColor: '#F3E5F5',
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CE93D8',
  },
  streakHighlight: {
    backgroundColor: '#FFF3E0',
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFCC80',
  },
  statIcon: {
    marginBottom: 5,
  },
  statValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  streakValue: {
    fontSize: 22,
    color: '#FF5252',
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'center',
    width: '100%',
  },
  streakLabel: {
    fontSize: 13,
    color: '#FF9800',
    marginTop: 4,
    fontWeight: '500',
    textAlign: 'center',
    width: '100%',
  },
  separatorLine: {
    width: 1,
    height: '60%',
    backgroundColor: '#ccc',
    marginHorizontal: 5,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 10,
  },
  progressLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 10,
    alignSelf: 'flex-start',
  },
  progressBar: {
    width: '100%',
    height: 14,
    backgroundColor: '#E0E0E0',
    borderRadius: 7,
    overflow: 'hidden',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#D0D0D0',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2196F3',
    borderRadius: 7,
  },
  totalQuestions: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
    alignSelf: 'flex-start',
  },
  button: {
    backgroundColor: '#2196F3',
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    width: '100%',
    maxWidth: 300,
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
    marginBottom: 40,
  },
  buttonIcon: {
    marginRight: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  performanceBox: {
    backgroundColor: '#eef6ff',
    padding: 12,
    borderRadius: 12,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#d0e4ff',
  },
  detailsTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 8,
    color: '#1e3a8a',
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailsLine: {
    fontSize: 14,
    marginBottom: 4,
    color: '#1e293b',
  },
  summarySection: {
    marginBottom: 12,
  },
  summaryCategory: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 4,
  },
  summaryRow: {
    flexDirection: 'column',
    gap: 4,
  },
  summaryItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  summaryIcon: {
    marginRight: 6,
  },
  summaryText: {
    fontSize: 14,
    color: '#1e293b',
  },
});
