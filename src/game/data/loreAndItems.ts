import {
  AbilityId,
  BestiaryDef,
  BossId,
  CharmDef,
  CharmId,
  Lang,
  LoreEntryDef,
  QuestDef,
  RegionId,
  SaveData,
  ShopItemDef,
} from '../types';

export const REGION_META: Record<
  RegionId,
  { nameFr: string; nameEn: string; subFr: string; subEn: string; accent: string; bgImage: string }
> = {
  acte1: {
    nameFr: 'Acte I — L’Ascension',
    nameEn: 'Act I — The Ascension',
    subFr: 'Le Maroc · Le Commencement de la Révolte',
    subEn: 'Morocco · Beginning of the Uprising',
    accent: '#f59e0b',
    bgImage: '/assets/env/env_marrakech.jpg',
  },
  acte2: {
    nameFr: 'Acte II — Le Faux Président',
    nameEn: 'Act II — Le Faux Président',
    subFr: 'La Capitale Administrative · Au Cœur du Pouvoir',
    subEn: 'The Administrative Capital · Heart of Power',
    accent: '#2dd4bf',
    bgImage: '/assets/env/env_capitale.jpg',
  },
  acte3: {
    nameFr: 'Acte III — Les Terres Voisines',
    nameEn: 'Act III — Neighboring Lands',
    subFr: 'Le Maghreb · Par-delà les Frontières',
    subEn: 'The Maghreb · Beyond the Borders',
    accent: '#fb923c',
    bgImage: '/assets/env/env_desert.jpg',
  },
  glory: {
    nameFr: 'Le Chemin vers la Gloire',
    nameEn: 'Road to Glory',
    subFr: 'Le Sentier de l’Épreuve Finale',
    subEn: 'Path of the Final Trial',
    accent: '#c084fc',
    bgImage: '/assets/env/env_gloire.jpg',
  },
};

export const CAVERN_BG_IMAGE = '/assets/env/env_cavern.jpg';

export const PORTRAITS = {
  ziad: '/assets/characters/heroes/ziad.jpg',
  asad: '/assets/characters/heroes/lion.jpg',
  burak: '/assets/characters/heroes/horse.jpg',
  loyal_companion: '/assets/characters/heroes/loyal_companion.jpg',
  falcon: '/assets/characters/heroes/falcon.jpg',
  camel: '/assets/characters/heroes/camel.jpg',
  crimson_governor: '/assets/characters/bosses/gouverneur_cramoisi.jpg',
  salt_djinn: '/assets/characters/bosses/tempete_sommets.jpg',
  faux_president: '/assets/characters/bosses/faux_president.jpg',
};

export type BossArchetype =
  | 'bouncer'
  | 'taxman'
  | 'judge'
  | 'duelist'
  | 'storm'
  | 'inquisitor'
  | 'warden'
  | 'tyrant'
  | 'shadow';

export interface BossConfig {
  id: BossId;
  act: 1 | 2 | 3;
  nameFr: string;
  nameEn: string;
  regionFr: string;
  regionEn: string;
  hp: number;
  w: number;
  h: number;
  color: string;
  archetype: BossArchetype;
  portrait?: string;
  loreFr: string;
  loreEn: string;
}

