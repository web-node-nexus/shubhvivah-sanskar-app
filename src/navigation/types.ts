import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Landing: undefined;
  Login: { email?: string } | undefined;
  Register: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Matches: undefined;
  Om: undefined;
  Chats: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<MainTabParamList> | undefined;
  Notifications: undefined;
  SuccessStories: undefined;
  ProfileDetail: { profileId: string };
  ChatConversation: { profileId: string };
  Premium: { title?: string } | undefined;
  Generic: { title: string; description?: string };
  EditProfile: undefined;
  PartnerPreferences: undefined;
  Privacy: undefined;
  Activity: undefined;
  Help: undefined;
  Settings: undefined;
  Shortlisted: undefined;
  Visitors: undefined;
  SwipeMatch: undefined;
  AIAssistant: undefined;
  AdvancedFilters: undefined;
  WeddingPlanner: undefined;
  FamilyMode: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
