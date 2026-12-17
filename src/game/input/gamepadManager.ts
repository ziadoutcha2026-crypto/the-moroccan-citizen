import { Lang } from '../types';

export type GamepadAction =
  | 'jump'
  | 'attack'
  | 'dash'
  | 'spell'
  | 'heal'
  | 'horse'
  | 'lion'
  | 'interact'
  | 'map'
  | 'journal'
  | 'pause';

export type GamepadPreset = 'silksong' | 'hollow_knight' | 'custom';

export interface GamepadConfig {
  preset: GamepadPreset;
  bindings: Record<GamepadAction, number>;
  vibration: boolean;
  deadzone: number;
  upToInteract: boolean;
}

export const SILKSONG_BINDINGS: Record<GamepadAction, number> = {
  jump: 0,      // A / Cross
  heal: 1,      // B / Circle (Bind / Soin)
  attack: 2,    // X / Square (Needle / Sabre)
  horse: 3,     // Y / Triangle (Needolin / Cheval Arabe)
  map: 4,       // LB / L1 (Quick Map)
  spell: 5,     // RB / R1 (Skill / Sort)
  lion: 6,      // LT / L2 (Harpoon / Sifflet du Lion)
  dash: 7,      // RT / R2 (Swift Step: Tap Dash, Hold Sprint)
  journal: 8,   // View / Select / Touchpad
  pause: 9,     // Menu / Start / Options
  interact: 12, // D-Pad Up / Stick Up
};

export const HOLLOW_KNIGHT_BINDINGS: Record<GamepadAction, number> = {
  jump: 0,      // A / Cross
  spell: 1,     // B / Circle (Quick Cast)
  attack: 2,    // X / Square (Nail)
  horse: 3,     // Y / Triangle
  map: 4,       // LB / L1
  lion: 5,      // RB / R1
  heal: 6,      // LT / L2
  dash: 7,      // RT / R2
  journal: 8,   // View / Select
  pause: 9,     // Menu / Start
  interact: 12, // D-Pad Up
};

const STORAGE_KEY = 'moroccan_citizen_gamepad_v1';

export function loadGamepadConfig(): GamepadConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<GamepadConfig>;
      return {
        preset: parsed.preset || 'silksong',
        bindings: { ...SILKSONG_BINDINGS, ...(parsed.bindings || {}) },
        vibration: parsed.vibration !== undefined ? parsed.vibration : true,
        deadzone: typeof parsed.deadzone === 'number' ? parsed.deadzone : 0.24,
        upToInteract: parsed.upToInteract !== undefined ? parsed.upToInteract : true,
      };
    }
  } catch {
    // Ignore storage read error
  }
  return {
    preset: 'silksong',
    bindings: { ...SILKSONG_BINDINGS },
    vibration: true,
    deadzone: 0.24,
    upToInteract: true,
  };
}

export function saveGamepadConfig(cfg: GamepadConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage write error
  }
}

export function formatGamepadButton(idx: number, lang: Lang): string {
  switch (idx) {
    case 0:
      return 'A / ✕';
    case 1:
      return 'B / ○';
    case 2:
      return 'X / □';
    case 3:
      return 'Y / △';
    case 4:
      return 'LB / L1';
    case 5:
      return 'RB / R1';
    case 6:
      return 'LT / L2';
    case 7:
      return 'RT / R2';
    case 8:
      return 'Select';
    case 9:
      return 'Start';
    case 10:
      return 'L3';
    case 11:
      return 'R3';
    case 12:
      return lang === 'fr' ? '↑ Haut' : '↑ Up';
    case 13:
      return lang === 'fr' ? '↓ Bas' : '↓ Down';
    case 14:
      return '←';
    case 15:
      return '→';
    default:
      return `B${idx}`;
  }
}

export interface GamepadSnapshot {
  connected: boolean;
  id: string;
  anyActivity: boolean;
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
  sprintHeld: boolean;
  spellJustPressed: boolean;
  healHeld: boolean;
  interactJustPressed: boolean;
  horseJustPressed: boolean;
  lionJustPressed: boolean;
  // Menu / UI edge actions
  uiConfirm: boolean;
  uiCancel: boolean;
  uiMap: boolean;
  uiJournal: boolean;
  uiPause: boolean;
  uiTabPrev: boolean;
  uiTabNext: boolean;
  uiNavDir: 'up' | 'down' | 'left' | 'right' | null;
  pressedButtonIndex: number | null;
}

export class GamepadPoller {
  private prevPressed: Record<number, boolean> = {};
  private prevStickUp = false;
  private prevNavDir: 'up' | 'down' | 'left' | 'right' | null = null;
  private navRepeatTimer = 0;

  private isBtnDown(gp: Gamepad, idx: number): boolean {
    const b = gp.buttons[idx];
    if (!b) return false;
    return b.pressed || b.value > 0.35;
  }

  public poll(cfg: GamepadConfig, dt: number): GamepadSnapshot {
    const empty: GamepadSnapshot = {
      connected: false,
      id: '',
      anyActivity: false,
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
      jumpJustPressed: false,
      jumpJustReleased: false,
      attack: false,
      attackJustPressed: false,
      attackJustReleased: false,
      dashJustPressed: false,
      sprintHeld: false,
      spellJustPressed: false,
      healHeld: false,
      interactJustPressed: false,
      horseJustPressed: false,
      lionJustPressed: false,
      uiConfirm: false,
      uiCancel: false,
      uiMap: false,
      uiJournal: false,
      uiPause: false,
      uiTabPrev: false,
      uiTabNext: false,
      uiNavDir: null,
      pressedButtonIndex: null,
    };

    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
      return empty;
    }

