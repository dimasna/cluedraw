import './index.css';

import { StrictMode, useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { DrawingCreator } from './components/DrawingCreator';
import type { PlayerProfile } from '../shared/types/models';

const DrawingApp = () => {
  const [playerData, setPlayerData] = useState<PlayerProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadPlayerData();
  }, []);

  const loadPlayerData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch('/api/player/profile');
      if (!response.ok) {
        throw new Error('Failed to load player profile');
      }
      const data = await response.json();
      setPlayerData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load player data');
      console.error('Error loading player data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = () => {
    // Close the immersive view
    window.close();
  };

  const handleCancel = () => {
    // Close the immersive view
    window.close();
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
          <div className="text-xl text-gray-600">Loading Drawing Creator...</div>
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
        <DrawingCreator
          playerTier={playerData.tier}
          onComplete={handleComplete}
          onCancel={handleCancel}
        />
      </div>
    </>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DrawingApp />
  </StrictMode>
);
