import { useState, useEffect } from 'react';
import type { PlayerProfile } from '../shared/types/models';
import { HomeScreen } from './components/HomeScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { DrawingCreator } from './components/DrawingCreator';
import { DrawingViewer } from './components/DrawingViewer';
import { Leaderboard } from './components/Leaderboard';
import { Achievements } from './components/Achievements';
import { NotificationContainer } from './components/Notification';
import { useNotifications } from './hooks/useNotifications';

type ViewType = 'home' | 'create' | 'guess' | 'profile' | 'leaderboard' | 'achievements';

export const App = () => {
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [playerData, setPlayerData] = useState<PlayerProfile | null>(null);
  const [drawingId, setDrawingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const {
    notifications,
    dismissNotification,
    showLevelUp,
    showTierUnlock,
    showInfo,
  } = useNotifications();

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      setLoading(true);
      setError(null);

      // First, check if we're in a post context with a drawing
      try {
        const contextResponse = await fetch('/api/post/context');
        if (contextResponse.ok) {
          const contextData = await contextResponse.json();
          if (contextData.drawingId) {
            // We're viewing a drawing post - set the drawing ID and switch to guess view
            setDrawingId(contextData.drawingId);
            setCurrentView('guess');
          }
        }
      } catch (contextError) {
        // Context endpoint might not be available in all scenarios, continue
        console.log('No post context available, showing home screen');
      }

      // Load player profile
      const response = await fetch('/api/player/profile');
      if (!response.ok) {
        throw new Error('Failed to load player profile');
      }
      const data = await response.json();
      
      // Check for level up or tier unlock
      if (playerData) {
        if (data.level > playerData.level) {
          showLevelUp(data.level);
        }
        if (data.tier > playerData.tier) {
          const tierNames = ['', 'Easy', 'Medium', 'Hard'];
          showTierUnlock(tierNames[data.tier] || 'New');
        }
      } else {
        // First time loading - show welcome
        showInfo('Welcome!', `+5 XP daily login bonus`);
      }
      
      setPlayerData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load player data');
      console.error('Error loading player data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadPlayerData = async () => {
    try {
      const response = await fetch('/api/player/profile');
      if (!response.ok) {
        throw new Error('Failed to load player profile');
      }
      const data = await response.json();
      
      // Check for level up or tier unlock
      if (playerData) {
        if (data.level > playerData.level) {
          showLevelUp(data.level);
        }
        if (data.tier > playerData.tier) {
          const tierNames = ['', 'Easy', 'Medium', 'Hard'];
          showTierUnlock(tierNames[data.tier] || 'New');
        }
      }
      
      setPlayerData(data);
    } catch (err) {
      console.error('Error loading player data:', err);
    }
  };

  const navigateTo = (view: ViewType) => {
    setCurrentView(view);
  };

  const handleDrawingComplete = () => {
    loadPlayerData(); // Refresh player data after creating a drawing
    navigateTo('home');
  };

  const handleGuessComplete = () => {
    loadPlayerData(); // Refresh player data after guessing
    navigateTo('home');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (error || !playerData) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center p-6">
          <p className="text-red-600 mb-4">{error || 'Failed to load player data'}</p>
          <button
            onClick={loadPlayerData}
            className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NotificationContainer 
        notifications={notifications}
        onDismiss={dismissNotification}
      />
      
      {currentView === 'home' && (
        <HomeScreen playerData={playerData} onNavigate={navigateTo} />
      )}
      {currentView === 'create' && (
        <DrawingCreator
          playerTier={playerData.tier}
          onComplete={handleDrawingComplete}
          onCancel={() => navigateTo('home')}
        />
      )}
      {currentView === 'guess' && drawingId && (
        <DrawingViewer
          drawingId={drawingId}
          onComplete={handleGuessComplete}
          onBack={() => navigateTo('home')}
        />
      )}
      {currentView === 'profile' && (
        <ProfileScreen playerId={playerData.userId} onBack={() => navigateTo('home')} />
      )}
      {currentView === 'leaderboard' && (
        <Leaderboard onBack={() => navigateTo('home')} />
      )}
      {currentView === 'achievements' && (
        <Achievements playerId={playerData.userId} onBack={() => navigateTo('home')} />
      )}
    </div>
  );
};
