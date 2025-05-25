import React, { useEffect, useState, useCallback } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, BackHandler } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ProgressBar } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';

// Componentes auxiliares
import AnswerCard from '../../components/quiz/AnswerCard';
import OptionsContainer from '../../components/quiz/OptionsContainer';
import QuestionCard from '../../components/quiz/QuestionCard';
import QuestionCountModal from '../../components/quiz/QuestionCountModal';
import ResultScreen from '../../components/quiz/ResultScreen';
import StreakMessage from '../../components/quiz/StreakMessage';
import QuizTimer from '../../components/quiz/QuizTimer';

import { getQuestionsByPas } from '../../database/db';

interface Question {
  id: number;
  pas: string;
  question: string;
  options: string[] | null;
  correctAnswer: string | null;
  type: 'multiple' | 'truefalse';
  explanation?: string;
}

// Função para embaralhar array
export const shuffleArray = (array: any[]) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

// Constantes de armazenamento
const STORAGE_TOTAL_QUESTIONS_KEY = 'totalQuestionsAnswered';
const STORAGE_CORRECT_ANSWERS_KEY = 'correctAnswers';
const QUIZ_TIMER_KEY = 'quizTimerEnabled';
const QUIZ_TIMER_VALUE_KEY = 'quizTimerValue';
const EXPLANATIONS_KEY = 'showExplanations';
const SHOW_CORRECT_ON_ERROR_KEY = 'showCorrectOnError';
const SIMULATED_MODE_KEY = 'simulatedMode';
const SIMULATED_TOTAL_TIME_PER_QUESTION_KEY = 'simulatedTotalTimePerQuestion';

const DEFAULT_QUESTION_TIME = 30;

