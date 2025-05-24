import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

type AnswerCardProps = {
  correctAnswer: string | null;
  explanation?: string;
  isCorrect: boolean | null;
  showOnlyCorrect?: boolean;
};

const AnswerCard = ({ correctAnswer, explanation, isCorrect, showOnlyCorrect }: AnswerCardProps) => {
  if (!correctAnswer) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.correctAnswer}>
        <Text style={{ fontWeight: 'bold' }}>Resposta</Text>: {correctAnswer}
      </Text>
      {!showOnlyCorrect && explanation && (
        <Text style={styles.explanation}>{explanation}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    backgroundColor: '#eef',
    padding: 12,
    alignSelf: 'flex-start',  
    width: '100%',  
  },
  correctAnswer: {
    color: '#1f53bd',
  },
  explanation: {
    marginTop: 8,
    color: '#444',
  },
});

export default AnswerCard;
