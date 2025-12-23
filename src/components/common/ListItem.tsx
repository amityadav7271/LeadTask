import React, { useRef } from 'react';
import { TouchableOpacity, View, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Typography } from './Typography';
import { Colors, BorderRadius, Spacing, Shadow } from '../../constants/theme';

interface ListItemProps {
  title: string;
  subtitle?: string;
  description?: string;
  leftElement?: React.ReactNode;
  rightElement?: React.ReactNode;
  onPress?: () => void;
  style?: ViewStyle;
  variant?: 'default' | 'card' | 'minimal';
  disabled?: boolean;
}

export const ListItem: React.FC<ListItemProps> = ({
  title,
  subtitle,
  description,
  leftElement,
  rightElement,
  onPress,
  style,
  variant = 'default',
  disabled = false,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (onPress && !disabled) {
      Animated.spring(scaleAnim, {
        toValue: 0.98,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }).start();
    }
  };

  const handlePressOut = () => {
    if (onPress && !disabled) {
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }).start();
    }
  };

  const getVariantStyle = (): ViewStyle => {
    const variantStyles: Record<string, ViewStyle> = {
      default: {
        backgroundColor: 'transparent',
        paddingVertical: Spacing.md,
        paddingHorizontal: Spacing.lg,
      },
      card: {
        backgroundColor: Colors.surface,
        borderRadius: BorderRadius.lg,
        padding: Spacing.lg,
        marginBottom: Spacing.sm,
        ...Shadow.sm,
      },
      minimal: {
        backgroundColor: 'transparent',
        paddingVertical: Spacing.sm,
        paddingHorizontal: 0,
      },
    };

    return variantStyles[variant];
  };

  const content = (
    <View style={[styles.container, getVariantStyle(), style]}>
      {leftElement && (
        <View style={styles.leftElement}>
          {leftElement}
        </View>
      )}

      <View style={styles.content}>
        <Typography
          variant="body"
          weight="semibold"
          numberOfLines={1}
          style={[disabled && styles.disabledText]}
        >
          {title}
        </Typography>
        
        {subtitle && (
          <Typography
            variant="subhead"
            color="secondary"
            numberOfLines={1}
            style={[styles.subtitle, disabled && styles.disabledText]}
          >
            {subtitle}
          </Typography>
        )}
        
        {description && (
          <Typography
            variant="footnote"
            color="tertiary"
            numberOfLines={2}
            style={[styles.description, disabled && styles.disabledText]}
          >
            {description}
          </Typography>
        )}
      </View>

      {rightElement && (
        <View style={styles.rightElement}>
          {rightElement}
        </View>
      )}
    </View>
  );

  if (onPress && !disabled) {
    return (
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <TouchableOpacity
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={0.95}
          disabled={disabled}
        >
          {content}
        </TouchableOpacity>
      </Animated.View>
    );
  }

  return content;
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  leftElement: {
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
  },
  rightElement: {
    marginLeft: Spacing.md,
  },
  subtitle: {
    marginTop: Spacing.xxs,
  },
  description: {
    marginTop: Spacing.xs,
  },
  disabledText: {
    opacity: 0.5,
  },
});