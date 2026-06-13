import React, { useState } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PlaceholderScreen from '../screens/PlaceholderScreen';
import RegistryScreen from './RegistryScreen';
import { CalendarScreen } from './CalendarScreen';
import { CreateTaskModal } from '../components/CreateTaskModal';
import { StudioScreen } from './StudioScreen';

const Tab = createBottomTabNavigator();

// Componente personalizzato per il FAB centrale
const CustomTabBarButton = ({ onPress }: { onPress: () => void }) => (
    <TouchableOpacity
        style={styles.customButtonContainer}
        onPress={onPress}
        activeOpacity={0.8}
    >
        <View style={styles.customButton}>
            <Ionicons name="add" size={32} color="#FFFFFF" />
        </View>
    </TouchableOpacity>
);

export default function BottomTabs() {
    const [isModalVisible, setModalVisible] = useState(false);

    return (
        <>
            <Tab.Navigator
                screenOptions={({ route }) => ({
                    tabBarIcon: ({ color, size }) => {
                        let iconName: any;

                        if (route.name === 'Home') {
                            iconName = 'home-outline';
                        } else if (route.name === 'Calendario') {
                            iconName = 'calendar-outline';
                        } else if (route.name === 'Registro') {
                            iconName = 'document-text-outline';
                        } else if (route.name === 'Studio') {
                            iconName = 'book-outline';
                        }

                        if (route.name === 'AddButton') return null;

                        return <Ionicons name={iconName} size={size} color={color} />;
                    },
                    tabBarActiveTintColor: '#3B82F6', // Blu moderno
                    tabBarInactiveTintColor: '#9CA3AF',
                    tabBarStyle: {
                        height: 65,
                        position: 'absolute',
                        bottom: 15,
                        left: 15,
                        right: 15,
                        borderRadius: 20,
                        backgroundColor: '#FFFFFF',
                        shadowColor: '#000',
                        shadowOffset: { width: 0, height: 4 },
                        shadowOpacity: 0.08,
                        shadowRadius: 12,
                        elevation: 5,
                        borderTopWidth: 0,
                        paddingBottom: 8,
                        paddingTop: 8,
                    },
                    tabBarLabelStyle: {
                        fontSize: 11,
                        fontWeight: '500',
                    },
                    headerStyle: {
                        backgroundColor: '#FFFFFF',
                        shadowOpacity: 0.05,
                        elevation: 2,
                    },
                    headerTitleStyle: {
                        fontWeight: '700',
                        color: '#1F2937',
                    },
                })}
            >
                <Tab.Screen name="Home" component={PlaceholderScreen} />
                {/* Agganciato il Calendario per il Task 3.1 */}
                <Tab.Screen name="Calendario" component={CalendarScreen} />

                {/* Pulsante FAB Centrale agganciato alla visualizzazione del Modale (Task 3.2) */}
                <Tab.Screen
                    name="AddButton"
                    component={PlaceholderScreen}
                    options={{
                        tabBarButton: () => (
                            <CustomTabBarButton onPress={() => setModalVisible(true)} />
                        ),
                        tabBarLabel: () => null,
                    }}
                />

                <Tab.Screen name="Registro" component={RegistryScreen} />
                <Tab.Screen name="Studio" component={StudioScreen} />
            </Tab.Navigator>

            {/* Modale Creazione Task - Task 3.2 */}
            <CreateTaskModal
                visible={isModalVisible}
                onClose={() => setModalVisible(false)}
            />
        </>
    );
}

const styles = StyleSheet.create({
    customButtonContainer: {
        top: -22,
        justifyContent: 'center',
        alignItems: 'center',
    },
    customButton: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#3B82F6', // Colore blu premium
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 8,
    },
});
