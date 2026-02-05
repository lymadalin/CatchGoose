export class AssetLoader {
  private static instance: AssetLoader;
  public images: Record<string, HTMLImageElement> = {};
  public loaded: boolean = false;
  private toLoad: number = 0;
  private loadedCount: number = 0;

  private constructor() {}

  public static getInstance(): AssetLoader {
    if (!AssetLoader.instance) {
      AssetLoader.instance = new AssetLoader();
    }
    return AssetLoader.instance;
  }

  public preloadImages(sources: Record<string, string>) {
    const keys = Object.keys(sources);
    this.toLoad += keys.length;

    keys.forEach(key => {
      const img = new Image();
      img.src = sources[key];
      img.onload = () => {
        this.loadedCount++;
        this.checkLoaded();
      };
      img.onerror = () => {
        // console.warn(`Failed to load image: ${sources[key]}`);
        // Treat as loaded to avoid blocking
        this.loadedCount++;
        this.checkLoaded();
      };
      this.images[key] = img;
    });
  }

  public getAnimationFrames(baseKey: string, frameCount: number): HTMLImageElement[] {
    const frames: HTMLImageElement[] = [];
    for (let i = 1; i <= frameCount; i++) {
        const img = this.getImage(`${baseKey}_${i}`);
        if (img) frames.push(img);
    }
    // If no numbered frames, try base key as single frame
    if (frames.length === 0) {
        const img = this.getImage(baseKey);
        if (img) frames.push(img);
    }
    return frames;
  }

  private checkLoaded() {
    if (this.loadedCount >= this.toLoad) {
      this.loaded = true;
      console.log('All assets loaded');
    }
  }

  public getImage(key: string): HTMLImageElement | null {
    const img = this.images[key];
    return (img && img.complete && img.naturalWidth > 0) ? img : null;
  }
}

export const assets = AssetLoader.getInstance();
