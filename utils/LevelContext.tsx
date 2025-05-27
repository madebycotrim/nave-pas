import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getQuestionsByPas } from '@/database/db';

const STORAGE_CORRECT_ANSWERS_KEY = 'correctAnswers';

type Category = {
    name: string;
    questions: number;
    icon: string;
    description: string;
};

type Level = {
    name: string;
    points: number;
    description: string;
    icon: string;
};

type LevelContextType = {
    points: number;
    level: string;
    levelDescription: string;
    levelIcon: string;
    levelThresholds: Level[];
    categories: Category[];
    loading: boolean;
    error: string | null;
    refreshData: () => Promise<void>;
};

const LevelContext = createContext<LevelContextType | undefined>(undefined);

export const LevelProvider = ({ children }: { children: React.ReactNode }) => {
    const [points, setPoints] = useState(0);
    const [categories, setCategories] = useState<Category[]>([
        { name: 'PAS 1', questions: 0, icon: '🌑', description: 'Você está no início da missão. Conhecimento básico é seu combustível inicial.' },
        { name: 'PAS 2', questions: 0, icon: '🛰️', description: 'Você está monitorando sua trajetória com precisão! Continue firme em sua missão espacial.' },
        { name: 'PAS 3', questions: 0, icon: '🌟', description: 'É hora de brilhar! Com todo o conhecimento acumulado, prepare-se para conquistar sua vaga na UnB.' },
    ]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [level, setLevel] = useState('Cadete');
    const [levelDescription, setLevelDescription] = useState('Início da jornada, aprendendo o básico.');
    const [levelIcon, setLevelIcon] = useState('🪐');
    const [levelThresholds, setLevelThresholds] = useState<Level[]>([]);
    const isDataLoaded = useRef(false);

    const calculateLevel = useCallback((points: number, categories: Category[]) => {
        const totalQuestions = categories.reduce((sum, cat) => sum + cat.questions, 0);
        const totalPointsPossible = totalQuestions * 10;

        if (totalPointsPossible === 0) {
            setLevel('Cadete');
            setLevelDescription('Início da jornada, aprendendo o básico.');
            setLevelIcon('🪐');
            setLevelThresholds([]);
            return;
        }

        const thresholds = [
            { name: 'Cadete', points: 0, description: 'Início da jornada, aprendendo o básico da missão.', icon: '🎖️' },
            { name: 'Aprendiz\nOrbital', points: Math.round(totalPointsPossible * 0.04), description: 'Em órbita, adquirindo experiência inicial.', icon: '🛰️' },
            { name: 'Astronauta', points: Math.round(totalPointsPossible * 0.10), description: 'Pronto para operações no espaço sideral.', icon: '👨‍🚀' },
            { name: 'Explorador\nEstelar', points: Math.round(totalPointsPossible * 0.20), description: 'Desbravando novas fronteiras do universo.', icon: '🔭' },
            { name: 'Oficial\nSolar', points: Math.round(totalPointsPossible * 0.35), description: 'Comando e estratégia em missões avançadas.', icon: '☀️' },
            { name: 'Comandante\nCelestial', points: Math.round(totalPointsPossible * 0.55), description: 'Liderança em operações cósmicas.', icon: '🪖' },
            { name: 'Guardião\nGaláctico', points: Math.round(totalPointsPossible * 0.75), description: 'Defensor do conhecimento universal.', icon: '🛡️' },
            { name: 'Mestre\nCósmico', points: Math.round(totalPointsPossible * 0.9), description: 'Domínio completo do saber intergaláctico.', icon: '🌌' },
        ];

        setLevelThresholds(thresholds);

        for (let i = thresholds.length - 1; i >= 0; i--) {
            if (points >= thresholds[i].points) {
                setLevel(thresholds[i].name);
                setLevelDescription(thresholds[i].description);
                setLevelIcon(thresholds[i].icon);
                return;
            }
        }
        setLevel('Cadete');
        setLevelDescription('Início da jornada, aprendendo o básico.');
        setLevelIcon('🪐');
    }, []);

    const loadData = useCallback(async () => {
        if (isDataLoaded.current) return;

        try {
            setError(null);
            setLoading(true);
            const saved = await AsyncStorage.getItem(STORAGE_CORRECT_ANSWERS_KEY);
            const newPoints = saved ? parseInt(saved, 10) : 0;
            setPoints(newPoints);

            const updatedCategories = await Promise.all(
                categories.map(async (category) => {
                    try {
                        const questions = await getQuestionsByPas(category.name);
                        return { ...category, questions: questions.length };
                    } catch (err) {
                        console.warn(`Erro ao carregar perguntas para ${category.name}:`, err);
                        setError(`Falha ao carregar dados de ${category.name}.`);
                        return category;
                    }
                })
            );

            setCategories(updatedCategories);
            calculateLevel(newPoints, updatedCategories);
            isDataLoaded.current = true;
        } catch (error) {
            const errMessage = error instanceof Error ? error.message : String(error);
            setError(errMessage.includes('no such column: pasName')
                ? 'Erro de estrutura de dados. Reinicie o app para corrigir.'
                : 'Falha ao carregar dados. Tente novamente.');
        } finally {
            setLoading(false);
        }
    }, [calculateLevel]); // Removido 'categories' da lista de dependências

    const refreshData = useCallback(async () => {
        isDataLoaded.current = false;
        await loadData();
    }, [loadData]);

    useEffect(() => {
        loadData();
    }, []); // Carrega apenas uma vez no mount

    return (
        <LevelContext.Provider
            value={{
                points,
                level,
                levelDescription,
                levelIcon,
                levelThresholds,
                categories,
                loading,
                error,
                refreshData,
            }}
        >
            {children}
        </LevelContext.Provider>
    );
};

export const useLevelContext = () => {
    const context = useContext(LevelContext);
    if (context === undefined) {
        throw new Error('useLevelContext must be used within a LevelProvider');
    }
    return context;
};
