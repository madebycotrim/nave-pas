import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface StatCardProps {
    totalQuestions: number;
    correctAnswers: number;
    errors: number;
    precision: string;
}

export default function StatCard({ totalQuestions, correctAnswers, errors, precision }: StatCardProps) {
    return (
        <View style={styles.statsCard}>
            <View style={styles.statsRow}>
                <View style={styles.statItem}>
                    <Ionicons name="document-text-outline" size={24} color="#64B5F6" style={styles.statIcon} />
                    <Text style={styles.statLabel}>Respondidas</Text>
                    <Text style={styles.statValue}>{totalQuestions}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.statItem}>
                    <Ionicons name="checkmark-circle-outline" size={24} color="#4CAF50" style={styles.statIcon} />
                    <Text style={styles.statLabel}>Acertos</Text>
                    <Text style={styles.statValue}>{correctAnswers}</Text>
                </View>

                <View style={styles.divider} />

                <View style={styles.statItem}>
                    <Ionicons name="close-circle-outline" size={24} color="#F44336" style={styles.statIcon} />
                    <Text style={styles.statLabel}>Erros</Text>
                    <Text style={styles.statValue}>{errors}</Text>
                </View>
            </View>
            <View style={styles.precisionContainer}>
                <Text style={styles.precisionLabel}>Precisão: {precision}%</Text>
                <View style={styles.precisionBar}>
                    <View style={[styles.precisionFill, { width: `${parseFloat(precision) || 0}%` }]} />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    statsCard: {
        padding: 12,
        borderRadius: 15,
        marginVertical: 16,
        marginHorizontal: 16,
        elevation: 1,
        width: '100%',
        alignSelf: 'center',
        backgroundColor: '#f8fafc', // Substituindo o gradiente por uma cor sólida
    },
    statsRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    statIcon: {
        marginBottom: 5,
    },
    statLabel: {
        fontSize: 12,
        marginBottom: 8,
        textAlign: 'center',
    },
    statValue: {
        fontSize: 16,
        fontWeight: '600',
        textAlign: 'center',
    },
    divider: {
        width: 1.5,
        height: '75%',
        backgroundColor: '#e2e8f0',
        marginHorizontal: 4,
    },
    precisionContainer: {
        marginTop: 16,
        paddingHorizontal: 8,
    },
    precisionLabel: {
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 6,
        color: '#64748b',
    },
    precisionBar: {
        width: '100%',
        height: 10,
        backgroundColor: '#e2e8f0',
        borderRadius: 5,
        overflow: 'hidden',
    },
    precisionFill: {
        height: '100%',
        backgroundColor: '#3b82f6',
        borderRadius: 5,
    },
});
