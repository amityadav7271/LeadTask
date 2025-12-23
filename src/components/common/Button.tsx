import React, { useRef } from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  Animated,
  View,
} from 'react-native';
import {
  Colors,
  BorderRadius,
  FontSize,
  FontWeight,
  Spacing,
  Shadow,
  ButtonHeight,
  IconSize,
} from '../../constants/theme';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type ButtonSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  rounded?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  style,
  textStyle,
  leftIcon,
  rightIcon,
  rounded = false,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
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

  const getButtonStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      height: ButtonHeight[size],
      paddingHorizontal: sizeConfig[size].paddingHorizontal,
      borderRadius: rounded ? BorderRadius.full : sizeConfig[size].borderRadius,
    };

    if (fullWidth) {
      baseStyle.width = '100%';
    }

    const variantStyles: Record<ButtonVariant, ViewStyle> = {
      primary: {
        backgroundColor: Colors.primary,
        ...Shadow.primary,
      },
      secondary: {
        backgroundColor: Colors.secondary,
        ...Shadow.success,
      },
      outline: {
        backgroundColor: 'transparent',
        borderWidth: 1.5,
        borderColor: Colors.primary,
      },
      ghost: {
        backgroundColor: 'transparent',
      },
      danger: {
        backgroundColor: Colors.error,
        ...Shadow.error,
      },
      success: {
        backgroundColor: Colors.success,
        ...Shadow.success,
      },
    };

    return { ...baseStyle, ...variantStyles[variant] };
  };

  const getTextStyle = (): TextStyle => {
    const baseTextStyle: TextStyle = {
      fontSize: sizeConfig[size].fontSize,
      fontWeight: FontWeight.semibold,
      letterSpacing: 0.3,
    };

    const textColors: Record<ButtonVariant, string> = {
      primary: Colors.white,
      secondary: Colors.white,
      outline: Colors.primary,
      ghost: Colors.primary,
      danger: Colors.white,
      success: Colors.white,
    };

    return { ...baseTextStyle, color: textColors[variant] };
  };

  const getLoaderColor = (): string => {
    return variant === 'outline' || variant === 'ghost'
      ? Colors.primary
      : Colors.white;
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <TouchableOpacity
        style={[
          styles.base,
          getButtonStyle(),
          disabled && styles.disabled,
          style,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={0.9}
      >
        {loading ? (
          <ActivityIndicator color={getLoaderColor()} size="small" />
        ) : (
          <View style={styles.content}>
            {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}
            <Text style={[getTextStyle(), textStyle]}>{title}</Text>
            {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const sizeConfig = {
  xs: {
    paddingHorizontal: Spacing.md,
    fontSize: FontSize.footnote,
    borderRadius: BorderRadius.sm,
    iconSize: IconSize.sm,
  },
  sm: {
    paddingHorizontal: Spacing.lg,
    fontSize: FontSize.subhead,
    borderRadius: BorderRadius.sm,
    iconSize: IconSize.md,
  },
  md: {
    paddingHorizontal: Spacing.xl,
    fontSize: FontSize.body,
    borderRadius: BorderRadius.md,
    iconSize: IconSize.md,
  },
  lg: {
    paddingHorizontal: Spacing.xxl,
    fontSize: FontSize.headline,
    borderRadius: BorderRadius.md,
    iconSize: IconSize.lg,
  },
  xl: {
    paddingHorizontal: Spacing.xxxl,
    fontSize: FontSize.title3,
    borderRadius: BorderRadius.lg,
    iconSize: IconSize.xl,
  },
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  leftIcon: {
    marginRight: Spacing.sm,
  },
  rightIcon: {
    marginLeft: Spacing.sm,
  },
});
