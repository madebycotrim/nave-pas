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
    color: string; // Adicionado campo color
};

type LevelContextType = {
    points: number;
    level: string;
    levelDescription: string;
    levelIcon: string;
    levelColor: string; // Adicionado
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
        {
            name: 'PAS 1',
            questions: 0,
            icon: '🚀',
            description: 'Hora de lançar sua nave! Domine os fundamentos essenciais para decolar rumo ao desconhecido.',
        },
        {
            name: 'PAS 2',
            questions: 0,
            icon: '🛰️',
            description: 'Você está em órbita, ajustando sua trajetória e se preparando para explorar novos horizontes.',
        },
        {
            name: 'PAS 3',
            questions: 0,
            icon: '🌟',
            description: 'Agora é hora de brilhar como uma estrela em sua jornada intergaláctica.',
        },
    ]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [level, setLevel] = useState('Cadete');
    const [levelDescription, setLevelDescription] = useState('Início da missão, aprendendo os primeiros passos.');
    const [levelIcon, setLevelIcon] = useState('🪐');
    const [levelColor, setLevelColor] = useState('#60a5fa'); // Novo estado para cor
    const [levelThresholds, setLevelThresholds] = useState<Level[]>([]);
    const isDataLoaded = useRef(false);

    const calculateLevel = useCallback((points: number, categories: Category[]) => {
        const totalQuestions = categories.reduce((sum, cat) => sum + cat.questions, 0);
        const totalPointsPossible = totalQuestions * 10;

        if (totalPointsPossible === 0) {
            setLevel('Cadete');
            setLevelDescription('Sua nave está em preparação para o lançamento. Vamos começar a jornada!');
            setLevelIcon('🪐');
            setLevelColor('#60a5fa');
            setLevelThresholds([]);
            return;
        }

        const thresholds = [
            {
                name: 'Cadete',
                points: 0,
                description: 'Sua jornada espacial começou! Prepare-se para explorar os fundamentos do conhecimento.',
                icon: '🎖️',
                color: '#60a5fa',
            },
            {
                name: 'Aprendiz Orbital',
                points: Math.round(totalPointsPossible * 0.04),
                description: 'Atingiu a órbita inicial, agora é hora de dominar as habilidades essenciais para voar mais alto.',
                icon: '🛰️',
                color: '#3b82f6',
            },
            {
                name: 'Astronauta',
                points: Math.round(totalPointsPossible * 0.10),
                description: 'Você já está ultrapassando a atmosfera. A exploração do universo começa agora!',
                icon: '👨‍🚀',
                color: '#2563eb',
            },
            {
                name: 'Explorador Estelar',
                points: Math.round(totalPointsPossible * 0.20),
                description: 'Agora você está desbravando as estrelas. A curiosidade vai guiá-lo a novas galáxias.',
                icon: '🔭',
                color: '#f59e0b',
            },
            {
                name: 'Oficial Solar',
                points: Math.round(totalPointsPossible * 0.35),
                description: 'Sua nave brilha com a intensidade do sol! Conduza sua missão com foco e coragem.',
                icon: '☀️',
                color: '#ea580c',
            },
            {
                name: 'Comandante Celestial',
                points: Math.round(totalPointsPossible * 0.55),
                description: 'Você é o líder da expedição! A sabedoria e a coragem são suas ferramentas mais valiosas.',
                icon: '🪖',
                color: '#dc2626',
            },
            {
                name: 'Guardião Galáctico',
                points: Math.round(totalPointsPossible * 0.75),
                description: 'Sua missão agora é proteger o saber do universo. Defender o conhecimento é sua missão final.',
                icon: '🛡️',
                color: '#6366f1',
            },
            {
                name: 'Mestre Cósmico',
                points: Math.round(totalPointsPossible * 0.9),
                description: 'Você alcançou as fronteiras do universo do conhecimento! Inspire as próximas gerações a conquistar o cosmos.',
                icon: '🌌',
                color: '#7c3aed',
            },
        ];

        setLevelThresholds(thresholds);

        for (let i = thresholds.length - 1; i >= 0; i--) {
            if (points >= thresholds[i].points) {
                setLevel(thresholds[i].name);
                setLevelDescription(thresholds[i].description);
                setLevelIcon(thresholds[i].icon);
                setLevelColor(thresholds[i].color); // Define a cor do nível
                return;
            }
        }
        setLevel('Cadete');
        setLevelDescription('Sua nave está em preparação para o lançamento. Vamos começar a jornada!');
        setLevelIcon('🪐');
        setLevelColor('#60a5fa');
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
    }, [calculateLevel]);

    const refreshData = useCallback(async () => {
        isDataLoaded.current = false;
        await loadData();
    }, [loadData]);

    useEffect(() => {
        loadData();
    }, []);

    return (
        <LevelContext.Provider
            value={{
                points,
                level,
                levelDescription,
                levelIcon,
                levelColor, // Incluído no contexto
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
