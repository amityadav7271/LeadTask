import React from 'react';
import {
  NavigationContainer,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { RootStackParamList } from './types';
import { MainTabs } from './MainTabs';

import { LeadDetailsScreen } from '../screens/LeadDetailsScreen';
import { FullScreenNotification } from '../screens/FullScreenNotification';
import { Colors } from '../constants/theme';

export const navigationRef =
  createNavigationContainerRef<RootStackParamList>();

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} />

        <Stack.Screen
          name="LeadDetails"
          component={LeadDetailsScreen}
        />

        <Stack.Screen
          name="FullScreenNotification"
          component={FullScreenNotification}
          options={{
            presentation: 'fullScreenModal',
            animation: 'slide_from_bottom',
            gestureEnabled: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
