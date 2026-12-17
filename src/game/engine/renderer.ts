import { CAVERN_BG_IMAGE, REGION_META } from '../data/loreAndItems';
import { InteractiveDef, RegionId, RoomData, SaveData, ZoneTheme } from '../types';
import {
  drawBossArticulated,
  drawEnemyArticulated,
  drawLionCompanion,
  drawNpcArticulated,
  drawZiadArticulated,
} from './characterArt';
import { LiveRoomRuntime, PlayerState } from './engineTypes';
import { getPropSprite, getTilePattern, getTileSprite, TileStyle } from './textures';
import { getNearestInteractive } from './worldEngine';

const bgImageCache: Record<string, HTMLImageElement> = {};

const ENV_PATHS = [
  '/assets/env/env_marrakech.jpg',
  '/assets/env/env_kasbah.jpg',
  '/assets/env/env_atlas.jpg',
  '/assets/env/env_desert.jpg',
  '/assets/env/env_capitale.jpg',
  '/assets/env/env_throne.jpg',
  '/assets/env/env_tunisie.jpg',
  '/assets/env/env_gloire.jpg',
  '/assets/env/env_cavern.jpg',
];

const PROP_PATHS = [
  '/assets/props/arch_gate.png',
  '/assets/props/banner_1.png',
  '/assets/props/banner_2.png',
  '/assets/props/banner_3.png',
  '/assets/props/cupola_spire.png',
  '/assets/props/lantern_brass.png',
  '/assets/props/palm_1.png',
  '/assets/props/palm_2.png',
  '/assets/props/pillar_ruin.png',
  '/assets/props/rock_1.png',
  '/assets/props/rock_2.png',
  '/assets/props/shrine_pavilion.png',
  '/assets/props/urn_1.png',
  '/assets/props/urn_2.png',
  '/assets/props/waterfall_stream.png',
];

if (typeof window !== 'undefined') {
  ENV_PATHS.forEach((src) => {
    const img = new Image();
    img.src = src;
    bgImageCache[src] = img;
  });
  PROP_PATHS.forEach(getPropSprite);
}

function getBackdropSrcForRoom(room: RoomData): string {
  if (room.theme === 'souterrains' || room.isSecret) {
    return CAVERN_BG_IMAGE;
  }
  switch (room.theme) {
    case 'quartier':
    case 'medina':
    case 'impots':
    case 'judiciaire':
      return '/assets/env/env_marrakech.jpg';
    case 'cite':
    case 'ministre':
    case 'forteresse_cramoisi':
      return '/assets/env/env_kasbah.jpg';
    case 'frontiere':
    case 'sommets':
      return '/assets/env/env_atlas.jpg';
    case 'route':
    case 'algerie':
    case 'libye':
      return '/assets/env/env_desert.jpg';
    case 'capitale':
    case 'gouvernement':
    case 'jardins':
    case 'palais':
      return '/assets/env/env_capitale.jpg';
    case 'trone':
      return '/assets/env/env_throne.jpg';
    case 'tunisie':
      return '/assets/env/env_tunisie.jpg';
    case 'gloire':
      return '/assets/env/env_gloire.jpg';
    default:
      return REGION_META[room.region].bgImage;
  }
}

function getBackdropForRoom(room: RoomData): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const src = getBackdropSrcForRoom(room);
  if (!bgImageCache[src]) {
    const img = new Image();
    img.src = src;
    bgImageCache[src] = img;
  }
  const el = bgImageCache[src];
  return el.complete && el.naturalWidth > 0 ? el : null;
}

