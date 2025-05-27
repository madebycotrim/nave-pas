import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, BackHandler } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLevelContext } from '@/utils/LevelContext';

export default function Home() {
  const router = useRouter();
  const { points, level, levelDescription, levelIcon, categories, loading, error, refreshData } = useLevelContext();
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('');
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
      // Atualiza os dados toda vez que a tela ganha foco
      refreshData();
      setPreviousLevel(level);
    }, [level, refreshData])
  );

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
              <Ionicons name="cog" style={styles.profileText} />
            </View>
          </TouchableOpacity>
        </View>
        {error ? (
          <View style={styles.errorContainer}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f6fa', padding: 20 },
  errorContainer: { backgroundColor: '#fee2e2', padding: 10, borderRadius: 5, marginBottom: 15 },
  errorText: { color: '#dc2626', fontSize: 14, textAlign: 'center' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, maxWidth: '100%' },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#1a2d5a' },
  subGreeting: { fontSize: 16, color: '#5a6b8c' },
  profileIcon: { width: 50, height: 50, borderRadius: 10, backgroundColor: '#e6e9f0', justifyContent: 'center', alignItems: 'center' },
  profileText: { fontSize: 32, color: '#1a2d5a' },
  stats: { flexDirection: 'column', alignItems: 'center', backgroundColor: '#fff', borderRadius: 10, padding: 10, marginBottom: 20, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 5, elevation: 4 },
  statsRow: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', width: '100%', marginBottom: 10 },
  statItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flex: 1 },
  statIcon: { fontSize: 24, color: '#3b82f6', marginRight: 15 },
  statTextContainer: { flexDirection: 'column', alignItems: 'center' },
  statLabel: { fontSize: 12, color: '#5a6b8c' },
  statValue: { fontSize: 18, fontWeight: 'bold', color: '#1a2d5a', textAlign: 'center' },
  divider: { width: 1, height: 50, backgroundColor: '#d1d5db', marginHorizontal: 20 },
  levelDescription: { fontSize: 14, color: '#5a6b8c', paddingHorizontal: 10, width: '100%' },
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
  viewMore: { fontSize: 12, color: '#3b82f6', marginTop: 2 }
});
