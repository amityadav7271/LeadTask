import React, { useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { Lead } from '../../types';
import {
  Colors,
  BorderRadius,
  FontSize,
  FontWeight,
  Spacing,
  Shadow,
  LetterSpacing,
} from '../../constants/theme';

const { width: screenWidth } = Dimensions.get('window');

interface LeadCardProps {
  lead: Lead;
  onPress?: () => void;
  showDistance?: boolean;
  highlighted?: boolean;
  isBestMatch?: boolean;
  compact?: boolean;
}

export const LeadCard: React.FC<LeadCardProps> = ({
  lead,
  onPress,
  showDistance = false,
  highlighted = false,
  isBestMatch = false,
  compact = false,
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;

  const handlePressIn = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }),
      Animated.timing(glowAnim, {
        toValue: 1,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
        speed: 50,
        bounciness: 4,
      }),
      Animated.timing(glowAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getScoreColor = (score: number): string => {
    if (score >= 80) return Colors.success;
    if (score >= 60) return Colors.warning;
    return Colors.error;
  };

  const getScoreBgColor = (score: number): string => {
    if (score >= 80) return Colors.successLight;
    if (score >= 60) return Colors.warningLight;
    return Colors.errorLight;
  };

  const getScoreLabel = (score: number): string => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Fair';
  };

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <Animated.View 
      style={[
        { transform: [{ scale: scaleAnim }] },
        styles.cardWrapper,
      ]}
    >
      <TouchableOpacity
        style={[
          styles.container,
          highlighted && styles.highlighted,
          isBestMatch && styles.bestMatch,
          compact && styles.containerCompact,
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.95}
        disabled={!onPress}
      >
        {/* Animated Glow Effect */}
        <Animated.View 
          style={[
            styles.glowEffect,
            {
              opacity: glowAnim,
              transform: [
                { scale: glowAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1.1],
                })},
              ],
            },
          ]}
        />

        {isBestMatch && (
          <View style={styles.bestMatchBadge}>
            <Icon name="star" size={12} color={Colors.white} />
            <Text style={styles.bestMatchText}>Best Match</Text>
          </View>
        )}

        <View style={styles.header}>
          <View
            style={[
              styles.avatar,
              isBestMatch && styles.avatarBestMatch,
            ]}
          >
            <Text style={styles.avatarText}>{getInitials(lead.name)}</Text>
            <View style={styles.avatarGlow} />
          </View>

          <View style={styles.info}>
            <Text style={styles.name} numberOfLines={1}>
              {lead.name}
            </Text>
            <View style={styles.locationRow}>
              <View style={styles.locationIconContainer}>
                <Icon
                  name="location"
                  size={14}
                  color={Colors.primary}
                />
              </View>
              <Text style={styles.location} numberOfLines={1}>
                {lead.location}
              </Text>
            </View>
          </View>

          <View style={styles.scoreContainer}>
            <View
              style={[
                styles.scoreBadge,
                { backgroundColor: getScoreBgColor(lead.matchScore) },
              ]}
            >
              <Text
                style={[
                  styles.scoreText,
                  { color: getScoreColor(lead.matchScore) },
                ]}
              >
                {lead.matchScore}%
              </Text>
            </View>
            <Text
              style={[
                styles.scoreLabel,
                { color: getScoreColor(lead.matchScore) },
              ]}
            >
              {getScoreLabel(lead.matchScore)}
            </Text>
          </View>
        </View>

        {!compact && (showDistance || lead.phone) && (
          <View style={styles.metaRow}>
            {showDistance && lead.distance !== undefined && (
              <View style={styles.metaItem}>
                <View style={styles.metaIconContainer}>
                  <Icon
                    name="navigate"
                    size={16}
                    color={Colors.info}
                  />
                </View>
                <Text style={styles.metaText}>
                  {lead.distance.toFixed(1)} km
                </Text>
              </View>
            )}

            {lead.phone && (
              <View style={styles.metaItem}>
                <View style={styles.metaIconContainer}>
                  <Icon name="call" size={16} color={Colors.success} />
                </View>
                <Text style={styles.metaText} numberOfLines={1}>
                  {lead.phone}
                </Text>
              </View>
            )}
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardWrapper: {
    marginBottom: Spacing.md,
  },
  container: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    ...Shadow.lg,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  containerCompact: {
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
  },
  highlighted: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
    borderWidth: 2,
    ...Shadow.primary,
  },
  bestMatch: {
    backgroundColor: Colors.successLight,
    borderColor: Colors.success,
    borderWidth: 2,
    ...Shadow.success,
  },
  glowEffect: {
    position: 'absolute',
    top: -6,
    left: -6,
    right: -6,
    bottom: -6,
    borderRadius: BorderRadius.xxxl,
    backgroundColor: Colors.primary,
    opacity: 0.06,
  },
  bestMatchBadge: {
    position: 'absolute',
    top: -12,
    right: Spacing.lg,
    backgroundColor: Colors.success,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    ...Shadow.success,
    zIndex: 10,
    borderWidth: 3,
    borderColor: Colors.white,
  },
  bestMatchText: {
    fontSize: FontSize.caption,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: BorderRadius.xxl,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.xl,
    ...Shadow.primary,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 4,
    borderColor: Colors.white,
  },
  avatarBestMatch: {
    backgroundColor: Colors.success,
    ...Shadow.success,
  },
  avatarGlow: {
    position: 'absolute',
    top: -8,
    left: -8,
    right: -8,
    bottom: -8,
    borderRadius: BorderRadius.xxxl,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  avatarText: {
    fontSize: FontSize.title1,
    fontWeight: FontWeight.extrabold,
    color: Colors.white,
    letterSpacing: 0.5,
    zIndex: 1,
  },
  info: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  name: {
    fontSize: FontSize.title1,
    fontWeight: FontWeight.bold,
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
    letterSpacing: LetterSpacing.tight,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  locationIconContainer: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  location: {
    fontSize: FontSize.subhead,
    color: Colors.textSecondary,
    flex: 1,
    fontWeight: FontWeight.semibold,
  },
  scoreContainer: {
    alignItems: 'center',
  },
  scoreBadge: {
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.xl,
    minWidth: 80,
    alignItems: 'center',
    ...Shadow.lg,
    borderWidth: 3,
    borderColor: Colors.white,
    position: 'relative',
    overflow: 'hidden',
  },
  scoreText: {
    fontSize: FontSize.title1,
    fontWeight: FontWeight.extrabold,
    letterSpacing: LetterSpacing.tight,
  },
  scoreLabel: {
    fontSize: FontSize.caption,
    fontWeight: FontWeight.bold,
    marginTop: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xl,
    paddingTop: Spacing.xl,
    borderTopWidth: 2,
    borderTopColor: Colors.divider,
    gap: Spacing.lg,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
    backgroundColor: Colors.surfaceVariant,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.xl,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  metaIconContainer: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  metaText: {
    fontSize: FontSize.subhead,
    color: Colors.textPrimary,
    fontWeight: FontWeight.bold,
    flex: 1,
  },
  arrowContainer: {
    position: 'absolute',
    right: Spacing.lg,
    top: '50%',
    marginTop: -16,
  },
  arrowBackground: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
});
