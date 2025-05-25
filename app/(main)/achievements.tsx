import React from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLevelContext } from '@/utils/LevelContext';

export default function Achievements() {
  const router = useRouter();
  const { points, levelThresholds, loading, error } = useLevelContext();

  const nextAchievementIndex = levelThresholds.findIndex(level => points < level.points);
  const visibleAchievements = nextAchievementIndex === -1
    ? levelThresholds.length
    : nextAchievementIndex + 1;

  const renderAchievement = ({ item, index }: { item: any; index: number }) => {
    const isUnlocked = points >= item.points;
    const isNext = index === nextAchievementIndex;
    const isVisible = isUnlocked || isNext;

    return (
      <View
        style={[
          styles.achievementCard,
          isUnlocked && styles.unlocked,
          !isVisible && styles.placeholder,
        ]}
      >
        <Text style={styles.achievementIcon}>
          {isVisible ? item.icon : '🔒'}
        </Text>
        <View style={styles.achievementTextContainer}>
          {isVisible ? (
            <>
              <Text style={styles.achievementName}>{item.name}</Text>
              <Text style={styles.achievementDesc}>{item.description}</Text>
              <Text style={styles.achievementPoints}>
                {item.points === 0 ? 'Início' : `${item.points} pontos`}
              </Text>
            </>
          ) : (
            <>
              <Text style={styles.placeholderText}>Conquista Bloqueada</Text>
              <Text style={styles.placeholderHint}>Continue progredindo</Text>
            </>
          )}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/home')} accessibilityLabel="Voltar">
          <Ionicons name="arrow-back" size={24} color="#1a2d5a" />
        </TouchableOpacity>
        <Text style={styles.title}>Suas Conquistas</Text>
      </View>
      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      ) : (
        <FlatList
          data={levelThresholds}
          keyExtractor={(_, index) => index.toString()}
          renderItem={renderAchievement}
          contentContainerStyle={styles.list}
          initialNumToRender={visibleAchievements}
          windowSize={5}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f6fa',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1a2d5a',
    textAlign: 'center',
  },
  errorContainer: {
    backgroundColor: '#fee2e2',
    padding: 10,
    borderRadius: 5,
    marginBottom: 15,
  },
  errorText: {
    color: '#dc2626',
    fontSize: 14,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#5a6b8c',
  },
  list: {
    paddingBottom: 20,
  },
  achievementCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 4,
    opacity: 0.5,
  },
  unlocked: {
    opacity: 1,
    borderLeftWidth: 4,
    borderLeftColor: '#3b82f6',
  },
  placeholder: {
    opacity: 0.3,
    borderLeftWidth: 0,
  },
  achievementIcon: {
    fontSize: 40,
    color: '#3b82f6',
    marginRight: 15,
  },
  achievementTextContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  achievementName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1a2d5a',
    marginBottom: 5,
  },
  achievementDesc: {
    fontSize: 12,
    color: '#5a6b8c',
    marginBottom: 5,
  },
  achievementPoints: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3b82f6',
  },
  placeholderText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#888',
    marginBottom: 5,
  },
  placeholderHint: {
    fontSize: 12,
    color: '#aaa',
  },
});
