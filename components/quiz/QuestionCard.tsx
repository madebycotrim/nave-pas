import { StyleSheet, Text, View } from 'react-native';

interface QuestionCardProps {
  question: string;
}

export default function QuestionCard({ question }: QuestionCardProps) {
  return (
    <View style={styles.questionCard}>
      <Text style={styles.questionText}>{question}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  questionCard: {
    backgroundColor: '#fff',
    borderRadius: 8, 
    padding: 16,  
    marginBottom: 20, 
    width: '95%',
    maxWidth: 500, 
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignSelf: 'center', 
    shadowColor: '#000', 
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2, 
  },
  questionText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333', 
    textAlign: 'center',
    lineHeight: 22,
    flexShrink: 1,  
    flexWrap: 'wrap', 
  },
});
