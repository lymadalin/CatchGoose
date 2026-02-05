import React from 'react';
import { useGameStore } from '../game/store';
import { Play, MousePointer2, Hammer, Globe } from 'lucide-react';
import { translations } from '../game/i18n';

export const StartScreen: React.FC = () => {
  const { gameStatus, resetGame, highScore, language, setLanguage } = useGameStore();
  const t = translations[language];

  // Show if idle OR paused (to recover from strict mode unmounts or if user paused)
  // But ideally we should have a separate Pause menu. For now, let's just allow start from paused too if it's "stuck".
  if (gameStatus !== 'idle' && gameStatus !== 'paused') return null;

  const toggleLanguage = () => {
    setLanguage(language === 'en' ? 'zh' : 'en');
  };

  return (
    <div className="absolute inset-0 flex items-center justify-center z-50 bg-black/40 backdrop-blur-sm">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full mx-4 shadow-2xl border-4 border-yellow-400 transform transition-all hover:scale-105 relative">
        
        {/* Language Toggle */}
        <button 
            onClick={toggleLanguage}
            className="absolute top-4 right-4 p-2 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors"
            title="Switch Language"
        >
            <Globe className="w-5 h-5 text-gray-600" />
        </button>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-black text-green-600 mb-2 tracking-tight">{t.title}</h1>
          <p className="text-gray-500 font-medium">{t.subtitle}</p>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex items-center gap-4 bg-green-50 p-4 rounded-xl border border-green-100">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              <MousePointer2 className="w-6 h-6 text-blue-500" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-gray-800">{t.grabGeese}</h3>
              <p className="text-sm text-gray-500">{t.grabGeeseDesc}</p>
            </div>
          </div>

          <div className="flex items-center gap-4 bg-orange-50 p-4 rounded-xl border border-orange-100">
            <div className="bg-white p-2 rounded-lg shadow-sm">
              <Hammer className="w-6 h-6 text-orange-500" />
            </div>
            <div className="text-left">
              <h3 className="font-bold text-gray-800">{t.smashHats}</h3>
              <p className="text-sm text-gray-500">{t.smashHatsDesc}</p>
            </div>
          </div>
        </div>

        <div className="text-center mb-8">
           {highScore > 0 && (
            <div className="inline-block bg-yellow-100 px-4 py-1 rounded-full text-yellow-700 text-sm font-bold mb-4">
              {t.bestScore}: {highScore}
            </div>
           )}
        </div>

        <button
          onClick={resetGame}
          className="w-full bg-green-500 hover:bg-green-600 text-white text-xl font-bold py-4 rounded-2xl shadow-lg transform transition-all active:scale-95 flex items-center justify-center gap-2 group"
        >
          <Play className="w-6 h-6 fill-current group-hover:scale-110 transition-transform" />
          {t.startGame}
        </button>

        <div className="text-center mt-6 text-xs text-gray-400 font-medium">
            {t.author}
        </div>
      </div>
    </div>
  );
};
