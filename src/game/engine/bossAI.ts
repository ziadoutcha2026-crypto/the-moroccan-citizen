import { soundEngine } from '../audio/soundEngine';
import { BOSS_CONFIGS } from '../data/loreAndItems';
import { BossId } from '../types';
import { LiveBoss, LiveRoomRuntime, PlayerState } from './engineTypes';

export function createBossEntity(
  bossId: BossId,
  spawnX: number,
  floorY: number,
  arenaMinX: number,
  arenaMaxX: number
): LiveBoss {
  const c = BOSS_CONFIGS[bossId];
  return {
    id: bossId,
    nameFr: c.nameFr,
    nameEn: c.nameEn,
    x: spawnX,
    y: floorY - c.h,
    w: c.w,
    h: c.h,
    vx: 0,
    vy: 0,
    hp: c.hp,
    maxHp: c.hp,
    phase: 1,
    facing: -1,
    aiState: 'intro',
    aiAttack: 'none',
    stateTimer: 1.2,
    flashTimer: 0,
    active: false,
    defeated: false,
    introBannerTimer: 0,
    arenaMinX,
    arenaMaxX,
    arenaFloorY: floorY,
  };
}

export function updateBossAI(
  boss: LiveBoss,
  rt: LiveRoomRuntime,
  player: PlayerState,
  dt: number,
  hasLionAlly: boolean
) {
  if (!boss.active || boss.defeated) return;
  if (boss.flashTimer > 0) boss.flashTimer -= dt;
  if (boss.introBannerTimer > 0) boss.introBannerTimer -= dt;

  const cfg = BOSS_CONFIGS[boss.id];
  const hpRatio = boss.hp / boss.maxHp;

  if (hpRatio < 0.56 && boss.phase === 1) {
    boss.phase = 2;
    soundEngine.playBossRoar();
    rt.shake = 12;
    spawnBurst(rt, boss.x + boss.w / 2, boss.y + boss.h / 2, cfg.color, 28);
  } else if (
    hpRatio < 0.28 &&
    boss.phase === 2 &&
    (cfg.archetype === 'tyrant' || cfg.archetype === 'shadow')
  ) {
    boss.phase = 3;
    soundEngine.playBossRoar();
    rt.shake = 15;
    spawnBurst(rt, boss.x + boss.w / 2, boss.y + boss.h / 2, '#fbbf24', 36);
  }

  // Autonomous Asad Lion assist in Final Battle
  if (boss.id === 'ombre_eternelle' && hasLionAlly && boss.phase >= 2) {
    rt.lionAllyTimer -= dt;
    if (rt.lionAllyTimer <= 0) {
      rt.lionAllyTimer = 4.2;
      rt.projectiles.push({
        id: `lion_${Date.now()}_${Math.random()}`,
        fromPlayer: true,
        x: player.x + player.w / 2,
        y: player.y + player.h / 2,
        vx: (boss.x - player.x) * 1.45,
        vy: (boss.y - player.y) * 1.15,
        radius: 19,
        damage: 34,
        life: 1.5,
        color: '#fbbf24',
        kind: 'lion_ally',
      });
      spawnBurst(rt, player.x + player.w / 2, player.y, '#fbbf24', 12);
    }
  }

  const floorY = boss.arenaFloorY;
  const minX = boss.arenaMinX + 8;
  const maxX = Math.max(minX + 40, boss.arenaMaxX - boss.w - 8);
  const pxCenter = player.x + player.w / 2;
  const bxCenter = boss.x + boss.w / 2;

  boss.stateTimer -= dt;

  // Gravity & Slam landing
  if (boss.y + boss.h < floorY || boss.vy < 0) {
    boss.vy += 1260 * dt;
    boss.y += boss.vy * dt;
    if (boss.y + boss.h >= floorY) {
      boss.y = floorY - boss.h;
      const impactVy = boss.vy;
      boss.vy = 0;
      if (boss.aiState === 'jump_slam' && impactVy > 210) {
        rt.shake = 10;
        soundEngine.playHit();
        spawnBurst(rt, bxCenter, floorY - 6, cfg.color, 22);
        const waveSpeed = boss.phase >= 2 ? 430 : 340;
        [-1, 1].forEach((dir) => {
          rt.projectiles.push({
            id: `wave_${Date.now()}_${dir}_${Math.random()}`,
            fromPlayer: false,
            x: bxCenter + dir * 24,
            y: floorY - 22,
            vx: dir * waveSpeed,
            vy: 0,
            radius: 15,
            damage: 1,
            life: 2.0,
            color: cfg.color,
            kind: 'ember',
          });
        });
        boss.aiState = 'recover';
        boss.stateTimer = boss.phase >= 2 ? 0.5 : 0.78;
        boss.vx = 0;
      }
    }
  }

  boss.x += boss.vx * dt;
  boss.x = Math.max(minX, Math.min(maxX, boss.x));

  if (boss.aiState === 'intro') {
    if (boss.stateTimer <= 0) {
      boss.aiState = 'idle';
      boss.stateTimer = 0.4;
    }
    return;
  }

  if (boss.aiState === 'idle') {
    boss.facing = pxCenter < bxCenter ? -1 : 1;
    boss.vx = 0;
    boss.telegraphRect = undefined;
    if (boss.stateTimer <= 0) {
      chooseBossAttack(boss, pxCenter, bxCenter);
    }
    return;
  }

  if (boss.aiState === 'windup') {
    boss.vx = 0;
    if (boss.stateTimer <= 0) {
      executeBossAttack(boss, rt, player, floorY);
    }
    return;
  }

  if (boss.aiState === 'attack') {
    if (boss.stateTimer <= 0) {
      boss.vx = 0;
      boss.telegraphRect = undefined;
      boss.aiState = 'recover';
      boss.stateTimer = boss.phase === 3 ? 0.36 : boss.phase === 2 ? 0.48 : 0.7;
    }
    return;
  }

  if (boss.aiState === 'recover') {
    boss.vx *= 0.85;
    if (boss.stateTimer <= 0) {
      boss.aiState = 'idle';
      boss.stateTimer = boss.phase >= 2 ? 0.25 : 0.42;
    }
  }
}

