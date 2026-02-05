import { create } from 'zustand';
import { GameState } from '../types/game';
import { Language } from './i18n';

interface GameStore extends GameState {
  language: Language;
  setLanguage: (lang: Language) => void;
  setScore: (score: number) => void;
  addScore: (points: number) => void;
  setTimeLeft: (time: number) => void;
  decrementTime: (delta: number) => void;
  setGameStatus: (status: GameState['gameStatus']) => void;
  setHighScore: (score: number) => void;
  setSelectedTool: (tool: GameState['selectedTool']) => void;
  resetGame: () => void;
}

const INITIAL_STATE: GameState = {
  score: 0,
  timeLeft: 90,
  geese: [],
  hammer: {
    isActive: false,
    x: 0,
    y: 0,
    isSwinging: false,
    rotation: 0
  },
  particles: [],
  floatingTexts: [],
  gameStatus: 'idle',
  highScore: 0,
  selectedTool: 'hand'
};

export const useGameStore = create<GameStore>((set) => ({
  ...INITIAL_STATE,
  language: 'en', // Default language

  setLanguage: (lang) => set({ language: lang }),
  setScore: (score) => set({ score }),
  
  addScore: (points) => set((state) => {
    const newScore = state.score + points;
    const newHighScore = Math.max(newScore, state.highScore);
    if (newHighScore > state.highScore) {
      localStorage.setItem('catch-goose-highscore', newHighScore.toString());
    }
    return { 
      score: newScore,
      highScore: newHighScore
    };
  }),

  setTimeLeft: (time) => set({ timeLeft: time }),
  
  decrementTime: (delta) => set((state) => {
    const newTime = Math.max(0, state.timeLeft - delta);
    if (newTime === 0 && state.gameStatus === 'playing') {
      return { timeLeft: 0, gameStatus: 'ended' };
    }
    return { timeLeft: newTime };
  }),

  setGameStatus: (status) => set({ gameStatus: status }),

  setHighScore: (score) => {
    localStorage.setItem('catch-goose-highscore', score.toString());
    set({ highScore: score });
  },

  setSelectedTool: (tool) => set({ selectedTool: tool }),

  resetGame: () => set((state) => ({
    ...INITIAL_STATE,
    highScore: state.highScore,
    gameStatus: 'playing'
  }))
}));