export const BOSS_CONFIGS: Record<BossId, BossConfig> = {
  // === ACTE I (10) ===
  gardien_rebond: {
    id: 'gardien_rebond',
    act: 1,
    nameFr: 'Le Gardien du Rebond',
    nameEn: 'The Bounce Guardian',
    regionFr: 'Acte I · L’ancienne médina',
    regionEn: 'Act I · Old Medina',
    hp: 280,
    w: 64,
    h: 88,
    color: '#fbbf24',
    archetype: 'bouncer',
    loreFr: 'Colosse bondissant qui écrase les places du souk sous des sauts sismiques.',
    loreEn: 'Leaping colossus who crushes souk squares beneath seismic slams.',
  },
  collecteur_impots: {
    id: 'collecteur_impots',
    act: 1,
    nameFr: 'Le Collecteur d’impôts',
    nameEn: 'The Tax Collector',
    regionFr: 'Acte I · Le quartier des impôts',
    regionEn: 'Act I · Tax District',
    hp: 340,
    w: 58,
    h: 92,
    color: '#eab308',
    archetype: 'taxman',
    loreFr: 'Percepteur cuirassé projetant des sceaux de dette et des chaînes de cuivre.',
    loreEn: 'Armored excise enforcer hurling debt seals and brass chains.',
  },
  juge: {
    id: 'juge',
    act: 1,
    nameFr: 'Le Juge',
    nameEn: 'The Judge',
    regionFr: 'Acte I · Le quartier judiciaire',
    regionEn: 'Act I · Judicial Quarter',
    hp: 400,
    w: 62,
    h: 96,
    color: '#94a3b8',
    archetype: 'judge',
    loreFr: 'Magistrat implacable rendant des sentences célestes au marteau d’obsidienne.',
    loreEn: 'Unyielding magistrate raining heavenly decrees with an obsidian gavel.',
  },
  maire: {
    id: 'maire',
    act: 1,
    nameFr: 'Le Maire',
    nameEn: 'The Mayor',
    regionFr: 'Acte I · La cité du gouverneur',
    regionEn: 'Act I · Governor’s City',
    hp: 420,
    w: 58,
    h: 92,
    color: '#38bdf8',
    archetype: 'taxman',
    loreFr: 'Édile corrompu protégeant les privilèges de la cité derrière sa garde dorée.',
    loreEn: 'Corrupt city ruler shielding elite privileges behind gilded barriers.',
  },
  banquier: {
    id: 'banquier',
    act: 1,
    nameFr: 'Le Banquier',
    nameEn: 'The Banker',
    regionFr: 'Acte I · La cité du gouverneur',
    regionEn: 'Act I · Governor’s City',
    hp: 450,
    w: 60,
    h: 94,
    color: '#fbbf24',
    archetype: 'taxman',
    loreFr: 'Maître des coffres qui ensevelit ses rivaux sous des pluies d’or maudit.',
    loreEn: 'Vault master burying challengers beneath showers of cursed gold.',
  },
  general: {
    id: 'general',
    act: 1,
    nameFr: 'Le Général',
    nameEn: 'The General',
    regionFr: 'Acte I · La frontière militaire',
    regionEn: 'Act I · Military Border',
    hp: 490,
    w: 64,
    h: 98,
    color: '#ef4444',
    archetype: 'warden',
    loreFr: 'Commandant des bastions verrouillant la route vers les cimes de l’Atlas.',
    loreEn: 'Bastion commander locking down the pass toward the High Atlas peaks.',
  },
  bourreau_fer: {
    id: 'bourreau_fer',
    act: 1,
    nameFr: 'Le Bourreau de fer',
    nameEn: 'The Iron Executioner',
    regionFr: 'Acte I · La frontière militaire',
    regionEn: 'Act I · Military Border',
    hp: 530,
    w: 70,
    h: 104,
    color: '#cbd5e1',
    archetype: 'warden',
    loreFr: 'Colosse blindé maniant une grande hache qui fend la pierre des remparts.',
    loreEn: 'Ironclad juggernaut wielding a massive axe that cleaves fortress stone.',
  },
  tempete_sommets: {
    id: 'tempete_sommets',
    act: 1,
    nameFr: 'La Tempête des sommets',
    nameEn: 'The Summit Tempest',
    regionFr: 'Acte I · La tempête des sommets',
    regionEn: 'Act I · Storm of the Peaks',
    hp: 560,
    w: 66,
    h: 98,
    color: '#38bdf8',
    archetype: 'storm',
    portrait: PORTRAITS.salt_djinn,
    loreFr: 'Esprit ancestral des vents glacés et des cristaux de sel soufflant sur les crêtes.',
    loreEn: 'Ancient spirit of freezing winds and salt crystals howling atop the peaks.',
  },
  ministre: {
    id: 'ministre',
    act: 1,
    nameFr: 'Le Ministre',
    nameEn: 'The Minister',
    regionFr: 'Acte I · Le territoire du ministre',
    regionEn: 'Act I · Minister’s Territory',
    hp: 600,
    w: 60,
    h: 96,
    color: '#a78bfa',
    archetype: 'judge',
    loreFr: 'Architecte des décrets oppressifs manipulant sceaux et lames d’ombre.',
    loreEn: 'Architect of oppressive decrees wielding shadow seals and swift strikes.',
  },
  gouverneur_cramoisi: {
    id: 'gouverneur_cramoisi',
    act: 1,
    nameFr: 'Le Gouverneur cramoisi',
    nameEn: 'The Crimson Governor',
    regionFr: 'Acte I · La forteresse du Gouverneur cramoisi',
    regionEn: 'Act I · Crimson Governor’s Fortress',
    hp: 700,
    w: 68,
    h: 102,
    color: '#f43f5e',
    archetype: 'tyrant',
    portrait: PORTRAITS.crimson_governor,
    loreFr: 'Seigneur cuirassé de rubis et d’obsidienne, tyran suprême du Maroc dans l’Acte I.',
    loreEn: 'Armored warlord of ruby and obsidian, supreme tyrant of Act I Morocco.',
  },

  // === ACTE II (12) ===
  diplomate: {
    id: 'diplomate',
    act: 2,
    nameFr: 'Le Diplomate',
    nameEn: 'The Diplomat',
    regionFr: 'Acte II · La capitale administrative',
    regionEn: 'Act II · Administrative Capital',
    hp: 620,
    w: 58,
    h: 94,
    color: '#2dd4bf',
    archetype: 'duelist',
    loreFr: 'Bretteur raffiné maniant l’estoc et les faux traités dans les salons de marbre.',
    loreEn: 'Refined fencer wielding rapier arcs and false treaties inside marble halls.',
  },
  surveillant: {
    id: 'surveillant',
    act: 2,
    nameFr: 'Le Surveillant',
    nameEn: 'The Overseer',
    regionFr: 'Acte II · Le quartier gouvernemental',
    regionEn: 'Act II · Government Quarter',
    hp: 640,
    w: 60,
    h: 94,
    color: '#38bdf8',
    archetype: 'inquisitor',
    loreFr: 'Œil vigilant des ministères traquant chaque citoyen à coups de rayons d’azur.',
    loreEn: 'Vigilant eye of the ministries tracking dissidents with azure beams.',
  },
  grand_censeur: {
    id: 'grand_censeur',
    act: 2,
    nameFr: 'Le Grand Censeur',
    nameEn: 'The Grand Censor',
    regionFr: 'Acte II · Le quartier gouvernemental',
    regionEn: 'Act II · Government Quarter',
    hp: 670,
    w: 64,
    h: 98,
    color: '#94a3b8',
    archetype: 'judge',
    loreFr: 'Inquisiteur de la parole qui scelle les archives et foudroie les rebelles.',
    loreEn: 'Inquisitor of speech sealing archives and striking rebels with verdict pillars.',
  },
  espion: {
    id: 'espion',
    act: 2,
    nameFr: 'L’Espion',
    nameEn: 'The Spy',
    regionFr: 'Acte II · Le quartier gouvernemental',
    regionEn: 'Act II · Government Quarter',
    hp: 630,
    w: 54,
    h: 88,
    color: '#818cf8',
    archetype: 'duelist',
    loreFr: 'Lame fantôme surgissant des ombres pour frapper par téléportations fulgurantes.',
    loreEn: 'Phantom assassin blinking across shadows with razor-sharp precision.',
  },
  capitaine_jardins: {
    id: 'capitaine_jardins',
    act: 2,
    nameFr: 'Le Capitaine des jardins',
    nameEn: 'Captain of the Gardens',
    regionFr: 'Acte II · Les jardins royaux',
    regionEn: 'Act II · Royal Gardens',
    hp: 710,
    w: 64,
    h: 98,
    color: '#34d399',
    archetype: 'warden',
    loreFr: 'Commandant d’émeraude défendant les serres et fontaines du palais.',
    loreEn: 'Emerald commander defending the royal greenhouses and fountains.',
  },
  inquisiteur: {
    id: 'inquisiteur',
    act: 2,
    nameFr: 'L’Inquisiteur',
    nameEn: 'The Inquisitor',
    regionFr: 'Acte II · Les souterrains',
    regionEn: 'Act II · The Undergrounds',
    hp: 740,
    w: 62,
    h: 98,
    color: '#f43f5e',
    archetype: 'inquisitor',
    loreFr: 'Maître des geôles secrètes qui déchaîne des flammes écarlates sous terre.',
    loreEn: 'Master of secret dungeons unleashing crimson fire beneath the capital.',
  },
  pretre: {
    id: 'pretre',
    act: 2,
    nameFr: 'Le Prêtre',
    nameEn: 'The Priest',
    regionFr: 'Acte II · Les souterrains',
    regionEn: 'Act II · The Undergrounds',
    hp: 760,
    w: 60,
    h: 98,
    color: '#a78bfa',
    archetype: 'inquisitor',
    loreFr: 'Prédicateur déchu psalmodiant des orbes d’ombre au service du régime.',
    loreEn: 'Fallen cleric chanting shadow orbs in service of the usurped regime.',
  },
  aristocrate: {
    id: 'aristocrate',
    act: 2,
    nameFr: 'L’Aristocrate',
    nameEn: 'The Aristocrat',
    regionFr: 'Acte II · Le palais royal',
    regionEn: 'Act II · Royal Palace',
    hp: 780,
    w: 60,
    h: 96,
    color: '#fbbf24',
    archetype: 'duelist',
    loreFr: 'Noble hautain fendant l’air d’un sabre d’or incrusté de rubis.',
    loreEn: 'Haughty noble slicing the air with a ruby-hilted golden saber.',
  },
  corrupteur: {
    id: 'corrupteur',
    act: 2,
    nameFr: 'Le Corrupteur',
    nameEn: 'The Corruptor',
    regionFr: 'Acte II · Le palais royal',
    regionEn: 'Act II · Royal Palace',
    hp: 800,
    w: 62,
    h: 98,
    color: '#f59e0b',
    archetype: 'taxman',
    loreFr: 'Éminence grise achetant les consciences à coups de projectiles dorés.',
    loreEn: 'Shadow broker buying loyalties and firing barrages of gilded seals.',
  },
  seigneur_guerre: {
    id: 'seigneur_guerre',
    act: 2,
    nameFr: 'Le Seigneur de guerre',
    nameEn: 'The Warlord',
    regionFr: 'Acte II · Le palais royal',
    regionEn: 'Act II · Royal Palace',
    hp: 840,
    w: 70,
    h: 106,
    color: '#ef4444',
    archetype: 'warden',
    loreFr: 'Champion impérial dont la lance brise les dalles de zellige.',
    loreEn: 'Imperial champion whose war-lance shatters zellige tiles.',
  },
  maire_souverain: {
    id: 'maire_souverain',
    act: 2,
    nameFr: 'Le Maire souverain',
    nameEn: 'The Sovereign Mayor',
    regionFr: 'Acte II · Le palais royal',
    regionEn: 'Act II · Royal Palace',
    hp: 860,
    w: 64,
    h: 100,
    color: '#2dd4bf',
    archetype: 'judge',
    loreFr: 'Dernier rempart du Palais Royal avant la forteresse du trône.',
    loreEn: 'Final bulwark of the Royal Palace before the Throne Fortress.',
  },
  faux_president: {
    id: 'faux_president',
    act: 2,
    nameFr: 'Le Faux Président',
    nameEn: 'Le Faux Président',
    regionFr: 'Acte II · La forteresse du trône',
    regionEn: 'Act II · Throne Fortress',
    hp: 980,
    w: 70,
    h: 108,
    color: '#fbbf24',
    archetype: 'tyrant',
    portrait: PORTRAITS.faux_president,
    loreFr: 'L’autocrate masqué dans toute sa démesure, maniant chaînes d’or et décrets célestes.',
    loreEn: 'The masked autocrat unleashed, wielding golden chains and celestial decrees.',
  },

  // === ACTE III (4) ===
  president_algerien: {
    id: 'president_algerien',
    act: 3,
    nameFr: 'Le Président algérien',
    nameEn: 'The Algerian President',
    regionFr: 'Acte III · La frontière algérienne',
    regionEn: 'Act III · Algerian Border',
    hp: 940,
    w: 66,
    h: 102,
    color: '#34d399',
    archetype: 'tyrant',
    loreFr: 'Souverain des dunes orientales commandant tempêtes de sable et lames d’émeraude.',
    loreEn: 'Sovereign of the eastern dunes commanding sandstorms and emerald blades.',
  },
  president_tunisien: {
    id: 'president_tunisien',
    act: 3,
    nameFr: 'Le Président tunisien',
    nameEn: 'The Tunisian President',
    regionFr: 'Acte III · Le royaume tunisien',
    regionEn: 'Act III · Tunisian Kingdom',
    hp: 980,
    w: 66,
    h: 102,
    color: '#38bdf8',
    archetype: 'duelist',
    loreFr: 'Stratège de la côte azur maître des illusions marines et des frappes rapides.',
    loreEn: 'Coastal strategist mastering azure illusions and lightning lunges.',
  },
  president_libyen: {
    id: 'president_libyen',
    act: 3,
    nameFr: 'Le Président libyen',
    nameEn: 'The Libyan President',
    regionFr: 'Acte III · Les terres désolées de Libye',
    regionEn: 'Act III · Desolate Lands of Libya',
    hp: 1040,
    w: 70,
    h: 106,
    color: '#f59e0b',
    archetype: 'warden',
    loreFr: 'Seigneur de guerre des ruines désertiques frappant le sol de piliers ardents.',
    loreEn: 'Desert-ruin warlord hammering the earth with blazing pillars.',
  },
  ombre_eternelle: {
    id: 'ombre_eternelle',
    act: 3,
    nameFr: 'L’Ombre éternelle',
    nameEn: 'The Eternal Shadow',
    regionFr: 'Acte III · Le chemin vers la gloire (Boss Final)',
    regionEn: 'Act III · Road to Glory (Final Boss)',
    hp: 1250,
    w: 76,
    h: 116,
    color: '#c084fc',
    archetype: 'shadow',
    portrait: '/assets/characters/bosses/ombre_eternelle.jpg',
    loreFr: 'La manifestation ultime de toutes les tyrannies au bout du Chemin vers la Gloire.',
    loreEn: 'The ultimate manifestation of every tyranny at the end of the Road to Glory.',
  },
};

