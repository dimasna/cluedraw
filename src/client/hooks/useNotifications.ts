import { useState, useCallback } from 'react';
import type { NotificationData, NotificationType } from '../components/Notification';

export const useNotifications = () => {
  const [notifications, setNotifications] = useState<NotificationData[]>([]);

  const addNotification = useCallback((
    type: NotificationType,
    title: string,
    message: string,
    duration?: number
  ) => {
    const id = `notification-${Date.now()}-${Math.random()}`;
    const notification: NotificationData = {
      id,
      type,
      title,
      message,
    };
    
    if (duration !== undefined) {
      notification.duration = duration;
    }

    setNotifications((prev) => [...prev, notification]);
    return id;
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  // Convenience methods
  const showXPGain = useCallback((xp: number) => {
    addNotification('xp', 'XP Gained!', `+${xp} XP`, 2000);
  }, [addNotification]);

  const showLevelUp = useCallback((newLevel: number) => {
    addNotification('levelUp', 'Level Up!', `You reached level ${newLevel}!`, 4000);
  }, [addNotification]);

  const showTierUnlock = useCallback((tier: string) => {
    addNotification('tierUnlock', 'Tier Unlocked!', `${tier} difficulty unlocked!`, 5000);
  }, [addNotification]);

  const showAchievementUnlock = useCallback((title: string, xp: number) => {
    addNotification('achievement', 'Achievement Unlocked!', `${title} (+${xp} XP)`, 5000);
  }, [addNotification]);

  const showSuccess = useCallback((title: string, message: string) => {
    addNotification('success', title, message, 3000);
  }, [addNotification]);

  const showError = useCallback((title: string, message: string) => {
    addNotification('error', title, message, 4000);
  }, [addNotification]);

  const showInfo = useCallback((title: string, message: string) => {
    addNotification('info', title, message, 3000);
  }, [addNotification]);

  return {
    notifications,
    addNotification,
    dismissNotification,
    clearAll,
    showXPGain,
    showLevelUp,
    showTierUnlock,
    showAchievementUnlock,
    showSuccess,
    showError,
    showInfo,
  };
};
