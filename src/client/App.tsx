import { useState, useEffect, useRef } from 'react';
import type { PlayerProfile } from '../shared/types/models';
import { HomeScreen } from './components/HomeScreen';
import { DrawingCreator } from './components/DrawingCreator';
import { DrawingViewer } from './components/DrawingViewer';
import { Leaderboard } from './components/Leaderboard';
import { Achievements } from './components/Achievements';
import { HowToPlay } from './components/HowToPlay';
import { MyDrawings } from './components/MyDrawings';
import { NotificationContainer } from './components/Notification';
import { useNotifications } from './hooks/useNotifications';

type ViewType = 'home' | 'create' | 'guess' | 'myDrawings' | 'howToPlay' | 'leaderboard' | 'achievements';

export const App = () => {
  const [currentView, setCurrentView] = useState<ViewType>('home');
  const [playerData, setPlayerData] = useState<PlayerProfile | null>(null);
  const [drawingId, setDrawingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const devvit = useRef<any>(null);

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

      // Make both API calls in parallel for faster loading
      const [contextResponse, profileResponse] = await Promise.all([
        fetch('/api/post/context').catch(() => null),
        fetch('/api/player/profile')
      ]);

      // Check if we're in a post context with a drawing
      if (contextResponse?.ok) {
        const contextData = await contextResponse.json();
        if (contextData.drawingId) {
          setDrawingId(contextData.drawingId);
          setCurrentView('guess');
        }
      }

      // Load player profile
      if (!profileResponse.ok) {
        throw new Error('Failed to load player profile');
      }
      const data = await profileResponse.json();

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
      <>
        <style>{`
          .pattern-bg {
            background-color: #DAE0E6;
            background-image:
              repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.03) 35px, rgba(255, 69, 0, 0.03) 70px),
              repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.02) 35px, rgba(255, 69, 0, 0.02) 70px);
            background-size: 100px 100px;
          }
        `}</style>
        <div className="flex flex-col justify-center items-center min-h-screen gap-4 p-4 pattern-bg">
          <div className="text-6xl animate-bounce">🎨</div>
          <div className="text-xl text-gray-600">Loading ClueDraw...</div>
        </div>
      </>
    );
  }

  if (error || !playerData) {
    return (
      <>
        <style>{`
          .pattern-bg {
            background-color: #DAE0E6;
            background-image:
              repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.03) 35px, rgba(255, 69, 0, 0.03) 70px),
              repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.02) 35px, rgba(255, 69, 0, 0.02) 70px);
            background-size: 100px 100px;
          }
        `}</style>
        <div className="flex flex-col justify-center items-center min-h-screen gap-4 p-4 pattern-bg">
          <div className="text-6xl">😵</div>
          <div className="text-xl text-red-600">Oops! {error || 'Failed to load player data'}</div>
          <button
            onClick={loadPlayerData}
            className="bg-[#FF4500] text-white px-4 py-2 rounded-full hover:bg-[#CC3700] transition-colors"
          >
            Try Again
          </button>
        </div>
      </>
    );
  }

  return (
    <>
      <style>{`
        .pattern-bg {
          background-color: #FFFFFF;
          background-image:
            repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.03) 35px, rgba(255, 69, 0, 0.03) 70px),
            repeating-linear-gradient(-45deg, transparent, transparent 35px, rgba(255, 69, 0, 0.02) 35px, rgba(255, 69, 0, 0.02) 70px);
          background-size: 100px 100px;
          position: relative;
        }
        .pattern-bg::before {
          content: "";
          position: absolute;
          inset: 0;
          background: 
            radial-gradient(circle at 20% 80%, rgba(255, 69, 0, 0.05) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 140, 0, 0.05) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(255, 165, 0, 0.03) 0%, transparent 50%);
        }
      `}</style>
      <div className="h-[100dvh] min-h-[100dvh] w-full pattern-bg overflow-hidden">
        <NotificationContainer
          notifications={notifications}
          onDismiss={dismissNotification}
        />

        {currentView === 'home' && (
          <HomeScreen
            playerData={playerData}
            onNavigate={navigateTo}
            onRefresh={loadPlayerData}
            drawingEntryUrl={(window as any).devvit.entrypoints?.drawing}
          />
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
        {currentView === 'myDrawings' && (
          <MyDrawings onBack={() => navigateTo('home')} />
        )}
        {currentView === 'howToPlay' && (
          <HowToPlay onBack={() => navigateTo('home')} />
        )}
        {currentView === 'leaderboard' && (
          <Leaderboard onBack={() => navigateTo('home')} />
        )}
        {currentView === 'achievements' && (
          <Achievements playerId={playerData.userId} onBack={() => navigateTo('home')} />
        )}
      </div>
    </>
  );
};
