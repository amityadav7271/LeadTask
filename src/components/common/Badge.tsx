import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Typography } from './Typography';
import { Colors, BorderRadius, Spacing, Shadow } from '../../constants/theme';

type BadgeVariant = 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' | 'neutral';
type BadgeSize = 'sm' | 'md' | 'lg';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  size?: BadgeSize;
  outlined?: boolean;
  rounded?: boolean;
  style?: ViewStyle;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  outlined = false,
  rounded = false,
  style,
  icon,
}) => {
  // Handle undefined or null children
  if (!children && children !== 0) {
    return null;
  }
  const getVariantStyle = (): ViewStyle => {
    const variantStyles: Record<BadgeVariant, ViewStyle> = {
      primary: {
        backgroundColor: outlined ? 'transparent' : Colors.primary,
        borderColor: Colors.primary,
      },
      secondary: {
        backgroundColor: outlined ? 'transparent' : Colors.secondary,
        borderColor: Colors.secondary,
      },
      success: {
        backgroundColor: outlined ? 'transparent' : Colors.success,
        borderColor: Colors.success,
      },
      warning: {
        backgroundColor: outlined ? 'transparent' : Colors.warning,
        borderColor: Colors.warning,
      },
      error: {
        backgroundColor: outlined ? 'transparent' : Colors.error,
        borderColor: Colors.error,
      },
      info: {
        backgroundColor: outlined ? 'transparent' : Colors.info,
        borderColor: Colors.info,
      },
      neutral: {
        backgroundColor: outlined ? 'transparent' : Colors.gray200,
        borderColor: Colors.gray300,
      },
    };

    return variantStyles[variant];
  };

  const getSizeStyle = (): ViewStyle => {
    const sizeStyles: Record<BadgeSize, ViewStyle> = {
      sm: {
        paddingHorizontal: Spacing.sm,
        paddingVertical: Spacing.xs,
        borderRadius: rounded ? BorderRadius.full : BorderRadius.xs,
      },
      md: {
        paddingHorizontal: Spacing.md,
        paddingVertical: Spacing.sm,
        borderRadius: rounded ? BorderRadius.full : BorderRadius.sm,
      },
      lg: {
        paddingHorizontal: Spacing.lg,
        paddingVertical: Spacing.md,
        borderRadius: rounded ? BorderRadius.full : BorderRadius.md,
      },
    };

    return sizeStyles[size];
  };

  const getTextColor = () => {
    if (outlined) {
      const colorMap: Record<BadgeVariant, string> = {
        primary: Colors.primary,
        secondary: Colors.secondary,
        success: Colors.success,
        warning: Colors.warning,
        error: Colors.error,
        info: Colors.info,
        neutral: Colors.textPrimary,
      };
      return colorMap[variant];
    }
    
    return variant === 'neutral' ? Colors.textPrimary : Colors.white;
  };

  const getTextVariant = () => {
    const variantMap: Record<BadgeSize, any> = {
      sm: 'caption2',
      md: 'caption',
      lg: 'footnote',
    };
    return variantMap[size];
  };

  return (
    <View
      style={[
        styles.badge,
        getVariantStyle(),
        getSizeStyle(),
        outlined && styles.outlined,
        !outlined && variant !== 'neutral' && Shadow.sm,
        style,
      ]}
    >
      <View style={styles.content}>
        {icon && <View style={styles.icon}>{icon}</View>}
        <Typography
          variant={getTextVariant()}
          weight="semibold"
          style={{ color: getTextColor() }}
        >
          {children}
        </Typography>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
  },
  outlined: {
    borderWidth: 1.5,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  icon: {
    // Icon container
  },
});