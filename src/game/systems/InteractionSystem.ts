import { useGameStore } from '../store';
import { BASKET_Y, GOOSE_WIDTH, GOOSE_HEIGHT, CANVAS_HEIGHT, CANVAS_WIDTH } from '../constants';
import { Goose } from '../../types/game';
import { audio } from '../audio';

export class InteractionSystem {
  private draggingGooseId: string | null = null;

  public handleMouseDown(x: number, y: number) {
    const state = useGameStore.getState();
    const { geese, selectedTool, gameStatus } = state;

    if (gameStatus !== 'playing') return;

    // Check collision with geese (reverse order to pick top-most)
    for (let i = geese.length - 1; i >= 0; i--) {
      const goose = geese[i];
      if (this.checkCollision(x, y, goose)) {
        if (selectedTool === 'hammer' && goose.hasHat) {
          // Smash hat
          this.smashHat(goose);
          audio.play('smash');
          return;
        } else if (selectedTool === 'hand') {
          if (goose.hasHat) {
            // Cannot grab hat goose without smashing hat first
            // Maybe show a feedback?
            return;
          }
          // Start dragging
          this.draggingGooseId = goose.id;
          audio.play('honk'); // Changed from 'grab' to 'honk' as requested
          useGameStore.setState({
            geese: geese.map(g => g.id === goose.id ? { ...g, isDragging: true } : g)
          });
          return;
        }
      }
    }
  }

  public handleMouseMove(x: number, y: number) {
    const state = useGameStore.getState();
    const { geese } = state;

    if (this.draggingGooseId) {
      useGameStore.setState({
        geese: geese.map(g => {
          if (g.id === this.draggingGooseId) {
            return { ...g, x: x - g.width / 2, y: y - g.height / 2 };
          }
          return g;
        })
      });
    }
    
    // Check hover for cursor change logic
    const hoveredGoose = geese.find(g => this.checkCollision(x, y, g));
    if (hoveredGoose) {
      // Use CSS classes for cursor to support custom images
      // If tool is hand: grab/grabbing
      // If tool is hammer: custom hammer cursor?
      
      const { selectedTool } = state;
      if (selectedTool === 'hand') {
        document.body.style.cursor = 'grab';
        if (this.draggingGooseId) {
             document.body.style.cursor = 'grabbing';
        }
      } else if (selectedTool === 'hammer') {
         // Maybe just crosshair or pointer for hammer
         document.body.style.cursor = 'crosshair';
      }
    } else {
        document.body.style.cursor = 'default';
    }
  }

  public handleMouseUp(x: number, y: number) {
    if (this.draggingGooseId) {
      const state = useGameStore.getState();
      const { geese } = state;
      const goose = geese.find(g => g.id === this.draggingGooseId);

      if (goose) {
        // Check if dropped in basket
        if (y > BASKET_Y) {
          // Captured!
          useGameStore.getState().addScore(goose.points);
          audio.play('score');
          // Remove goose
          useGameStore.setState({
            geese: geese.filter(g => g.id !== this.draggingGooseId)
          });
        } else {
          // Released (stop dragging)
          useGameStore.setState({
            geese: geese.map(g => g.id === this.draggingGooseId ? { ...g, isDragging: false } : g)
          });
        }
      }
      this.draggingGooseId = null;
    }
  }

  private checkCollision(x: number, y: number, goose: Goose): boolean {
    return (
      x >= goose.x &&
      x <= goose.x + goose.width &&
      y >= goose.y &&
      y <= goose.y + goose.height
    );
  }

  private smashHat(goose: Goose) {
    // Remove hat and update points/type
    // Also create particles (todo)
    useGameStore.setState(state => ({
      geese: state.geese.map(g => {
        if (g.id === goose.id) {
          return {
            ...g,
            hasHat: false,
            type: 'normal',
            // Keep points as hat points? Or reduce? 
            // Rules say "hat goose worth 8 points". If we smash hat, it's still that goose.
            // So we keep points.
          };
        }
        return g;
      })
    }));
  }
}
