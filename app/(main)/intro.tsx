import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { pasWorks, WorksByCategory } from '@/utils/obras';

type PasInfo = {
  explanation: string;
  topics: string;
  tips: string;
  works?: WorksByCategory;
};

type PasInfoMap = {
  [key: string]: PasInfo;
};

export default function Intro() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [worksModalVisible, setWorksModalVisible] = useState(false);

  const pasName = Array.isArray(params.pasName) ? params.pasName[0] : params.pasName;
  const pasInfo: PasInfoMap = {
    'PAS 1': {
      explanation:
        'O PAS 1 é a primeira etapa da sua jornada rumo à UnB, astronauta! 🚀 Nessa fase, você vai mostrar que domina os conteúdos básicos da 1ª série do ensino médio, formando a base sólida para o restante do seu percurso. É o momento de consolidar fundamentos essenciais para o seu sucesso.',
      topics:
        'Prepare-se para perguntas interdisciplinares que envolvem: Língua Portuguesa (interpretação de textos, gramática e análise linguística), Matemática (aritmética, geometria plana e espacial, e raciocínio lógico), Ciências da Natureza (conceitos introdutórios de Biologia, Física e Química), História (Antiguidade, Idade Média e início da Modernidade) e Geografia (cartografia, paisagens naturais e conceitos básicos de meio ambiente).',
      tips:
        'Dica de astronauta: fortaleça seu entendimento dos conceitos fundamentais e pratique bastante a leitura crítica de diferentes tipos de textos. O PAS 1 não cobra obras literárias obrigatórias, mas ter contato com textos variados vai ampliar sua capacidade de interpretação e análise, habilidades essenciais para todas as provas.',
      works: pasWorks['PAS 1'],
    },
    'PAS 2': {
      explanation:
        'Parabéns por alcançar a segunda órbita do conhecimento! 🪐 No PAS 2, você vai aprofundar seus estudos sobre os conteúdos da 2ª série do ensino médio, consolidando temas importantes e mostrando maturidade no raciocínio e análise crítica.',
      topics:
        'Aqui, você enfrentará questões sobre Literatura (escolas literárias, figuras de linguagem, leitura e interpretação de obras literárias obrigatórias), Matemática (funções, geometria analítica, progressões), Ciências da Natureza (química inorgânica, leis da física clássica, ecologia e meio ambiente), História (Idade Moderna, Brasil Colônia, processos de colonização e resistência) e Geografia (clima, vegetação, dinâmicas populacionais, geopolítica).',
      tips:
        'Dica de astronauta: estude com atenção as obras literárias obrigatórias, destacando personagens, temas centrais e contextos histórico-sociais. Desenvolva a leitura ativa, anotando ideias principais e fazendo conexões entre textos e contexto. Além disso, resolva muitos exercícios para fixar os conceitos matemáticos e científicos.',
      works: pasWorks['PAS 2'],
    },
    'PAS 3': {
      explanation:
        'Você está prestes a pousar na UnB! 🌍 O PAS 3 é a etapa decisiva que avalia todo o conhecimento da 3ª série do ensino médio e sua capacidade de análise avançada. Prepare-se para demonstrar domínio e segurança para essa missão final!',
      topics:
        'As questões abrangem: Análise textual avançada, Redação (com foco em argumentação e coesão), Matemática (estatística, matrizes, logaritmos, funções complexas), Ciências da Natureza (física moderna, química orgânica, genética e biotecnologia), História (séculos XIX e XX, Brasil República, processos sociais e políticos) e Geografia (industrialização, urbanização, sustentabilidade e impactos ambientais contemporâneos).',
      tips:
        'Dica de astronauta: aprofunde seus estudos nas obras literárias, focando em temas, estilo do autor, contexto histórico e relevância social. Pratique redações com temas atuais e argumentativos para ganhar confiança. Também revise bastante as disciplinas exatas e naturais para estar afiado no dia da prova.',
      works: pasWorks['PAS 3'],
    },
  };

  const info = pasInfo[pasName] || pasInfo['PAS 1'];

  const handleStartQuiz = () => {
    router.push({ pathname: '/quiz', params: { pasName } });
  };

  const handleObraClick = () => {
    setWorksModalVisible(true);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/(main)/home')} accessibilityLabel="Voltar para a tela inicial">
          <Ionicons name="arrow-back" size={24} color="#1a2d5a" />
        </TouchableOpacity>
        <Text style={styles.title}>Preparando para {pasName}! 🚀</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Sobre o {pasName}</Text>
        <Text style={styles.description}>{info.explanation}</Text>

        <Text style={styles.sectionTitle}>O que vai cair no quiz do {pasName}?</Text>
        <Text style={styles.description}>{info.topics}</Text>
        {info.works && (
          <TouchableOpacity
            style={styles.worksButton}
            onPress={handleObraClick}
            activeOpacity={0.7}
            accessibilityLabel="Ver obras do PAS"
            accessibilityHint="Abre uma lista com todas as obras obrigatórias do PAS"
          >
            <Text style={styles.worksButtonText}>Obras do {pasName}</Text>
          </TouchableOpacity>
        )}

        <Text style={styles.sectionTitle}>Dicas pra mandar bem</Text>
        <Text style={styles.description}>{info.tips}</Text>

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
                  <Text style={styles.modalTitle}>Obras do {pasName}</Text>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setWorksModalVisible(false)}
                    accessibilityLabel="Fechar modal de obras"
                    accessibilityHint="Fecha a janela de obras"
                    accessibilityRole="button"
                  >
                    <Ionicons name="close" size={22} color="#1e3a8a" />
                  </TouchableOpacity>
                </View>
                <ScrollView
                  style={styles.modalBody}
                  contentContainerStyle={styles.modalContentContainer}
                  showsVerticalScrollIndicator={true}
                  nestedScrollEnabled={true}
                >
                  <TouchableOpacity activeOpacity={1} style={styles.scrollContentWrapper}>
                    {info.works && (
                      <>
                        {info.works.literarias && info.works.literarias.length > 0 && (
                          <>
                            <Text style={styles.modalSectionTitle}>Literárias</Text>
                            {info.works.literarias.map((obra, index) => (
                              <Text key={`lit-${index}`} style={styles.modalListItem}>• {obra.name}</Text>
                            ))}
                          </>
                        )}
                        {info.works.audiovisuais && info.works.audiovisuais.length > 0 && (
                          <>
                            <Text style={styles.modalSectionTitle}>Audiovisuais</Text>
                            {info.works.audiovisuais.map((obra, index) => (
                              <Text key={`audio-${index}`} style={styles.modalListItem}>• {obra.name}</Text>
                            ))}
                          </>
                        )}
                        {info.works.cenicas && info.works.cenicas.length > 0 && (
                          <>
                            <Text style={styles.modalSectionTitle}>Cênicas</Text>
                            {info.works.cenicas.map((obra, index) => (
                              <Text key={`cena-${index}`} style={styles.modalListItem}>• {obra.name}</Text>
                            ))}
                          </>
                        )}
                        {info.works.visuais && info.works.visuais.length > 0 && (
                          <>
                            <Text style={styles.modalSectionTitle}>Visuais</Text>
                            {info.works.visuais.map((obra, index) => (
                              <Text key={`vis-${index}`} style={styles.modalListItem}>• {obra.name}</Text>
                            ))}
                          </>
                        )}
                        {info.works.musicas && info.works.musicas.length > 0 && (
                          <>
                            <Text style={styles.modalSectionTitle}>Músicas</Text>
                            {info.works.musicas.map((obra, index) => (
                              <Text key={`musica-${index}`} style={styles.modalListItem}>• {obra.name}</Text>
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
                      </>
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
  container: { flex: 1, backgroundColor: '#f5f6fa', paddingHorizontal: 15, paddingTop: 20 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 15 },
  title: { flex: 1, fontSize: 20, fontWeight: '500', color: '#1a2d5a', textAlign: 'center' },
  scrollContent: { paddingBottom: 20, gap: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '500', color: '#1a2d5a', marginTop: 10 },
  description: { fontSize: 14, color: '#444', lineHeight: 20 },
  worksButton: { backgroundColor: '#fff', paddingVertical: 10, paddingHorizontal: 15, borderRadius: 6, marginTop: 10, alignItems: 'center', elevation: 2 },
  worksButtonText: { fontSize: 14, fontWeight: '500', color: '#1a2d5a' },
  button: { backgroundColor: '#2563eb', paddingVertical: 10, borderRadius: 6, marginTop: 20, alignItems: 'center' },
  buttonText: { fontSize: 14, fontWeight: '500', color: '#fff' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.5)', justifyContent: 'center', alignItems: 'center', padding: 15 },
  modalContainer: { width: '95%', maxHeight: '85%', backgroundColor: '#ffffff', borderRadius: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 3 },
  modalContent: { backgroundColor: '#ffffff', borderRadius: 10, width: '100%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, borderBottomWidth: 1, borderBottomColor: '#e0e0e0' },
  modalTitle: { fontSize: 22, fontWeight: '600', color: '#1e3a8a' },
  closeButton: { padding: 5 },
  modalBody: { padding: 15 },
  modalContentContainer: { paddingBottom: 50 },
  scrollContentWrapper: { width: '100%' },
  modalSectionTitle: { fontSize: 16, fontWeight: '500', color: '#1e3a8a', marginTop: 15, marginBottom: 8 },
  modalListItem: { fontSize: 14, color: '#333', marginBottom: 8, lineHeight: 20, paddingLeft: 10 },
  modalEmptyText: { fontSize: 14, color: '#666', textAlign: 'center', paddingVertical: 15 },
});
