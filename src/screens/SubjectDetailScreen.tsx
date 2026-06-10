import React, { useState, useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    SafeAreaView,
    FlatList,
    ActivityIndicator,
    Animated,
    Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { database } from '../database';
import Subject from '../database/models/Subject';
import Grade from '../database/models/Grade';
import GradeNumpad from '../components/GradeNumpad';
import withObservables from '@nozbe/with-observables';

interface SubjectDetailInnerProps {
    subject: Subject;
    grades: Grade[];
    navigation: any;
}

function SubjectDetailInner({ subject, grades, navigation }: SubjectDetailInnerProps) {
    const [toastVisible, setToastVisible] = useState(false);
    const [toastGrade, setToastGrade] = useState<Grade | null>(null);

    const fadeAnim = useRef(new Animated.Value(0)).current;
    const progressAnim = useRef(new Animated.Value(0)).current;
    const timeoutRef = useRef<NodeJS.Timeout | null>(null);

    // Nasconde il toast con una transizione fluida
    const hideToast = () => {
        Animated.timing(fadeAnim, {
            toValue: 0,
            duration: 250,
            useNativeDriver: true,
        }).start(() => {
            setToastVisible(false);
            setToastGrade(null);
        });
    };

    // Mostra il toast di conferma con barra di progresso a tempo
    const showToast = (grade: Grade) => {
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        setToastGrade(grade);
        setToastVisible(true);

        fadeAnim.setValue(0);
        progressAnim.setValue(0);

        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 250,
            useNativeDriver: true,
        }).start();

        Animated.timing(progressAnim, {
            toValue: 1,
            duration: 4000,
            useNativeDriver: false,
        }).start();

        timeoutRef.current = setTimeout(() => {
            hideToast();
        }, 4000);
    };

    const handleAddGrade = async (value: number, isIgnored: boolean) => {
        try {
            let newGrade: Grade | null = null;
            await database.write(async () => {
                newGrade = await database.get<Grade>('grades').create((g) => {
                    g.subjectId = subject.id;
                    g.value = value;
                    g.isIgnored = isIgnored;
                });
            });
            if (newGrade) {
                showToast(newGrade);
            }
        } catch (error) {
            console.error('Errore durante il salvataggio del voto:', error);
            Alert.alert('Errore', 'Impossibile salvare il voto.');
        }
    };

    const handleUndo = async () => {
        if (!toastGrade) return;
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        try {
            const gradeToDelete = toastGrade;
            hideToast();
            await database.write(async () => {
                await gradeToDelete.destroyPermanently();
            });
        } catch (error) {
            console.error("Errore durante l'annullamento del voto:", error);
            Alert.alert('Errore', "Impossibile annullare l'operazione.");
        }
    };

    const handleDeleteGrade = async (grade: Grade) => {
        Alert.alert(
            'Elimina voto',
            `Sei sicuro di voler eliminare il voto ${formatGradeValue(grade.value)}?`,
            [
                { text: 'Annulla', style: 'cancel' },
                {
                    text: 'Elimina',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await database.write(async () => {
                                await grade.destroyPermanently();
                            });
                        } catch (error) {
                            console.error("Errore durante l'eliminazione del voto:", error);
                        }
                    },
                },
            ]
        );
    };

    const formatGradeValue = (val: number) => {
        return val.toFixed(2).replace('.00', '').replace('.25', ',25').replace('.50', ',50').replace('.75', ',75');
    };

    const formatDate = (dateObj: Date) => {
        const today = new Date();
        const yesterday = new Date();
        yesterday.setDate(today.getDate() - 1);

        if (dateObj.toDateString() === today.toDateString()) {
            return 'Oggi';
        } else if (dateObj.toDateString() === yesterday.toDateString()) {
            return 'Ieri';
        } else {
            return dateObj.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
        }
    };

    // Calcolo delle statistiche
    const activeGrades = grades.filter((g) => !g.isIgnored);
    const average =
        activeGrades.length > 0
            ? activeGrades.reduce((sum, g) => sum + g.value, 0) / activeGrades.length
            : null;

    const formattedAverage = average !== null ? average.toFixed(2).replace('.', ',') : 'N/A';
    const totalGrades = grades.length;

    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#1F2937" />
                </TouchableOpacity>
                <View style={styles.titleContainer}>
                    <Text style={styles.headerTitle} numberOfLines={1}>
                        {subject.name}
                    </Text>
                </View>
                <View style={styles.headerSpacer} />
            </View>

            {/* Area Contenuto */}
            <View style={styles.content}>
                {/* Sezione Statistiche */}
                <View style={styles.statsContainer}>
                    <View style={[styles.statCard, { borderTopColor: subject.color }]}>
                        <Text style={styles.statLabel}>Media</Text>
                        <Text style={[styles.statValue, { color: average !== null ? subject.color : '#9CA3AF' }]}>
                            {formattedAverage}
                        </Text>
                    </View>
                    <View style={[styles.statCard, { borderTopColor: '#10B981' }]}>
                        <Text style={styles.statLabel}>Obiettivo</Text>
                        <Text style={[styles.statValue, { color: '#10B981' }]}>
                            {subject.targetGrade.toString().replace('.', ',')}
                        </Text>
                    </View>
                    <View style={[styles.statCard, { borderTopColor: '#6B7280' }]}>
                        <Text style={styles.statLabel}>Voti Totali</Text>
                        <Text style={[styles.statValue, { color: '#374151' }]}>{totalGrades}</Text>
                    </View>
                </View>

                {/* Lista Voti */}
                <Text style={styles.sectionTitle}>Cronologia Voti</Text>
                {grades.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="receipt-outline" size={40} color="#D1D5DB" />
                        <Text style={styles.emptyText}>Nessun voto inserito</Text>
                        <Text style={styles.emptySubtext}>Usa il tastierino in basso per aggiungere voti</Text>
                    </View>
                ) : (
                    <FlatList
                        data={[...grades].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.listContent}
                        renderItem={({ item }) => (
                            <View style={[styles.gradeRow, item.isIgnored && styles.gradeRowIgnored]}>
                                <View style={styles.gradeLeft}>
                                    <View
                                        style={[
                                            styles.gradeBadge,
                                            { backgroundColor: item.isIgnored ? '#E5E7EB' : subject.color },
                                        ]}
                                    >
                                        <Text style={styles.gradeBadgeText}>{formatGradeValue(item.value)}</Text>
                                    </View>
                                    <View style={styles.gradeMeta}>
                                        <Text style={styles.gradeDate}>{formatDate(item.createdAt)}</Text>
                                        {item.isIgnored && (
                                            <Text style={styles.ignoredLabel}>Non fa media</Text>
                                        )}
                                    </View>
                                </View>
                                <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteGrade(item)}>
                                    <Ionicons name="trash-outline" size={18} color="#EF4444" />
                                </TouchableOpacity>
                            </View>
                        )}
                    />
                )}
            </View>

            {/* Toast overlay - fluttua sopra il tastierino */}
            {toastVisible && toastGrade && (
                <Animated.View style={[styles.toastContainer, { opacity: fadeAnim }]}>
                    <View style={styles.toastInner}>
                        <Text style={styles.toastText}>
                            Voto {formatGradeValue(toastGrade.value)} aggiunto{' '}
                            {toastGrade.isIgnored ? '(no media)' : ''}
                        </Text>
                        <TouchableOpacity style={styles.undoButton} onPress={handleUndo}>
                            <Text style={[styles.undoText, { color: subject.color }]}>ANNULLA</Text>
                        </TouchableOpacity>
                    </View>
                    <Animated.View
                        style={[
                            styles.toastProgressBar,
                            {
                                backgroundColor: subject.color,
                                width: progressAnim.interpolate({
                                    inputRange: [0, 1],
                                    outputRange: ['100%', '0%'],
                                }),
                            },
                        ]}
                    />
                </Animated.View>
            )}

            {/* Numpad Custom */}
            <View style={styles.numpadContainer}>
                <GradeNumpad onAddGrade={handleAddGrade} color={subject.color} />
            </View>
        </SafeAreaView>
    );
}

