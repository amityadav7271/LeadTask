import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Typography } from './Typography';
import { IconButton } from './IconButton';
import { Colors, Spacing, Shadow } from '../../constants/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  leftAction?: {
    icon: React.ReactNode;
    onPress: () => void;
  };
  rightAction?: {
    icon: React.ReactNode;
    onPress: () => void;
  };
  style?: ViewStyle;
  transparent?: boolean;
  elevated?: boolean;
}

export const ScreenHeader: React.FC<ScreenHeaderProps> = ({
  title,
  subtitle,
  leftAction,
  rightAction,
  style,
  transparent = false,
  elevated = false,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.header,
        {
          paddingTop: insets.top + Spacing.md,
          backgroundColor: transparent ? 'transparent' : Colors.surface,
        },
        elevated && Shadow.sm,
        style,
      ]}
    >
      <View style={styles.content}>
        <View style={styles.leftSection}>
          {leftAction && (
            <IconButton
              variant="ghost"
              size="md"
              onPress={leftAction.onPress}
              style={styles.actionButton}
            >
              {leftAction.icon}
            </IconButton>
          )}
        </View>

        <View style={styles.centerSection}>
          <Typography
            variant="headline"
            weight="semibold"
            align="center"
            numberOfLines={1}
          >
            {title}
          </Typography>
          {subtitle && (
            <Typography
              variant="caption"
              color="secondary"
              align="center"
              numberOfLines={1}
              style={styles.subtitle}
            >
              {subtitle}
            </Typography>
          )}
        </View>

        <View style={styles.rightSection}>
          {rightAction && (
            <IconButton
              variant="ghost"
              size="md"
              onPress={rightAction.onPress}
              style={styles.actionButton}
            >
              {rightAction.icon}
            </IconButton>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  leftSection: {
    width: 44,
    alignItems: 'flex-start',
  },
  centerSection: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  rightSection: {
    width: 44,
    alignItems: 'flex-end',
  },
  actionButton: {
    backgroundColor: Colors.surfaceVariant,
  },
  subtitle: {
    marginTop: Spacing.xxs,
  },
});