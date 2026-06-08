import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Subject from '../database/models/Subject';
import withObservables from '@nozbe/with-observables';

interface SubjectCardProps {
    subject: Subject;
    onPress?: () => void;
}

const getLightColor = (hex: string, opacity: number = 0.12) => {
    const cleanHex = hex.replace('#', '');
    if (cleanHex.length === 6) {
        const r = parseInt(cleanHex.substring(0, 2), 16);
        const g = parseInt(cleanHex.substring(2, 4), 16);
        const b = parseInt(cleanHex.substring(4, 6), 16);
        return `rgba(${r}, ${g}, ${b}, ${opacity})`;
    }
    return hex;
};

function SubjectCard({ subject, onPress }: SubjectCardProps) {
    const lightBg = getLightColor(subject.color, 0.1);

    // Renderizza le stelle di difficoltà
    const renderStars = (rating: number) => {
        const stars = [];
        for (let i = 1; i <= 5; i++) {
            stars.push(
                <Ionicons
                    key={i}
                    name={i <= rating ? "star" : "star-outline"}
                    size={12}
                    color={i <= rating ? subject.color : "#D1D5DB"}
                    style={styles.star}
                />
            );
        }
        return stars;
    };

    return (
        <TouchableOpacity
            style={[styles.card, { backgroundColor: '#FFFFFF', borderLeftColor: subject.color }]}
            onPress={onPress}
            activeOpacity={0.7}
        >
            <View style={[styles.colorIndicator, { backgroundColor: lightBg }]}>
                <Ionicons name="book" size={20} color={subject.color} />
            </View>

            <View style={styles.infoContainer}>
                <Text style={styles.nameText}>{subject.name}</Text>
                <View style={styles.metaContainer}>
                    <Text style={styles.targetText}>Obiettivo: {subject.targetGrade}</Text>
                    <View style={styles.starsContainer}>
                        {renderStars(subject.difficultyStars)}
                    </View>
                </View>
            </View>

            <View style={styles.rightContainer}>
                <Text style={[styles.averageLabel, { color: '#9CA3AF' }]}>Media</Text>
                <Text style={[styles.avarageValue, { color: '#4B5563' }]}>N/A</Text>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        marginVertical: 8,
        marginHorizontal: 16,
        borderRadius: 16,
        borderLeftWidth: 5,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 3,
    },
    colorIndicator: {
        width: 40,
        height: 40,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoContainer: {
        flex: 1,
        justifyContent: 'center',
    },
    nameText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
        marginBottom: 4,
    },
    metaContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    targetText: {
        fontSize: 12,
        color: '#6B7280',
        marginRight: 8,
    },
    starsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    star: {
        marginRight: 1,
    },
    rightContainer: {
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
    averageLabel: {
        fontSize: 12,
        fontWeight: '500',
    },
    avarageValue: {
        fontSize: 16,
        fontWeight: '700',
        marginTop: 2,
    },
});

const enhance = withObservables(['subject'], ({ subject }) => ({
    subject: subject.observe(),
}));

export default enhance(SubjectCard);
