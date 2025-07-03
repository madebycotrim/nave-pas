import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';

interface ResultScreenProps {
  sessionScore: number;
  sessionTotalAnswered: number;
  sessionStreak: number;
  onRestart: () => void;
  simulatedMode?: boolean;
  trueFalseCorrect?: number;
  trueFalseIncorrect?: number;
  trueFalseBlank?: number;
  multipleChoiceCorrect?: number;
  multipleChoiceIncorrect?: number;
  multipleChoiceBlank?: number;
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
  const accuracy = sessionTotalAnswered > 0 ? Number(((sessionScore / sessionTotalAnswered) * 100).toFixed(1)) : 0;

  const [isAccordionOpen, setIsAccordionOpen] = useState(false);

  let adjustedScore = sessionScore;
  let adjustedCorrect = sessionScore;
  let adjustedErrors = errors;
  let adjustedAccuracy = accuracy;
  if (simulatedMode) {
    const trueFalseScore = trueFalseCorrect * 1 + trueFalseIncorrect * -1;
    const multipleChoiceScore = multipleChoiceCorrect * 2 + multipleChoiceIncorrect * -0.667;
    adjustedScore = Math.round(trueFalseScore + multipleChoiceScore);
    const netTrueFalseCorrect = Math.max(0, trueFalseCorrect - trueFalseIncorrect);
    const netTrueFalseIncorrect = Math.max(0, trueFalseIncorrect - trueFalseCorrect);
    adjustedCorrect = netTrueFalseCorrect + multipleChoiceCorrect;
    adjustedErrors = netTrueFalseIncorrect + multipleChoiceIncorrect;
    adjustedAccuracy = sessionTotalAnswered > 0 ? Number(((adjustedCorrect / sessionTotalAnswered) * 100).toFixed(1)) : 0;
  }

  const finalAccuracy = simulatedMode ? adjustedAccuracy : accuracy;

  let message = '';
  let subMessage = '';
  if (simulatedMode) {
    const maxPossibleScore = sessionTotalAnswered * 2;
    const simulatedPerformance = maxPossibleScore > 0 ? (adjustedScore / maxPossibleScore) * 100 : 0;

    if (simulatedPerformance >= 80) {
      message = 'Você mandou muito bem!';
      subMessage = 'Desempenho excelente! Continue se superando a cada desafio.';
    } else if (simulatedPerformance >= 50) {
      message = 'Bom trabalho!';
      subMessage = 'Você está evoluindo. Continue praticando e vá ainda mais longe!';
    } else {
      message = 'Não desanime!';
      subMessage = 'Errar faz parte do aprendizado. Tente de novo e continue firme!';
    }
  } else {
    if (accuracy >= 80) {
      message = 'Você brilhou!';
      subMessage = 'Acertos incríveis! Siga firme nessa jornada de conhecimento.';
    } else if (accuracy >= 50) {
      message = 'Você está indo muito bem!';
      subMessage = 'Continue se dedicando. A constância leva à excelência!';
    } else {
      message = 'Força, você consegue!';
      subMessage = 'Cada tentativa te deixa mais perto do seu objetivo. Não pare agora!';
    }
  }


