import { Lead } from '../types';
import { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  OCR: undefined;
  Chat: undefined;
  Notifications: undefined;
  Location: undefined;
  Dashboard: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  LeadDetails: { lead: Lead };
  FullScreenNotification: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
