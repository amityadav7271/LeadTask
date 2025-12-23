import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Switch,
  Animated,
  Dimensions,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';

import { 
  LeadCard, 
  Card, 
  Typography, 
  Badge, 
  ScreenHeader,
  EmptyState,
  FloatingActionButton,
  ProgressBar,
} from '../components/common';
import { 
  Screen,
  Grid, 
  Stack, 
  Section
} from '../components/layout';
import { useApp } from '../context/AppContext';
import { Lead, SortOption } from '../types';
import { getLeadsWithDistance } from '../data/mockData';
import { RootStackParamList, MainTabParamList } from '../navigation/types';
import {
  Colors,
  Spacing,
  BorderRadius,
  Shadow,
} from '../constants/theme';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const isTablet = screenWidth > 768;
const isLargeScreen = screenWidth > 1024;
const cardPadding = Spacing.lg * 2; // Left and right padding
const gridGap = Spacing.sm;
const cardWidth = (screenWidth - cardPadding - gridGap) / 2;
const responsivePadding = isTablet ? Spacing.xl : Spacing.lg;
const responsiveSpacing = isTablet ? Spacing.lg : Spacing.md;

type NavigationProp = CompositeNavigationProp<
  NativeStackNavigationProp<RootStackParamList>,
  BottomTabNavigationProp<MainTabParamList>