function chooseBossAttack(boss: LiveBoss, pxCenter: number, bxCenter: number) {
  const dist = Math.abs(pxCenter - bxCenter);
  const roll = Math.random();
  const arch = BOSS_CONFIGS[boss.id].archetype;
  boss.facing = pxCenter < bxCenter ? -1 : 1;

  if (arch === 'bouncer') {
    if (roll < 0.58) {
      boss.aiAttack = 'leap_slam';
      boss.stateTimer = 0.38;
    } else if (dist < 300 && roll < 0.84) {
      boss.aiAttack = 'halberd_dash';
      boss.stateTimer = 0.44;
    } else {
      boss.aiAttack = 'ember_barrage';
      boss.stateTimer = 0.46;
    }
  } else if (arch === 'taxman') {
    if (roll < 0.44) {
      boss.aiAttack = 'quill_fan';
      boss.stateTimer = 0.44;
    } else if (roll < 0.76) {
      boss.aiAttack = 'decree_pillars';
      boss.stateTimer = 0.56;
    } else {
      boss.aiAttack = 'scepter_dash';
      boss.stateTimer = 0.45;
    }
  } else if (arch === 'judge') {
    if (roll < 0.46) {
      boss.aiAttack = 'decree_pillars';
      boss.stateTimer = 0.54;
    } else if (roll < 0.78) {
      boss.aiAttack = 'leap_slam';
      boss.stateTimer = 0.44;
    } else {
      boss.aiAttack = 'quill_fan';
      boss.stateTimer = 0.46;
    }
  } else if (arch === 'duelist') {
    if (roll < 0.46) {
      boss.aiAttack = 'scepter_dash';
      boss.stateTimer = 0.34;
    } else if (roll < 0.76) {
      boss.aiAttack = 'quill_fan';
      boss.stateTimer = 0.38;
    } else {
      boss.aiAttack = 'sky_drop';
      boss.stateTimer = 0.38;
    }
  } else if (arch === 'storm') {
    if (roll < 0.42) {
      boss.aiAttack = 'salt_fan';
      boss.stateTimer = 0.44;
    } else if (roll < 0.78) {
      boss.aiAttack = 'sky_drop';
      boss.stateTimer = 0.4;
    } else {
      boss.aiAttack = 'whirl_dash';
      boss.stateTimer = 0.42;
    }
  } else if (arch === 'inquisitor') {
    if (roll < 0.4) {
      boss.aiAttack = 'ember_barrage';
      boss.stateTimer = 0.42;
    } else if (roll < 0.76) {
      boss.aiAttack = 'decree_pillars';
      boss.stateTimer = 0.52;
    } else {
      boss.aiAttack = 'whirl_dash';
      boss.stateTimer = 0.42;
    }
  } else if (arch === 'warden') {
    if (dist < 280 && roll < 0.48) {
      boss.aiAttack = 'halberd_dash';
      boss.stateTimer = 0.44;
    } else if (roll < 0.82) {
      boss.aiAttack = 'leap_slam';
      boss.stateTimer = 0.45;
    } else {
      boss.aiAttack = 'ember_barrage';
      boss.stateTimer = 0.48;
    }
  } else {
    // Tyrant & Eternal Shadow
    if (roll < 0.32) {
      boss.aiAttack = 'decree_pillars';
      boss.stateTimer = boss.phase >= 2 ? 0.48 : 0.64;
    } else if (roll < 0.62) {
      boss.aiAttack = 'quill_fan';
      boss.stateTimer = 0.42;
    } else if (roll < 0.84) {
      boss.aiAttack = 'scepter_dash';
      boss.stateTimer = 0.38;
    } else {
      boss.aiAttack = boss.phase >= 2 ? 'sky_drop' : 'leap_slam';
      boss.stateTimer = 0.42;
    }
  }

  boss.aiState = 'windup';
}

