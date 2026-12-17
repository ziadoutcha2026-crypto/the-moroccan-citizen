import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD } from './components/GameHUD';
import { JournalModal, JournalTab } from './components/JournalModal';
import {
  DialogueModal,
  EndingModal,
  FastTravelModal,
  ForgeModal,
  ShopModal,
} from './components/NpcModals';
import { TitleScreen } from './components/TitleScreen';
import { soundEngine } from './game/audio/soundEngine';
import { CHARMS, LORE_TABLETS, PORTRAITS } from './game/data/loreAndItems';
import { NPC_DIALOGUES } from './game/data/npcDialogues';
import { WORLD_ROOMS } from './game/data/worldRooms';
import { InputState, LiveRoomRuntime, PlayerState } from './game/engine/engineTypes';
import { renderWorld } from './game/engine/renderer';
import { createInitialPlayer, createRoomRuntime, getNearestInteractive, stepWorld } from './game/engine/worldEngine';
import {
  GamepadAction,
  GamepadConfig,
  GamepadPoller,
  loadGamepadConfig,
  saveGamepadConfig,
  triggerGamepadRumble,
} from './game/input/gamepadManager';
import {
  createNewSaveInSlot,
  deleteSaveSlot,
  loadAllSaveSlots,
  persistSaveSlot,
  SaveSlotSummary,
} from './game/saveManager';
import {
  CharmId,
  DialogueState,
  EndingId,
  GameScreen,
  InteractiveDef,
  Lang,
  RegionId,
  SaveData,
  ShopItemDef,
} from './game/types';

