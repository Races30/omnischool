import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Switch } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface GradeNumpadProps {
    onAddGrade: (value: number, isIgnored: boolean) => void;
    color?: string;
}

export default function GradeNumpad({ onAddGrade, color = '#3B82F6' }: GradeNumpadProps) {
    const [baseValue, setBaseValue] = useState<number | null>(null);
    const [modifier, setModifier] = useState<number>(0);
    const [isIgnored, setIsIgnored] = useState(false);

    const handleDigitPress = (digit: number) => {
        if (digit === 0) {
            if (baseValue === 1) {
                setBaseValue(10);
            } else if (baseValue === null) {
                setBaseValue(0);
            }
        } else {
            setBaseValue(digit);
        }
    };

    const handleModifierPress = (mod: number) => {
        if (baseValue === null) return;
        setModifier(mod);
    };

    const handleClear = () => {
        setBaseValue(null);
        setModifier(0);
    };

    const finalValue = baseValue !== null ? baseValue + modifier : null;

    const handleAdd = () => {
        if (finalValue !== null) {
            onAddGrade(finalValue, isIgnored);
            // Resetta dopo il salvataggio
            setBaseValue(null);
            setModifier(0);
            setIsIgnored(false);
        }
    };

    const renderKey = (label: string | React.ReactNode, onPress: () => void, isLight = false, isDisabled = false) => (
        <TouchableOpacity
            style={[
                styles.key,
                isLight && styles.keyLight,
                isDisabled && styles.keyDisabled,
            ]}
            onPress={onPress}
            disabled={isDisabled}
            activeOpacity={0.7}
        >
            {typeof label === 'string' ? (
                <Text style={[styles.keyText, isLight && styles.keyTextLight]}>{label}</Text>
            ) : (
                label
            )}
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Display del voto in inserimento */}
            <View style={styles.displayContainer}>
                <View style={styles.displayValueWrapper}>
                    <Text style={styles.displayLabel}>Nuovo Voto</Text>
                    <Text style={[styles.displayValue, { color: finalValue !== null ? color : '#9CA3AF' }]}>
                        {finalValue !== null ? finalValue.toFixed(2).replace('.00', '').replace('.25', ',25').replace('.50', ',50').replace('.75', ',75') : '-'}
                    </Text>
                </View>

                {/* Switch Non fa media */}
                <View style={styles.switchContainer}>
                    <Text style={styles.switchLabel}>Non fa media</Text>
                    <Switch
                        value={isIgnored}
                        onValueChange={setIsIgnored}
                        trackColor={{ false: '#E5E7EB', true: color }}
                        thumbColor={isIgnored ? '#FFFFFF' : '#F4F3F4'}
                    />
                </View>
            </View>

            {/* Grid del Numpad */}
            <View style={styles.grid}>
                <View style={styles.row}>
                    {renderKey('1', () => handleDigitPress(1))}
                    {renderKey('2', () => handleDigitPress(2))}
                    {renderKey('3', () => handleDigitPress(3))}
                </View>
                <View style={styles.row}>
                    {renderKey('4', () => handleDigitPress(4))}
                    {renderKey('5', () => handleDigitPress(5))}
                    {renderKey('6', () => handleDigitPress(6))}
                </View>
                <View style={styles.row}>
                    {renderKey('7', () => handleDigitPress(7))}
                    {renderKey('8', () => handleDigitPress(8))}
                    {renderKey('9', () => handleDigitPress(9))}
                </View>
                <View style={styles.row}>
                    {renderKey(
                        <Ionicons name="trash-outline" size={22} color="#EF4444" />,
                        handleClear,
                        true,
                        baseValue === null
                    )}
                    {renderKey('0', () => handleDigitPress(0))}
                    {renderKey('+,25', () => handleModifierPress(0.25), true, baseValue === null || baseValue === 10)}
                </View>
                <View style={styles.row}>
                    {renderKey('+,50', () => handleModifierPress(0.50), true, baseValue === null || baseValue === 10)}
                    {renderKey('+,75', () => handleModifierPress(0.75), true, baseValue === null || baseValue === 10)}
                    <TouchableOpacity
                        style={[
                            styles.submitButton,
                            { backgroundColor: finalValue !== null ? color : '#E5E7EB' }
                        ]}
                        onPress={handleAdd}
                        disabled={finalValue === null}
                        activeOpacity={0.8}
                    >
                        <Ionicons name="checkmark" size={24} color={finalValue !== null ? '#FFFFFF' : '#9CA3AF'} />
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 16,
        elevation: 4,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    displayContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
    },
    displayValueWrapper: {
        flexDirection: 'column',
    },
    displayLabel: {
        fontSize: 12,
        color: '#9CA3AF',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 4,
    },
    displayValue: {
        fontSize: 32,
        fontWeight: '800',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 12,
    },
    switchLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#4B5563',
        marginRight: 8,
    },
    grid: {
        gap: 10,
    },
    row: {
        flexDirection: 'row',
        gap: 10,
    },
    key: {
        flex: 1,
        height: 52,
        backgroundColor: '#F3F4F6',
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
    },
    keyLight: {
        backgroundColor: '#EEF2F6',
    },
    keyDisabled: {
        opacity: 0.4,
    },
    keyText: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1F2937',
    },
    keyTextLight: {
        color: '#4B5563',
    },
    submitButton: {
        flex: 1,
        height: 52,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
});
