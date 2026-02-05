import { Goose } from '../../types/game';
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  GOOSE_WIDTH, 
  GOOSE_HEIGHT, 
  GOOSE_SPEED_MIN, 
  GOOSE_SPEED_MAX,
  MAX_GEESE,
  SPAWN_RATE,
  POINTS_NORMAL,
  POINTS_HAT
} from '../constants';
import { useGameStore } from '../store';
import { audio } from '../audio';

export class GooseSystem {
  private timeSinceLastSpawn: number = 0;

  public update(deltaTime: number) {
    const state = useGameStore.getState();
    const { geese, gameStatus } = state;

    if (gameStatus !== 'playing') return;

    // Force spawn immediately if no geese exist and game is playing
    // Important: check state again to be sure we are working with latest
    if (geese.length === 0) {
       this.spawnGoose();
       // Return early to let state update propagate? No, we can continue.
       // But we need to make sure we don't overwrite state blindly.
    }

    // Spawn Geese
    this.timeSinceLastSpawn += deltaTime * 1000;
    // Force spawn if less than 3 geese to ensure player sees them
    if ((this.timeSinceLastSpawn > SPAWN_RATE && geese.length < MAX_GEESE) || geese.length < 3) {
      this.spawnGoose();
      this.timeSinceLastSpawn = 0;
    }

    // IMPORTANT: Get fresh state again because spawnGoose modifies it asynchronously via setState
    // Actually, setState in zustand is synchronous but we need to be careful about closure capture.
    // Let's re-read state before updating positions to include newly spawned geese?
    // Or better: pass the current list to updateGoose.
    
    // The issue might be that spawnGoose calls setState, and then we call setState again at the end of this function
    // with 'validGeese', which might be based on the OLD 'geese' array from line 21, effectively wiping out
    // the newly spawned goose.
    
    // Let's refactor:
    // 1. Calculate new geese list locally first
    let currentGeese = [...state.geese];
    
    if (currentGeese.length === 0) {
        const newGoose = this.createGoose();
        currentGeese.push(newGoose);
        audio.play('spawn');
    }
    
    if ((this.timeSinceLastSpawn > SPAWN_RATE && currentGeese.length < MAX_GEESE) || currentGeese.length < 3) {
        const newGoose = this.createGoose();
        currentGeese.push(newGoose);
        this.timeSinceLastSpawn = 0;
        audio.play('spawn');
    }

    // Update Geese
    const updatedGeese = currentGeese.map(goose => this.updateGoose(goose, deltaTime));
    
    // Filter out geese that are far off screen (cleanup)
    const validGeese = updatedGeese.filter(g => 
      g.x > -200 && g.x < CANVAS_WIDTH + 200 &&
      g.y > -200 && g.y < CANVAS_HEIGHT + 200
    );

    useGameStore.setState({ geese: validGeese });
  }

  private createGoose(): Goose {
    const side = Math.floor(Math.random() * 4);
    let x = 0, y = 0;
    
    switch (side) {
      case 0: // Top
        x = Math.random() * (CANVAS_WIDTH - GOOSE_WIDTH);
        y = 50; 
        break;
      case 1: // Right
        x = CANVAS_WIDTH - 150; 
        y = Math.random() * (CANVAS_HEIGHT - 300);
        break;
      case 2: // Bottom
        x = Math.random() * (CANVAS_WIDTH - GOOSE_WIDTH);
        y = CANVAS_HEIGHT - 250; 
        break;
      case 3: // Left
        x = 50; 
        y = Math.random() * (CANVAS_HEIGHT - 300);
        break;
    }

    const hasHat = Math.random() < 0.3;
    
    // Dynamic speed based on time left
    // 90s -> 0s
    // Factor: 1.0 -> 2.5x
    const state = useGameStore.getState();
    const progress = 1 - (state.timeLeft / 90); // 0 to 1
    const speedMultiplier = 1 + (progress * 1.5); // 1x to 2.5x
    
    const baseSpeed = GOOSE_SPEED_MIN + Math.random() * (GOOSE_SPEED_MAX - GOOSE_SPEED_MIN);
    const speed = baseSpeed * speedMultiplier;

    return {
      id: Math.random().toString(36).substr(2, 9),
      x,
      y,
      width: GOOSE_WIDTH,
      height: GOOSE_HEIGHT,
      speed,
      direction: 0,
      hasHat,
      isCaptured: false,
      isDragging: false,
      neckLength: 0,
      type: hasHat ? 'hat' : 'normal',
      points: hasHat ? POINTS_HAT : POINTS_NORMAL,
      frameIndex: 0,
      frameTimer: 0
    };
  }

  // Deprecated in favor of createGoose + local array management
  private spawnGoose() {
     const goose = this.createGoose();
     useGameStore.setState(state => ({
      geese: [...state.geese, goose]
    }));
  }

  private updateGoose(goose: Goose, deltaTime: number): Goose {
    // Update Animation Frame (cycle 1-2 for walking)
    // Assuming 2 frames for walk: goose_walk_1, goose_walk_2
    let { frameIndex, frameTimer } = goose;
    frameTimer += deltaTime;
    if (frameTimer > 0.15) { // 150ms per frame
        frameIndex = (frameIndex + 1) % 2; // Cycle 0, 1
        frameTimer = 0;
    }

    if (goose.isCaptured || goose.isDragging) {
        // Continue animation even when dragging!
        // This allows the struggle animation to play
        // frameIndex = (frameIndex + 1) % 2; // Logic handled above
        return { 
             ...goose, 
             frameIndex, 
             frameTimer,
             // Stop movement but keep animation
        };
    }

    // Update move timer and target
    let { targetX, targetY, moveTimer, x, y, speed } = goose;

    if (!moveTimer || moveTimer <= 0) {
      // Pick a new random target within bounds (with some margin)
      targetX = Math.random() * (CANVAS_WIDTH - GOOSE_WIDTH);
      targetY = Math.random() * (CANVAS_HEIGHT - GOOSE_HEIGHT - 200); // Don't go too low (basket area)
      moveTimer = 2 + Math.random() * 3; // 2-5 seconds
    } else {
      moveTimer -= deltaTime;
    }

    // Move towards target
    if (targetX !== undefined && targetY !== undefined) {
      const dx = targetX - x;
      const dy = targetY - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist > 5) {
        const moveDist = speed * deltaTime;
        const angle = Math.atan2(dy, dx);
        x += Math.cos(angle) * moveDist;
        y += Math.sin(angle) * moveDist;
        
        // Update direction for sprite flipping
        goose.direction = angle;
      }
    }

    return {
      ...goose,
      x,
      y,
      targetX,
      targetY,
      moveTimer,
      frameIndex,
      frameTimer
    };
  }
}
