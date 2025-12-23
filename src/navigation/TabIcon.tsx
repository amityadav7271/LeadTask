import React from 'react';
import { View, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Colors, BorderRadius } from '../constants/theme';

interface TabIconProps {
  name: string;
  focused: boolean;
  color: string;
  size: number;
}

export const TabIcon: React.FC<TabIconProps> = ({
  name,
  focused,
  color,
  size,
}) => {
  return (
    <View style={[styles.container, focused && styles.active]}>
      <Icon name={name} size={size} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 40,
    height: 32,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: {
    backgroundColor: Colors.primarySoft,
  },
});
