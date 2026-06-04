import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import BottomTabs from '../screens/BottomTabs';

export default function RootNavigator() {
    return (
        <NavigationContainer>
            <BottomTabs />
        </NavigationContainer>
    );
}