function getThemeColors(region: RegionId, theme: ZoneTheme): [string, string] {
  switch (theme) {
    case 'quartier':
    case 'medina':
      return ['#060916', '#141c33'];
    case 'impots':
    case 'judiciaire':
      return ['#0b0a18', '#21152c'];
    case 'cite':
    case 'ministre':
      return ['#140d1e', '#2e1a18'];
    case 'frontiere':
    case 'forteresse_cramoisi':
      return ['#14060c', '#2b0912'];
    case 'sommets':
      return ['#0b1628', '#1b2d47'];
    case 'route':
    case 'algerie':
      return ['#1b1024', '#3b1e10'];
    case 'capitale':
    case 'gouvernement':
    case 'palais':
      return ['#041519', '#0a2a2e'];
    case 'jardins':
      return ['#041a14', '#0b3324'];
    case 'souterrains':
      return ['#040711', '#0d1b2e'];
    case 'trone':
      return ['#17081c', '#2b1214'];
    case 'tunisie':
      return ['#061626', '#0e2d45'];
    case 'libye':
      return ['#140c08', '#29170c'];
    case 'gloire':
      return ['#0b0518', '#241033'];
    default:
      return region === 'acte2' ? ['#041417', '#0a2528'] : ['#050814', '#0f172a'];
  }
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rt: LiveRoomRuntime,
  player: PlayerState,
  save: SaveData,
  time: number
) {
  const { room } = rt;
  const region = room.region;

  const sx = rt.shake > 0 ? (Math.random() - 0.5) * rt.shake * 2 : 0;
  const sy = rt.shake > 0 ? (Math.random() - 0.5) * rt.shake * 2 : 0;

  ctx.save();

  // LAYER 0: Zone-specific Atmospheric Sky Gradient
  const [skyTop, skyBot] = getThemeColors(region, room.theme);
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, skyTop);
  grad.addColorStop(1, skyBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // LAYER 1: Hand-Painted Zone Vista (0.14x Parallax)
  const bgImg = getBackdropForRoom(room);
  if (bgImg) {
    ctx.save();
    ctx.globalAlpha = 0.6;
    const scale = Math.max(w / bgImg.width, h / bgImg.height) * 1.15;
    const dw = bgImg.width * scale;
    const dh = bgImg.height * scale;
    const px = -((rt.cameraX * 0.14) % Math.max(1, dw - w));
    const py = -((rt.cameraY * 0.1) % Math.max(1, dh - h));
    ctx.drawImage(bgImg, px, py, dw, dh);
    ctx.restore();
  }

  // LAYER 2: Extracted Midground Architectural Props & Volumetric God Rays (0.30x Parallax)
  drawParallaxArchitectureAndRays(ctx, w, h, rt.cameraX, region, room.theme, time);

  // LAYER 3: Hanging Banners & Atmospheric Dust/Embers (0.55x Parallax)
  drawMidgroundProps(ctx, w, h, rt.cameraX, region, room.theme, time);
  drawAmbientMotes(ctx, w, h, rt.cameraX, rt.cameraY, region, room.theme, time);

  // LAYER 4: Active World Space (1.0x)
  ctx.save();
  ctx.translate(-rt.cameraX + sx, -rt.cameraY + sy);

  // Environmental waterfalls in Atlas / Mountain / Cavern biomes (behind platforms)
  drawWorldBackdropDecor(ctx, room, time);

  // Walkable Room Portals & Carved Moroccan Archway Gates
  for (const ex of room.exits) {
    if (ex.requiresFlag && !save.flags[ex.requiresFlag]) continue;
    const g = ctx.createRadialGradient(
      ex.x + ex.w / 2,
      ex.y + ex.h / 2,
      6,
      ex.x + ex.w / 2,
      ex.y + ex.h / 2,
      Math.max(ex.w, ex.h) * 0.95
    );
    g.addColorStop(0, 'rgba(251, 191, 36, 0.34)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(ex.x - 24, ex.y - 24, ex.w + 48, ex.h + 48);

    // Frame side doorways cleanly with the carved Moroccan arch_gate sprite
    if (ex.w <= 96 && ex.h >= 60 && ex.y > 70 && ex.y + ex.h < room.height - 40) {
      const arch = getPropSprite('/assets/props/arch_gate.png');
      if (arch) {
        const archH = Math.min(168, Math.max(118, ex.h + 18));
        const archW = archH * (arch.naturalWidth / Math.max(1, arch.naturalHeight));
        const cx = ex.x < 120 ? ex.x + archW * 0.42 : ex.x + ex.w - archW * 0.42;
        ctx.save();
        ctx.globalAlpha = 0.92;
        ctx.drawImage(arch, cx - archW / 2, ex.y + ex.h - archH + 6, archW, archH);
        ctx.restore();
      }
    }
  }

  for (const p of room.platforms) {
    if (p.kind === 'boss_gate' && p.flagRequired && save.flags[p.flagRequired]) continue;
    if (
      (p.kind === 'shortcut_gate' || p.kind === 'breakable_wall' || p.kind === 'breakable_floor') &&
      ((p.flagRequired && save.flags[p.flagRequired]) || (p.unlockFlag && save.flags[p.unlockFlag]))
    ) {
      continue;
    }
    drawTexturedPlatform(ctx, p, region, room.theme, time);
  }

  // Rock outcrops anchored onto wide natural ground ledges
  drawWorldForegroundRocks(ctx, room);

  // Temporary left arena lock gate when boss battle is active
  if (rt.boss && rt.boss.active && !rt.boss.defeated) {
    drawTexturedPlatform(
      ctx,
      { x: rt.boss.arenaMinX - 28, y: 40, w: 28, h: rt.boss.arenaFloorY - 40, kind: 'boss_gate' },
      region,
      room.theme,
      time
    );
  }

  for (const haz of room.hazards) {
    drawHazardArt(ctx, haz, time);
  }

  for (const l of room.lanterns) {
    const swing = rt.lanternSwing[l.id] || Math.sin(time * 2 + l.x * 0.01) * 0.05;
    drawLanternArt(ctx, l.x, l.y, l.radius, l.kind, swing, time);
  }

  const near = getNearestInteractive(player, rt, save);
  for (const item of room.interactives) {
    if (item.kind === 'boss_trigger') continue;
    if (item.kind === 'fast_travel' || item.kind === 'npc') {
      drawNpcArticulated(ctx, item, time);
      if (near?.id === item.id) drawInteractTag(ctx, item, time);
    } else {
      drawPropInteractive(ctx, item, save, time, near?.id === item.id);
    }
  }

  for (const pk of rt.pickups) {
    drawRelicArt(ctx, pk.x, pk.y, pk.kind, time);
  }

  for (const c of rt.coins) {
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(c.x, c.y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(c.x - 1.5, c.y - 3, 3, 6);
    ctx.restore();
  }

  if (save.shade && save.shade.active && save.shade.roomId === room.id) {
    drawShadeArt(ctx, save.shade.x, save.shade.y, time);
  }

  for (const en of rt.enemies) {
    if (!en.dead) drawEnemyArticulated(ctx, en, time);
  }
  if (rt.boss && !rt.boss.defeated) {
    if (!rt.boss.active) ctx.globalAlpha = 0.78;
    drawBossArticulated(ctx, rt.boss, time);
    ctx.globalAlpha = 1;
  }

  if (rt.lionCompanion) {
    drawLionCompanion(ctx, rt.lionCompanion, time);
  }

  for (const pr of rt.projectiles) {
    ctx.save();
    ctx.fillStyle = pr.color;
    ctx.shadowColor = pr.color;
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(pr.x, pr.y, pr.radius * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawZiadArticulated(ctx, player, save, time);

  for (const pt of rt.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  for (const ft of rt.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.min(1, ft.life * 2);
    ctx.font = '700 15px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#04060d';
    ctx.fillText(ft.text, ft.x + 1.5, ft.y + 1.5);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
    ctx.restore();
  }

  ctx.restore();

  drawForegroundParallax(ctx, w, h, rt.cameraX, region, time);

  const dark = room.ambientDarkness;
  const pxScreen = player.x + player.w / 2 - rt.cameraX;
  const pyScreen = player.y + player.h / 2 - rt.cameraY;
  const vig = ctx.createRadialGradient(pxScreen, pyScreen, 130, pxScreen, pyScreen, Math.max(w, h) * 0.8);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, `rgba(3, 5, 11, ${0.42 + dark * 0.48})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

function drawWorldBackdropDecor(
  ctx: CanvasRenderingContext2D,
  room: RoomData,
  time: number
) {
  if (
    room.theme !== 'sommets' &&
    room.theme !== 'frontiere' &&
    room.theme !== 'souterrains' &&
    room.theme !== 'jardins'
  ) {
    return;
  }

  const wf = getPropSprite('/assets/props/waterfall_stream.png');
  if (!wf) return;

  ctx.save();
  const step = 780;
  for (let x = 420; x < room.width - 260; x += step) {
    const shimmer = 0.36 + Math.sin(time * 3.5 + x) * 0.06;
    ctx.globalAlpha = shimmer;
    const drawW = 86;
    const drawH = room.height - 160;
    ctx.drawImage(wf, x, 90, drawW, drawH);
  }
  ctx.restore();
}

function drawWorldForegroundRocks(ctx: CanvasRenderingContext2D, room: RoomData) {
  if (
    room.theme !== 'sommets' &&
    room.theme !== 'frontiere' &&
    room.theme !== 'route' &&
    room.theme !== 'algerie' &&
    room.theme !== 'libye'
  ) {
    return;
  }
  const r1 = getPropSprite('/assets/props/rock_1.png');
  const r2 = getPropSprite('/assets/props/rock_2.png');
  if (!r1 && !r2) return;

  ctx.save();
  ctx.globalAlpha = 0.86;
  room.platforms.forEach((p, idx) => {
    if (p.kind !== 'solid' || p.y < 380 || p.w < 260) return;
    const rock = idx % 2 === 0 ? r1 || r2 : r2 || r1;
    if (!rock) return;
    const rh = 44;
    const rw = rh * (rock.naturalWidth / Math.max(1, rock.naturalHeight));
    const rx = p.x + 36 + ((idx * 173) % Math.max(60, p.w - rw - 72));
    ctx.drawImage(rock, rx, p.y - rh + 4, rw, rh);
  });
  ctx.restore();
}

function drawParallaxArchitectureAndRays(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  camX: number,
  region: RegionId,
  theme: ZoneTheme,
  time: number
) {
  ctx.save();
  const rayColor =
    region === 'acte3'
      ? 'rgba(251, 191, 36, 0.07)'
      : region === 'acte2'
        ? 'rgba(94, 234, 212, 0.07)'
        : region === 'glory'
          ? 'rgba(192, 132, 252, 0.09)'
          : 'rgba(251, 191, 36, 0.05)';
  ctx.fillStyle = rayColor;
  const rayShift = -(camX * 0.22) % 360;
  for (let x = rayShift - 200; x < w + 360; x += 360) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 95, 0);
    ctx.lineTo(x - 110, h);
    ctx.lineTo(x - 205, h);
    ctx.closePath();
    ctx.fill();
  }

  // Extracted Midground Silhouette Props (Palms, Cupola Spires, Golden Shrines, Ruined Pillars)
  const palm1 = getPropSprite('/assets/props/palm_1.png');
  const palm2 = getPropSprite('/assets/props/palm_2.png');
  const shrine = getPropSprite('/assets/props/shrine_pavilion.png');
  const cupola = getPropSprite('/assets/props/cupola_spire.png');
  const pillar = getPropSprite('/assets/props/pillar_ruin.png');

  const isPalmBiome =
    theme === 'quartier' ||
    theme === 'medina' ||
    theme === 'route' ||
    theme === 'algerie' ||
    theme === 'tunisie' ||
    theme === 'libye' ||
    theme === 'jardins';
  const isShrineBiome =
    theme === 'sommets' ||
    theme === 'cite' ||
    theme === 'palais' ||
    theme === 'capitale' ||
    theme === 'ministre' ||
    theme === 'gloire';

  const step = 460;
  const offset = -(camX * 0.32) % step;
  ctx.globalAlpha = 0.42;

  for (let i = -1; i * step < w + step; i++) {
    const x = offset + i * step;
    if (isPalmBiome) {
      const palm = i % 2 === 0 ? palm1 : palm2;
      if (palm) {
        const ph = 240;
        const pw = ph * (palm.naturalWidth / Math.max(1, palm.naturalHeight));
        ctx.drawImage(palm, x + 40, h - ph - 30, pw, ph);
      }
      if (pillar && i % 2 === 1) {
        const rh = 190;
        const rw = rh * (pillar.naturalWidth / Math.max(1, pillar.naturalHeight));
        ctx.drawImage(pillar, x + 230, h - rh - 20, rw, rh);
      }
    } else if (isShrineBiome) {
      const struct = i % 2 === 0 ? shrine : cupola;
      if (struct) {
        const sh = 230;
        const sw = sh * (struct.naturalWidth / Math.max(1, struct.naturalHeight));
        ctx.drawImage(struct, x + 70, h - sh - 34, sw, sh);
      }
    } else if (pillar) {
      const rh = 220;
      const rw = rh * (pillar.naturalWidth / Math.max(1, pillar.naturalHeight));
      ctx.drawImage(pillar, x + 90, h - rh - 24, rw, rh);
    }
  }

  void time;
  ctx.restore();
}

function drawMidgroundProps(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  camX: number,
  region: RegionId,
  theme: ZoneTheme,
  time: number
) {
  if (theme === 'route' || theme === 'algerie' || theme === 'sommets') {
    void h;
    return;
  }

  const b1 = getPropSprite('/assets/props/banner_1.png');
  const b2 = getPropSprite('/assets/props/banner_2.png');
  const b3 = getPropSprite('/assets/props/banner_3.png');
  const banners = [b1, b2, b3].filter((b): b is HTMLImageElement => Boolean(b));

  ctx.save();
  const step = 420;
  const offset = -(camX * 0.55) % step;

  for (let i = -1; i * step < w + step; i++) {
    const x = offset + i * step + 180;
    const sway = Math.sin(time * 2.1 + i * 1.4) * 0.04;
    if (banners.length > 0) {
      const bImg = banners[Math.abs(i) % banners.length];
      const bh = 136;
      const bw = bh * (bImg.naturalWidth / Math.max(1, bImg.naturalHeight));
      ctx.save();
      ctx.globalAlpha = 0.72;
      ctx.translate(x, -4);
      ctx.rotate(sway);
      ctx.drawImage(bImg, -bw / 2, 0, bw, bh);
      ctx.restore();
    } else {
      ctx.fillStyle =
        region === 'acte3'
          ? 'rgba(180, 83, 9, 0.35)'
          : region === 'acte2'
            ? 'rgba(13, 148, 136, 0.35)'
            : 'rgba(153, 27, 27, 0.38)';
      ctx.fillRect(x - 16, 0, 32, 118);
    }
  }
  void h;
  ctx.restore();
}

function drawForegroundParallax(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  camX: number,
  region: RegionId,
  time: number
) {
  ctx.save();
  const fogGrad = ctx.createLinearGradient(0, h - 130, 0, h);
  fogGrad.addColorStop(0, 'rgba(0,0,0,0)');
  fogGrad.addColorStop(
    1,
    region === 'acte3'
      ? 'rgba(45, 22, 10, 0.42)'
      : region === 'acte2'
        ? 'rgba(6, 30, 32, 0.42)'
        : 'rgba(7, 10, 20, 0.48)'
  );
  ctx.fillStyle = fogGrad;
  ctx.fillRect(0, h - 130, w, 130);

  ctx.fillStyle = 'rgba(3, 5, 11, 0.52)';
  const fgStep = 640;
  const off = -(camX * 1.22) % fgStep;
  for (let x = off - fgStep; x < w + fgStep; x += fgStep) {
    ctx.fillRect(x, 0, 20, h);
    ctx.beginPath();
    ctx.moveTo(x + 20, 0);
    ctx.quadraticCurveTo(x + 68, 48, x + 20, 106);
    ctx.closePath();
    ctx.fill();
  }
  void time;
  ctx.restore();
}

function drawAmbientMotes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  camX: number,
  camY: number,
  region: RegionId,
  theme: ZoneTheme,
  time: number
) {
  ctx.save();
  const color =
    theme === 'sommets'
      ? 'rgba(224, 242, 254, 0.45)'
      : region === 'acte3'
        ? 'rgba(251, 191, 36, 0.36)'
        : region === 'acte2'
          ? 'rgba(94, 234, 212, 0.32)'
          : region === 'glory'
            ? 'rgba(192, 132, 252, 0.44)'
            : 'rgba(148, 163, 184, 0.32)';
  ctx.fillStyle = color;
  for (let i = 0; i < 32; i++) {
    const x = ((i * 197 - camX * 0.4 + time * (14 + (i % 5) * 4)) % w + w) % w;
    const y = ((i * 131 - camY * 0.4 + Math.sin(time + i) * 32) % h + h) % h;
    ctx.beginPath();
    ctx.arc(x, y, 1.4 + (i % 3) * 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawModularFloatingDeck(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): boolean {
  const tl = getTileSprite('tile_float_l');
  const tm = getTileSprite('tile_float_m');
  const tr = getTileSprite('tile_float_r');
  if (!tl || !tm || !tr) return false;

  const capW = Math.min(28, Math.floor(w * 0.25));
  const midW = Math.max(0, w - capW * 2);
  ctx.drawImage(tl, x, y, capW, h);
  if (midW > 0) {
    const segW = 36;
    for (let dx = 0; dx < midW; dx += segW) {
      const sw = Math.min(segW, midW - dx);
      ctx.drawImage(tm, x + capW + dx, y, sw, h);
    }
  }
  ctx.drawImage(tr, x + w - capW, y, capW, h);
  return true;
}

function drawModularRockMass(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
): boolean {
  const tl = getTileSprite('tile_rock_tl');
  const tm = getTileSprite('tile_rock_tm');
  const tr = getTileSprite('tile_rock_tr');
  const ml = getTileSprite('tile_rock_ml');
  const mm = getTileSprite('tile_rock_mm');
  const mr = getTileSprite('tile_rock_mr');
  if (!tl || !tm || !tr || !ml || !mm || !mr) return false;

  const tileS = 32;
  const topH = Math.min(tileS, h);
  const sideW = Math.min(tileS, Math.floor(w * 0.25));

  // Top edge row
  ctx.drawImage(tl, x, y, sideW, topH);
  for (let dx = sideW; dx < w - sideW; dx += tileS) {
    const sw = Math.min(tileS, w - sideW - dx);
    ctx.drawImage(tm, x + dx, y, sw, topH);
  }
  ctx.drawImage(tr, x + w - sideW, y, sideW, topH);

  // Mid body rows
  for (let dy = topH; dy < h; dy += tileS) {
    const sh = Math.min(tileS, h - dy);
    ctx.drawImage(ml, x, y + dy, sideW, sh);
    for (let dx = sideW; dx < w - sideW; dx += tileS) {
      const sw = Math.min(tileS, w - sideW - dx);
      ctx.drawImage(mm, x + dx, y + dy, sw, sh);
    }
    ctx.drawImage(mr, x + w - sideW, y + dy, sideW, sh);
  }
  return true;
}

function drawTexturedPlatform(
  ctx: CanvasRenderingContext2D,
  p: { x: number; y: number; w: number; h: number; kind?: string; style?: TileStyle },
  region: RegionId,
  theme: ZoneTheme,
  time: number
) {
  ctx.save();

  if (p.kind === 'boss_gate') {
    const pat = getTilePattern(ctx, 'obsidian');
    ctx.fillStyle = pat || '#1f0b14';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = `rgba(244, 63, 94, ${0.65 + Math.sin(time * 5) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.strokeRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4);
    for (let y = p.y + 24; y < p.y + p.h - 16; y += 32) {
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(p.x + 6, y, p.w - 12, 4);
    }
    ctx.restore();
    return;
  }

  if (p.kind === 'breakable_wall' || p.kind === 'breakable_floor') {
    const pat = getTilePattern(ctx, 'stone');
    ctx.fillStyle = pat || '#334155';
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.strokeStyle = `rgba(251, 191, 36, ${0.65 + Math.sin(time * 4) * 0.25})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(p.x + 12, p.y + 4);
    ctx.lineTo(p.x + p.w * 0.42, p.y + p.h * 0.55);
    ctx.lineTo(p.x + p.w - 14, p.y + p.h - 4);
    ctx.stroke();
    ctx.restore();
    return;
  }

  const resolvedStyle: TileStyle =
    p.kind === 'oneway'
      ? p.style === 'zellige'
        ? 'zellige'
        : p.style === 'stone' || p.style === 'sandstone'
          ? p.style
          : 'wood'
      : p.style ||
        (region === 'acte3'
          ? 'sandstone'
          : region === 'acte2'
            ? 'zellige'
            : region === 'glory'
              ? 'obsidian'
              : 'stone');

  const isRockyBiome =
    theme === 'sommets' ||
    theme === 'frontiere' ||
    theme === 'route' ||
    theme === 'algerie' ||
    theme === 'souterrains';

  // Floating 3-slice platform deck for natural rocky/sandstone oneway ledges
  if (
    p.kind === 'oneway' &&
    (resolvedStyle === 'stone' || resolvedStyle === 'sandstone') &&
    drawModularFloatingDeck(ctx, p.x, p.y, p.w, p.h + 6)
  ) {
    ctx.restore();
    return;
  }

  // Modular 9-slice cliff/rock platforms in Atlas/Desert/Cavern rock ledges
  if (
    p.kind === 'solid' &&
    isRockyBiome &&
    (resolvedStyle === 'stone' || resolvedStyle === 'sandstone') &&
    p.y > 55 &&
    p.w >= 72 &&
    p.h >= 36 &&
    p.h <= 280 &&
    drawModularRockMass(ctx, p.x, p.y, p.w, p.h)
  ) {
    // Subtle sandstone or cavern blue harmonic tint to integrate seamlessly
    if (resolvedStyle === 'sandstone') {
      ctx.fillStyle = 'rgba(217, 119, 6, 0.14)';
      ctx.fillRect(p.x, p.y, p.w, p.h);
    } else if (theme === 'souterrains') {
      ctx.fillStyle = 'rgba(14, 116, 144, 0.18)';
      ctx.fillRect(p.x, p.y, p.w, p.h);
    }
    ctx.restore();
    return;
  }

  // Base fill from extracted zone textures (brick / zellige / sandstone / stone)
  const pat = getTilePattern(ctx, resolvedStyle);
  ctx.fillStyle = pat || '#1e293b';
  ctx.fillRect(p.x, p.y, p.w, p.h);

  const trim =
    resolvedStyle === 'sandstone'
      ? '#d97706'
      : resolvedStyle === 'zellige'
        ? '#14b8a6'
        : resolvedStyle === 'obsidian'
          ? '#eab308'
          : resolvedStyle === 'wood'
            ? '#b45309'
            : '#64748b';

  // Carved top coping bevel matching reference platform caps
  ctx.fillStyle = trim;
  ctx.fillRect(p.x, p.y, p.w, 4);
  ctx.fillStyle = 'rgba(255, 245, 220, 0.16)';
  ctx.fillRect(p.x, p.y + 4, p.w, 2);

  // Outer carved ink border
  ctx.strokeStyle = '#05070e';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(p.x, p.y, p.w, p.h);

  // Carved bridge timber corbels & sagging rope trim on elevated bridges/oneways
  if (p.kind === 'oneway' || (p.h <= 45 && p.w >= 100 && p.y > 60)) {
    ctx.strokeStyle = '#1c1008';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.x + 10, p.y + p.h);
    ctx.quadraticCurveTo(p.x + p.w * 0.5, p.y + p.h + 12, p.x + p.w - 10, p.y + p.h);
    ctx.stroke();

    ctx.fillStyle = '#090d16';
    ctx.beginPath();
    ctx.moveTo(p.x + 8, p.y + p.h);
    ctx.lineTo(p.x + 22, p.y + p.h + 14);
    ctx.lineTo(p.x + 28, p.y + p.h);
    ctx.moveTo(p.x + p.w - 8, p.y + p.h);
    ctx.lineTo(p.x + p.w - 22, p.y + p.h + 14);
    ctx.lineTo(p.x + p.w - 28, p.y + p.h);
    ctx.fill();
  }

  ctx.restore();
}

function drawHazardArt(
  ctx: CanvasRenderingContext2D,
  haz: { x: number; y: number; w: number; h: number; kind: string },
  time: number
) {
  ctx.save();
  if (haz.kind === 'void') {
    const g = ctx.createLinearGradient(0, haz.y, 0, haz.y + haz.h);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.96)');
    ctx.fillStyle = g;
    ctx.fillRect(haz.x, haz.y, haz.w, haz.h);
    ctx.restore();
    return;
  }

  if (haz.kind === 'sawblade') {
    const cx = haz.x + haz.w / 2;
    const cy = haz.y + haz.h / 2;
    const r = Math.min(haz.w, haz.h) * 0.5;
    ctx.translate(cx, cy);
    ctx.rotate(time * 9);
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    const teeth = 12;
    for (let i = 0; i < teeth * 2; i++) {
      const ang = (i * Math.PI) / teeth;
      const rad = i % 2 === 0 ? r : r * 0.7;
      if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  const spikeW = 16;
  const count = Math.floor(haz.w / spikeW);
  for (let i = 0; i < count; i++) {
    const x = haz.x + i * spikeW;
    const tipY = haz.y - (haz.kind === 'crimson_thorns' ? Math.sin(time * 4 + i) * 2.5 : 1);
    ctx.fillStyle = haz.kind === 'crimson_thorns' ? '#be123c' : '#cbd5e1';
    ctx.strokeStyle = '#05070e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(x, haz.y + haz.h);
    ctx.lineTo(x + spikeW * 0.5, tipY);
    ctx.lineTo(x + spikeW, haz.y + haz.h);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = haz.kind === 'crimson_thorns' ? '#fda4af' : '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(x + spikeW * 0.5, tipY);
    ctx.lineTo(x + spikeW * 0.65, haz.y + haz.h);
    ctx.lineTo(x + spikeW * 0.5, haz.y + haz.h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawLanternArt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  kind: string,
  swing: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y - 38);
  ctx.rotate(swing);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 26);
  ctx.stroke();

  const glowColor =
    kind === 'quartz_bell'
      ? 'rgba(56, 189, 248, 0.45)'
      : kind === 'chandelier'
        ? 'rgba(45, 212, 191, 0.45)'
        : 'rgba(251, 191, 36, 0.56)';
  const g = ctx.createRadialGradient(0, 38, 3, 0, 38, r * 4.2);
  g.addColorStop(0, glowColor);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 38, r * 4.2, 0, Math.PI * 2);
  ctx.fill();

  const lanternSprite = getPropSprite('/assets/props/lantern_brass.png');
  if (lanternSprite) {
    const lh = Math.max(42, r * 3.1);
    const lw = lh * (lanternSprite.naturalWidth / Math.max(1, lanternSprite.naturalHeight));
    ctx.drawImage(lanternSprite, -lw / 2, 18, lw, lh);
    if (kind === 'quartz_bell' || kind === 'chandelier') {
      ctx.fillStyle = kind === 'quartz_bell' ? 'rgba(56,189,248,0.4)' : 'rgba(45,212,191,0.4)';
      ctx.beginPath();
      ctx.arc(0, 18 + lh * 0.52, r * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = kind === 'quartz_bell' ? '#38bdf8' : kind === 'chandelier' ? '#2dd4bf' : '#f59e0b';
    ctx.strokeStyle = '#090d16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 22);
    ctx.lineTo(r * 0.85, 32);
    ctx.lineTo(r * 0.65, 46);
    ctx.lineTo(0, 52 + Math.sin(time * 5) * 1.5);
    ctx.lineTo(-r * 0.65, 46);
    ctx.lineTo(-r * 0.85, 32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawPropInteractive(
  ctx: CanvasRenderingContext2D,
  item: InteractiveDef,
  save: SaveData,
  time: number,
  highlighted: boolean
) {
  ctx.save();
  const cx = item.x + item.w / 2;
  const bottom = item.y + item.h;

  if (item.kind === 'bench') {
    const g = ctx.createRadialGradient(item.x - 10, bottom - 28, 3, item.x - 10, bottom - 28, 72);
    g.addColorStop(0, 'rgba(251, 191, 36, 0.48)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(item.x - 10, bottom - 28, 72, 0, Math.PI * 2);
    ctx.fill();

    // Decorative Moroccan urn flanking the resting bench
    const urn = getPropSprite('/assets/props/urn_1.png');
    if (urn) {
      const uh = 34;
      const uw = uh * (urn.naturalWidth / Math.max(1, urn.naturalHeight));
      ctx.drawImage(urn, item.x + item.w + 4, bottom - uh, uw, uh);
    }

    // Lantern brass sprite on bench post
    const lantern = getPropSprite('/assets/props/lantern_brass.png');
    if (lantern) {
      ctx.fillStyle = '#451a03';
      ctx.fillRect(item.x - 12, bottom - 68, 4, 68);
      ctx.drawImage(lantern, item.x - 22, bottom - 68, 22, 42);
    }

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(item.x + 8, bottom - 38, item.w - 16, 16);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(item.x + 2, bottom - 22, item.w - 4, 8);
    ctx.strokeRect(item.x + 2, bottom - 22, item.w - 4, 8);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(item.x + 8, bottom - 14, 7, 14);
    ctx.fillRect(item.x + item.w - 15, bottom - 14, 7, 14);
  } else if (item.kind === 'lore_tablet') {
    const urn2 = getPropSprite('/assets/props/urn_2.png');
    if (urn2) {
      const uh = 28;
      const uw = uh * (urn2.naturalWidth / Math.max(1, urn2.naturalHeight));
      ctx.drawImage(urn2, item.x - uw - 2, bottom - uh, uw, uh);
    }
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(item.x + 5, item.y + 4, item.w - 10, item.h - 4, [18, 18, 2, 2]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = `rgba(56, 189, 248, ${0.65 + Math.sin(time * 4) * 0.25})`;
    ctx.fillRect(cx - 8, item.y + 18, 16, 3);
    ctx.fillRect(cx - 10, item.y + 26, 20, 3);
    ctx.fillRect(cx - 6, item.y + 34, 12, 3);
  } else if (item.kind === 'shortcut_lever') {
    const opened = item.targetFlag ? save.flags[item.targetFlag] : false;
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - 14, bottom - 14, 28, 14);
    ctx.strokeStyle = opened ? '#34d399' : '#fbbf24';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, bottom - 14);
    ctx.lineTo(opened ? cx + 18 : cx - 18, bottom - 46);
    ctx.stroke();
  }

  if (highlighted) drawInteractTag(ctx, item, time);
  ctx.restore();
}

function drawInteractTag(ctx: CanvasRenderingContext2D, item: InteractiveDef, time: number) {
  const cx = item.x + item.w / 2;
  ctx.save();
  ctx.fillStyle = 'rgba(7, 10, 18, 0.88)';
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 1.5;
  const y = item.y - 26 + Math.sin(time * 6) * 3;
  ctx.beginPath();
  ctx.roundRect(cx - 16, y, 32, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fef3c7';
  ctx.font = '700 11px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('E', cx, y + 14);
  ctx.restore();
}

function drawRelicArt(ctx: CanvasRenderingContext2D, x: number, y: number, kind: string, time: number) {
  ctx.save();
  const bob = Math.sin(time * 4 + x) * 5;
  const color =
    kind === 'ability'
      ? '#38bdf8'
      : kind === 'charm'
        ? '#a78bfa'
        : kind === 'mask_shard'
          ? '#f8fafc'
          : kind === 'crimson_relic'
            ? '#f43f5e'
            : '#fbbf24';

  const g = ctx.createRadialGradient(x, y + bob, 3, x, y + bob, 34);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y + bob, 34, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(x, y + bob);
  ctx.rotate(Math.sin(time * 2) * 0.15);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#06080f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -15);
  ctx.lineTo(12, 0);
  ctx.lineTo(0, 15);
  ctx.lineTo(-12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShadeArt(ctx: CanvasRenderingContext2D, x: number, y: number, time: number) {
  ctx.save();
  const bob = Math.sin(time * 4) * 6;
  const g = ctx.createRadialGradient(x, y + bob, 4, x, y + bob, 48);
  g.addColorStop(0, 'rgba(139, 92, 246, 0.65)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y + bob, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#090d16';
  ctx.strokeStyle = '#a78bfa';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x - 14, y + 18 + bob);
  ctx.lineTo(x - 12, y - 16 + bob);
  ctx.lineTo(x, y - 24 + bob);
  ctx.lineTo(x + 12, y - 16 + bob);
  ctx.lineTo(x + 14, y + 18 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#e9d5ff';
  ctx.fillRect(x - 6, y - 11 + bob, 4, 4);
  ctx.fillRect(x + 2, y - 11 + bob, 4, 4);
  ctx.restore();
}
