import { useGameStore } from './store';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from './constants';
import { GooseSystem } from './systems/GooseSystem';
import { InteractionSystem } from './systems/InteractionSystem';
import { RenderSystem } from './systems/RenderSystem';
import { assets } from './assets';
import { audio } from './audio';

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private animationId: number | null = null;
  private lastTime: number = 0;

  private gooseSystem: GooseSystem;
  private interactionSystem: InteractionSystem;
  private renderSystem: RenderSystem;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Could not get canvas context');
    this.ctx = context;

    // Load assets
    assets.preloadImages({
        'goose_walk': '/assets/images/goose_walk.png',
        'goose_walk_1': '/assets/images/goose_walk_1.png',
        'goose_walk_2': '/assets/images/goose_walk_2.png',
        'goose_grabbed': '/assets/images/goose_grabbed.png',
        'goose_grabbed_1': '/assets/images/goose_grabbed_1.png',
        'goose_grabbed_2': '/assets/images/goose_grabbed_2.png',
        'hat': '/assets/images/hat.png'
    });
    
    // Load background music
    audio.loadSound('bgm', '/assets/sounds/funny.mp3');

    this.gooseSystem = new GooseSystem();
    this.interactionSystem = new InteractionSystem();
    this.renderSystem = new RenderSystem();

    this.resize();
    window.addEventListener('resize', this.resize.bind(this));
    
    // Bind interaction events
    this.canvas.addEventListener('mousedown', this.handleMouseDown);
    this.canvas.addEventListener('mousemove', this.handleMouseMove);
    window.addEventListener('mouseup', this.handleMouseUp); // Listen on window for drag release outside
  }

  private handleMouseDown = (e: MouseEvent) => {
    const { x, y } = this.getEventPos(e);
    this.interactionSystem.handleMouseDown(x, y);
  };

  private handleMouseMove = (e: MouseEvent) => {
    const { x, y } = this.getEventPos(e);
    this.interactionSystem.handleMouseMove(x, y);
  };

  private handleMouseUp = (e: MouseEvent) => {
    const { x, y } = this.getEventPos(e);
    this.interactionSystem.handleMouseUp(x, y);
  };

  private getEventPos(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    
    // Calculate aspect ratio
    const scaleX = this.canvas.width / rect.width;
    const scaleY = this.canvas.height / rect.height;
    
    // In strict fit mode, we might want to ensure 1:1 aspect ratio mapping
    // But currently we stretch the canvas to fit the window in React component
    // If we want to prevent stretching, we should handle it in CSS/Canvas resizing logic
    
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  private resize() {
    // Keep internal resolution fixed
    this.canvas.width = CANVAS_WIDTH;
    this.canvas.height = CANVAS_HEIGHT;
    
    // We rely on CSS object-fit: contain to handle the visual scaling
    // The GameCanvas component needs to set this style
  }

  public start() {
    if (this.animationId) return;
    this.lastTime = performance.now();
    
    // Play BGM
    audio.play('bgm');
    
    this.loop(this.lastTime);
  }

  public stop() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }
    // Stop BGM when game stops/pauses
    audio.stop('bgm');
  }

  public pause() {
    this.stop();
    useGameStore.getState().setGameStatus('paused');
  }

  private loop = (timestamp: number) => {
    const deltaTime = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    this.update(deltaTime);
    this.render();

    if (useGameStore.getState().gameStatus === 'playing') {
      this.animationId = requestAnimationFrame(this.loop);
    } else {
      this.animationId = null;
    }
  };

  private update(deltaTime: number) {
    const state = useGameStore.getState();
    
    if (state.gameStatus === 'playing') {
       useGameStore.getState().decrementTime(deltaTime);
    } else if (state.gameStatus === 'ended') {
        // Stop BGM if game ended naturally via time up
        audio.stop('bgm');
    }
    
    this.gooseSystem.update(deltaTime);
  }

  private render() {
    // Clear canvas
    this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Background
    this.ctx.fillStyle = COLORS.GRASS_LIGHT;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw Basket Zone
    this.ctx.fillStyle = COLORS.BASKET;
    this.ctx.fillRect(0, CANVAS_HEIGHT - 150, CANVAS_WIDTH, 150);
    
    // Add some texture/pattern to basket (simple lines)
    this.ctx.strokeStyle = '#ffb3ba';
    this.ctx.lineWidth = 5;
    for (let i = 0; i < CANVAS_WIDTH; i += 50) {
      this.ctx.beginPath();
      this.ctx.moveTo(i, CANVAS_HEIGHT - 150);
      this.ctx.lineTo(i + 25, CANVAS_HEIGHT);
      this.ctx.stroke();
    }

    this.renderSystem.render(this.ctx);
  }

  public cleanup() {
    this.stop();
    window.removeEventListener('resize', this.resize.bind(this));
    this.canvas.removeEventListener('mousedown', this.handleMouseDown);
    this.canvas.removeEventListener('mousemove', this.handleMouseMove);
    window.removeEventListener('mouseup', this.handleMouseUp);
  }
}
