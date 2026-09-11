import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Alert } from 'react-native';
import {
  INITIAL_NOTIFICATIONS,
  currentUser as defaultUser,
  defaultAdvancedFilters,
  initialChats,
  profiles as defaultProfiles,
} from '../data/mockData';
import {
  AdvancedFilters,
  AppNotification,
  Chat,
  ChatMessage,
  MatchTab,
  Profile,
  ProfileFilter,
  SwipeAction,
  User,
} from '../types';
import { filterByAdvanced, calcProfileCompletion } from '../utils/helpers';
import { defaultAvatarForGender, resolveMediaUrl } from '../utils/media';
import { getApiToken, setApiToken } from '../services/apiClient';
import {
  apiLogout,
  ApiUser,
  loginWithFallback,
  registerWithFallback,
} from '../services/authService';

const STORAGE_KEY = '@subhvivah_app_state';

function mapApiUser(apiUser: ApiUser, prev?: User): User {
  const photoUrl = resolveMediaUrl(
    apiUser.profile_photo_url || apiUser.profile_photo || prev?.imageUri,
  );
  const base: User = {
    ...defaultUser,
    ...(prev ?? {}),
    id: String(apiUser.id),
    name: apiUser.name || prev?.name || '',
    email: apiUser.email || prev?.email || '',
    phone: apiUser.phone || prev?.phone || '',
    city: apiUser.city || prev?.city || '',
    profession: apiUser.profession || prev?.profession || '',
    age: apiUser.age ?? prev?.age ?? null,
    isPremium: prev?.isPremium ?? false,
    imageUri: photoUrl,
    image: photoUrl
      ? null
      : prev?.image ?? defaultAvatarForGender(apiUser.gender),
  };
  return {
    ...base,
    profileCompletion:
      typeof apiUser.profile_completion === 'number'
        ? apiUser.profile_completion
        : calcProfileCompletion(base),
  };
}

type AppState = {
  isAuthenticated: boolean;
  user: User;
  profiles: Profile[];
  shortlisted: string[];
  interests: string[];
  superInterests: string[];
  skipped: string[];
  chats: Chat[];
  visitors: string[];
  searchQuery: string;
  notifications: AppNotification[];
  profileFilter: ProfileFilter;
  advancedFilters: AdvancedFilters;
};

type AppContextValue = AppState & {
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (
    name: string,
    email: string,
    phone: string,
    password: string,
    passwordConfirmation: string,
  ) => Promise<boolean>;
  logout: () => Promise<void>;
  toggleShortlist: (profileId: string) => void;
  sendInterest: (profileId: string) => void;
  handleSwipe: (profileId: string, action: SwipeAction) => void;
  getProfile: (id: string) => Profile | undefined;
  getFilteredMatches: (tab: MatchTab) => Profile[];
  searchProfiles: (query: string) => Profile[];
  getChatForProfile: (profileId: string) => Chat | undefined;
  sendMessage: (
    profileId: string,
    text: string,
    type?: ChatMessage['type'],
    extras?: { mediaUri?: string; durationSec?: number },
  ) => void;
  updateUser: (patch: Partial<User>) => void;
  activatePremium: (tier: NonNullable<User['premiumTier']>) => void;
  setSearchQuery: (query: string) => void;
  setProfileFilter: (filter: ProfileFilter) => void;
  setAdvancedFilters: (filters: AdvancedFilters) => void;
  isShortlisted: (profileId: string) => boolean;
  hasInterest: (profileId: string) => boolean;
  getUnreadCount: () => number;
  getUnreadNotificationCount: () => number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  clearAllNotifications: () => void;
  removeNotification: (id: string) => void;
};

