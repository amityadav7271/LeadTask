import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Typography } from './Typography';
import { Colors, BorderRadius, Spacing, Shadow } from '../../constants/theme';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  color?: string;
  backgroundColor?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  style?: ViewStyle;
  animated?: boolean;
  delay?: number;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  color = Colors.primary,
  backgroundColor = Colors.surface,
  trend,
  style,
  animated = true,
  delay = 0,
}) => {
  // Validate required props
  if (!title || (value === undefined || value === null)) {
    console.warn('StatCard: title and value are required props');
    return null;
  }

  const scaleAnim = useRef(new Animated.Value(animated ? 0 : 1)).current;
  const fadeAnim = useRef(new Animated.Value(animated ? 0 : 1)).current;

  useEffect(() => {
    if (animated) {
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          delay,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          delay,
          duration: 400,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [animated, delay]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          backgroundColor,
          transform: [{ scale: scaleAnim }],
          opacity: fadeAnim,
        },
        style,
      ]}
    >
      <View style={styles.header}>
        {icon && (
          <View style={[styles.iconContainer, { backgroundColor: `${color}15` }]}>
            {icon}
          </View>
        )}
        <View style={styles.titleContainer}>
          <Typography variant="caption" color="secondary" weight="semibold">
            {title?.toUpperCase() || 'STAT'}
          </Typography>
          {trend && (
            <View style={styles.trendContainer}>
              <Typography
                variant="caption2"
                style={{
                  color: trend.isPositive ? Colors.success : Colors.error,
                }}
                weight="bold"
              >
                {trend.isPositive ? '+' : ''}{trend.value}%
              </Typography>
            </View>
          )}
        </View>
      </View>

      <View style={styles.valueContainer}>
        <Typography
          variant="title1"
          weight="extrabold"
          style={{ color }}
        >
          {value ?? '0'}
        </Typography>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    ...Shadow.sm,
    minHeight: 100,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: Spacing.sm,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleContainer: {
    flex: 1,
    marginLeft: Spacing.sm,
  },
  trendContainer: {
    marginTop: Spacing.xxs,
  },
  valueContainer: {
    alignItems: 'flex-start',
  },
});