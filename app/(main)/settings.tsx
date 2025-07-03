import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Alert, TouchableOpacity, Text, StyleSheet, ScrollView, Dimensions, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, usePathname } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';

import StatCard from '../../components/settings/StatsCard';
import SettingsItem from '../../components/settings/SettingsItem';
import SettingsButton from '../../components/settings/SettingsButton';
import ClearButton from '../../components/settings/ClearButton';
import AboutModal from '../../components/settings/AboutModal';
import ReusableModal from '@/components/ReusableModal';

// Constantes de armazenamento
const STORAGE_KEYS = {
  SCORE: 'quizScore',
  TOTAL_QUESTIONS: 'totalQuestionsAnswered',
  CORRECT_ANSWERS: 'correctAnswers',
  QUIZ_TIMER: 'quizTimerEnabled',
  QUIZ_TIMER_VALUE: 'quizTimerValue',
  SYNC_TIMESTAMP: 'lastSyncTimestamp',
  EXPLANATIONS: 'showExplanations',
  SHOW_CORRECT_ON_ERROR: 'showCorrectOnError',
  SIMULATED_MODE: 'simulatedMode',
};

// Hook personalizado para gerenciar estado e lógica de configurações
const useSettings = () => {
  const [quizTimerEnabled, setQuizTimerEnabled] = useState(false);
  const [quizTimerValue, setQuizTimerValue] = useState(30);
  const [showExplanations, setShowExplanations] = useState(true); // Ativo por padrão
  const [showCorrectOnError, setShowCorrectOnError] = useState(true); // Ativo por padrão
  const [simulatedMode, setSimulatedMode] = useState(false);
  const [lastSyncDate, setLastSyncDate] = useState<string | null>(null);
  const [stats, setStats] = useState({
    totalQuestions: 0,
    correctAnswers: 0,
    precision: '0',
    errors: 0,
  });
  const [error, setError] = useState<string | null>(null);
  const [renderKey, setRenderKey] = useState(0);
  const pathname = usePathname();

  useEffect(() => {
    const loadSettingsData = async () => {
      try {
        const [
          total, correct, timerEnabled, timerValue, syncTimestamp,
          explanations, correctOnError, simulated,
        ] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.TOTAL_QUESTIONS),
          AsyncStorage.getItem(STORAGE_KEYS.CORRECT_ANSWERS),
          AsyncStorage.getItem(STORAGE_KEYS.QUIZ_TIMER),
          AsyncStorage.getItem(STORAGE_KEYS.QUIZ_TIMER_VALUE),
          AsyncStorage.getItem(STORAGE_KEYS.SYNC_TIMESTAMP),
          AsyncStorage.getItem(STORAGE_KEYS.EXPLANATIONS),
          AsyncStorage.getItem(STORAGE_KEYS.SHOW_CORRECT_ON_ERROR),
          AsyncStorage.getItem(STORAGE_KEYS.SIMULATED_MODE),
        ]);

        const totalNum = total ? parseInt(total, 10) : 0;
        const correctNum = correct ? parseInt(correct, 10) : 0;
        const errorsNum = totalNum - correctNum;

        setStats({
          totalQuestions: totalNum,
          correctAnswers: correctNum,
          precision: totalNum > 0 ? `${((correctNum / totalNum) * 100).toFixed(1)}` : '0',
          errors: errorsNum >= 0 ? errorsNum : 0,
        });
        setQuizTimerEnabled(timerEnabled === 'true');
        setQuizTimerValue(timerValue ? parseInt(timerValue, 10) : 30);
        setShowExplanations(explanations !== null ? explanations === 'true' : true);
        setShowCorrectOnError(correctOnError !== null ? correctOnError === 'true' : true);
        setSimulatedMode(simulated === 'true');
        setLastSyncDate(syncTimestamp ? formatDate(syncTimestamp) : null);
      } catch (err) {
        console.error('[SettingsScreen] Erro ao carregar dados:', err);
        setError('Falha ao carregar configurações.');
      }
    };
    loadSettingsData();
  }, []);

  useEffect(() => {
    const saveSettingsData = async () => {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.QUIZ_TIMER, quizTimerEnabled.toString()),
        AsyncStorage.setItem(STORAGE_KEYS.QUIZ_TIMER_VALUE, quizTimerValue.toString()),
        AsyncStorage.setItem(STORAGE_KEYS.EXPLANATIONS, showExplanations.toString()),
        AsyncStorage.setItem(STORAGE_KEYS.SHOW_CORRECT_ON_ERROR, showCorrectOnError.toString()),
        AsyncStorage.setItem(STORAGE_KEYS.SIMULATED_MODE, simulatedMode.toString()),
      ]);
    };
    saveSettingsData();
  }, [quizTimerEnabled, quizTimerValue, showExplanations, showCorrectOnError, simulatedMode]);

  useEffect(() => {
    if (simulatedMode) {
      setShowExplanations(false);
      setShowCorrectOnError(false);
      setQuizTimerEnabled(false);
    }
    setRenderKey((prev: number) => prev + 1);
  }, [simulatedMode]);

  useEffect(() => {
    if (!showCorrectOnError) {
      setShowExplanations(false);
    }
    setRenderKey((prev: number) => prev + 1);
  }, [showCorrectOnError]);

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  };

  return {
    quizTimerEnabled, setQuizTimerEnabled, quizTimerValue, setQuizTimerValue,
    showExplanations, setShowExplanations, showCorrectOnError, setShowCorrectOnError,
    simulatedMode, setSimulatedMode, lastSyncDate, setLastSyncDate,
    stats, setStats, error, setError, formatDate, renderKey, setRenderKey, pathname
  };
};

