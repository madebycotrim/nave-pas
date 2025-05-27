// import '@/database/loggerConfig'; // Importa o logger global antes de qualquer outro código

import React, { useState, useEffect, useRef } from 'react';
import { Text, View, StyleSheet, Image, TouchableOpacity, ImageBackground, ActivityIndicator, Platform, Animated, Easing } from 'react-native';
import { useRouter } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { initializeAndSyncDatabase, hasNewQuestions, isDatabaseEmpty } from '@/database/init';
import { getQuestionsCount } from '@/database/db';
import ReusableModal from '@/components/ReusableModal';

const SYNC_FLAG_KEY = 'lastSyncTimestamp';

export default function Index() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);
  const [syncCompleted, setSyncCompleted] = useState(false); // Estado para controlar sincronização bem-sucedida

  // Configuração da animação com Animated
  const translateY = useRef(new Animated.Value(-10)).current;

  useEffect(() => {
    console.log('Index component mounted, starting animation.');
    Animated.loop(
      Animated.sequence([
        Animated.timing(translateY, {
          toValue: 10,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(translateY, {
          toValue: -10,
          duration: 2000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [translateY]);

  const handleStartJourney = async () => {
    setIsLoading(true);
    setInitError(null);
    console.log('Starting journey, initiating database synchronization.');
    try {
      const lastSync = await AsyncStorage.getItem(SYNC_FLAG_KEY);
      const { isConnected } = await Network.getNetworkStateAsync();
      console.log('Network state checked:', { isConnected });
      const dbEmpty = await isDatabaseEmpty();
      const hasNew = await hasNewQuestions(lastSync, isConnected ?? false);

      if (hasNew || dbEmpty) {
        console.log('New questions detected or database empty, syncing database.', { hasNew, dbEmpty });
        await initializeAndSyncDatabase();
        console.log('Database synchronization completed successfully.');
        setSyncCompleted(true);
        await AsyncStorage.setItem(SYNC_FLAG_KEY, new Date().toISOString());
      } else {
        console.log('No new questions, skipping synchronization.', { lastSync });
        setSyncCompleted(true);
      }

      const localCount = await getQuestionsCount();
      console.log('Local questions count:', { localCount });
      router.replace('/(main)/home');
    } catch (err: unknown) {
      console.error('Error during synchronization:', err);
      setInitError('Falha ao sincronizar dados. Verifique sua conexão e tente novamente.');
      // Condiciona a navegação para evitar loops, conforme sugestão do resultado [3]
      setTimeout(() => {
        router.replace('/(main)/home');
        console.log('Navigated to home after error, delay applied to prevent loops.');
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  };

  const openPrivacyPolicy = () => {
    console.log('Opening privacy policy modal.');
    setShowPrivacyModal(true);
  };

  return (
    <ImageBackground
      source={require('@/assets/images/espaco.png')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.imageContainer}>
        <Animated.View style={{ transform: [{ translateY }] }}>
          <Image
            source={require('@/assets/images/astronauta.png')}
            style={styles.astronautImage}
            accessibilityLabel="Astronauta flutuando"
            accessibilityRole="image"
            accessible
          />
        </Animated.View>
      </View>

      <View style={styles.bottomContainer}>
        {initError && (
          <View style={styles.errorBox}>
            <Text style={styles.errorTextBottom}>{initError}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={handleStartJourney}
              accessibilityLabel="Tentar novamente"
              accessibilityRole="button"
            >
              <Text style={styles.retryButtonText}>Tentar novamente</Text>
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.title}>
          Embarque no <Text style={styles.highlight}>NAVE</Text> e explore o universo do conhecimento!
        </Text>

        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonDisabled]}
          onPress={handleStartJourney}
          disabled={isLoading}
          accessibilityLabel={isLoading ? 'Carregando, aguarde' : 'Iniciar jornada'}
          accessibilityHint={isLoading ? 'Processo de carregamento em andamento' : 'Inicia a jornada do quiz'}
          accessibilityRole="button"
          accessibilityState={{ busy: isLoading, disabled: isLoading }}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Começar jornada</Text>
          )}
        </TouchableOpacity>
        <View style={styles.privacyContainer}>
          <Text style={styles.privacyText}>
            Ao continuar, você concorda com nossa{'\n'}
            <Text
              onPress={openPrivacyPolicy}
              accessibilityRole="link"
              accessibilityLabel="Abrir Política de Privacidade"
              style={styles.privacyLink}
            >
              Política de Privacidade
            </Text>.
          </Text>
        </View>
      </View>

      <ReusableModal
        visible={showPrivacyModal}
        onClose={() => {
          console.log('Closing privacy policy modal.');
          setShowPrivacyModal(false);
        }}
        mode="privacy"
      />
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  imageContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  astronautImage: { width: 250, height: 250 },
  bottomContainer: { backgroundColor: '#f3f4f6', paddingVertical: 40, paddingHorizontal: 30, alignItems: 'center', borderTopLeftRadius: 30, borderTopRightRadius: 30, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: -2 }, shadowOpacity: 0.1, shadowRadius: 6 }, android: { elevation: 6 } }) },
  title: { fontSize: 22, fontWeight: '600', textAlign: 'center', marginBottom: 20, color: '#1a1a1a' },
  highlight: { color: '#4f46e5', fontWeight: 'bold' },
  button: { backgroundColor: '#4f46e5', paddingVertical: 14, paddingHorizontal: 32, borderRadius: 12, ...Platform.select({ ios: { shadowColor: '#4f46e5', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 4 }, android: { elevation: 4 } }), justifyContent: 'center', alignItems: 'center' },
  buttonDisabled: { backgroundColor: '#a5b4fc', ...Platform.select({ ios: { shadowOpacity: 0.2 }, android: { elevation: 2 } }) },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold', textTransform: 'uppercase' },
  errorBox: { backgroundColor: '#fee2e2', borderRadius: 8, marginBottom: 10, padding: 10, alignItems: 'center' },
  errorTextBottom: { fontSize: 14, color: '#b91c1c', textAlign: 'center', marginBottom: 8 },
  retryButton: { backgroundColor: '#b91c1c', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 6 },
  retryButtonText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  privacyContainer: { marginTop: 10, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline' },
  privacyText: { fontSize: 12.5, color: '#1a1a1a', textAlign: 'center', lineHeight: 20 },
  privacyLink: { fontSize: 12.5, color: '#4f46e5', textDecorationLine: 'underline', fontWeight: '600', lineHeight: 20 },
});
