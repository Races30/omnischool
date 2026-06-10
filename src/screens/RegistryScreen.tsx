import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { database } from '../database';
import Subject from '../database/models/Subject';
import SubjectCard from '../components/SubjectCard';
import withObservables from '@nozbe/with-observables';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/RootNavigator';

interface RegistryScreenProps {
    subjects: Subject[];
}
function RegistryScreen({ subjects }: RegistryScreenProps) {
    const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
    const handleAddTestSubjects = async () => {
        try {
            await database.write(async () => {
                await database.get<Subject>('subjects').create((subj) => {
                    subj.name = 'Matematica';
                    subj.color = '#3B82F6';
                    subj.targetGrade = 8;
                    subj.difficultyStars = 4;
                    subj.isArchived = false;
                });
                await database.get<Subject>('subjects').create((subj) => {
                    subj.name = 'Storia';
                    subj.color = '#EF4444';
                    subj.targetGrade = 7.5;
                    subj.difficultyStars = 2;
                    subj.isArchived = false;
                });
            });
            Alert.alert('Successo', 'Materie di test inserite con successo!');
        } catch (error) {
            console.error('Errore durante l\'inserimento delle materie di test:', error);
            Alert.alert('Errore', 'Impossibile inserire le materie.');
        }
    };
    const handleClearDatabase = async () => {
        try {
            await database.write(async () => {
                const allSubjects = await database.get<Subject>('subjects').query().fetch();
                for (const subject of allSubjects) {
                    await subject.destroyPermanently();
                }
            });
            Alert.alert('Successo', 'Database svuotato con successo!');
        } catch (error) {
            console.error('Errore durante lo svuotamento del database:', error);
            Alert.alert('Errore', 'Impossibile svuotare il database.');
        }
    };
    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>Registro Materie</Text>
                    <View style={styles.actionsContainer}>
                        <TouchableOpacity style={[styles.btn, styles.btnAdd]} onPress={handleAddTestSubjects}>
                            <Ionicons name="add-circle-outline" size={20} color="#FFFFFF" />
                            <Text style={styles.btnText}>Aggiungi Test</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.btn, styles.btnClear]} onPress={handleClearDatabase}>
                            <Ionicons name="trash-outline" size={20} color="#EF4444" />
                        </TouchableOpacity>
                    </View>
                </View>
                {subjects.length === 0 ? (
                    <View style={styles.emptyContainer}>
                        <Ionicons name="file-tray-outline" size={48} color="#9CA3AF" />
                        <Text style={styles.emptyText}>Nessuna materia presente.</Text>
                        <Text style={styles.emptySubtext}>Clicca "Aggiungi Test" in alto per iniziare.</Text>
                    </View>
                ) : (
                    <FlatList
                        data={subjects}
                        keyExtractor={(item) => item.id}
                        renderItem={({ item }) => (
                            <SubjectCard
                                subject={item}
                                onPress={() => navigation.navigate('SubjectDetail', { subjectId: item.id })}
                            />
                        )}
                        contentContainerStyle={styles.listContent}
                    />
                )}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    container: {
        flex: 1,
        paddingBottom: 80, //Spazio per evitare la sovrapposizione con la Tab Bar fluttuante
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 16,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    title: {
        fontSize: 22,
        fontWeight: '800',
        color: '#111827'
    },
    actionsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    btn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 8,
    },
    btnAdd: {
        backgroundColor: '#3B82F6',
        marginRight: 8,
    },
    btnClear: {
        backgroundColor: '#FEE2E2',
        borderWidth: 1,
        borderColor: '#FCA5A5',
    },
    btnText: {
        color: '#FFFFF',
        fontWeight: '600',
        fontSize: 13,
        marginLeft: 4,
    },
    listContent: {
        paddingVertical: 12,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
    },
    emptyText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#4B5563',
        marginTop: 12,
    },
    emptySubtext: {
        fontSize: 14,
        color: '#9CA3AF',
        marginTop: 4,
        textAlign: 'center',
    },
});

const enhance = withObservables([], () => ({
    subjects: database.get<Subject>('subjects').query().observe(),
}));

export default enhance(RegistryScreen);