  const displayStreak = sessionStreak >= 3 ? sessionStreak : 0;
  const correctLabel = (simulatedMode ? adjustedCorrect : sessionScore) === 1 ? 'Acerto' : 'Acertos';
  const errorsLabel = (simulatedMode ? adjustedErrors : errors) === 1 ? 'Erro' : 'Erros';

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={true}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Você completou a missão!</Text>
        <Text style={styles.subtitle}>Hora de ver como foi sua performance</Text>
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
                <Text style={[styles.statLabel, sessionStreak >= 5 && styles.streakLabel]}>Seguidos</Text>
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
              <View style={styles.accordionCardAlt}>
                <View style={styles.criteriosBox}>
                  <Text style={styles.accordionTitleAlt}>Critérios de Correção</Text>
                  <View style={styles.criterioLinha}>
                    <Ionicons name="checkmark-circle-outline" size={16} color="#2563eb" style={styles.criterioIcon} />
                    <Text style={styles.criterioText}>
                      **Tipo A (Certo ou Errado)**{"\n"}| +x ponto para resposta correta{"\n"}| -x ponto para resposta errada{"\n"}| 0 ponto para questão em branco.
                    </Text>
                  </View>
                  <View style={styles.criterioLinha}>
                    <Ionicons name="list-circle-outline" size={16} color="#2563eb" style={styles.criterioIcon} />
                    <Text style={styles.criterioText}>
                      **Tipo C (Múltipla Escolha)**{"\n"}| +2x pontos para resposta correta{"\n"}| -0,667x pontos para resposta errada{"\n"}| 0 ponto para questão em branco.
                    </Text>
                  </View>
                </View>
                <View style={styles.tipBoxAlt}>
                  <Ionicons name="bulb-outline" size={15} color="#fbbf24" style={{ marginRight: 6 }} />
                  <Text style={styles.tipTextAlt}>
                    Responder tudo nem sempre é a melhor estratégia. Pense bem antes de chutar!
                  </Text>
                </View>
                <View style={styles.resumoContainerAlt}>
                  <View style={styles.resumoBoxAlt}>
                    <Text style={styles.resumoTitleAlt}>Tipo A (Certo ou Errado)</Text>
                    <View style={styles.resumoRowAlt}>
                      <Ionicons name="checkmark-circle-outline" size={15} color="#4CAF50" />
                      <Text style={styles.resumoTextAlt}>Acertos: {trueFalseCorrect}</Text>
                    </View>
                    <View style={styles.resumoRowAlt}>
                      <Ionicons name="close-circle-outline" size={15} color="#F44336" />
                      <Text style={styles.resumoTextAlt}>Erros: {trueFalseIncorrect}</Text>
                    </View>
                    <View style={styles.resumoRowAlt}>
                      <Ionicons name="remove-circle-outline" size={15} color="#94a3b8" />
                      <Text style={styles.resumoTextAlt}>Em branco: {trueFalseBlank}</Text>
                    </View>
                  </View>
                  <View style={styles.resumoBoxAlt}>
                    <Text style={styles.resumoTitleAlt}>Tipo C (Múltipla Escolha)</Text>
                    <View style={styles.resumoRowAlt}>
                      <Ionicons name="checkmark-circle-outline" size={15} color="#4CAF50" />
                      <Text style={styles.resumoTextAlt}>Acertos: {multipleChoiceCorrect}</Text>
                    </View>
                    <View style={styles.resumoRowAlt}>
                      <Ionicons name="close-circle-outline" size={15} color="#F44336" />
                      <Text style={styles.resumoTextAlt}>Erros: {multipleChoiceIncorrect}</Text>
                    </View>
                    <View style={styles.resumoRowAlt}>
                      <Ionicons name="remove-circle-outline" size={15} color="#94a3b8" />
                      <Text style={styles.resumoTextAlt}>Em branco: {multipleChoiceBlank}</Text>
                    </View>
                  </View>
                </View>
              </View>
            )}
          </>
        )}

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
    marginBottom: 20,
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
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  icon: {
    marginBottom: 15,
    backgroundColor: '#F9F9F9',
    padding: 15,
    borderRadius: 50,
  },
  message: {
    fontSize: 24,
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
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0e7ef',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },

  detailsButtonText: {
    fontSize: 16,
    fontWeight: 'bold',

  },

  // Accordion Alternativo
  accordionCardAlt: {
    width: '100%',
    backgroundColor: '#fff',
    borderTopEndRadius: 0,
    borderTopStartRadius: 0,
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: '#e0e7ef',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    zIndex: -1,
    top: -10,
    gap: 12,
  },
  accordionTitleAlt: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1e3a8a',
    marginBottom: 6,
  },
  criteriosBox: {
    marginBottom: 2,
  },
  criterioLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  criterioIcon: {
    marginRight: 7,
  },
  criterioText: {
    fontSize: 14,
    color: '#22223b',
  },
  tipBoxAlt: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef9c3',
    borderRadius: 7,
    padding: 8,
    marginVertical: 2,
  },
  tipTextAlt: {
    fontSize: 13,
    color: '#b45309',
    flex: 1,
  },
  resumoContainerAlt: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  resumoBoxAlt: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 7,
    padding: 10,
  },
  resumoTitleAlt: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2563eb',
    marginBottom: 4,
  },
  resumoRowAlt: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  resumoTextAlt: {
    fontSize: 13,
    color: '#22223b',
    marginLeft: 6,
  },

  // Restante dos estilos do app
  statsContainer: {
    alignItems: 'center',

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
    marginTop: 25,
    marginBottom: 25,
  },

  buttonIcon: {
    marginRight: 10,
  },

  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});
