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
                                <Text style={styles.modalText}>
                                    <Text style={styles.boldText}>Versão:</Text> {appVersion}
                                </Text>
                                <Text style={styles.modalText}>
                                    <Text style={styles.boldText}>Contato:</Text> madebycotrim@gmail.com
                                </Text>
                                <Text style={styles.modalDescription}>
                                    O <Text style={styles.boldText}>NAVE PAS</Text> é o seu copiloto na missão de passar no <Text style={styles.boldText}>PAS da UnB</Text>. Criado pelo Projeto NAVE, o app foi feito especialmente pra quem quer estudar de um jeito mais leve, prático e fora de órbita 🚀.
                                </Text>
                                <Text style={styles.modalDescription}>
                                    Aqui, estudar não é tédio: é jornada espacial. Você escolhe sua etapa (PAS 1, 2 ou 3), mergulha nos conteúdos obrigatórios e encara quizzes que testam seu conhecimento de um jeito rápido e direto.
                                </Text>
                                <Text style={styles.modalDescription}>
                                    E o melhor: o app funciona mesmo sem internet. Isso mesmo! Pode estudar no busão, no intervalo da aula ou até na beira da galáxia — quando voltar pro Wi-Fi, tudo se atualiza sozinho 🛰️.
                                </Text>
                                <Text style={styles.modalDescription}>
                                    <Text style={styles.boldText}>O que te espera a bordo:</Text>
                                </Text>
                                <Text style={styles.modalListItem}>• Quizzes que dão feedback na hora e explicações que realmente ajudam</Text>
                                <Text style={styles.modalListItem}>• Estudo offline com atualização automática quando tiver conexão</Text>
                                <Text style={styles.modalListItem}>• Estatísticas, streaks e pontuação pra acompanhar seu progresso</Text>
                                <Text style={styles.modalListItem}>• Timer por pergunta, modo simulado e outras configs maneiras</Text>
                                <Text style={styles.modalListItem}>• Dicas sobre as obras obrigatórias e macetes pra mandar bem</Text>
                                <Text style={[styles.modalDescription, styles.lastSection]}>
                                    A nave tá sempre recebendo upgrades! Vem aí: temas personalizados, rankings, novas missões e muito mais. Curtiu? Então embarca nessa e bora decolar rumo à UnB 🚀✨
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
        fontSize: 15,
        color: '#5a6b8c',
        marginBottom: 8,
        lineHeight: 22,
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
