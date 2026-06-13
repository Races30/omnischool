import React, { useState } from 'react';
import { StyleSheet, Dimensions, View } from 'react-native';
import { Canvas, Rect, Shadow, Path, Skia, SkPath } from '@shopify/react-native-skia';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, runOnJS } from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const A4_WIDTH = width * 0.95;
const A4_HEIGHT = A4_WIDTH * 1.414;

export const DrawingCanvas = () => {
    // --- STATO ZOOM & PAN ---
    const scale = useSharedValue(1);
    const savedScale = useSharedValue(1);
    const translateX = useSharedValue(0);
    const savedTranslateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const savedTranslateY = useSharedValue(0);

    // --- STATO DISEGNO ---
    const [paths, setPaths] = useState<SkPath[]>([]);
    const [currentPath, setCurrentPath] = useState<SkPath | null>(null);

    // 1. Pinch (Zoom con 2 dita)
    const pinchGesture = Gesture.Pinch()
        .onUpdate((e) => {
            scale.value = savedScale.value * e.scale;
        })
        .onEnd(() => {
            savedScale.value = scale.value;
        });

    // 2. Pan (Spostamento foglio con 2 dita)
    const panGesture = Gesture.Pan()
        .minPointers(2)
        .maxPointers(2)
        .onUpdate((e) => {
            translateX.value = savedTranslateX.value + e.translationX;
            translateY.value = savedTranslateY.value + e.translationY;
        })
        .onEnd(() => {
            savedTranslateX.value = translateX.value;
            savedTranslateY.value = translateY.value;
        });

    // --- LOGICA DISEGNO SUL THREAD JS ---
    const startDrawing = (x: number, y: number) => {
        const newPath = Skia.Path.Make();
        newPath.moveTo(x, y);
        setCurrentPath(newPath);
    };

    const drawLine = (x: number, y: number) => {
        if (!currentPath) return;
        currentPath.lineTo(x, y);
        // Forziamo React a ri-renderizzare il nuovo frammento del path
        setCurrentPath(currentPath.copy());
    };

    const finishDrawing = () => {
        if (currentPath) {
            setPaths((prev) => [...prev, currentPath]);
            setCurrentPath(null);
        }
    };

    // 3. Disegno a mano libera (Richiede 1 dito)
    const drawGesture = Gesture.Pan()
        .minPointers(1)
        .maxPointers(1)
        .onStart((e) => {
            runOnJS(startDrawing)(e.x, e.y);
        })
        .onUpdate((e) => {
            runOnJS(drawLine)(e.x, e.y);
        })
        .onEnd(() => {
            runOnJS(finishDrawing)();
        });

    // Combina i gesti affinché Skia e GestureHandler capiscano cosa fare
    const composedGesture = Gesture.Simultaneous(pinchGesture, panGesture, drawGesture);

    // Applica le trasformazioni CSS in modo super fluido (60+ fps)
    const animatedStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: translateX.value },
            { translateY: translateY.value },
            { scale: scale.value },
        ],
    }));

    return (
        <View style={styles.outerContainer}>
            <GestureDetector gesture={composedGesture}>
                <Animated.View style={[styles.canvasWrapper, animatedStyle]}>
                    <Canvas style={styles.canvas}>
                        {/* Sfondo foglio A4 */}
                        <Rect x={0} y={0} width={A4_WIDTH} height={A4_HEIGHT} color="#FFFFFF">
                            <Shadow dx={0} dy={4} blur={10} color="rgba(0,0,0,0.15)" />
                        </Rect>

                        {/* Rendering dei tracciati già finiti */}
                        {paths.map((path, index) => (
                            <Path
                                key={index}
                                path={path}
                                color="#111827" // Nero scuro stile inchiostro
                                style="stroke"
                                strokeWidth={4}
                                strokeJoin="round"
                                strokeCap="round"
                            />
                        ))}

                        {/* Rendering del tracciato attualmente in corso */}
                        {currentPath && (
                            <Path
                                path={currentPath}
                                color="#111827"
                                style="stroke"
                                strokeWidth={4}
                                strokeJoin="round"
                                strokeCap="round"
                            />
                        )}
                    </Canvas>
                </Animated.View>
            </GestureDetector>
        </View>
    );
};

const styles = StyleSheet.create({
    outerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    canvasWrapper: {
        width: A4_WIDTH,
        height: A4_HEIGHT,
        elevation: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
    },
    canvas: {
        flex: 1,
        backgroundColor: 'transparent',
    },
});
