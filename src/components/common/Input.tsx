import React, { useState, useRef } from 'react';
import {
  View,
  TextInput,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  TextInputProps,
  Animated,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import {
  Colors,
  BorderRadius,
  FontSize,
  FontWeight,
  Spacing,
  Shadow,
  InputHeight,
} from '../../constants/theme';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
  inputStyle?: TextStyle;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  confidence?: number;
  showClear?: boolean;
  onClear?: () => void;
  variant?: 'default' | 'filled' | 'outlined';
  size?: 'sm' | 'md' | 'lg';
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  hint,
  containerStyle,
  inputStyle,
  leftIcon,
  rightIcon,
  confidence,
  showClear = false,
  onClear,
  variant = 'outlined',
  size = 'md',
  value,
  onFocus,
  onBlur,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const focusAnim = useRef(new Animated.Value(0)).current;

  const handleFocus = (e: any) => {
    setIsFocused(true);
    Animated.timing(focusAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: false,
    }).start();
    onFocus?.(e);
  };

  const handleBlur = (e: any) => {
    setIsFocused(false);
    Animated.timing(focusAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
    onBlur?.(e);
  };

  const getConfidenceColor = (score: number): string => {
    if (score >= 80) return Colors.success;
    if (score >= 60) return Colors.warning;
    return Colors.error;
  };

  const getConfidenceLabel = (score: number): string => {
    if (score >= 80) return 'High';
    if (score >= 60) return 'Medium';
    return 'Low';
  };

  const borderColor = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [error ? Colors.error : Colors.border, error ? Colors.error : Colors.primary],
  });

  const getContainerStyle = (): ViewStyle => {
    const baseStyle: ViewStyle = {
      height: InputHeight[size],
      borderRadius: BorderRadius.md,
    };

    switch (variant) {
      case 'filled':
        return {
          ...baseStyle,
          backgroundColor: Colors.surfaceVariant,
          borderWidth: 0,
        };
      case 'outlined':
      default:
        return {
          ...baseStyle,
          backgroundColor: Colors.surface,
          borderWidth: 1.5,
        };
    }
  };

  return (
    <View style={[styles.container, containerStyle]}>
      {(label || confidence !== undefined) && (
        <View style={styles.labelRow}>
          {label && (
            <Text style={[styles.label, isFocused && styles.labelFocused]}>
              {label}
            </Text>
          )}
          {confidence !== undefined && (
            <View
              style={[
                styles.confidenceBadge,
                { backgroundColor: `${getConfidenceColor(confidence)}15` },
              ]}
            >
              <View
                style={[
                  styles.confidenceDot,
                  { backgroundColor: getConfidenceColor(confidence) },
                ]}
              />
              <Text
                style={[
                  styles.confidenceText,
                  { color: getConfidenceColor(confidence) },
                ]}
              >
                {confidence}% {getConfidenceLabel(confidence)}
              </Text>
            </View>
          )}
        </View>
      )}

      <Animated.View
        style={[
          styles.inputContainer,
          getContainerStyle(),
          { borderColor },
          isFocused && styles.inputFocused,
          error && styles.inputError,
          props.editable === false && styles.inputDisabled,
        ]}
      >
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        <TextInput
          style={[
            styles.input,
            { fontSize: sizeConfig[size].fontSize },
            leftIcon ? styles.inputWithLeftIcon : undefined,
            (rightIcon || showClear) ? styles.inputWithRightIcon : undefined,
            inputStyle,
          ]}
          placeholderTextColor={Colors.textTertiary}
          value={value}
          onFocus={handleFocus}
          onBlur={handleBlur}
          {...props}
        />

        {showClear && value && value.length > 0 && (
          <TouchableOpacity
            onPress={onClear}
            style={styles.clearButton}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon name="close-circle" size={18} color={Colors.textTertiary} />
          </TouchableOpacity>
        )}

        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </Animated.View>

      {(error || hint) && (
        <View style={styles.helperRow}>
          {error ? (
            <View style={styles.errorContainer}>
              <Icon name="alert-circle" size={14} color={Colors.error} />
              <Text style={styles.error}>{error}</Text>
            </View>
          ) : hint ? (
            <Text style={styles.hint}>{hint}</Text>
          ) : null}
        </View>
      )}
    </View>
  );
};

const sizeConfig = {
  sm: { fontSize: FontSize.subhead, iconSize: 16 },
  md: { fontSize: FontSize.body, iconSize: 20 },
  lg: { fontSize: FontSize.headline, iconSize: 24 },
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.lg,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  label: {
    fontSize: FontSize.subhead,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
    letterSpacing: 0.2,
  },
  labelFocused: {
    color: Colors.primary,
  },
  confidenceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  confidenceDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  confidenceText: {
    fontSize: FontSize.caption,
    fontWeight: FontWeight.semibold,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
  },
  inputFocused: {
    ...Shadow.sm,
  },
  inputError: {
    borderColor: Colors.error,
    backgroundColor: Colors.errorLight,
  },
  inputDisabled: {
    backgroundColor: Colors.surfaceVariant,
    opacity: 0.7,
  },
  input: {
    flex: 1,
    color: Colors.textPrimary,
    fontWeight: FontWeight.regular,
    paddingVertical: 0,
  },
  inputWithLeftIcon: {
    paddingLeft: Spacing.sm,
  },
  inputWithRightIcon: {
    paddingRight: Spacing.sm,
  },
  leftIcon: {
    marginRight: Spacing.xs,
  },
  rightIcon: {
    marginLeft: Spacing.xs,
  },
  clearButton: {
    padding: Spacing.xs,
  },
  helperRow: {
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.xxs,
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  error: {
    fontSize: FontSize.footnote,
    color: Colors.error,
    fontWeight: FontWeight.medium,
  },
  hint: {
    fontSize: FontSize.footnote,
    color: Colors.textTertiary,
  },
});
