import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { Typography } from '../common/Typography';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';

interface SectionProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  spacing?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'card' | 'inset';
}

export const Section: React.FC<SectionProps> = ({
  children,
  title,
  subtitle,
  style,
  contentStyle,
  spacing = 'lg',
  variant = 'default',
}) => {
  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'card':
        return {
          backgroundColor: Colors.surface,
          borderRadius: BorderRadius.xl,
          padding: Spacing.lg,
        };
      case 'inset':
        return {
          backgroundColor: Colors.surfaceVariant,
          borderRadius: BorderRadius.lg,
          padding: Spacing.md,
        };
      default:
        return {};
    }
  };

  const getSpacing = () => {
    const spacingMap = {
      none: 0,
      sm: Spacing.sm,
      md: Spacing.md,
      lg: Spacing.lg,
      xl: Spacing.xl,
    };
    return spacingMap[spacing];
  };

  return (
    <View style={[styles.container, { marginBottom: getSpacing() }, getVariantStyle(), style]}>
      {(title || subtitle) && (
        <View style={styles.header}>
          {title && (
            <Typography variant="title3" weight="bold" style={styles.title}>
              {title}
            </Typography>
          )}
          {subtitle && (
            <Typography variant="body" color="secondary" style={styles.subtitle}>
              {subtitle}
            </Typography>
          )}
        </View>
      )}
      <View style={[styles.content, contentStyle]}>
        {children}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Base container styles
  },
  header: {
    marginBottom: Spacing.lg,
  },
  title: {
    marginBottom: Spacing.xs,
  },
  subtitle: {
    // Subtitle styles handled by Typography
  },
  content: {
    // Content container
  },
});