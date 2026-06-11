import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import withObservables from '@nozbe/with-observables';
import Task from '../database/models/Task';
import Subject from '../database/models/Subject';

interface TaskBlockProps {
    task: Task;
    subject: Subject;
}

const TaskBlockComponent = ({ task, subject }: TaskBlockProps) => {
    //Calcoliamo la posizione e l'altezza (1 ora = 60px, quindi 1 minuto = 1px)
    const startHour = task.startTime.getHours();
    const startMinute = task.startTime.getMinutes();

    // Il primo orario (7:00) ha il centro a 40px dal top della ScrollView
    // (10px di paddingTop + 30px che è la metà dell'altezza riga)
    const topPosition = 40 + ((startHour - 7) * 60) + startMinute;

    // Calcolo altezza in minuti
    const diffInMinutes = (task.endTime.getTime() - task.startTime.getTime()) / (1000 * 60);
    const height = Math.max(diffInMinutes, 25); // altezza minima per visibilità

    return (
        <View
            style={[
                styles.block,
                {
                    top: topPosition,
                    height: height,
                    backgroundColor: subject?.color || '#3B82F6'
                }
            ]}
        >
            <Text style={styles.title} numberOfLines={1}>{task.title}</Text>
            <Text style={styles.timeText}>
                {task.startTime.getHours().toString().padStart(2, '0')}:
                {task.startTime.getMinutes().toString().padStart(2, '0')} -
                {task.endTime.getHours().toString().padStart(2, '0')}:
                {task.endTime.getMinutes().toString().padStart(2, '0')}
            </Text>
        </View>
    );
};

export const TaskBlock = withObservables(['task'], ({ task }: { task: Task }) => ({
    task,
    // Osserviamo la relazione per avere il colore della materia in tempo reale
    subject: task.subject.observe(),
}))(TaskBlockComponent);

const styles = StyleSheet.create({
    block: {
        position: 'absolute',
        // left a 76px copre: 16px padding + 50px etichetta ora + 10px margine
        left: 76,
        right: 16,
        borderRadius: 8,
        padding: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 3,
        elevation: 4,
        overflow: 'hidden',
    },
    title: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    timeText: {
        color: '#fff',
        fontSize: 11,
        opacity: 0.9,
        marginTop: 2,
    }
});