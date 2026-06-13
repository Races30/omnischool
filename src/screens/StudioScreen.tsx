import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { CodeEditor } from '../components/CodeEditor';



export const StudioScreen = () => {
    const [mode, setMode] = useState<'draw' | 'code'>('draw');
    return (
        <SafeAreaView style={styles.safeArea}>
            {/* Header con il Toggle */}
            <View style={styles.header}>
                <View style={styles.toggleContainer}>
                    <TouchableOpacity
                        style={[styles.toggleButton, mode === 'draw' && styles.toggleActive]}
                        onPress={() => setMode('draw')}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.toggleText, mode === 'draw' && styles.toggleTextActive]}>
                            ✍️ Disegno
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.toggleButton, mode === 'code' && styles.toggleActive]}
                        onPress={() => setMode('code')}
                        activeOpacity={0.8}
                    >
                        <Text style={[styles.toggleText, mode === 'code' && styles.toggleTextActive]}>
                            💻 Codice
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
            {/* Contenuto Dinamico */}
            <View style={styles.content}>
                {mode === 'draw' ? (
                    <DrawingCanvas />
                ) : (
                    <CodeEditor />
                )}
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#F3F4F6', // Sfondo grigio stile scrivania
    },
    header: {
        padding: 12,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
        alignItems: 'center',
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 3,
        zIndex: 10,
    },

    toggleContainer: {
        flexDirection: 'row',
        backgroundColor: '#E5E7EB',
        borderRadius: 20,
        padding: 4,
    },
    toggleButton: {
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 16,
    },
    toggleActive: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    toggleText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#6B7280',
    },
    toggleTextActive: {
        color: '#111827',
    },
    content: {
        flex: 1,
        // Nascone eventuali bordi dello zoom
        overflow: 'hidden',
    },
    placeholderCode: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#1E1E1E' //Stile editor scuro
    },
    placeholderText: {
        color: '#858585',
        fontSize: 16,
    }
});