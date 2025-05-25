import { firestore } from '@/database/configFirebase';
import * as SQLite from 'expo-sqlite';
import { collection, getDocs } from 'firebase/firestore';

// Interface para uma pergunta no SQLite
export interface Question {
  id: number;
  pas: string;
  question: string;
  options: string[] | null;
  correctAnswer: string | null;
  type: 'multiple' | 'truefalse';
  explanation?: string;
  firestoreDocId: string;
}

// Interface para o formato das perguntas no Firestore
export interface FirestoreQuestion {
  docId: string; // Firestore Document ID
  pas: string;
  question: string;
  options: string[] | null;
  correctAnswer: string | null;
  type: 'multiple' | 'truefalse';
  explanation?: string;
}

// Interface para o resultado da consulta COUNT
interface CountResult {
  count: number;
}

// Abre o banco de dados de forma síncrona
let db: SQLite.SQLiteDatabase | null = SQLite.openDatabaseSync('nave.db');
let isInitialized = false; // Track initialization state

// Inicializa o banco de dados local
export const initDatabase = async (): Promise<void> => {
  if (!db) {
    console.error('Erro: Banco de dados SQLite não inicializado.');
    throw new Error('SQLite não disponível');
  }

  if (isInitialized) {
    return;
  }

  try {
    // Verificar se a tabela já existe
    const tableExists = await db.getFirstAsync(
      "SELECT name FROM sqlite_master WHERE type='table' AND name='questions'"
    );

    if (!tableExists) {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS questions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          pas TEXT NOT NULL,
          question TEXT NOT NULL,
          options TEXT,
          correctAnswer TEXT,
          type TEXT NOT NULL,
          explanation TEXT,
          firestoreDocId TEXT NOT NULL UNIQUE
        );
        CREATE INDEX IF NOT EXISTS idx_pas ON questions(pas);
      `);
      console.log('Tabela "questions" criada com sucesso!');
    } else {
      // Check if firestoreDocId column exists, add it if not
      const columns = await db.getAllAsync("PRAGMA table_info(questions)");
      const hasFirestoreDocId = columns.some((col: any) => col.name === 'firestoreDocId');
      if (!hasFirestoreDocId) {
        await db.execAsync('ALTER TABLE questions ADD COLUMN firestoreDocId TEXT NOT NULL DEFAULT ""');
        console.log('Coluna "firestoreDocId" adicionada à tabela "questions".');
        // Clear the database to ensure consistency, as existing rows won't have valid docIds
        await db.execAsync('DELETE FROM questions');
        console.log('Banco de dados limpo para garantir consistência após adição da coluna "firestoreDocId".');
      }
    }
    isInitialized = true;
  } catch (error) {
    console.error('Erro ao inicializar tabela:', error);
    throw error;
  }
};

// Wrapper para garantir inicialização antes de operações
const withDatabase = async <T>(operation: () => Promise<T>): Promise<T> => {
  await initDatabase();
  return operation();
};

// Verifica se o banco de dados local está vazio
export const isDatabaseEmpty = (): Promise<boolean> => {
  return withDatabase(async () => {
    if (!db) {
      throw new Error('SQLite não disponível');
    }

    try {
      const result = await db.getFirstAsync('SELECT COUNT(*) as count FROM questions') as CountResult | null;
      const count = result?.count ?? 0;
      console.log(`[db] Total de perguntas no banco: ${count}`);
      return count === 0;
    } catch (error) {
      console.error('Erro ao verificar se o banco está vazio:', error);
      throw error;
    }
  });
};

// Conta o número total de perguntas no banco local
export const getQuestionsCount = async (): Promise<number> => {
  return withDatabase(async () => {
    if (!db) {
      throw new Error('SQLite não disponível');
    }

    try {
      const result = await db.getFirstAsync('SELECT COUNT(*) as count FROM questions') as CountResult | null;
      const count = result?.count ?? 0;
      console.log('[db] Total de perguntas no banco local:', count);
      return count;
    } catch (error) {
      console.error('[db] Erro ao contar perguntas no banco local:', error);
      throw error;
    }
  });
};

// Busca perguntas do Firestore, mas não as salva automaticamente
export const syncQuestionsFromFirestore = async (): Promise<FirestoreQuestion[]> => {
  try {
    console.log('Iniciando sincronização com Firestore...');
    const snapshot = await getDocs(collection(firestore, 'questions'));
    const questionsFromFirestore: FirestoreQuestion[] = snapshot.docs.map((doc) => {
      const data = doc.data() as Omit<FirestoreQuestion, 'docId'>;
      // Normalizar o valor de pas
      let normalizedPas = data.pas?.trim();
      if (normalizedPas) {
        normalizedPas = normalizedPas.toUpperCase().replace(/PAS\s*(\d+)/, 'PAS $1');
        if (!['PAS 1', 'PAS 2', 'PAS 3'].includes(normalizedPas)) {
          console.log(`[db] PAS inválido encontrado: "${data.pas}", normalizado para: "${normalizedPas}"`);
        }
      } else {
        console.log(`[db] PAS ausente no documento ${doc.id}, usando valor padrão "PAS 1"`);
        normalizedPas = 'PAS 1';
      }
      return {
        docId: doc.id,
        pas: normalizedPas,
        question: data.question,
        options: data.options || null,
        correctAnswer: data.correctAnswer || null,
        type: data.type,
        explanation: data.explanation || undefined,
      };
    });

    // Logar apenas um resumo dos valores de PAS para evitar logs longos
    const pasCounts: { [key: string]: number } = {};
    questionsFromFirestore.forEach(q => {
      pasCounts[q.pas] = (pasCounts[q.pas] || 0) + 1;
    });
    console.log('[db] Resumo de PAS encontrados:', pasCounts);

    console.log(`${questionsFromFirestore.length} perguntas sincronizadas com sucesso!`);
    return questionsFromFirestore;
  } catch (error) {
    console.error('Erro ao sincronizar perguntas do Firestore:', error);
    throw error;
  }
};

// Salva perguntas no banco de dados local, excluindo aquelas que não estão no Firestore
export const saveQuestions = (questions: FirestoreQuestion[]): Promise<void> => {
  return withDatabase(async () => {
    if (!db) {
      throw new Error('SQLite não disponível');
    }

    try {
      const validQuestions = questions.filter(q => q.pas && q.question && q.type && (q.type === 'multiple' || q.type === 'truefalse'));

      if (validQuestions.length === 0) {
        console.log('Nenhuma pergunta válida para salvar.');
        return;
      }

      await db.withTransactionAsync(async () => {
        // Passo 1: Obter todas as perguntas atuais do banco local
        const localRows = await db.getAllAsync('SELECT firestoreDocId FROM questions');
        const localDocIds = new Set(localRows.map((row: any) => row.firestoreDocId));
        console.log(`[db] Total de perguntas no banco local antes da sincronização: ${localDocIds.size}`);

        // Passo 2: Identificar perguntas do Firestore (IDs que devem estar no banco local)
        const firestoreDocIds = new Set(validQuestions.map(q => q.docId));
        console.log(`[db] Total de perguntas do Firestore para sincronizar: ${firestoreDocIds.size}`);

        // Passo 3: Excluir perguntas locais que não estão no Firestore
        const docIdsToDelete = Array.from(localDocIds).filter(docId => !firestoreDocIds.has(docId));
        if (docIdsToDelete.length > 0) {
          const placeholders = docIdsToDelete.map(() => '?').join(', ');
          await db.runAsync(`DELETE FROM questions WHERE firestoreDocId IN (${placeholders})`, docIdsToDelete);
          console.log(`[db] Excluídas ${docIdsToDelete.length} perguntas do banco local que não estão no Firestore.`);
        } else {
          console.log('[db] Nenhuma pergunta local a ser excluída.');
        }

        // Passo 4: Inserir ou atualizar perguntas do Firestore no banco local
        let insertedCount = 0;
        let updatedCount = 0;
        for (const q of validQuestions) {
          const optionsStr = Array.isArray(q.options) ? JSON.stringify(q.options) : q.options;
          // Verificar se a pergunta já existe com base no firestoreDocId
          const existing = await db.getFirstAsync(
            'SELECT id FROM questions WHERE firestoreDocId = ?',
            [q.docId]
          );
          if (existing) {
            // Atualizar pergunta existente
            await db.runAsync(
              'UPDATE questions SET pas = ?, question = ?, options = ?, correctAnswer = ?, type = ?, explanation = ? WHERE firestoreDocId = ?',
              q.pas,
              q.question,
              optionsStr,
              q.correctAnswer,
              q.type,
              q.explanation ?? null,
              q.docId
            );
            updatedCount++;
          } else {
            // Inserir nova pergunta
            await db.runAsync(
              'INSERT INTO questions (pas, question, options, correctAnswer, type, explanation, firestoreDocId) VALUES (?, ?, ?, ?, ?, ?, ?)',
              q.pas,
              q.question,
              optionsStr,
              q.correctAnswer,
              q.type,
              q.explanation ?? null,
              q.docId
            );
            insertedCount++;
          }
        }
        console.log(`[db] ${insertedCount} perguntas inseridas e ${updatedCount} perguntas atualizadas no banco local.`);
      });

      const countAfterSave = await db.getFirstAsync('SELECT COUNT(*) as count FROM questions') as CountResult | null;
      const totalCount = countAfterSave?.count ?? 0;
      console.log(`[db] Total de perguntas após sincronização: ${totalCount}`);
    } catch (error) {
      console.error('Erro ao sincronizar perguntas:', error);
      throw error;
    }
  });
};

// Busca perguntas do banco de dados local por PAS
export const getQuestionsByPas = (pas: string): Promise<Question[]> => {
  return withDatabase(async () => {
    if (!db) {
      throw new Error('SQLite não disponível');
    }

    try {
      const rows = await db.getAllAsync('SELECT * FROM questions WHERE pas = ?', [pas]);
      const questions = rows.map((row: any) => ({
        id: row.id,
        pas: row.pas,
        question: row.question,
        options: row.options ? JSON.parse(row.options) : null,
        correctAnswer: row.correctAnswer,
        type: row.type as 'multiple' | 'truefalse',
        explanation: row.explanation ?? undefined,
        firestoreDocId: row.firestoreDocId,
      })) as Question[];
      console.log(`[db] getQuestionsByPas("${pas}") retornou ${questions.length} perguntas`);
      return questions;
    } catch (error) {
      console.error(`[db] Erro ao buscar perguntas para pas="${pas}":`, error);
      throw error;
    }
  });
};

// Limpa o banco de dados local
export const clearDatabase = (): Promise<void> => {
  return withDatabase(async () => {
    if (!db) {
      throw new Error('SQLite não disponível');
    }

    try {
      await db.execAsync('DELETE FROM questions');
      console.log('Todos os dados da tabela "questions" foram deletados com sucesso!');
      isInitialized = false; // Reset initialization state to force reinitialization
      await initDatabase(); // Force reinitialization after clearing
      console.log('Banco de dados reinicializado após limpeza.');
    } catch (error) {
      console.error('Erro ao limpar o banco de dados:', error);
      throw error;
    }
  });
};
