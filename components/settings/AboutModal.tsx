import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants'; // Importa expo-constants para acessar a versão do app.json

interface AboutModalProps {
    visible: boolean;
    onClose: () => void;
}

export default function AboutModal({ visible, onClose }: AboutModalProps) {
    // Obtém a versão do app.json usando expo-constants
    const appVersion = Constants.expoConfig?.version || '1.0.0';

    return (
        <Modal
            visible={visible}
            animationType="fade"
            transparent
            accessibilityHint="Exibe informações sobre o aplicativo N.A.V.E. PAS"
        >
            <TouchableOpacity
                style={styles.overlay}
                activeOpacity={1}
                onPress={onClose} // Fecha o modal ao clicar fora
            >
                <View style={styles.modalContainer}>
                    <TouchableOpacity
                        style={styles.modalContent}
                        activeOpacity={1}
                        onPress={() => { }} // Evita que cliques dentro do modal fechem o modal
                    >
                        {/* Cabeçalho fixo (não rolável) */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Sobre o NAVE PAS</Text>
                            <TouchableOpacity
                                style={styles.closeButton}
                                onPress={onClose}
                                accessibilityLabel="Fechar modal sobre"
                                accessibilityHint="Fecha a janela de informações"
                                accessibilityRole="button"
                            >
                                <Ionicons name="close" size={24} color="#1e3a8a" />
                            </TouchableOpacity>
                        </View>
                        {/* Conteúdo rolável */}
                        <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={true} nestedScrollEnabled={true} >
                            <TouchableOpacity activeOpacity={1} style={styles.scrollContentWrapper}>
                                <Text style={styles.modalDescription}>
                                    Seja bem-vindo ao <Text style={styles.boldText}>NAVE PAS</Text> — seu copiloto oficial na jornada rumo à aprovação no <Text style={styles.boldText}>PAS da UnB</Text>. Mais do que um app, esta é uma nave feita pra te ajudar a estudar com leveza, foco e uma pitada de diversão interestelar 🚀.
                                </Text>

                                <Text style={styles.modalDescription}>
                                    A missão começou no <Text style={styles.boldText}>CEM 03 de Taguatinga</Text>, por meio do <Text style={styles.boldText}>Projeto NAVE</Text> — uma iniciativa educacional que já impulsionou centenas de estudantes da rede pública rumo ao ensino superior. Agora, com o app, esse sonho ganha asas (ou melhor, propulsores).
                                </Text>

                                <Text style={styles.modalDescription}>
                                    Aqui, você escolhe sua etapa (PAS 1, 2 ou 3), acessa os conteúdos obrigatórios e encara quizzes com explicações que realmente fazem sentido. Tudo com um design envolvente e ferramentas que tornam o estudo mais prático e eficiente.
                                </Text>

                                <Text style={styles.modalDescription}>
                                    <Text style={styles.boldText}>Precisa de internet?</Text> Só pra baixar e atualizar! Depois, o <Text style={styles.boldText}>NAVE PAS</Text> funciona 100% offline. Pode revisar no ônibus, na escola ou até no planeta mais distante — e assim que o Wi-Fi voltar, tudo se sincroniza automaticamente 🛰️.
                                </Text>

                                <Text style={styles.modalDescription}>
                                    <Text style={styles.boldText}>O que você encontra a bordo:</Text>
                                </Text>

                                <Text style={styles.modalListItem}>• Quizzes com correção imediata e explicações diretas ao ponto</Text>
                                <Text style={styles.modalListItem}>• Estudo offline com atualizações automáticas ao reconectar</Text>
                                <Text style={styles.modalListItem}>• Acompanhamento de progresso com estatísticas, streaks e pontuação</Text>
                                <Text style={styles.modalListItem}>• Timer por pergunta, modo simulado e configurações personalizadas</Text>
                                <Text style={styles.modalListItem}>• Dicas sobre as obras exigidas e macetes que realmente funcionam</Text>

                                <Text style={[styles.modalDescription, styles.lastSection]}>
                                    <Text style={styles.boldText}>Créditos de bordo:</Text> esta nave jamais teria decolado sem a visão da professora <Text style={styles.boldText}>Regina Cotrim</Text>, idealizadora do <Text style={styles.boldText}>Projeto NAVE</Text>. Sua paixão pela educação pública acendeu o motor que hoje leva tantos estudantes a novos horizontes. Nossa gratidão também vai para todos os professores, alunos e colaboradores do <Text style={styles.boldText}>CEM 03 de Taguatinga</Text> — vocês são o combustível dessa missão 🚀✨
                                </Text>

                                <Text style={styles.modalText}>
                                    <Text style={styles.boldText}>Versão:</Text> {appVersion}
                                </Text>

                                <Text style={[styles.modalText, styles.lastSection]}>
                                    <Text style={styles.boldText}>Contato:</Text> madebycotrim@gmail.com
                                </Text>
                            </TouchableOpacity>
                        </ScrollView>
                    </TouchableOpacity>
                </View>
            </TouchableOpacity>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContainer: {
        width: '90%',
        maxHeight: '80%', // Limita a altura máxima do modal
        backgroundColor: '#fff',
        borderRadius: 12,
    },
    modalContent: {
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden', // Garante que o conteúdo não saia dos limites do modal
        flexDirection: 'column', // Organiza o conteúdo em coluna
        height: '100%', // Garante que o conteúdo respeite a altura do modal
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#e0e4e9',
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: '600',
        color: '#1e3a8a',
    },
    closeButton: {
        padding: 8,
    },
    modalBody: {
        padding: 20,
        paddingTop: 5,
        flex: 1, // Usa flex para ocupar o espaço restante após o cabeçalho
    },
    scrollContentWrapper: {
        width: '100%', // Garante que o conteúdo dentro do ScrollView ocupe toda a largura
    },
    modalText: {
        fontSize: 14,
        color: '#5a6b8c',

        lineHeight: 20,
    },
    boldText: {
        fontWeight: '600',
        color: '#1e3a8a',
    },
    modalDescription: {
        fontSize: 15,
        color: '#5a6b8c',
        marginBottom: 12,
        lineHeight: 22,
        textAlign: 'left',
    },
    modalListItem: {
        fontSize: 15,
        color: '#5a6b8c',
        marginBottom: 6,
        lineHeight: 22,
        paddingLeft: 10,
    },
    lastSection: {
        marginBottom: 30,
        marginTop: 10,
    },
});
