import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import notifee, {
  AndroidImportance,
  AndroidVisibility,
  AndroidCategory,
  EventType,
  Event,
  Notification,
} from '@notifee/react-native';
import { Platform, PermissionsAndroid, NativeModules } from 'react-native';
import { Lead, NotificationData } from '../types/index';

const { FullScreenModule } = NativeModules;

const CHANNEL_ID = 'lead_alerts';

export interface NotificationPayload {
  leadId: string;
  leadName: string;
  location: string;
  matchScore: number;
  phone?: string;
  email?: string;
  latitude?: number;
  longitude?: number;
}

class NotificationService {
  private isInitialized = false;
  private onNotificationOpenedCallback: ((notification: NotificationData) => void) | null = null;

  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    await this.createNotificationChannel();

    await this.requestPermissions();

    await this.getFCMToken();

    this.setupForegroundHandler();

    this.setupNotifeeHandlers();

    await this.checkInitialNotification();

    this.isInitialized = true;
    console.log('Notification service initialized');
  }

  private async createNotificationChannel(): Promise<void> {
    if (Platform.OS === 'android') {
      await notifee.createChannel({
        id: CHANNEL_ID,
        name: 'Lead Alerts',
        description: 'Notifications for new lead assignments',
        importance: AndroidImportance.HIGH,
        visibility: AndroidVisibility.PUBLIC,
        sound: 'default',
        vibration: true,
        vibrationPattern: [300, 500, 300, 500],
        lights: true,
        lightColor: '#5B4CDB',
      });
      console.log('Notification channel created');
    }
  }

  private async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      if (Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      }
      return true;
    }

    const authStatus = await messaging().requestPermission();
    return (
      authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
      authStatus === messaging.AuthorizationStatus.PROVISIONAL
    );
  }

  async getFCMToken(): Promise<string | null> {
    try {
      const token = await messaging().getToken();
      console.log('FCM Token:', token);
      return token;
    } catch (error) {
      console.error('Failed to get FCM token:', error);
      return null;
    }
  }

  private setupForegroundHandler(): void {
    messaging().onMessage(async (remoteMessage: FirebaseMessagingTypes.RemoteMessage) => {
      console.log('Foreground message received:', remoteMessage);
      await this.displayFullScreenNotification(remoteMessage);
    });
  }

  private setupNotifeeHandlers(): void {
    notifee.onForegroundEvent((event: Event) => {
      this.handleNotifeeEvent(event);
    });
  }

  private handleNotifeeEvent(event: Event): void {
    const { type, detail } = event;

    switch (type) {
      case EventType.DISMISSED:
        console.log('Notification dismissed:', detail.notification?.id);
        break;

      case EventType.PRESS:
        console.log('Notification pressed:', detail.notification?.id);
        this.handleNotificationPress(detail.notification);
        break;

      case EventType.ACTION_PRESS:
        console.log('Notification action pressed:', detail.pressAction?.id);
        if (detail.pressAction?.id === 'accept') {
          this.handleNotificationPress(detail.notification);
        } else if (detail.pressAction?.id === 'decline') {
          if (detail.notification?.id) {
            notifee.cancelNotification(detail.notification.id);
          }
        }
        break;

      case EventType.DELIVERED:
        console.log('Notification delivered:', detail.notification?.id);
        break;

      default:
        console.log('Notification event type:', type, detail.notification?.id);
        if (type === 8) {
          console.log('Full screen action triggered');
          this.handleNotificationPress(detail.notification);
        }
        break;
    }
  }

  private handleNotificationPress(notification: Notification | undefined): void {
    if (!notification?.data) return;

    const notificationData = this.parseNotificationData(notification.data as Record<string, string>);
    if (this.onNotificationOpenedCallback) {
      this.onNotificationOpenedCallback(notificationData);
    }
  }

  private async checkInitialNotification(): Promise<void> {
    const initialNotification = await notifee.getInitialNotification();
    if (initialNotification) {
      console.log('App opened from notification:', initialNotification.notification.id);
      setTimeout(() => {
        this.handleNotificationPress(initialNotification.notification);
      }, 1000);
    }

    const remoteMessage = await messaging().getInitialNotification();
    if (remoteMessage) {
      console.log('App opened from FCM notification:', remoteMessage.messageId);
    }
  }

  private parseNotificationData(data: Record<string, string>): NotificationData {
    const lead: Lead = {
      id: data.leadId || `lead-${Date.now()}`,
      name: data.leadName || 'Unknown Lead',
      location: data.location || 'Unknown Location',
      matchScore: parseInt(data.matchScore, 10) || 75,
      latitude: parseFloat(data.latitude) || 19.076,
      longitude: parseFloat(data.longitude) || 72.8777,
      phone: data.phone || undefined,
      email: data.email || undefined,
      status: 'pending',
    };

    return {
      id: `notif-${Date.now()}`,
      leadName: lead.name,
      location: lead.location,
      lead,
      timestamp: new Date(),
    };
  }

  async displayFullScreenNotification(
    remoteMessage?: FirebaseMessagingTypes.RemoteMessage,
    localData?: NotificationPayload
  ): Promise<string> {
    const data = remoteMessage?.data || localData;

    if (!data) {
      throw new Error('No notification data provided');
    }

    const leadName = (data.leadName as string) || 'New Lead';
    const location = (data.location as string) || 'Unknown Location';
    const matchScore = parseInt((data.matchScore as string) || '75', 10);

    const notificationData: Record<string, string> = {
      leadId: (data.leadId as string) || `lead-${Date.now()}`,
      leadName,
      location,
      matchScore: matchScore.toString(),
      latitude: (data.latitude?.toString()) || '19.076',
      longitude: (data.longitude?.toString()) || '72.8777',
      phone: (data.phone as string) || '',
      email: (data.email as string) || '',
    };

    const notificationId = await notifee.displayNotification({
      id: `lead-notification-${Date.now()}`,
      title: 'Incoming Lead',
      body: `${leadName} - ${location}\nMatch Score: ${matchScore}%`,
      data: notificationData,
      android: {
        channelId: CHANNEL_ID,
        fullScreenAction: {
          id: 'default',
          launchActivity: 'com.leadtrack.FullScreenNotificationActivity',
        },
        pressAction: {
          id: 'default',
          launchActivity: 'com.leadtrack.FullScreenNotificationActivity',
        },
        importance: AndroidImportance.HIGH,
        sound: 'default',
        vibrationPattern: [300, 500, 300, 500],
      },
      ios: {
        sound: 'default',
        interruptionLevel: 'timeSensitive',
      },
    });

    console.log('Displayed notification:', notificationId);
    return notificationId;
  }

  async displayLocalNotification(payload: NotificationPayload): Promise<string> {
    if (Platform.OS === 'android' && FullScreenModule) {
      FullScreenModule.showFullScreenNotification({
        leadId: payload.leadId,
        leadName: payload.leadName,
        location: payload.location,
        matchScore: payload.matchScore.toString(),
        phone: payload.phone || '',
        email: payload.email || '',
        latitude: payload.latitude?.toString() || '',
        longitude: payload.longitude?.toString() || '',
      });
      return `fullscreen-${Date.now()}`;
    }
    return this.displayFullScreenNotification(undefined, payload);
  }

  setOnNotificationOpened(callback: (notification: NotificationData) => void): void {
    this.onNotificationOpenedCallback = callback;
  }

  async cancelNotification(notificationId: string): Promise<void> {
    await notifee.cancelNotification(notificationId);
  }

  async cancelAllNotifications(): Promise<void> {
    await notifee.cancelAllNotifications();
  }

  onTokenRefresh(callback: (token: string) => void): () => void {
    return messaging().onTokenRefresh(callback);
  }
}

export const notificationService = new NotificationService();
