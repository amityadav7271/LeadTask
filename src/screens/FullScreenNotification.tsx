import React, { useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  StatusBar,
  Animated,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';

import { Button, Card, Typography, Badge, StatCard } from '../components/common';
import { Screen, Section, Stack, Grid } from '../components/layout';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import {
  Colors,
  Spacing,
  BorderRadius,
  Shadow,
} from '../constants/theme';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const FullScreenNotification: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const {
    currentNotification,
    setShowNotification,
    addDeclinedLead,
    acceptLead,
    setSelectedLead,
  } = useApp();

  const bellAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const bellShake = Animated.loop(
      Animated.sequence([
        Animated.timing(bellAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.timing(bellAnim, { toValue: -1, duration: 100, useNativeDriver: true }),
        Animated.timing(bellAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
        Animated.timing(bellAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
        Animated.delay(2000),
      ])
    );

    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
    ]).start();

    bellShake.start();

    return () => bellShake.stop();
  }, [bellAnim, scaleAnim, fadeAnim]);

  if (!currentNotification) return null;

  const { lead } = currentNotification;

  const handleAccept = () => {
    acceptLead(lead.id);
    setShowNotification(false);
    setSelectedLead(lead);
    navigation.replace('LeadDetails', { lead });
  };

  const handleReject = () => {
    addDeclinedLead(lead);
    setShowNotification(false);
    navigation.goBack();
  };

  const getScoreLabel = (score: number): string => {
    if (score >= 80) return 'Excellent Match';
    if (score >= 60) return 'Good Match';
    return 'Fair Match';
  };

  const bellRotation = bellAnim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-20deg', '0deg', '20deg'],
  });

  return (
    <Screen style={styles.container}>
      <StatusBar
        barStyle="light-content"
        backgroundColor={Colors.primary}
        translucent={false}
      />

      <View style={styles.gradientOverlay} />

      {/* Header */}
      <Section style={styles.header}>
        <Stack align="center" spacing="lg">
          <Animated.View
            style={[
              styles.bellContainer,
              { transform: [{ rotate: bellRotation }] },
            ]}
          >
            <View style={styles.bellInner}>
              <Icon name="notifications" size={36} color={Colors.white} />
            </View>
            <Badge variant="error" size="sm" style={styles.bellBadge}>
              1
            </Badge>
          </Animated.View>

          <Stack align="center" spacing="sm">
            <Typography variant="title1" weight="bold" color="inverse">
              New Lead Assignment
            </Typography>
            <Typography variant="body" color="inverse" style={styles.headerSubtitle}>
              A high-quality lead has been matched with you
            </Typography>
          </Stack>
        </Stack>
      </Section>

      {/* Scrollable Content */}
      <ScrollView 
        style={styles.scrollContainer}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={true}
      >
        <Animated.View
          style={[
            styles.content,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Card style={styles.leadCard}>
            {/* Avatar Section */}
            <Stack align="center" spacing="lg" style={styles.avatarSection}>
              <View style={styles.avatarContainer}>
                <View style={styles.avatar}>
                  <Typography variant="largeTitle" weight="bold" color="inverse">
                    {lead.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
                  </Typography>
                </View>
                <Badge
                  variant={lead.matchScore >= 80 ? "success" : lead.matchScore >= 60 ? "warning" : "error"}
                  size="lg"
                  style={styles.scoreBadge}
                >
                  {lead.matchScore}%
                </Badge>
              </View>
            </Stack>

            <Stack align="center" spacing="xs">
              <Typography variant="title2" weight="bold" color="primary">
                {lead.name}
              </Typography>
              <Typography variant="body" color="success" weight="medium">
                {getScoreLabel(lead.matchScore)}
              </Typography>
            </Stack>

            {/* Info Pills */}
            <Stack direction="horizontal" justify="center" spacing="sm" style={styles.infoPills}>
              <Badge variant="secondary" size="md">
                <Icon name="location" size={16} color={Colors.primary} />
                <Typography variant="footnote" color="secondary" weight="medium">
                  {lead.location}
                </Typography>
              </Badge>
              {lead.phone && (
                <Badge variant="secondary" size="md">
                  <Icon name="call" size={16} color={Colors.secondary} />
                  <Typography variant="footnote" color="secondary" weight="medium">
                    {lead.phone}
                  </Typography>
                </Badge>
              )}
            </Stack>

            {/* Stats Row */}
            <Grid columns={3} style={styles.statsRow}>
              <StatCard
                title="Match"
                value={`${lead.matchScore}%`}
                color={Colors.primary}
              />
              {lead.distance !== undefined && (
                <StatCard
                  title="Distance"
                  value={`${lead.distance.toFixed(1)} km`}
                  color={Colors.success}
                />
              )}
              <StatCard
                title="Assigned"
                value="Now"
                color={Colors.warning}
              />
            </Grid>
          </Card>

          {/* Actions */}
          <Stack spacing="md" style={styles.actions}>
            <Button
              title="Accept Lead"
              variant="success"
              size="xl"
              onPress={handleAccept}
              fullWidth
              leftIcon={<Icon name="checkmark-circle" size={22} color={Colors.white} />}
            />
            <Button
              title="Decline"
              variant="ghost"
              size="lg"
              onPress={handleReject}
              fullWidth
              leftIcon={<Icon name="close-circle-outline" size={20} color={Colors.error} />}
              textStyle={{ color: Colors.error }}
            />
          </Stack>

          <Typography variant="footnote" color="tertiary" style={styles.hint}>
            Accepting will add this lead to your active list.
          </Typography>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.primary,
  },
  gradientOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.primaryDark,
    opacity: 0.3,
  },
  header: {
    alignItems: 'center',
    paddingBottom: Spacing.xxl,
    paddingHorizontal: Spacing.lg,
    zIndex: 1,
  },
  bellContainer: {
    position: 'relative',
  },
  bellInner: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  bellBadge: {
    position: 'absolute',
    top: 0,
    right: 0,
    borderWidth: 3,
    borderColor: Colors.primary,
  },
  headerSubtitle: {
    textAlign: 'center',
    opacity: 0.8,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: Spacing.xl,
  },
  content: {
    flex: 1,
    backgroundColor: Colors.background,
    borderTopLeftRadius: BorderRadius.xxxl,
    borderTopRightRadius: BorderRadius.xxxl,
    padding: Spacing.xl,
    paddingTop: Spacing.xxl,
    minHeight: '100%',
  },
  leadCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    ...Shadow.lg,
  },
  avatarSection: {
    // Stack handles layout
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.primary,
  },
  scoreBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    borderWidth: 3,
    borderColor: Colors.surface,
  },
  infoPills: {
    flexWrap: 'wrap',
    // Stack handles layout
  },
  statsRow: {
    paddingTop: Spacing.lg,
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  actions: {
    // Stack handles spacing
  },
  hint: {
    textAlign: 'center',
    marginTop: Spacing.md,
  },
});