>;

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { userLocation, setSelectedLead } = useApp();
  const [sortBy, setSortBy] = useState<SortOption>('score');
  const [filterHighScore, setFilterHighScore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('list');
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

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
    ]).start();
  }, []);

  const leadsWithDistance = useMemo(() => {
    const location = userLocation || { latitude: 19.0760, longitude: 72.8777 };
    return getLeadsWithDistance(location.latitude, location.longitude);
  }, [userLocation]);

  const processedLeads = useMemo(() => {
    let result = [...leadsWithDistance];
    if (filterHighScore) result = result.filter((lead) => lead.matchScore > 70);
    if (sortBy === 'distance') {
      result.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0));
    } else {
      result.sort((a, b) => b.matchScore - a.matchScore);
    }
    return result;
  }, [leadsWithDistance, sortBy, filterHighScore]);

  const bestMatchId = useMemo(() => {
    const bestMatch = processedLeads.reduce(
      (best, lead) => (lead.matchScore > (best?.matchScore ?? 0) ? lead : best),
      processedLeads[0]
    );
    return bestMatch?.id;
  }, [processedLeads]);

  const stats = useMemo(() => ({
    total: leadsWithDistance.length,
    highScore: leadsWithDistance.filter((l) => l.matchScore > 80).length,
    nearest: processedLeads[0]?.distance?.toFixed(1) || '0',
    avgScore: Math.round(leadsWithDistance.reduce((sum, l) => sum + l.matchScore, 0) / leadsWithDistance.length),
    conversionRate: 78,
    activeLeads: leadsWithDistance.filter((l) => l.status === 'pending').length,
  }), [leadsWithDistance, processedLeads]);

  const handleLeadPress = (lead: Lead) => {
    setSelectedLead(lead);
    navigation.navigate('LeadDetails', { lead });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh delay
    setTimeout(() => {
      setRefreshing(false);
    }, 1500);
  };

  const renderSortButton = (option: SortOption, label: string, iconName: string) => (
    <TouchableOpacity
      style={[styles.sortButton, sortBy === option && styles.sortButtonActive]}
      onPress={() => setSortBy(option)}
      activeOpacity={0.7}
    >
      <Icon
        name={iconName}
        size={isTablet ? 22 : 18}
        color={sortBy === option ? Colors.white : Colors.primary}
      />
      <Typography 
        variant="subhead" 
        weight="semibold"
        style={StyleSheet.flatten([
          styles.sortButtonText, 
          sortBy === option && styles.sortButtonTextActive
        ])}
      >
        {label}
      </Typography>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <Animated.View
      style={[
        styles.headerContent,
        {
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        },
      ]}
    >
      {/* Enhanced Stats Overview */}
      <Section style={styles.statsSection}>
        <Card style={styles.enhancedStatsCard}>
          {/* Horizontal Header with Stats */}
          <View style={styles.horizontalHeader}>
            <Stack direction="horizontal" justify="space-between" align="center">
              {/* Left side - Main stats */}
              <Stack direction="horizontal" spacing="lg" align="center">
                <View style={styles.mainStatsContainer}>
                  <View style={styles.headerIcon}>
                    <Icon name="analytics" size={isTablet ? 24 : 20} color={Colors.primary} />
                  </View>
                  <Stack spacing="xs" style={{ marginLeft: Spacing.md }}>
                    <Typography variant="title1" weight="bold" color="primary">
                      {stats.total} Leads
                    </Typography>
                    <Typography variant="caption" color="secondary">
                      {stats.activeLeads} active • {stats.highScore} high quality
                    </Typography>
                  </Stack>
                </View>
                
                {/* Quick metrics */}
                <Stack direction="horizontal" spacing="lg" align="center">
                  <View style={styles.quickMetric}>
                    <Icon name="navigate" size={16} color={Colors.info} />
                    <Typography variant="footnote" weight="bold" style={{ color: Colors.info }}>
                      {stats.nearest}km
                    </Typography>
                  </View>
                  <View style={styles.quickMetric}>
                    <Icon name="bar-chart" size={16} color={Colors.primary} />
                    <Typography variant="footnote" weight="bold" color="primary">
                      {stats.avgScore}%
                    </Typography>
                  </View>
                </Stack>
              </Stack>
              
              {/* Right side - Conversion badge */}
              <View style={styles.conversionBadge}>
                <Icon name="trending-up" size={16} color={Colors.success} />
                <Typography variant="subhead" weight="bold" style={{ color: Colors.success }}>
                  {stats.conversionRate}%
                </Typography>
              </View>
            </Stack>
            
            {/* Progress bar at bottom */}
            <View style={styles.horizontalProgressContainer}>
              <Stack direction="horizontal" justify="space-between" align="center" style={{ marginBottom: Spacing.xs }}>
                <Typography variant="caption2" color="secondary">
                  Conversion Progress
                </Typography>
                <Typography variant="caption2" color={stats.conversionRate > 75 ? "success" : "secondary"}>
                  Target: 75%
                </Typography>
              </Stack>
              <ProgressBar 
                progress={stats.conversionRate / 100} 
                color={stats.conversionRate > 75 ? Colors.success : stats.conversionRate > 50 ? Colors.warning : Colors.error}
                height={6}
                animated
                style={styles.horizontalProgress}
              />
            </View>
          </View>
        </Card>
      </Section>

      {/* Modern Controls */}
      <Section style={styles.controlsSection}>
        <Card style={styles.modernControlsCard}>
          <Stack spacing="lg">
            {/* Enhanced header */}
            <Stack direction="horizontal" justify="space-between" align="center">
              <Stack direction="horizontal" spacing="md" align="center">
                <View style={styles.controlsIcon}>
                  <Icon name="options" size={isTablet ? 22 : 18} color={Colors.primary} />
                </View>
                <Typography variant="subhead" weight="bold" color="primary">
                  Sort & Filter
                </Typography>
              </Stack>
              <Badge variant="secondary" size="sm" rounded>
                {processedLeads.length} results
              </Badge>
            </Stack>

            {/* Modern sort controls */}
            <Stack spacing="sm">
              <Typography variant="caption" weight="semibold" color="secondary" style={styles.sectionLabel}>
                SORT BY
              </Typography>
              <Stack direction="horizontal" spacing="sm">
                {renderSortButton('score', 'Best Match', 'star')}
                {renderSortButton('distance', 'Nearest', 'navigate-outline')}
              </Stack>
            </Stack>

            {/* Enhanced filter controls */}
            <View style={styles.filterRow}>
              <Stack direction="horizontal" justify="space-between" align="center">
                <Stack spacing="xs" style={styles.filterInfo}>
                  <Typography variant="footnote" weight="bold" color="primary">
                    High Score Filter
                  </Typography>
                  <Typography variant="caption2" color="secondary">
                    Show leads with score &gt; 70%
                  </Typography>
                </Stack>
                <View style={styles.modernSwitch}>
                  <Switch
                    value={filterHighScore}
                    onValueChange={setFilterHighScore}
                    trackColor={{ false: Colors.gray200, true: Colors.primaryLight }}
                    thumbColor={filterHighScore ? Colors.primary : Colors.white}
                    ios_backgroundColor={Colors.gray200}
                  />
                </View>
              </Stack>
            </View>

            {/* Modern view mode toggle */}
            <Stack direction="horizontal" justify="space-between" align="center">
              <Typography variant="caption" weight="semibold" color="secondary" style={styles.sectionLabel}>
                VIEW MODE
              </Typography>
              <View style={styles.modernViewToggle}>
                <TouchableOpacity
                  style={[styles.modernViewButton, viewMode === 'list' && styles.modernViewButtonActive]}
                  onPress={() => setViewMode('list')}
                  activeOpacity={0.7}
                >
                  <Icon name="list" size={isTablet ? 20 : 16} color={viewMode === 'list' ? Colors.white : Colors.primary} />
                  <Typography 
                    variant="caption2" 
                    weight="semibold"
                    style={{ color: viewMode === 'list' ? Colors.white : Colors.primary }}
                  >
                    List
                  </Typography>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modernViewButton, viewMode === 'grid' && styles.modernViewButtonActive]}
                  onPress={() => setViewMode('grid')}
                  activeOpacity={0.7}
                >
                  <Icon name="grid" size={isTablet ? 20 : 16} color={viewMode === 'grid' ? Colors.white : Colors.primary} />
                  <Typography 
                    variant="caption2" 
                    weight="semibold"
                    style={{ color: viewMode === 'grid' ? Colors.white : Colors.primary }}
                  >
                    Grid
                  </Typography>
                </TouchableOpacity>
              </View>
            </Stack>
          </Stack>
        </Card>
      </Section>

      {/* Modern Results Summary */}
      <Section style={styles.resultsSection}>
        <Card style={styles.modernResultsCard}>
          <Stack direction="horizontal" justify="space-between" align="center">
            <Stack direction="horizontal" spacing="md" align="center">
              <View style={styles.modernResultsIcon}>
                <View style={styles.resultsIconGlow} />
                <Typography variant="subhead" weight="bold" color="primary">
                  {processedLeads.length}
                </Typography>
              </View>
              <Stack spacing="xs">
                <Typography variant="footnote" weight="bold" color="primary">
                  {processedLeads.length === 1 ? 'Lead Found' : 'Leads Found'}
                </Typography>
                <Stack direction="horizontal" spacing="sm" align="center">
                  <View style={styles.sortIndicator}>
                    <Icon 
                      name={sortBy === 'score' ? 'star' : 'navigate'} 
                      size={10} 
                      color={sortBy === 'score' ? Colors.primary : Colors.info} 
                    />
                  </View>
                  <Typography variant="caption2" color="secondary">
                    Sorted by {sortBy === 'score' ? 'match score' : 'distance'}
                  </Typography>
                </Stack>
              </Stack>
            </Stack>
            
            <Stack spacing="xs" align="flex-end">
              <Badge 
                variant={sortBy === 'score' ? 'primary' : 'info'} 
                size="sm"
                rounded
                icon={<Icon name={sortBy === 'score' ? 'star' : 'navigate'} size={12} color={Colors.white} />}
              >
                {sortBy === 'score' ? 'Best First' : 'Nearest First'}
              </Badge>
              {filterHighScore && (
                <Badge variant="warning" size="sm" rounded>
                  <Icon name="filter" size={10} color={Colors.white} />
                  Filtered
                </Badge>
              )}
            </Stack>
          </Stack>
        </Card>
      </Section>
    </Animated.View>
  );

  const renderLead = ({ item, index }: { item: Lead; index: number }) => (
    <Animated.View
      style={[
        styles.modernLeadItem,
        viewMode === 'grid' && styles.gridLeadItem,
        {
          opacity: fadeAnim,
          transform: [{
            translateY: slideAnim.interpolate({
              inputRange: [0, 50],
              outputRange: [0, index * 5],
            })
          }]
        }
      ]}
    >
      <View style={[
        styles.leadCardWrapper,
        viewMode === 'grid' && styles.gridLeadCardWrapper
      ]}>
        {/* Modern lead card enhancement */}
        <View style={styles.leadCardGlow} />
        <LeadCard
          lead={item}
          onPress={() => handleLeadPress(item)}
          showDistance
          highlighted={item.matchScore > 80}
          isBestMatch={item.id === bestMatchId}
          compact={viewMode === 'grid'}
        />
        {/* Priority indicator */}
        {item.matchScore > 90 && (
          <View style={styles.priorityIndicator}>
            <Icon name="flash" size={12} color={Colors.white} />
          </View>
        )}
      </View>
    </Animated.View>
  );

  const renderEmpty = () => (
    <Section>
      <Card style={styles.modernEmptyCard}>
        <View style={styles.emptyCardGradient} />
        <EmptyState
          icon={
            <View style={styles.emptyIconContainer}>
              <View style={styles.emptyIconGlow} />
              <Icon name="search-outline" size={isTablet ? 56 : 48} color={Colors.primary} />
            </View>
          }
          title={filterHighScore ? "No High-Quality Leads" : "No Leads Available"}
          description={
            filterHighScore 
              ? 'Try adjusting your filters to see more results.'
              : 'Check back later or refresh to see new leads.'
          }
          action={filterHighScore ? {
            title: 'Clear Filters',
            onPress: () => setFilterHighScore(false),
          } : {
            title: 'Refresh',
            onPress: handleRefresh,
          }}
          style={styles.modernEmptyContent}
        />
      </Card>
    </Section>
  );

  return (
    <Screen backgroundColor={Colors.background}>
      <ScreenHeader
        title="Lead Dashboard"
        subtitle="Manage and track your leads"
        rightAction={{
          icon: <Icon name="notifications" size={20} color={Colors.primary} />,
          onPress: () => navigation.navigate('MainTabs', { screen: 'Notifications' }),
        }}
      />

      <FlatList
        data={processedLeads}
        renderItem={renderLead}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[
          styles.listContent,
          viewMode === 'grid' && styles.gridListContent
        ]}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        numColumns={viewMode === 'grid' ? (isLargeScreen ? 3 : 2) : 1}
        columnWrapperStyle={viewMode === 'grid' ? styles.gridRow : undefined}
        key={`${viewMode}-${isLargeScreen}`} // Force re-render when view mode or screen size changes
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
      />

      <FloatingActionButton
        onPress={() => navigation.navigate('MainTabs', { screen: 'OCR' })}
      >
        <Icon name="scan" size={24} color={Colors.white} />
      </FloatingActionButton>
    </Screen>
  );
};

