import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import withObservables from '@nozbe/with-observables';
import { Q } from '@nozbe/watermelondb';
import { database } from '../database';
import Task from '../database/models/Task';
import { TaskBlock } from './TaskBlock';

// Ore da visualizzare: dalle 7:00 alle 23:00 (17 ore totali)
const HOURS = Array.from({ length: 17 }, (_, i) => i + 7);

interface DayTimelineProps {
    tasks: Task[];
}

const DayTimelineComponent = ({ tasks }: DayTimelineProps) => {
    return (
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
            {/* 1. Griglia Oraria di Sfondo */}
            {HOURS.map((hour) => (
                <View key={hour} style={styles.hourRow}>
                    <Text style={styles.timeLabel}>
                        {hour.toString().padStart(2, '0')}:00
                    </Text>
                    <View style={styles.line} />
                </View>
            ))}

            {/* 2. Rendering dei Task in Sovrapposizione Assoluta */}
            {tasks.map((task) => (
                <TaskBlock key={task.id} task={task} />
            ))}
        </ScrollView>
    );
};

// Funzione helper per ricavare i millisecondi di inizio e fine giornata odierna
const getTodayRange = () => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return [start.getTime(), end.getTime()];
};

// Agganciamo la UI al database: ogni modifica ai task di oggi aggiornerà la griglia all'istante
export const DayTimeline = withObservables([], () => {
    const [startOfDay, endOfDay] = getTodayRange();

    return {
        tasks: database.collections.get<Task>('tasks').query(
            Q.where('start_time', Q.between(startOfDay, endOfDay))
        ).observe(),
    };
})(DayTimelineComponent);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    content: {
        paddingVertical: 10,
        // Diamo una minHeight per essere sicuri che si possa scrollare tutta la giornata
        minHeight: (17 * 60) + 20,
    },
    hourRow: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 60, // 60px fissi per calcolare la posizione in minuti
        paddingHorizontal: 16,
    },
    timeLabel: {
        width: 50,
        fontSize: 14,
        color: '#666',
        fontWeight: '500',
    },
    line: {
        flex: 1,
        height: 1,
        backgroundColor: '#E0E0E0',
        marginLeft: 10,
    },
});
