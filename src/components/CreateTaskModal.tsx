import React, { useState } from 'react';
import { View, Text, StyleSheet, Modal, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native';
import withObservables from '@nozbe/with-observables';
import { database } from '../database';
import Subject from '../database/models/Subject';
import Task from '../database/models/Task';

interface Props {
    visible: boolean;
    onClose: () => void;
    subjects: Subject[];
}

const CreateTaskModalComponent = ({ visible, onClose, subjects }: Props) => {
    const [title, setTitle] = useState('');
    const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
    const [startHour, setStartHour] = useState('15');
    const [endHour, setEndHour] = useState('16');
    // Slider richiesto dalla roadmap. Visualizzato per UX, anche se nel DB non c'è sulla tabella tasks
    const [difficulty, setDifficulty] = useState(3);

    const handleSave = async () => {
        if (!title || !selectedSubjectId) {
            Alert.alert('Errore', 'Inserisci un titolo e seleziona una materia.');
            return;
        }

        try {
            await database.write(async () => {
                const tasksCollection = database.get<Task>('tasks');

                // Impostiamo l'ora del giorno corrente in base all'input
                const today = new Date();
                const startTime = new Date(today.setHours(parseInt(startHour), 0, 0, 0));
                const endTime = new Date(today.setHours(parseInt(endHour), 0, 0, 0));

                await tasksCollection.create((task) => {
                    task.title = title;
                    task.subjectId = selectedSubjectId;
                    task.startTime = startTime;
                    task.endTime = endTime;
                    task.isCompleted = false;
                });
            });

            // Reset campi post-salvataggio
            setTitle('');
            setSelectedSubjectId(null);
            setStartHour('15');
            setEndHour('16');
            setDifficulty(3);
            onClose();
        } catch (error) {
            console.error(error);
            Alert.alert('Errore', 'Impossibile salvare il task');
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent={true}>
            <View style={styles.overlay}>
                <View style={styles.bottomSheet}>
                    <Text style={styles.modalTitle}>Nuovo Task</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Titolo (es. Esercizi di logica)"
                        value={title}
                        onChangeText={setTitle}
                        placeholderTextColor="#999"
                    />

                    <Text style={styles.label}>Materia</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.subjectScroll}>
                        {subjects.map(sub => (
                            <TouchableOpacity
                                key={sub.id}
                                style={[
                                    styles.subjectPill,
                                    { backgroundColor: selectedSubjectId === sub.id ? sub.color : '#f0f0f0' }
                                ]}
                                onPress={() => setSelectedSubjectId(sub.id)}
                            >
                                <Text style={{
                                    color: selectedSubjectId === sub.id ? '#fff' : '#333',
                                    fontWeight: selectedSubjectId === sub.id ? '700' : '400'
                                }}>
                                    {sub.name}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>

                    <View style={styles.row}>
                        <View style={styles.half}>
                            <Text style={styles.label}>Ora Inizio</Text>
                            <TextInput
                                style={styles.input}
                                value={startHour}
                                onChangeText={setStartHour}
                                keyboardType="numeric"
                                maxLength={2}
                            />
                        </View>
                        <View style={styles.half}>
                            <Text style={styles.label}>Ora Fine</Text>
                            <TextInput
                                style={styles.input}
                                value={endHour}
                                onChangeText={setEndHour}
                                keyboardType="numeric"
                                maxLength={2}
                            />
                        </View>
                    </View>

                    <Text style={styles.label}>Difficoltà Percezione (1-5)</Text>
                    <View style={styles.starsRow}>
                        {[1, 2, 3, 4, 5].map(star => (
                            <TouchableOpacity key={star} onPress={() => setDifficulty(star)}>
                                <Text style={[styles.star, { color: star <= difficulty ? '#FFD700' : '#E0E0E0' }]}>★</Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
                            <Text style={styles.cancelText}>Annulla</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                            <Text style={styles.saveText}>Salva Task</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );
};

export const CreateTaskModal = withObservables([], () => ({
    // Osserviamo la tabella subjects così le pillole delle materie si aggiornano automaticamente
    subjects: database.collections.get<Subject>('subjects').query().observe(),
}))(CreateTaskModalComponent);

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    bottomSheet: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        padding: 20,
        minHeight: 400,
    },
    modalTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#333',
        textAlign: 'center',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#666',
        marginTop: 15,
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#f9f9f9',
        borderRadius: 10,
        padding: 12,
        fontSize: 16,
        color: '#333',
        borderWidth: 1,
        borderColor: '#eee',
        marginBottom: 5,
    },
    subjectScroll: {
        flexDirection: 'row',
        marginBottom: 10,
    },
    subjectPill: {
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderRadius: 20,
        marginRight: 10,
        height: 40,
        justifyContent: 'center',
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    half: {
        width: '48%',
    },
    starsRow: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginVertical: 10,
    },
    star: {
        fontSize: 36,
        marginHorizontal: 5,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 30,
        marginBottom: 20,
    },
    cancelBtn: {
        flex: 1,
        padding: 15,
        alignItems: 'center',
        borderRadius: 10,
        backgroundColor: '#f0f0f0',
        marginRight: 10,
    },
    cancelText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#666',
    },
    saveBtn: {
        flex: 1,
        padding: 15,
        alignItems: 'center',
        borderRadius: 10,
        backgroundColor: '#007AFF', // Colore primario
    },
    saveText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#fff',
    },
});

