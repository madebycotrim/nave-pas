import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { Circle } from 'react-native-progress';

interface QuizTimerProps {
  enabled: boolean;
  running: boolean;
  duration: number;
  onTimeUp: () => void;
  timeLeft: number;
  setTimeLeft: React.Dispatch<React.SetStateAction<number>>;
  isGlobalTimer?: boolean;
}

export default function QuizTimer({
  enabled,
  running,
  duration,
  onTimeUp,
  timeLeft,
  setTimeLeft,
  isGlobalTimer = false,
}: QuizTimerProps) {
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isActiveRef = useRef<boolean>(true); // Para verificar se o timer ainda está ativo

  useEffect(() => {
    isActiveRef.current = true; // Marca como ativo ao montar ou atualizar
    if (enabled && running) {
      // Limpa qualquer intervalo existente antes de iniciar um novo
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          if (newTime <= 0 && isActiveRef.current) {
            clearInterval(timerRef.current as NodeJS.Timeout);
            onTimeUp(); // Só chama onTimeUp se o timer ainda estiver ativo
          }
          return newTime >= 0 ? newTime : 0;
        });
      }, 1000);
    } else {
      // Limpa o intervalo se enabled ou running forem false
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      isActiveRef.current = false; // Marca como inativo ao desmontar
      if (timerRef.current) {
        clearInterval(timerRef.current); // Limpa o intervalo ao desmontar
      }
    };
  }, [enabled, running, setTimeLeft, onTimeUp]);

  if (!enabled || !running) return null;

  const progress = timeLeft / duration;

  const formatTime = (seconds: number) => {
    if (isGlobalTimer) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return `${minutes}m ${remainingSeconds}s`;
    }
    return `${seconds}s`;
  };

  return (
    <View style={styles.timerContainer}>
      <Circle
        progress={progress}
        size={75}
        thickness={6}
        color="#0054ff"
        unfilledColor="#e0e0e0"
        borderWidth={0}
        showsText={true}
        formatText={() => formatTime(timeLeft)}
      />
      {isGlobalTimer && (
        <Text style={styles.timerLabel}>Tempo Total</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  timerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  timerLabel: {
    marginTop: 5,
    fontSize: 12,
    color: '#555',
    textAlign: 'center',
  },
});
  