import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface PlaceholderScreenProps {
    route: {
        name: string;
    };
}

export default function PlaceholderScreen({ route }: PlaceholderScreenProps) {
    return (
        <View style={styles.container}>
            <Text style={styles.text}> Schermata:{route.name}</Text>
        </View>
    );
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