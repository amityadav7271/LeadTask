import React, { useRef } from 'react';
import { TouchableOpacity, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Colors, BorderRadius, Spacing, Shadow, HitArea } from '../../constants/theme';

type IconButtonVariant = 'primary' | 'secondary' | 'ghost' | 'outline';
type IconButtonSize = 'sm' | 'md' | 'lg' | 'xl';

interface IconButtonProps {
  children: React.ReactNode;
  onPress: () => void;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  disabled?: boolean;
  style?: ViewStyle;
  rounded?: boolean;
}

export const IconButton: React.FC<IconButtonProps> = ({
  children,
  onPress,
  variant = 'ghost',
  size = 'md',
  disabled = false,
  style,
  rounded = false,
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

  const getVariantStyle = (): ViewStyle => {
    const variantStyles: Record<IconButtonVariant, ViewStyle> = {
      primary: {
        backgroundColor: Colors.primary,
        ...Shadow.primary,
      },
      secondary: {
        backgroundColor: Colors.secondary,
        ...Shadow.success,
      },
      ghost: {
        backgroundColor: 'transparent',
      },
      outline: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: Colors.border,
      },
    };

    return variantStyles[variant];
  };

  const getSizeStyle = (): ViewStyle => {
    const sizeStyles: Record<IconButtonSize, ViewStyle> = {
      sm: {
        width: 32,
        height: 32,
        borderRadius: rounded ? BorderRadius.full : BorderRadius.sm,
      },
      md: {
        width: 40,
        height: 40,
        borderRadius: rounded ? BorderRadius.full : BorderRadius.md,
      },
      lg: {
        width: 48,
        height: 48,
        borderRadius: rounded ? BorderRadius.full : BorderRadius.lg,
      },
      xl: {
        width: 56,
        height: 56,
        borderRadius: rounded ? BorderRadius.full : BorderRadius.xl,
      },
    };

    return sizeStyles[size];
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.button,
          getVariantStyle(),
          getSizeStyle(),
          disabled && styles.disabled,
          style,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        activeOpacity={0.8}
        hitSlop={{
          top: HitArea.minimum / 4,
          bottom: HitArea.minimum / 4,
          left: HitArea.minimum / 4,
          right: HitArea.minimum / 4,
        }}
      >
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
});