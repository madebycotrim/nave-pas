import React from 'react';
import { StyleSheet, Text, View, FlatList, ActivityIndicator, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLevelContext } from '@/utils/LevelContext';

type Level = {
  name: string;
  points: number;
  description: string;
  icon: string;
  color: string;
};

function shuffleWords(text: string): string {
  const words = text.split(' ');
  if (words.length < 2) return text;
  return words.sort(() => Math.random() - 0.5).join(' ');
}

export default function Achievements() {
  const router = useRouter();
  const { points, levelThresholds, loading, error } = useLevelContext();

  const nextAchievementIndex = levelThresholds.findIndex(level => points < level.points);
  const visibleAchievements = nextAchievementIndex === -1
    ? levelThresholds.length
    : nextAchievementIndex + 1;

  const renderAchievement = ({ item, index }: { item: Level; index: number }) => {
    const isUnlocked = points >= item.points;
    const isNext = index === nextAchievementIndex;
    const isVisible = isUnlocked || isNext;

    let cardOpacity = 0.3;
    if (isUnlocked) cardOpacity = 1;
    else if (isNext) cardOpacity = 0.7;

    // Próximo troféu: tudo em cinza claro (#bbb)
    const borderColor = isUnlocked ? item.color : isNext ? '#bbb' : undefined;
    const iconColor = isUnlocked ? item.color : isNext ? '#bbb' : '#888';
    const pointsColor = isUnlocked ? item.color : isNext ? '#bbb' : '#888';

    const cardStyle = [
      styles.achievementCard,
      (isUnlocked || isNext) && {
        borderLeftWidth: 4,
        borderLeftColor: borderColor,
      },
      { opacity: cardOpacity },
    ];

    return (
      <View style={{ position: 'relative' }}>
        <View style={cardStyle}>
          <Text style={[
            styles.achievementIcon,
            { color: iconColor }
          ]}>
            {item.icon}
          </Text>
          <View style={styles.achievementTextContainer}>
            {isVisible ? (
              <>
                <Text style={[
                  styles.achievementName,
                  isNext && { color: '#bbb' }
                ]}>
                  {isUnlocked
                    ? item.name
                    : shuffleWords(item.name)}
                </Text>
                <Text style={[
                  styles.achievementDesc,
                  isNext && { color: '#bbb' }
                ]}>
                  {isUnlocked
                    ? item.description
                    : shuffleWords(item.description)}
                </Text>
                {isNext && (
                  <Text style={styles.mysteryHint}>
                    💡 Dica: descubra o significado das palavras embaralhadas!
                  </Text>
                )}
                <Text style={[
                  styles.achievementPoints,
                  { color: pointsColor }
                ]}>
                  {item.points === 0 ? 'Início' : `${item.points} pontos`}
                </Text>
              </>
            ) : (
              <>
                <Text style={styles.placeholderText}>Troféu Secreto</Text>
                <Text style={styles.placeholderHint}>Acumule mais pontos para desbloquear este troféu da missão</Text>
              </>
            )}
          </View>
        </View>
        {isUnlocked && (
          <Ionicons
            name="checkmark-circle"
            size={22}
            color={item.color}
            style={{
              position: 'absolute',
              top: 8,
              right: 8,
              backgroundColor: '#fff',
              borderRadius: 11,
              zIndex: 1,
            }}
          />
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.push('/home')} accessibilityLabel="Voltar">
          <Ionicons name="arrow-back" size={24} color="#1a2d5a" />
        </TouchableOpacity>
        <Text style={styles.title}>Troféus da Missão</Text>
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
  },
  placeholder: {
    borderLeftWidth: 0,
  },
  achievementIcon: {
    fontSize: 40,
    marginRight: 15,
    color: '#888',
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
  mysteryHint: {
    fontSize: 12,
    color: '#888',
    fontStyle: 'italic',
    marginTop: 2,
    marginBottom: 2,
  },
});
