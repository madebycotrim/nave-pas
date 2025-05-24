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
  isGlobalTimer?: boolean; // Indica se o timer é global (para modo simulado)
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

  useEffect(() => {
    if (enabled && running) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          if (newTime <= 0) {
            onTimeUp();
          }
          return newTime >= 0 ? newTime : 0;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [enabled, running, setTimeLeft, onTimeUp]);

  useEffect(() => {
    if (timeLeft <= 0 && enabled && running) {
      onTimeUp();
    }
  }, [timeLeft, onTimeUp, enabled, running]);

  if (!enabled || !running) return null;

  const progress = timeLeft / duration;

  // Formata o tempo restante para minutos e segundos se for um timer global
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
