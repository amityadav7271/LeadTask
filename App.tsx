import React, { useEffect } from 'react';
import { StatusBar, StyleSheet, LogBox } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppProvider, notificationContextRef } from './src/context/AppContext';
import { AppNavigator, navigationRef } from './src/navigation/AppNavigator';
import { Colors } from './src/constants/theme';
import { notificationService } from './src/services/notifications';
import { NotificationData } from './src/types';

LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
]);

function App(): React.JSX.Element {
  useEffect(() => {
    const initNotifications = async () => {
      try {
        await notificationService.initialize();

        notificationService.setOnNotificationOpened((notification: NotificationData) => {
          console.log('Notification opened:', notification);

          if (notificationContextRef.setCurrentNotification) {
            notificationContextRef.setCurrentNotification(notification);
          }
          if (notificationContextRef.setShowNotification) {
            notificationContextRef.setShowNotification(true);
          }

          if (navigationRef.current?.isReady()) {
            navigationRef.current.navigate('FullScreenNotification');
          }
        });

        console.log('Notification service initialized successfully');
      } catch (error) {
        console.error('Failed to initialize notifications:', error);
      }
    };

    initNotifications();
  }, []);

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaProvider>
        <AppProvider>
          <StatusBar
            barStyle="dark-content"
            backgroundColor={Colors.surface}
          />
          <AppNavigator />
        </AppProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;