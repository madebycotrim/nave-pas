import React, { useEffect, useState, useCallback, useRef } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View, BackHandler } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Rect } from 'react-native-svg';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useLocalSearchParams, useRouter, useFocusEffect } from 'expo-router';

import AnswerCard from '../../components/quiz/AnswerCard';
import OptionsContainer from '../../components/quiz/OptionsContainer';
import QuestionCard from '../../components/quiz/QuestionCard';
import QuestionCountModal from '../../components/quiz/QuestionCountModal';
import ResultScreen from '../../components/quiz/ResultScreen';
import StreakMessage from '../../components/quiz/StreakMessage';
import AdvancedTimer from '../../components/quiz/AdvancedTimer';

import { getQuestionsByPas } from '../../database/db';

// Tipagem explícita
interface Question {
  id: number;
  pas: string;
  question: string;
  options: string[] | null;
  correctAnswer: string | null;
  type: 'multiple' | 'truefalse';
  explanation?: string;
}

// Componente de Progresso Personalizado usando react-native-svg
interface CustomProgressBarProps {
  progress: number; // Valor entre 0 e 1
  style?: object;
  color?: string;
}

const CustomProgressBar: React.FC<CustomProgressBarProps> = ({ progress, style, color = "#1f53bd" }) => {
  const height = 8; // Altura da barra de progresso (conforme estilo original)

  return (
    <View style={[styles.progressBarContainer, style]}>
      <Svg width="100%" height={height}>
        <Rect
          x="0"
          y="0"
          width="100%"
          height={height}
          fill="#e0e0e0" // Cor de fundo da barra
          rx="4" // Bordas arredondadas
          ry="4"
        />
        <Rect
          x="0"
          y="0"
          width={`${progress * 100}%`}
          height={height}
          fill={color} // Cor do progresso
          rx="4"
          ry="4"
        />
      </Svg>
    </View>
  );
};