export const BOSS_PORTRAITS: Record<string, string> = Object.fromEntries(
  (Object.keys(BOSS_CONFIGS) as BossId[]).map((id) => [
    id,
    `/assets/characters/bosses/${id}.jpg`,
  ])
);

export const CHARMS: Record<CharmId, CharmDef> = {
  boussole: {
    id: 'boussole',
    cost: 1,
    nameFr: 'Boussole du Voyageur',
    nameEn: 'Wayfarer’s Compass',
    descFr: 'Révèle la position exacte de Ziad sur la carte du monde.',
    descEn: 'Reveals Ziad’s exact position on the world map.',
    color: '#60a5fa',
    icon: 'compass',
  },
  aimant: {
    id: 'aimant',
    cost: 1,
    nameFr: 'Aimant à Dirhams',
    nameEn: 'Dirham Magnet',
    descFr: 'Attire automatiquement les Dirhams tombés au sol vers Ziad.',
    descEn: 'Automatically pulls dropped Dirhams toward Ziad.',
    color: '#fbbf24',
    icon: 'magnet',
  },
  lame_longue: {
    id: 'lame_longue',
    cost: 2,
    nameFr: 'Lame de Fès',
    nameEn: 'Longblade of Fez',
    descFr: 'Augmente la portée de tous les coups d’épée de 35%.',
    descEn: 'Increases sword slash reach by 35%.',
    color: '#e2e8f0',
    icon: 'sword',
  },
  gazelle: {
    id: 'gazelle',
    cost: 1,
    nameFr: 'Pas de la Gazelle',
    nameEn: 'Gazelle Stride',
    descFr: 'Accélère la course et active le sprint fluide avec Shift.',
    descEn: 'Boosts movement speed and unlocks swift sprinting with Shift.',
    color: '#34d399',
    icon: 'wind',
  },
  ecaille_lion: {
    id: 'ecaille_lion',
    cost: 2,
    nameFr: 'Écaille du Lion',
    nameEn: 'Lion’s Crest',
    descFr: 'Réduit le recul et octroie +2 Masques dorés supplémentaires après chaque Banc.',
    descEn: 'Reduces knockback and grants +2 extra golden Masks when resting at a Bench.',
    color: '#f59e0b',
    icon: 'shield',
  },
  pierre_ame: {
    id: 'pierre_ame',
    cost: 2,
    nameFr: 'Pierre d’Âme d’Agadir',
    nameEn: 'Soulstone of Agadir',
    descFr: 'Chaque coup d’épée génère +50% d’énergie spirituelle.',
    descEn: 'Every sword strike gathers +50% more Soul energy.',
    color: '#a78bfa',
    icon: 'gem',
  },
  focus_rapide: {
    id: 'focus_rapide',
    cost: 3,
    nameFr: 'Infusion de Menthe',
    nameEn: 'Swift Mint Focus',
    descFr: 'Double la vitesse de soin en canalisant l’Âme (touche F / H).',
    descEn: 'Doubles healing focus speed when channeling Soul (F / H key).',
    color: '#2dd4bf',
    icon: 'sparkles',
  },
  eclat_ecarlate: {
    id: 'eclat_ecarlate',
    cost: 2,
    nameFr: 'Éclat Écarlate',
    nameEn: 'Crimson Thorns',
    descFr: 'Libère une onde d’épines rubis lorsque Ziad subit des dégâts.',
    descEn: 'Erupts a ring of crimson thorns whenever Ziad takes damage.',
    color: '#f43f5e',
    icon: 'flame',
  },
  ombre_tranchante: {
    id: 'ombre_tranchante',
    cost: 2,
    nameFr: 'Ombre Tranchante',
    nameEn: 'Sharp Shadow',
    descFr: 'Le Dash traverse les attaques en laissant une lame d’ombre qui blesse les ennemis.',
    descEn: 'Dashing pierces threats and leaves a damaging shadow crescent.',
    color: '#818cf8',
    icon: 'zap',
  },
  sceau_sirocco: {
    id: 'sceau_sirocco',
    cost: 3,
    nameFr: 'Sceau du Sirocco',
    nameEn: 'Sirocco Seal',
    descFr: 'Renforce les sorts de +45% de dégâts et réduit leur coût en Âme.',
    descEn: 'Empowers all spells by +45% damage and reduces Soul cost.',
    color: '#fb923c',
    icon: 'sun',
  },
};