const defaultState: AppState = {
  isAuthenticated: false,
  user: defaultUser,
  profiles: defaultProfiles,
  shortlisted: [],
  interests: [],
  superInterests: [],
  skipped: [],
  chats: initialChats,
  visitors: ['p1', 'p3', 'p5'],
  searchQuery: '',
  notifications: INITIAL_NOTIFICATIONS,
  profileFilter: 'all',
  advancedFilters: defaultAdvancedFilters,
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(defaultState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as AppState;
          setState({
            ...defaultState,
            ...parsed,
            profiles: defaultProfiles,
            user: { ...defaultUser, ...(parsed.user ?? {}) },
            notifications: parsed.notifications?.length
              ? parsed.notifications
              : INITIAL_NOTIFICATIONS,
            advancedFilters: {
              ...defaultAdvancedFilters,
              ...(parsed.advancedFilters ?? {}),
            },
            superInterests: parsed.superInterests ?? [],
            skipped: parsed.skipped ?? [],
          });
        }

        const token = await getApiToken();
        if (token) {
          // Live website session auth: keep locally saved user profile.
          setState((prev) => ({
            ...prev,
            isAuthenticated: true,
            profiles: defaultProfiles,
          }));
        }
      } catch {
        // ignore corrupt storage
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const persist = useCallback(async (next: AppState) => {
    setState(next);
    const { profiles: _, ...toSave } = next;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const normalized = email.trim().toLowerCase();
    const pass = password.trim();
    if (!normalized || !pass) return false;

    try {
      const data = await loginWithFallback(normalized, pass);
      setState((prev) => {
        const next = {
          ...prev,
          isAuthenticated: true,
          user: mapApiUser(data.user, prev.user),
          profiles: defaultProfiles,
        };
        const { profiles: _, ...toSave } = next;
        AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
        return next;
      });
      return true;
    } catch (err: any) {
      const msg =
        err?.errors?.email?.[0] ||
        err?.message ||
        'Login failed. Please check your credentials.';
      Alert.alert('Login Failed', msg);
      return false;
    }
  }, []);

  const register = useCallback(
    async (
      name: string,
      email: string,
      phone: string,
      password: string,
      passwordConfirmation: string,
    ) => {
      try {
        await registerWithFallback({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: phone.trim(),
          password: password.trim(),
          password_confirmation: passwordConfirmation.trim(),
        });
        return true;
      } catch (err: any) {
        const firstError =
          err?.errors?.email?.[0] ||
          err?.errors?.phone?.[0] ||
          err?.errors?.password?.[0] ||
          err?.message ||
          'Registration failed.';
        Alert.alert('Registration Failed', firstError);
        return false;
      }
    },
    [],
  );

  const logout = useCallback(async () => {
    try {
      await apiLogout();
    } catch {
      await setApiToken(null);
    }
    await AsyncStorage.removeItem(STORAGE_KEY);
    setState({ ...defaultState, isAuthenticated: false });
  }, []);

  const toggleShortlist = useCallback(
    (profileId: string) => {
      const shortlisted = state.shortlisted.includes(profileId)
        ? state.shortlisted.filter((id) => id !== profileId)
        : [...state.shortlisted, profileId];
      persist({ ...state, shortlisted });
    },
    [persist, state],
  );

  const sendInterest = useCallback(
    (profileId: string) => {
      if (state.interests.includes(profileId)) {
        Alert.alert('Interest Sent', 'You have already expressed interest.');
        return;
      }
      persist({ ...state, interests: [...state.interests, profileId] });
      Alert.alert('Interest Sent', 'Your interest has been sent successfully!');
    },
    [persist, state],
  );

  const getProfile = useCallback(
    (id: string) => state.profiles.find((p) => p.id === id),
    [state.profiles],
  );

  const applyProfileFilter = useCallback(
    (list: Profile[]) => {
      let next = filterByAdvanced(list, state.advancedFilters);
      if (state.profileFilter === 'premium') {
        next = next.filter((p) => p.isPremium);
      } else if (state.profileFilter === 'verified') {
        next = next.filter((p) => p.verified);
      } else if (state.profileFilter === 'nearby') {
        next = next.filter((p) => (p.distanceKm ?? 100) <= 50);
      }
      return next;
    },
    [state.profileFilter, state.advancedFilters],
  );

  const getFilteredMatches = useCallback(
    (tab: MatchTab) => {
      let list = applyProfileFilter([...state.profiles]);
      if (tab === 'new') list = list.filter((p) => p.isNew);
      if (tab === 'shortlisted')
        list = list.filter((p) => state.shortlisted.includes(p.id));
      if (tab === 'premium') list = list.filter((p) => p.isPremium);
      if (state.searchQuery.trim()) {
        const q = state.searchQuery.toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.city.toLowerCase().includes(q) ||
            p.profession.toLowerCase().includes(q),
        );
      }
      return list;
    },
    [state.profiles, state.searchQuery, state.shortlisted, applyProfileFilter],
  );

  const searchProfiles = useCallback(
    (query: string) => {
      const q = query.toLowerCase().trim();
      let list = applyProfileFilter([...state.profiles]);
      if (!q) return list;
      return list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.profession.toLowerCase().includes(q) ||
          p.id.toLowerCase().includes(q),
      );
    },
    [state.profiles, applyProfileFilter],
  );

  const getChatForProfile = useCallback(
    (profileId: string) => state.chats.find((c) => c.profileId === profileId),
    [state.chats],
  );

  const sendMessage = useCallback(
    (
      profileId: string,
      text: string,
      type: ChatMessage['type'] = 'text',
      extras?: { mediaUri?: string; durationSec?: number },
    ) => {
      const trimmed = text.trim();
      if (!trimmed && !extras?.mediaUri) return;

      const now = new Date();
      const time = now.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      });

      const newMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        text: trimmed || (type === 'photo' ? '📷 Photo' : type === 'file' ? '📎 File' : type === 'voice' ? '🎤 Voice note' : ''),
        sent: true,
        time,
        read: false,
        type,
        mediaUri: extras?.mediaUri,
        durationSec: extras?.durationSec,
      };

      const existing = state.chats.find((c) => c.profileId === profileId);
      let chats: Chat[];

      if (existing) {
        chats = state.chats.map((c) =>
          c.profileId === profileId
            ? { ...c, messages: [...c.messages, newMsg], typing: true }
            : c,
        );
      } else {
        chats = [
          ...state.chats,
          {
            id: `c-${Date.now()}`,
            profileId,
            online: true,
            typing: true,
            messages: [newMsg],
          },
        ];
      }

      persist({ ...state, chats });

      setTimeout(() => {
        setState((prev) => {
          const reply: ChatMessage = {
            id: `m-reply-${Date.now()}`,
            text: 'Thank you for your message! I will get back to you soon.',
            sent: false,
            time: new Date().toLocaleTimeString('en-IN', {
              hour: '2-digit',
              minute: '2-digit',
            }),
            type: 'text',
          };
          const updated = prev.chats.map((c) =>
            c.profileId === profileId
              ? { ...c, typing: false, messages: [...c.messages, reply] }
              : c,
          );
          const next = { ...prev, chats: updated };
          const { profiles: _, ...toSave } = next;
          AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
          return next;
        });
      }, 1500);
    },
    [persist, state],
  );

  const updateUser = useCallback(
    (patch: Partial<User>) => {
      const merged = { ...state.user, ...patch };
      const user = {
        ...merged,
        profileCompletion: calcProfileCompletion(merged),
      };
      persist({ ...state, user });
    },
    [persist, state],
  );

  const activatePremium = useCallback(
    (tier: NonNullable<User['premiumTier']>) => {
      const user = {
        ...state.user,
        isPremium: true,
        premiumTier: tier,
      };
      persist({ ...state, user });
      Alert.alert('Premium Activated', `${tier.toUpperCase()} plan is now active on your account.`);
    },
    [persist, state],
  );

  const handleSwipe = useCallback(
    (profileId: string, action: SwipeAction) => {
      if (action === 'skip') {
        persist({
          ...state,
          skipped: [...new Set([...state.skipped, profileId])],
        });
        return;
      }
      if (action === 'interested' || action === 'premium') {
        const interests = state.interests.includes(profileId)
          ? state.interests
          : [...state.interests, profileId];
        persist({ ...state, interests });
        Alert.alert(
          action === 'premium' ? 'Premium Like Sent 💎' : 'Interest Sent ❤️',
          'Your interest has been sent successfully!',
        );
        return;
      }
      if (action === 'super') {
        const interests = state.interests.includes(profileId)
          ? state.interests
          : [...state.interests, profileId];
        const superInterests = state.superInterests.includes(profileId)
          ? state.superInterests
          : [...state.superInterests, profileId];
        persist({ ...state, interests, superInterests });
        Alert.alert('Super Interest ⭐', 'You sent a Super Interest!');
      }
    },
    [persist, state],
  );

  const setSearchQuery = useCallback((query: string) => {
    setState((prev) => ({ ...prev, searchQuery: query }));
  }, []);

  const setProfileFilter = useCallback((filter: ProfileFilter) => {
    setState((prev) => ({ ...prev, profileFilter: filter }));
  }, []);

  const setAdvancedFilters = useCallback((filters: AdvancedFilters) => {
    setState((prev) => ({ ...prev, advancedFilters: filters }));
  }, []);

  const markNotificationRead = useCallback(
    (id: string) => {
      setState((prev) => {
        const next = {
          ...prev,
          notifications: prev.notifications.map((n) =>
            n.id === id ? { ...n, read: true } : n,
          ),
        };
        const { profiles: _, ...toSave } = next;
        void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
        return next;
      });
    },
    [],
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => {
      const next = {
        ...prev,
        notifications: prev.notifications.map((n) => ({ ...n, read: true })),
      };
      const { profiles: _, ...toSave } = next;
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      return next;
    });
  }, []);

  const clearAllNotifications = useCallback(() => {
    setState((prev) => {
      const next = { ...prev, notifications: [] };
      const { profiles: _, ...toSave } = next;
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      return next;
    });
  }, []);

  const removeNotification = useCallback((id: string) => {
    setState((prev) => {
      const next = {
        ...prev,
        notifications: prev.notifications.filter((n) => n.id !== id),
      };
      const { profiles: _, ...toSave } = next;
      void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      return next;
    });
  }, []);

  const getUnreadNotificationCount = useCallback(() => {
    return state.notifications.filter((n) => !n.read).length;
  }, [state.notifications]);

  const isShortlisted = useCallback(
    (profileId: string) => state.shortlisted.includes(profileId),
    [state.shortlisted],
  );

  const hasInterest = useCallback(
    (profileId: string) => state.interests.includes(profileId),
    [state.interests],
  );

  const getUnreadCount = useCallback(() => {
    return state.chats.reduce((acc, chat) => {
      return acc + chat.messages.filter((m) => !m.sent && !m.read).length;
    }, 0);
  }, [state.chats]);

  const value = useMemo<AppContextValue>(
    () => ({
      ...state,
      isLoading,
      login,
      register,
      logout,
      toggleShortlist,
      sendInterest,
      handleSwipe,
      getProfile,
      getFilteredMatches,
      searchProfiles,
      getChatForProfile,
      sendMessage,
      updateUser,
      activatePremium,
      setSearchQuery,
      setProfileFilter,
      setAdvancedFilters,
      isShortlisted,
      hasInterest,
      getUnreadCount,
      getUnreadNotificationCount,
      markNotificationRead,
      markAllNotificationsRead,
      clearAllNotifications,
      removeNotification,
    }),
    [
      state,
      isLoading,
      login,
      register,
      logout,
      toggleShortlist,
      sendInterest,
      handleSwipe,
      getProfile,
      getFilteredMatches,
      searchProfiles,
      getChatForProfile,
      sendMessage,
      updateUser,
      activatePremium,
      setSearchQuery,
      setProfileFilter,
      setAdvancedFilters,
      isShortlisted,
      hasInterest,
      getUnreadCount,
      getUnreadNotificationCount,
      markNotificationRead,
      markAllNotificationsRead,
      clearAllNotifications,
      removeNotification,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
