import { firestore } from '@/database/configFirebase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Network from 'expo-network';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { clearDatabase, getQuestionsCount, isDatabaseEmpty as isDbEmpty, saveQuestions, syncQuestionsFromFirestore } from './db';

const SYNC_FLAG_KEY = 'lastSyncTimestamp';

/**
 * Conta o número total de perguntas no Firebase.
 * @returns Promise<number> - Número de perguntas na coleção 'questions' do Firebase.
 */
const countFirebaseQuestions = async (): Promise<number> => {
  try {
    const questionsCol = collection(firestore, 'questions');
    const snapshot = await getDocs(questionsCol);
    console.log('[sync] Total de perguntas no Firebase:', snapshot.size);
    return snapshot.size;
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error('[sync] Erro ao contar perguntas no Firebase:', err.message);
    return 0;
  }
};

/**
 * Inicializa e sincroniza o banco de dados local com o Firebase.
 * @returns Promise<number> - Número de perguntas sincronizadas.
 */
export const initializeAndSyncDatabase = async (): Promise<number> => {
  let isConnected = false;

  try {
    const networkState = await Network.getNetworkStateAsync();
    isConnected = networkState.isConnected ?? false;
    console.log('[sync] Conexão com a internet:', isConnected);

    if (!isConnected) {
      console.log('[sync] Sem conexão com a internet, pulando sincronização.');
      const localCount = await getQuestionsCount();
      console.log('[sync] Total de perguntas no banco local (sem sincronização):', localCount);
      return 0;
    }

    const lastSyncTimestamp = await AsyncStorage.getItem(SYNC_FLAG_KEY);
    const isEmpty = await isDbEmpty();
    console.log('[sync] Banco de dados local está vazio:', isEmpty);

    let shouldSync = false;
    if (isEmpty) {
      console.log('[sync] Banco de dados local está vazio, forçando sincronização.');
      shouldSync = true;
    } else {
      shouldSync = await hasNewQuestions(lastSyncTimestamp, isConnected);
      console.log('[sync] Verificação de novas perguntas:', shouldSync);
    }

    // Verificação adicional: comparar contagem local com Firebase
    if (!shouldSync && !isEmpty) {
      const localCount = await getQuestionsCount();
      const firebaseCount = await countFirebaseQuestions();
      if (Math.abs(localCount - firebaseCount) > 0) {
        console.log(`[sync] Discrepância detectada! Local: ${localCount}, Firebase: ${firebaseCount}. Forçando sincronização.`);
        shouldSync = true;
      }
    }

    if (!shouldSync) {
      console.log('[sync] Nenhuma nova pergunta para sincronizar e sem discrepâncias.');
      const localCount = await getQuestionsCount();
      console.log('[sync] Total de perguntas no banco local (sem sincronização):', localCount);
      return 0;
    }

    console.log('[sync] Iniciando sincronização com o Firebase...');
    const questions = await syncQuestionsFromFirestore();
    await saveQuestions(questions);
    console.log('[sync] Sincronização concluída. Perguntas sincronizadas:', questions.length);

    const timestamp = new Date().toISOString();
    await AsyncStorage.setItem(SYNC_FLAG_KEY, timestamp);
    console.log('[sync] Timestamp de sincronização atualizado:', timestamp);

    const localCount = await getQuestionsCount();
    console.log('[sync] Total de perguntas no banco local após sincronização:', localCount);

    return questions.length;
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error('[sync] Erro ao sincronizar banco de dados:', err.message);
    if (err.message.includes('no such column')) {
      console.log('[sync] Erro de esquema detectado (ex: coluna firestoreId não encontrada). Limpando banco de dados para recriar esquema.');
      try {
        await clearDatabase();
        console.log('[sync] Banco de dados limpo com sucesso. Forçando reinicialização do esquema...');
        if (isConnected) {
          console.log('[sync] Tentando sincronizar novamente após limpeza...');
          const questions = await syncQuestionsFromFirestore();
          await saveQuestions(questions);
          const timestamp = new Date().toISOString();
          await AsyncStorage.setItem(SYNC_FLAG_KEY, timestamp);
          console.log('[sync] Sincronização após limpeza concluída. Perguntas sincronizadas:', questions.length);
          const localCount = await getQuestionsCount();
          console.log('[sync] Total de perguntas no banco local após sincronização:', localCount);
          return questions.length;
        } else {
          console.log('[sync] Sem conexão com a internet para sincronizar após limpeza.');
          return 0;
        }
      } catch (clearError: unknown) {
        const clearErr = clearError instanceof Error ? clearError : new Error(String(clearError));
        console.error('[sync] Erro ao limpar banco de dados ou sincronizar novamente:', clearErr.message);
        throw clearErr;
      }
    }
    throw err;
  }
};

