import React from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert } from 'react-native';
import { format } from 'date-fns';
import { it } from 'date-fns/locale';
import { DayTimeline } from '../components/DayTimeline';
import { analyzeTodayWorkload } from '../utils/plannerEngine';

export const CalendarScreen = () => {
    const today = new Date();

    const handleAutoPlan = async () => {
        const suggestions = await analyzeTodayWorkload();

        // Console.log richiesto dalla roadmap per verigica
        console.log("Suggerimenti IA:", suggestions);

        // Mostriamo anche un Alert visivo all'utente per capire cosa fa il motore
        Alert.alert("Motore IA 🤖", suggestions.join('\n\n'));
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <View style={styles.header}>
                <Text style={styles.dateText}>
                    {format(today, 'EEEE d MMMM yyyy', { locale: it })}
                </Text>

                <TouchableOpacity style={styles.aiButton} onPress={handleAutoPlan} activeOpacity={0.8}>
                    <Text style={styles.aiButtonText}>✨ Auto-Pianifica</Text>
                </TouchableOpacity>
            </View>

            {/* Griglia oraria che osserva i task in tempo reale */}
            <DayTimeline />
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#fff', //Sfondo bianco pulito
    },
    header: {
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E0E0E0',
        flexDirection: 'row', //Affianchiamo la data e il bottone IA
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        elevation: 2, //Leggera ombra su Android
        shadowColor: '#000', //Ombra su IOS
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        zIndex: 10,
    },
    dateText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#333',
        textTransform: 'capitalize', // Fa iniziare con la maiuscola il giorno
    },
    aiButton: {
        backgroundColor: '#8B5CF6', // Colore viola che ricorda l'IA
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderRadius: 20,
        shadowColor: '#8B5CF6',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 5,
    },
    aiButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 13,
    },
});