const styles = StyleSheet.create({
  // Header content styles
  headerContent: {
    // Animated header container
  },

  // Modern Stats Section
  statsSection: {
    paddingBottom: responsiveSpacing,
  },

  // Modern Controls Section
  controlsSection: {
    paddingBottom: responsiveSpacing,
  },

  modernControlsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: responsivePadding,
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },

  controlsIcon: {
    width: isTablet ? 32 : 28,
    height: isTablet ? 32 : 28,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },

  sectionLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    opacity: 0.7,
  },

  // Enhanced Sort Buttons
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: responsivePadding,
    paddingVertical: responsiveSpacing,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceVariant,
    gap: Spacing.sm,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...Shadow.sm,
    flex: 1,
    minHeight: isTablet ? 52 : 44,
    justifyContent: 'center',
  },

  sortButtonActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    ...Shadow.md,
  },

  sortButtonText: {
    color: Colors.textSecondary,
  },

  sortButtonTextActive: {
    color: Colors.white,
  },

  // Enhanced Filter Row
  filterRow: {
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.lg,
    padding: responsiveSpacing,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },

  filterInfo: {
    flex: 1,
  },

  modernSwitch: {
    transform: [{ scale: 0.9 }],
  },

  // Modern View Toggle
  modernViewToggle: {
    flexDirection: 'row',
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.lg,
    padding: 3,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },

  modernViewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: isTablet ? Spacing.lg : Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    gap: Spacing.xs,
    minWidth: isTablet ? 80 : 60,
    justifyContent: 'center',
  },

  modernViewButtonActive: {
    backgroundColor: Colors.primary,
    ...Shadow.sm,
  },

  // Modern Results Section
  resultsSection: {
    paddingBottom: responsiveSpacing,
  },

  modernResultsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: responsivePadding,
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },

  modernResultsIcon: {
    width: isTablet ? 56 : 48,
    height: isTablet ? 56 : 48,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.sm,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    position: 'relative',
    overflow: 'hidden',
  },

  resultsIconGlow: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    backgroundColor: Colors.primary,
    opacity: 0.08,
    borderRadius: BorderRadius.xl,
  },

  sortIndicator: {
    width: 16,
    height: 16,
    borderRadius: BorderRadius.xs,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Modern Lead Items
  modernLeadItem: {
    marginBottom: responsiveSpacing,
  },

  // Grid Layout Styles
  gridLeadItem: {
    flex: 1,
    marginHorizontal: Spacing.xs,
    marginBottom: responsiveSpacing,
  },

  gridRow: {
    justifyContent: 'space-between',
    paddingHorizontal: responsivePadding,
  },

  gridListContent: {
    paddingHorizontal: 0,
  },

  leadCardWrapper: {
    position: 'relative',
  },

  gridLeadCardWrapper: {
    flex: 1,
  },

  leadCardGlow: {
    position: 'absolute',
    top: -2,
    left: -2,
    right: -2,
    bottom: -2,
    borderRadius: BorderRadius.xxl,
    backgroundColor: Colors.primary,
    opacity: 0.05,
    zIndex: -1,
  },

  priorityIndicator: {
    position: 'absolute',
    top: -8,
    left: Spacing.lg,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.error,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.error,
    zIndex: 10,
  },

  // List Content
  listContent: {
    paddingBottom: Spacing.section,
    paddingHorizontal: isTablet ? Spacing.xl : 0,
  },

  // Modern Empty State
  modernEmptyCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xxl,
    padding: responsivePadding * 1.5,
    ...Shadow.lg,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    marginTop: responsiveSpacing,
    position: 'relative',
    overflow: 'hidden',
  },

  emptyCardGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.primarySoft,
    opacity: 0.1,
  },

  emptyIconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyIconGlow: {
    position: 'absolute',
    width: isTablet ? 100 : 80,
    height: isTablet ? 100 : 80,
    borderRadius: isTablet ? 50 : 40,
    backgroundColor: Colors.primary,
    opacity: 0.1,
  },

  modernEmptyContent: {
    paddingVertical: responsivePadding,
  },

  // Enhanced Stats Card Styles
  enhancedStatsCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
  },

  // Horizontal Header
  horizontalHeader: {
    padding: responsivePadding,
    backgroundColor: Colors.surface,
  },

  mainStatsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  headerIcon: {
    width: isTablet ? 48 : 40,
    height: isTablet ? 48 : 40,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },

  quickMetric: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.surfaceVariant,
    borderRadius: BorderRadius.md,
  },

  conversionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.successLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
    ...Shadow.sm,
  },

  horizontalProgressContainer: {
    marginTop: responsiveSpacing,
    paddingTop: responsiveSpacing,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },

  horizontalProgress: {
    borderRadius: BorderRadius.full,
  },

  // Responsive Metric Card Variants - removed unused styles
});