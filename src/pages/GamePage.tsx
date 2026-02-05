import React, { useEffect } from 'react';
import { GameCanvas } from '../components/GameCanvas';
import { UIOverlay } from '../components/UIOverlay';
import { GameOver } from '../components/GameOver';
import { StartScreen } from '../components/StartScreen';
import { useGameStore } from '../game/store';

export const GamePage: React.FC = () => {
  const { setHighScore } = useGameStore();

  useEffect(() => {
    // Load high score on mount
    const saved = localStorage.getItem('catch-goose-highscore');
    if (saved) {
      setHighScore(parseInt(saved, 10));
    }
  }, [setHighScore]);

  return (
    <div className="w-full h-screen relative bg-gray-900 overflow-hidden">
      <GameCanvas />
      <UIOverlay />
      <StartScreen />
      <GameOver />
    </div>
  );
};
