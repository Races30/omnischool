import React, { useRef, useState, useEffect } from 'react';
import { StyleSheet, View, KeyboardAvoidingView, Platform, Keyboard, LayoutChangeEvent } from 'react-native';
import { WebView } from 'react-native-webview';
import { DevKeyboardAccessory } from './DevKeyboardAccessory';

export const CodeEditor = () => {
    const webviewRef = useRef<WebView>(null);
    const [isKeyboardVisible, setKeyboardVisible] = useState(false);
    const maxHeight = useRef(0);

    useEffect(() => {
        // Su iOS l'evento nativo funziona perfettamente anche con le WebView
        if (Platform.OS === 'ios') {
            const showSub = Keyboard.addListener('keyboardWillShow', () => setKeyboardVisible(true));
            const hideSub = Keyboard.addListener('keyboardWillHide', () => setKeyboardVisible(false));
            return () => {
                showSub.remove();
                hideSub.remove();
            };
        }
    }, []);

    // Su Android usiamo il trucco del ridimensionamento fisico dello schermo
    const handleLayout = (event: LayoutChangeEvent) => {
        if (Platform.OS === 'android') {
            const height = event.nativeEvent.layout.height;
            // Salviamo l'altezza massima raggiunta (quando la tastiera è chiusa)
            if (height > maxHeight.current) {
                maxHeight.current = height;
            }
            // Se l'altezza attuale è molto più piccola della massima, la tastiera è aperta!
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
                value: '// Scrivi il tuo codice qui...\\n\\nint main() {\\n\\n    return 0;\\n}',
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

    const Container = Platform.OS === 'ios' ? KeyboardAvoidingView : View;
    const containerProps = Platform.OS === 'ios'
        ? { behavior: 'padding' as const, style: styles.container }
        : { style: styles.container };

    return (
        <Container {...containerProps} onLayout={handleLayout}>
            <WebView
                ref={webviewRef}
                source={{ html: monacoHtml }}
                style={styles.webview}
                bounces={false}
                scrollEnabled={false}
            />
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
    webview: {
        flex: 1,
        backgroundColor: 'transparent',
    }
});
