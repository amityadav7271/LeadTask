import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Animated,
  StatusBar,
  RefreshControl,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';

import { Button, Card, Typography, Badge, IconButton, EmptyState, ScreenHeader } from '../components/common';
import { Screen, Section, Stack, Grid } from '../components/layout';
import { useApp } from '../context/AppContext';
import { NotificationData } from '../types';
import { mockLeads } from '../data/mockData';
import { RootStackParamList } from '../navigation/types';
import { notificationService, NotificationPayload } from '../services/notifications';
import {
  Colors,
  Spacing,
  FontSize,
  FontWeight,
  BorderRadius,
  Shadow,
} from '../constants/theme';

const { width } = Dimensions.get('window');

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

// Enhanced notification types
type NotificationType = 'lead_assignment' | 'lead_update' | 'system' | 'reminder';

interface EnhancedNotificationData extends NotificationData {
  type: NotificationType;
  priority: 'high' | 'medium' | 'low';
  isRead: boolean;
  actionRequired?: boolean;
  category?: string;
}

export const NotificationsScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NavigationProp>();
  const { setCurrentNotification, setShowNotification, declinedLeads } = useApp();
  const [notifications, setNotifications] = useState<EnhancedNotificationData[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'high'>('all');
  const bellAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadNotifications();
    
    // Entrance animation
    Animated.timing(slideAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const loadNotifications = () => {
    const enhancedNotifications: EnhancedNotificationData[] = mockLeads.slice(0, 8).map((lead, index) => ({
      id: `notif-${lead.id}`,
      leadName: lead.name,
      location: lead.location,
      lead,
      timestamp: new Date(Date.now() - index * 3600000 - Math.random() * 86400000),
      type: index % 4 === 0 ? 'lead_assignment' : 
            index % 4 === 1 ? 'lead_update' : 
            index % 4 === 2 ? 'system' : 'reminder',
      priority: index % 3 === 0 ? 'high' : index % 3 === 1 ? 'medium' : 'low',
      isRead: Math.random() > 0.6,
      actionRequired: index % 3 === 0,
      category: index % 4 === 0 ? 'New Assignment' : 
                index % 4 === 1 ? 'Status Update' : 
                index % 4 === 2 ? 'System Alert' : 'Reminder',
    }));
    setNotifications(enhancedNotifications);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await new Promise<void>(resolve => setTimeout(resolve, 1000));
    loadNotifications();
    setRefreshing(false);
  };

  const animateBell = () => {
    Animated.sequence([
      Animated.timing(bellAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.timing(bellAnim, { toValue: -1, duration: 100, useNativeDriver: true }),
      Animated.timing(bellAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
      Animated.timing(bellAnim, { toValue: 0, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const handleSimulateNotification = async () => {
    animateBell();
    const availableLeads = mockLeads.filter(
      (lead) => !notifications.find((n) => n.lead.id === lead.id)
    );

    if (availableLeads.length === 0) return;

    const randomLead = availableLeads[Math.floor(Math.random() * availableLeads.length)];

    const payload: NotificationPayload = {
      leadId: randomLead.id,
      leadName: randomLead.name,
      location: randomLead.location,
      matchScore: randomLead.matchScore,
      phone: randomLead.phone,
      email: randomLead.email,
      latitude: randomLead.latitude,
      longitude: randomLead.longitude,
    };

    try {
      await notificationService.displayLocalNotification(payload);
      console.log('Local notification displayed successfully');
    } catch (error) {
      console.error('Failed to display notification:', error);
    }

    const newNotification: EnhancedNotificationData = {
      id: `notif-${Date.now()}`,
      leadName: randomLead.name,
      location: randomLead.location,
      lead: randomLead,
      timestamp: new Date(),
      type: 'lead_assignment',
      priority: 'high',
      isRead: false,
      actionRequired: true,
      category: 'New Assignment',
    };

    setNotifications((prev) => [newNotification, ...prev]);
  };

  const handleNotificationPress = (notification: EnhancedNotificationData) => {
    try {
      // Validate notification data
      if (!notification || !notification.id || !notification.leadName || !notification.lead) {
        console.error('Invalid notification data:', notification);
        return;
      }

      // Mark as read
      setNotifications(prev => 
        prev.map(n => n.id === notification.id ? { ...n, isRead: true } : n)
      );

      // Convert to base NotificationData for compatibility
      const baseNotification: NotificationData = {
        id: notification.id,
        leadName: notification.leadName,
        location: notification.location || '',
        lead: notification.lead,
        timestamp: notification.timestamp || new Date(),
      };

      // Check if context functions are available
      if (setCurrentNotification && setShowNotification) {
        setCurrentNotification(baseNotification);
        setShowNotification(true);
        navigation.navigate('FullScreenNotification');
      } else {
        console.error('Context functions not available');
      }
    } catch (error) {
      console.error('Error handling notification press:', error);
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  const deleteNotification = (id: string) => {
    Animated.timing(bellAnim, {
      toValue: 1,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
      bellAnim.setValue(0);
    });
  };

  const getFilteredNotifications = () => {
    switch (filter) {
      case 'unread':
        return notifications.filter(n => !n.isRead);
      case 'high':
        return notifications.filter(n => n.priority === 'high');
      default:
        return notifications;
    }
  };

  const getNotificationIcon = (type: NotificationType, priority: string) => {
    const iconMap = {
      lead_assignment: 'person-add',
      lead_update: 'refresh-circle',
      system: 'settings',
      reminder: 'alarm',
    };
    return iconMap[type] || 'notifications';
  };

  const getNotificationColor = (type: NotificationType, priority: string) => {
    if (priority === 'high') return Colors.error;
    
    const colorMap = {
      lead_assignment: Colors.primary,
      lead_update: Colors.secondary,
      system: Colors.warning,
      reminder: Colors.info,
    };
    return colorMap[type] || Colors.primary;
  };

  const formatTimestamp = (date: Date): string => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  const bellRotation = bellAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '10deg'],
  });

  const FilterChip = ({ 
    title, 
    value, 
    count,
    isActive 
  }: { 
    title: string; 
    value: 'all' | 'unread' | 'high'; 
    count?: number;
    isActive: boolean;
  }) => (
    <TouchableOpacity
      style={[
        styles.filterChip,
        isActive && styles.filterChipActive,
      ]}
      onPress={() => setFilter(value)}
      activeOpacity={0.7}
    >
      <Typography 
        variant="subhead" 
        weight="semibold"
        color={isActive ? "primary" : "secondary"}
        style={isActive ? { color: Colors.white } : undefined}
      >
        {title}
      </Typography>
      {count !== undefined && count > 0 && (
        <Badge 
          variant={isActive ? "neutral" : "error"} 
          size="sm"
          style={styles.filterBadge}
        >
          {count}
        </Badge>
      )}
    </TouchableOpacity>
  );

  const renderNotification = ({ item, index }: { item: EnhancedNotificationData; index: number }) => {
    // Validate item data
    if (!item || !item.id || !item.leadName) {
      console.warn('Invalid notification item:', item);
      return null;
    }

    const isDeclined = declinedLeads.some((lead) => lead.id === item.lead?.id);
    const notificationColor = getNotificationColor(item.type, item.priority);
    const iconName = getNotificationIcon(item.type, item.priority);
    const isUrgent = item.priority === 'high';
    const isUnread = !item.isRead;

    return (
      <Animated.View
        style={[
          styles.notificationWrapper,
          {
            opacity: slideAnim,
            transform: [{
              translateX: slideAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [50, 0],
              })
            }]
          }
        ]}
      >
        <TouchableOpacity
          style={[
            styles.modernNotificationCard,
            isUnread && styles.unreadCard,
            isDeclined && styles.declinedCard,
            isUrgent && styles.urgentCard,
          ]}
          onPress={() => {
            console.log('Notification pressed:', item.id, item.leadName);
            handleNotificationPress(item);
          }}
          activeOpacity={0.95}
        >
          {/* Urgent Gradient Background */}
          {isUrgent && (
            <View style={styles.urgentGradient} />
          )}

          {/* Modern Card Content */}
          <Stack direction="horizontal" spacing="md" align="flex-start" style={styles.cardContent}>
            {/* Enhanced Icon with Glow Effect */}
            <View style={[
              styles.modernIconContainer, 
              isUrgent && styles.urgentIconContainer,
              { backgroundColor: isUrgent ? 'rgba(255, 255, 255, 0.15)' : `${notificationColor}15` }
            ]}>
              <Icon 
                name={iconName} 
                size={isUrgent ? 26 : 22} 
                color={isUrgent ? Colors.white : notificationColor} 
              />
              
              {/* Animated Pulse for Urgent */}
              {isUrgent && (
                <Animated.View style={[
                  styles.urgentPulse,
                  {
                    transform: [{
                      scale: slideAnim.interpolate({
                        inputRange: [0, 1],
                        outputRange: [1, 1.2],
                      })
                    }]
                  }
                ]} />
              )}
              
              {/* Unread Indicator */}
              {isUnread && !isDeclined && (
                <View style={[
                  styles.unreadDot, 
                  { backgroundColor: isUrgent ? Colors.white : notificationColor }
                ]} />
              )}
            </View>

            {/* Enhanced Content */}
            <Stack spacing="sm" style={styles.modernContentContainer}>
              {/* Header with Better Hierarchy */}
              <Stack direction="horizontal" justify="space-between" align="flex-start">
                <Stack direction="horizontal" spacing="md" align="center" style={styles.headerRow}>
                  {/* Category with Modern Styling */}
                  <View style={[
                    styles.categoryPill,
                    isUrgent && styles.urgentCategoryPill
                  ]}>
                    <Typography 
                      variant="caption" 
                      weight="bold" 
                      color={isUrgent ? "primary" : "primary"}
                      style={StyleSheet.flatten([
                        styles.modernCategory,
                        isUrgent && { color: Colors.white }
                      ])}
                    >
                      {item.category?.toUpperCase() || 'NOTIFICATION'}
                    </Typography>
                  </View>
                  
                  {/* Priority Badge */}
                  {isUrgent && (
                    <View style={styles.urgentBadge}>
                      <Icon name="flash" size={12} color={Colors.white} />
                      <Typography variant="caption" weight="bold" style={{ color: Colors.white }}>
                        URGENT
                      </Typography>
                    </View>
                  )}
                </Stack>
                
                {/* Timestamp */}
                <Typography 
                  variant="caption" 
                  color={isUrgent ? "tertiary" : "tertiary"}
                  style={StyleSheet.flatten([
                    styles.timestamp, 
                    isUrgent && { color: 'rgba(255, 255, 255, 0.8)' }
                  ])}
                >
                  {formatTimestamp(item.timestamp)}
                </Typography>
              </Stack>

              {/* Enhanced Title */}
              <Typography 
                variant={isUrgent ? "headline" : "body"} 
                weight={isUnread ? "bold" : "semibold"} 
                color={isUrgent ? "primary" : "primary"}
                numberOfLines={1}
                style={StyleSheet.flatten([
                  styles.modernTitle, 
                  isUrgent && { color: Colors.white, ...styles.urgentTitle }
                ])}
              >
                {item.leadName}
              </Typography>

              {/* Location with Icon */}
              <Stack direction="horizontal" spacing="xs" align="center" style={styles.locationRow}>
                <Icon 
                  name="location-outline" 
                  size={14} 
                  color={isUrgent ? 'rgba(255, 255, 255, 0.8)' : Colors.textTertiary} 
                />
                <Typography 
                  variant="footnote" 
                  color={isUrgent ? "secondary" : "secondary"} 
                  numberOfLines={1}
                  style={StyleSheet.flatten([
                    isUrgent && styles.urgentText, 
                    isUrgent && { color: 'rgba(255, 255, 255, 0.9)' }
                  ])}
                >
                  {item.location}
                </Typography>
              </Stack>

              {/* Action Required with Enhanced Styling */}
              {item.actionRequired && (
                <View style={[
                  styles.actionRequiredBanner,
                  isUrgent && styles.urgentActionBanner
                ]}>
                  <Icon 
                    name="alert-circle" 
                    size={14} 
                    color={isUrgent ? Colors.white : Colors.warning} 
                  />
                  <Typography 
                    variant="caption" 
                    color={isUrgent ? "warning" : "warning"} 
                    weight="bold"
                    style={isUrgent ? { color: Colors.white } : undefined}
                  >
                    Action Required
                  </Typography>
                  {isUrgent && (
                    <View style={styles.actionPulse} />
                  )}
                </View>
              )}

              {/* Declined Status */}
              {isDeclined && (
                <View style={styles.declinedBanner}>
                  <Icon name="close-circle" size={14} color={Colors.error} />
                  <Typography variant="caption" color="error" weight="semibold">
                    Declined
                  </Typography>
                </View>
              )}
            </Stack>

            {/* Enhanced Action Menu */}
            <TouchableOpacity 
              style={[
                styles.actionMenu,
                isUrgent && styles.urgentActionMenu
              ]}
              onPress={() => deleteNotification(item.id)}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Icon 
                name="ellipsis-horizontal" 
                size={16} 
                color={isUrgent ? 'rgba(255, 255, 255, 0.8)' : Colors.textTertiary} 
              />
            </TouchableOpacity>
          </Stack>

          {/* Enhanced Priority Indicator */}
          {isUrgent && (
            <>
              <View style={styles.urgentBorder} />
              <View style={styles.urgentGlow} />
            </>
          )}
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderDeclinedSection = () => {
    if (declinedLeads.length === 0) return null;

    return (
      <Section style={styles.declinedSection}>
        <Card style={styles.declinedSectionCard}>
          <Stack spacing="lg">
            {/* Header */}
            <Stack direction="horizontal" justify="space-between" align="center">
              <Stack direction="horizontal" spacing="md" align="center">
                <View style={styles.declinedIconContainer}>
                  <Icon name="thumbs-down" size={20} color={Colors.error} />
                </View>
                <Stack spacing="xxs">
                  <Typography variant="headline" weight="bold" color="primary">
                    Declined Leads
                  </Typography>
                  <Typography variant="footnote" color="secondary">
                    Recently declined opportunities
                  </Typography>
                </Stack>
              </Stack>
              <Badge variant="error" size="md">
                {declinedLeads.length}
              </Badge>
            </Stack>

            {/* Declined leads list */}
            <Stack spacing="md">
              {declinedLeads.slice(0, 3).map((lead, index) => (
                <View key={lead.id} style={styles.declinedLeadItem}>
                  <Stack direction="horizontal" spacing="md" align="center">
                    <View style={styles.declinedAvatar}>
                      <Typography variant="footnote" weight="bold" style={{ color: Colors.white }}>
                        {lead.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </Typography>
                    </View>
                    
                    <Stack spacing="xxs" style={styles.declinedLeadInfo}>
                      <Typography variant="subhead" weight="semibold" color="primary">
                        {lead.name}
                      </Typography>
                      <Typography variant="caption" color="tertiary">
                        {lead.location}
                      </Typography>
                    </Stack>
                    
                    <Badge variant="secondary" size="sm">
                      {lead.matchScore}%
                    </Badge>
                  </Stack>
                </View>
              ))}
              
              {declinedLeads.length > 3 && (
                <TouchableOpacity style={styles.viewMoreButton}>
                  <Typography variant="footnote" color="primary" weight="semibold">
                    View {declinedLeads.length - 3} more declined leads
                  </Typography>
                  <Icon name="chevron-forward" size={14} color={Colors.primary} />
                </TouchableOpacity>
              )}
            </Stack>
          </Stack>
        </Card>
      </Section>
    );
  };

  const renderEmpty = () => (
    <EmptyState
      icon={<Icon name="notifications-off-outline" size={48} color={Colors.primary} />}
      title={
        filter === 'unread' ? 'All caught up!' : 
        filter === 'high' ? 'No urgent notifications' : 
        'No notifications yet'
      }
      description={
        filter === 'unread' ? 'You\'ve read all your notifications' :
        filter === 'high' ? 'No high priority items need attention' :
        'Tap the button above to simulate a push notification'
      }
      style={styles.emptyContainer}
    />
  );

  const filteredNotifications = getFilteredNotifications();
  const unreadCount = notifications.filter(n => !n.isRead).length;
  const highPriorityCount = notifications.filter(n => n.priority === 'high').length;

  return (
    <Screen>
      {/* Modern Header */}
      <ScreenHeader
        title="Notifications"
        subtitle="Stay updated with your leads"
        rightAction={unreadCount > 0 ? {
          icon: <Icon name="checkmark-done" size={20} color={Colors.primary} />,
          onPress: markAllAsRead,
        } : undefined}
      />

      {/* Modern Filter Pills */}
      <Section style={styles.filterSection}>
        <Stack direction="horizontal" spacing="sm" style={styles.filterContainer}>
          <FilterChip title="All" value="all" isActive={filter === 'all'} />
          <FilterChip title="Unread" value="unread" count={unreadCount} isActive={filter === 'unread'} />
          <FilterChip title="Urgent" value="high" count={highPriorityCount} isActive={filter === 'high'} />
        </Stack>
      </Section>

      {/* Quick Action Card */}
      <Section>
        <Card style={styles.quickActionCard}>
          <TouchableOpacity
            style={styles.quickActionContent}
            onPress={handleSimulateNotification}
            activeOpacity={0.9}
          >
            <Stack direction="horizontal" spacing="md" align="center">
              <Animated.View
                style={[
                  styles.quickActionIcon,
                  { transform: [{ rotate: bellRotation }] },
                ]}
              >
                <Icon name="notifications" size={24} color={Colors.primary} />
              </Animated.View>
              
              <Stack spacing="xs" style={styles.quickActionText}>
                <Typography variant="subhead" weight="bold" color="primary">
                  Test Notification
                </Typography>
                <Typography variant="caption" color="secondary">
                  Simulate a new lead notification
                </Typography>
              </Stack>
              
              <Icon name="play-circle" size={24} color={Colors.primary} />
            </Stack>
          </TouchableOpacity>
        </Card>
      </Section>

      {/* Notifications List */}
      <FlatList
        data={filteredNotifications}
        renderItem={renderNotification}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[Colors.primary]}
            tintColor={Colors.primary}
          />
        }
        ListEmptyComponent={renderEmpty}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListFooterComponent={renderDeclinedSection}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  // Modern Filter Section
  filterSection: {
    backgroundColor: Colors.background,
    paddingVertical: Spacing.sm,
  },
  filterContainer: {
    paddingHorizontal: Spacing.lg,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surfaceVariant,
    borderWidth: 1,
    borderColor: 'transparent',
    gap: Spacing.xs,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
    ...Shadow.sm,
  },
  filterBadge: {
    marginLeft: Spacing.xs,
  },

  // Modern Quick Action Card
  quickActionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  quickActionContent: {
    padding: Spacing.lg,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickActionText: {
    flex: 1,
  },

  // Modern Notification Cards
  notificationWrapper: {
    marginBottom: Spacing.md,
  },
  modernNotificationCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.lg,
    position: 'relative',
    ...Shadow.sm,
    borderWidth: 1,
    borderColor: Colors.borderLight,
    overflow: 'hidden',
  },
  unreadCard: {
    backgroundColor: Colors.primarySoft,
    borderColor: Colors.primary,
    borderWidth: 1.5,
  },
  declinedCard: {
    opacity: 0.6,
    backgroundColor: Colors.surfaceVariant,
  },
  urgentCard: {
    backgroundColor: Colors.error,
    borderColor: Colors.error,
    borderWidth: 2,
    ...Shadow.lg,
    elevation: 8,
  },

  // Urgent Card Enhancements
  urgentGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: Colors.error,
    borderRadius: BorderRadius.xl,
  },
  urgentBorder: {
    position: 'absolute',
    top: -1,
    left: -1,
    right: -1,
    bottom: -1,
    borderRadius: BorderRadius.xl + 1,
    borderWidth: 2,
    borderColor: Colors.error,
    opacity: 0.3,
  },
  urgentGlow: {
    position: 'absolute',
    top: -4,
    left: -4,
    right: -4,
    bottom: -4,
    borderRadius: BorderRadius.xl + 4,
    backgroundColor: Colors.error,
    opacity: 0.1,
    ...Shadow.primary,
  },

  // Card Content
  cardContent: {
    position: 'relative',
    zIndex: 1,
  },

  // Enhanced Icon Container
  modernIconContainer: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  urgentIconContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
    ...Shadow.md,
  },
  urgentPulse: {
    position: 'absolute',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: Colors.surface,
    ...Shadow.sm,
  },

  // Enhanced Content
  modernContentContainer: {
    flex: 1,
  },
  headerRow: {
    flex: 1,
  },
  
  // Category Pill
  categoryPill: {
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  urgentCategoryPill: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
  modernCategory: {
    letterSpacing: 0.8,
    fontSize: 10,
  },

  // Urgent Badge
  urgentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: BorderRadius.full,
    gap: Spacing.xxs,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },

  // Timestamp
  timestamp: {
    opacity: 0.8,
  },

  // Enhanced Title
  modernTitle: {
    lineHeight: 22,
  },
  urgentTitle: {
    textShadowColor: 'rgba(0, 0, 0, 0.1)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  urgentText: {
    opacity: 0.9,
  },

  // Location Row
  locationRow: {
    opacity: 0.9,
  },

  // Enhanced Action Indicators
  actionRequiredBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.warningLight,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.md,
    alignSelf: 'flex-start',
    gap: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.warning,
    position: 'relative',
  },
  urgentActionBanner: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderColor: 'rgba(255, 255, 255, 0.3)',
    ...Shadow.sm,
  },
  actionPulse: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.white,
    opacity: 0.8,
  },
  
  declinedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorLight,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
    gap: Spacing.xs,
  },

  // Enhanced Action Menu
  actionMenu: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.surfaceVariant,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.xs,
  },
  urgentActionMenu: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },

  // Modern Declined Section
  declinedSection: {
    marginTop: Spacing.xl,
  },
  declinedSectionCard: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    ...Shadow.md,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  declinedIconContainer: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.errorLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declinedLeadItem: {
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  declinedAvatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.gray400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  declinedLeadInfo: {
    flex: 1,
  },
  viewMoreButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.md,
    gap: Spacing.xs,
  },

  // List Styles
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.section,
  },
  separator: {
    height: Spacing.xs,
  },

  // Empty State
  emptyContainer: {
    paddingVertical: Spacing.xxxxl,
    paddingHorizontal: Spacing.xl,
  },
});
