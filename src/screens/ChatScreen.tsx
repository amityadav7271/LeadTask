import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Animated,
  StatusBar,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';

import { 
  LeadCard, 
  Typography, 
  Badge, 
  IconButton,
  StatusIndicator,
  Card
} from '../components/common';
import { 
  Screen, 
  Stack, 
  Section
} from '../components/layout';
import { ChatMessage } from '../types';
import { mockChatAPIResponse } from '../data/mockData';
import {
  Colors,
  Spacing,
  FontSize,
  FontWeight,
  BorderRadius,
  Shadow,
} from '../constants/theme';

const { width: screenWidth } = Dimensions.get('window');

export const ChatScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      type: 'bot',
      content: "Hello! I'm your AI assistant. I can help you find and manage leads. Try asking me something!",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animation
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
  }, []);

  useEffect(() => {
    if (isLoading) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 0.4, duration: 600, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        ])
      );
      pulse.start();
      return () => pulse.stop();
    }
  }, [isLoading, pulseAnim]);

  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      type: 'user',
      content: inputText.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const leads = await mockChatAPIResponse(inputText);
      const botResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'leads',
        leads,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, botResponse]);
    } catch {
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: 'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const formatTime = (date: Date) =>
    date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });

  const MessageItem = ({ item, index }: { item: ChatMessage; index: number }) => {
    const showTimestamp =
      index === 0 || messages[index - 1].timestamp.getTime() - item.timestamp.getTime() > 300000;

    if (item.type === 'user') {
      return (
        <Animated.View 
          style={[
            styles.messageWrapper,
            { opacity: fadeAnim }
          ]}
        >
          {showTimestamp && (
            <Typography variant="caption" color="tertiary" align="center" style={styles.timestamp}>
              {formatTime(item.timestamp)}
            </Typography>
          )}
          <View style={styles.userMessageContainer}>
            <Card variant="default" padding="md" style={styles.userMessage}>
              <Typography variant="body" color="inverse">
                {item.content}
              </Typography>
            </Card>
            <View style={styles.userAvatar}>
              <Icon name="person" size={16} color={Colors.white} />
            </View>
          </View>
        </Animated.View>
      );
    }

    if (item.type === 'leads' && item.leads) {
      return (
        <Animated.View 
          style={[
            styles.messageWrapper,
            { opacity: fadeAnim }
          ]}
        >
          {showTimestamp && (
            <Typography variant="caption" color="tertiary" align="center" style={styles.timestamp}>
              {formatTime(item.timestamp)}
            </Typography>
          )}
          <View style={styles.botMessageContainer}>
            <View style={styles.botAvatar}>
              <Icon name="sparkles" size={18} color={Colors.white} />
            </View>
            <View style={styles.leadsContainer}>
              <Card variant="highlighted" padding="md" style={styles.leadsHeader}>
                <Stack direction="horizontal" spacing="sm" align="center">
                  <Icon name="people" size={16} color={Colors.primary} />
                  <Typography variant="subhead" weight="semibold" color="primary">
                    Found {item.leads.length} matching lead{item.leads.length !== 1 ? 's' : ''}
                  </Typography>
                </Stack>
              </Card>
              <Stack spacing="sm" style={styles.leadsGrid}>
                {item.leads.map(lead => (
                  <LeadCard 
                    key={lead.id} 
                    lead={lead} 
                    highlighted={lead.matchScore > 80} 
                    compact 
                  />
                ))}
              </Stack>
            </View>
          </View>
        </Animated.View>
      );
    }

    return (
      <Animated.View 
        style={[
          styles.messageWrapper,
          { opacity: fadeAnim }
        ]}
      >
        {showTimestamp && (
          <Typography variant="caption" color="tertiary" align="center" style={styles.timestamp}>
            {formatTime(item.timestamp)}
          </Typography>
        )}
        <View style={styles.botMessageContainer}>
          <View style={styles.botAvatar}>
            <Icon name="sparkles" size={18} color={Colors.white} />
          </View>
          <Card variant="default" padding="md" style={styles.botMessage}>
            <Typography variant="body">
              {item.content}
            </Typography>
          </Card>
        </View>
      </Animated.View>
    );
  };

  const TypingIndicator = () =>
    !isLoading ? null : (
      <View style={styles.botMessageContainer}>
        <View style={styles.botAvatar}>
          <Icon name="sparkles" size={18} color={Colors.white} />
        </View>
        <Card variant="default" padding="md" style={styles.typingIndicator}>
          <Stack direction="horizontal" spacing="sm" align="center">
            <Animated.View style={[styles.typingDot, { opacity: pulseAnim }]} />
            <Animated.View style={[styles.typingDot, { opacity: pulseAnim }]} />
            <Animated.View style={[styles.typingDot, { opacity: pulseAnim }]} />
            <Typography variant="footnote" color="secondary">
              AI is thinking...
            </Typography>
          </Stack>
        </Card>
      </View>
    );

  const QuickActionButton = ({ icon, label, query }: { icon: string; label: string; query: string }) => (
    <TouchableOpacity 
      style={styles.quickActionButton} 
      onPress={() => setInputText(query)}
      activeOpacity={0.8}
    >
      <View style={styles.quickActionIcon}>
        <Icon name={icon as any} size={16} color={Colors.primary} />
      </View>
      <Typography variant="footnote" weight="semibold" color="primary">
        {label}
      </Typography>
    </TouchableOpacity>
  );

  const quickActions = [
    { icon: 'location-outline', label: 'Nearby Leads', query: 'Show me nearby leads' },
    { icon: 'trophy-outline', label: 'Top Performers', query: 'Find top scoring leads' },
    { icon: 'star-outline', label: 'Best Matches', query: 'Show best matching leads' },
    { icon: 'analytics-outline', label: 'Analytics', query: 'Show lead analytics' },
  ];

  return (
    <Screen backgroundColor={Colors.background}>
      {/* Enhanced Header */}
      <View style={[styles.header, { paddingTop: insets.top + Spacing.md }]}>
        <Stack direction="horizontal" spacing="md" align="center">
          <View style={styles.aiIndicator}>
            <Icon name="sparkles" size={24} color={Colors.primary} />
            <View style={styles.aiIndicatorGlow} />
          </View>
          <Stack>
            <Typography variant="title3" weight="bold">
              AI Assistant
            </Typography>
            <Stack direction="horizontal" spacing="xs" align="center">
              <StatusIndicator status="online" size="sm" animated />
              <Typography variant="caption" color="success" weight="medium">
                Ready to help
              </Typography>
            </Stack>
          </Stack>
        </Stack>
        
        <IconButton
          variant="ghost"
          size="md"
          onPress={() => console.log('Menu pressed')}
        >
          <Icon name="ellipsis-vertical" size={20} color={Colors.textSecondary} />
        </IconButton>
      </View>

      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={MessageItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
          ListFooterComponent={TypingIndicator}
        />

        {/* Enhanced Quick Actions */}
        <Section variant="card" spacing="none" style={styles.quickActionsSection}>
          <Stack spacing="md">
            <Typography variant="caption" weight="bold" color="tertiary" style={styles.quickActionsLabel}>
              QUICK ACTIONS
            </Typography>
            <View style={styles.quickActions}>
              {quickActions.map((action, idx) => (
                <QuickActionButton key={idx} {...action} />
              ))}
            </View>
          </Stack>
        </Section>

        {/* Enhanced Input */}
        <View style={styles.inputWrapper}>
          <Card variant="default" padding="sm" style={styles.inputCard}>
            <Stack direction="horizontal" spacing="sm" align="flex-end">
              <TextInput
                style={styles.input}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Ask me about leads, analytics, or anything else..."
                placeholderTextColor={Colors.textTertiary}
                multiline
                maxLength={500}
              />
              <TouchableOpacity
                style={[
                  styles.sendButton,
                  (!inputText.trim() || isLoading) && styles.sendButtonDisabled,
                ]}
                onPress={handleSend}
                disabled={!inputText.trim() || isLoading}
                activeOpacity={0.8}
              >
                <Icon
                  name="arrow-up"
                  size={20}
                  color={!inputText.trim() || isLoading ? Colors.textTertiary : Colors.white}
                />
              </TouchableOpacity>
            </Stack>
          </Card>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.lg,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  
  aiIndicator: {
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    ...Shadow.sm,
  },
  aiIndicatorGlow: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: BorderRadius.xl,
    backgroundColor: Colors.primary,
    opacity: 0.1,
  },

  keyboardAvoid: {
    flex: 1,
  },
  
  messageList: {
    padding: Spacing.lg,
    paddingBottom: Spacing.md,
  },
  
  messageWrapper: {
    marginBottom: Spacing.lg,
  },
  
  timestamp: {
    marginBottom: Spacing.md,
  },
  
  userMessageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    gap: Spacing.sm,
  },
  
  userMessage: {
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.xl,
    borderBottomRightRadius: Spacing.xs,
    maxWidth: '75%',
    ...Shadow.primary,
  },
  
  userAvatar: {
    width: 28,
    height: 28,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  botMessageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
  },
  
  botAvatar: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.lg,
    backgroundColor: Colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.success,
  },
  
  botMessage: {
    borderRadius: BorderRadius.xl,
    borderBottomLeftRadius: Spacing.xs,
    maxWidth: '75%',
  },
  
  leadsContainer: {
    flex: 1,
    marginRight: Spacing.lg,
  },
  
  leadsHeader: {
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
  },
  
  leadsGrid: {
    // Grid styles handled by Stack component
  },
  
  typingIndicator: {
    borderRadius: BorderRadius.xl,
    maxWidth: '75%',
  },
  
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.secondary,
  },

  quickActionsSection: {
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
  },
  
  quickActionsLabel: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
  },
  
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primarySoft,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    gap: Spacing.xs,
  },
  
  quickActionIcon: {
    width: 24,
    height: 24,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  inputWrapper: {
    padding: Spacing.md,
    backgroundColor: Colors.surface,
  },
  
  inputCard: {
    // Card styles handled by Card component
  },
  
  input: {
    flex: 1,
    fontSize: FontSize.body,
    color: Colors.textPrimary,
    maxHeight: 100,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.sm,
  },
  
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadow.primary,
  },
  
  sendButtonDisabled: {
    backgroundColor: Colors.gray200,
    shadowOpacity: 0,
    elevation: 0,
  },
});
