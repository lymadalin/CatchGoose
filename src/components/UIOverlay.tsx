import React from 'react';
import { useGameStore } from '../game/store';
import { cn } from '../utils/cn';
import { Hand, Hammer, Timer, Trophy, Star } from 'lucide-react';
import { translations } from '../game/i18n';

export const UIOverlay: React.FC = () => {
  const { score, timeLeft, highScore, selectedTool, setSelectedTool, language } = useGameStore();
  const t = translations[language];

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="absolute inset-0 pointer-events-none flex flex-col justify-between p-6">
      {/* Top Bar */}
      <div className="flex justify-between items-start">
        {/* Score */}
        <div className="flex flex-col gap-2">
          <div className="bg-white/90 backdrop-blur-sm px-6 py-3 rounded-2xl shadow-lg border-2 border-yellow-400 flex items-center gap-3">
            <Star className="w-8 h-8 text-yellow-500 fill-yellow-500" />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{t.score}</span>
              <span className="text-3xl font-black text-yellow-600 leading-none">{score}</span>
            </div>
          </div>
          
          <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-xl shadow-md border border-gray-200 flex items-center gap-2 self-start">
            <Trophy className="w-4 h-4 text-gray-400" />
            <span className="text-sm font-bold text-gray-600">{t.best}: {highScore}</span>
          </div>
        </div>

        {/* Timer */}
        <div className={cn(
          "px-6 py-3 rounded-2xl shadow-lg border-2 flex items-center gap-3 transition-colors",
          timeLeft <= 10 
            ? "bg-red-500 border-red-600 text-white animate-pulse" 
            : "bg-white/90 backdrop-blur-sm border-gray-200 text-gray-700"
        )}>
          <Timer className={cn("w-8 h-8", timeLeft <= 10 ? "text-white" : "text-gray-500")} />
          <div className="flex flex-col">
            <span className={cn("text-xs font-bold uppercase tracking-wider", timeLeft <= 10 ? "text-red-100" : "text-gray-500")}>{t.time}</span>
            <span className="text-3xl font-black leading-none font-mono">{formatTime(Math.ceil(timeLeft))}</span>
          </div>
        </div>
      </div>

      {/* Bottom Bar - Tools */}
      <div className="flex justify-center items-end pointer-events-auto pb-4">
        <div className="bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-xl border border-gray-200 flex gap-4">
          <button
            onClick={() => setSelectedTool('hand')}
            className={cn(
              "p-4 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 flex flex-col items-center gap-1 min-w-[80px]",
              selectedTool === 'hand'
                ? "bg-blue-500 text-white shadow-lg ring-4 ring-blue-200"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            )}
          >
            <Hand className="w-8 h-8" />
            <span className="text-xs font-bold">{t.grab}</span>
          </button>

          <button
            onClick={() => setSelectedTool('hammer')}
            className={cn(
              "p-4 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 flex flex-col items-center gap-1 min-w-[80px]",
              selectedTool === 'hammer'
                ? "bg-orange-500 text-white shadow-lg ring-4 ring-orange-200"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            )}
          >
            <Hammer className="w-8 h-8" />
            <span className="text-xs font-bold">{t.smash}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