// Função utilitária para embaralhar array
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) { 
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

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
  const [showExplanations, setShowExplanations] = useState<boolean>(false);
  const [showCorrectOnError, setShowCorrectOnError] = useState<boolean>(false);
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
  const [timerKey, setTimerKey] = useState<number>(0); // Chave para forçar reinício do timer por pergunta
  // Estados para rastrear pontuação por tipo de questão (para modo simulado)
  const [trueFalseCorrect, setTrueFalseCorrect] = useState<number>(0);
  const [trueFalseIncorrect, setTrueFalseIncorrect] = useState<number>(0);
  const [trueFalseBlank, setTrueFalseBlank] = useState<number>(0);
  const [multipleChoiceCorrect, setMultipleChoiceCorrect] = useState<number>(0);
  const [multipleChoiceIncorrect, setMultipleChoiceIncorrect] = useState<number>(0);
  const [multipleChoiceBlank, setMultipleChoiceBlank] = useState<number>(0);

  // Ref para evitar updates em componentes desmontados
  const isMounted = useRef(true);

  // Carregar configurações do quiz
  useEffect(() => {
    isMounted.current = true;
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
        if (!isMounted.current) return;
        setQuizTimerEnabled(timerEnabled === 'true');
        setQuizTimerValue(timerValue ? parseInt(timerValue, 10) : DEFAULT_QUESTION_TIME);
        setShowExplanations(explanations === 'true');
        setShowCorrectOnError(correctOnError === 'true');
        setSimulatedMode(simulated === 'true');
        setSimulatedTotalTimePerQuestion(simulatedTimePerQuestion ? parseInt(simulatedTimePerQuestion, 10) : 60);
      } catch (error) {
        if (isMounted.current) {
          console.error('Erro ao carregar configurações:', error);
        }
      }
    };
    loadSettings();
    return () => { isMounted.current = false; };
  }, [configUpdateTrigger]);

  // Carregar perguntas
  useEffect(() => {
    isMounted.current = true;
    const loadQuestions = async () => {
      try {
        const questions = (await getQuestionsByPas(pasName)) as Question[];
        const parsedQuestions = questions.map(q => ({
          ...q,
          options: q.options && typeof q.options === 'string' ? JSON.parse(q.options) : q.options,
        }));
        const shuffledQuestions = shuffleArray(parsedQuestions);
        if (isMounted.current) {
          setQuizQuestions(shuffledQuestions);
          setAvailableQuestions(shuffledQuestions);
          setTotalQuestions(shuffledQuestions.length);
        }
      } catch (error) {
        if (isMounted.current) {
          console.error('Erro ao carregar perguntas:', error);
          Alert.alert('Erro', 'Não foi possível carregar as perguntas. Tente novamente.', [
            { text: 'OK', onPress: () => router.push('/(main)/home') }
          ]);
        }
      }
    };
    loadQuestions();
    return () => { isMounted.current = false; };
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

  // Listener para o botão de voltar do Android
  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        if (quizFinished || showQuestionModal) {
          setIsQuizActive(false);
          router.push('/(main)/home');
          return true;
        }
        Alert.alert(
          'Alerta de Abandono',
          'Tem certeza que deseja abandonar a missão? Seu progresso neste quiz será perdido no espaço.',
          [
            { text: 'Retornar', style: 'cancel' },
            {
              text: 'Abandonar', onPress: () => {
                setIsQuizActive(false);
                router.push('/(main)/home');
              }
            }
          ],
          { cancelable: false }
        );
        return true;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      return () => {
        subscription.remove();
      };
    }, [quizFinished, showQuestionModal, router])
  );

  // Função wrapper para onSelectCount (corrige tipagem)
  const handleSelectCount = useCallback((count: number) => {
    setSelectedQuestionCount(count);
  }, []);

  // Forçar atualização das configurações
  const updateConfigs = useCallback(() => {
    setConfigUpdateTrigger(prev => prev + 1);
  }, [configUpdateTrigger]);

  // Atualizar estatísticas do quiz apenas ao finalizar
  const updateQuizStatsOnFinish = useCallback(async () => {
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
      if (isMounted.current) {
        console.error('Erro ao atualizar estatísticas:', error);
        Alert.alert('Erro', 'Falha ao salvar estatísticas. Tente novamente.');
      }
    }
  }, [sessionTotalAnswered, sessionScore]);

  // Selecionar próxima pergunta
  const selectNextQuestion = useCallback(() => {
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
      setTimeLeft(quizTimerValue); // Reinicia o tempo para cada pergunta no modo não simulado
      setTimerKey(prev => prev + 1); // Força reinício do timer por pergunta
    }
  }, [availableQuestions, currentQuestion, simulatedMode, quizTimerValue, updateConfigs, updateQuizStatsOnFinish, timerKey]);

  // Lidar com tempo esgotado
  const handleTimeUp = useCallback(async () => {
    if (!isQuizActive) return;
    if (simulatedMode) {
      setQuizFinished(true);
      updateQuizStatsOnFinish();
      setIsAlertActive(true);
      Alert.alert('Tempo esgotado!', 'O tempo total do quiz no Modo Simulado acabou.', [
        { text: 'OK', onPress: () => setIsAlertActive(false) }
      ]);
    } else if (currentQuestion && !showAnswerCard && !isAlertActive) {
      setIsAlertActive(true);
      Alert.alert('Tempo esgotado!', 'Você não respondeu a tempo. Esta pergunta será ignorada.', [
        {
          text: 'OK',
          onPress: () => {
            setIsAlertActive(false);
            if (!quizFinished) {
              setShowAnswerCard(false);
              selectNextQuestion();
            }
          }
        }
      ]);
    }
  }, [isQuizActive, simulatedMode, currentQuestion, showAnswerCard, isAlertActive, quizFinished, selectNextQuestion, updateQuizStatsOnFinish, totalSimulatedTime]);

  // Iniciar quiz com número selecionado de perguntas
  const startQuizWithSelectedQuestions = useCallback(() => {
    setShowQuestionModal(false);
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
    } else {
      Alert.alert('Erro', 'Selecione um número válido de perguntas.');
    }
  }, [selectedQuestionCount, quizQuestions, simulatedMode, simulatedTotalTimePerQuestion, quizTimerValue]);

  // Selecionar opção de resposta
  const handleSelectOption = useCallback((answer: string | boolean) => {
    setTempSelectedAnswer(answer);
  }, []);

  // Enviar resposta
  const handleSubmitAnswer = useCallback(() => {
    updateConfigs();
    if (tempSelectedAnswer === null || !currentQuestion) return;
    // Verifica se a resposta é "Em Branco"
    if (tempSelectedAnswer === 'em_branco' || tempSelectedAnswer === 'Em Branco') {
      setSelectedAnswer(tempSelectedAnswer);
      setIsCorrect(null); // Nem correto nem incorreto
      // Não incrementa sessionTotalAnswered para "Em Branco" no modo simulado
      if (!simulatedMode) {
        setSessionTotalAnswered(prev => prev + 1);
      } else {
        // Incrementa a contagem de "Em Branco" no modo simulado
        if (currentQuestion.type === 'truefalse') {
          setTrueFalseBlank(prev => prev + 1);
        } else {
          setMultipleChoiceBlank(prev => prev + 1);
        }
      }
      setShowAnswerCard(true);
      if (simulatedMode) {
        setTimeout(() => {
          if (!quizFinished) {
            setShowAnswerCard(false);
            selectNextQuestion();
          }
        }, 1000);
      }
      return;
    }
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
      if (currentQuestion.type === 'truefalse') {
        setTrueFalseCorrect(prev => prev + 1);
      } else {
        setMultipleChoiceCorrect(prev => prev + 1);
      }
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
      if (currentQuestion.type === 'truefalse') {
        setTrueFalseIncorrect(prev => prev + 1);
      } else {
        setMultipleChoiceIncorrect(prev => prev + 1);
      }
      setSessionStreak(0);
    }
    setShowAnswerCard(true);
    if (simulatedMode) {
      setTimeout(() => {
        if (!quizFinished) {
          setShowAnswerCard(false);
          selectNextQuestion();
        }
      }, 1000);
    }
  }, [tempSelectedAnswer, currentQuestion, selectNextQuestion, simulatedMode, quizFinished, updateConfigs, sessionStreak]);

  // Sair do quiz sem salvar estatísticas
  const handleExit = useCallback(() => {
    setIsQuizActive(false);
    router.push('/(main)/home');
  }, [router]);

  // Normalizar resposta correta
  const normalizeCorrectAnswer = useCallback(
    (answer: string | null, type: 'multiple' | 'truefalse') => {
      if (type === 'truefalse' && answer) {
        const lowerAnswer = answer.toLowerCase();
        return lowerAnswer === 'certo' || lowerAnswer === 'verdadeiro' || lowerAnswer === 'true';
      }
      return answer;
    },
    []
  );

  if (quizFinished) {
    return (
      <SafeAreaView style={styles.container}>
        <ResultScreen
          sessionScore={sessionScore}
          sessionTotalAnswered={sessionTotalAnswered}
          sessionStreak={maxSessionStreak}
          onRestart={handleExit}
          simulatedMode={simulatedMode}
          trueFalseCorrect={trueFalseCorrect}
          trueFalseIncorrect={trueFalseIncorrect}
          trueFalseBlank={trueFalseBlank}
          multipleChoiceCorrect={multipleChoiceCorrect}
          multipleChoiceIncorrect={multipleChoiceIncorrect}
          multipleChoiceBlank={multipleChoiceBlank}
        />
      </SafeAreaView>
    );
  }

  if (!quizQuestions.length || showQuestionModal) {
    return (
      <SafeAreaView style={styles.container}>
        <CustomProgressBar progress={0} style={styles.progressBar} />
        <Text style={styles.progressText}>0/{quizQuestions.length}</Text>
        <QuestionCountModal
          visible={showQuestionModal}
          totalQuestions={quizQuestions.length}
          onSelectCount={handleSelectCount}
          selectedCount={selectedQuestionCount}
          onStart={startQuizWithSelectedQuestions}
          onClose={() => {
            setShowQuestionModal(false);
            setIsQuizActive(false);
            router.push('/(main)/home');
          }}
          simulatedMode={simulatedMode}
        />
      </SafeAreaView>
    );
  }

  if (!currentQuestion) {
    return (
      <SafeAreaView style={styles.container}>
        <CustomProgressBar progress={0} style={styles.progressBar} />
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

  const showFeedback = !simulatedMode && showCorrectOnError;
  const showOnlyCorrect = showFeedback && !showExplanations;
  const showVisualFeedback = !simulatedMode && showCorrectOnError;
  const showSelectedHighlight = !simulatedMode && !showCorrectOnError;

  return (
    <SafeAreaView style={styles.container}>
      <CustomProgressBar progress={progress} style={styles.progressBar} />
      <Text style={styles.progressText}>{currentQuestionIndex + 1}/{totalQuestions}</Text>
      {(simulatedMode || quizTimerEnabled) && (
        <AdvancedTimer
          key={simulatedMode ? 'simulated-timer' : `question-timer-${timerKey}`} // Chave única para reiniciar o timer por pergunta
          duration={(simulatedMode ? totalSimulatedTime : quizTimerValue) * 1000} // Converta segundos para milissegundos
          onComplete={handleTimeUp}
          running={isQuizActive && (simulatedMode ? !quizFinished && !showQuestionModal : !showAnswerCard)}
          isGlobalTimer={simulatedMode}
        />
      )}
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
          simulatedMode={simulatedMode} // Passa a propriedade para exibir a opção "Em Branco" no modo simulado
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

// Estilos
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  progressBarContainer: { height: 8, borderRadius: 4, marginTop: 16, width: '90%', alignSelf: 'center', overflow: 'hidden' },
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
