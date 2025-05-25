import { Stack } from 'expo-router';
import { LevelProvider } from '@/utils/LevelContext';

export default function MainLayout() {
  return (
    <LevelProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="home" options={{ title: 'Home' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="quiz" options={{ title: 'Quiz' }} />
        <Stack.Screen name="achievements" options={{ title: 'Achievements' }} />
      </Stack>
    </LevelProvider>
  );
}