import { useGameStore } from '../store';
import { Goose } from '../../types/game';
import { COLORS, BASKET_Y, CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';
import { assets } from '../assets';

export class RenderSystem {
  public render(ctx: CanvasRenderingContext2D) {
    // Force get fresh state directly
    const state = useGameStore.getState();
    const { geese } = state;
    
    // Debug log only if no geese are visible but time is passing (once every few seconds to avoid spam)
    // console.log('Rendering geese count:', geese.length);

    // Render Geese
    geese.forEach(goose => this.renderGoose(ctx, goose));


    // Render Basket Front (if we want depth, but for now simple layer is fine)
    // The GameEngine renders the background and basket rect. 
    // Maybe RenderSystem should handle all entity rendering.
    
    // We can add more visual flair here later.

    // DEBUG INFO
    // ctx.fillStyle = 'black';
    // ctx.font = '20px Arial';
    // ctx.fillText(`Geese Count: ${geese.length}`, 10, 30);
    // ctx.fillText(`Game Status: ${state.gameStatus}`, 10, 60);
    // if (geese.length > 0) {
    //   const g = geese[0];
    //   ctx.fillText(`Goose 0: x=${Math.round(g.x)}, y=${Math.round(g.y)}`, 10, 90);
    // }
  }

  private renderGoose(ctx: CanvasRenderingContext2D, goose: Goose) {
    ctx.save();
    
    // Translate to center of goose for rotation/scaling
    const centerX = goose.x + goose.width / 2;
    const centerY = goose.y + goose.height / 2;
    
    ctx.translate(centerX, centerY);
    
    // Flip if moving left
    if (Math.cos(goose.direction) < 0) {
      ctx.scale(-1, 1);
    }

    // Try to use image asset first
    // If frames exist, use them
    const walkFrames = assets.getAnimationFrames('goose_walk', 2);
    const grabFrames = assets.getAnimationFrames('goose_grabbed', 2);
    const hatImg = assets.getImage('hat');

    if (goose.isDragging && grabFrames.length > 0) {
       // Loop grab frames or just show one? Usually grab is static or struggling.
       // If struggling, we can use frame index.
       const frame = grabFrames[goose.frameIndex % grabFrames.length];
       
       // Draw grabbed image
       ctx.drawImage(frame, -goose.width/2, -goose.height/2, goose.width, goose.height);
       
       if (goose.hasHat && hatImg) {
          // Adjusted for larger goose size (120x120)
          // Head is likely higher up when grabbed
          // Move even more left and up
          ctx.drawImage(hatImg, -35, -95, 50, 50); 
       } else if (goose.hasHat) {
          this.drawHat(ctx, 25, -45);
       }
       ctx.restore();
       return;
    } 
    
    if (walkFrames.length > 0) {
       // Draw walk frame
       const frame = walkFrames[goose.frameIndex % walkFrames.length];
       ctx.drawImage(frame, -goose.width/2, -goose.height/2, goose.width, goose.height);
       
       if (goose.hasHat && hatImg) {
          // Check direction to adjust hat position
          // If moving left (flipped), we need to adjust logic because ctx is already scaled by (-1, 1)
          // When scaled by -1, positive x goes LEFT on screen.
          // The goose sprite is assumed to face RIGHT.
          // So the head is on the right side of the sprite.
          // We want the hat on the head.
          
          // Move hat more left and up relative to previous (20, -60) -> (0, -70)
          // User requested MORE left and up -> (-10, -80) -> (-20, -90)
          ctx.drawImage(hatImg, -20, -90, 50, 50);
       } else if (goose.hasHat) {
          this.drawHat(ctx, 25, -25);
       }
       ctx.restore();
       return;
    }

    // Fallback to procedural drawing
    this.drawProceduralGoose(ctx, goose);
    ctx.restore();
  }

  private drawHat(ctx: CanvasRenderingContext2D, x: number, y: number) {
      ctx.save();
      // Position on top of head
      ctx.translate(x, y);
      ctx.rotate(-0.2); // Jaunty angle
      
      // Cap Brim
      ctx.fillStyle = '#D32F2F'; // Darker red
      ctx.fillRect(0, 0, 15, 4); // Visor sticking out front
      
      // Cap Dome
      ctx.fillStyle = '#F44336'; // Red
      ctx.beginPath();
      ctx.arc(0, 0, 14, Math.PI, 0); // Semicircle
      ctx.fill();
      
      // Pom-pom or button on top
      ctx.fillStyle = '#B71C1C';
      ctx.beginPath();
      ctx.arc(0, -14, 3, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.restore();
  }

  private drawProceduralGoose(ctx: CanvasRenderingContext2D, goose: Goose) {
    // ... existing procedural drawing code ...
    // --- Improved Goose Drawing ---
    
    // 1. Body (Elongated oval, lower down)
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    // Move body down slightly (y=10) and make it flatter (rx=25, ry=18)
    ctx.ellipse(0, 10, 25, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    // Body Shadow/Stroke
    ctx.strokeStyle = '#E0E0E0';
    ctx.lineWidth = 2;
    ctx.stroke();

    // 2. Neck (Curved path from body front to head)
    const startNeckX = 15;
    const startNeckY = 0;
    
    // If dragging, stretch neck towards mouse position?
    // Complex because we are in local coordinates.
    // Instead, let's just make the neck straighter and longer if captured/dragging
    
    let headX = 25;
    let headY = -25;
    let controlY = -15;

    if (goose.isDragging) {
       // Stretch neck up!
       headY = -45;
       headX = 20;
       controlY = -30;
    }
    
    ctx.beginPath();
    ctx.moveTo(startNeckX, startNeckY);
    // Control points for S-curve
    ctx.bezierCurveTo(22, -10, 22, controlY, headX, headY);
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    // 3. Head (Circle at top of neck)
    ctx.beginPath();
    ctx.arc(headX, headY, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();

    // 4. Bill (Orange rounded rect)
    ctx.fillStyle = '#FF9800';
    ctx.beginPath();
    // Rounded rect manually or simple rect with round lineCap
    ctx.roundRect(headX + 8, headY - 4, 18, 10, 4);
    ctx.fill();

    // 5. Eye (Black dot)
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(headX + 4, headY - 4, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 6. Legs (Orange, walking animation?)
    // Simple legs for now
    ctx.strokeStyle = '#FF9800';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    
    // Leg 1
    ctx.beginPath();
    ctx.moveTo(-5, 20);
    
    if (goose.isDragging) {
        // Legs dangling straight down
        ctx.lineTo(-5, 45);
        ctx.lineTo(0, 50); // Foot pointing down
    } else {
        ctx.lineTo(-8, 35);
        ctx.lineTo(-2, 35); // Foot
    }
    ctx.stroke();
    
    // Leg 2
    ctx.beginPath();
    ctx.moveTo(5, 20);
    
    if (goose.isDragging) {
         // Legs dangling straight down
        ctx.lineTo(5, 45);
        ctx.lineTo(10, 50); // Foot pointing down
    } else {
        ctx.lineTo(8, 35);
        ctx.lineTo(14, 35); // Foot
    }
    ctx.stroke();

    // 7. Hat (if applicable)
    if (goose.hasHat) {
      this.drawHat(ctx, headX, headY - 10);
    }
  }
}
