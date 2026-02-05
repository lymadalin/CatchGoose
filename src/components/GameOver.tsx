import React, { useEffect } from 'react';
import { useGameStore } from '../game/store';
import { Trophy, RotateCcw } from 'lucide-react';
import confetti from 'canvas-confetti';
import { audio } from '../game/audio';
import { translations } from '../game/i18n';

export const GameOver: React.FC = () => {
  const { score, highScore, resetGame, gameStatus, language } = useGameStore();
  const t = translations[language];

  useEffect(() => {
    if (gameStatus === 'ended') {
      audio.play('victory');
      
      const duration = 3000;
      const end = Date.now() + duration;

      const frame = () => {
        confetti({
          particleCount: 2,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: ['#FFD700', '#FFA500', '#FF4500', '#4CAF50', '#2196F3']
        });
        confetti({
          particleCount: 2,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: ['#FFD700', '#FFA500', '#FF4500', '#4CAF50', '#2196F3']
        });

        if (Date.now() < end) {
          requestAnimationFrame(frame);
        }
      };

      frame();
    }
  }, [gameStatus]);

  if (gameStatus !== 'ended') return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-3xl p-8 shadow-2xl max-w-md w-full text-center animate-bounce-in">
        <h2 className="text-4xl font-black text-gray-800 mb-2">{t.timesUp}</h2>
        <p className="text-gray-500 mb-8">{t.greatJob}</p>

        <div className="bg-yellow-50 rounded-2xl p-6 mb-8 border-2 border-yellow-100">
          <div className="text-sm font-bold text-yellow-600 uppercase tracking-wider mb-1">{t.finalScore}</div>
          <div className="text-6xl font-black text-yellow-500 mb-4">{score}</div>
          
          <div className="flex items-center justify-center gap-2 text-gray-600 bg-white/50 py-2 rounded-lg">
            <Trophy className="w-5 h-5 text-yellow-500" />
            <span className="font-bold">{t.best}: {highScore}</span>
          </div>
        </div>

        <button
          onClick={resetGame}
          className="w-full py-4 bg-green-500 hover:bg-green-600 active:bg-green-700 text-white rounded-xl font-bold text-xl transition-all transform hover:scale-105 active:scale-95 flex items-center justify-center gap-3 shadow-lg shadow-green-200"
        >
          <RotateCcw className="w-6 h-6" />
          {t.playAgain}
        </button>
      </div>
    </div>
  );
};
