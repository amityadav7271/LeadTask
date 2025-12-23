
import { ChatScreen } from '../screens/ChatScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { LocationScreen } from '../screens/LocationScreen';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { OCRScreen } from '../screens/OCRScreen';
import { MainTabParamList } from './types';
  
  type TabConfig = {
    name: keyof MainTabParamList;
    title: string;
    component: React.ComponentType<any>;
    icon: {
      active: string;
      inactive: string;
    };
  };
  
  export const TAB_CONFIG: TabConfig[] = [
    {
      name: 'Dashboard',
      title: 'Leads',
      component: DashboardScreen,
      icon: { active: 'grid', inactive: 'grid-outline' },
    },
    {
      name: 'Location',
      title: 'Map',
      component: LocationScreen,
      icon: { active: 'location', inactive: 'location-outline' },
    },
    {
      name: 'OCR',
      title: 'Scan',
      component: OCRScreen,
      icon: { active: 'scan', inactive: 'scan-outline' },
    },
    {
      name: 'Chat',
      title: 'AI Chat',
      component: ChatScreen,
      icon: { active: 'chatbubbles', inactive: 'chatbubbles-outline' },
    },
    {
      name: 'Notifications',
      title: 'Alerts',
      component: NotificationsScreen,
      icon: { active: 'notifications', inactive: 'notifications-outline' },
    },
  ];
  