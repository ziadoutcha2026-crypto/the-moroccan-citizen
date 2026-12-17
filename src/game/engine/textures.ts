export type TileStyle = 'stone' | 'wood' | 'sandstone' | 'zellige' | 'obsidian';

const fallbackPatternCache: Partial<Record<TileStyle, CanvasPattern>> = {};
const imagePatternCache: Partial<Record<TileStyle, CanvasPattern>> = {};
const tileImageCache: Record<string, HTMLImageElement> = {};
const propImageCache: Record<string, HTMLImageElement> = {};

const ZONE_TEXTURE_URLS: Record<TileStyle, string> = {
  stone: '/assets/tiles/tex_stone.png',
  sandstone: '/assets/tiles/tex_sandstone.png',
  wood: '/assets/tiles/tex_brick.png',
  zellige: '/assets/tiles/tex_zellige.png',
  obsidian: '/assets/tiles/tex_brick.png',
};

const MODULAR_TILES = [
  'tile_float_l',
  'tile_float_m',
  'tile_float_r',
  'tile_rock_tl',
  'tile_rock_tm',
  'tile_rock_tr',
  'tile_rock_ml',
  'tile_rock_mm',
  'tile_rock_mr',
] as const;

export type ModularTileName = (typeof MODULAR_TILES)[number];

if (typeof window !== 'undefined') {
  Object.values(ZONE_TEXTURE_URLS).forEach((src) => {
    if (!tileImageCache[src]) {
      const img = new Image();
      img.src = src;
      tileImageCache[src] = img;
    }
  });
  MODULAR_TILES.forEach((name) => {
    const src = `/assets/tiles/${name}.png`;
    if (!tileImageCache[src]) {
      const img = new Image();
      img.src = src;
      tileImageCache[src] = img;
    }
  });
}

export function getTileSprite(name: ModularTileName): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const src = `/assets/tiles/${name}.png`;
  if (!tileImageCache[src]) {
    const img = new Image();
    img.src = src;
    tileImageCache[src] = img;
  }
  const el = tileImageCache[src];
  return el.complete && el.naturalWidth > 0 ? el : null;
}

export function getPropSprite(path: string): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  if (!propImageCache[path]) {
    const img = new Image();
    img.src = path;
    propImageCache[path] = img;
  }
  const el = propImageCache[path];
  return el.complete && el.naturalWidth > 0 ? el : null;
}

function createScaledTextureCanvas(
  img: HTMLImageElement,
  style: TileStyle
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const g = c.getContext('2d');
  if (!g) return c;

  g.drawImage(img, 0, 0, 96, 96);

  // Harmonize mood tints directly onto extracted tiles while preserving carved artwork
  if (style === 'obsidian') {
    g.fillStyle = 'rgba(18, 9, 32, 0.56)';
    g.fillRect(0, 0, 96, 96);
    g.strokeStyle = 'rgba(251, 191, 36, 0.14)';
    g.lineWidth = 1;
    g.strokeRect(1, 1, 94, 94);
  } else if (style === 'wood') {
    g.fillStyle = 'rgba(42, 18, 6, 0.42)';
    g.fillRect(0, 0, 96, 96);
  } else if (style === 'stone') {
    g.fillStyle = 'rgba(8, 12, 24, 0.34)';
    g.fillRect(0, 0, 96, 96);
  } else if (style === 'sandstone') {
    g.fillStyle = 'rgba(38, 16, 6, 0.24)';
    g.fillRect(0, 0, 96, 96);
  } else if (style === 'zellige') {
    g.fillStyle = 'rgba(4, 24, 28, 0.28)';
    g.fillRect(0, 0, 96, 96);
  }
  return c;
}

function createFallbackTileCanvas(style: TileStyle): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = 96;
  c.height = 96;
  const ctx = c.getContext('2d');
  if (!ctx) return c;

  if (style === 'stone') {
    ctx.fillStyle = '#151d2e';
    ctx.fillRect(0, 0, 96, 96);
  } else if (style === 'sandstone') {
    ctx.fillStyle = '#472514';
    ctx.fillRect(0, 0, 96, 96);
  } else if (style === 'zellige') {
    ctx.fillStyle = '#0a2629';
    ctx.fillRect(0, 0, 96, 96);
  } else if (style === 'obsidian') {
    ctx.fillStyle = '#140e1f';
    ctx.fillRect(0, 0, 96, 96);
  } else {
    ctx.fillStyle = '#3d1e0d';
    ctx.fillRect(0, 0, 96, 96);
  }
  return c;
}

export function getTilePattern(
  ctx: CanvasRenderingContext2D,
  style: TileStyle
): CanvasPattern | null {
  if (imagePatternCache[style]) {
    return imagePatternCache[style] || null;
  }

  const src = ZONE_TEXTURE_URLS[style];
  const img = typeof window !== 'undefined' ? tileImageCache[src] : undefined;
  if (img && img.complete && img.naturalWidth > 0) {
    const texCanvas = createScaledTextureCanvas(img, style);
    const pat = ctx.createPattern(texCanvas, 'repeat');
    if (pat) {
      imagePatternCache[style] = pat;
      return pat;
    }
  }

  if (!fallbackPatternCache[style]) {
    const pat = ctx.createPattern(createFallbackTileCanvas(style), 'repeat');
    if (pat) fallbackPatternCache[style] = pat;
  }
  return fallbackPatternCache[style] || null;
}
