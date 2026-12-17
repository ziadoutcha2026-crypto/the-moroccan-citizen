export type Lang = 'fr' | 'en';

export type RegionId = 'acte1' | 'acte2' | 'acte3' | 'glory';

export type ZoneTheme =
  | 'quartier'
  | 'medina'
  | 'impots'
  | 'judiciaire'
  | 'cite'
  | 'frontiere'
  | 'sommets'
  | 'ministre'
  | 'forteresse_cramoisi'
  | 'route'
  | 'capitale'
  | 'gouvernement'
  | 'jardins'
  | 'souterrains'
  | 'palais'
  | 'trone'
  | 'algerie'
  | 'tunisie'
  | 'libye'
  | 'gloire';

export type AbilityId =
  | 'horseMount'
  | 'dash'
  | 'wallJump'
  | 'doubleJump'
  | 'shadowDash'
  | 'spellWave'
  | 'spellDive'
  | 'spellHowl'
  | 'nailArt'
  | 'lionWhistle';

export type CharmId =
  | 'boussole'
  | 'aimant'
  | 'lame_longue'
  | 'gazelle'
  | 'ecaille_lion'
  | 'pierre_ame'
  | 'focus_rapide'
  | 'eclat_ecarlate'
  | 'ombre_tranchante'
  | 'sceau_sirocco';

export type BossId =
  // ACTE I (10)
  | 'gardien_rebond'
  | 'collecteur_impots'
  | 'juge'
  | 'maire'
  | 'banquier'
  | 'general'
  | 'bourreau_fer'
  | 'tempete_sommets'
  | 'ministre'
  | 'gouverneur_cramoisi'
  // ACTE II (12)
  | 'diplomate'
  | 'surveillant'
  | 'grand_censeur'
  | 'espion'
  | 'capitaine_jardins'
  | 'inquisiteur'
  | 'pretre'
  | 'aristocrate'
  | 'corrupteur'
  | 'seigneur_guerre'
  | 'maire_souverain'
  | 'faux_president'
  // ACTE III (4)
  | 'president_algerien'
  | 'president_tunisien'
  | 'president_libyen'
  | 'ombre_eternelle';

export type EnemyKind =
  | 'guard'
  | 'lantern_fly'
  | 'scorpion'
  | 'vulture'
  | 'zellige_wraith'
  | 'gold_sentinel';

export type EndingId = 'dawn' | 'lion_crown' | 'crimson_eclipse';

export type GameScreen =
  | 'TITLE'
  | 'PLAYING'
  | 'PAUSED'
  | 'SHOP'
  | 'FORGE'
  | 'FAST_TRAVEL'
  | 'DIALOGUE'
  | 'ENDING';

export interface PlatformDef {
  id?: string;
  x: number;
  y: number;
  w: number;
  h: number;
  kind?: 'solid' | 'oneway' | 'breakable_wall' | 'breakable_floor' | 'boss_gate' | 'shortcut_gate';
  flagRequired?: string;
  unlockFlag?: string;
  style?: 'stone' | 'wood' | 'sandstone' | 'zellige' | 'obsidian';
}

export interface HazardDef {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'spikes' | 'crimson_thorns' | 'void' | 'sawblade';
  pogoable?: boolean;
}

export interface PogoLanternDef {
  id: string;
  x: number;
  y: number;
  radius: number;
  kind: 'lantern' | 'chandelier' | 'quartz_bell';
}

export interface ExitDef {
  x: number;
  y: number;
  w: number;
  h: number;
  targetRoom: string;
  targetX: number;
  targetY: number;
  direction: 'left' | 'right' | 'top' | 'bottom' | 'door';
  requiresFlag?: string;
}

export interface EnemySpawnDef {
  id: string;
  kind: EnemyKind;
  x: number;
  y: number;
  patrolMinX?: number;
  patrolMaxX?: number;
}

export interface PickupDef {
  id: string;
  kind:
    | 'dirhams'
    | 'mask_shard'
    | 'soul_vessel'
    | 'charm'
    | 'ability'
    | 'notch'
    | 'crimson_relic';
  x: number;
  y: number;
  value?: number;
  charmId?: CharmId;
  abilityId?: AbilityId;
  labelFr: string;
  labelEn: string;
}

