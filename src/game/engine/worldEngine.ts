import { soundEngine } from '../audio/soundEngine';
import { BOSS_CONFIGS } from '../data/loreAndItems';
import { WORLD_ROOMS } from '../data/worldRooms';
import {
  BossId,
  CharmId,
  EndingId,
  EnemyKind,
  InteractiveDef,
  PickupDef,
  PlatformDef,
  RoomData,
  SaveData,
} from '../types';
import { createBossEntity, spawnBurst, updateBossAI } from './bossAI';
import { InputState, LiveBoss, LiveEnemy, LiveRoomRuntime, PlayerState } from './engineTypes';

export interface EngineCallbacks {
  onRoomChange: (roomId: string, spawnX: number, spawnY: number) => void;
  onSaveChanged: (save: SaveData) => void;
  onInteract: (item: InteractiveDef) => void;
  onToast: (fr: string, en: string, accent?: string) => void;
  onEnding: (endingId: EndingId) => void;
}

const ENEMY_STATS: Record<EnemyKind, { w: number; h: number; hp: number; speed: number; dirhams: number }> = {
  guard: { w: 34, h: 56, hp: 32, speed: 95, dirhams: 12 },
  lantern_fly: { w: 30, h: 30, hp: 20, speed: 105, dirhams: 9 },
  scorpion: { w: 46, h: 34, hp: 45, speed: 145, dirhams: 18 },
  vulture: { w: 42, h: 34, hp: 36, speed: 155, dirhams: 16 },
  zellige_wraith: { w: 36, h: 58, hp: 58, speed: 110, dirhams: 24 },
  gold_sentinel: { w: 48, h: 72, hp: 75, speed: 100, dirhams: 32 },
};

export function createInitialPlayer(x: number, y: number, save: SaveData): PlayerState {
  const bonusMasks = save.equippedCharms.includes('ecaille_lion') ? 2 : 0;
  return {
    x,
    y,
    w: 28,
    h: 52,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    onWall: 0,
    coyoteTimer: 0,
    jumpBuffer: 0,
    airJumpsLeft: save.unlockedAbilities.includes('doubleJump') ? 1 : 0,
    dashTimer: 0,
    dashCooldown: 0,
    dashDir: 1,
    shadowDashReady: save.unlockedAbilities.includes('shadowDash'),
    shadowDashCooldown: 0,
    invulnTimer: 0,
    attackTimer: 0,
    attackCooldown: 0,
    attackDir: 'right',
    chargeTime: 0,
    healTimer: 0,
    diveTimer: 0,
    bonusMasks,
    ridingHorse: false,
    lionCooldown: 0,
    animTime: 0,
    landTimer: 0,
    wasOnGround: false,
    capeTrail: [],
    hitTargetsThisSwing: new Set(),
  };
}

function buildBossFromTrigger(trig: InteractiveDef, room: RoomData): LiveBoss | null {
  if (!trig.bossId) return null;
  const gate = room.platforms.find(
    (p) => p.kind === 'boss_gate' && p.flagRequired === `boss_${trig.bossId}_dead`
  );
  const arenaMinX = Math.max(42, trig.x - 100);
  const arenaMaxX = gate ? gate.x : room.width - 42;
  const floorY = trig.y + trig.h;
  const spawnX = trig.bossSpawnX ?? Math.min(arenaMaxX - 110, trig.x + 340);
  return createBossEntity(trig.bossId, spawnX, floorY, arenaMinX, arenaMaxX);
}

export function createRoomRuntime(roomId: string, save: SaveData): LiveRoomRuntime {
  const room: RoomData = WORLD_ROOMS[roomId] || WORLD_ROOMS.act1_z1;
  const enemies: LiveEnemy[] = room.enemies.map((sp) => {
    const st = ENEMY_STATS[sp.kind];
    return {
      id: sp.id,
      kind: sp.kind,
      x: sp.x,
      y: sp.y,
      w: st.w,
      h: st.h,
      vx: st.speed,
      vy: 0,
      hp: st.hp,
      maxHp: st.hp,
      facing: 1,
      patrolMinX: sp.patrolMinX ?? sp.x - 140,
      patrolMaxX: sp.patrolMaxX ?? sp.x + 140,
      stateTimer: Math.random() * 2,
      attackCooldown: 1 + Math.random(),
      flashTimer: 0,
      dead: false,
      baseY: sp.y,
    };
  });

  const firstUndefeatedTrig = room.interactives.find(
    (i) => i.kind === 'boss_trigger' && i.bossId && !save.defeatedBosses.includes(i.bossId)
  );
  const boss = firstUndefeatedTrig ? buildBossFromTrigger(firstUndefeatedTrig, room) : null;
  const pickups = room.pickups.filter((p) => !save.collectedPickups.includes(p.id));

  return {
    room,
    enemies,
    boss,
    pickups,
    projectiles: [],
    coins: [],
    particles: [],
    floatingTexts: [],
    hitStop: 0,
    shake: 0,
    cameraX: 0,
    cameraY: 0,
    lanternSwing: {},
    lionAllyTimer: 2.5,
    lionCompanion: null,
  };
}

function hasCharm(save: SaveData, id: CharmId): boolean {
  return save.equippedCharms.includes(id);
}