export const ABILITY_INFO: Record<
  AbilityId,
  { nameFr: string; nameEn: string; keyFr: string; keyEn: string; descFr: string; descEn: string }
> = {
  horseMount: {
    nameFr: 'Cheval Arabe',
    nameEn: 'Arabian Horse',
    keyFr: 'Touche C',
    keyEn: 'C Key',
    descFr: 'Ziad monte son fidèle étalon arabe pour galoper à vive allure et sauter plus haut.',
    descEn: 'Ziad rides his loyal Arabian stallion to gallop swiftly and leap higher.',
  },
  dash: {
    nameFr: 'Élan du Désert',
    nameEn: 'Desert Dash',
    keyFr: 'Shift / K / Clic Droit',
    keyEn: 'Shift / K / Right Click',
    descFr: 'Propulse Ziad horizontalement dans les airs ou au sol.',
    descEn: 'Propels Ziad rapidly forward on ground or mid-air.',
  },
  wallJump: {
    nameFr: 'Griffes de Zellige',
    nameEn: 'Zellige Claws',
    keyFr: 'Saut contre un mur',
    keyEn: 'Jump on Wall',
    descFr: 'Permet de glisser le long des murs verticaux et de rebondir.',
    descEn: 'Slide along vertical walls and kick off to scale shafts.',
  },
  doubleJump: {
    nameFr: 'Ailes du Sirocco',
    nameEn: 'Sirocco Wings',
    keyFr: 'Espace en plein air',
    keyEn: 'Jump in Mid-Air',
    descFr: 'Invoque un second saut porté par les vents du désert.',
    descEn: 'Manifests a second mid-air jump carried by desert winds.',
  },
  shadowDash: {
    nameFr: 'Voile d’Ombre',
    nameEn: 'Shadow Veil',
    keyFr: 'Dash Amélioré',
    keyEn: 'Upgraded Dash',
    descFr: 'Votre Dash rend invincible et traverse ennemis et barrières obscures.',
    descEn: 'Grants invulnerability during Dash to pass through foes safely.',
  },
  spellWave: {
    nameFr: 'Souffle d’Atlas',
    nameEn: 'Atlas Spirit Wave',
    keyFr: 'Q / U (28 Âme)',
    keyEn: 'Q / U (28 Soul)',
    descFr: 'Projette une vague spirituelle dévastatrice devant Ziad.',
    descEn: 'Fires a piercing spirit projectile straight ahead.',
  },
  spellDive: {
    nameFr: 'Plongeon Tellurique',
    nameEn: 'Telluric Dive',
    keyFr: 'Bas + Q / U en l’air',
    keyEn: 'Down + Q / U in Air',
    descFr: 'Écrase le sol avec une onde de choc invincible qui brise les dalles fissurées.',
    descEn: 'Slams downward with invulnerable shockwaves that shatter cracked floors.',
  },
  spellHowl: {
    nameFr: 'Hurlement du Lion',
    nameEn: 'Roar of the Atlas Lion',
    keyFr: 'Haut + Q / U',
    keyEn: 'Up + Q / U',
    descFr: 'Libère la fureur d’Asad vers le ciel en une rafale d’or et d’éclairs.',
    descEn: 'Unleashes Asad’s golden fury upward in a devastating arc.',
  },
  nailArt: {
    nameFr: 'Taille Tourbillon',
    nameEn: 'Cyclone Crescent',
    keyFr: 'Maintenir Attaque 0.7s',
    keyEn: 'Hold Attack 0.7s',
    descFr: 'Charge la lame de Ziad pour libérer une grande entaille rotative.',
    descEn: 'Charge Ziad’s curved blade to unleash a sweeping 360° crescent strike.',
  },
  lionWhistle: {
    nameFr: 'Ancien Sifflet — Lion Invoqué',
    nameEn: 'Ancient Whistle — Summoned Lion',
    keyFr: 'Touche V',
    keyEn: 'V Key',
    descFr: 'Invoque le Lion de l’Atlas qui charge sur le champ de bataille et frappe ennemis et boss.',
    descEn: 'Summons the Atlas Lion to charge across the battlefield, striking enemies and bosses.',
  },
};

