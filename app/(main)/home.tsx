import React, { useState, useEffect, useCallback, useRef } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, BackHandler, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { useLevelContext } from '@/utils/LevelContext';

export default function Home() {
  const router = useRouter();
  const { points, level, levelDescription, levelIcon, categories, loading, error, refreshData } = useLevelContext();
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [showAchievement, setShowAchievement] = useState(false);
  const [achievementName, setAchievementName] = useState('');
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.5)).current;
  const [previousLevel, setPreviousLevel] = useState('Cadete');

  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        BackHandler.exitApp();
        return true;
      };
      const subscription = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      return () => subscription.remove();
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      if (level !== previousLevel && previousLevel !== 'Cadete') {
        showAchievementPopup(level);
      }
      setPreviousLevel(level);
    }, [level, previousLevel])
  );

  const showAchievementPopup = (newLevelName: string) => {
    setAchievementName(newLevelName);
    setShowAchievement(true);
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const hideAchievementPopup = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.5,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start(() => setShowAchievement(false));
  };

  useEffect(() => {
    const updateGreeting = () => {
      const hour = new Date().getHours();
      if (hour >= 5 && hour < 12) setGreeting('Bom dia');
      else if (hour >= 12 && hour < 18) setGreeting('Boa tarde');
      else if (hour >= 18 && hour < 24) setGreeting('Boa noite');
      else setGreeting('Boa madrugada');
    };
    updateGreeting();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={['#3b82f6']}
            tintColor="#3b82f6"
            accessibilityLabel="Atualizar tela"
            accessibilityHint="Arraste para baixo para atualizar a pontuação e as missões"
          />
        }
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting}!</Text>
            <Text style={styles.subGreeting}>Tá pronto pra essa aventura estelar?</Text>
          </View>
          <TouchableOpacity
            onPress={() => router.push('/settings')}
            activeOpacity={0.7}
          >
            <View style={styles.profileIcon}>
              <Text style={styles.profileText}>🧑‍🚀</Text>
            </View>
          </TouchableOpacity>
        </View>
        {error && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}
        <View style={styles.stats}>
          <View style={styles.statsRow}>
            <TouchableOpacity
              style={styles.statItem}
              onPress={() => router.push('/achievements')}
              activeOpacity={0.7}
            >
              <Text style={styles.statIcon}>{levelIcon}</Text>
              <View style={styles.statTextContainer}>
                <Text style={styles.statLabel}>NÍVEL</Text>
                <Text style={styles.statValue}>{level}</Text>
              </View>
            </TouchableOpacity>
            <View style={styles.divider} />
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>⭐</Text>
              <View style={styles.statTextContainer}>
                <Text style={styles.statLabel}>PONTOS</Text>
                <Text style={styles.statValue}>{points}</Text>
              </View>
            </View>
          </View>
          <Text style={styles.levelDescription}>{levelDescription}</Text>
        </View>
        <Text style={styles.sectionSubtitle}>Vamos decolar!</Text>
        {categories.map((category, index) => (
          <TouchableOpacity
            key={index}
            style={styles.card}
            onPress={() => router.push({ pathname: '/intro', params: { pasName: category.name } })}
            activeOpacity={0.7}
            disabled={category.questions === 0 || loading}
          >
            <Text style={styles.cardIcon}>{category.icon}</Text>
            <View style={styles.cardTextContainer}>
              <Text style={styles.cardTitle}>{category.name}</Text>
              <Text style={styles.cardDescription}>{category.description}</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.cardQuestions}>
                  {category.questions > 0 ? `${category.questions} missões` : '0 missões'}
                </Text>
                {loading ? (
                  <ActivityIndicator size="small" color="#3b82f6" />
                ) : (
                  <Text style={[styles.cardAction, category.questions === 0 && styles.cardActionDisabled]}>
                    Começar ➔
                  </Text>
                )}
              </View>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
      {showAchievement && (
        <Animated.View style={[styles.popupContainer, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          <View style={styles.popup}>
            <Text style={styles.popupTitle}>Conquista Desbloqueada!</Text>
            <Text style={styles.popupIcon}>{levelIcon}</Text>
            <Text style={styles.popupText}>{achievementName}</Text>
            <TouchableOpacity onPress={hideAchievementPopup} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20 },
  errorContainer: { backgroundColor: '#fee2e2', padding: 10, borderRadius: 5, marginBottom: 15 },
  errorText: { color: '#dc2626', fontSize: 14, textAlign: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#1a2d5a' },
  subGreeting: { fontSize: 16, color: '#5a6b8c' },
  profileIcon: { width: 50, height: 50, borderRadius: 10, backgroundColor: '#e6e9f0', justifyContent: 'center', alignItems: 'center' },
  profileText: { fontSize: 25, color: '#1a2d5a' },
  stats: { flexDirection: 'column', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 15, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: '100%', marginBottom: 10 },
  statItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flex: 1 },
  statIcon: { fontSize: 24, color: '#3b82f6', marginRight: 10 },
  statTextContainer: { flexDirection: 'column', alignItems: 'center' },
  statLabel: { fontSize: 12, color: '#5a6b8c' },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#1a2d5a' },
  divider: { width: 1, height: 50, backgroundColor: '#d1d5db', marginHorizontal: 20 },
  levelDescription: { fontSize: 14, color: '#5a6b8c', textAlign: 'center', marginTop: 10, paddingHorizontal: 10, width: '100%' },
  sectionSubtitle: { fontSize: 18, fontWeight: 'bold', color: '#1a2d5a', marginBottom: 15 },
  list: { flexDirection: 'column' },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: 10, padding: 15, marginBottom: 15, flexDirection: 'row', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 4 },
  cardIcon: { fontSize: 40, color: '#3b82f6', marginRight: 15 },
  cardTextContainer: { flex: 1, flexDirection: 'column', justifyContent: 'center' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#1a2d5a', marginBottom: 5 },
  cardDescription: { fontSize: 12, color: '#5a6b8c', marginBottom: 10 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardQuestions: { fontSize: 14, color: '#5a6b8c' },
  cardAction: { fontSize: 14, color: '#3b82f6', fontWeight: 'bold' },
  cardActionDisabled: { color: '#d1d5db' },
  viewMore: { fontSize: 12, color: '#3b82f6', marginTop: 2 },
  popupContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 1000,
  },
  popup: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  popupTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a2d5a',
    marginBottom: 10,
  },
  popupIcon: {
    fontSize: 50,
    color: '#3b82f6',
    marginBottom: 10,
  },
  popupText: {
    fontSize: 18,
    color: '#1a2d5a',
    textAlign: 'center',
    marginBottom: 20,
  },
  closeButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 5,
  },
  closeButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
  },
});