// Collega il componente a WatermelonDB per osservare la materia e i relativi voti
const enhance = withObservables(['subject'], ({ subject }) => ({
    subject: subject.observe(),
    grades: subject.grades.observe(),
}));

const EnhancedSubjectDetailInner = enhance(SubjectDetailInner);

export default function SubjectDetailScreen({ route, navigation }: any) {
    const { subjectId } = route.params;
    const [subject, setSubject] = useState<Subject | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSubject = async () => {
            try {
                const sub = await database.get<Subject>('subjects').find(subjectId);
                setSubject(sub);
            } catch (err) {
                console.error("Errore durante il recupero della materia:", err);
                Alert.alert('Errore', 'Impossibile trovare la materia selezionata.', [
                    { text: 'OK', onPress: () => navigation.goBack() },
                ]);
            } finally {
                setLoading(false);
            }
        };

        fetchSubject();
    }, [subjectId]);

    if (loading) {
        return (
            <SafeAreaView style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#3B82F6" />
            </SafeAreaView>
        );
    }

    if (!subject) {
        return null;
    }

    return <EnhancedSubjectDetailInner subject={subject} navigation={navigation} />;
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    backButton: {
        padding: 4,
    },
    titleContainer: {
        flex: 1,
        alignItems: 'center',
        marginHorizontal: 16,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    headerSpacer: {
        width: 32, // Bilancia il tasto back a sinistra
    },
    content: {
        flex: 1,
        padding: 16,
    },
    statsContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: 12,
        marginBottom: 20,
    },
    statCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 12,
        alignItems: 'center',
        borderTopWidth: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.04,
        shadowRadius: 6,
        elevation: 2,
    },
    statLabel: {
        fontSize: 11,
        color: '#9CA3AF',
        fontWeight: '600',
        textTransform: 'uppercase',
        marginBottom: 4,
    },
    statValue: {
        fontSize: 20,
        fontWeight: '800',
    },
    sectionTitle: {
        fontSize: 15,
        fontWeight: '700',
        color: '#374151',
        marginBottom: 10,
        paddingHorizontal: 4,
    },
    listContent: {
        paddingBottom: 24,
    },
    gradeRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    gradeRowIgnored: {
        opacity: 0.75,
        backgroundColor: '#F9FAFB',
    },
    gradeLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    gradeBadge: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 8,
        minWidth: 46,
        alignItems: 'center',
        justifyContent: 'center',
    },
    gradeBadgeText: {
        color: '#FFFFFF',
        fontWeight: '700',
        fontSize: 14,
    },
    gradeMeta: {
        marginLeft: 12,
    },
    gradeDate: {
        fontSize: 13,
        fontWeight: '600',
        color: '#4B5563',
    },
    ignoredLabel: {
        fontSize: 10,
        color: '#9CA3AF',
        fontWeight: '500',
        marginTop: 1,
    },
    deleteButton: {
        padding: 6,
        borderRadius: 8,
        backgroundColor: '#FEF2F2',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#9CA3AF',
        marginTop: 8,
    },
    emptySubtext: {
        fontSize: 12,
        color: '#D1D5DB',
        marginTop: 2,
    },
    numpadContainer: {
        backgroundColor: '#FFFFFF',
        paddingBottom: 20,
        paddingTop: 8,
        paddingHorizontal: 16,
        borderTopWidth: 1,
        borderTopColor: '#E5E7EB',
    },
    toastContainer: {
        position: 'absolute',
        bottom: 380, // Fluttua in modo sicuro sopra il numpad custom
        left: 24,
        right: 24,
        backgroundColor: '#1F2937',
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 6,
        zIndex: 999,
    },
    toastInner: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    toastText: {
        color: '#FFFFFF',
        fontSize: 13,
        fontWeight: '600',
        flex: 1,
    },
    undoButton: {
        paddingVertical: 4,
        paddingHorizontal: 10,
        borderRadius: 6,
        backgroundColor: '#FFFFFF',
        marginLeft: 12,
    },
    undoText: {
        fontSize: 11,
        fontWeight: '800',
    },
    toastProgressBar: {
        height: 3,
        alignSelf: 'flex-start',
    },
});