/**
 * Verifica se o banco de dados local está vazio.
 * @returns Promise<boolean> - True se o banco estiver vazio, false caso contrário.
 */
export const isDatabaseEmpty = async (): Promise<boolean> => {
  try {
    const isEmpty = await isDbEmpty();
    console.log('[sync] Banco de dados está vazio:', isEmpty);
    return isEmpty;
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error('[sync] Erro ao verificar se o banco está vazio:', err.message);
    if (err.message.includes('no such column')) {
      console.log('[sync] Erro de esquema detectado. Limpando banco de dados...');
      try {
        await clearDatabase();
        console.log('[sync] Banco de dados limpo devido a erro de esquema.');
        return true;
      } catch (clearError: unknown) {
        const clearErr = clearError instanceof Error ? clearError : new Error(String(clearError));
        console.error('[sync] Erro ao limpar banco de dados:', clearErr.message);
        throw clearErr;
      }
    }
    throw err;
  }
};

/**
 * Verifica se há novas perguntas no Firebase com base no timestamp da última sincronização.
 * @param lastSyncTimestamp - Timestamp da última sincronização.
 * @param isConnected - Indica se há conexão com a internet.
 * @returns Promise<boolean> - True se houver novas perguntas, false caso contrário.
 */
export const hasNewQuestions = async (
  lastSyncTimestamp: string | null,
  isConnected: boolean
): Promise<boolean> => {
  try {
    if (!isConnected) {
      console.log('[sync] Sem conexão com a internet, não verificando novas perguntas.');
      return false;
    }

    if (!lastSyncTimestamp) {
      console.log('[sync] Nenhum timestamp de sincronização anterior, forçando sincronização.');
      return true;
    }

    const lastSyncDate = new Date(lastSyncTimestamp);
    if (isNaN(lastSyncDate.getTime())) {
      console.log('[sync] Timestamp de sincronização inválido, forçando sincronização.');
      return true;
    }

    const questionsCol = collection(firestore, 'questions');
    const snapshot = await getDocs(questionsCol);
    if (snapshot.size === 0) {
      console.log('[sync] Nenhuma pergunta encontrada no Firebase. Verifique se a coleção "questions" contém dados.');
      return false;
    }

    const q = query(questionsCol, orderBy('lastUpdated', 'desc'), limit(1));
    const latestSnapshot = await getDocs(q);
    if (latestSnapshot.size === 0) {
      console.log('[sync] Erro ao buscar o documento mais recente no Firebase. Forçando sincronização por precaução.');
      return true; // Forçar sincronização em caso de erro
    }

    const latestDoc = latestSnapshot.docs[0];
    const latest = latestDoc.data();
    const firestoreTimestamp = latest.lastUpdated?.toDate?.() || new Date(0);
    const hasNew = firestoreTimestamp > lastSyncDate;
    console.log(
      `[sync] Comparação de timestamps - Local: ${lastSyncDate.toISOString()}, Firebase: ${firestoreTimestamp.toISOString()}, Novas perguntas: ${hasNew}`
    );

    return hasNew;
  } catch (error: unknown) {
    const err = error instanceof Error ? error : new Error(String(error));
    console.error('[sync] Erro ao verificar novas perguntas no Firebase:', err.message);
    return true; // Forçar sincronização em caso de erro
  }
};
