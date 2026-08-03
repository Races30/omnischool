import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, View, KeyboardAvoidingView, Platform, Keyboard, LayoutChangeEvent, TouchableOpacity, Text, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { WebView } from 'react-native-webview';
import { DevKeyboardAccessory } from './DevKeyboardAccessory';

export const CodeEditor = () => {
    const webviewRef = useRef<WebView>(null);
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [output, setOutput] = useState<string | null>(null);
    const maxHeight = useRef(0);

    useEffect(() => {
        if (Platform.OS === 'ios') {
            const showSub = Keyboard.addListener('keyboardWillShow', () => setKeyboardVisible(true));
            const hideSub = Keyboard.addListener('keyboardWillHide', () => setKeyboardVisible(false));
            return () => {
                showSub.remove();
                hideSub.remove();
            };
        }
    }, []);

    const handleLayout = (event: LayoutChangeEvent) => {
        if (Platform.OS === 'android') {
            const height = event.nativeEvent.layout.height;
            if (height > maxHeight.current) {
                maxHeight.current = height;
            }
            if (maxHeight.current - height > 150) {
                setKeyboardVisible(true);
            } else {
                setKeyboardVisible(false);
            }
        }
    };

    const monacoHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <style>
        body, html { margin: 0; padding: 0; height: 100%; overflow: hidden; background-color: #1E1E1E; }
        #container { width: 100%; height: 100%; }
    </style>
</head>
<body>
    <div id="container"></div>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs/loader.min.js"></script>
    <script>
        require.config({ paths: { 'vs': 'https://cdnjs.cloudflare.com/ajax/libs/monaco-editor/0.45.0/min/vs' }});
        require(['vs/editor/editor.main'], function() {
            window.editor = monaco.editor.create(document.getElementById('container'), {
                value: '// Scrivi un ciclo infinito per testare il Kill Switch...\\n\\nint main() {\\n    while(true) {}\\n    return 0;\\n}',
                language: 'cpp',
                theme: 'vs-dark',
                automaticLayout: true,
                minimap: { enabled: false },
                fontSize: 16, 
                wordWrap: 'on',
                scrollBeyondLastLine: false
            });
        });
    </script>
</body>
</html>
    `;

    const handleInsertText = (text: string) => {
        if (webviewRef.current) {
            const script = `
                if (window.editor) {
                    var position = window.editor.getPosition();
                    window.editor.executeEdits("", [
                        {
                            range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column),
                            text: "${text}",
                            forceMoveMarkers: true
                        }
                    ]);
                    window.editor.focus();
                }
                true;
            `;
            webviewRef.current.injectJavaScript(script);
        }
    };

    const handleRun = () => {
        setIsRunning(true);
        setOutput(null);
        if (webviewRef.current) {
            // Chiediamo alla WebView di inviarci il codice tramite un messaggio iniettato
            webviewRef.current.injectJavaScript(`
                if (window.editor && window.ReactNativeWebView) {
                    window.ReactNativeWebView.postMessage(JSON.stringify({
                        type: 'GET_CODE',
                        code: window.editor.getValue()
                    }));
                }
                true;
            `);
        }
    };

    const handleMessage = async (event: any) => {
        try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'GET_CODE') {
                const code = data.code;

                try {
                    // Su emulatore Android l'host locale si chiama 10.0.2.2.
                    // Su Web, iOS o fisici si usa localhost o l'IP di rete locale.
                    const API_URL = Platform.OS === 'android' ? 'http://10.0.2.2:8000/api/execute' : 'http://localhost:8000/api/execute';

                    const response = await fetch(API_URL, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            code: code,
                            language: 'cpp'
                        }),
                    });

                    const result = await response.json();

                    // Mostriamo l'Alert di Errore se andiamo in Timeout
                    if (result.status === "TIMEOUT") {
                        Alert.alert("Errore di Esecuzione", result.output);
                    }

                    let finalOutput = "";
                    if (result.error) {
                        finalOutput = result.output;
                    } else {
                        finalOutput = result.output;
                    }

                    setOutput(finalOutput || "Esecuzione completata senza output.");
                } catch (error) {
                    console.error("Errore chiamata API:", error);
                    Alert.alert("Errore", "Impossibile connettersi al backend. Assicurati che uvicorn sia in esecuzione.");
                    setOutput("Errore di connessione al server locale.");
                } finally {
                    setIsRunning(false);
                }
            }
        } catch (e) {
            console.error("Error parsing message", e);
            setIsRunning(false);
        }
    };

    const Container = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
    const containerProps = Platform.OS === 'ios'
        ? { behavior: 'padding' as const, style: styles.container }
        : { style: styles.container };

    return (
        <Container {...containerProps} onLayout={handleLayout}>
            <View style={styles.header}>
                <TouchableOpacity style={styles.runButton} onPress={handleRun} disabled={isRunning}>
                    {isRunning ? (
                        <ActivityIndicator color="#fff" size="small" />
                    ) : (
                        <Text style={styles.runButtonText}>▶ Run Code</Text>
                    )}
                </TouchableOpacity>
            </View>

            <WebView
                ref={webviewRef}
                source={{ html: monacoHtml }}
                style={styles.webview}
                bounces={false}
                scrollEnabled={false}
                onMessage={handleMessage}
            />

            {output !== null && !isKeyboardVisible && (
                <View style={styles.outputContainer}>
                    <View style={styles.outputHeader}>
                        <Text style={styles.outputTitle}>Console Output</Text>
                        <TouchableOpacity onPress={() => setOutput(null)}>
                            <Text style={styles.closeOutput}>Chiudi</Text>
                        </TouchableOpacity>
                    </View>
                    <ScrollView style={styles.outputScroll}>
                        <Text style={styles.outputText}>{output}</Text>
                    </ScrollView>
                </View>
            )}

            {isKeyboardVisible && (
                <DevKeyboardAccessory onInsertText={handleInsertText} />
            )}
        </Container>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1E1E1E',
    },
    header: {
        backgroundColor: '#2D2D2D',
        padding: 10,
        flexDirection: 'row',
        justifyContent: 'flex-end',
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#404040',
    },
    runButton: {
        backgroundColor: '#10B981',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 6,
        minWidth: 100,
        alignItems: 'center',
    },
    runButtonText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 14,
    },
    webview: {
        flex: 1,
        backgroundColor: 'transparent',
    },
    outputContainer: {
        height: 200,
        backgroundColor: '#1E1E1E',
        borderTopWidth: 1,
        borderTopColor: '#404040',
    },
    outputHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#2D2D2D',
        paddingHorizontal: 12,
        paddingVertical: 8,
    },
    outputTitle: {
        color: '#A3A3A3',
        fontWeight: '600',
        fontSize: 12,
        textTransform: 'uppercase',
    },
    closeOutput: {
        color: '#EF4444',
        fontWeight: 'bold',
        fontSize: 12,
    },
    outputScroll: {
        padding: 12,
    },
    outputText: {
        color: '#D4D4D4',
        fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
        fontSize: 13,
    }
});