export default function SettingsScreen() {
  const router = useRouter();
  const {
    quizTimerEnabled, setQuizTimerEnabled, quizTimerValue, setQuizTimerValue,
    showExplanations, setShowExplanations, showCorrectOnError, setShowCorrectOnError,
    simulatedMode, setSimulatedMode, lastSyncDate, setLastSyncDate,
    stats, setStats, error, setError, formatDate, renderKey, setRenderKey, pathname
  } = useSettings();

  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [showStatsSection, setShowStatsSection] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const disabledBySimulatedStyle: ViewStyle = useMemo(() => ({
    borderWidth: simulatedMode ? 1 : 0,
    borderColor: simulatedMode ? '#dc2626' : 'transparent',
    borderRadius: 10,
    overflow: 'hidden',
    elevation: 0,
    backgroundColor: '#fff',
  }), [simulatedMode]);

  const timerEnabledStyle: ViewStyle = useMemo(() => quizTimerEnabled ? ({
    backgroundColor: '#e0e7ff', borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    padding: 16, marginHorizontal: 0, minHeight: 80, borderTopWidth: 0, position: 'relative',
    top: -20, zIndex: -1, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'flex-start',
    overflow: 'hidden', elevation: 0, shadowOpacity: 0,
  }) : ({}), [quizTimerEnabled]);

  const simulatedInfoStyle: ViewStyle = useMemo(() => simulatedMode ? ({
    backgroundColor: '#e0e7ff', borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    padding: 16, marginHorizontal: 0, minHeight: 80, borderTopWidth: 0, position: 'relative',
    top: -20, zIndex: -1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start',
    overflow: 'hidden', elevation: 0, shadowOpacity: 0,
  }) : ({}), [simulatedMode]);

  const statsSectionStyle: ViewStyle = useMemo(() => showStatsSection ? ({
    backgroundColor: '#e0e7ff', borderBottomLeftRadius: 10, borderBottomRightRadius: 10,
    padding: 16, marginHorizontal: 0, minHeight: 80, borderTopWidth: 0, position: 'relative',
    top: -15, zIndex: -1, flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'flex-start',
    overflow: 'hidden', elevation: 0, shadowOpacity: 0,
  }) : ({}), [showStatsSection]);

  const resetAllData = useCallback(() => {
    Alert.alert(
      'Confirmar Limpeza Completa',
      'Tem certeza que deseja limpar TODOS os dados? Isso redefinirá o progresso e restaurará todas as configurações para os valores padrão.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar', style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.clear();
              setStats({ totalQuestions: 0, correctAnswers: 0, precision: '0', errors: 0 });
              setQuizTimerEnabled(false);
              setQuizTimerValue(30);
              setShowExplanations(true);
              setShowCorrectOnError(true);
              setSimulatedMode(false);
              setLastSyncDate(null);
              setSuccessMessage('Todos os dados foram limpos com sucesso! Configurações restauradas para os valores padrão.');
              setError(null);
            } catch (err) {
              console.error('[SettingsScreen] Erro ao limpar todos os dados:', err);
              setError('Falha ao limpar os dados. Tente novamente.');
              setSuccessMessage(null);
            }
          },
        },
      ]
    );
  }, [setStats, setQuizTimerEnabled, setQuizTimerValue, setShowExplanations, setShowCorrectOnError, setSimulatedMode, setLastSyncDate, setError, setSuccessMessage]);

  const handleFeedbackChange = (value: boolean) => {
    setShowCorrectOnError(value);
    setShowExplanations(value);
    setRenderKey((prev: number) => prev + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => {
              if (pathname && pathname.includes('quiz')) {
                router.push('/(main)/home');
              } else {
                router.back();
              }
            }}
          >
            <Ionicons name="arrow-back" size={24} color="#333" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Configurações</Text>
          <View style={{ width: 24 }} />
        </View>

        {error && (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={20} color="#dc2626" style={styles.feedbackIcon} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {successMessage && (
          <View style={styles.successBox}>
            <Ionicons name="checkmark-circle-outline" size={20} color="#065f46" style={styles.feedbackIcon} />
            <Text style={styles.successText}>{successMessage}</Text>
          </View>
        )}

        <TouchableOpacity style={styles.statsButton} onPress={() => setShowStatsSection(!showStatsSection)}>
          <Text style={styles.statsButtonText}>Estatísticas</Text>
          <Ionicons name={showStatsSection ? 'chevron-up' : 'chevron-down'} size={20} color="#333" />
        </TouchableOpacity>

        {showStatsSection && (
          <View style={[statsSectionStyle, { marginTop: 0, marginBottom: 6 }]}>
            <StatCard totalQuestions={stats.totalQuestions} correctAnswers={stats.correctAnswers}
              errors={stats.errors} precision={stats.precision} />
          </View>
        )}

        <Text style={styles.sectionTitle}>Configurações do Quiz</Text>
        <SettingsItem key={`timer-${renderKey}`} label="Tempo por Pergunta"
          description={`Exiba um tempo customizado por pergunta, ajustável em segundos.`}
          value={quizTimerEnabled} onValueChange={setQuizTimerEnabled} disabled={simulatedMode}
          containerStyle={simulatedMode ? disabledBySimulatedStyle : {}} />
        {quizTimerEnabled && (
          <View style={[{ marginTop: 0, marginBottom: 6 }, simulatedMode ? disabledBySimulatedStyle : {}, timerEnabledStyle]}>
            {[15, 30, 60, 90].map((v) => (
              <TouchableOpacity key={v} style={{
                backgroundColor: quizTimerValue === v ? '#6366f1' : '#eef2ff',
                padding: 8, borderRadius: 8, marginRight: 10,
              }} onPress={() => setQuizTimerValue(v)} disabled={simulatedMode}>
                <Text style={{ color: quizTimerValue === v ? '#ffffff' : '#3730a3', fontWeight: 'bold' }}>{v}s</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        <SettingsItem key={`feedback-${renderKey}`} label="Mostrar Feedback"
          description="Exibe a resposta correta e uma explicação ao final de cada pergunta."
          value={showCorrectOnError} onValueChange={handleFeedbackChange} disabled={simulatedMode}
          containerStyle={simulatedMode ? disabledBySimulatedStyle : {}} />
        <SettingsItem key={`simulated-${renderKey}`} label="Modo Simulado"
          description="Neste modo, não haverá feedback imediato durante a prova. Você terá cerca de 1 minuto por pergunta. Ao final, será exibido um resumo com a quantidade total de acertos e erros."
          value={simulatedMode} onValueChange={setSimulatedMode} />
        {simulatedMode && (
          <View style={[{ marginTop: 0, marginBottom: 6 }, simulatedInfoStyle]}>
            <Text style={{ color: '#3730a3', fontSize: 13 }}>
              <Text style={{ fontWeight: 'bold' }}>Modo Simulado:</Text> Ambiente de prova real: sem correção durante o quiz, sem feedback imediato e com resumo final. Tipo A: 1 erro anula 1 acerto. Tipo C: +2 por acerto, -0,667 por erro. Tempo estimado: cerca de 1 minuto por questão.
            </Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>Manutenção</Text>
        <ClearButton label="Restaurar Padrões" onPress={resetAllData} />

        <Text style={styles.sectionTitle}>Informações e Suporte</Text>
        <SettingsButton label="Conheça o NAVE PAS" onPress={() => setShowAboutModal(true)} />
        <SettingsButton label="Mande seu feedback" onPress={() => setShowFeedbackModal(true)} />
        {lastSyncDate && <Text style={styles.syncInfo}>Última sincronização: {lastSyncDate}</Text>}
        <AboutModal visible={showAboutModal} onClose={() => setShowAboutModal(false)} />
        <ReusableModal visible={showFeedbackModal} onClose={() => setShowFeedbackModal(false)} mode="feedback" />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 30, justifyContent: 'space-between' },
  headerTitle: { fontSize: 20, fontWeight: 'bold', color: '#333', textAlign: 'center', flex: 1 },
  sectionTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginTop: 20, marginBottom: 10, paddingLeft: 10, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' },
  errorBox: { backgroundColor: '#fee2e2', padding: 12, borderRadius: 8, marginBottom: 15, flexDirection: 'row', alignItems: 'center' },
  errorText: { color: '#dc2626', fontSize: 14, textAlign: 'center', flex: 1 },
  successBox: { backgroundColor: '#d1fae5', padding: 12, borderRadius: 8, marginBottom: 15, flexDirection: 'row', alignItems: 'center' },
  successText: { color: '#065f46', fontSize: 14, textAlign: 'center', flex: 1 },
  feedbackIcon: { marginRight: 10 },
  syncInfo: { fontSize: 12, color: '#666', textAlign: 'center', marginTop: 5, marginBottom: 10 },
  statsButton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff', padding: 16, borderRadius: 10, marginBottom: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4 },
  statsButtonText: { fontSize: 16, fontWeight: '600', color: '#333' },
});