function executeBossAttack(
  boss: LiveBoss,
  rt: LiveRoomRuntime,
  player: PlayerState,
  floorY: number
) {
  const cfg = BOSS_CONFIGS[boss.id];
  const bx = boss.x + boss.w / 2;
  const by = boss.y + boss.h / 2;
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  const actBoost = cfg.act === 3 ? 1.15 : cfg.act === 2 ? 1.08 : 1;
  const speedScale = (boss.phase === 3 ? 1.28 : boss.phase === 2 ? 1.14 : 1) * actBoost;

  if (boss.aiAttack === 'halberd_dash' || boss.aiAttack === 'whirl_dash' || boss.aiAttack === 'scepter_dash') {
    soundEngine.playDash(true);
    boss.vx = boss.facing * 570 * speedScale;
    boss.aiState = 'attack';
    boss.stateTimer = 0.4;
    spawnBurst(rt, bx, by, cfg.color, 14);
  } else if (boss.aiAttack === 'leap_slam') {
    soundEngine.playJump(true);
    boss.vy = -760;
    boss.vx = Math.max(-460, Math.min(460, (px - bx) * 1.35));
    boss.aiState = 'jump_slam';
    boss.stateTimer = 2.0;
  } else if (boss.aiAttack === 'sky_drop') {
    soundEngine.playSpell();
    spawnBurst(rt, bx, by, cfg.color, 18);
    boss.x = Math.max(boss.arenaMinX + 20, Math.min(boss.arenaMaxX - boss.w - 20, px - boss.w / 2));
    boss.y = Math.max(80, floorY - 480);
    boss.vy = 470;
    boss.vx = 0;
    boss.aiState = 'jump_slam';
    boss.stateTimer = 1.5;
  } else if (boss.aiAttack === 'ember_barrage' || boss.aiAttack === 'salt_fan' || boss.aiAttack === 'quill_fan') {
    soundEngine.playSpell();
    const count = boss.phase === 3 ? 7 : boss.phase === 2 ? 5 : 3;
    const baseAngle = Math.atan2(py - by, px - bx);
    for (let i = 0; i < count; i++) {
      const spread = (i - (count - 1) / 2) * 0.24;
      const spd = 330 * speedScale;
      rt.projectiles.push({
        id: `boss_proj_${Date.now()}_${i}_${Math.random()}`,
        fromPlayer: false,
        x: bx,
        y: by - 10,
        vx: Math.cos(baseAngle + spread) * spd,
        vy: Math.sin(baseAngle + spread) * spd,
        radius: 10,
        damage: 1,
        life: 3.0,
        color: cfg.color,
        kind: cfg.archetype === 'storm' ? 'salt' : 'quill',
      });
    }
    boss.aiState = 'attack';
    boss.stateTimer = 0.25;
  } else if (boss.aiAttack === 'decree_pillars') {
    soundEngine.playSpell();
    const offsets = boss.phase >= 2 ? [-210, 0, 210, 380] : [-170, 0, 170];
    offsets.forEach((off, idx) => {
      const tx = Math.max(boss.arenaMinX + 24, Math.min(boss.arenaMaxX - 24, px + off));
      rt.projectiles.push({
        id: `decree_${Date.now()}_${idx}_${Math.random()}`,
        fromPlayer: false,
        x: tx,
        y: Math.max(60, floorY - 500),
        vx: 0,
        vy: 540 * speedScale,
        radius: 20,
        damage: 1,
        life: 1.4,
        color: cfg.color,
        kind: 'decree',
      });
      spawnBurst(rt, tx, floorY - 20, cfg.color, 8);
    });
    boss.aiState = 'attack';
    boss.stateTimer = 0.34;
  }
}

export function spawnBurst(
  rt: LiveRoomRuntime,
  x: number,
  y: number,
  color: string,
  count: number
) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const spd = 60 + Math.random() * 240;
    rt.particles.push({
      x,
      y,
      vx: Math.cos(a) * spd,
      vy: Math.sin(a) * spd - 40,
      size: 2 + Math.random() * 4,
      color,
      life: 0.35 + Math.random() * 0.35,
      maxLife: 0.7,
      gravity: 420,
    });
  }
}
