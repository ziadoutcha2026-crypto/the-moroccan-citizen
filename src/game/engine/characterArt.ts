import { BOSS_CONFIGS } from '../data/loreAndItems';
import { NPC_PORTRAIT_URLS } from '../data/npcDialogues';
import { InteractiveDef, SaveData } from '../types';
import { LionCompanion, LiveBoss, LiveEnemy, PlayerState } from './engineTypes';

const spriteCache: Record<string, HTMLImageElement> = {};
const flashMaskCache: Record<string, HTMLCanvasElement> = {};
const tintMaskCache: Record<string, HTMLCanvasElement> = {};

function getSprite(src: string): HTMLImageElement | null {
  if (typeof window === 'undefined' || !src) return null;
  if (!spriteCache[src]) {
    const img = new Image();
    img.src = src;
    spriteCache[src] = img;
  }
  const el = spriteCache[src];
  return el.complete && el.naturalWidth > 0 ? el : null;
}

function getSolidMask(src: string, img: HTMLImageElement, color: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${src}::${color}`;
  if (color === '#ffffff' && flashMaskCache[src]) return flashMaskCache[src];
  if (color !== '#ffffff' && tintMaskCache[key]) return tintMaskCache[key];

  const c = document.createElement('canvas');
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const g = c.getContext('2d');
  if (!g) return null;
  g.drawImage(img, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color;
  g.fillRect(0, 0, c.width, c.height);
  if (color === '#ffffff') flashMaskCache[src] = c;
  else tintMaskCache[key] = c;
  return c;
}

function toSpriteUrl(portraitUrl: string | undefined, fallback: string): string {
  if (!portraitUrl) return fallback;
  return portraitUrl
    .replace('/assets/characters/', '/assets/sprites/')
    .replace(/\.(jpg|jpeg|webp)$/i, '.png');
}

function drawGroundedSprite(
  ctx: CanvasRenderingContext2D,
  src: string,
  targetH: number,
  options?: {
    offsetY?: number;
    flash?: boolean;
    flashAlpha?: number;
    tintColor?: string;
    tintAlpha?: number;
  }
): { w: number; h: number } | null {
  const img = getSprite(src);
  if (!img) return null;
  const aspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const drawH = targetH;
  const drawW = drawH * aspect;
  const dy = -drawH + (options?.offsetY ?? 0);

  ctx.drawImage(img, -drawW / 2, dy, drawW, drawH);

  if (options?.tintColor) {
    const mask = getSolidMask(src, img, options.tintColor);
    if (mask) {
      ctx.save();
      ctx.globalAlpha = options.tintAlpha ?? 0.45;
      ctx.drawImage(mask, -drawW / 2, dy, drawW, drawH);
      ctx.restore();
    }
  }

  if (options?.flash) {
    const mask = getSolidMask(src, img, '#ffffff');
    if (mask) {
      ctx.save();
      ctx.globalAlpha = options.flashAlpha ?? 0.78;
      ctx.drawImage(mask, -drawW / 2, dy, drawW, drawH);
      ctx.restore();
    }
  }

  return { w: drawW, h: drawH };
}

// Preload core hero/ally, action pose, enemy, and merchant stall sprites
if (typeof window !== 'undefined') {
  [
    '/assets/sprites/heroes/ziad.png',
    '/assets/sprites/heroes/lion.png',
    '/assets/sprites/heroes/horse.png',
    '/assets/sprites/heroes/loyal_companion.png',
    '/assets/sprites/heroes/falcon.png',
    '/assets/sprites/heroes/camel.png',
    '/assets/sprites/actions/ziad_idle.png',
    '/assets/sprites/actions/ziad_ready.png',
    '/assets/sprites/actions/ziad_run1.png',
    '/assets/sprites/actions/ziad_run2.png',
    '/assets/sprites/actions/ziad_fall.png',
    '/assets/sprites/actions/ziad_dash.png',
    '/assets/sprites/actions/ziad_slash.png',
    '/assets/sprites/actions/ziad_heal.png',
    '/assets/sprites/actions/ziad_wall.png',
    '/assets/sprites/actions/shadow_steed.png',
    '/assets/sprites/enemies/lantern_fly.png',
    '/assets/props/merchant_stall.png',
    '/assets/props/supply_cart.png',
  ].forEach(getSprite);
}

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function drawZiadArticulated(
  ctx: CanvasRenderingContext2D,
  player: PlayerState,
  save: SaveData,
  time: number
) {
  ctx.save();
  if (player.invulnTimer > 0 && Math.floor(time * 22) % 2 === 0) {
    ctx.globalAlpha = 0.48;
  }

  const cx = player.x + player.w / 2;
  const bottom = player.y + player.h;
  const speed = Math.abs(player.vx);
  const running = player.onGround && speed > 28;
  const runPhase = player.animTime * (player.ridingHorse ? 19 : 14);
  const mountLift = player.ridingHorse ? -34 : 0;
  const cy = player.y + player.h * 0.5 + mountLift;

  const runFrame = Math.floor(runPhase / Math.PI) % 2 === 0 ? 'ziad_run1' : 'ziad_run2';
  let desiredPose = '/assets/sprites/actions/ziad_idle.png';
  if (player.ridingHorse) {
    desiredPose = player.attackTimer > 0 ? '/assets/sprites/actions/ziad_slash.png' : '/assets/sprites/actions/ziad_ready.png';
  } else if (player.onWall !== 0 && !player.onGround) {
    desiredPose = '/assets/sprites/actions/ziad_wall.png';
  } else if (player.healTimer > 0) {
    desiredPose = '/assets/sprites/actions/ziad_heal.png';
  } else if (player.attackTimer > 0) {
    desiredPose = '/assets/sprites/actions/ziad_slash.png';
  } else if (player.dashTimer > 0) {
    desiredPose = '/assets/sprites/actions/ziad_dash.png';
  } else if (!player.onGround && player.vy > 80) {
    desiredPose = '/assets/sprites/actions/ziad_fall.png';
  } else if (!player.onGround) {
    desiredPose = '/assets/sprites/actions/ziad_run2.png';
  } else if (running) {
    desiredPose = `/assets/sprites/actions/${runFrame}.png`;
  } else if (player.chargeTime > 0.1 || player.attackCooldown > 0) {
    desiredPose = '/assets/sprites/actions/ziad_ready.png';
  }

  const ziadSrc = getSprite(desiredPose) ? desiredPose : '/assets/sprites/heroes/ziad.png';
  const useShadowSteed =
    player.ridingHorse &&
    (player.dashTimer > 0 || (save.unlockedAbilities.includes('shadowDash') && speed > 300)) &&
    Boolean(getSprite('/assets/sprites/actions/shadow_steed.png'));
  const horseSrc = useShadowSteed ? '/assets/sprites/actions/shadow_steed.png' : '/assets/sprites/heroes/horse.png';
  const ziadTargetH = 84;
  const horseTargetH = 104;

  // Dash afterimages rendered using Ziad's true silhouette (never oval/ellipse blobs)
  if (player.dashTimer > 0) {
    const shadow = save.unlockedAbilities.includes('shadowDash');
    const dashColor = shadow ? '#818cf8' : '#38bdf8';
    const dashImg = getSprite(player.ridingHorse ? horseSrc : ziadSrc);
    if (dashImg) {
      for (let i = 1; i <= 3; i++) {
        ctx.save();
        ctx.translate(cx - player.dashDir * i * 22, bottom);
        ctx.scale(player.facing * 1.12, 0.92);
        ctx.globalAlpha = 0.34 / i;
        drawGroundedSprite(ctx, player.ridingHorse ? horseSrc : ziadSrc, player.ridingHorse ? horseTargetH : ziadTargetH, {
          tintColor: dashColor,
          tintAlpha: 0.72,
        });
        ctx.restore();
      }
    }
  }

  // Flowing cloak wake particles/ribbons while moving fast
  if (player.capeTrail.length > 1 && (running || player.dashTimer > 0 || !player.onGround)) {
    ctx.save();
    const cloakGrad = ctx.createLinearGradient(cx, player.y + 12 + mountLift, cx - player.facing * 48, bottom + mountLift);
    cloakGrad.addColorStop(0, 'rgba(15, 23, 42, 0.55)');
    cloakGrad.addColorStop(0.65, 'rgba(127, 29, 29, 0.48)');
    cloakGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.strokeStyle = cloakGrad;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - player.facing * 12, player.y + 22 + mountLift);
    for (let i = 0; i < Math.min(player.capeTrail.length, 6); i++) {
      const pt = player.capeTrail[i];
      const wave = Math.sin(time * 12 + i * 0.9) * (running ? 4 : 2);
      ctx.lineTo(pt.x - player.facing * (i * 6 + 10), pt.y + 18 + mountLift + wave);
    }
    ctx.stroke();
    ctx.restore();
  }

  // Ziad (Horse Form): true hand-illustrated Arabian Stallion / Shadow Steed sprite underneath mounted Ziad
  if (player.ridingHorse) {
    ctx.save();
    const gallopBob = running ? Math.abs(Math.sin(runPhase)) * 5 : Math.sin(time * 2.8) * 1.5;
    const gallopTilt = running ? Math.sin(runPhase) * 0.065 : 0;
    ctx.translate(cx, bottom - gallopBob);
    ctx.scale(player.facing, 1);
    ctx.rotate(gallopTilt);
    drawGroundedSprite(ctx, horseSrc, horseTargetH, {
      flash: player.invulnTimer > 0.78,
      flashAlpha: 0.5,
    });
    ctx.restore();
  }

  // Healing Focus Aura (subtle luminous Moroccan star-glyph ring, no solid box)
  if (player.healTimer > 0) {
    ctx.save();
    ctx.translate(cx, cy - 6);
    ctx.rotate(time * 3);
    ctx.strokeStyle = 'rgba(94, 234, 212, 0.8)';
    ctx.lineWidth = 1.8;
    ctx.shadowColor = '#2dd4bf';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      const r = i % 2 === 0 ? 34 : 18;
      if (i === 0) ctx.moveTo(Math.cos(ang) * r, Math.sin(ang) * r);
      else ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  // Nail Art Charge Ring
  if (player.chargeTime > 0.2) {
    ctx.save();
    ctx.strokeStyle = player.chargeTime >= 0.68 ? '#fbbf24' : '#7dd3fc';
    ctx.lineWidth = 2.6;
    ctx.shadowColor = player.chargeTime >= 0.68 ? '#f59e0b' : '#38bdf8';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(
      cx,
      cy - 8,
      36,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * Math.min(1, player.chargeTime / 0.68)
    );
    ctx.stroke();
    ctx.restore();
  }

  // Smooth squash, stretch, run lean, jump/fall & attack lunge
  let scaleX = 1;
  let scaleY = 1;
  let tilt = 0;
  if (player.landTimer > 0) {
    const p = player.landTimer / 0.14;
    scaleX = 1 + p * 0.14;
    scaleY = 1 - p * 0.12;
  } else if (!player.onGround && player.vy < -180) {
    scaleX = 0.93;
    scaleY = 1.08;
  } else if (!player.onGround && player.vy > 220) {
    scaleX = 0.96;
    scaleY = 1.05;
  } else if (player.dashTimer > 0) {
    scaleX = 1.14;
    scaleY = 0.9;
    tilt = 0.18;
  } else if (running) {
    tilt = 0.08;
    scaleY = 1 + Math.sin(runPhase * 2) * 0.03;
  } else {
    scaleY = 1 + Math.sin(time * 2.6) * 0.015;
  }

  if (player.attackTimer > 0) {
    tilt += 0.12;
    scaleX *= 1.05;
  }

  const strideBob = player.ridingHorse
    ? running
      ? Math.abs(Math.sin(runPhase)) * 5
      : Math.sin(time * 2.8) * 1.5
    : running
      ? Math.abs(Math.sin(runPhase)) * 4.5
      : Math.sin(time * 2.8) * 1.2;

  const drawFacing =
    player.onWall !== 0 && !player.onGround && !player.ridingHorse ? player.onWall : player.facing;

  ctx.save();
  ctx.translate(cx, bottom + mountLift - strideBob);
  ctx.scale(drawFacing * scaleX, scaleY);
  ctx.rotate(tilt);

  drawGroundedSprite(ctx, ziadSrc, player.ridingHorse ? ziadTargetH * 0.86 : ziadTargetH, {
    flash: player.invulnTimer > 0.78,
    flashAlpha: 0.65,
  });

  ctx.restore();

  // Dynamic curved crescent sword slash trail
  if (player.attackTimer > 0) {
    const reach = save.equippedCharms.includes('lame_longue') ? 84 : 64;
    ctx.save();
    ctx.translate(cx, cy - 8);
    if (player.attackDir === 'cyclone') {
      const prog = 1 - player.attackTimer / 0.24;
      ctx.rotate(prog * Math.PI * 2);
      drawCrescentArc(ctx, 0, 0, 68, -Math.PI * 0.7, Math.PI * 0.7, '#fbbf24', '#fef9c3');
      drawCrescentArc(ctx, 0, 0, 62, Math.PI * 0.3, Math.PI * 1.7, '#f59e0b', '#ffffff');
    } else {
      let ang = 0;
      if (player.attackDir === 'left') ang = Math.PI;
      else if (player.attackDir === 'up') ang = -Math.PI / 2;
      else if (player.attackDir === 'down') ang = Math.PI / 2;
      ctx.rotate(ang);
      drawCrescentArc(ctx, 12, 0, reach * 0.8, -1.15, 1.15, '#38bdf8', '#f0f9ff');
    }
    ctx.restore();
  }

  ctx.restore();
}

// Ziad (Lion Form) / Summoned Atlas Lion from Sheet 2
export function drawLionCompanion(ctx: CanvasRenderingContext2D, lion: LionCompanion, time: number) {
  ctx.save();
  const bottom = lion.y + 54;
  const strideBob = lion.vx !== 0 ? Math.abs(Math.sin(time * 20)) * 5 : Math.sin(time * 3) * 1.5;
  const strideTilt = lion.vx !== 0 ? Math.sin(time * 20) * 0.06 : 0;

  ctx.translate(lion.x, bottom - strideBob);

  const g = ctx.createRadialGradient(0, -44, 10, 0, -44, 86);
  g.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, -44, 86, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(lion.facing, 1);
  ctx.rotate(strideTilt);
  drawGroundedSprite(ctx, '/assets/sprites/heroes/lion.png', 96);
  ctx.restore();
}

function drawCrescentArc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  start: number,
  end: number,
  outerColor: string,
  coreColor: string
) {
  ctx.save();
  ctx.shadowColor = outerColor;
  ctx.shadowBlur = 16;
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, start, end);
  ctx.stroke();

  ctx.strokeStyle = coreColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r + 2, start * 0.85, end * 0.85);
  ctx.stroke();
  ctx.restore();
}

function drawOrganicInsect(ctx: CanvasRenderingContext2D, en: LiveEnemy, time: number, flash: boolean) {
  const cx = en.x + en.w / 2;
  const cy = en.y + en.h / 2;
  const bottom = en.y + en.h;

  if (en.kind === 'lantern_fly') {
    const hover = Math.sin(time * 7 + en.x) * 5;
    const tilt = Math.sin(time * 16 + en.x) * 0.08;
    ctx.translate(cx, cy + hover);
    const g = ctx.createRadialGradient(0, 4, 2, 0, 4, 34);
    g.addColorStop(0, flash ? 'rgba(255,255,255,0.85)' : 'rgba(253, 224, 71, 0.52)');
    g.addColorStop(1, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 4, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(-en.facing, 1);
    ctx.rotate(tilt);
    const drawn = drawGroundedSprite(ctx, '/assets/sprites/enemies/lantern_fly.png', 52, {
      offsetY: 26,
      flash,
    });
    if (!drawn) {
      ctx.fillStyle = flash ? '#ffffff' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // Curved Saharan Scorpion silhouette
  const scuttle = Math.sin(time * 18) * 3;
  ctx.translate(cx, bottom);
  ctx.scale(en.facing, 1);
  ctx.strokeStyle = '#090d16';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 9, -10);
    ctx.quadraticCurveTo(i * 10 + 4, -6, i * 11 + scuttle, 0);
    ctx.stroke();
  }
  ctx.fillStyle = flash ? '#ffffff' : '#9a3412';
  ctx.beginPath();
  ctx.moveTo(-18, -12);
  ctx.bezierCurveTo(-14, -24, 14, -24, 18, -12);
  ctx.bezierCurveTo(10, -4, -10, -4, -18, -12);
  ctx.fill();
  ctx.stroke();

  // Pincers
  ctx.fillStyle = flash ? '#ffffff' : '#d97706';
  ctx.beginPath();
  ctx.moveTo(15, -13);
  ctx.quadraticCurveTo(26, -19, 25, -10);
  ctx.quadraticCurveTo(22, -7, 15, -11);
  ctx.fill();
  ctx.stroke();

  // Curved segmented tail
  ctx.strokeStyle = flash ? '#ffffff' : '#b45309';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-14, -14);
  ctx.bezierCurveTo(-28, -28, -22, -40, -6, -36);
  ctx.stroke();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.moveTo(-6, -36);
  ctx.quadraticCurveTo(1, -37, 4, -33);
  ctx.quadraticCurveTo(0, -30, -5, -31);
  ctx.closePath();
  ctx.fill();
}

export function drawEnemyArticulated(ctx: CanvasRenderingContext2D, en: LiveEnemy, time: number) {
  ctx.save();
  const cx = en.x + en.w / 2;
  const bottom = en.y + en.h;
  const flash = en.flashTimer > 0;

  if (en.kind === 'lantern_fly' || en.kind === 'scorpion') {
    drawOrganicInsect(ctx, en, time, flash);
  } else if (en.kind === 'vulture') {
    // Falcon sprite from Sheet 2 soaring/gliding
    const flapBob = Math.sin(time * 12 + en.x) * 5;
    const tilt = Math.sin(time * 12 + en.x) * 0.14;
    ctx.translate(cx, bottom + flapBob);
    ctx.scale(en.facing, 1);
    ctx.rotate(tilt);
    drawGroundedSprite(ctx, '/assets/sprites/heroes/falcon.png', 58, {
      flash,
      tintColor: '#7c2d12',
      tintAlpha: 0.22,
    });
  } else if (en.kind === 'zellige_wraith') {
    // Spectral cloaked acolyte sprite from Sheet 2 with cyan zellige aura
    const floatY = Math.sin(time * 4 + en.x) * 5;
    ctx.translate(cx, bottom + floatY);
    const g = ctx.createRadialGradient(0, -40, 6, 0, -40, 56);
    g.addColorStop(0, 'rgba(45, 212, 191, 0.36)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, -40, 56, 0, Math.PI * 2);
    ctx.fill();

    ctx.scale(en.facing, 1);
    drawGroundedSprite(ctx, '/assets/sprites/npcs/acolyte.png', 82, {
      flash,
      tintColor: '#2dd4bf',
      tintAlpha: 0.28,
    });
  } else {
    // Guard & Gold Sentinel rendered directly from Sheet 2 illustrated warrior sprites
    const isGold = en.kind === 'gold_sentinel';
    const src = isGold ? '/assets/sprites/npcs/soldier_elite.png' : '/assets/sprites/npcs/guard.png';
    const strideBob = Math.abs(Math.sin(time * 9 + en.x)) * 2.8;
    ctx.translate(cx, bottom - strideBob);
    ctx.scale(en.facing, 1);
    ctx.rotate(Math.sin(time * 9 + en.x) * 0.03);
    drawGroundedSprite(ctx, src, isGold ? 94 : 80, {
      flash,
      tintColor: isGold ? '#f59e0b' : undefined,
      tintAlpha: isGold ? 0.22 : 0,
    });
  }

  ctx.restore();
  if (en.hp < en.maxHp) {
    ctx.save();
    ctx.fillStyle = 'rgba(5, 7, 13, 0.85)';
    ctx.fillRect(en.x, en.y - 16, en.w, 5);
    ctx.fillStyle = '#f43f5e';
    ctx.fillRect(en.x + 1, en.y - 15, (en.w - 2) * Math.max(0, en.hp / en.maxHp), 3);
    ctx.restore();
  }
}

export function drawBossArticulated(ctx: CanvasRenderingContext2D, boss: LiveBoss, time: number) {
  ctx.save();
  const cfg = BOSS_CONFIGS[boss.id];
  const cx = boss.x + boss.w / 2;
  const bottom = boss.y + boss.h;
  const flash = boss.flashTimer > 0;
  const windup = boss.aiState === 'windup';
  const moving = Math.abs(boss.vx) > 20;
  const breathe = Math.sin(time * 3.1) * 0.018;
  const strideBob = moving ? Math.abs(Math.sin(time * 10)) * 4 : Math.sin(time * 2.4) * 1.4;
  const targetH = Math.max(126, boss.h * 1.48);

  // Boss Phase / Telegraph Aura
  const auraRadius = boss.w * (boss.phase >= 2 ? 2.1 : 1.75);
  const g = ctx.createRadialGradient(cx, bottom - targetH * 0.45, 12, cx, bottom - targetH * 0.45, auraRadius);
  g.addColorStop(0, windup ? 'rgba(254, 240, 138, 0.58)' : `${cfg.color}58`);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, bottom - targetH * 0.45, auraRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(cx, bottom - strideBob);

  // Subtle ground shadow matching silhouette base
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.46)';
  ctx.beginPath();
  ctx.ellipse(0, strideBob, boss.w * 0.65, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const scaleX = boss.facing * (windup ? 1.07 + Math.sin(time * 24) * 0.03 : 1);
  const scaleY = (windup ? 0.96 : 1) + breathe;
  const tilt = moving ? Math.sin(time * 10) * 0.04 : windup ? -0.06 : 0;

  ctx.scale(scaleX, scaleY);
  ctx.rotate(tilt);

  const spriteSrc = `/assets/sprites/bosses/${boss.id}.png`;
  const drawn = drawGroundedSprite(ctx, spriteSrc, targetH, {
    flash,
    flashAlpha: 0.78,
    tintColor: windup ? '#fef08a' : boss.phase >= 2 ? cfg.color : undefined,
    tintAlpha: windup ? 0.25 : boss.phase >= 2 ? 0.16 : 0,
  });

  if (!drawn) {
    // Minimal loading veil only for the brief millisecond before image finishes decoding
    ctx.fillStyle = cfg.color;
    ctx.globalAlpha = 0.25;
    ctx.fillRect(-boss.w / 2, -boss.h, boss.w, boss.h);
  }

  ctx.restore();
}

function resolveNpcSpriteUrl(item: InteractiveDef): string {
  if (item.kind === 'fast_travel' || item.npcRole === 'cheval') {
    return '/assets/sprites/heroes/horse.png';
  }
  if (item.npcRole === 'lion') {
    return '/assets/sprites/heroes/lion.png';
  }
  if (item.npcRole === 'mystere') {
    return '/assets/sprites/heroes/loyal_companion.png';
  }
  const portrait = item.npcKey ? NPC_PORTRAIT_URLS[item.npcKey] : undefined;
  if (portrait) {
    return toSpriteUrl(portrait, '/assets/sprites/npcs/scholar.png');
  }
  if (item.npcRole === 'marchand_ambulant') return '/assets/sprites/npcs/merchant.png';
  if (item.npcRole === 'forgeron') return '/assets/sprites/npcs/blacksmith.png';
  if (item.npcRole === 'cartographe') return '/assets/sprites/npcs/artist.png';
  return '/assets/sprites/npcs/scholar.png';
}

export function drawNpcArticulated(
  ctx: CanvasRenderingContext2D,
  item: InteractiveDef,
  time: number
) {
  ctx.save();
  const cx = item.x + item.w / 2;
  const bottom = item.y + item.h;
  const h = hashStr(item.npcKey || item.id);
  const breatheScale = 1 + Math.sin(time * 2.2 + h) * 0.014;
  const spriteUrl = resolveNpcSpriteUrl(item);
  const isMountOrBeast =
    item.kind === 'fast_travel' ||
    item.npcRole === 'cheval' ||
    item.npcRole === 'lion' ||
    spriteUrl.includes('camel.png') ||
    spriteUrl.includes('horse.png') ||
    spriteUrl.includes('lion.png');

  // Warm ambient aura beneath NPCs so they stand out crisply from dungeon stone
  const g = ctx.createRadialGradient(cx, bottom - 38, 6, cx, bottom - 38, 56);
  g.addColorStop(0, item.kind === 'fast_travel' ? 'rgba(56, 189, 248, 0.26)' : 'rgba(251, 191, 36, 0.2)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(cx, bottom - 38, 56, 0, Math.PI * 2);
  ctx.fill();

  // Stable hitching lantern post next to Fast Travel Horse
  if (item.kind === 'fast_travel' || item.npcRole === 'cheval') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(item.x - 10, bottom - 76, 7, 76);
    ctx.fillStyle = '#fbbf24';
    ctx.shadowColor = '#f59e0b';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(item.x - 6, bottom - 68, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  // Merchant stalls and caravan carts behind merchants (from reference sheets)
  const isMerchant =
    item.npcRole === 'marchand_ambulant' ||
    Boolean(item.npcKey && item.npcKey.startsWith('marchand'));
  if (isMerchant) {
    const stallSrc =
      h % 2 === 0 ? '/assets/props/merchant_stall.png' : '/assets/props/supply_cart.png';
    ctx.save();
    ctx.translate(cx - 38, bottom);
    drawGroundedSprite(ctx, stallSrc, 98);
    ctx.restore();
  }

  ctx.translate(cx, bottom);
  ctx.scale(1, breatheScale);

  const targetH = isMountOrBeast ? 96 : item.npcKey === 'temoin' ? 68 : 88;
  drawGroundedSprite(ctx, spriteUrl, targetH);

  ctx.restore();
}
