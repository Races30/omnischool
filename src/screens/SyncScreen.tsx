import React, { useState, useEffect, useRef } from 'react';
import {
    View, Text, StyleSheet, SafeAreaView,
    TouchableOpacity, ActivityIndicator, Alert
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Network from 'expo-network';
import QRCode from 'react-native-qrcode-svg';
import { connectToPeer, disconnectPeer, P2PMessage } from '../services/p2pSync';

type Mode = 'select' | 'host' | 'client';

export const SyncScreen = () => {
    const [mode, setMode] = useState<Mode>('select');
    const [localIp, setLocalIp] = useState<string>('...');
    const [status, setStatus] = useState<string>('In attesa...');
    const [isConnected, setIsConnected] = useState(false);
    const [scanned, setScanned] = useState(false);
    const [permission, requestPermission] = useCameraPermissions();

    // Recupera l'IP locale quando l'utente sceglie la modalità Host
    useEffect(() => {
        if (mode === 'host') {
            Network.getIpAddressAsync().then(ip => {
                setLocalIp(ip);
                setStatus('QR Code pronto. Attendo connessione client...');
            });
        }
    }, [mode]);

    // Pulizia WebSocket quando si esce dalla schermata
    useEffect(() => {
        return () => {
            disconnectPeer();
        };
    }, []);

    const handleMessage = (msg: P2PMessage) => {
        if (msg.type === 'PING') {
            setStatus('✅ Peer connesso e attivo!');
        }
        if (msg.type === 'SYNC_DATA') {
            setStatus('📦 Dati ricevuti dal peer!');
        }
    };

    const handleConnected = (ip: string) => {
        setIsConnected(true);
        setStatus(`✅ Connesso al peer: ${ip}`);
        console.log(`Connesso al peer: ${ip}`);
    };

    const handleError = (err: string) => {
        setStatus(`❌ Errore: ${err}`);
        setIsConnected(false);
    };

    // Gestisce la scansione del QR Code
    const handleBarCodeScanned = ({ data }: { data: string }) => {
        if (scanned) return;
        setScanned(true);
        setStatus(`QR letto: ${data} — connessione in corso...`);

        // Il QR contiene solo l'IP dell'host
        connectToPeer(data, 'client', handleMessage, handleConnected, handleError);
    };

    // ─── SCHERMATA SELEZIONE MODALITÀ ───────────────────────────────────────
    if (mode === 'select') {
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.title}>🔁 Sync P2P</Text>
                <Text style={styles.subtitle}>Scegli la tua modalità</Text>

                <TouchableOpacity
                    style={[styles.modeButton, styles.hostButton]}
                    onPress={() => setMode('host')}
                >
                    <Text style={styles.modeIcon}>📡</Text>
                    <Text style={styles.modeTitle}>Host</Text>
                    <Text style={styles.modeDesc}>Genera un QR Code e attendi la connessione</Text>
                </TouchableOpacity>

                <TouchableOpacity
                    style={[styles.modeButton, styles.clientButton]}
                    onPress={async () => {
                        if (!permission?.granted) await requestPermission();
                        setMode('client');
                    }}
                >
                    <Text style={styles.modeIcon}>📷</Text>
                    <Text style={styles.modeTitle}>Client</Text>
                    <Text style={styles.modeDesc}>Scansiona il QR Code dell'Host</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    // ─── SCHERMATA HOST ──────────────────────────────────────────────────────
    if (mode === 'host') {
        return (
            <SafeAreaView style={styles.container}>
                <TouchableOpacity onPress={() => { setMode('select'); disconnectPeer(); }} style={styles.backBtn}>
                    <Text style={styles.backText}>← Indietro</Text>
                </TouchableOpacity>
                <Text style={styles.title}>📡 Modalità Host</Text>
                <Text style={styles.ipText}>Il tuo IP: {localIp}</Text>

                {localIp !== '...' ? (
                    <View style={styles.qrContainer}>
                        <QRCode
                            value={localIp}
                            size={220}
                            color="#FFFFFF"
                            backgroundColor="#1A1A2E"
                        />
                    </View>
                ) : (
                    <ActivityIndicator color="#8B5CF6" size="large" style={{ marginTop: 40 }} />
                )}

                <Text style={styles.statusText}>{status}</Text>
                {isConnected && <Text style={styles.connectedBadge}>🟢 Connesso</Text>}
            </SafeAreaView>
        );
    }

    // ─── SCHERMATA CLIENT ────────────────────────────────────────────────────
    if (mode === 'client') {
        if (!permission?.granted) {
            return (
                <SafeAreaView style={styles.container}>
                    <Text style={styles.subtitle}>Permesso fotocamera necessario.</Text>
                    <TouchableOpacity style={styles.hostButton} onPress={requestPermission}>
                        <Text style={styles.modeTitle}>Concedi permesso</Text>
                    </TouchableOpacity>
                </SafeAreaView>
            );
        }

        return (
            <SafeAreaView style={[styles.container, { padding: 0 }]}>
                <TouchableOpacity onPress={() => { setMode('select'); setScanned(false); disconnectPeer(); }} style={styles.backBtn}>
                    <Text style={styles.backText}>← Indietro</Text>
                </TouchableOpacity>
                <Text style={[styles.title, { marginTop: 0 }]}>📷 Scansiona il QR Host</Text>

                <View style={styles.cameraContainer}>
                    <CameraView
                        style={StyleSheet.absoluteFillObject}
                        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                    />
                </View>

                <View style={styles.statusBar}>
                    <Text style={styles.statusText}>{status}</Text>
                    {isConnected && <Text style={styles.connectedBadge}>🟢 Connesso</Text>}
                    {scanned && !isConnected && (
                        <TouchableOpacity onPress={() => setScanned(false)} style={styles.retryBtn}>
                            <Text style={styles.retryText}>Riprova scansione</Text>
                        </TouchableOpacity>
                    )}
                </View>
            </SafeAreaView>
        );
    }

    return null;
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1A1A2E',
        alignItems: 'center',
        padding: 24,
    },
    title: {
        fontSize: 26,
        fontWeight: '800',
        color: '#FFFFFF',
        marginTop: 20,
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 15,
        color: '#A0AEC0',
        marginBottom: 36,
    },
    modeButton: {
        width: '100%',
        borderRadius: 16,
        padding: 24,
        marginBottom: 16,
        alignItems: 'center',
    },
    hostButton: {
        backgroundColor: '#8B5CF6',
    },
    clientButton: {
        backgroundColor: '#10B981',
    },
    modeIcon: {
        fontSize: 36,
        marginBottom: 8,
    },
    modeTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#FFFFFF',
        marginBottom: 4,
    },
    modeDesc: {
        fontSize: 13,
        color: 'rgba(255,255,255,0.75)',
        textAlign: 'center',
    },
    ipText: {
        fontSize: 14,
        color: '#A0AEC0',
        marginBottom: 24,
    },
    qrContainer: {
        padding: 24,
        backgroundColor: '#1A1A2E',
        borderRadius: 20,
        borderWidth: 2,
        borderColor: '#8B5CF6',
        marginBottom: 24,
    },
    statusBar: {
        width: '100%',
        backgroundColor: '#1A1A2E',
        padding: 16,
        alignItems: 'center',
    },
    statusText: {
        fontSize: 14,
        color: '#A0AEC0',
        textAlign: 'center',
        marginTop: 8,
    },
    connectedBadge: {
        color: '#10B981',
        fontWeight: '700',
        fontSize: 16,
        marginTop: 8,
    },
    backBtn: {
        alignSelf: 'flex-start',
        marginBottom: 8,
    },
    backText: {
        color: '#8B5CF6',
        fontSize: 15,
        fontWeight: '600',
    },
    cameraContainer: {
        width: '100%',
        flex: 1,
        overflow: 'hidden',
        borderRadius: 16,
        marginBottom: 0,
    },
    retryBtn: {
        marginTop: 12,
        backgroundColor: '#8B5CF6',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 10,
    },
    retryText: {
        color: '#fff',
        fontWeight: '700',
    },
});
