import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { DayTimeline } from '../components/DayTimeline';
import { analyzeTodayWorkload } from '../utils/plannerEngine';
import { apiClient } from '../services/apiClient';
import { database } from '../database';
import Subject from '../database/models/Subject';
import Task from '../database/models/Task';
import { Q } from '@nozbe/watermelondb';

export const CalendarScreen = () => {
    const today = new Date();
    const [isSyncing, setIsSyncing] = useState(false);

    const handleAutoPlan = async () => {
        const suggestions = await analyzeTodayWorkload();
        console.log("Suggerimenti IA:", suggestions);
        Alert.alert("Motore IA 🤖", suggestions.join('\n\n'));
    };

    const handleSync = async () => {
        setIsSyncing(true);
        try {
            // 1. Chiamiamo il nostro server Python locale
            const response = await apiClient.syncClasseviva('utente', 'password');

            if (response.error) {
                Alert.alert("Errore Sincronizzazione", "Codice: " + response.code);
                setIsSyncing(false);
                return;
            }

            const data = response.data;

            // 2. Salviamo i dati ricevuti dentro WatermelonDB
            await database.write(async () => {
                const subjectCollection = database.get<Subject>('subjects');
                const taskCollection = database.get<Task>('tasks');

                for (const item of data) {
                    // Cerchiamo se la materia esiste già
                    const existingSubjects = await subjectCollection.query(Q.where('name', item.subject)).fetch();
                    let subject = existingSubjects[0];

                    if (!subject) {
                        // Se non esiste, la creiamo al volo
                        subject = await subjectCollection.create(s => {
                            s.name = item.subject;
                            s.color = '#3498db'; // Colore base
                        });
                    }

                    // Inseriamo il compito nel calendario (Task)

                    await taskCollection.create(t => {
                        t.title = item.task;
                        const taskDate = new Date(item.date);
                        t.startTime = taskDate;
                        t.endTime = new Date(taskDate.getTime() + 60 * 60 * 1000);
                        t.isCompleted = false;
                        t.subject.set(subject);
                    });
                }
            });

            Alert.alert("Successo", "Dati scaricati e inseriti nel database!");
        } catch (error) {
            console.error("Errore DB:", error);
            Alert.alert("Errore", "Impossibile salvare i dati.");
        } finally {
            setIsSyncing(false);
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <Text style={styles.dateText}>
                    {format(today, 'EEEE d MMMM yyyy', { locale: it })}
                </Text>

                <View style={styles.buttonsRow}>
                    <TouchableOpacity style={styles.syncButton} onPress={handleSync} disabled={isSyncing}>
                        {isSyncing ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={styles.syncButtonText}>🔄 Sync</Text>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity style={styles.aiButton} onPress={handleAutoPlan} activeOpacity={0.8}>
                        <Text style={styles.aiButtonText}>✨ IA</Text>
                    </TouchableOpacity>
                </View>
            </View>

            <DayTimeline />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        zIndex: 10,
    },
    dateText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        textTransform: 'capitalize',
    },
    buttonsRow: {
        flexDirection: 'row',
        gap: 8, // Spazio tra i due bottoni
    },
    syncButton: {
        backgroundColor: '#10B981', // Verde brillante per il sync
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    syncButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 13,
    },
    aiButton: {
        backgroundColor: '#8B5CF6',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    aiButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 13,
    },
});
