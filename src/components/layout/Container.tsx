import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors, Spacing } from '../../constants/theme';

interface ContainerProps {
  children: React.ReactNode;
  style?: ViewStyle;
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  safeArea?: boolean;
  backgroundColor?: string;
}

export const Container: React.FC<ContainerProps> = ({
  children,
  style,
  padding = 'lg',
  safeArea = false,
  backgroundColor = Colors.background,
}) => {
  const insets = useSafeAreaInsets();

  const paddingStyles = {
    none: 0,
    sm: Spacing.sm,
    md: Spacing.md,
    lg: Spacing.lg,
    xl: Spacing.xl,
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor,
          padding: paddingStyles[padding],
          paddingTop: safeArea ? insets.top + paddingStyles[padding] : paddingStyles[padding],
          paddingBottom: safeArea ? insets.bottom + paddingStyles[padding] : paddingStyles[padding],
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});