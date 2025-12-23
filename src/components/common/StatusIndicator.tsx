import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ViewStyle, Animated } from 'react-native';
import { Typography } from './Typography';
import { Colors, BorderRadius, Spacing } from '../../constants/theme';

type StatusType = 'online' | 'offline' | 'away' | 'busy' | 'idle';

interface StatusIndicatorProps {
  status: StatusType;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  animated?: boolean;
  style?: ViewStyle;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  size = 'md',
  showLabel = false,
  animated = true,
  style,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (animated && (status === 'online' || status === 'busy')) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [status, animated]);

  const getStatusColor = (): string => {
    const colorMap: Record<StatusType, string> = {
      online: Colors.success,
      offline: Colors.gray400,
      away: Colors.warning,
      busy: Colors.error,
      idle: Colors.info,
    };
    return colorMap[status];
  };

  const getStatusLabel = (): string => {
    if (label) return label;
    const labelMap: Record<StatusType, string> = {
      online: 'Online',
      offline: 'Offline',
      away: 'Away',
      busy: 'Busy',
      idle: 'Idle',
    };
    return labelMap[status];
  };

  const getSizeStyle = () => {
    const sizeMap = {
      sm: { width: 8, height: 8 },
      md: { width: 12, height: 12 },
      lg: { width: 16, height: 16 },
    };
    return sizeMap[size];
  };

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[
          styles.indicator,
          getSizeStyle(),
          {
            backgroundColor: getStatusColor(),
            transform: animated ? [{ scale: pulseAnim }] : [],
          },
        ]}
      />
      {showLabel && (
        <Typography variant="caption" color="secondary" style={styles.label}>
          {getStatusLabel()}
        </Typography>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  indicator: {
    borderRadius: BorderRadius.full,
  },
  label: {
    // Label styles handled by Typography
  },
});