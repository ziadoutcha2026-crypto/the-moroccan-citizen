import { BossId, EnemyKind, PickupDef, RoomData } from '../types';

export interface PlayerState {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  onGround: boolean;
  onWall: -1 | 0 | 1;
  coyoteTimer: number;
  jumpBuffer: number;
  airJumpsLeft: number;
  dashTimer: number;
  dashCooldown: number;
  dashDir: 1 | -1;
  shadowDashReady: boolean;
  shadowDashCooldown: number;
  invulnTimer: number;
  attackTimer: number;
  attackCooldown: number;
  attackDir: 'left' | 'right' | 'up' | 'down' | 'cyclone';
  chargeTime: number;
  healTimer: number;
  diveTimer: number;
  bonusMasks: number;
  ridingHorse: boolean;
  lionCooldown: number;
  animTime: number;
  landTimer: number;
  wasOnGround: boolean;
  capeTrail: Array<{ x: number; y: number }>;
  hitTargetsThisSwing: Set<string>;
}

export interface LiveEnemy {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  patrolMinX: number;
  patrolMaxX: number;
  stateTimer: number;
  attackCooldown: number;
  flashTimer: number;
  dead: boolean;
  baseY: number;
}

export interface LiveBoss {
  id: BossId;
  nameFr: string;
  nameEn: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  phase: 1 | 2 | 3;
  facing: 1 | -1;
  aiState: 'intro' | 'idle' | 'windup' | 'attack' | 'recover' | 'jump_slam' | 'teleport';
  aiAttack: string;
  stateTimer: number;
  flashTimer: number;
  active: boolean;
  defeated: boolean;
  introBannerTimer: number;
  arenaMinX: number;
  arenaMaxX: number;
  arenaFloorY: number;
  telegraphRect?: { x: number; y: number; w: number; h: number; color: string };
}

export interface LionCompanion {
  x: number;
  y: number;
  vx: number;
  facing: 1 | -1;
  life: number;
  hitIds: Set<string>;
}

export interface Projectile {
  id: string;
  fromPlayer: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  damage: number;
  life: number;
  color: string;
  kind: 'wave' | 'howl' | 'ember' | 'quill' | 'salt' | 'decree' | 'lion_ally';
}

export interface LooseCoin {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  value: number;
  life: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity?: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  attack: boolean;
  attackJustPressed: boolean;
  attackJustReleased: boolean;
  dashJustPressed: boolean;
  spellJustPressed: boolean;
  healHeld: boolean;
  interactJustPressed: boolean;
  sprintHeld: boolean;
  horseJustPressed: boolean;
  lionJustPressed: boolean;
}

export interface LiveRoomRuntime {
  room: RoomData;
  enemies: LiveEnemy[];
  boss: LiveBoss | null;
  pickups: PickupDef[];
  projectiles: Projectile[];
  coins: LooseCoin[];
  particles: Particle[];
  floatingTexts: FloatingText[];
  hitStop: number;
  shake: number;
  cameraX: number;
  cameraY: number;
  lanternSwing: Record<string, number>;
  lionAllyTimer: number;
  lionCompanion: LionCompanion | null;
}
