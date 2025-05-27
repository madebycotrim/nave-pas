import React, { useEffect, useRef, useState } from 'react';
import { View, Text as RNText, StyleSheet } from 'react-native';
import Svg, { Circle as SvgCircle, Text } from 'react-native-svg';

interface TimerProps {
  duration: number; // em milissegundos
  onComplete: () => void;
  running: boolean;
  isGlobalTimer?: boolean;
}

interface ProgressCircleProps {
  radius: number;
  strokeWidth: number;
  progress: number; // Valor entre 0 e 1
  color: string;
  timeLeft: number; // Tempo restante em milissegundos
  isGlobalTimer: boolean; // Para formatar o tempo de forma diferente
}

const ProgressCircle: React.FC<ProgressCircleProps> = ({
  radius,
  strokeWidth,
  progress,
  color,
  timeLeft,
  isGlobalTimer,
}) => {
  const [circumference, setCircumference] = useState(0);

  useEffect(() => {
    const circumferenceValue = 2 * Math.PI * radius;
    setCircumference(circumferenceValue);
  }, [radius]);

  const strokeDashoffset = circumference * (1 - progress);

  const formatTime = (ms: number) => {
    const seconds = Math.ceil(ms / 1000);
    if (isGlobalTimer) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return `${minutes}m ${remainingSeconds}s`;
    }
    return `${seconds}s`;
  };

  const formattedTime = formatTime(timeLeft);

  return (
    <View style={{ aspectRatio: 1, width: radius * 2 }}>
      <Svg width={radius * 2} height={radius * 2}>
        <SvgCircle
          stroke="#e0e0e0" // Cor do círculo de fundo
          fill="transparent"
          strokeWidth={strokeWidth}
          cx={radius}
          cy={radius}
          r={radius - strokeWidth / 2}
        />
        <SvgCircle
          stroke={color}
          fill="transparent"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          cx={radius}
          cy={radius}
          r={radius - strokeWidth / 2}
        />
        <Text
          x="50%"
          y="50%"
          textAnchor="middle"
          alignmentBaseline="middle"
          fontSize={radius / 2.5}
          fill="#333"
          fontWeight="bold"
        >
          {formattedTime}
        </Text>
      </Svg>
    </View>
  );
};

const AdvancedTimer = ({ duration, onComplete, running, isGlobalTimer = false }: TimerProps) => {
  const [timeLeft, setTimeLeft] = useState<number>(duration);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const lastUpdate = useRef<number>(Date.now());
  const frameRef = useRef<number | null>(null);
  const isActiveRef = useRef<boolean>(true);

  const updateTimer = () => {
    if (!isActiveRef.current) {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      return;
    }

    const now = Date.now();
    const delta = now - lastUpdate.current;

    setTimeLeft(prev => {
      const newTime = prev - delta;
      if (newTime <= 0) {
        if (frameRef.current !== null) {
          cancelAnimationFrame(frameRef.current);
          frameRef.current = null;
        }
        setIsCompleted(true); // Marca como concluído, mas não chama onComplete diretamente
        return 0;
      }
      return newTime;
    });

    lastUpdate.current = now;
    frameRef.current = requestAnimationFrame(updateTimer);
  };

  useEffect(() => {
    isActiveRef.current = true;
    if (running) {
      lastUpdate.current = Date.now();
      frameRef.current = requestAnimationFrame(updateTimer);
    } else {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    }

    return () => {
      isActiveRef.current = false;
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [running, duration, isGlobalTimer]);

  // Atualiza o timer se a duração mudar (ex: ao reiniciar o quiz)
  useEffect(() => {
    setTimeLeft(duration);
    setIsCompleted(false); // Reinicia o estado de conclusão
  }, [duration, isGlobalTimer]);

  // Dispara onComplete apenas após a renderização, quando isCompleted mudar para true
  useEffect(() => {
    if (isCompleted && isActiveRef.current) {
      onComplete();
    }
  }, [isCompleted, onComplete, timeLeft, isGlobalTimer]);

  const progress = duration > 0 ? timeLeft / duration : 0;

  return (
    <View style={styles.timerContainer}>
      <ProgressCircle
        radius={37.5} // Ajustado para um tamanho de 75 (diâmetro = 2 * raio)
        strokeWidth={6}
        progress={progress}
        color="#0054ff"
        timeLeft={timeLeft}
        isGlobalTimer={isGlobalTimer}
      />
      {isGlobalTimer && <RNText style={styles.timerLabel}>Tempo Total</RNText>}
    </View>
  );
};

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

export default AdvancedTimer;
