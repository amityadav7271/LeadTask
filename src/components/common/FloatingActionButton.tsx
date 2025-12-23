import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Colors, BorderRadius, Shadow, Spacing } from '../../constants/theme';

interface FloatingActionButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  style?: ViewStyle;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  disabled?: boolean;
}

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  children,
  onPress,
  style,
  size = 'md',
  variant = 'primary',
  disabled = false,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
      bounciness: 4,
    }).start();
  };

  const getSizeStyle = (): ViewStyle => {
    const sizeStyles = {
      sm: { width: 48, height: 48 },
      md: { width: 56, height: 56 },
      lg: { width: 64, height: 64 },
    };
    return sizeStyles[size];
  };

  const getVariantStyle = (): ViewStyle => {
    const variantStyles = {
      primary: { backgroundColor: Colors.primary, ...Shadow.primary },
      secondary: { backgroundColor: Colors.secondary, ...Shadow.success },
      success: { backgroundColor: Colors.success, ...Shadow.success },
      warning: { backgroundColor: Colors.warning, ...Shadow.md },
      error: { backgroundColor: Colors.error, ...Shadow.error },
    };
    return variantStyles[variant];
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.fab,
          getSizeStyle(),
          getVariantStyle(),
          disabled && styles.disabled,
          style,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.9}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  fab: {
    borderRadius: BorderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'absolute',
    bottom: Spacing.xl,
    right: Spacing.xl,
  },
  disabled: {
    opacity: 0.5,
  },
});