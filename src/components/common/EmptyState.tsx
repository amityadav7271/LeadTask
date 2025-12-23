import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Typography } from './Typography';
import { Button } from './Button';
import { Colors, BorderRadius, Spacing, Shadow } from '../../constants/theme';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    title: string;
    onPress: () => void;
    variant?: 'primary' | 'secondary' | 'outline';
  };
  style?: ViewStyle;
  animated?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
  style,
  animated = true,
}) => {
  const fadeAnim = useRef(new Animated.Value(animated ? 0 : 1)).current;
  const slideAnim = useRef(new Animated.Value(animated ? 30 : 0)).current;

  useEffect(() => {
    if (animated) {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 600,
          useNativeDriver: true,
        }),
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 50,
          friction: 8,
        }),
      ]).start();
    }
  }, [animated]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
        style,
      ]}
    >
      {icon && (
        <View style={styles.iconContainer}>
          <View style={styles.iconBackground}>
            {icon}
          </View>
          <View style={styles.iconDecoration} />
        </View>
      )}

      <View style={styles.textContainer}>
        <Typography
          variant="title2"
          weight="bold"
          align="center"
          style={styles.title}
        >
          {title}
        </Typography>

        {description && (
          <Typography
            variant="body"
            color="secondary"
            align="center"
            style={styles.description}
          >
            {description}
          </Typography>
        )}
      </View>

      {action && (
        <View style={styles.actionContainer}>
          <Button
            title={action.title}
            variant={action.variant || 'primary'}
            onPress={action.onPress}
            size="md"
          />
        </View>
      )}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: Spacing.xxxxl,
    paddingHorizontal: Spacing.xl,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: Spacing.xl,
  },
  iconBackground: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  iconDecoration: {
    position: 'absolute',
    top: -10,
    right: -10,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    opacity: 0.2,
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: Spacing.xl,
  },
  title: {
    marginBottom: Spacing.sm,
  },
  description: {
    lineHeight: 22,
    maxWidth: 280,
  },
  actionContainer: {
    alignItems: 'center',
  },
});