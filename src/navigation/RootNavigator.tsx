import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { AdvancedFiltersScreen } from '../screens/AdvancedFiltersScreen';
import { AIAssistantScreen } from '../screens/AIAssistantScreen';
import { ChatConversationScreen } from '../screens/ChatConversationScreen';
import { FamilyModeScreen } from '../screens/FamilyModeScreen';
import {
  ActivityScreen,
  EditProfileScreen,
  HelpScreen,
  PartnerPreferencesScreen,
  PrivacyScreen,
  SettingsScreen,
} from '../screens/InfoScreens';
import { ShortlistedScreen, VisitorsScreen } from '../screens/ListScreens';
import { NotificationsScreen } from '../screens/NotificationsScreen';
import { ProfileDetailScreen } from '../screens/ProfileDetailScreen';
import { SuccessStoriesScreen } from '../screens/SuccessStoriesScreen';
import { SwipeMatchScreen } from '../screens/SwipeMatchScreen';
import { PremiumScreen } from '../screens/UtilityScreens';
import { WeddingPlannerScreen } from '../screens/WeddingPlannerScreen';
import { MainTabNavigator } from './MainTabNavigator';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="SuccessStories" component={SuccessStoriesScreen} />
      <Stack.Screen name="SwipeMatch" component={SwipeMatchScreen} />
      <Stack.Screen name="AIAssistant" component={AIAssistantScreen} />
      <Stack.Screen name="AdvancedFilters" component={AdvancedFiltersScreen} />
      <Stack.Screen name="WeddingPlanner" component={WeddingPlannerScreen} />
      <Stack.Screen name="FamilyMode" component={FamilyModeScreen} />
      <Stack.Screen
        name="ProfileDetail"
        component={ProfileDetailScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen
        name="ChatConversation"
        component={ChatConversationScreen}
        options={{ animation: 'slide_from_right' }}
      />
      <Stack.Screen name="Premium" component={PremiumScreen} />
      <Stack.Screen name="Shortlisted" component={ShortlistedScreen} />
      <Stack.Screen name="Visitors" component={VisitorsScreen} />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} />
      <Stack.Screen name="PartnerPreferences" component={PartnerPreferencesScreen} />
      <Stack.Screen name="Privacy" component={PrivacyScreen} />
      <Stack.Screen name="Activity" component={ActivityScreen} />
      <Stack.Screen name="Help" component={HelpScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}
