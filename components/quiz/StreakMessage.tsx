import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StreakMessageProps {
  show: boolean;
  message: string;
  onHide: () => void;
}

export default function StreakMessage({ show, message, onHide }: StreakMessageProps) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const colorScheme = useColorScheme(); // Obtém o esquema de cores do dispositivo (light ou dark)

  useEffect(() => {
    console.log('StreakMessage show:', show);
    if (show) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }).start();

      const timer = setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => {
          console.log('StreakMessage hidden after timeout');
          onHide();
        });
      }, 5000);

      return () => clearTimeout(timer);
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [show, fadeAnim, onHide]);

  if (!show) {
    return null;
  }

  const backgroundColor = colorScheme === 'dark' ? '#0F2027' : '#FCE38A'; // Azul petróleo escuro / amarelo solar
  const iconColor = colorScheme === 'dark' ? '#F9D423' : '#F38181';       // Amarelo forte / vermelho claro
  const textColor = colorScheme === 'dark' ? '#FFFFFF' : '#6A0572';       // Branco puro / roxo intenso
  const closeIconColor = colorScheme === 'dark' ? '#F7F7F7' : '#9D4EDD';  // Branco claro / violeta

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim, backgroundColor }]}>
      <Ionicons name="flame" size={30} color={iconColor} style={styles.icon} />
      <Text style={[styles.message, { color: textColor }]}>{message}</Text>
      <TouchableOpacity onPress={onHide} style={styles.closeButton}>
        <Ionicons name="close-outline" size={20} color={closeIconColor} />
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 15,
    borderRadius: 10,
    marginVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#00000033',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 5,
    flexDirection: 'row',
    maxWidth: '90%',
    alignSelf: 'center', // Centraliza horizontalmente
    zIndex: 1000,
    position: 'absolute',
    top: 20,
  },
  icon: {
    marginRight: 10,
  },
  message: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    flex: 1,
  },
  closeButton: {
    padding: 5,
  },
});
