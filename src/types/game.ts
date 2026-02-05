export interface Goose {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: number; // Angle in radians
  hasHat: boolean;
  isCaptured: boolean;
  isDragging: boolean;
  neckLength: number;
  type: 'normal' | 'hat';
  points: number;
  targetX?: number; // For smooth movement
  targetY?: number;
  moveTimer?: number;
  // Animation state
  frameIndex: number;
  frameTimer: number;
}

export interface Hammer {
  isActive: boolean;
  x: number;
  y: number;
  isSwinging: boolean;
  rotation: number;
}

export interface Particle {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
}

export interface FloatingText {
  id: string;
  x: number;
  y: number;
  text: string;
  life: number;
  maxLife: number;
  color: string;
  scale: number;
}

export interface GameState {
  score: number;
  timeLeft: number;
  geese: Goose[];
  hammer: Hammer;
  particles: Particle[];
  floatingTexts: FloatingText[];
  gameStatus: 'idle' | 'playing' | 'paused' | 'ended';
  highScore: number;
  selectedTool: 'hand' | 'hammer';
}
