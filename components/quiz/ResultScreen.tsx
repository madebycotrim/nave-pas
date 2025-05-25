import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ResultScreenProps {
  sessionScore: number;
  sessionTotalAnswered: number;
  sessionStreak: number; // Agora representa a maior sequência
  onRestart: () => void;
}

export default function ResultScreen({ sessionScore, sessionTotalAnswered, sessionStreak, onRestart }: ResultScreenProps) {
  const errors = Math.max(0, sessionTotalAnswered - sessionScore);
  const accuracy = sessionTotalAnswered > 0 ? parseFloat(((sessionScore / sessionTotalAnswered) * 100).toFixed(1)) : 0;

  let message = '';
  let subMessage = '';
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

  // Define o valor a ser exibido para a maior sequência, mostrando 0 se for menor que 3
  const displayStreak = sessionStreak >= 3 ? sessionStreak : 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Resultado da Missão</Text>
        <Text style={styles.subtitle}>Veja como você se saiu</Text>
      </View>
      <View style={styles.content}>
        <View style={styles.resultBox}>
          <Ionicons
            name={accuracy >= 80 ? 'star' : accuracy >= 50 ? 'thumbs-up' : 'refresh'}
            size={50}
            color={accuracy >= 80 ? '#2196F3' : accuracy >= 50 ? '#1976D2' : '#90A4AE'}
            style={styles.icon}
          />
          <Text style={styles.message}>{message}</Text>
          <Text style={styles.subMessage}>{subMessage}</Text>
          <View style={styles.stats}>
            <View style={styles.statItem}>
              <Ionicons name="checkmark-circle-outline" size={24} color="#4CAF50" style={styles.statIcon} />
              <Text style={styles.statValue}>{sessionScore}</Text>
              <Text style={styles.statLabel}>Acertos</Text>
            </View>
            <View style={styles.separatorLine} />
            <View style={styles.statItem}>
              <Ionicons name="close-circle-outline" size={24} color="#F44336" style={styles.statIcon} />
              <Text style={styles.statValue}>{errors}</Text>
              <Text style={styles.statLabel}>Erros</Text>
            </View>
            <View style={styles.separatorLine} />
            <View style={[styles.statItem, sessionStreak >= 5 && styles.streakHighlight]}>
              <Ionicons name="flame-outline" size={24} color="#FF5252" style={styles.statIcon} />
              <Text style={[styles.statValue, sessionStreak >= 5 && styles.streakValue]}>{displayStreak}</Text>
              <Text style={[styles.statLabel, sessionStreak >= 5 && styles.streakLabel]}>Maior Sequência</Text>
            </View>
          </View>
          <View style={styles.progressContainer}>
            <Text style={styles.progressLabel}>Precisão: {accuracy}%</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${accuracy}%` }]} />
            </View>
            <Text style={styles.totalQuestions}>
              Total de questões: {sessionTotalAnswered}
            </Text>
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 20,
    paddingTop: 50,
  },
  header: {
    marginBottom: 30,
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
  },
  resultBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 25,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: 30,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  icon: {
    marginBottom: 20,
    backgroundColor: '#F9F9F9',
    padding: 10,
    borderRadius: 50,
  },
  message: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  subMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 25,
    paddingHorizontal: 10,
    lineHeight: 18,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-between', // Maintains even distribution of space
    width: '100%',
    marginBottom: 25,
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    minWidth: 80,
    flexShrink: 1, // Allows items to shrink if space is constrained
  },
  streakHighlight: {
    backgroundColor: '#FFF3E0',
    padding: 5, // Maintain reduced padding to minimize width increase
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FFCC80',
  },
  statIcon: {
    marginBottom: 5,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
  },
  streakValue: {
    fontSize: 22,
    color: '#FF5252',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
    textAlign: 'center', // Ensures text alignment
    width: '100%', // Ensures text container uses full available width
  },
  streakLabel: {
    fontSize: 12, // Reduced from 14 to 12 to ensure it fits on one line
    color: '#FF9800',
    marginTop: 4,
    fontWeight: '500',
    textAlign: 'center', // Ensures text alignment
    width: '100%', // Ensures text container uses full available width
  },
  separatorLine: {
    width: 1,
    height: '60%',
    backgroundColor: '#ccc',
    marginHorizontal: 10,
  },
  progressContainer: {
    width: '100%',
    alignItems: 'center',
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
    height: 12,
    backgroundColor: '#E0E0E0',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#D0D0D0',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#2196F3',
    borderRadius: 6,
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
    paddingHorizontal: 30,
    borderRadius: 10,
    alignItems: 'center',
    width: '80%',
    maxWidth: 300,
    flexDirection: 'row',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 2,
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
