import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import BottomTabs from '../screens/BottomTabs';
import SubjectDetailScreen from '../screens/SubjectDetailScreen';
export type RootStackParamList = {
    MainTabs: undefined;
    SubjectDetail: { subjectId: string };
};
const Stack = createNativeStackNavigator<RootStackParamList>();
export default function RootNavigator() {
    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                <Stack.Screen name="MainTabs" component={BottomTabs} />
                <Stack.Screen name="SubjectDetail" component={SubjectDetailScreen} />
            </Stack.Navigator>
        </NavigationContainer>
    );
}