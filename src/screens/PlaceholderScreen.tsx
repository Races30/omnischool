import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { database } from '../database';

interface PlaceholderScreenProps {
    route: {
        name: string;
    };
}

export default function PlaceholderScreen({ route }: PlaceholderScreenProps) {
    useEffect(() => {
        const testDB = async () => {
            try {
                //Eseguiamo il test solo all'apertura della schermata "Home"
                if (route.name === "Home") {
                    await database.write(async () => {
                        await database.get('subjects').create((subject: any) => {
                            subject.name = 'Materia Test';
                            subject.color = '#3B82F6';
                            subject.targetGrade = 8;
                            subject.difficultyStars = 3;
                            subject.isArchived = false;
                        });
                    });
                    console.log('WatermelonDB: Record test inserito con successo!');

                    //Leggiamo i record presenti per conferma
                    const subjects = await database.get('subjects').query().fetch();
                    console.log('WatermelonDB subjects in db:', subjects.map(s => (s as any).name));
                }
            } catch (error) {
                console.error('WatermelonDB: Errore durante il test di WatermelonDB:', error);
            }
        };

        testDB();
    }, [route.name]);

    return (
        <View style={styles.container}>
            <Text style={styles.text}> Schermata:{route.name}</Text>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
    },
    text: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1F2937',
    },
});