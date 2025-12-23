import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MainTabParamList } from './types';
import { TAB_CONFIG } from './tabConfig';
import { TabIcon } from './TabIcon';

import {
    Colors,
    FontSize,
    FontWeight,
    Spacing,
    Shadow,
} from '../constants/theme';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs: React.FC = () => {
    const insets = useSafeAreaInsets();

    return (
        <Tab.Navigator
            screenOptions={{
                
                headerShown: false,
                tabBarActiveTintColor: Colors.primary,
                tabBarInactiveTintColor: Colors.gray400,
                tabBarHideOnKeyboard: true,
                tabBarStyle: {
                    backgroundColor: Colors.surface,
                    borderTopWidth: 0,
                    paddingTop: Spacing.sm,
                    paddingBottom: Math.max(insets.bottom, Spacing.sm),
                    height: 80 + insets.bottom,
                    ...Shadow.lg,
                },
                tabBarLabelStyle: {
                    fontSize: FontSize.caption,
                    fontWeight: FontWeight.semibold,
                    marginTop: Spacing.xxs,
                },
            }}
        >
            {TAB_CONFIG.map(tab => (
                <Tab.Screen
                    key={tab.name}
                    name={tab.name}
                    component={tab.component}
                    options={{
                        title: tab.title,
                        tabBarIcon: ({ focused, color, size }: { focused: boolean, color: any, size: any }) => (
                            <TabIcon
                                name={focused ? tab.icon.active : tab.icon.inactive}
                                focused={focused}
                                color={color}
                                size={size ?? 22}
                            />
                        ),
                    }}
                />
            ))}
        </Tab.Navigator>
    );
};