export default function Quiz() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const pasName = Array.isArray(params.pasName) ? params.pasName[0] : params.pasName;

  // Configurações do quiz
  const [quizTimerEnabled, setQuizTimerEnabled] = useState<boolean>(false);
  const [quizTimerValue, setQuizTimerValue] = useState<number>(DEFAULT_QUESTION_TIME);
  const [showExplanations, setShowExplanations] = useState<boolean>(true);
  const [showCorrectOnError, setShowCorrectOnError] = useState<boolean>(true);
  const [simulatedMode, setSimulatedMode] = useState<boolean>(false);
  const [simulatedTotalTimePerQuestion, setSimulatedTotalTimePerQuestion] = useState<number>(60);
  const [totalSimulatedTime, setTotalSimulatedTime] = useState<number>(0);
  const [configUpdateTrigger, setConfigUpdateTrigger] = useState<number>(0);

  // Estados do quiz
  const [score, setScore] = useState<number>(0);
  const [sessionScore, setSessionScore] = useState<number>(0);
  const [sessionTotalAnswered, setSessionTotalAnswered] = useState<number>(0);
  const [sessionStreak, setSessionStreak] = useState<number>(0);
  const [maxSessionStreak, setMaxSessionStreak] = useState<number>(0);
  const [showStreakMessage, setShowStreakMessage] = useState<boolean>(false);
  const [streakMessage, setStreakMessage] = useState<string>('');
  const [selectedAnswer, setSelectedAnswer] = useState<string | boolean | null>(null);
  const [tempSelectedAnswer, setTempSelectedAnswer] = useState<string | boolean | null>(null);
  const [showAnswerCard, setShowAnswerCard] = useState<boolean>(false);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [quizQuestions, setQuizQuestions] = useState<Question[]>([]);
  const [availableQuestions, setAvailableQuestions] = useState<Question[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [totalQuestions, setTotalQuestions] = useState<number>(0);
  const [showQuestionModal, setShowQuestionModal] = useState<boolean>(true);
  const [selectedQuestionCount, setSelectedQuestionCount] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(DEFAULT_QUESTION_TIME);
  const [isQuizActive, setIsQuizActive] = useState<boolean>(true);
  const [isAlertActive, setIsAlertActive] = useState<boolean>(false);

  // Carregar configurações do quiz
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const settings = await AsyncStorage.multiGet([
          QUIZ_TIMER_KEY,
          QUIZ_TIMER_VALUE_KEY,
          EXPLANATIONS_KEY,
          SHOW_CORRECT_ON_ERROR_KEY,
          SIMULATED_MODE_KEY,
          SIMULATED_TOTAL_TIME_PER_QUESTION_KEY,
        ]);
        const [
          timerEnabled, timerValue, explanations, correctOnError, simulated, simulatedTimePerQuestion
        ] = settings.map(setting => setting[1]);
        setQuizTimerEnabled(timerEnabled === 'true');
        setQuizTimerValue(timerValue ? parseInt(timerValue, 10) : DEFAULT_QUESTION_TIME);
        setShowExplanations(explanations !== 'false');
        setShowCorrectOnError(correctOnError !== 'false');
        setSimulatedMode(simulated === 'true');
        setSimulatedTotalTimePerQuestion(simulatedTimePerQuestion ? parseInt(simulatedTimePerQuestion, 10) : 60);
      } catch (error) {
        console.error('Erro ao carregar configurações:', error);
      }
    };
    loadSettings();
  }, [configUpdateTrigger]);

  // Carregar perguntas
  useEffect(() => {
    const loadQuestions = async () => {
      try {
        const questions = (await getQuestionsByPas(pasName)) as Question[];
        const parsedQuestions = questions.map(q => ({
          ...q,
          options: q.options && typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
        }));
        const shuffledQuestions = shuffleArray(parsedQuestions);
        setQuizQuestions(shuffledQuestions);
        setAvailableQuestions(shuffledQuestions);
        setTotalQuestions(shuffledQuestions.length);
      } catch (error) {
        console.error('Erro ao carregar perguntas:', error);
        Alert.alert('Erro', 'Não foi possível carregar as perguntas. Tente novamente.', [
          { text: 'OK', onPress: () => router.push('/(main)/home') }
        ]);
      }
    };
    loadQuestions();
  }, [pasName, router]);

  // Atualizar streak máximo
  useEffect(() => {
    if (sessionStreak > maxSessionStreak) {
      setMaxSessionStreak(sessionStreak);
    }
  }, [sessionStreak, maxSessionStreak]);

  // Calcular tempo total no modo simulado
  useEffect(() => {
    if (simulatedMode && selectedQuestionCount) {
      const totalTime = selectedQuestionCount * simulatedTotalTimePerQuestion;
      setTotalSimulatedTime(totalTime);
      setTimeLeft(totalTime);
    }
  }, [simulatedMode, selectedQuestionCount, simulatedTotalTimePerQuestion]);

  // Adicionar listener para o botão de voltar do Android apenas quando a tela de quiz estiver em foco
  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        if (quizFinished || showQuestionModal) {
          // Se o quiz já terminou ou o modal de seleção de perguntas está aberto, permite voltar normalmente
          setIsQuizActive(false); // Pausa o timer ao abandonar
          router.push('/(main)/home');
          return true;
        }
        // Exibe um alerta de confirmação antes de abandonar o quiz
        Alert.alert(
          'Alerta de Abandono',
          'Tem certeza que deseja abandonar a missão? Seu progresso neste quiz será perdido no espaço.',
          [
            { text: 'Retornar', onPress: () => { }, style: 'cancel' },
            { text: 'Abandonar', onPress: () => {
              setIsQuizActive(false); // Pausa o timer ao abandonar
              router.push('/(main)/home');
            } }
          ],
          { cancelable: false }
        );
        return true; // Indica que o evento foi tratado
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      return () => {
        subscription.remove(); // Remove o listener quando a tela perde foco
        // Não definir setIsQuizActive(false) aqui para evitar pausar o timer ao perder foco temporariamente
      };
    }, [quizFinished, showQuestionModal, router])
  );

  // Função para forçar atualização das configurações
  const updateConfigs = () => {
    setConfigUpdateTrigger(prev => prev + 1);
  };

  // Atualizar estatísticas do quiz apenas ao finalizar
  const updateQuizStatsOnFinish = async () => {
    try {
      const [currentTotal, currentCorrect] = await Promise.all([
        AsyncStorage.getItem(STORAGE_TOTAL_QUESTIONS_KEY),
        AsyncStorage.getItem(STORAGE_CORRECT_ANSWERS_KEY)
      ]);
      const newTotal = (currentTotal ? parseInt(currentTotal, 10) : 0) + sessionTotalAnswered;
      const newCorrect = (currentCorrect ? parseInt(currentCorrect, 10) : 0) + sessionScore;
      await Promise.all([
        AsyncStorage.setItem(STORAGE_TOTAL_QUESTIONS_KEY, newTotal.toString()),
        AsyncStorage.setItem(STORAGE_CORRECT_ANSWERS_KEY, newCorrect.toString())
      ]);
    } catch (error) {
      console.error('Erro ao atualizar estatísticas:', error);
      Alert.alert('Erro', 'Falha ao salvar estatísticas. Tente novamente.');
    }
  };

  // Lidar com tempo esgotado, verificando se o quiz ainda está ativo
  const handleTimeUp = () => {
    if (!isQuizActive) {
      console.log("Tempo esgotado, mas quiz já abandonado. Ignorando alerta.");
      return; // Não exibe alerta se o quiz não estiver ativo
    }
    if (simulatedMode) {
      setQuizFinished(true);
      updateQuizStatsOnFinish(); // Atualiza estatísticas ao finalizar por tempo esgotado
      setIsAlertActive(true); // Marca que um alerta está ativo
      Alert.alert('Tempo esgotado!', 'O tempo total do quiz no Modo Simulado acabou.', [
        { text: 'OK', onPress: () => setIsAlertActive(false) } // Libera o estado ao fechar o alerta
      ]);
    } else if (currentQuestion && !showAnswerCard && !isAlertActive) {
      setIsAlertActive(true); // Marca que um alerta está ativo
      Alert.alert('Tempo esgotado!', 'Você não respondeu a tempo. Esta pergunta será ignorada.', [
        {
          text: 'OK',
          onPress: () => {
            setIsAlertActive(false); // Libera o estado ao fechar o alerta
            if (!quizFinished) {
              setShowAnswerCard(false);
              selectNextQuestion(); // Avança para a próxima pergunta apenas após fechar o alerta
            }
          }
        }
      ]);
    }
  };

  // Iniciar quiz com número selecionado de perguntas
  const startQuizWithSelectedQuestions = () => {
    if (selectedQuestionCount && selectedQuestionCount > 0) {
      const limitedQuestions = quizQuestions.slice(0, selectedQuestionCount);
      setAvailableQuestions(limitedQuestions);
      setTotalQuestions(limitedQuestions.length);
      if (limitedQuestions.length > 0) {
        setCurrentQuestion(limitedQuestions[0]);
        setTimeLeft(simulatedMode ? selectedQuestionCount * simulatedTotalTimePerQuestion : quizTimerValue);
      } else {
        Alert.alert('Erro', 'Nenhuma pergunta disponível.');
        setQuizFinished(true);
      }
      setShowQuestionModal(false); // Ensure modal is closed
      console.log('Starting quiz with', limitedQuestions.length, 'questions, simulatedMode:', simulatedMode);
    } else {
      Alert.alert('Erro', 'Selecione um número válido de perguntas.');
    }
  };

  // Selecionar próxima pergunta
  const selectNextQuestion = () => {
    updateConfigs();
    if (availableQuestions.length <= 1) {
      setQuizFinished(true);
      updateQuizStatsOnFinish();
      return;
    }
    const remainingQuestions = currentQuestion
      ? availableQuestions.filter(q => q.id !== currentQuestion.id)
      : availableQuestions;
    if (remainingQuestions.length === 0) {
      setQuizFinished(true);
      updateQuizStatsOnFinish();
      return;
    }
    const randomIndex = Math.floor(Math.random() * remainingQuestions.length);
    let nextQuestion = remainingQuestions[randomIndex];
    if (nextQuestion.type === 'multiple' && nextQuestion.options) {
      nextQuestion = { ...nextQuestion, options: shuffleArray([...nextQuestion.options]) };
    }
    setCurrentQuestion(nextQuestion);
    setAvailableQuestions(remainingQuestions);
    setTempSelectedAnswer(null);
    setSelectedAnswer(null);
    setShowAnswerCard(false);
    setIsCorrect(null);
    if (!simulatedMode) {
      setTimeLeft(quizTimerValue);
    } else {
      // No modo simulado, o tempo restante é mantido como o tempo global
      // Mas garantimos que não seja menor que 0
      setTimeLeft(prev => (prev < 0 ? 0 : prev));
    }
  };

  // Selecionar opção de resposta
  const handleSelectOption = (answer: string | boolean) => {
    setTempSelectedAnswer(answer);
  };

  // Enviar resposta
  const handleSubmitAnswer = async () => {
    updateConfigs();
    if (tempSelectedAnswer === null || !currentQuestion) return;
    setSelectedAnswer(tempSelectedAnswer);
    let isAnswerCorrect = false;

    if (currentQuestion.type === 'multiple') {
      if (!currentQuestion.options || !currentQuestion.correctAnswer) {
        selectNextQuestion();
        return;
      }
      isAnswerCorrect = tempSelectedAnswer === currentQuestion.correctAnswer;
    } else if (currentQuestion.type === 'truefalse') {
      if (!currentQuestion.correctAnswer) {
        selectNextQuestion();
        return;
      }
      const correctAsBoolean = currentQuestion.correctAnswer.toLowerCase() === 'certo' ||
        currentQuestion.correctAnswer.toLowerCase() === 'verdadeiro' ||
        currentQuestion.correctAnswer.toLowerCase() === 'true';
      const selectedAsBoolean = typeof tempSelectedAnswer === 'boolean'
        ? tempSelectedAnswer
        : tempSelectedAnswer.toLowerCase() === 'certo' ||
        tempSelectedAnswer.toLowerCase() === 'verdadeiro' ||
        tempSelectedAnswer.toLowerCase() === 'true';
      isAnswerCorrect = selectedAsBoolean === correctAsBoolean;
    }
    setIsCorrect(isAnswerCorrect);
    setSessionTotalAnswered(prev => prev + 1);
    setShowStreakMessage(false);
    if (isAnswerCorrect) {
      setScore(prev => prev + 1);
      setSessionScore(prev => prev + 1);
      setSessionStreak(prev => {
        const newStreak = prev + 1;
        if (!simulatedMode) {
          if (newStreak === 3) {
            setStreakMessage("Decolagem completa! 3 acertos em sequência 🚀💫");
            setShowStreakMessage(true);
            setTimeout(() => setShowStreakMessage(false), 3000);
          } else if (newStreak === 5) {
            setStreakMessage("Você entrou em órbita! 5 acertos seguidos 🌍🛰️");
            setShowStreakMessage(true);
            setTimeout(() => setShowStreakMessage(false), 3000);
          }
        }
        return newStreak;
      });
    } else {
      setSessionStreak(0);
    }
    setShowAnswerCard(true);
    if (simulatedMode) {
      setTimeout(() => {
        if (!quizFinished) {
          setShowAnswerCard(false);
          selectNextQuestion();
        }
      }, 1000); // Aumentado para 1000ms para evitar conflitos
    }
  };

  // Sair do quiz sem salvar estatísticas
  const handleExit = () => {
    setIsQuizActive(false); // Pausa o timer ao abandonar o quiz
    router.push('/(main)/home');
  };

  // Normalizar resposta correta
  const normalizeCorrectAnswer = (answer: string | null, type: 'multiple' | 'truefalse') => {
    if (type === 'truefalse' && answer) {
      const lowerAnswer = answer.toLowerCase();
      return lowerAnswer === 'certo' || lowerAnswer === 'verdadeiro' || lowerAnswer === 'true';
    }
    return answer;
  };

  if (quizFinished) {
    return (
      <SafeAreaView style={styles.container}>
        <ResultScreen
          sessionScore={sessionScore}
          sessionTotalAnswered={sessionTotalAnswered}
          sessionStreak={maxSessionStreak}
          onRestart={handleExit}
        />
      </SafeAreaView>
    );
  }

  if (!quizQuestions.length || showQuestionModal) {
    return (
      <SafeAreaView style={styles.container}>
        <ProgressBar progress={0} style={styles.progressBar} color="#1f53bd" />
        <Text style={styles.progressText}>0/{quizQuestions.length}</Text>
        <QuestionCountModal
          visible={showQuestionModal}
          totalQuestions={quizQuestions.length}
          onSelectCount={setSelectedQuestionCount}
          selectedCount={selectedQuestionCount}
          onStart={startQuizWithSelectedQuestions}
          onClose={() => {
            setShowQuestionModal(false);
            setIsQuizActive(false); // Pausa o timer ao fechar o modal e voltar para home
            router.push('/(main)/home');
          }}
        />
      </SafeAreaView>
    );
  }

  if (!currentQuestion) {
    return (
      <SafeAreaView style={styles.container}>
        <ProgressBar progress={0} style={styles.progressBar} color="#1f53bd" />
        <Text style={styles.progressText}>0/{totalQuestions}</Text>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Carregando Missão do {pasName}...</Text>
        </View>
      </SafeAreaView>
    );
  }

  const currentQuestionIndex = totalQuestions - availableQuestions.length;
  const progress = totalQuestions > 0 ? (currentQuestionIndex + (showAnswerCard ? 1 : 0)) / totalQuestions : 0;

  // Lógica de feedback ajustada
  const showFeedback = !simulatedMode && showCorrectOnError;
  const showOnlyCorrect = showFeedback && !showExplanations;
  const showVisualFeedback = !simulatedMode && showCorrectOnError;
  const showSelectedHighlight = !simulatedMode && !showCorrectOnError;
  
  return (
    <SafeAreaView style={styles.container}>
      <ProgressBar progress={progress} style={styles.progressBar} color="#1f53bd" />
      <Text style={styles.progressText}>{currentQuestionIndex + 1}/{totalQuestions}</Text>
      <QuizTimer
        enabled={simulatedMode || quizTimerEnabled}
        running={isQuizActive && (simulatedMode ? !quizFinished && !showQuestionModal : !showAnswerCard)}
        duration={simulatedMode ? totalSimulatedTime : quizTimerValue}
        onTimeUp={handleTimeUp}
        timeLeft={timeLeft}
        setTimeLeft={setTimeLeft}
        isGlobalTimer={simulatedMode}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <QuestionCard question={currentQuestion.question} />
        <OptionsContainer
          question={currentQuestion}
          selectedAnswer={tempSelectedAnswer}
          onAnswer={handleSelectOption}
          isAnswered={showAnswerCard}
          isCorrect={showVisualFeedback ? isCorrect : null}
          correctAnswer={showVisualFeedback ? normalizeCorrectAnswer(currentQuestion.correctAnswer, currentQuestion.type) : null}
          showVisualFeedback={showVisualFeedback}
          showSelectedHighlight={showSelectedHighlight}
        />
        {tempSelectedAnswer !== null && !showAnswerCard && (
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmitAnswer}
            activeOpacity={0.6}
            accessibilityLabel="Confirmar resposta"
            accessibilityHint="Confirma a resposta selecionada"
            accessibilityRole="button"
          >
            <Text style={styles.submitButtonText}>Responder</Text>
          </TouchableOpacity>
        )}
        {showAnswerCard && showFeedback && (
          <AnswerCard
            correctAnswer={currentQuestion.correctAnswer}
            explanation={showOnlyCorrect ? undefined : currentQuestion.explanation}
            isCorrect={isCorrect}
            showOnlyCorrect={showOnlyCorrect}
          />
        )}
        {showStreakMessage && (
          <StreakMessage
            show={showStreakMessage}
            message={streakMessage}
            onHide={() => setShowStreakMessage(false)}
          />
        )}
      </ScrollView>
      {showAnswerCard && !simulatedMode && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.quitButton}
            onPress={handleExit}
            activeOpacity={0.6}
            accessibilityLabel="Desistir do quiz"
            accessibilityHint="Volta para a tela inicial"
            accessibilityRole="button"
          >
            <Text style={styles.quitButtonText}>Desistir</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={selectNextQuestion}
            activeOpacity={0.6}
            accessibilityLabel="Ir para a próxima questão"
            accessibilityHint="Avança para a próxima questão do quiz"
            accessibilityRole="button"
          >
            <Text style={styles.nextButtonText}>Próxima</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: { flex: 1, backgroundColor: '#f9fafb' },
  progressBar: { height: 8, borderRadius: 4, marginTop: 16, width: '90%', alignSelf: 'center' },
  progressText: { marginTop: 4, fontSize: 14, textAlign: 'center', color: '#555', fontWeight: '500', width: '90%', alignSelf: 'center' },
  scrollContent: { paddingVertical: 20, paddingHorizontal: 15, alignItems: 'center', width: '100%', maxWidth: 600, paddingBottom: 100, flexGrow: 1 },
  submitButton: { backgroundColor: '#1f53bd', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 8, marginTop: 20, alignSelf: 'center', elevation: 2, maxWidth: 300 },
  submitButtonText: { fontSize: 16, fontWeight: '600', color: '#ffffff', textAlign: 'center' },
  buttonContainer: { flexDirection: 'row', justifyContent: 'center', gap: 10, padding: 10, borderTopWidth: 1, borderTopColor: '#e5e7eb', width: '100%', backgroundColor: '#f9fafb', alignSelf: 'center' },
  nextButton: { backgroundColor: '#1f53bd', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, flex: 1, maxWidth: 150 },
  nextButtonText: { fontSize: 16, fontWeight: '600', color: '#ffffff', textAlign: 'center' },
  quitButton: { backgroundColor: '#e5e7eb', paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, flex: 1, maxWidth: 150 },
  quitButtonText: { fontSize: 16, fontWeight: '600', color: '#5a6b8c', textAlign: 'center' },
  loadingContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 50, width: '90%', alignSelf: 'center' },
  loadingText: { marginTop: 10, fontSize: 16, color: '#555', textAlign: 'center', flexShrink: 1 },
});