export const SHOP_ITEMS: ShopItemDef[] = [
  {
    id: 'shop_boussole',
    kind: 'charm',
    charmId: 'boussole',
    price: 85,
    nameFr: 'Boussole du Voyageur',
    nameEn: 'Wayfarer’s Compass',
    descFr: 'Indispensable pour localiser Ziad sur la carte des 3 Actes.',
    descEn: 'Essential to track Ziad’s live location across all 3 Acts.',
    flagKey: 'bought_boussole',
    stageRequired: 1,
  },
  {
    id: 'shop_lame_longue',
    kind: 'charm',
    charmId: 'lame_longue',
    price: 150,
    nameFr: 'Lame de Fès',
    nameEn: 'Longblade of Fez',
    descFr: 'Allonge la portée du sabre pour frapper et pogo plus sûrement.',
    descEn: 'Extends blade reach for safer strikes and pogo bounces.',
    flagKey: 'bought_lame_longue',
    stageRequired: 1,
  },
  {
    id: 'shop_gazelle',
    kind: 'charm',
    charmId: 'gazelle',
    price: 120,
    nameFr: 'Pas de la Gazelle',
    nameEn: 'Gazelle Stride',
    descFr: 'Course véloce et sprint accru.',
    descEn: 'Swift movement and faster sprint momentum.',
    flagKey: 'bought_gazelle',
    stageRequired: 1,
  },
  {
    id: 'shop_notch_1',
    kind: 'notch',
    price: 140,
    nameFr: 'Emplacement de Charme',
    nameEn: 'Charm Notch',
    descFr: 'Ajoute +1 emplacement de Charme à Ziad.',
    descEn: 'Grants +1 Charm Notch capacity.',
    flagKey: 'bought_notch_1',
    stageRequired: 1,
  },
  {
    id: 'shop_mask_shard_shop',
    kind: 'mask_shard',
    price: 170,
    nameFr: 'Éclat de Masque Ancien',
    nameEn: 'Ancient Mask Shard',
    descFr: '4 éclats augmentent définitivement la vie maximale de Ziad.',
    descEn: 'Collect 4 shards to permanently gain +1 Max Mask.',
    flagKey: 'bought_mask_shard_1',
    stageRequired: 1,
  },
  {
    id: 'shop_vessel_shop',
    kind: 'soul_vessel',
    price: 200,
    nameFr: 'Fiole d’Âme Cisélée',
    nameEn: 'Engraved Soul Vessel',
    descFr: 'Augmente durablement la jauge d’Âme maximale (+33).',
    descEn: 'Permanently expands maximum Soul capacity (+33).',
    flagKey: 'bought_vessel_1',
    stageRequired: 1,
  },
  {
    id: 'shop_focus_rapide',
    kind: 'charm',
    charmId: 'focus_rapide',
    price: 260,
    nameFr: 'Infusion de Menthe',
    nameEn: 'Swift Mint Focus',
    descFr: 'Soin deux fois plus rapide en combat intense.',
    descEn: 'Heal twice as fast during intense boss battles.',
    flagKey: 'bought_focus_rapide',
    stageRequired: 2,
  },
  {
    id: 'shop_notch_2',
    kind: 'notch',
    price: 290,
    nameFr: 'Emplacement Royal',
    nameEn: 'Royal Charm Notch',
    descFr: 'Ajoute +1 emplacement de Charme supplémentaire.',
    descEn: 'Grants +1 additional Charm Notch.',
    flagKey: 'bought_notch_2',
    stageRequired: 2,
  },
];

