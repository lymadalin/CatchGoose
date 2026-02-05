## 1. 架构设计

```mermaid
graph TD
    A[用户浏览器] --> B[React前端应用]
    B --> C[Canvas游戏引擎]
    C --> D[游戏状态管理]
    D --> E[动画系统]
    D --> F[碰撞检测]
    D --> G[分数系统]
    
    subgraph "前端层"
        B
        C
        D
        E
        F
        G
    end
```

## 2. 技术描述

- **前端**: React@18 + TypeScript + Canvas API + Vite
- **初始化工具**: vite-init
- **动画库**: 原生Canvas动画，使用requestAnimationFrame
- **状态管理**: React useState/useEffect
- **后端**: 无（单机游戏）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 游戏主页面，显示游戏区域和UI元素 |
| /game-over | 游戏结束页面，显示分数和重新开始选项 |

## 4. 核心组件架构

### 4.1 游戏引擎组件
```typescript
interface GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  gameState: GameState;
  animationId: number;
  
  init(): void;
  start(): void;
  stop(): void;
  update(deltaTime: number): void;
  render(): void;
}
```

### 4.2 游戏实体类型
```typescript
interface Goose {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  direction: number;
  hasHat: boolean;
  isCaptured: boolean;
  isDragging: boolean;
  neckLength: number;
}

interface Hammer {
  isActive: boolean;
  x: number;
  y: number;
  isSwinging: boolean;
}

interface GameState {
  score: number;
  timeLeft: number;
  geese: Goose[];
  hammer: Hammer;
  gameStatus: 'playing' | 'paused' | 'ended';
  highScore: number;
}
```

### 4.3 游戏系统接口
```typescript
interface SpawnSystem {
  spawnRate: number;
  maxGeese: number;
  spawnGoose(): void;
  removeGoose(id: string): void;
}

interface MovementSystem {
  updateGoosePosition(goose: Goose, deltaTime: number): void;
  handleBoundaryCollision(goose: Goose): void;
  calculateRandomDirection(): number;
}

interface InteractionSystem {
  handleMouseMove(x: number, y: number): void;
  handleMouseDown(x: number, y: number): void;
  handleMouseUp(x: number, y: number): void;
  checkGooseCollision(x: number, y: number): Goose | null;
  checkBasketCollision(x: number, y: number): boolean;
}

interface ScoreSystem {
  addScore(points: number): void;
  getScore(): number;
  resetScore(): void;
  loadHighScore(): number;
  saveHighScore(score: number): void;
}
```

## 5. 游戏循环架构

```mermaid
graph TD
    A[游戏初始化] --> B[加载资源]
    B --> C[创建Canvas]
    C --> D[绑定事件监听]
    D --> E[开始游戏循环]
    E --> F[更新游戏状态]
    F --> G[处理用户输入]
    G --> H[更新实体位置]
    H --> I[检测碰撞]
    I --> J[渲染画面]
    J --> K{游戏是否结束}
    K -->|否| F
    K -->|是| L[显示结束界面]
```

## 6. 渲染系统设计

### 6.1 渲染层级
1. 背景层：草地背景、装饰元素
2. 实体层：大鹅、帽子、锤子
3. 特效层：粒子效果、得分动画
4. UI层：分数、计时器、工具栏

### 6.2 动画系统
```typescript
interface AnimationSystem {
  animations: Animation[];
  
  addAnimation(animation: Animation): void;
  updateAnimations(deltaTime: number): void;
  renderAnimations(ctx: CanvasRenderingContext2D): void;
}

interface Animation {
  id: string;
  type: 'move' | 'scale' | 'fade' | 'particle';
  duration: number;
  elapsed: number;
  easing: (t: number) => number;
  update(deltaTime: number): boolean; // 返回是否完成
  render(ctx: CanvasRenderingContext2D): void;
}
```

## 7. 性能优化策略

### 7.1 渲染优化
- 使用离屏Canvas缓存静态背景
- 实现脏矩形渲染，只重绘变化区域
- 对象池管理大鹅实例，避免频繁创建销毁

### 7.2 内存管理
- 及时清理完成的动画和粒子效果
- 使用WeakMap管理事件监听器
- 合理设置大鹅数量上限

### 7.3 事件处理
- 使用防抖和节流优化鼠标移动事件
- 事件委托减少监听器数量
- 及时移除不需要的事件监听