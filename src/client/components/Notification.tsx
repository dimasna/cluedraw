import { useEffect, useState } from 'react';

export type NotificationType = 'xp' | 'levelUp' | 'tierUnlock' | 'achievement' | 'info' | 'success' | 'error';

export interface NotificationData {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number; // milliseconds, default 3000
}

interface NotificationProps {
  notification: NotificationData;
  onDismiss: (id: string) => void;
}

export const Notification = ({ notification, onDismiss }: NotificationProps) => {
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const duration = notification.duration || 3000;
    const timer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => onDismiss(notification.id), 300); // Wait for exit animation
    }, duration);

    return () => clearTimeout(timer);
  }, [notification, onDismiss]);

  const getIcon = () => {
    switch (notification.type) {
      case 'xp':
        return '⭐';
      case 'levelUp':
        return '🎉';
      case 'tierUnlock':
        return '🔓';
      case 'achievement':
        return '🏆';
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'info':
      default:
        return 'ℹ️';
    }
  };

  const getColorClasses = () => {
    switch (notification.type) {
      case 'xp':
        return 'bg-orange-500 border-orange-600';
      case 'levelUp':
        return 'bg-purple-500 border-purple-600';
      case 'tierUnlock':
        return 'bg-blue-500 border-blue-600';
      case 'achievement':
        return 'bg-yellow-500 border-yellow-600';
      case 'success':
        return 'bg-green-500 border-green-600';
      case 'error':
        return 'bg-red-500 border-red-600';
      case 'info':
      default:
        return 'bg-gray-500 border-gray-600';
    }
  };

  return (
    <div
      className={`
        notification-item
        ${isExiting ? 'notification-exit' : 'notification-enter'}
        ${getColorClasses()}
        text-white rounded-lg shadow-lg p-4 mb-3 border-2
        flex items-start gap-3 max-w-sm w-full
      `}
      onClick={() => {
        setIsExiting(true);
        setTimeout(() => onDismiss(notification.id), 300);
      }}
    >
      <span className="text-2xl flex-shrink-0">{getIcon()}</span>
      <div className="flex-1 min-w-0">
        <h4 className="font-bold text-sm mb-1">{notification.title}</h4>
        <p className="text-sm opacity-90">{notification.message}</p>
      </div>
      <button
        className="text-white opacity-70 hover:opacity-100 flex-shrink-0 text-lg leading-none"
        onClick={(e) => {
          e.stopPropagation();
          setIsExiting(true);
          setTimeout(() => onDismiss(notification.id), 300);
        }}
      >
        ×
      </button>
    </div>
  );
};

interface NotificationContainerProps {
  notifications: NotificationData[];
  onDismiss: (id: string) => void;
}

export const NotificationContainer = ({ notifications, onDismiss }: NotificationContainerProps) => {
  return (
    <div className="fixed top-4 right-4 z-50 pointer-events-none">
      <div className="flex flex-col items-end pointer-events-auto">
        {notifications.map((notification) => (
          <Notification
            key={notification.id}
            notification={notification}
            onDismiss={onDismiss}
          />
        ))}
      </div>
    </div>
  );
};
