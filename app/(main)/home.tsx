import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, BackHandler } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { getQuestionsByPas } from '@/database/db';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_CORRECT_ANSWERS_KEY = 'correctAnswers';

type Category = {
  name: string;
  questions: number;
  icon: string;
  description: string;
};

export default function Home() {
  const router = useRouter();
  const [points, setPoints] = useState(0);
  const [categories, setCategories] = useState<Category[]>([
    {
      questions: 0,
      name: 'PAS 1',
      icon: '🌑', // Lua nova — começo do ciclo.
      description: 'Você está no início da missão. Conhecimento básico é seu combustível inicial.',
    },
    {
      questions: 0,
      name: 'PAS 2',
      icon: '🛰️', // Satélite — representa navegação e observação precisa na fase intermediária.
      description: 'Você está monitorando sua trajetória com precisão! Continue firme em sua missão espacial.',
    },
    {
      questions: 0,
      name: 'PAS 3',
      icon: '🌟', // Estrela brilhante — simboliza o ápice, brilho máximo antes do pouso.
      description: 'É hora de brilhar! Com todo o conhecimento acumulado, prepare-se para conquistar sua vaga na UnB.',
    },
  ]);
  const [refreshing, setRefreshing] = useState(false);
  const [categoryLoading, setCategoryLoading] = useState<Record<string, boolean>>({
    'PAS 1': false,
    'PAS 2': false,
    'PAS 3': false,
  });
  const [error, setError] = useState<string | null>(null);
  const [greeting, setGreeting] = useState('');
  const [dataLoaded, setDataLoaded] = useState(false);
  const [level, setLevel] = useState('Cadete');
  const [levelDescription, setLevelDescription] = useState('Início da jornada, aprendendo o básico.');
  const [levelIcon, setLevelIcon] = useState('🪐');

  // Personalizar o botão de voltar para impedir retorno ao quiz sem exibir alerta
  useFocusEffect(
    useCallback(() => {
      const handleBackPress = () => {
        // Fecha o aplicativo diretamente ao pressionar o botão de voltar
        BackHandler.exitApp();
        return true; // Indica que o evento foi tratado
      };

      const subscription = BackHandler.addEventListener('hardwareBackPress', handleBackPress);
      return () => subscription.remove(); // Remove o listener quando a tela perde foco
    }, [])
  );

  const calculateLevel = (points: number, categories: Category[]) => {
    const totalQuestions = categories.reduce((sum, cat) => sum + cat.questions, 0);
    const totalPointsPossible = totalQuestions * 10;

    if (totalPointsPossible === 0) {
      return {
        name: 'Cadete',
        description: 'Início da jornada, aprendendo o básico.',
        icon: '🪐',
      };
    }

    const levelThresholds = [
      {
        name: 'Cadete',
        points: 0,
        description: 'Início da jornada, aprendendo o básico.',
        icon: '🎖️', // Medalha para o começo da carreira militar/espacial (cadete)
      },
      {
        name: 'Astronauta',
        points: Math.round(totalPointsPossible * 0.05),
        description: 'Dominando o básico e explorando o espaço.',
        icon: '👨‍🚀', // Astronauta representando o explorador espacial
      },
      {
        name: 'Explorador\nEstelar',
        points: Math.round(totalPointsPossible * 0.15),
        description: 'Desbravando novos horizontes.',
        icon: '🔭', // Telescópio para exploração e descoberta
      },
      {
        name: 'Oficial\nSolar',
        points: Math.round(totalPointsPossible * 0.35),
        description: 'Comandando missões com experiência.',
        icon: '☀️', // Sol para oficial solar, liderança luminosa
      },
      {
        name: 'Comandante\nCelestial',
        points: Math.round(totalPointsPossible * 0.55),
        description: 'Liderando missões complexas.',
        icon: '🪖', // Capacete de comandante/militar para autoridade e comando
      },
      {
        name: 'Guardião\nGaláctico',
        points: Math.round(totalPointsPossible * 0.75),
        description: 'Protegendo o saber universal.',
        icon: '🛡️', // Escudo para proteção do conhecimento
      },
      {
        name: 'Mestre\nCósmico',
        points: Math.round(totalPointsPossible * 0.9),
        description: 'Dominando o cosmos do conhecimento.',
        icon: '🌌', // Galáxia para domínio supremo
      },
    ];

    for (let i = levelThresholds.length - 1; i >= 0; i--) {
      if (points >= levelThresholds[i].points) {
        return {
          name: levelThresholds[i].name,
          description: levelThresholds[i].description,
          icon: levelThresholds[i].icon,
        };
      }
    }
    return {
      name: 'Cadete',
      description: 'Início da jornada, aprendendo o básico.',
      icon: '🪐',
    };
  };

  const loadData = useCallback(async () => {
    try {
      setError(null);
      const saved = await AsyncStorage.getItem(STORAGE_CORRECT_ANSWERS_KEY);
      const newPoints = saved ? parseInt(saved, 10) : 0;
      setPoints(newPoints);

      const updatedCategories = await Promise.all(
        categories.map(async (category) => {
          setCategoryLoading(prev => ({ ...prev, [category.name]: true }));
          const questions = await getQuestionsByPas(category.name);
          setCategoryLoading(prev => ({ ...prev, [category.name]: false }));
          return {
            ...category,
            questions: questions.length,
          };
        })
      );

      setCategories(updatedCategories);
      const levelData = calculateLevel(newPoints, updatedCategories);
      setLevel(levelData.name);
      setLevelDescription(levelData.description);
      setLevelIcon(levelData.icon);
      setDataLoaded(true);
    } catch (error) {
      const errMessage = error instanceof Error ? error.message : String(error);
      if (errMessage.includes('no such column: pasName')) {
        setError('Erro de estrutura de dados. Reinicie o app para corrigir.');
      } else {
        setError('Falha ao carregar missões. Tente novamente.');
      }
    }
  }, [categories]);

  useFocusEffect(
    useCallback(() => {
      const checkPoints = async () => {
        try {
          const saved = await AsyncStorage.getItem(STORAGE_CORRECT_ANSWERS_KEY);
          const newPoints = saved ? parseInt(saved, 10) : 0;
          setPoints(newPoints);
          const levelData = calculateLevel(newPoints, categories);
          setLevel(levelData.name);
          setLevelDescription(levelData.description);
          setLevelIcon(levelData.icon);
        } catch (error) {
          // Silent fail for simplicity
        }
      };
      checkPoints();
    }, [categories])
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
    if (!dataLoaded) {
      loadData();
    }
  }, [dataLoaded, loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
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
            <View style={styles.statItem}>
              <Text style={styles.statIcon}>{levelIcon}</Text>
              <View style={styles.statTextContainer}>
                <Text style={styles.statLabel}>NÍVEL</Text>
                <Text style={styles.statValue}>{level}</Text>
              </View>
            </View>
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
            disabled={category.questions === 0 || categoryLoading[category.name]}
          >
            <Text style={styles.cardIcon}>{category.icon}</Text>
            <View style={styles.cardTextContainer}>
              <Text style={styles.cardTitle}>{category.name}</Text>
              <Text style={styles.cardDescription}>{category.description}</Text>
              <View style={styles.cardFooter}>
                <Text style={styles.cardQuestions}>
                  {category.questions > 0 ? `${category.questions} missões` : '0 missões'}
                </Text>
                {categoryLoading[category.name] ? (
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
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  greeting: { fontSize: 24, fontWeight: 'bold', color: '#1a2d5a' },
  subGreeting: { fontSize: 16, color: '#5a6b8c' },
  profileIcon: { width: 50, height: 50, borderRadius: 10, backgroundColor: '#e6e9f0', justifyContent: 'center', alignItems: 'center' },
  profileText: { fontSize: 25, color: '#1a2d5a' },
  stats: {
    flexDirection: 'column',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 10,
  },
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
});