const ACT1_BOSSES: BossId[] = [
  'gardien_rebond',
  'collecteur_impots',
  'juge',
  'maire',
  'banquier',
  'general',
  'bourreau_fer',
  'tempete_sommets',
  'ministre',
  'gouverneur_cramoisi',
];

const ACT2_BOSSES: BossId[] = [
  'diplomate',
  'surveillant',
  'grand_censeur',
  'espion',
  'capitaine_jardins',
  'inquisiteur',
  'pretre',
  'aristocrate',
  'corrupteur',
  'seigneur_guerre',
  'maire_souverain',
  'faux_president',
];

const ACT3_BOSSES: BossId[] = ['president_algerien', 'president_tunisien', 'president_libyen'];

export const QUESTS: QuestDef[] = [
  {
    id: 'q_act1',
    titleFr: 'Acte I — L’Ascension du Maroc',
    titleEn: 'Act I — The Moroccan Ascension',
    giverFr: 'Révolte de la Médina',
    giverEn: 'Medina Uprising',
    descFr: 'Affrontez les autorités du Maroc à travers 9 zones et terrassez le Gouverneur cramoisi dans sa forteresse.',
    descEn: 'Confront the authorities across 9 zones and defeat the Crimson Governor in his fortress.',
    isComplete: (s) => s.defeatedBosses.includes('gouverneur_cramoisi'),
    progressText: (s, lang) => {
      const n = ACT1_BOSSES.filter((b) => s.defeatedBosses.includes(b)).length;
      return lang === 'fr' ? `${n}/10 Boss vaincus` : `${n}/10 Bosses`;
    },
  },
  {
    id: 'q_act2',
    titleFr: 'Acte II — Le Cœur du Faux Président',
    titleEn: 'Act II — Heart of Le Faux Président',
    giverFr: 'Résistance de la Capitale',
    giverEn: 'Capital Resistance',
    descFr: 'Infiltrez la Capitale Administrative, les Souterrains et le Palais Royal jusqu’au Faux Président.',
    descEn: 'Infiltrate the Administrative Capital, Undergrounds, and Royal Palace to topple Le Faux Président.',
    isComplete: (s) => s.defeatedBosses.includes('faux_president'),
    progressText: (s, lang) => {
      const n = ACT2_BOSSES.filter((b) => s.defeatedBosses.includes(b)).length;
      return lang === 'fr' ? `${n}/12 Boss vaincus` : `${n}/12 Bosses`;
    },
  },
  {
    id: 'q_act3',
    titleFr: 'Acte III — Les Terres Voisines du Maghreb',
    titleEn: 'Act III — Neighboring Lands of the Maghreb',
    giverFr: 'Serment du Maghreb',
    giverEn: 'Oath of the Maghreb',
    descFr: 'Traversez l’Algérie, la Tunisie et la Libye pour vaincre les trois souverains frontaliers.',
    descEn: 'Cross Algeria, Tunisia, and Libya to vanquish the three regional sovereigns.',
    isComplete: (s) => ACT3_BOSSES.every((b) => s.defeatedBosses.includes(b)),
    progressText: (s, lang) => {
      const n = ACT3_BOSSES.filter((b) => s.defeatedBosses.includes(b)).length;
      return lang === 'fr' ? `${n}/3 Frontières` : `${n}/3 Borders`;
    },
  },
  {
    id: 'q_glory',
    titleFr: 'Défi Final — Le Chemin vers la Gloire',
    titleEn: 'Final Trial — Road to Glory',
    giverFr: 'La Silhouette Voilée',
    giverEn: 'The Veiled Figure',
    descFr: 'Triomphez du parcours extrême de l’épreuve finale et terrassez L’Ombre éternelle.',
    descEn: 'Conquer the extreme platforming gauntlet and defeat The Eternal Shadow.',
    isComplete: (s) => s.defeatedBosses.includes('ombre_eternelle'),
    progressText: (s, lang) =>
      s.defeatedBosses.includes('ombre_eternelle')
        ? lang === 'fr'
          ? 'Accompli'
          : 'Completed'
        : lang === 'fr'
          ? 'Épreuve Finale'
          : 'Final Trial',
  },
  {
    id: 'q_masks',
    titleFr: 'Les Éclats du Citoyen',
    titleEn: 'Shards of the Citizen',
    giverFr: 'Le Marchand Ambulant',
    giverEn: 'The Traveling Merchant',
    descFr: 'Trouvez des Éclats de Masque à travers les trois Actes pour renforcer la vitalité de Ziad.',
    descEn: 'Discover Mask Shards across all three Acts to permanently fortify Ziad.',
    isComplete: (s) => s.maxMasks >= 7,
    progressText: (s, lang) =>
      lang === 'fr' ? `${s.maxMasks} Masques (${s.maskShards}/4)` : `${s.maxMasks} Masks (${s.maskShards}/4)`,
  },
];