export default function App() {
  const [lang, setLang] = useState<Lang>('fr');
  const [screen, setScreen] = useState<GameScreen>('TITLE');
  const [slots, setSlots] = useState<SaveSlotSummary[]>(() => loadAllSaveSlots());
  const [save, setSave] = useState<SaveData | null>(null);
  const [journalTab, setJournalTab] = useState<JournalTab>('map');
  const [isBenchMode, setIsBenchMode] = useState(false);
  const [dialogue, setDialogue] = useState<DialogueState | null>(null);
  const [endingId, setEndingId] = useState<EndingId>('dawn');
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [toast, setToast] = useState<{ text: string; accent: string } | null>(null);
  const [regionBannerTimer, setRegionBannerTimer] = useState(0);
  const [hudTick, setHudTick] = useState(0);
  const [gamepadConfig, setGamepadConfig] = useState<GamepadConfig>(() => loadGamepadConfig());
  const [gamepadConnected, setGamepadConnected] = useState(false);
  const [activeInputDevice, setActiveInputDevice] = useState<'keyboard' | 'gamepad'>('keyboard');
  const [rebindingAction, setRebindingAction] = useState<GamepadAction | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const saveRef = useRef<SaveData | null>(null);
  const playerRef = useRef<PlayerState | null>(null);
  const runtimeRef = useRef<LiveRoomRuntime | null>(null);
  const screenRef = useRef<GameScreen>('TITLE');
  const langRef = useRef<Lang>('fr');
  const journalTabRef = useRef<JournalTab>('map');
  const lastRegionRef = useRef<RegionId | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const gamepadPollerRef = useRef<GamepadPoller>(new GamepadPoller());
  const gamepadConfigRef = useRef<GamepadConfig>(gamepadConfig);
  const gamepadConnectedRef = useRef<boolean>(false);
  const activeDeviceRef = useRef<'keyboard' | 'gamepad'>('keyboard');
  const rebindingActionRef = useRef<GamepadAction | null>(null);
  const dialogueAdvanceRef = useRef<() => void>(() => {});

  const inputRef = useRef<InputState>({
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
    spellJustPressed: false,
    healHeld: false,
    interactJustPressed: false,
    sprintHeld: false,
    horseJustPressed: false,
    lionJustPressed: false,
  });

  useEffect(() => {
    langRef.current = lang;
  }, [lang]);

  useEffect(() => {
    screenRef.current = screen;
  }, [screen]);

  useEffect(() => {
    journalTabRef.current = journalTab;
  }, [journalTab]);

  useEffect(() => {
    gamepadConfigRef.current = gamepadConfig;
    saveGamepadConfig(gamepadConfig);
  }, [gamepadConfig]);

  useEffect(() => {
    rebindingActionRef.current = rebindingAction;
  }, [rebindingAction]);

  const showToast = useCallback((fr: string, en: string, accent = '#fbbf24') => {
    const text = langRef.current === 'fr' ? fr : en;
    setToast({ text, accent });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3600);
  }, []);

  const enterRoom = useCallback(
    (roomId: string, spawnX: number, spawnY: number, activeSave: SaveData) => {
      const room = WORLD_ROOMS[roomId] || WORLD_ROOMS.act1_z1;
      activeSave.currentRoom = room.id;
      if (!activeSave.discoveredRooms.includes(room.id)) {
        activeSave.discoveredRooms.push(room.id);
      }

      runtimeRef.current = createRoomRuntime(room.id, activeSave);
      if (!playerRef.current) {
        playerRef.current = createInitialPlayer(spawnX, spawnY, activeSave);
      } else {
        playerRef.current.x = spawnX;
        playerRef.current.y = spawnY;
        playerRef.current.vx = 0;
        playerRef.current.vy = 0;
        playerRef.current.diveTimer = 0;
        playerRef.current.capeTrail = [];
      }

      if (lastRegionRef.current !== room.region) {
        lastRegionRef.current = room.region;
        setRegionBannerTimer(2.8);
      }
      soundEngine.setMusicMood(room.region);
      persistSaveSlot(activeSave);
      saveRef.current = { ...activeSave };
      setSave({ ...activeSave });
    },
    []
  );

  const handleStartSlot = (slotId: number) => {
    soundEngine.unlock();
    const existing = slots.find((s) => s.slotId === slotId)?.data;
    const loaded = existing ? { ...existing } : createNewSaveInSlot(slotId);
    if (!loaded.unlockedAbilities.includes('horseMount')) {
      loaded.unlockedAbilities = [...loaded.unlockedAbilities, 'horseMount'];
    }
    const targetRoom = WORLD_ROOMS[loaded.currentRoom]
      ? loaded.currentRoom
      : WORLD_ROOMS[loaded.benchRoom]
        ? loaded.benchRoom
        : 'act1_z1';
    const sx = loaded.benchRoom === targetRoom ? loaded.benchX : 150;
    const sy = loaded.benchRoom === targetRoom ? loaded.benchY : 560;

    playerRef.current = createInitialPlayer(sx, sy, loaded);
    lastRegionRef.current = null;
    enterRoom(targetRoom, sx, sy, loaded);
    setScreen('PLAYING');
  };

  const handleDeleteSlot = (slotId: number) => {
    deleteSaveSlot(slotId);
    setSlots(loadAllSaveSlots());
  };

  const handleInteract = useCallback(
    (item: InteractiveDef) => {
      const currentSave = saveRef.current;
      const rt = runtimeRef.current;
      const pl = playerRef.current;
      if (!currentSave || !rt || !pl) return;

      if (item.kind === 'bench') {
        currentSave.benchRoom = rt.room.id;
        currentSave.benchX = item.x + 20;
        currentSave.benchY = item.y + item.h - 54;
        currentSave.masks = currentSave.maxMasks;
        currentSave.soul = Math.max(currentSave.soul, 33);
        pl.bonusMasks = currentSave.equippedCharms.includes('ecaille_lion') ? 2 : 0;
        soundEngine.playHeal();
        persistSaveSlot(currentSave);
        saveRef.current = { ...currentSave };
        setSave({ ...currentSave });
        setIsBenchMode(true);
        setJournalTab('charms');
        setScreen('PAUSED');
        showToast('Repos & Sauvegarde effectués', 'Rested & Saved at Bench', '#5eead4');
        return;
      }

      if (item.kind === 'lore_tablet' && item.tabletId && LORE_TABLETS[item.tabletId]) {
        const tab = LORE_TABLETS[item.tabletId];
        setDialogue({
          speakerFr: tab.titleFr,
          speakerEn: tab.titleEn,
          roleFr: 'Stèle Ancienne',
          roleEn: 'Ancient Tablet',
          portraitColor: '#38bdf8',
          linesFr: [tab.textFr],
          linesEn: [tab.textEn],
          lineIndex: 0,
        });
        setScreen('DIALOGUE');
        return;
      }

      if (item.kind === 'fast_travel') {
        if (!currentSave.unlockedFastTravel.includes(rt.room.id)) {
          currentSave.unlockedFastTravel.push(rt.room.id);
          soundEngine.playUnlock();
          persistSaveSlot(currentSave);
          saveRef.current = { ...currentSave };
          setSave({ ...currentSave });
        }
        const horseSpec = NPC_DIALOGUES.cheval_arabe;
        setDialogue({
          speakerFr: horseSpec.speakerFr,
          speakerEn: horseSpec.speakerEn,
          roleFr: horseSpec.roleFr,
          roleEn: horseSpec.roleEn,
          portraitColor: horseSpec.portraitColor,
          portraitUrl: PORTRAITS.burak,
          linesFr: horseSpec.linesFr,
          linesEn: horseSpec.linesEn,
          lineIndex: 0,
          onFinishAction: 'open_fast_travel',
        });
        setScreen('DIALOGUE');
        return;
      }

      if (item.kind === 'npc' && item.npcKey && NPC_DIALOGUES[item.npcKey]) {
        const spec = NPC_DIALOGUES[item.npcKey];
        const finishAction =
          spec.onFinishAction ||
          (item.npcRole === 'forgeron'
            ? 'open_forge'
            : item.npcRole === 'cartographe'
              ? 'reveal_map'
              : item.npcRole === 'marchand_ambulant'
                ? 'open_shop'
                : 'none');
        setDialogue({
          speakerFr: spec.speakerFr,
          speakerEn: spec.speakerEn,
          roleFr: spec.roleFr,
          roleEn: spec.roleEn,
          portraitColor: spec.portraitColor,
          portraitUrl: spec.portraitUrl,
          linesFr: spec.linesFr,
          linesEn: spec.linesEn,
          lineIndex: 0,
          onFinishAction: finishAction,
        });
        setScreen('DIALOGUE');
      }
    },
    [showToast]
  );

  // Input listeners (Keyboard + Gamepad connect/disconnect notifications)
  useEffect(() => {
    const onGamepadConnected = (e: GamepadEvent) => {
      gamepadConnectedRef.current = true;
      setGamepadConnected(true);
      activeDeviceRef.current = 'gamepad';
      setActiveInputDevice('gamepad');
      showToast(
        `Manette connectée (${e.gamepad.id.slice(0, 22)}) · Profil Silksong`,
        `Controller connected (${e.gamepad.id.slice(0, 22)}) · Silksong layout`,
        '#5eead4'
      );
    };
    const onGamepadDisconnected = () => {
      const hasAny =
        typeof navigator !== 'undefined' &&
        typeof navigator.getGamepads === 'function' &&
        Array.from(navigator.getGamepads()).some((g) => g && g.connected);
      gamepadConnectedRef.current = hasAny;
      setGamepadConnected(hasAny);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (activeDeviceRef.current !== 'keyboard') {
        activeDeviceRef.current = 'keyboard';
        setActiveInputDevice('keyboard');
      }
      const code = e.code;
      const curScreen = screenRef.current;

      if (code === 'Escape') {
        if (curScreen === 'PLAYING') {
          setIsBenchMode(false);
          setJournalTab('settings');
          setScreen('PAUSED');
        } else if (
          curScreen === 'PAUSED' ||
          curScreen === 'SHOP' ||
          curScreen === 'FORGE' ||
          curScreen === 'FAST_TRAVEL' ||
          curScreen === 'DIALOGUE'
        ) {
          setScreen('PLAYING');
        }
        return;
      }

      if (curScreen === 'PLAYING') {
        if (code === 'KeyM') {
          setIsBenchMode(false);
          setJournalTab('map');
          setScreen('PAUSED');
          return;
        }
        if (code === 'KeyI' || code === 'Tab') {
          e.preventDefault();
          setIsBenchMode(false);
          setJournalTab('charms');
          setScreen('PAUSED');
          return;
        }
      }

      const inp = inputRef.current;
      if (code === 'ArrowLeft' || code === 'KeyA') inp.left = true;
      if (code === 'ArrowRight' || code === 'KeyD') inp.right = true;
      if (code === 'ArrowUp' || code === 'KeyW') inp.up = true;
      if (code === 'ArrowDown' || code === 'KeyS') inp.down = true;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        if (!inp.jump) inp.jumpJustPressed = true;
        inp.jump = true;
      }
      if (code === 'KeyJ' || code === 'KeyZ') {
        if (!inp.attack) inp.attackJustPressed = true;
        inp.attack = true;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyK') {
        inp.dashJustPressed = true;
        inp.sprintHeld = true;
      }
      if (code === 'KeyQ' || code === 'KeyU') {
        inp.spellJustPressed = true;
      }
      if (code === 'KeyF' || code === 'KeyH') {
        inp.healHeld = true;
      }
      if (code === 'KeyE' || code === 'Enter') {
        inp.interactJustPressed = true;
      }
      if (code === 'KeyC') {
        inp.horseJustPressed = true;
      }
      if (code === 'KeyV') {
        inp.lionJustPressed = true;
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      const inp = inputRef.current;
      if (code === 'ArrowLeft' || code === 'KeyA') inp.left = false;
      if (code === 'ArrowRight' || code === 'KeyD') inp.right = false;
      if (code === 'ArrowUp' || code === 'KeyW') inp.up = false;
      if (code === 'ArrowDown' || code === 'KeyS') inp.down = false;
      if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
        inp.jump = false;
        inp.jumpJustReleased = true;
      }
      if (code === 'KeyJ' || code === 'KeyZ') {
        inp.attack = false;
        inp.attackJustReleased = true;
      }
      if (code === 'ShiftLeft' || code === 'ShiftRight' || code === 'KeyK') {
        inp.sprintHeld = false;
      }
      if (code === 'KeyF' || code === 'KeyH') {
        inp.healHeld = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('gamepadconnected', onGamepadConnected);
    window.addEventListener('gamepaddisconnected', onGamepadDisconnected);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('gamepadconnected', onGamepadConnected);
      window.removeEventListener('gamepaddisconnected', onGamepadDisconnected);
    };
  }, [showToast]);

  // Main 60FPS Canvas + Gamepad Loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let hudAccum = 0;

    const getFocusableElements = (): HTMLElement[] => {
      const all = Array.from(
        document.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled)')
      );
      return all.filter((el) => {
        const rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0 && el.offsetParent !== null;
      });
    };

    const moveUiFocus = (dir: 'up' | 'down' | 'left' | 'right') => {
      const items = getFocusableElements();
      if (items.length === 0) return;
      const active = document.activeElement as HTMLElement | null;
      const idx = active ? items.indexOf(active) : -1;
      if (idx === -1) {
        items[0].focus();
        items[0].scrollIntoView({ block: 'nearest' });
        return;
      }
      const delta = dir === 'left' || dir === 'up' ? -1 : 1;
      const next = (idx + delta + items.length) % items.length;
      items[next].focus();
      items[next].scrollIntoView({ block: 'nearest' });
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const gpSnap = gamepadPollerRef.current.poll(gamepadConfigRef.current, dt);
      if (gpSnap.connected !== gamepadConnectedRef.current) {
        gamepadConnectedRef.current = gpSnap.connected;
        setGamepadConnected(gpSnap.connected);
      }
      if (gpSnap.anyActivity && activeDeviceRef.current !== 'gamepad') {
        activeDeviceRef.current = 'gamepad';
        setActiveInputDevice('gamepad');
      }

      // Button Remapping Capture in Options
      if (rebindingActionRef.current) {
        if (gpSnap.pressedButtonIndex !== null) {
          const targetAction = rebindingActionRef.current;
          const btnIdx = gpSnap.pressedButtonIndex;
          setGamepadConfig((prev) => ({
            ...prev,
            preset: 'custom',
            bindings: { ...prev.bindings, [targetAction]: btnIdx },
          }));
          setRebindingAction(null);
          soundEngine.playUnlock();
        }
        raf = requestAnimationFrame(frame);
        return;
      }

      const curScreen = screenRef.current;

      // Global Gamepad UI / Modal / Title Navigation
      if (curScreen !== 'PLAYING' && gpSnap.connected) {
        if (curScreen === 'DIALOGUE') {
          if (gpSnap.uiConfirm) {
            dialogueAdvanceRef.current();
          } else if (gpSnap.uiCancel || gpSnap.uiPause) {
            setDialogue(null);
            setScreen('PLAYING');
          }
        } else {
          if (curScreen === 'PAUSED') {
            const tabs: JournalTab[] = ['map', 'charms', 'quests', 'bestiary', 'settings'];
            if (gpSnap.uiTabPrev || gpSnap.uiTabNext) {
              const curIdx = tabs.indexOf(journalTabRef.current);
              const nextIdx =
                (curIdx + (gpSnap.uiTabNext ? 1 : -1) + tabs.length) % tabs.length;
              setJournalTab(tabs[nextIdx]);
            } else if (gpSnap.uiCancel || gpSnap.uiPause || gpSnap.uiMap || gpSnap.uiJournal) {
              setScreen('PLAYING');
            }
          } else if (
            (curScreen === 'SHOP' || curScreen === 'FORGE' || curScreen === 'FAST_TRAVEL') &&
            (gpSnap.uiCancel || gpSnap.uiPause)
          ) {
            setScreen('PLAYING');
          }

          if (gpSnap.uiNavDir) {
            moveUiFocus(gpSnap.uiNavDir);
          }
          if (gpSnap.uiConfirm) {
            const active = document.activeElement as HTMLElement | null;
            const items = getFocusableElements();
            if (active && items.includes(active)) {
              active.click();
            } else if (items.length > 0) {
              items[0].focus();
              items[0].click();
            }
          }
        }
      } else if (curScreen === 'PLAYING' && gpSnap.connected) {
        if (gpSnap.uiMap) {
          setIsBenchMode(false);
          setJournalTab('map');
          setScreen('PAUSED');
        } else if (gpSnap.uiJournal) {
          setIsBenchMode(false);
          setJournalTab('charms');
          setScreen('PAUSED');
        } else if (gpSnap.uiPause) {
          setIsBenchMode(false);
          setJournalTab('settings');
          setScreen('PAUSED');
        }
      }

      const canvas = canvasRef.current;
      const rt = runtimeRef.current;
      const pl = playerRef.current;
      const s = saveRef.current;

      if (canvas && rt && pl && s && screenRef.current !== 'TITLE') {
        if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }
        const ctx = canvas.getContext('2d');

        if (screenRef.current === 'PLAYING') {
          const kb = inputRef.current;
          const mergedInput: InputState = {
            left: kb.left || gpSnap.left,
            right: kb.right || gpSnap.right,
            up: kb.up || gpSnap.up,
            down: kb.down || gpSnap.down,
            jump: kb.jump || gpSnap.jump,
            jumpJustPressed: kb.jumpJustPressed || gpSnap.jumpJustPressed,
            jumpJustReleased: kb.jumpJustReleased || gpSnap.jumpJustReleased,
            attack: kb.attack || gpSnap.attack,
            attackJustPressed: kb.attackJustPressed || gpSnap.attackJustPressed,
            attackJustReleased: kb.attackJustReleased || gpSnap.attackJustReleased,
            dashJustPressed: kb.dashJustPressed || gpSnap.dashJustPressed,
            spellJustPressed: kb.spellJustPressed || gpSnap.spellJustPressed,
            healHeld: kb.healHeld || gpSnap.healHeld,
            interactJustPressed: kb.interactJustPressed || gpSnap.interactJustPressed,
            sprintHeld: kb.sprintHeld || gpSnap.sprintHeld,
            horseJustPressed: kb.horseJustPressed || gpSnap.horseJustPressed,
            lionJustPressed: kb.lionJustPressed || gpSnap.lionJustPressed,
          };

          const prevShake = rt.shake;
          stepWorld(dt, pl, rt, s, mergedInput, canvas.width, canvas.height, {
            onRoomChange: (targetRoom, tx, ty) => {
              if (saveRef.current) enterRoom(targetRoom, tx, ty, saveRef.current);
            },
            onSaveChanged: (updated) => {
              saveRef.current = updated;
              persistSaveSlot(updated);
              setSave({ ...updated });
            },
            onInteract: handleInteract,
            onToast: showToast,
            onEnding: (endId) => {
              setEndingId(endId);
              setScreen('ENDING');
            },
          });

          if (gpSnap.connected && gamepadConfigRef.current.vibration) {
            if (rt.shake >= 6 && rt.shake > prevShake) {
              triggerGamepadRumble(true, 0.35, 0.7, 150);
            } else if (mergedInput.dashJustPressed && pl.dashTimer > 0.12) {
              triggerGamepadRumble(true, 0.2, 0.1, 75);
            } else if (mergedInput.attackJustPressed && rt.hitStop > 0.02) {
              triggerGamepadRumble(true, 0.28, 0.2, 65);
            }
          }
        }

        const inp = inputRef.current;
        inp.jumpJustPressed = false;
        inp.jumpJustReleased = false;
        inp.attackJustPressed = false;
        inp.attackJustReleased = false;
        inp.dashJustPressed = false;
        inp.spellJustPressed = false;
        inp.interactJustPressed = false;
        inp.horseJustPressed = false;
        inp.lionJustPressed = false;

        if (ctx) {
          renderWorld(ctx, canvas.width, canvas.height, rt, pl, s, now / 1000);
        }

        hudAccum += dt;
        if (hudAccum >= 0.1) {
          hudAccum = 0;
          setHudTick((v) => (v + 1) % 10000);
          setRegionBannerTimer((prev) => (prev > 0 ? Math.max(0, prev - 0.1) : 0));
        }
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [enterRoom, handleInteract, showToast]);

  const handleToggleCharm = (id: CharmId) => {
    if (!saveRef.current || !playerRef.current) return;
    const s = { ...saveRef.current };
    if (s.equippedCharms.includes(id)) {
      s.equippedCharms = s.equippedCharms.filter((c) => c !== id);
    } else {
      const used = s.equippedCharms.reduce((acc, c) => acc + CHARMS[c].cost, 0);
      if (used + CHARMS[id].cost > s.charmNotches) {
        showToast('Pas assez d’emplacements de Charme !', 'Not enough Charm Notches!', '#f43f5e');
        return;
      }
      s.equippedCharms = [...s.equippedCharms, id];
    }
    playerRef.current.bonusMasks = s.equippedCharms.includes('ecaille_lion') ? 2 : 0;
    soundEngine.playCoin();
    persistSaveSlot(s);
    saveRef.current = s;
    setSave({ ...s });
  };

  const handleBuyItem = (item: ShopItemDef) => {
    if (!saveRef.current) return;
    const s = { ...saveRef.current };
    if (s.dirhams < item.price || s.flags[item.flagKey]) return;
    s.dirhams -= item.price;
    s.flags[item.flagKey] = true;

    if (item.kind === 'charm' && item.charmId && !s.ownedCharms.includes(item.charmId)) {
      s.ownedCharms = [...s.ownedCharms, item.charmId];
    } else if (item.kind === 'notch') {
      s.charmNotches += 1;
    } else if (item.kind === 'mask_shard') {
      s.maskShards += 1;
      if (s.maskShards >= 4) {
        s.maskShards -= 4;
        s.maxMasks += 1;
        s.masks = s.maxMasks;
      }
    } else if (item.kind === 'soul_vessel') {
      s.soulVessels += 1;
      s.maxSoul += 33;
      s.soul = s.maxSoul;
    }

    soundEngine.playUnlock();
    persistSaveSlot(s);
    saveRef.current = s;
    setSave({ ...s });
  };

  const handleUpgradeNail = (cost: number) => {
    if (!saveRef.current) return;
    const s = { ...saveRef.current };
    if (s.nailLevel >= 4 || s.dirhams < cost) return;
    s.dirhams -= cost;
    s.nailLevel += 1;
    soundEngine.playUnlock();
    persistSaveSlot(s);
    saveRef.current = s;
    setSave({ ...s });
    showToast(`Sabre forgé au Niveau ${s.nailLevel} !`, `Saber tempered to Level ${s.nailLevel}!`, '#fbbf24');
  };

  const handleDialogueAdvance = useCallback(() => {
    if (!dialogue) return;
    const lines = lang === 'fr' ? dialogue.linesFr : dialogue.linesEn;
    if (dialogue.lineIndex < lines.length - 1) {
      setDialogue({ ...dialogue, lineIndex: dialogue.lineIndex + 1 });
      return;
    }
    const action = dialogue.onFinishAction;
    setDialogue(null);

    if (action === 'open_shop') setScreen('SHOP');
    else if (action === 'open_forge') setScreen('FORGE');
    else if (action === 'open_fast_travel') setScreen('FAST_TRAVEL');
    else if (action === 'reveal_map' && saveRef.current && runtimeRef.current) {
      const s = { ...saveRef.current };
      const curAct = runtimeRef.current.room.act;
      const actRoomIds = Object.values(WORLD_ROOMS)
        .filter((r) => r.act === curAct)
        .map((r) => r.id);
      s.discoveredRooms = Array.from(new Set([...s.discoveredRooms, ...actRoomIds]));
      soundEngine.playUnlock();
      persistSaveSlot(s);
      saveRef.current = s;
      setSave({ ...s });
      showToast(`Carte de l’Acte ${curAct} révélée !`, `Act ${curAct} map revealed!`, '#2dd4bf');
      setScreen('PLAYING');
    } else if (action === 'unlock_horse' && saveRef.current) {
      const s = { ...saveRef.current };
      if (!s.unlockedAbilities.includes('horseMount')) s.unlockedAbilities.push('horseMount');
      persistSaveSlot(s);
      saveRef.current = s;
      setSave({ ...s });
      setScreen('PLAYING');
    } else {
      setScreen('PLAYING');
    }
  }, [dialogue, lang, showToast]);

  useEffect(() => {
    dialogueAdvanceRef.current = handleDialogueAdvance;
  }, [handleDialogueAdvance]);

  const handleFastTravel = (targetRoomId: string) => {
    if (!saveRef.current) return;
    const room = WORLD_ROOMS[targetRoomId];
    if (!room) return;
    const stable = room.interactives.find((i) => i.kind === 'fast_travel');
    const tx = stable ? stable.x + 20 : 200;
    const ty = stable ? stable.y + stable.h - 54 : 520;
    soundEngine.playDash(false);
    enterRoom(targetRoomId, tx, ty, saveRef.current);
    setScreen('PLAYING');
  };

  const handleReturnTitle = () => {
    if (saveRef.current) persistSaveSlot(saveRef.current);
    soundEngine.stopMusic();
    setSlots(loadAllSaveSlots());
    setScreen('TITLE');
  };

  if (screen === 'TITLE' || !save) {
    return (
      <TitleScreen
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
        slots={slots}
        onStartSlot={handleStartSlot}
        onDeleteSlot={handleDeleteSlot}
        muted={muted}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          soundEngine.setMuted(next);
        }}
        gamepadConnected={gamepadConnected}
        gamepadConfig={gamepadConfig}
      />
    );
  }

  const rt = runtimeRef.current;
  const pl = playerRef.current;
  const nearInteractive = rt && pl ? getNearestInteractive(pl, rt, save) : null;
  void hudTick;

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-[#07090f]"
      onContextMenu={(e) => e.preventDefault()}
      onMouseDown={(e) => {
        if (activeDeviceRef.current !== 'keyboard') {
          activeDeviceRef.current = 'keyboard';
          setActiveInputDevice('keyboard');
        }
        if (screen !== 'PLAYING' || e.target !== canvasRef.current) return;
        if (e.button === 0) {
          inputRef.current.attackJustPressed = true;
          inputRef.current.attack = true;
        } else if (e.button === 2) {
          inputRef.current.dashJustPressed = true;
        }
      }}
      onMouseUp={(e) => {
        if (e.button === 0) {
          inputRef.current.attack = false;
          inputRef.current.attackJustReleased = true;
        }
      }}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      <GameHUD
        lang={lang}
        save={save}
        bonusMasks={pl?.bonusMasks || 0}
        ridingHorse={Boolean(pl?.ridingHorse)}
        lionCooldown={pl?.lionCooldown || 0}
        currentRegion={rt?.room.region || 'acte1'}
        roomName={rt ? (lang === 'fr' ? rt.room.nameFr : rt.room.nameEn) : ''}
        regionBannerTimer={regionBannerTimer}
        boss={rt?.boss || null}
        nearInteractive={nearInteractive}
        toast={toast}
        muted={muted}
        activeInputDevice={activeInputDevice}
        gamepadConfig={gamepadConfig}
        onToggleMute={() => {
          const next = !muted;
          setMuted(next);
          soundEngine.setMuted(next);
        }}
        onOpenTab={(tab) => {
          setIsBenchMode(false);
          setJournalTab(tab);
          setScreen('PAUSED');
        }}
        onTriggerInteract={() => {
          if (nearInteractive) handleInteract(nearInteractive);
        }}
      />

      {screen === 'PAUSED' && (
        <JournalModal
          lang={lang}
          tab={journalTab}
          setTab={setJournalTab}
          isBenchMode={isBenchMode}
          save={save}
          onToggleCharm={handleToggleCharm}
          onClose={() => {
            setRebindingAction(null);
            setScreen('PLAYING');
          }}
          onToggleLang={() => setLang((l) => (l === 'fr' ? 'en' : 'fr'))}
          volume={volume}
          onVolumeChange={(v) => {
            setVolume(v);
            soundEngine.setVolume(v);
          }}
          onReturnTitle={handleReturnTitle}
          gamepadConnected={gamepadConnected}
          gamepadConfig={gamepadConfig}
          onChangeGamepadConfig={setGamepadConfig}
          rebindingAction={rebindingAction}
          onStartRebind={setRebindingAction}
        />
      )}

      {screen === 'DIALOGUE' && dialogue && (
        <DialogueModal
          lang={lang}
          dialogue={dialogue}
          onAdvance={handleDialogueAdvance}
          onClose={() => {
            setDialogue(null);
            setScreen('PLAYING');
          }}
        />
      )}

      {screen === 'SHOP' && (
        <ShopModal
          lang={lang}
          save={save}
          onBuy={handleBuyItem}
          onClose={() => setScreen('PLAYING')}
        />
      )}

      {screen === 'FORGE' && (
        <ForgeModal
          lang={lang}
          save={save}
          onUpgradeNail={handleUpgradeNail}
          onClose={() => setScreen('PLAYING')}
        />
      )}

      {screen === 'FAST_TRAVEL' && (
        <FastTravelModal
          lang={lang}
          save={save}
          onTravel={handleFastTravel}
          onClose={() => setScreen('PLAYING')}
        />
      )}

      {screen === 'ENDING' && (
        <EndingModal
          lang={lang}
          endingId={endingId}
          save={save}
          onContinueBeforeBoss={() => {
            if (!saveRef.current) return;
            const s = { ...saveRef.current };
            s.defeatedBosses = s.defeatedBosses.filter((b) => b !== 'ombre_eternelle');
            delete s.flags.boss_ombre_eternelle_dead;
            s.masks = s.maxMasks;
            enterRoom('act3_z4', 2480, 560, s);
            setScreen('PLAYING');
          }}
          onReturnTitle={handleReturnTitle}
        />
      )}
    </div>
  );
}
