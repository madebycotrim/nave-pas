import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { pasInfo } from '@/utils/obras';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Intro() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [expanded, setExpanded] = useState(false);
  const [worksModalVisible, setWorksModalVisible] = useState(false);
  const [quizSettings, setQuizSettings] = useState({
    quizTimerEnabled: false,
    quizTimerValue: 0,
    showExplanations: false,
    simulatedMode: false,
  });
  const [loadingSettings, setLoadingSettings] = useState(true);

  const pasName = Array.isArray(params.pasName) ? params.pasName[0] : params.pasName;
  const info = pasInfo[pasName] || pasInfo['PAS 1'];

  useEffect(() => {
    const loadQuizSettings = async () => {
      try {
        const timerEnabled = await AsyncStorage.getItem('quizTimerEnabled');
        const timerValue = await AsyncStorage.getItem('quizTimerValue');
        const explanations = await AsyncStorage.getItem('showExplanations');
        const simulated = await AsyncStorage.getItem('simulatedMode');

        setQuizSettings({
          quizTimerEnabled: timerEnabled ? JSON.parse(timerEnabled) : false,
          quizTimerValue: timerValue ? parseInt(timerValue, 10) : 0,
          showExplanations: explanations ? JSON.parse(explanations) : false,
          simulatedMode: simulated ? JSON.parse(simulated) : false,
        });
      } catch (error) {
        console.error('Failed to load quiz settings from AsyncStorage:', error);
      } finally {
        setLoadingSettings(false);
      }
    };

    loadQuizSettings();
  }, []);

  const handleStartQuiz = () => {
    router.push({ pathname: '/quiz', params: { pasName } });
  };

  const handleObraClick = () => {
    setWorksModalVisible(true);
  };

  const toggleAccordion = () => {
    setExpanded(!expanded);
  };

  const formatTimeLimit = (seconds: number) => {
    if (seconds === 0) return 'sem limite de tempo';
    return `${seconds} segundo${seconds !== 1 ? 's' : ''}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(main)/home')} accessibilityLabel="Voltar para a tela inicial">
          <Ionicons name="arrow-back" size={26} color="#1a2d5a" />
        </TouchableOpacity>
        <Text style={styles.title}>Preparando para o PAS 2! 🚀</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.accordionContainer}>
          <TouchableOpacity
            style={styles.accordionHeader}
            onPress={toggleAccordion}
            activeOpacity={0.7}
          >
            <Text style={styles.accordionTitle}>Detalhes do PAS 2</Text>
            <Ionicons
              name={expanded ? 'chevron-up' : 'chevron-down'}
              size={24}
              color="#1a2d5a"
            />
          </TouchableOpacity>
          {expanded && (
            <View style={styles.accordionContent}>
              <Text style={styles.sectionTitle}>Sobre o PAS 2</Text>
              <Text style={styles.description}>{info.explanation}</Text>

              <Text style={styles.sectionTitle}>O que vai cair no quiz do PAS 2?</Text>
              <Text style={styles.description}>{info.topics}</Text>

              {info.works && (
                <TouchableOpacity
                  style={styles.worksButton}
                  onPress={handleObraClick}
                  activeOpacity={0.7}
                  accessibilityLabel="Ver obras do PAS 2"
                  accessibilityHint="Abre uma lista com todas as obras obrigatórias do PAS"
                >
                  <Text style={styles.worksButtonText}>Obras do PAS 2</Text>
                </TouchableOpacity>
              )}

              <Text style={styles.sectionTitle}>Dicas pra mandar bem</Text>
              <Text style={styles.description}>{info.tips}</Text>
            </View>
          )}
        </View>


        <View style={styles.quizInfoContainer}>
          <Text style={styles.quizInfoTitle}>Como funciona o Quiz?</Text>
          {loadingSettings ? (
            <Text style={styles.quizInfoDescription}>Carregando configurações do quiz...</Text>
          ) : (
            <>
              <Text style={styles.quizInfoDescription}>
                O quiz foi configurado para te preparar da melhor forma possível. Veja abaixo as configurações ativas:
              </Text>
              <View style={styles.quizSettingsList}>
                <View style={styles.quizSettingItem}>
                  {quizSettings.quizTimerEnabled ? (
                    <Ionicons name="checkmark-circle-outline" size={20} color="#4CAF50" style={styles.statIcon} />
                  ) : (
                    <Ionicons name="close-circle-outline" size={20} color="#F44336" style={styles.statIcon} />
                  )}
                  <Text style={styles.boldText}>Timer por Pergunta</Text>
                </View>
                {quizSettings.quizTimerEnabled && (
                  <View style={styles.quizSettingExplanation}>
                    <Text style={styles.explanationText}>
                      <Text style={styles.boldExplanationText}>Timer por Pergunta:</Text> Cada pergunta tem um limite de {formatTimeLimit(quizSettings.quizTimerValue)} para ser respondida.
                    </Text>
                  </View>
                )}
                <View style={styles.quizSettingItem}>
                  {quizSettings.showExplanations ? (
                    <Ionicons name="checkmark-circle-outline" size={20} color="#4CAF50" style={styles.statIcon} />
                  ) : (
                    <Ionicons name="close-circle-outline" size={20} color="#F44336" style={styles.statIcon} />
                  )}
                  <Text style={styles.boldText}>Mostrar Feedback</Text>
                </View>
                {quizSettings.showExplanations && (
                  <View style={styles.quizSettingExplanation}>
                    <Text style={styles.explanationText}>
                      <Text style={styles.boldExplanationText}>Mostrar Feedback:</Text> Você receberá feedback imediato após responder cada pergunta, mostrando se acertou ou errou.
                    </Text>
                  </View>
                )}
                <View style={styles.quizSettingItem}>
                  {quizSettings.simulatedMode ? (
                    <Ionicons name="checkmark-circle-outline" size={20} color="#4CAF50" style={styles.statIcon} />
                  ) : (
                    <Ionicons name="close-circle-outline" size={20} color="#F44336" style={styles.statIcon} />
                  )}
                  <Text style={styles.boldText}>Modo Simulado</Text>
                </View>
                {quizSettings.simulatedMode && (
                  <View style={styles.quizSettingExplanation}>
                    <Text style={styles.explanationText}>
                      <Text style={styles.boldExplanationText}>Modo Simulado:</Text> Quiz sem feedback imediato. As respostas corretas não são mostradas durante o quiz. Ao final, é exibido apenas um resumo com a quantidade de acertos e erros, simulando o ambiente de uma prova real. Para questões de Certo ou Errado, aplica-se a regra "2 erradas anulam 1 certa" na pontuação ajustada.
                    </Text>
                  </View>
                )}

                {!quizSettings.quizTimerEnabled && !quizSettings.showExplanations && !quizSettings.simulatedMode && (
                  <TouchableOpacity
                    style={styles.settingsLinkContainer}
                    onPress={() => router.push('/settings')}
                    activeOpacity={0.7}
                    accessibilityLabel="Ir para Configurações"
                    accessibilityHint="Abre a tela de configurações para ajustar opções do quiz"
                  >
                    <View style={styles.linkWrapper}>
                      <Text style={styles.settingsText}>
                        ➾ Este quiz está com as configurações padrão. Ative opções especiais nas <Text style={styles.settingsLinkText}>configurações</Text>.
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              </View>
            </>
          )}
        </View>

        <TouchableOpacity
          style={styles.button}
          onPress={handleStartQuiz}
          activeOpacity={0.7}
        >
          <Text style={styles.buttonText}>Iniciar Quiz! ➔</Text>
        </TouchableOpacity>
      </ScrollView>

      {info.works && (
        <Modal
          visible={worksModalVisible}
          animationType="fade"
          transparent
          accessibilityHint="Exibe mais obras obrigatórias"
          onRequestClose={() => setWorksModalVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalOverlay}
            activeOpacity={1}
            onPress={() => setWorksModalVisible(false)}
          >
            <View style={styles.modalContainer}>
              <TouchableOpacity
                style={styles.modalContent}
                activeOpacity={1}
                onPress={() => { }}
              >
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Obras do PAS 2</Text>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setWorksModalVisible(false)}
                    accessibilityLabel="Fechar modal de obras"
                    accessibilityHint="Fecha a janela de obras"
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={24} color="#1e3a8a" />
                  </TouchableOpacity>
                </View>
                <ScrollView
                  style={styles.modalBody}
                  contentContainerStyle={styles.modalContentContainer}
                  showsVerticalScrollIndicator={true}
                >
                  <TouchableOpacity activeOpacity={1} style={styles.scrollContentWrapper}>
                    {info.works.literarias && info.works.literarias.length > 0 && (
                      <>
                        <Text style={styles.modalSectionTitle}>Literárias</Text>
                        {info.works.literarias.map((obra, index) => (
                          <Text key={`lit-${index}`} style={styles.modalListItem}>
                            • {obra.name}
                          </Text>
                        ))}
                      </>
                    )}
                    {info.works.audiovisuais && info.works.audiovisuais.length > 0 && (
                      <>
                        <Text style={styles.modalSectionTitle}>Audiovisuais</Text>
                        {info.works.audiovisuais.map((obra, index) => (
                          <Text key={`audio-${index}`} style={styles.modalListItem}>
                            • {obra.name}
                          </Text>
                        ))}
                      </>
                    )}
                    {info.works.cenicas && info.works.cenicas.length > 0 && (
                      <>
                        <Text style={styles.modalSectionTitle}>Cênicas</Text>
                        {info.works.cenicas.map((obra, index) => (
                          <Text key={`cena-${index}`} style={styles.modalListItem}>
                            • {obra.name}
                          </Text>
                        ))}
                      </>
                    )}
                    {info.works.visuais && info.works.visuais.length > 0 && (
                      <>
                        <Text style={styles.modalSectionTitle}>Visuais</Text>
                        {info.works.visuais.map((obra, index) => (
                          <Text key={`vis-${index}`} style={styles.modalListItem}>
                            • {obra.name}
                          </Text>
                        ))}
                      </>
                    )}
                    {info.works.musicas && info.works.musicas.length > 0 && (
                      <>
                        <Text style={styles.modalSectionTitle}>Músicas</Text>
                        {info.works.musicas.map((obra, index) => (
                          <Text key={`musica-${index}`} style={styles.modalListItem}>
                            • {obra.name}
                          </Text>
                        ))}
                      </>
                    )}
                    {(!info.works.literarias || info.works.literarias.length === 0) &&
                      (!info.works.audiovisuais || info.works.audiovisuais.length === 0) &&
                      (!info.works.cenicas || info.works.cenicas.length === 0) &&
                      (!info.works.visuais || info.works.visuais.length === 0) &&
                      (!info.works.musicas || info.works.musicas.length === 0) && (
                        <Text style={styles.modalEmptyText}>Nenhuma obra obrigatória</Text>
                      )}
                  </TouchableOpacity>
                </ScrollView>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
    paddingHorizontal: 15,
    paddingTop: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: '500',
    color: '#1a2d5a',
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  accordionContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    position: 'relative',
    zIndex: 1,
  },
  accordionHeader: {
    backgroundColor: '#fff',
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderRadius: 8,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    zIndex: 2,
  },
  accordionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a2d5a',
  },
  accordionContent: {
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: -8,
    marginHorizontal: 0,
    elevation: 0,
    shadowOpacity: 0,
    zIndex: 1,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a2d5a',
    marginTop: 10,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#444',
    lineHeight: 20,
    marginBottom: 10,
  },
  worksButton: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 6,
    marginTop: 10,
    marginBottom: 10,
    alignItems: 'center',
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  worksButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1a2d5a',
  },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 14,
    borderRadius: 6,
    marginTop: 20,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#fff',
  },
  quizInfoContainer: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  quizInfoTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1a2d5a',
    marginBottom: 10,
  },
  quizInfoDescription: {
    fontSize: 14,
    color: '#444',
    marginBottom: 10,
    lineHeight: 20,
  },
  quizSettingsList: {
    marginTop: 5,
  },
  quizSettingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
    flexWrap: 'wrap',
  },
  boldText: {
    fontWeight: '500',
    color: '#1a2d5a',
    marginRight: 8,
  },
  statIcon: {
    marginRight: 8,
  },
  quizSettingExplanation: {
    backgroundColor: '#e0e7ff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 10,
    marginHorizontal: 0,
    minHeight: 60,
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    overflow: 'hidden',
    elevation: 0,
    shadowOpacity: 0,
  },
  explanationText: {
    fontSize: 13,
    color: '#3730a3',
    lineHeight: 18,
  },
  boldExplanationText: {
    fontWeight: 'bold',
  },
  settingsLinkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  linkWrapper: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: -2,
    marginTop: 0,
  },
  settingsText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  settingsLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2563eb',
    textDecorationLine: 'underline',
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 15,
  },
  modalContainer: {
    width: '95%',
    maxHeight: '85%',
    backgroundColor: '#ffffff',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    width: '100%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#1e3a8a',
  },
  closeButton: {
    padding: 5,
  },
  modalBody: {
    padding: 15,
  },
  modalContentContainer: {
    paddingBottom: 50,
  },
  scrollContentWrapper: {
    width: '100%',
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#1e3a8a',
    marginTop: 15,
    marginBottom: 8,
  },
  modalListItem: {
    fontSize: 14,
    color: '#333',
    marginBottom: 8,
    lineHeight: 20,
    paddingLeft: 10,
  },
  modalEmptyText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingVertical: 15,
  },
});