export type NpcRoleKind =
  | 'marchand_ambulant'
  | 'forgeron'
  | 'cartographe'
  | 'cheval'
  | 'lion'
  | 'mystere'
  | 'habitant';

export interface InteractiveDef {
  id: string;
  kind: 'bench' | 'npc' | 'fast_travel' | 'lore_tablet' | 'shortcut_lever' | 'boss_trigger';
  x: number;
  y: number;
  w: number;
  h: number;
  npcKey?: string;
  npcRole?: NpcRoleKind;
  bossId?: BossId;
  bossSpawnX?: number;
  tabletId?: string;
  targetFlag?: string;
  labelFr: string;
  labelEn: string;
}

export interface RoomData {
  id: string;
  act: 1 | 2 | 3;
  zoneNumber: number;
  region: RegionId;
  theme: ZoneTheme;
  nameFr: string;
  nameEn: string;
  width: number;
  height: number;
  mapX: number;
  mapY: number;
  mapW: number;
  mapH: number;
  ambientDarkness: number;
  platforms: PlatformDef[];
  hazards: HazardDef[];
  lanterns: PogoLanternDef[];
  exits: ExitDef[];
  enemies: EnemySpawnDef[];
  pickups: PickupDef[];
  interactives: InteractiveDef[];
  isSecret?: boolean;
}

export interface CharmDef {
  id: CharmId;
  cost: number;
  nameFr: string;
  nameEn: string;
  descFr: string;
  descEn: string;
  color: string;
  icon: string;
}

export interface ShopItemDef {
  id: string;
  kind: 'charm' | 'mask_shard' | 'soul_vessel' | 'notch';
  charmId?: CharmId;
  price: number;
  nameFr: string;
  nameEn: string;
  descFr: string;
  descEn: string;
  flagKey: string;
  stageRequired?: number;
}

export interface QuestDef {
  id: string;
  titleFr: string;
  titleEn: string;
  giverFr: string;
  giverEn: string;
  descFr: string;
  descEn: string;
  isComplete: (save: SaveData) => boolean;
  progressText: (save: SaveData, lang: Lang) => string;
}

export interface LoreEntryDef {
  id: string;
  titleFr: string;
  titleEn: string;
  textFr: string;
  textEn: string;
}

export interface BestiaryDef {
  id: string;
  nameFr: string;
  nameEn: string;
  regionFr: string;
  regionEn: string;
  hp: number;
  loreFr: string;
  loreEn: string;
  isBoss?: boolean;
}

export interface SaveData {
  slotId: number;
  exists: boolean;
  updatedAt: number;
  playTimeSeconds: number;
  currentRoom: string;
  benchRoom: string;
  benchX: number;
  benchY: number;
  masks: number;
  maxMasks: number;
  maskShards: number;
  soul: number;
  maxSoul: number;
  soulVessels: number;
  dirhams: number;
  nailLevel: number;
  charmNotches: number;
  unlockedAbilities: AbilityId[];
  ownedCharms: CharmId[];
  equippedCharms: CharmId[];
  discoveredRooms: string[];
  unlockedFastTravel: string[];
  defeatedBosses: BossId[];
  collectedPickups: string[];
  flags: Record<string, boolean>;
  killsByType: Record<string, number>;
  shade: {
    active: boolean;
    roomId: string;
    x: number;
    y: number;
    dirhams: number;
  } | null;
  endingsUnlocked: EndingId[];
}

export interface DialogueState {
  speakerFr: string;
  speakerEn: string;
  roleFr: string;
  roleEn: string;
  portraitColor: string;
  portraitUrl?: string;
  linesFr: string[];
  linesEn: string[];
  lineIndex: number;
  onFinishAction?:
    | 'open_shop'
    | 'open_forge'
    | 'open_fast_travel'
    | 'reveal_map'
    | 'unlock_horse'
    | 'none';
}
