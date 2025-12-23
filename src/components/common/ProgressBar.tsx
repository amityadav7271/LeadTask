import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Typography } from './Typography';
import { Colors, BorderRadius, Spacing } from '../../constants/theme';

interface ProgressBarProps {
  progress: number; // 0-100
  style?: ViewStyle;
  height?: number;
  showLabel?: boolean;
  label?: string;
  color?: string;
  backgroundColor?: string;
  animated?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  progress,
  style,
  height = 8,
  showLabel = false,
  label,
  color = Colors.primary,
  backgroundColor = Colors.gray200,
  animated = true,
}) => {
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (animated) {
      Animated.timing(progressAnim, {
        toValue: progress,
        duration: 500,
        useNativeDriver: false,
      }).start();
    } else {
      progressAnim.setValue(progress);
    }
  }, [progress, animated]);

  const progressWidth = animated
    ? progressAnim.interpolate({
        inputRange: [0, 100],
        outputRange: ['0%', '100%'],
        extrapolate: 'clamp',
      })
    : `${Math.max(0, Math.min(100, progress))}%`;

  return (
    <View style={[styles.container, style]}>
      {showLabel && (
        <View style={styles.labelContainer}>
          <Typography variant="caption" color="secondary">
            {label || `${Math.round(progress)}%`}
          </Typography>
        </View>
      )}
      <View
        style={[
          styles.track,
          {
            height,
            backgroundColor,
            borderRadius: height / 2,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.progress,
            {
              width: progressWidth,
              height,
              backgroundColor: color,
              borderRadius: height / 2,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  labelContainer: {
    marginBottom: Spacing.xs,
  },
  track: {
    overflow: 'hidden',
  },
  progress: {
    // Progress bar styles handled by props
  },
});