function isPlatformActive(p: PlatformDef, save: SaveData): boolean {
  if (p.kind === 'boss_gate') {
    if (p.flagRequired && save.flags[p.flagRequired]) return false;
    return true;
  }
  if (p.kind === 'shortcut_gate' || p.kind === 'breakable_wall' || p.kind === 'breakable_floor') {
    if (p.flagRequired && save.flags[p.flagRequired]) return false;
    if (p.unlockFlag && save.flags[p.unlockFlag]) return false;
    return true;
  }
  return true;
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function getNearestInteractive(
  player: PlayerState,
  rt: LiveRoomRuntime,
  save: SaveData
): InteractiveDef | null {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  for (const item of rt.room.interactives) {
    if (item.kind === 'boss_trigger') continue;
    if (item.kind === 'shortcut_lever' && item.targetFlag && save.flags[item.targetFlag]) continue;
    const ix = item.x + item.w / 2;
    const iy = item.y + item.h / 2;
    if (Math.hypot(px - ix, py - iy) < 82) {
      return item;
    }
  }
  return null;
}

export function stepWorld(
  dtRaw: number,
  player: PlayerState,
  rt: LiveRoomRuntime,
  save: SaveData,
  input: InputState,
  viewW: number,
  viewH: number,
  callbacks: EngineCallbacks
) {
  const dt = Math.min(0.033, dtRaw);

  if (rt.shake > 0) rt.shake = Math.max(0, rt.shake - dt * 32);
  if (rt.hitStop > 0) {
    rt.hitStop -= dt;
    updateParticlesAndText(rt, dt * 0.35);
    return;
  }

  save.playTimeSeconds += dt;

  for (const k of Object.keys(rt.lanternSwing)) {
    rt.lanternSwing[k] *= 0.92;
  }

  // Multi-Boss Arena Progression & Trigger Check
  if (!rt.boss || rt.boss.defeated) {
    const nextTrig = rt.room.interactives.find(
      (i) => i.kind === 'boss_trigger' && i.bossId && !save.defeatedBosses.includes(i.bossId)
    );
    if (nextTrig) {
      rt.boss = buildBossFromTrigger(nextTrig, rt.room);
    } else {
      rt.boss = null;
    }
  }

  if (rt.boss && !rt.boss.active && !rt.boss.defeated) {
    const trig = rt.room.interactives.find(
      (i) => i.kind === 'boss_trigger' && i.bossId === rt.boss?.id
    );
    if (trig && rectsOverlap(player.x, player.y, player.w, player.h, trig.x, trig.y, trig.w, trig.h)) {
      rt.boss.active = true;
      rt.boss.introBannerTimer = 2.6;
      soundEngine.playBossRoar();
      soundEngine.setMusicMood('boss');
      rt.shake = 10;
    }
  }

  // Interactive check
  const nearInteractive = getNearestInteractive(player, rt, save);
  if (nearInteractive && input.interactJustPressed) {
    if (nearInteractive.kind === 'shortcut_lever' && nearInteractive.targetFlag) {
      save.flags[nearInteractive.targetFlag] = true;
      soundEngine.playUnlock();
      rt.shake = 6;
      callbacks.onToast('Raccourci ouvert !', 'Shortcut unlocked!', '#fbbf24');
      callbacks.onSaveChanged({ ...save });
    } else {
      callbacks.onInteract(nearInteractive);
      return;
    }
  }

  // Cooldowns & timers
  player.animTime += dt;
  if (player.landTimer > 0) player.landTimer = Math.max(0, player.landTimer - dt);
  if (player.invulnTimer > 0) player.invulnTimer -= dt;
  if (player.dashCooldown > 0) player.dashCooldown -= dt;
  if (player.lionCooldown > 0) player.lionCooldown = Math.max(0, player.lionCooldown - dt);
  if (player.shadowDashCooldown > 0) {
    player.shadowDashCooldown -= dt;
    if (player.shadowDashCooldown <= 0) player.shadowDashReady = true;
  }
  if (player.attackCooldown > 0) player.attackCooldown -= dt;
  if (player.attackTimer > 0) player.attackTimer -= dt;
  if (player.diveTimer > 0) player.diveTimer -= dt;

  // --- CHEVAL ARABE MOUNT ([C]) ---
  if (input.horseJustPressed) {
    if (save.unlockedAbilities.includes('horseMount')) {
      player.ridingHorse = !player.ridingHorse;
      soundEngine.playJump(player.ridingHorse);
      spawnBurst(
        rt,
        player.x + player.w / 2,
        player.y + player.h - 10,
        player.ridingHorse ? '#38bdf8' : '#cbd5e1',
        12
      );
      callbacks.onToast(
        player.ridingHorse ? 'Cheval Arabe monté !' : 'Ziad descend de sa monture.',
        player.ridingHorse ? 'Mounted the Arabian Horse!' : 'Dismounted.',
        '#38bdf8'
      );
    }
  }

  // --- LION INVOQUÉ ([V] - Ancien Sifflet) ---
  if (input.lionJustPressed) {
    if (!save.unlockedAbilities.includes('lionWhistle')) {
      callbacks.onToast(
        'Vainquez le Gouverneur cramoisi pour obtenir l’Ancien Sifflet.',
        'Defeat the Crimson Governor to obtain the Ancient Whistle.',
        '#f59e0b'
      );
    } else if (player.lionCooldown <= 0) {
      player.lionCooldown = 4.5;
      soundEngine.playBossRoar();
      rt.shake = 7;
      rt.lionCompanion = {
        x: player.x - player.facing * 36,
        y: player.y + player.h - 54,
        vx: player.facing * 560,
        facing: player.facing,
        life: 1.45,
        hitIds: new Set(),
      };
      spawnBurst(rt, player.x + player.w / 2, player.y + player.h / 2, '#fbbf24', 20);
    }
  }

  // --- FOCUS / HEAL ---
  const healDuration = hasCharm(save, 'focus_rapide') ? 0.42 : 0.85;
  const maxTotalMasks = save.maxMasks;
  if (
    input.healHeld &&
    player.onGround &&
    player.dashTimer <= 0 &&
    save.soul >= 33 &&
    save.masks < maxTotalMasks
  ) {
    player.healTimer += dt;
    player.vx *= 0.7;
    if (Math.random() < 0.45) {
      rt.particles.push({
        x: player.x + player.w / 2 + (Math.random() - 0.5) * 44,
        y: player.y + player.h - Math.random() * 20,
        vx: 0,
        vy: -90 - Math.random() * 60,
        size: 3,
        color: '#99f6e4',
        life: 0.4,
        maxLife: 0.4,
      });
    }
    if (player.healTimer >= healDuration) {
      player.healTimer = 0;
      save.soul = Math.max(0, save.soul - 33);
      save.masks = Math.min(maxTotalMasks, save.masks + 1);
      soundEngine.playHeal();
      spawnBurst(rt, player.x + player.w / 2, player.y + player.h / 2, '#5eead4', 18);
      callbacks.onSaveChanged({ ...save });
    }
  } else {
    player.healTimer = 0;
  }

  // --- MOVEMENT & DASH ---
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  if (moveDir !== 0 && player.dashTimer <= 0) {
    player.facing = moveDir as 1 | -1;
  }

  const hasDash = save.unlockedAbilities.includes('dash');
  if (input.dashJustPressed && hasDash && player.dashCooldown <= 0 && player.diveTimer <= 0) {
    player.dashDir = moveDir !== 0 ? (moveDir as 1 | -1) : player.facing;
    player.facing = player.dashDir;
    player.dashTimer = 0.17;
    player.dashCooldown = 0.42;
    player.vy = 0;
    const isShadow =
      save.unlockedAbilities.includes('shadowDash') &&
      (player.shadowDashReady || hasCharm(save, 'ombre_tranchante'));
    if (isShadow) {
      player.invulnTimer = Math.max(player.invulnTimer, 0.2);
      player.shadowDashReady = false;
      player.shadowDashCooldown = 1.1;
      if (hasCharm(save, 'ombre_tranchante')) {
        rt.projectiles.push({
          id: `shad_${Date.now()}`,
          fromPlayer: true,
          x: player.x + player.w / 2,
          y: player.y + player.h / 2,
          vx: player.dashDir * 220,
          vy: 0,
          radius: 26,
          damage: 14 + save.nailLevel * 4,
          life: 0.22,
          color: '#818cf8',
          kind: 'wave',
        });
      }
    }
    soundEngine.playDash(isShadow);
    spawnBurst(rt, player.x + player.w / 2, player.y + player.h / 2, isShadow ? '#818cf8' : '#cbd5e1', 10);
  }

  if (player.dashTimer > 0) {
    player.dashTimer -= dt;
    player.vx = player.dashDir * 660;
    player.vy = 0;
  } else if (player.diveTimer > 0) {
    player.vx = 0;
    player.vy = 940;
    player.ridingHorse = false;
  } else {
    let baseSpeed = hasCharm(save, 'gazelle') ? (input.sprintHeld ? 385 : 335) : 290;
    if (player.ridingHorse) baseSpeed += 125;
    const targetVx = moveDir * baseSpeed;
    const accel = player.onGround ? 2600 : 1900;
    if (player.vx < targetVx) player.vx = Math.min(targetVx, player.vx + accel * dt);
    else if (player.vx > targetVx) player.vx = Math.max(targetVx, player.vx - accel * dt);

    if (player.onGround) {
      player.coyoteTimer = 0.11;
      player.airJumpsLeft = save.unlockedAbilities.includes('doubleJump') ? 1 : 0;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (input.jumpJustPressed) {
      player.jumpBuffer = 0.12;
    } else {
      player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    }

    const wallSliding =
      !player.onGround &&
      player.onWall !== 0 &&
      player.vy > 0 &&
      save.unlockedAbilities.includes('wallJump') &&
      moveDir === player.onWall;

    if (player.jumpBuffer > 0) {
      if (player.coyoteTimer > 0) {
        player.vy = player.ridingHorse ? -645 : -590;
        player.onGround = false;
        player.coyoteTimer = 0;
        player.jumpBuffer = 0;
        soundEngine.playJump(false);
        spawnBurst(rt, player.x + player.w / 2, player.y + player.h, '#cbd5e1', 6);
      } else if (player.onWall !== 0 && save.unlockedAbilities.includes('wallJump')) {
        player.ridingHorse = false;
        player.vy = -565;
        player.vx = -player.onWall * 360;
        player.facing = (-player.onWall) as 1 | -1;
        player.jumpBuffer = 0;
        soundEngine.playJump(false);
        spawnBurst(rt, player.x + (player.onWall > 0 ? player.w : 0), player.y + player.h / 2, '#e2e8f0', 8);
      } else if (player.airJumpsLeft > 0) {
        player.airJumpsLeft--;
        player.vy = -555;
        player.jumpBuffer = 0;
        soundEngine.playJump(true);
        spawnBurst(rt, player.x + player.w / 2, player.y + player.h, '#fbbf24', 12);
      }
    }

    if (input.jumpJustReleased && player.vy < -210) {
      player.vy *= 0.52;
    }

    const grav = player.vy < 0 ? 1380 : 1620;
    player.vy += grav * dt;
    if (wallSliding && player.vy > 135) {
      player.ridingHorse = false;
      player.vy = 135;
      if (Math.random() < 0.3) {
        rt.particles.push({
          x: player.x + (player.onWall > 0 ? player.w : 0),
          y: player.y + player.h * 0.6,
          vx: -player.onWall * 20,
          vy: -30,
          size: 2,
          color: '#cbd5e1',
          life: 0.2,
          maxLife: 0.2,
        });
      }
    } else if (player.vy > 860) {
      player.vy = 860;
    }
  }

  // --- SPELLS ---
  const spellCost = hasCharm(save, 'sceau_sirocco') ? 24 : 33;
  const spellMult = hasCharm(save, 'sceau_sirocco') ? 1.45 : 1;
  if (input.spellJustPressed && save.soul >= spellCost) {
    if (input.down && !player.onGround && save.unlockedAbilities.includes('spellDive')) {
      save.soul -= spellCost;
      player.diveTimer = 0.7;
      player.invulnTimer = Math.max(player.invulnTimer, 0.5);
      soundEngine.playSpell();
      callbacks.onSaveChanged({ ...save });
    } else if (input.up && save.unlockedAbilities.includes('spellHowl')) {
      save.soul -= spellCost;
      soundEngine.playSpell();
      rt.shake = 7;
      rt.projectiles.push({
        id: `howl_${Date.now()}`,
        fromPlayer: true,
        x: player.x + player.w / 2,
        y: player.y - 20,
        vx: 0,
        vy: -520,
        radius: 56,
        damage: Math.round((34 + save.nailLevel * 8) * spellMult),
        life: 0.45,
        color: '#fbbf24',
        kind: 'howl',
      });
      spawnBurst(rt, player.x + player.w / 2, player.y, '#fbbf24', 18);
      callbacks.onSaveChanged({ ...save });
    } else if (save.unlockedAbilities.includes('spellWave')) {
      save.soul -= spellCost;
      soundEngine.playSpell();
      rt.projectiles.push({
        id: `wave_${Date.now()}`,
        fromPlayer: true,
        x: player.x + player.w / 2 + player.facing * 20,
        y: player.y + player.h / 2,
        vx: player.facing * 640,
        vy: 0,
        radius: 22,
        damage: Math.round((28 + save.nailLevel * 6) * spellMult),
        life: 1.1,
        color: '#5eead4',
        kind: 'wave',
      });
      callbacks.onSaveChanged({ ...save });
    }
  }

  // --- MELEE ATTACK & NAIL ART ---
  if (input.attack && save.unlockedAbilities.includes('nailArt')) {
    player.chargeTime += dt;
  } else if (input.attackJustReleased && player.chargeTime >= 0.68 && save.unlockedAbilities.includes('nailArt')) {
    player.chargeTime = 0;
    player.attackTimer = 0.24;
    player.attackCooldown = 0.35;
    player.attackDir = 'cyclone';
    player.hitTargetsThisSwing.clear();
    soundEngine.playSlash(true);
    spawnBurst(rt, player.x + player.w / 2, player.y + player.h / 2, '#f8fafc', 14);
  } else if (!input.attack) {
    player.chargeTime = 0;
  }

  if (input.attackJustPressed && player.attackCooldown <= 0 && player.dashTimer <= 0) {
    player.attackTimer = 0.16;
    player.attackCooldown = 0.26;
    player.hitTargetsThisSwing.clear();
    if (input.up) player.attackDir = 'up';
    else if (input.down && !player.onGround) player.attackDir = 'down';
    else player.attackDir = player.facing === 1 ? 'right' : 'left';
    soundEngine.playSlash(false);
  }

  // --- COLLIDE WITH PLATFORMS & ARENA LOCK ---
  const activePlatforms = rt.room.platforms.filter((p) => isPlatformActive(p, save));
  if (rt.boss && rt.boss.active && !rt.boss.defeated) {
    activePlatforms.push({ x: rt.boss.arenaMinX - 28, y: 0, w: 28, h: rt.room.height, kind: 'solid' });
    activePlatforms.push({ x: rt.boss.arenaMaxX, y: 0, w: 36, h: rt.room.height, kind: 'solid' });
  }

  // Horizontal step
  player.x += player.vx * dt;
  player.onWall = 0;
  for (const p of activePlatforms) {
    if (p.kind === 'oneway') continue;
    if (rectsOverlap(player.x, player.y + 4, player.w, player.h - 8, p.x, p.y, p.w, p.h)) {
      if (player.vx > 0) {
        player.x = p.x - player.w;
        player.onWall = 1;
      } else if (player.vx < 0) {
        player.x = p.x + p.w;
        player.onWall = -1;
      }
      player.vx = 0;
    }
  }
  if (player.onWall === 0 && !player.onGround && moveDir !== 0) {
    for (const p of activePlatforms) {
      if (p.kind === 'oneway') continue;
      if (rectsOverlap(player.x + moveDir * 3, player.y + 6, player.w, player.h - 12, p.x, p.y, p.w, p.h)) {
        player.onWall = moveDir as -1 | 1;
        break;
      }
    }
  }

  // Vertical step
  const prevBottom = player.y + player.h;
  const wasDiving = player.diveTimer > 0;
  player.y += player.vy * dt;
  player.onGround = false;
  for (const p of activePlatforms) {
    if (p.kind === 'oneway') {
      if (
        player.vy >= 0 &&
        prevBottom <= p.y + 10 &&
        !(input.down && input.jumpJustPressed) &&
        rectsOverlap(player.x + 2, player.y, player.w - 4, player.h, p.x, p.y, p.w, p.h)
      ) {
        player.y = p.y - player.h;
        player.vy = 0;
        player.onGround = true;
      }
      continue;
    }

    if (rectsOverlap(player.x + 2, player.y, player.w - 4, player.h, p.x, p.y, p.w, p.h)) {
      if (player.vy >= 0) {
        if (wasDiving && p.kind === 'breakable_floor' && p.unlockFlag) {
          save.flags[p.unlockFlag] = true;
          soundEngine.playUnlock();
          rt.shake = 12;
          spawnBurst(rt, p.x + p.w / 2, p.y, '#2dd4bf', 24);
          callbacks.onToast('Passage secret brisé !', 'Secret floor shattered!', '#2dd4bf');
          callbacks.onSaveChanged({ ...save });
        } else {
          player.y = p.y - player.h;
          player.vy = 0;
          player.onGround = true;
          if (wasDiving) {
            player.diveTimer = 0;
            rt.shake = 9;
            soundEngine.playHit();
            spawnBurst(rt, player.x + player.w / 2, player.y + player.h, '#f59e0b', 18);
            damageNearbyWithDive(player, rt, save, callbacks);
          }
        }
      } else if (player.vy < 0) {
        player.y = p.y + p.h;
        player.vy = 0;
      }
    }
  }

  if (player.onGround && !player.wasOnGround) {
    player.landTimer = 0.14;
    spawnBurst(rt, player.x + player.w / 2, player.y + player.h, '#cbd5e1', 7);
  } else if (player.onGround && Math.abs(player.vx) > 150 && Math.random() < (player.ridingHorse ? 0.55 : 0.25)) {
    rt.particles.push({
      x: player.x + player.w / 2 - player.facing * 8,
      y: player.y + player.h - 2,
      vx: -player.facing * (25 + Math.random() * 45),
      vy: -15 - Math.random() * 25,
      size: player.ridingHorse ? 3 : 2.2,
      color: player.ridingHorse ? 'rgba(251, 191, 36, 0.5)' : 'rgba(203, 213, 225, 0.55)',
      life: 0.28,
      maxLife: 0.28,
    });
  }
  player.wasOnGround = player.onGround;

  player.capeTrail.unshift({ x: player.x + player.w / 2, y: player.y + player.h * 0.45 });
  if (player.capeTrail.length > 9) player.capeTrail.pop();

  if (player.attackTimer > 0) {
    resolveSwordHits(player, rt, save, callbacks);
  }

  // --- HAZARDS ---
  for (const haz of rt.room.hazards) {
    if (rectsOverlap(player.x + 4, player.y + 4, player.w - 8, player.h - 6, haz.x, haz.y, haz.w, haz.h)) {
      if (haz.kind === 'void') {
        damagePlayer(player, rt, save, 1, callbacks, true);
        // Safe respawn onto nearest solid ledge to the left or entry terrace
        const safeLedge = rt.room.platforms
          .filter((p) => p.kind === 'solid' && p.h < 300 && p.x + p.w <= player.x + 40)
          .sort((a, b) => b.x - a.x)[0];
        if (safeLedge) {
          player.x = safeLedge.x + safeLedge.w * 0.4;
          player.y = safeLedge.y - player.h - 8;
        } else {
          player.x = 180;
          player.y = 580;
        }
        player.vx = 0;
        player.vy = 0;
      } else {
        damagePlayer(player, rt, save, 1, callbacks, false);
        player.vy = -340;
      }
    }
  }

  // --- LION COMPANION CHARGE ---
  if (rt.lionCompanion) {
    const lion = rt.lionCompanion;
    lion.life -= dt;
    lion.x += lion.vx * dt;
    if (Math.random() < 0.5) {
      rt.particles.push({
        x: lion.x,
        y: lion.y + 36,
        vx: -lion.facing * 40,
        vy: -20 - Math.random() * 30,
        size: 3.5,
        color: '#fbbf24',
        life: 0.3,
        maxLife: 0.3,
      });
    }
    const lionDmg = 34 + save.nailLevel * 8;
    for (const en of rt.enemies) {
      if (!en.dead && !lion.hitIds.has(en.id) && rectsOverlap(lion.x - 36, lion.y, 72, 56, en.x, en.y, en.w, en.h)) {
        lion.hitIds.add(en.id);
        hurtEnemy(en, lionDmg, player, rt, save, 8, callbacks);
      }
    }
    if (
      rt.boss &&
      rt.boss.active &&
      !rt.boss.defeated &&
      !lion.hitIds.has(rt.boss.id) &&
      rectsOverlap(lion.x - 36, lion.y, 72, 56, rt.boss.x, rt.boss.y, rt.boss.w, rt.boss.h)
    ) {
      lion.hitIds.add(rt.boss.id);
      hurtBoss(lionDmg, rt, save, 12, callbacks);
    }
    if (lion.life <= 0) {
      rt.lionCompanion = null;
    }
  }

  // --- UPDATE ENEMIES & BOSS ---
  updateEnemies(dt, player, rt, save, callbacks);

  if (rt.boss && rt.boss.active && !rt.boss.defeated) {
    const hasLion = save.unlockedAbilities.includes('lionWhistle');
    updateBossAI(rt.boss, rt, player, dt, hasLion);
    if (
      rectsOverlap(
        player.x + 4,
        player.y + 4,
        player.w - 8,
        player.h - 8,
        rt.boss.x + 6,
        rt.boss.y + 6,
        rt.boss.w - 12,
        rt.boss.h - 12
      )
    ) {
      damagePlayer(player, rt, save, 1, callbacks, false);
    }
  }

  updateProjectiles(dt, player, rt, save, callbacks);
  updateCoinsAndPickups(dt, player, rt, save, callbacks);

  // --- SHADE RECOVERY ---
  if (save.shade && save.shade.active && save.shade.roomId === rt.room.id) {
    const sx = save.shade.x;
    const sy = save.shade.y;
    if (Math.hypot(player.x + player.w / 2 - sx, player.y + player.h / 2 - sy) < 42) {
      save.dirhams += save.shade.dirhams;
      save.soul = save.maxSoul;
      save.shade = null;
      soundEngine.playUnlock();
      spawnBurst(rt, sx, sy, '#a78bfa', 22);
      callbacks.onToast('Ombre récupérée ! Âme restaurée.', 'Shade reclaimed! Soul restored.', '#a78bfa');
      callbacks.onSaveChanged({ ...save });
    }
  }

  // --- ROOM EXITS ---
  for (const ex of rt.room.exits) {
    if (ex.requiresFlag && !save.flags[ex.requiresFlag]) continue;
    if (rectsOverlap(player.x, player.y, player.w, player.h, ex.x, ex.y, ex.w, ex.h)) {
      callbacks.onRoomChange(ex.targetRoom, ex.targetX, ex.targetY);
      return;
    }
  }

  // --- CAMERA SMOOTH FOLLOW ---
  const targetCamX = Math.max(0, Math.min(rt.room.width - viewW, player.x + player.w / 2 - viewW / 2));
  const targetCamY = Math.max(0, Math.min(rt.room.height - viewH, player.y + player.h / 2 - viewH / 2));
  rt.cameraX += (targetCamX - rt.cameraX) * Math.min(1, dt * 8.5);
  rt.cameraY += (targetCamY - rt.cameraY) * Math.min(1, dt * 8.5);

  updateParticlesAndText(rt, dt);
}

function getSlashRect(player: PlayerState, save: SaveData) {
  const reach = hasCharm(save, 'lame_longue') ? 78 : 58;
  const cx = player.x + player.w / 2;
  const cy = player.y + player.h / 2;
  if (player.attackDir === 'cyclone') {
    return { x: cx - 72, y: cy - 58, w: 144, h: 116 };
  }
  if (player.attackDir === 'up') {
    return { x: cx - 34, y: player.y - reach + 10, w: 68, h: reach };
  }
  if (player.attackDir === 'down') {
    return { x: cx - 34, y: player.y + player.h - 10, w: 68, h: reach };
  }
  if (player.attackDir === 'right') {
    return { x: player.x + player.w - 6, y: cy - 28, w: reach, h: 56 };
  }
  return { x: player.x - reach + 6, y: cy - 28, w: reach, h: 56 };
}

function resolveSwordHits(
  player: PlayerState,
  rt: LiveRoomRuntime,
  save: SaveData,
  callbacks: EngineCallbacks
) {
  const slash = getSlashRect(player, save);
  const nailDmg = 10 + (save.nailLevel - 1) * 6;
  const dmg = player.attackDir === 'cyclone' ? Math.round(nailDmg * 1.9) : nailDmg;
  const soulGain = hasCharm(save, 'pierre_ame') ? 17 : 11;

  for (const l of rt.room.lanterns) {
    if (player.hitTargetsThisSwing.has(l.id)) continue;
    if (rectsOverlap(slash.x, slash.y, slash.w, slash.h, l.x - l.radius, l.y - l.radius, l.radius * 2, l.radius * 2)) {
      player.hitTargetsThisSwing.add(l.id);
      rt.lanternSwing[l.id] = (player.facing || 1) * 0.55;
      soundEngine.playPogo();
      spawnBurst(rt, l.x, l.y, '#fbbf24', 10);
      if (player.attackDir === 'down') {
        player.vy = -565;
        player.airJumpsLeft = save.unlockedAbilities.includes('doubleJump') ? 1 : 0;
        player.dashCooldown = 0;
      }
    }
  }

  if (player.attackDir === 'down') {
    for (let idx = 0; idx < rt.room.hazards.length; idx++) {
      const haz = rt.room.hazards[idx];
      if (!haz.pogoable) continue;
      const key = `haz_${idx}`;
      if (player.hitTargetsThisSwing.has(key)) continue;
      if (rectsOverlap(slash.x, slash.y, slash.w, slash.h, haz.x, haz.y, haz.w, haz.h)) {
        player.hitTargetsThisSwing.add(key);
        player.vy = -545;
        player.airJumpsLeft = save.unlockedAbilities.includes('doubleJump') ? 1 : 0;
        player.dashCooldown = 0;
        soundEngine.playPogo();
        spawnBurst(rt, player.x + player.w / 2, haz.y, '#f8fafc', 8);
      }
    }
  }

  for (const p of rt.room.platforms) {
    if (p.kind !== 'breakable_wall' || !p.unlockFlag || save.flags[p.unlockFlag]) continue;
    if (rectsOverlap(slash.x, slash.y, slash.w, slash.h, p.x - 6, p.y - 6, p.w + 12, p.h + 12)) {
      save.flags[p.unlockFlag] = true;
      soundEngine.playUnlock();
      rt.shake = 10;
      spawnBurst(rt, p.x + p.w / 2, p.y + p.h / 2, '#94a3b8', 24);
      callbacks.onToast('Passage secret révélé !', 'Secret passage uncovered!', '#fbbf24');
      callbacks.onSaveChanged({ ...save });
    }
  }

  for (const en of rt.enemies) {
    if (en.dead || player.hitTargetsThisSwing.has(en.id)) continue;
    if (rectsOverlap(slash.x, slash.y, slash.w, slash.h, en.x, en.y, en.w, en.h)) {
      player.hitTargetsThisSwing.add(en.id);
      hurtEnemy(en, dmg, player, rt, save, soulGain, callbacks);
      if (player.attackDir === 'down') {
        player.vy = -550;
        player.airJumpsLeft = save.unlockedAbilities.includes('doubleJump') ? 1 : 0;
      } else if (player.attackDir === 'left' || player.attackDir === 'right') {
        player.vx = -player.facing * 140;
      }
    }
  }

  if (rt.boss && rt.boss.active && !rt.boss.defeated && !player.hitTargetsThisSwing.has('boss')) {
    if (rectsOverlap(slash.x, slash.y, slash.w, slash.h, rt.boss.x, rt.boss.y, rt.boss.w, rt.boss.h)) {
      player.hitTargetsThisSwing.add('boss');
      hurtBoss(dmg, rt, save, soulGain, callbacks);
      if (player.attackDir === 'down') {
        player.vy = -555;
        player.airJumpsLeft = save.unlockedAbilities.includes('doubleJump') ? 1 : 0;
      }
    }
  }
}

function damageNearbyWithDive(player: PlayerState, rt: LiveRoomRuntime, save: SaveData, callbacks: EngineCallbacks) {
  const dmg = 38 + save.nailLevel * 8;
  const cx = player.x + player.w / 2;
  const cy = player.y + player.h;
  for (const en of rt.enemies) {
    if (!en.dead && Math.hypot(en.x + en.w / 2 - cx, en.y + en.h / 2 - cy) < 130) {
      hurtEnemy(en, dmg, player, rt, save, 0, callbacks);
    }
  }
  if (rt.boss && rt.boss.active && !rt.boss.defeated) {
    if (Math.hypot(rt.boss.x + rt.boss.w / 2 - cx, rt.boss.y + rt.boss.h - cy) < 150) {
      hurtBoss(dmg, rt, save, 0, callbacks);
    }
  }
}

function hurtEnemy(
  en: LiveEnemy,
  dmg: number,
  player: PlayerState,
  rt: LiveRoomRuntime,
  save: SaveData,
  soulGain: number,
  callbacks: EngineCallbacks
) {
  en.hp -= dmg;
  en.flashTimer = 0.12;
  en.vx = (en.x + en.w / 2 < player.x + player.w / 2 ? -1 : 1) * 180;
  rt.hitStop = 0.038;
  rt.shake = 5;
  soundEngine.playHit();
  save.soul = Math.min(save.maxSoul, save.soul + soulGain);
  spawnBurst(rt, en.x + en.w / 2, en.y + en.h / 2, '#f8fafc', 9);
  rt.floatingTexts.push({
    x: en.x + en.w / 2,
    y: en.y - 6,
    vy: -45,
    text: `${dmg}`,
    color: '#fef3c7',
    life: 0.55,
  });

  if (en.hp <= 0) {
    en.dead = true;
    save.killsByType[en.kind] = (save.killsByType[en.kind] || 0) + 1;
    spawnBurst(rt, en.x + en.w / 2, en.y + en.h / 2, '#f59e0b', 18);
    const totalCoins = ENEMY_STATS[en.kind].dirhams;
    for (let i = 0; i < 4; i++) {
      rt.coins.push({
        id: `c_${Date.now()}_${i}_${Math.random()}`,
        x: en.x + en.w / 2,
        y: en.y + en.h / 2,
        vx: (Math.random() - 0.5) * 240,
        vy: -180 - Math.random() * 140,
        value: Math.ceil(totalCoins / 4),
        life: 16,
      });
    }
    callbacks.onSaveChanged({ ...save });
  }
}

function hurtBoss(
  dmg: number,
  rt: LiveRoomRuntime,
  save: SaveData,
  soulGain: number,
  callbacks: EngineCallbacks
) {
  const boss = rt.boss;
  if (!boss || boss.defeated) return;
  boss.hp -= dmg;
  boss.flashTimer = 0.1;
  rt.hitStop = 0.045;
  rt.shake = 6;
  soundEngine.playHit();
  save.soul = Math.min(save.maxSoul, save.soul + soulGain);
  spawnBurst(rt, boss.x + boss.w / 2, boss.y + boss.h / 2, '#fbbf24', 11);
  rt.floatingTexts.push({
    x: boss.x + boss.w / 2,
    y: boss.y - 10,
    vy: -48,
    text: `${dmg}`,
    color: '#fde68a',
    life: 0.6,
  });

  if (boss.hp <= 0) {
    boss.hp = 0;
    boss.defeated = true;
    boss.active = false;
    rt.projectiles = rt.projectiles.filter((p) => p.fromPlayer);
    rt.shake = 18;
    soundEngine.playUnlock();
    spawnBurst(rt, boss.x + boss.w / 2, boss.y + boss.h / 2, '#fbbf24', 55);
    handleBossVictory(boss.id, rt.room.region, save, callbacks);
  }
}

function handleBossVictory(
  bossId: BossId,
  region: RoomData['region'],
  save: SaveData,
  callbacks: EngineCallbacks
) {
  if (!save.defeatedBosses.includes(bossId)) {
    save.defeatedBosses.push(bossId);
  }
  save.flags[`boss_${bossId}_dead`] = true;
  soundEngine.setMusicMood(region);

  const cfg = BOSS_CONFIGS[bossId];

  if (bossId === 'gardien_rebond') {
    if (!save.unlockedAbilities.includes('dash')) save.unlockedAbilities.push('dash');
    save.dirhams += 120;
    callbacks.onToast(
      'Gardien du Rebond vaincu ! Élan du Désert (Dash) débloqué !',
      'Bounce Guardian defeated! Desert Dash unlocked!',
      '#38bdf8'
    );
  } else if (bossId === 'juge') {
    if (!save.unlockedAbilities.includes('wallJump')) save.unlockedAbilities.push('wallJump');
    save.dirhams += 180;
    callbacks.onToast(
      'Le Juge vaincu ! Griffes de Zellige (Wall Jump) débloquées !',
      'The Judge defeated! Zellige Claws (Wall Jump) unlocked!',
      '#38bdf8'
    );
  } else if (bossId === 'general') {
    if (!save.unlockedAbilities.includes('doubleJump')) save.unlockedAbilities.push('doubleJump');
    save.dirhams += 210;
    callbacks.onToast(
      'Le Général vaincu ! Ailes du Sirocco (Double Saut) débloquées !',
      'The General defeated! Sirocco Wings (Double Jump) unlocked!',
      '#fbbf24'
    );
  } else if (bossId === 'tempete_sommets') {
    if (!save.unlockedAbilities.includes('spellDive')) save.unlockedAbilities.push('spellDive');
    save.dirhams += 250;
    callbacks.onToast(
      'Tempête des sommets apaisée ! Sort : Plongeon Tellurique débloqué !',
      'Summit Tempest quelled! Spell: Telluric Dive unlocked!',
      '#38bdf8'
    );
  } else if (bossId === 'gouverneur_cramoisi') {
    if (!save.unlockedAbilities.includes('lionWhistle')) save.unlockedAbilities.push('lionWhistle');
    save.flags.seal_medina = true;
    save.dirhams += 420;
    callbacks.onToast(
      'Gouverneur cramoisi vaincu ! Ancien Sifflet [V] (Lion Invoqué) + Accès Acte II débloqués !',
      'Crimson Governor defeated! Ancient Whistle [V] (Lion Summon) + Act II unlocked!',
      '#f43f5e'
    );
  } else if (bossId === 'espion') {
    if (!save.unlockedAbilities.includes('shadowDash')) save.unlockedAbilities.push('shadowDash');
    save.dirhams += 280;
    callbacks.onToast(
      'L’Espion vaincu ! Voile d’Ombre (Shadow Dash) débloqué !',
      'The Spy defeated! Shadow Veil (Shadow Dash) unlocked!',
      '#818cf8'
    );
  } else if (bossId === 'faux_president') {
    if (!save.unlockedAbilities.includes('spellHowl')) save.unlockedAbilities.push('spellHowl');
    save.flags.seal_palace = true;
    save.dirhams += 550;
    callbacks.onToast(
      'Le Faux Président s’effondre ! Hurlement du Lion + Accès Acte III (Maghreb) ouverts !',
      'Le Faux Président falls! Roar of the Lion + Act III (Maghreb) unlocked!',
      '#2dd4bf'
    );
  } else if (bossId === 'ombre_eternelle') {
    const lionTrue =
      save.unlockedAbilities.includes('lionWhistle') &&
      Boolean(save.flags.seal_medina) &&
      Boolean(save.flags.seal_palace);
    const ending: EndingId = lionTrue
      ? 'lion_crown'
      : save.flags.has_crimson_relic
        ? 'crimson_eclipse'
        : 'dawn';
    if (!save.endingsUnlocked.includes(ending)) save.endingsUnlocked.push(ending);
    save.dirhams += 1000;
    callbacks.onSaveChanged({ ...save });
    callbacks.onEnding(ending);
    return;
  } else {
    const reward = 140 + cfg.act * 90;
    save.dirhams += reward;
    callbacks.onToast(
      `${cfg.nameFr} vaincu ! +${reward} Dirhams`,
      `${cfg.nameEn} defeated! +${reward} Dirhams`,
      cfg.color
    );
  }

  callbacks.onSaveChanged({ ...save });
}

function damagePlayer(
  player: PlayerState,
  rt: LiveRoomRuntime,
  save: SaveData,
  amount: number,
  callbacks: EngineCallbacks,
  fromVoid: boolean
) {
  if (player.invulnTimer > 0) return;
  player.invulnTimer = 1.15;
  player.healTimer = 0;
  rt.hitStop = 0.055;
  rt.shake = 12;
  soundEngine.playHurt();
  spawnBurst(rt, player.x + player.w / 2, player.y + player.h / 2, '#f43f5e', 16);

  if (hasCharm(save, 'eclat_ecarlate') && !fromVoid) {
    for (const en of rt.enemies) {
      if (!en.dead && Math.hypot(en.x - player.x, en.y - player.y) < 120) {
        hurtEnemy(en, 18, player, rt, save, 0, callbacks);
      }
    }
    if (rt.boss && rt.boss.active && Math.hypot(rt.boss.x - player.x, rt.boss.y - player.y) < 140) {
      hurtBoss(18, rt, save, 0, callbacks);
    }
  }

  if (player.bonusMasks > 0) {
    player.bonusMasks = Math.max(0, player.bonusMasks - amount);
  } else {
    save.masks = Math.max(0, save.masks - amount);
  }

  if (!fromVoid) {
    player.vy = -270;
    player.vx = -player.facing * 240;
  }

  if (save.masks <= 0) {
    const lostDirhams = Math.floor(save.dirhams * 0.5);
    save.dirhams -= lostDirhams;
    save.shade = {
      active: true,
      roomId: rt.room.id,
      x: player.x + player.w / 2,
      y: player.y + player.h / 2,
      dirhams: lostDirhams,
    };
    save.masks = save.maxMasks;
    save.soul = 33;
    callbacks.onToast(
      'Ziad est tombé... Revenez récupérer votre Ombre !',
      'Ziad fell... Return to reclaim your Shade!',
      '#a78bfa'
    );
    callbacks.onSaveChanged({ ...save });
    callbacks.onRoomChange(save.benchRoom, save.benchX, save.benchY);
    return;
  }

  callbacks.onSaveChanged({ ...save });
}

function updateEnemies(
  dt: number,
  player: PlayerState,
  rt: LiveRoomRuntime,
  save: SaveData,
  callbacks: EngineCallbacks
) {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;

  for (const en of rt.enemies) {
    if (en.dead) continue;
    if (en.flashTimer > 0) en.flashTimer -= dt;
    en.stateTimer += dt;
    en.attackCooldown -= dt;

    const ex = en.x + en.w / 2;
    const ey = en.y + en.h / 2;
    const dist = Math.hypot(px - ex, py - ey);

    if (en.kind === 'lantern_fly' || en.kind === 'vulture') {
      if (dist < 320) {
        const ang = Math.atan2(py - ey, px - ex);
        const spd = en.kind === 'vulture' ? 145 : 95;
        en.vx += (Math.cos(ang) * spd - en.vx) * dt * 2.8;
        en.vy += (Math.sin(ang) * spd - en.vy) * dt * 2.8;
      } else {
        en.vx = Math.cos(en.stateTimer * 1.4) * 55;
        en.vy = Math.sin(en.stateTimer * 2.2) * 35;
      }
      en.facing = en.vx >= 0 ? 1 : -1;
      en.x += en.vx * dt;
      en.y += en.vy * dt;
    } else if (en.kind === 'zellige_wraith') {
      en.x += Math.cos(en.stateTimer * 1.6) * 45 * dt;
      en.y = en.baseY + Math.sin(en.stateTimer * 2.4) * 24;
      en.facing = px < ex ? -1 : 1;
      if (dist < 440 && en.attackCooldown <= 0) {
        en.attackCooldown = 2.2;
        const ang = Math.atan2(py - ey, px - ex);
        rt.projectiles.push({
          id: `ep_${Date.now()}_${en.id}`,
          fromPlayer: false,
          x: ex,
          y: ey,
          vx: Math.cos(ang) * 270,
          vy: Math.sin(ang) * 270,
          radius: 8,
          damage: 1,
          life: 2.5,
          color: '#2dd4bf',
          kind: 'quill',
        });
      }
    } else {
      const baseSpeed = ENEMY_STATS[en.kind].speed;
      const chase = dist < 240 && Math.abs(py - ey) < 90;
      if (chase) {
        en.facing = px < ex ? -1 : 1;
        en.vx += (en.facing * baseSpeed * 1.35 - en.vx) * dt * 5;
      } else {
        if (en.x <= en.patrolMinX) en.facing = 1;
        else if (en.x + en.w >= en.patrolMaxX) en.facing = -1;
        en.vx += (en.facing * baseSpeed - en.vx) * dt * 4;
      }
      en.x += en.vx * dt;
      en.x = Math.max(en.patrolMinX, Math.min(en.patrolMaxX - en.w, en.x));
    }

    if (rectsOverlap(player.x + 4, player.y + 4, player.w - 8, player.h - 8, en.x + 3, en.y + 3, en.w - 6, en.h - 6)) {
      damagePlayer(player, rt, save, 1, callbacks, false);
    }
  }
}

function updateProjectiles(
  dt: number,
  player: PlayerState,
  rt: LiveRoomRuntime,
  save: SaveData,
  callbacks: EngineCallbacks
) {
  for (let i = rt.projectiles.length - 1; i >= 0; i--) {
    const pr = rt.projectiles[i];
    pr.x += pr.vx * dt;
    pr.y += pr.vy * dt;
    pr.life -= dt;
    if (pr.life <= 0) {
      rt.projectiles.splice(i, 1);
      continue;
    }

    if (pr.fromPlayer) {
      let consumed = false;
      for (const en of rt.enemies) {
        if (!en.dead && rectsOverlap(pr.x - pr.radius, pr.y - pr.radius, pr.radius * 2, pr.radius * 2, en.x, en.y, en.w, en.h)) {
          hurtEnemy(en, pr.damage, player, rt, save, 0, callbacks);
          if (pr.kind !== 'howl') consumed = true;
        }
      }
      if (rt.boss && rt.boss.active && !rt.boss.defeated) {
        if (rectsOverlap(pr.x - pr.radius, pr.y - pr.radius, pr.radius * 2, pr.radius * 2, rt.boss.x, rt.boss.y, rt.boss.w, rt.boss.h)) {
          hurtBoss(pr.damage, rt, save, 0, callbacks);
          consumed = true;
        }
      }
      if (consumed) rt.projectiles.splice(i, 1);
    } else {
      if (rectsOverlap(pr.x - pr.radius, pr.y - pr.radius, pr.radius * 2, pr.radius * 2, player.x + 4, player.y + 4, player.w - 8, player.h - 8)) {
        damagePlayer(player, rt, save, pr.damage, callbacks, false);
        rt.projectiles.splice(i, 1);
      }
    }
  }
}

function updateCoinsAndPickups(
  dt: number,
  player: PlayerState,
  rt: LiveRoomRuntime,
  save: SaveData,
  callbacks: EngineCallbacks
) {
  const px = player.x + player.w / 2;
  const py = player.y + player.h / 2;
  const magnet = hasCharm(save, 'aimant');

  for (let i = rt.coins.length - 1; i >= 0; i--) {
    const c = rt.coins[i];
    c.life -= dt;
    if (c.life <= 0) {
      rt.coins.splice(i, 1);
      continue;
    }
    if (magnet) {
      const ang = Math.atan2(py - c.y, px - c.x);
      c.vx += Math.cos(ang) * 900 * dt;
      c.vy += Math.sin(ang) * 900 * dt;
    } else {
      c.vy += 900 * dt;
      c.vx *= 0.96;
    }
    c.x += c.vx * dt;
    c.y += c.vy * dt;

    for (const p of rt.room.platforms) {
      if (p.kind === 'solid' && c.x >= p.x && c.x <= p.x + p.w && c.y >= p.y - 6 && c.y <= p.y + 18 && c.vy > 0) {
        c.y = p.y - 6;
        c.vy = -c.vy * 0.35;
      }
    }

    if (Math.hypot(px - c.x, py - c.y) < 28) {
      save.dirhams += c.value;
      soundEngine.playCoin();
      rt.coins.splice(i, 1);
      callbacks.onSaveChanged({ ...save });
    }
  }

  for (let i = rt.pickups.length - 1; i >= 0; i--) {
    const pk = rt.pickups[i];
    if (Math.hypot(px - pk.x, py - pk.y) < 38) {
      collectPickup(pk, rt, save, callbacks);
      rt.pickups.splice(i, 1);
    }
  }
}

function collectPickup(pk: PickupDef, rt: LiveRoomRuntime, save: SaveData, callbacks: EngineCallbacks) {
  if (!save.collectedPickups.includes(pk.id)) save.collectedPickups.push(pk.id);
  spawnBurst(rt, pk.x, pk.y, '#fbbf24', 22);

  if (pk.kind === 'dirhams') {
    save.dirhams += pk.value || 30;
    soundEngine.playCoin();
  } else {
    soundEngine.playUnlock();
    if (pk.kind === 'mask_shard') {
      save.maskShards += 1;
      if (save.maskShards >= 4) {
        save.maskShards -= 4;
        save.maxMasks += 1;
        save.masks = save.maxMasks;
      }
    } else if (pk.kind === 'soul_vessel') {
      save.soulVessels += 1;
      save.maxSoul += 33;
      save.soul = save.maxSoul;
    } else if (pk.kind === 'notch') {
      save.charmNotches += 1;
    } else if (pk.kind === 'charm' && pk.charmId) {
      if (!save.ownedCharms.includes(pk.charmId)) save.ownedCharms.push(pk.charmId);
    } else if (pk.kind === 'ability' && pk.abilityId) {
      if (!save.unlockedAbilities.includes(pk.abilityId)) save.unlockedAbilities.push(pk.abilityId);
    } else if (pk.kind === 'crimson_relic') {
      save.flags.has_crimson_relic = true;
    }
  }

  callbacks.onToast(pk.labelFr, pk.labelEn, '#fbbf24');
  callbacks.onSaveChanged({ ...save });
}

function updateParticlesAndText(rt: LiveRoomRuntime, dt: number) {
  for (let i = rt.particles.length - 1; i >= 0; i--) {
    const pt = rt.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    if (pt.gravity) pt.vy += pt.gravity * dt;
    pt.life -= dt;
    if (pt.life <= 0) rt.particles.splice(i, 1);
  }
  for (let i = rt.floatingTexts.length - 1; i >= 0; i--) {
    const ft = rt.floatingTexts[i];
    ft.y += ft.vy * dt;
    ft.life -= dt;
    if (ft.life <= 0) rt.floatingTexts.splice(i, 1);
  }
}
