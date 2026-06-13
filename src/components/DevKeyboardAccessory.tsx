import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';

const keys = ['{', '}', '[', ']', '<', '>', ';', 'Tab'];

interface Props {
    onInsertText: (text: string) => void;
}

export const DevKeyboardAccessory: React.FC<Props> = ({ onInsertText }) => {
    return (
        <View style={styles.container}>
            {keys.map((key) => (
                <TouchableOpacity
                    key={key}
                    style={styles.keyButton}
                    onPress={() => onInsertText(key === 'Tab' ? '    ' : key)}
                >
                    <Text style={styles.keyText}>{key}</Text>
                </TouchableOpacity>
            ))}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute', // <--- Questo la fa fluttuare SOPRA la WebView
        bottom: 0,            // <--- Incollata al margine inferiore
        left: 0,
        right: 0,
        flexDirection: 'row',
        backgroundColor: '#2A2A2A',
        paddingVertical: 8,
        paddingHorizontal: 4,
        justifyContent: 'space-around',
        borderTopWidth: 1,
        borderTopColor: '#3A3A3A',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
        elevation: 10,
        zIndex: 9999, // Forza la visualizzazione in primo piano
    },
    keyButton: {
        backgroundColor: '#444',
        paddingVertical: 10,
        paddingHorizontal: 12,
        borderRadius: 6,
        minWidth: 40,
        alignItems: 'center',
    },
    keyText: {
        color: '#FFF',
        fontSize: 16,
        fontWeight: 'bold',
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    }
});
