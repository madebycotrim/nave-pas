// loggerConfig.ts
import { collection, addDoc } from 'firebase/firestore';
import { firestore } from './configFirebase'; // Ajuste o caminho conforme necessário

// Função para enviar logs ao Firestore
const logToFirestore = async (level: string, message: unknown, ...args: unknown[]) => {
  if (!firestore) {
    console.error('Firestore not initialized, cannot log to cloud:', message);
    return;
  }
  try {
    const logData = {
      eventName: `Console${level.charAt(0).toUpperCase() + level.slice(1)}`,
      details: JSON.stringify({ message, args }),
      timestamp: new Date().toISOString(),
      platform: 'Android',
    };
    await addDoc(collection(firestore, 'logs'), logData);
  } catch (error) {
    console.error('Error sending log to Firestore:', error);
  }
};

// Função para interceptar métodos do console
const patchConsole = () => {
  const originalConsole = { ...console };

  // Sobrescreve console.log
  console.log = (...args: unknown[]) => {
    originalConsole.log(...args); // Mantém o log original no console
    logToFirestore('log', args[0], ...args.slice(1));
  };

  // Sobrescreve console.info
  console.info = (...args: unknown[]) => {
    originalConsole.info(...args);
    logToFirestore('info', args[0], ...args.slice(1));
  };

  // Sobrescreve console.warn
  console.warn = (...args: unknown[]) => {
    originalConsole.warn(...args);
    logToFirestore('warn', args[0], ...args.slice(1));
  };

  // Sobrescreve console.error
  console.error = (...args: unknown[]) => {
    originalConsole.error(...args);
    logToFirestore('error', args[0], ...args.slice(1));
  };

  // Sobrescreve console.debug
  console.debug = (...args: unknown[]) => {
    originalConsole.debug(...args);
    logToFirestore('debug', args[0], ...args.slice(1));
  };
};

// Inicializa o patch do console
patchConsole();

console.log('Global logger initialized for cloud logging.');

export { logToFirestore };
