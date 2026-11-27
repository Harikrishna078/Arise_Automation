import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface NotificationPreferences {
  email: string;
  slackWebhookUrl: string;
  notifyOnFailure: boolean;
  notifyOnRunComplete: boolean;
  browserNotifications: boolean;
}

interface NotificationsState extends NotificationPreferences {
  setEmail: (email: string) => void;
  setSlackWebhookUrl: (url: string) => void;
  setNotifyOnFailure: (v: boolean) => void;
  setNotifyOnRunComplete: (v: boolean) => void;
  setBrowserNotifications: (v: boolean) => void;
  update: (partial: Partial<NotificationPreferences>) => void;
}

export const useNotificationsStore = create<NotificationsState>()(
  persist(
    (set) => ({
      email: '',
      slackWebhookUrl: '',
      notifyOnFailure: true,
      notifyOnRunComplete: false,
      browserNotifications: true,
      setEmail: (email) => set({ email }),
      setSlackWebhookUrl: (slackWebhookUrl) => set({ slackWebhookUrl }),
      setNotifyOnFailure: (notifyOnFailure) => set({ notifyOnFailure }),
      setNotifyOnRunComplete: (notifyOnRunComplete) => set({ notifyOnRunComplete }),
      setBrowserNotifications: (browserNotifications) => set({ browserNotifications }),
      update: (partial) => set(partial),
    }),
    { name: 'acc-notifications' },
  ),
);