    const pads = navigator.getGamepads();
    let gp: Gamepad | null = null;
    for (let i = 0; i < pads.length; i++) {
      const candidate = pads[i];
      if (candidate && candidate.connected) {
        gp = candidate;
        break;
      }
    }

    if (!gp) {
      this.prevPressed = {};
      this.prevStickUp = false;
      this.prevNavDir = null;
      return empty;
    }

    const dz = Math.max(0.1, Math.min(0.5, cfg.deadzone));
    const axX = gp.axes[0] || 0;
    const axY = gp.axes[1] || 0;

    const dpadLeft = this.isBtnDown(gp, 14);
    const dpadRight = this.isBtnDown(gp, 15);
    const dpadUp = this.isBtnDown(gp, 12);
    const dpadDown = this.isBtnDown(gp, 13);

    const left = axX < -dz || dpadLeft;
    const right = axX > dz || dpadRight;
    const up = axY < -0.52 || dpadUp;
    const down = axY > 0.52 || dpadDown;

    const currPressed: Record<number, boolean> = {};
    let firstJustPressed: number | null = null;
    let anyButtonHeld = false;

    for (let i = 0; i < gp.buttons.length; i++) {
      const downNow = this.isBtnDown(gp, i);
      currPressed[i] = downNow;
      if (downNow) anyButtonHeld = true;
      if (downNow && !this.prevPressed[i] && firstJustPressed === null) {
        firstJustPressed = i;
      }
    }

    const justPressed = (idx: number) => Boolean(currPressed[idx] && !this.prevPressed[idx]);
    const justReleased = (idx: number) => Boolean(!currPressed[idx] && this.prevPressed[idx]);

    const b = cfg.bindings;
    const stickUpJustPressed = axY < -0.62 && !this.prevStickUp;
    this.prevStickUp = axY < -0.62;

    const jumpHeld = Boolean(currPressed[b.jump]);
    const attackHeld = Boolean(currPressed[b.attack]);
    const dashHeld = Boolean(currPressed[b.dash]);
    const healHeld = Boolean(currPressed[b.heal]);

    const rawNavDir: 'up' | 'down' | 'left' | 'right' | null = left
      ? 'left'
      : right
        ? 'right'
        : up
          ? 'up'
          : down
            ? 'down'
            : null;

    let uiNavDir: 'up' | 'down' | 'left' | 'right' | null = null;
    if (rawNavDir) {
      if (rawNavDir !== this.prevNavDir) {
        uiNavDir = rawNavDir;
        this.navRepeatTimer = 0.28;
      } else {
        this.navRepeatTimer -= dt;
        if (this.navRepeatTimer <= 0) {
          uiNavDir = rawNavDir;
          this.navRepeatTimer = 0.13;
        }
      }
    } else {
      this.navRepeatTimer = 0;
    }
    this.prevNavDir = rawNavDir;

    const anyStickMoved = Math.abs(axX) > dz || Math.abs(axY) > dz;
    const interactEdge =
      justPressed(b.interact) || (cfg.upToInteract && (justPressed(12) || stickUpJustPressed));

    const snap: GamepadSnapshot = {
      connected: true,
      id: gp.id || 'Controller',
      anyActivity: anyButtonHeld || anyStickMoved,
      left,
      right,
      up,
      down,
      jump: jumpHeld,
      jumpJustPressed: justPressed(b.jump),
      jumpJustReleased: justReleased(b.jump),
      attack: attackHeld,
      attackJustPressed: justPressed(b.attack),
      attackJustReleased: justReleased(b.attack),
      dashJustPressed: justPressed(b.dash),
      sprintHeld: dashHeld,
      spellJustPressed: justPressed(b.spell),
      healHeld,
      interactJustPressed: interactEdge,
      horseJustPressed: justPressed(b.horse),
      lionJustPressed: justPressed(b.lion),
      uiConfirm: justPressed(0) || justPressed(b.jump),
      uiCancel: justPressed(1),
      uiMap: justPressed(b.map),
      uiJournal: justPressed(b.journal),
      uiPause: justPressed(b.pause),
      uiTabPrev: justPressed(4),
      uiTabNext: justPressed(5),
      uiNavDir,
      pressedButtonIndex: firstJustPressed,
    };

    this.prevPressed = currPressed;
    return snap;
  }
}

let lastRumbleTime = 0;

export function triggerGamepadRumble(
  enabled: boolean,
  weakMagnitude: number,
  strongMagnitude: number,
  durationMs: number
): void {
  if (!enabled || typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') {
    return;
  }
  const now = performance.now();
  if (now - lastRumbleTime < 45) return;
  lastRumbleTime = now;

  const pads = navigator.getGamepads();
  for (let i = 0; i < pads.length; i++) {
    const gp = pads[i];
    if (!gp || !gp.connected) continue;
    const actuator = (gp as Gamepad & {
      vibrationActuator?: {
        playEffect?: (type: string, params: Record<string, number>) => Promise<unknown>;
      };
    }).vibrationActuator;
    if (actuator && typeof actuator.playEffect === 'function') {
      actuator
        .playEffect('dual-rumble', {
          startDelay: 0,
          duration: durationMs,
          weakMagnitude: Math.min(1, Math.max(0, weakMagnitude)),
          strongMagnitude: Math.min(1, Math.max(0, strongMagnitude)),
        })
        .catch(() => {});
    }
    break;
  }
}