export const LORE_TABLETS: Record<string, LoreEntryDef> = {
  tablet_medina_1: {
    id: 'tablet_medina_1',
    titleFr: 'Stèle des Lanternes & du Cheval',
    titleEn: 'Tablet of Lanterns & Steed',
    textFr:
      '« Frappe vers le bas en plein saut sur les lanternes de cuivre pour rebondir dans les airs. Appelle ton Cheval Arabe avec [C] pour galoper à travers les quartiers. »',
    textEn:
      '"Strike downward in mid-air upon brass lanterns to pogo skyward. Call your Arabian Horse with [C] to gallop swiftly through the districts."',
  },
  tablet_medina_2: {
    id: 'tablet_medina_2',
    titleFr: 'Édit du Gouverneur cramoisi',
    titleEn: 'Decree of the Crimson Governor',
    textFr:
      '« Des impôts jusqu’aux frontières militaires, nul citoyen ne gravira les sommets sans payer le tribut du Gouverneur cramoisi. »',
    textEn:
      '"From the tax halls to the military border, no citizen shall ascend the peaks without answering to the Crimson Governor."',
  },
  tablet_atlas_1: {
    id: 'tablet_atlas_1',
    titleFr: 'Serment du Lion de l’Atlas',
    titleEn: 'Oath of the Atlas Lion',
    textFr:
      '« Quand résonne l’Ancien Sifflet [V], le Lion de l’Atlas surgit du sable et déchire les rangs ennemis aux côtés de Ziad. »',
    textEn:
      '"When the Ancient Whistle [V] sounds, the Atlas Lion charges from the sands to tear through enemy ranks beside Ziad."',
  },
  tablet_palace_1: {
    id: 'tablet_palace_1',
    titleFr: 'Archives du Trône Usurpé',
    titleEn: 'Archives of the Usurped Throne',
    textFr:
      '« Au-delà du Faux Président s’étendent les Terres Voisines et le Chemin vers la Gloire, où L’Ombre éternelle attend celui qui aura libéré le Maghreb. »',
    textEn:
      '"Beyond Le Faux Président stretch the Neighboring Lands and Road to Glory, where The Eternal Shadow awaits the liberator of the Maghreb."',
  },
};

