import React, { useEffect, useRef } from 'react';
import { GameEngine } from '../game/GameEngine';
import { useGameStore } from '../game/store';

export const GameCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<GameEngine | null>(null);
  const gameStatus = useGameStore((state) => state.gameStatus);

  useEffect(() => {
    if (canvasRef.current && !engineRef.current) {
      engineRef.current = new GameEngine(canvasRef.current);
      // Render initial frame (background)
      engineRef.current.start();
    }

    return () => {
      if (engineRef.current) {
        engineRef.current.cleanup();
        engineRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (engineRef.current && gameStatus === 'playing') {
      engineRef.current.start();
    }
  }, [gameStatus]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: '100%',
        height: '100%',
        display: 'block',
        objectFit: 'contain', // Keep aspect ratio
        touchAction: 'none' 
      }}
    />
  );
};
