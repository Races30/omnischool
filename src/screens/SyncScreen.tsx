import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, TextInput, Alert, SafeAreaView, ActivityIndicator } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Camera, CameraView } from 'expo-camera';
import { p2pSync } from '../services/p2pSync';
export const SyncScreen = () => {
    const [mode, setMode] = useState<'IDLE' | 'HOST' | 'CLIENT'>('IDLE');
    const [hostIp, setHostIp] = useState('192.168.1.100'); // IP locale di default, da modificare
    const [hasPermission, setHasPermission] = useState<boolean | null>(null);
    const [scanned, setScanned] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);
    useEffect(() => {
        const getCameraPermissions = async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');
        };
        getCameraPermissions();
    }, []);
    const handleHostSync = async () => {
        setIsSyncing(true);
        try {
            // Sostituisci localhost con hostIp se sei su dispositivo reale
            const success = await p2pSync.hostSync(hostIp);
            if (success) {
                Alert.alert("Successo", "Dati caricati nel Relay Locale!");
            } else {
                Alert.alert("Errore", "Impossibile contattare il Relay.");
            }
        } catch (e) {
            console.error(e);
            Alert.alert("Errore", "Connessione al Relay fallita.");
        } finally {
            setIsSyncing(false);
        }
    };
    const handleBarcodeScanned = async ({ type, data }: { type: string, data: string }) => {
        setScanned(true);
        setIsSyncing(true);
        try {
            // "data" contiene l'IP letto dal QR Code
            const success = await p2pSync.clientSync(data);
            if (success) {
                console.log(`Connesso al peer: ${data}`); // Requisito fondamentale soddisfatto!
                Alert.alert("Sincronizzazione completata", `Connesso al peer: ${data} e dati scaricati.`);
            } else {
                Alert.alert("Errore", "Impossibile scaricare i dati dal Relay.");
            }
        } catch (e) {
            console.error(e);
            Alert.alert("Errore", "Connessione fallita.");
        } finally {
            setIsSyncing(false);
            setMode('IDLE'); // Torniamo alla home dopo il sync
        }
    };
    if (mode === 'IDLE') {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.title}>Sincronizzazione P2P</Text>
                <Text style={styles.subtitle}>Scegli la modalità del dispositivo</Text>
                <TouchableOpacity style={styles.buttonHost} onPress={() => setMode('HOST')}>
                    <Text style={styles.buttonText}>Diventa Host (Invia Dati)</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.buttonClient} onPress={() => {
                    setScanned(false);
                    setMode('CLIENT');
                }}>
                    <Text style={styles.buttonText}>Diventa Client (Ricevi Dati)</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }
    if (mode === 'HOST') {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.title}>Modalità Host</Text>

                <Text style={styles.subtitle}>1. Inserisci l'IP locale del PC</Text>
                <TextInput
                    style={styles.input}
                    value={hostIp}
                    onChangeText={setHostIp}
                    placeholder="Es. 192.168.1.100"
                    keyboardType="numeric"
                />
                <Text style={styles.subtitle}>2. Clicca per caricare i dati</Text>
                <TouchableOpacity style={styles.syncBtn} onPress={handleHostSync} disabled={isSyncing}>
                    {isSyncing ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Carica Dati sul Relay</Text>
                    )}
                </TouchableOpacity>
                <Text style={styles.subtitle}>3. Fai scansionare questo QR al Client</Text>
                <View style={styles.qrContainer}>
                    {/* Generiamo il QR con la stringa dell'IP */}
                    <QRCode value={hostIp} size={200} />
                </View>
                <TouchableOpacity style={styles.backButton} onPress={() => setMode('IDLE')}>
                    <Text style={styles.backButtonText}>Torna Indietro</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }
    if (mode === 'CLIENT') {
        if (hasPermission === null) return <View />;
        if (hasPermission === false) return <Text>Nessun accesso alla fotocamera</Text>;
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.title}>Modalità Client</Text>
                <Text style={styles.subtitle}>Inquadra il QR Code dell'Host</Text>

                {isSyncing ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color="#10B981" />
                        <Text style={{ marginTop: 10 }}>Sincronizzazione in corso...</Text>
                    </View>
                ) : (
                    <View style={styles.cameraContainer}>
                        <CameraView
                            style={styles.camera}
                            facing="back"
                            onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
                        />
                    </View>
                )}
                <TouchableOpacity style={styles.backButton} onPress={() => setMode('IDLE')}>
                    <Text style={styles.backButtonText}>Annulla</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }
    return null;
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 10,
        color: '#333'
    },
    subtitle: {
        fontSize: 16,
        color: '#666',
        marginBottom: 20,
        textAlign: 'center'
    },
    buttonHost: {
        backgroundColor: '#3B82F6',
        padding: 15,
        borderRadius: 10,
        width: '100%',
        alignItems: 'center',
        marginBottom: 15,
    },
    buttonClient: {
        backgroundColor: '#10B981',
        padding: 15,
        borderRadius: 10,
        width: '100%',
        alignItems: 'center'
    },
    buttonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16
    },
    input: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        marginBottom: 20,
        fontSize: 16,
        backgroundColor: '#f9f9f9'
    },
    syncBtn: {
        backgroundColor: '#8B5CF6',
        padding: 15,
        borderRadius: 10,
        width: '100%',
        alignItems: 'center',
        marginBlock: 20
    },
    qrContainer: {
        padding: 20,
        backgroundColor: '#fff',
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        borderRadius: 10,
        marginBottom: 30
    },
    backButton: { marginTop: 20, padding: 10 },
    backButtonText: { color: '#EF4444', fontWeight: 'bold', fontSize: 16 },
    cameraContainer: {
        width: 300,
        height: 300,
        overflow: 'hidden',
        borderRadius: 20,
        marginBottom: 30
    },
    camera: {
        flex: 1
    },
    loadingContainer: {
        height: 300,
        justifyContent: 'center',
        alignItems: 'center'
    }
});