const ENEMY_BESTIARY: BestiaryDef[] = [
  {
    id: 'guard',
    nameFr: 'Garde de la Médina',
    nameEn: 'Medina Watchguard',
    regionFr: 'Acte I · Quartiers du Maroc',
    regionEn: 'Act I · Moroccan Districts',
    hp: 32,
    loreFr: 'Soldat enchaîné au couvre-feu éternel. Patrouille avec un cimeterre rouillé.',
    loreEn: 'Soldier bound to the endless curfew. Patrols corridors with a rusted scimitar.',
  },
  {
    id: 'lantern_fly',
    nameFr: 'Phalène de Cuivre',
    nameEn: 'Brass Lantern-Moth',
    regionFr: 'Acte I & II',
    regionEn: 'Act I & II',
    hp: 20,
    loreFr: 'Esprit ailé né de la suie des lanternes éteintes. Plane et fonce sur les intrus.',
    loreEn: 'Winged spirit born from lantern soot. Hovers and darts toward intruders.',
  },
  {
    id: 'scorpion',
    nameFr: 'Scorpion de Quartz',
    nameEn: 'Quartz Scorpion',
    regionFr: 'Acte I & III · Cimes & Déserts',
    regionEn: 'Act I & III · Peaks & Deserts',
    hp: 45,
    loreFr: 'Carapace minérale d’ambre. Charge férocement dès qu’il repère un voyageur.',
    loreEn: 'Armored in amber crystal. Charges fiercely when spotting a traveler.',
  },
  {
    id: 'vulture',
    nameFr: 'Faucon du Sirocco',
    nameEn: 'Sirocco Falcon',
    regionFr: 'Acte I & III · Frontières & Déserts',
    regionEn: 'Act I & III · Borders & Deserts',
    hp: 36,
    loreFr: 'Rapace des canyons rouges qui plonge en piqué puis remonte dans les courants chauds.',
    loreEn: 'Red canyon raptor that dives swiftly before riding thermal currents upward.',
  },
  {
    id: 'zellige_wraith',
    nameFr: 'Spectre de Zellige',
    nameEn: 'Zellige Wraith',
    regionFr: 'Acte II · Capitale & Palais',
    regionEn: 'Act II · Capital & Palace',
    hp: 58,
    loreFr: 'Ombre tissée de mosaïques brisées. Téléporte et tire des éclats d’azur.',
    loreEn: 'Shade woven from shattered mosaic glass. Blinks and fires azure shards.',
  },
  {
    id: 'gold_sentinel',
    nameFr: 'Sentinelle Dorée',
    nameEn: 'Gilded Sentinel',
    regionFr: 'Acte II & III · Palais & Gloire',
    regionEn: 'Act II & III · Palace & Glory',
    hp: 75,
    loreFr: 'Automate royal forgé pour le Faux Président. Frappe avec une lourde hallebarde.',
    loreEn: 'Royal automaton forged for Le Faux Président. Cleaves with a heavy halberd.',
  },
];

export const BESTIARY: BestiaryDef[] = [
  ...ENEMY_BESTIARY,
  ...(Object.keys(BOSS_CONFIGS) as BossId[]).map((id) => {
    const b = BOSS_CONFIGS[id];
    return {
      id: b.id,
      nameFr: b.nameFr,
      nameEn: b.nameEn,
      regionFr: b.regionFr,
      regionEn: b.regionEn,
      hp: b.hp,
      loreFr: b.loreFr,
      loreEn: b.loreEn,
      isBoss: true,
    };
  }),
];

export function createDefaultSave(slotId: number): SaveData {
  return {
    slotId,
    exists: true,
    updatedAt: Date.now(),
    playTimeSeconds: 0,
    currentRoom: 'act1_z1',
    benchRoom: 'act1_z1',
    benchX: 200,
    benchY: 566,
    masks: 5,
    maxMasks: 5,
    maskShards: 0,
    soul: 66,
    maxSoul: 99,
    soulVessels: 0,
    dirhams: 50,
    nailLevel: 1,
    charmNotches: 3,
    unlockedAbilities: ['horseMount'],
    ownedCharms: [],
    equippedCharms: [],
    discoveredRooms: ['act1_z1'],
    unlockedFastTravel: ['act1_z1'],
    defeatedBosses: [],
    collectedPickups: [],
    flags: {},
    killsByType: {},
    shade: null,
    endingsUnlocked: [],
  };
}

export function computeCompletionPercent(save: SaveData): number {
  let pts = 0;
  pts += save.defeatedBosses.length * 2; // 26 * 2 = 52
  pts += save.unlockedAbilities.length * 2; // 10 * 2 = 20
  pts += save.ownedCharms.length * 1.5; // 10 * 1.5 = 15
  pts += Math.min(20, save.discoveredRooms.length) * 0.5; // 10
  pts += (save.nailLevel - 1) * 1.5; // 4.5
  return Math.min(112, Math.round(pts));
}

export function formatPlayTime(sec: number): string {
  const hrs = Math.floor(sec / 3600);
  const mins = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (hrs > 0) return `${hrs}h ${String(mins).padStart(2, '0')}m`;
  return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function t(lang: Lang, fr: string, en: string): string {
  return lang === 'fr' ? fr : en;
}
