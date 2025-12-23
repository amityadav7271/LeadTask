import React, { useRef } from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  Animated,
  TouchableWithoutFeedback,
} from 'react-native';
import { Colors, BorderRadius, Spacing, Shadow } from '../../constants/theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'outlined' | 'highlighted' | 'glass';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  onPress?: () => void;
  pressable?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  style,
  variant = 'default',
  padding = 'md',
  onPress,
  pressable = false,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (pressable || onPress) {
      Animated.spring(scaleAnim, {
        toValue: 0.98,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (pressable || onPress) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }).start();
    }
  };

  const getCardStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      ...styles.base,
      ...paddingStyles[padding],
    };

    const variantStyles: Record<string, ViewStyle> = {
      default: {
        ...baseStyle,
        backgroundColor: Colors.cardPrimary,
        ...Shadow.sm,
      },
      elevated: {
        ...baseStyle,
        backgroundColor: Colors.surfaceElevated,
        ...Shadow.lg,
      },
      outlined: {
        ...baseStyle,
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
      },
      highlighted: {
        ...baseStyle,
        backgroundColor: Colors.primarySoft,
        borderWidth: 1.5,
        borderColor: Colors.primary,
        ...Shadow.primary,
      },
      glass: {
        ...baseStyle,
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.3)',
        ...Shadow.md,
      },
    };

    return variantStyles[variant] || variantStyles.default;
  };

  const content = (
    <Animated.View
      style={[
        getCardStyle(),
        { transform: [{ scale: scaleAnim }] },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );

  if (onPress || pressable) {
    return (
      <TouchableWithoutFeedback
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        {content}
      </TouchableWithoutFeedback>
    );
  }

  return content;
};

const paddingStyles: Record<string, ViewStyle> = {
  none: { padding: 0 },
  sm: { padding: Spacing.sm },
  md: { padding: Spacing.lg },
  lg: { padding: Spacing.xl },
  xl: { padding: Spacing.xxl },
};

const styles = StyleSheet.create({
  base: {
    borderRadius: BorderRadius.lg,
    overflow: 'hidden',
  },
});
