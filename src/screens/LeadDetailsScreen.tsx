import React, { useRef, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  StatusBar,
  Animated,
  Dimensions,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { RouteProp, useRoute, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';

import { 
  Card, 
  Button, 
  Typography, 
  Badge, 
  IconButton, 
  ScreenHeader, 
  ListItem,
  Spacer,
  ProgressBar,
  StatusIndicator
} from '../components/common';
import { 
  Screen,
  Container, 
  Stack, 
  Section
} from '../components/layout';
import { RootStackParamList } from '../navigation/types';
import {
  Colors,
  Spacing,
  FontSize,
  FontWeight,
  BorderRadius,
  Shadow,
} from '../constants/theme';

const { width, height } = Dimensions.get('window');

type LeadDetailsRouteProp = RouteProp<RootStackParamList, 'LeadDetails'>;

export const LeadDetailsScreen: React.FC = () => {
  const route = useRoute<LeadDetailsRouteProp>();
  const navigation = useNavigation();
  const { lead } = route.params;

  // Animation refs
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 8,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  const getScoreColor = (score: number): string => {
    if (score >= 90) return Colors.success;
    if (score >= 80) return Colors.secondary;
    if (score >= 60) return Colors.warning;
    return Colors.error;
  };

  const getScoreLabel = (score: number): string => {
    if (score >= 90) return 'Excellent Match';
    if (score >= 80) return 'Great Match';
    if (score >= 60) return 'Good Match';
    return 'Fair Match';
  };

  const handleCall = async () => {
    if (!lead.phone) {
      Alert.alert('No Phone Number', 'This lead doesn\'t have a phone number available.');
      return;
    }
    
    setIsLoading(true);
    try {
      await Linking.openURL(`tel:${lead.phone}`);
    } catch (error) {
      Alert.alert('Error', 'Unable to make phone call');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEmail = async () => {
    if (!lead.email) {
      Alert.alert('No Email Address', 'This lead doesn\'t have an email address available.');
      return;
    }
    
    setIsLoading(true);
    try {
      await Linking.openURL(`mailto:${lead.email}`);
    } catch (error) {
      Alert.alert('Error', 'Unable to open email client');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDirections = async () => {
    setIsLoading(true);
    try {
      const url = Platform.OS === 'ios' 
        ? `maps:0,0?q=${lead.latitude},${lead.longitude}`
        : `geo:0,0?q=${lead.latitude},${lead.longitude}`;
      await Linking.openURL(url);
    } catch (error) {
      // Fallback to Google Maps web
      const webUrl = `https://www.google.com/maps/search/?api=1&query=${lead.latitude},${lead.longitude}`;
      await Linking.openURL(webUrl);
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = () => {
    Alert.alert('Share Lead', 'Share functionality would be implemented here');
  };

  return (
    <Screen backgroundColor={Colors.background}>
      <ScreenHeader
        title="Lead Details"
        leftAction={{
          icon: <Icon name="chevron-back" size={24} color={Colors.textPrimary} />,
          onPress: () => navigation.goBack(),
        }}
        rightAction={{
          icon: <Icon name="share-outline" size={22} color={Colors.textPrimary} />,
          onPress: handleShare,
        }}
        elevated
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <Animated.View
          style={[
            styles.animatedContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
            },
          ]}
        >
          <Stack spacing="lg">
            {/* Hero Profile Section */}
            <Section variant="card" spacing="lg">
              <Stack spacing="lg">
                <Stack direction="horizontal" spacing="lg" align="flex-start">
                  <View style={styles.avatarSection}>
                    <View style={[styles.avatar, { backgroundColor: getScoreColor(lead.matchScore) }]}>
                      <Typography variant="title2" weight="extrabold" color="inverse">
                        {lead.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                      </Typography>
                    </View>
                    <Badge
                      variant={lead.matchScore >= 80 ? 'success' : lead.matchScore >= 60 ? 'warning' : 'error'}
                      size="sm"
                      rounded
                      style={styles.scoreBadge}
                      icon={<Icon name="star" size={12} color={Colors.white} />}
                    >
                      {lead.matchScore}%
                    </Badge>
                  </View>

                  <Stack style={{ flex: 1 }}>
                    <Typography variant="title1" weight="bold" style={styles.leadName}>
                      {lead.name}
                    </Typography>
                    <Badge
                      variant={lead.matchScore >= 80 ? 'success' : lead.matchScore >= 60 ? 'warning' : 'error'}
                      size="md"
                      outlined
                      rounded
                    >
                      {getScoreLabel(lead.matchScore)}
                    </Badge>
                    
                    <Spacer size="md" />
                    
                    <Stack spacing="xs">
                      <Stack direction="horizontal" spacing="xs" align="center">
                        <Icon name="location" size={16} color={Colors.textSecondary} />
                        <Typography variant="body" color="secondary" numberOfLines={2}>
                          {lead.location}
                        </Typography>
                      </Stack>

                      {lead.distance !== undefined && (
                        <Stack direction="horizontal" spacing="xs" align="center">
                          <Icon name="navigate" size={14} color={Colors.secondary} />
                          <Typography variant="footnote" color="secondary">
                            {lead.distance.toFixed(1)} km away
                          </Typography>
                        </Stack>
                      )}
                    </Stack>
                  </Stack>
                </Stack>

                {/* Quick Actions Grid */}
                <View style={styles.quickActionsGrid}>
                  <TouchableOpacity
                    style={[styles.quickAction, !lead.phone && styles.quickActionDisabled]}
                    onPress={handleCall}
                    disabled={!lead.phone || isLoading}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: Colors.successLight }]}>
                      <Icon name="call" size={20} color={Colors.success} />
                    </View>
                    <Typography variant="caption" color="secondary" weight="semibold">
                      Call
                    </Typography>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.quickAction, !lead.email && styles.quickActionDisabled]}
                    onPress={handleEmail}
                    disabled={!lead.email || isLoading}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: Colors.primarySoft }]}>
                      <Icon name="mail" size={20} color={Colors.primary} />
                    </View>
                    <Typography variant="caption" color="secondary" weight="semibold">
                      Email
                    </Typography>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.quickAction}
                    onPress={handleDirections}
                    disabled={isLoading}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: Colors.secondarySoft }]}>
                      <Icon name="navigate" size={20} color={Colors.secondary} />
                    </View>
                    <Typography variant="caption" color="secondary" weight="semibold">
                      Directions
                    </Typography>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.quickAction}
                    onPress={handleShare}
                    disabled={isLoading}
                    activeOpacity={0.8}
                  >
                    <View style={[styles.quickActionIcon, { backgroundColor: Colors.infoLight }]}>
                      <Icon name="share-social" size={20} color={Colors.info} />
                    </View>
                    <Typography variant="caption" color="secondary" weight="semibold">
                      Share
                    </Typography>
                  </TouchableOpacity>
                </View>
              </Stack>
            </Section>

            {/* Match Score Analytics */}
            <Section variant="card" spacing="lg">
              <Stack spacing="lg">
                <Stack direction="horizontal" justify="space-between" align="flex-start">
                  <Stack style={{ flex: 1 }}>
                    <Typography variant="caption" color="secondary" weight="bold" style={styles.sectionLabel}>
                      MATCH SCORE ANALYSIS
                    </Typography>
                    <Spacer size="sm" />
                    <Stack direction="horizontal" spacing="md" align="center">
                      <Typography
                        variant="display"
                        weight="bold"
                        style={{ color: getScoreColor(lead.matchScore) }}
                      >
                        {lead.matchScore}%
                      </Typography>
                      <Badge
                        variant={lead.matchScore >= 80 ? 'success' : lead.matchScore >= 60 ? 'warning' : 'error'}
                        size="md"
                        rounded
                      >
                        {getScoreLabel(lead.matchScore)}
                      </Badge>
                    </Stack>
                  </Stack>
                  
                  <View style={[styles.scoreIconContainer, { backgroundColor: `${getScoreColor(lead.matchScore)}15` }]}>
                    <Icon name="analytics" size={28} color={getScoreColor(lead.matchScore)} />
                  </View>
                </Stack>

                <Stack spacing="md">
                  <ProgressBar 
                    progress={lead.matchScore} 
                    color={getScoreColor(lead.matchScore)}
                    height={12}
                    showLabel
                    label={`${lead.matchScore}% Match Score`}
                    animated
                  />
                  
                  <Stack direction="horizontal" justify="space-between">
                    <Typography variant="caption" color="tertiary">Poor Match</Typography>
                    <Typography variant="caption" color="tertiary">Perfect Match</Typography>
                  </Stack>
                </Stack>
              </Stack>
            </Section>

            {/* Contact Information */}
            <Section title="Contact Information" variant="card" spacing="lg">
              <Stack spacing="md">
                <ListItem
                  title="Phone Number"
                  subtitle={lead.phone || 'Not available'}
                  leftElement={
                    <View style={[styles.infoIcon, { backgroundColor: Colors.successLight }]}>
                      <Icon name="call" size={18} color={Colors.success} />
                    </View>
                  }
                  rightElement={lead.phone ? (
                    <IconButton
                      variant="ghost"
                      size="sm"
                      onPress={handleCall}
                    >
                      <Icon name="call-outline" size={16} color={Colors.success} />
                    </IconButton>
                  ) : undefined}
                  variant="minimal"
                />

                <ListItem
                  title="Email Address"
                  subtitle={lead.email || 'Not available'}
                  leftElement={
                    <View style={[styles.infoIcon, { backgroundColor: Colors.primarySoft }]}>
                      <Icon name="mail" size={18} color={Colors.primary} />
                    </View>
                  }
                  rightElement={lead.email ? (
                    <IconButton
                      variant="ghost"
                      size="sm"
                      onPress={handleEmail}
                    >
                      <Icon name="mail-outline" size={16} color={Colors.primary} />
                    </IconButton>
                  ) : undefined}
                  variant="minimal"
                />
              </Stack>
            </Section>

            {/* Location Details */}
            <Section title="Location Details" variant="card" spacing="lg">
              <Stack spacing="md">
                <ListItem
                  title="Address"
                  subtitle={lead.location}
                  leftElement={
                    <View style={[styles.infoIcon, { backgroundColor: Colors.secondarySoft }]}>
                      <Icon name="map" size={18} color={Colors.secondary} />
                    </View>
                  }
                  rightElement={
                    <IconButton
                      variant="ghost"
                      size="sm"
                      onPress={handleDirections}
                    >
                      <Icon name="navigate-outline" size={16} color={Colors.secondary} />
                    </IconButton>
                  }
                  variant="minimal"
                />

                <ListItem
                  title="Coordinates"
                  subtitle={`${lead.latitude.toFixed(4)}, ${lead.longitude.toFixed(4)}`}
                  leftElement={
                    <View style={[styles.infoIcon, { backgroundColor: Colors.secondarySoft }]}>
                      <Icon name="locate" size={18} color={Colors.secondary} />
                    </View>
                  }
                  variant="minimal"
                />

                {lead.distance !== undefined && (
                  <ListItem
                    title="Distance"
                    subtitle={`${lead.distance.toFixed(1)} km away`}
                    leftElement={
                      <View style={[styles.infoIcon, { backgroundColor: Colors.secondarySoft }]}>
                        <Icon name="speedometer" size={18} color={Colors.secondary} />
                      </View>
                    }
                    variant="minimal"
                  />
                )}
              </Stack>
            </Section>

            {/* Status & Timeline */}
            <Section title="Status & Timeline" variant="card" spacing="lg">
              <Stack spacing="lg">
                <Stack direction="horizontal" justify="space-between" align="center">
                  <Badge
                    variant={
                      lead.status === 'accepted' ? 'success' :
                      lead.status === 'declined' ? 'error' : 'warning'
                    }
                    size="lg"
                    rounded
                    icon={
                      <Icon
                        name={
                          lead.status === 'accepted' ? 'checkmark-circle' :
                          lead.status === 'declined' ? 'close-circle' : 'time'
                        }
                        size={16}
                        color={Colors.white}
                      />
                    }
                  >
                    {lead.status === 'accepted' ? 'Accepted' :
                     lead.status === 'declined' ? 'Declined' : 'Pending Review'}
                  </Badge>

                  <StatusIndicator 
                    status={lead.status === 'accepted' ? 'online' : lead.status === 'declined' ? 'offline' : 'away'} 
                    showLabel 
                    animated 
                  />
                </Stack>

                {lead.createdAt && (
                  <ListItem
                    title="Created Date"
                    subtitle={lead.createdAt}
                    leftElement={
                      <View style={[styles.infoIcon, { backgroundColor: Colors.infoLight }]}>
                        <Icon name="calendar-outline" size={18} color={Colors.info} />
                      </View>
                    }
                    variant="minimal"
                  />
                )}
              </Stack>
            </Section>

            {/* Action Buttons */}
            <Section variant="card" spacing="xl">
              <Stack spacing="lg">
                <Button
                  title="Call Lead Now"
                  variant="success"
                  size="lg"
                  fullWidth
                  leftIcon={<Icon name="call" size={20} color={Colors.white} />}
                  onPress={handleCall}
                  disabled={!lead.phone || isLoading}
                />
                
                <Stack direction="horizontal" spacing="md">
                  <Button
                    title="Send Email"
                    variant="outline"
                    size="md"
                    onPress={handleEmail}
                    leftIcon={<Icon name="mail" size={18} color={Colors.primary} />}
                    style={{ flex: 1 }}
                    disabled={!lead.email || isLoading}
                  />
                  <Button
                    title="Get Directions"
                    variant="secondary"
                    size="md"
                    onPress={handleDirections}
                    leftIcon={<Icon name="navigate" size={18} color={Colors.white} />}
                    style={{ flex: 1 }}
                    disabled={isLoading}
                  />
                </Stack>
              </Stack>
            </Section>
          </Stack>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
    paddingBottom: Spacing.section,
  },
  animatedContainer: {
    // Animation container
  },

  // Avatar Section
  avatarSection: {
    alignItems: 'center',
    position: 'relative',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.md,
  },
  scoreBadge: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    borderWidth: 3,
    borderColor: Colors.surface,
  },
  leadName: {
    marginBottom: Spacing.xs,
    letterSpacing: -0.5,
  },

  // Quick Actions
  quickActionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  quickAction: {
    alignItems: 'center',
    flex: 1,
    paddingVertical: Spacing.sm,
  },
  quickActionDisabled: {
    opacity: 0.5,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.sm,
    ...Shadow.sm,
  },

  // Section Labels
  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 1,
  },

  // Score Section
  scoreIconContainer: {
    width: 64,
    height: 64,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressContainer: {
    marginTop: Spacing.lg,
  },
  progressTrack: {
    height: 8,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: BorderRadius.full,
  },

  // Info Icons
  infoIcon: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
