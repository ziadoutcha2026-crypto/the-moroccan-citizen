import { Check, Compass, Gamepad2, RotateCcw, Shield, Skull, Sword, X } from 'lucide-react';
import React from 'react';
import {
  ABILITY_INFO,
  BESTIARY,
  BOSS_PORTRAITS,
  CHARMS,
  computeCompletionPercent,
  formatPlayTime,
  PORTRAITS,
  QUESTS,
  REGION_META,
  t,
} from '../game/data/loreAndItems';
import { WORLD_ROOMS } from '../game/data/worldRooms';
import {
  formatGamepadButton,
  GamepadAction,
  GamepadConfig,
  HOLLOW_KNIGHT_BINDINGS,
  SILKSONG_BINDINGS,
} from '../game/input/gamepadManager';
import { AbilityId, CharmId, Lang, SaveData } from '../game/types';
import { CharmMedallion, FantasyCornerFiligree } from './FantasyArt';

export type JournalTab = 'map' | 'charms' | 'quests' | 'bestiary' | 'settings';

interface JournalModalProps {
  lang: Lang;
  tab: JournalTab;
  setTab: (t: JournalTab) => void;
  isBenchMode: boolean;
  save: SaveData;
  onToggleCharm: (id: CharmId) => void;
  onClose: () => void;
  onToggleLang: () => void;
  volume: number;
  onVolumeChange: (v: number) => void;
  onReturnTitle: () => void;
  gamepadConnected: boolean;
  gamepadConfig: GamepadConfig;
  onChangeGamepadConfig: (cfg: GamepadConfig) => void;
  rebindingAction: GamepadAction | null;
  onStartRebind: (action: GamepadAction | null) => void;
}

export const JournalModal: React.FC<JournalModalProps> = ({
  lang,
  tab,
  setTab,
  isBenchMode,
  save,
  onToggleCharm,
  onClose,
  onToggleLang,
  volume,
  onVolumeChange,
  onReturnTitle,
  gamepadConnected,
  gamepadConfig,
  onChangeGamepadConfig,
  rebindingAction,
  onStartRebind,
}) => {
  const usedNotches = save.equippedCharms.reduce((acc, id) => acc + CHARMS[id].cost, 0);
  const hasCompass = save.equippedCharms.includes('boussole');

  const actionRows: Array<{ action: GamepadAction; fr: string; en: string }> = [
    { action: 'jump', fr: 'Sauter / Double Saut', en: 'Jump / Double Jump' },
    { action: 'attack', fr: 'Sabre / Pogo', en: 'Slash / Pogo' },
    { action: 'dash', fr: 'Dash / Sprint (Swift Step)', en: 'Dash / Sprint (Swift Step)' },
    { action: 'spell', fr: 'Sorts (Vague / Hurlement / Plongeon)', en: 'Spells (Wave / Howl / Dive)' },
    { action: 'heal', fr: 'Soin / Bind (Âme)', en: 'Focus Heal / Bind' },
    { action: 'horse', fr: 'Cheval Arabe', en: 'Arabian Horse' },
    { action: 'lion', fr: 'Sifflet du Lion', en: 'Lion Whistle' },
    { action: 'interact', fr: 'Interagir / Banc / Parler', en: 'Interact / Bench / Talk' },
    { action: 'map', fr: 'Carte rapide', en: 'Quick Map' },
    { action: 'journal', fr: 'Carnet / Charmes', en: 'Journal / Charms' },
    { action: 'pause', fr: 'Menu Pause', en: 'Pause Menu' },
  ];

  return (
    <div className="fixed inset-0 z-40 bg-[#05070d]/88 backdrop-blur-md flex items-center justify-center p-4 sm:p-6">
      <div className="relative w-full max-w-5xl h-[86vh] bg-[#090d19] border border-amber-500/45 rounded-lg shadow-2xl flex flex-col overflow-hidden">
        <FantasyCornerFiligree />

        {/* Header + Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-7 py-4 border-b border-amber-500/20 bg-slate-950/60">
          <div className="flex items-center gap-3.5">
            <img
              src={PORTRAITS.ziad}
              alt="Ziad"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-full object-cover object-top border border-amber-400/70 bg-slate-950"
            />
            <div>
              <h2 className="font-display text-xl font-bold text-amber-100">
                {isBenchMode
                  ? t(lang, 'Banc de Repos — Préparation', 'Resting Bench — Preparation')
                  : t(lang, 'Carnet du Citoyen', 'Citizen’s Journal')}
              </h2>
              <span className="font-mono-num text-xs text-amber-300/80">
                {computeCompletionPercent(save)}% · {formatPlayTime(save.playTimeSeconds)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {(['map', 'charms', 'quests', 'bestiary', 'settings'] as JournalTab[]).map((id) => {
              const label =
                id === 'map'
                  ? t(lang, 'Carte', 'Map')
                  : id === 'charms'
                    ? t(lang, 'Charmes & Arts', 'Charms & Arts')
                    : id === 'quests'
                      ? t(lang, 'Quêtes', 'Quests')
                      : id === 'bestiary'
                        ? t(lang, 'Bestiaire', 'Bestiary')
                        : t(lang, 'Options', 'Options');
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                    tab === id
                      ? 'bg-amber-500/20 text-amber-100 border border-amber-400/60'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
                  }`}
                >
                  {label}
                </button>
              );
            })}
            <button
              onClick={onClose}
              className="ml-2 p-1.5 text-slate-400 hover:text-white bg-slate-900 rounded border border-slate-700 cursor-pointer"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-6">
          {tab === 'map' && (
            <div className="h-full flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <div>
                  {t(
                    lang,
                    `Salles découvertes : ${save.discoveredRooms.length}/${Object.keys(WORLD_ROOMS).length}`,
                    `Rooms discovered: ${save.discoveredRooms.length}/${Object.keys(WORLD_ROOMS).length}`
                  )}
                  {!hasCompass && (
                    <span className="ml-3 text-amber-300/80">
                      {t(
                        lang,
                        '(Équipez la Boussole du Voyageur pour voir la position exacte de Ziad)',
                        '(Equip Wayfarer’s Compass to reveal Ziad’s live pin)'
                      )}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 text-xs flex-wrap">
                  <span className="text-amber-400">■ {t(lang, 'Acte I : Maroc', 'Act I: Morocco')}</span>
                  <span className="text-teal-400">■ {t(lang, 'Acte II : Capitale', 'Act II: Capital')}</span>
                  <span className="text-orange-400">■ {t(lang, 'Acte III : Maghreb', 'Act III: Maghreb')}</span>
                  <span className="text-purple-400">■ {t(lang, 'Chemin vers la Gloire', 'Road to Glory')}</span>
                </div>
              </div>

              <div className="flex-1 min-h-[380px] bg-[#050811] border border-amber-500/25 rounded-lg p-5 flex items-center justify-center overflow-auto">
                <svg viewBox="-10 -10 625 220" className="w-full max-w-4xl h-auto">
                  {Object.values(WORLD_ROOMS).map((r) => {
                    const discovered = save.discoveredRooms.includes(r.id);
                    const isCurrent = save.currentRoom === r.id;
                    const x = r.mapX * 30;
                    const y = r.mapY * 32;
                    const w = r.mapW * 30 - 3;
                    const h = r.mapH * 32 - 3;
                    const regColor = REGION_META[r.region].accent;

                    const hasBench = r.interactives.some((i) => i.kind === 'bench');
                    const hasHorse = r.interactives.some((i) => i.kind === 'fast_travel');
                    const bossAlive = r.interactives.some(
                      (i) => i.kind === 'boss_trigger' && i.bossId && !save.defeatedBosses.includes(i.bossId)
                    );

                    return (
                      <g key={r.id}>
                        <rect
                          x={x}
                          y={y}
                          width={w}
                          height={h}
                          rx={3}
                          fill={discovered ? `${regColor}38` : '#0d1322'}
                          stroke={isCurrent ? '#ffffff' : discovered ? regColor : '#1e293b'}
                          strokeWidth={isCurrent ? 2 : 1}
                          strokeDasharray={r.isSecret && !discovered ? '3 2' : undefined}
                        />
                        {discovered && hasBench && (
                          <circle cx={x + 8} cy={y + h - 7} r={2.8} fill="#fef3c7" />
                        )}
                        {discovered && hasHorse && (
                          <rect x={x + w - 11} y={y + 5} width={5} height={5} fill="#38bdf8" />
                        )}
                        {discovered && bossAlive && (
                          <circle cx={x + w / 2} cy={y + h / 2} r={4} fill="#f43f5e" />
                        )}
                        {isCurrent && hasCompass && (
                          <circle cx={x + w / 2} cy={y + h / 2} r={5.5} fill="#ffffff" stroke="#fbbf24" strokeWidth={2} />
                        )}
                        <title>{discovered ? (lang === 'fr' ? r.nameFr : r.nameEn) : '???'}</title>
                      </g>
                    );
                  })}
                </svg>
              </div>
              <div className="text-xs text-slate-400 flex flex-wrap gap-5">
                <span>● {t(lang, 'Point crème : Banc', 'Cream dot: Bench')}</span>
                <span>■ {t(lang, 'Carré bleu : Relais du Cheval Arabe', 'Blue square: Arabian Horse Fast Travel')}</span>
                <span>● {t(lang, 'Point rouge : Boss actif', 'Red dot: Active Boss')}</span>
              </div>
            </div>
          )}

          {tab === 'charms' && (
            <div className="space-y-8">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="font-display text-lg font-semibold text-amber-100">
                      {t(lang, 'Charmes du Maghreb', 'Charms of the Maghreb')}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {isBenchMode
                        ? t(
                            lang,
                            'Cliquez sur un charme possédé pour l’équiper ou le retirer.',
                            'Click any owned charm to equip or unequip while resting.'
                          )
                        : t(
                            lang,
                            'Reposez-vous sur un Banc pour modifier vos Charmes équipés.',
                            'Rest at any Bench to swap equipped Charms.'
                          )}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 font-mono-num text-sm text-amber-300">
                    <span>{t(lang, 'Emplacements', 'Notches')}:</span>
                    <div className="flex items-center gap-1 ml-1">
                      {Array.from({ length: save.charmNotches }).map((_, idx) => (
                        <span
                          key={idx}
                          className={`w-3 h-3 rounded-full border ${
                            idx < usedNotches
                              ? 'bg-amber-400 border-amber-200'
                              : 'bg-slate-900 border-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(Object.keys(CHARMS) as CharmId[]).map((id) => {
                    const ch = CHARMS[id];
                    const owned = save.ownedCharms.includes(id);
                    const equipped = save.equippedCharms.includes(id);
                    return (
                      <button
                        key={id}
                        disabled={!owned || !isBenchMode}
                        onClick={() => owned && isBenchMode && onToggleCharm(id)}
                        className={`text-left p-3.5 rounded-md border transition-all flex items-center justify-between gap-3 ${
                          equipped
                            ? 'bg-amber-500/15 border-amber-400/75 shadow-[0_0_16px_rgba(251,191,36,0.12)]'
                            : owned
                              ? 'bg-slate-900/75 border-slate-700/75 hover:border-amber-500/45'
                              : 'bg-slate-950/50 border-slate-800/60 opacity-45'
                        } ${owned && isBenchMode ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <CharmMedallion charmId={id} owned={owned} equipped={equipped} />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-display text-sm font-semibold text-slate-100 truncate">
                                {owned ? (lang === 'fr' ? ch.nameFr : ch.nameEn) : '???'}
                              </span>
                              {equipped && <Check className="w-4 h-4 text-amber-300 shrink-0" />}
                            </div>
                            <p className="mt-1 text-xs text-slate-400">
                              {owned
                                ? lang === 'fr'
                                  ? ch.descFr
                                  : ch.descEn
                                : t(lang, 'À découvrir en exploration ou chez Tarik.', 'Discover in the world or at Tarik’s stall.')}
                            </p>
                          </div>
                        </div>
                        <span className="font-mono-num text-xs text-amber-300 shrink-0">
                          {ch.cost} {t(lang, 'enc.', 'cost')}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="font-display text-lg font-semibold text-amber-100 mb-3">
                  {t(lang, 'Techniques, Sorts & Équipement', 'Abilities, Spells & Gear')}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                  <div className="p-3.5 rounded bg-slate-900/80 border border-amber-500/25">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Sword className="w-3.5 h-3.5 text-amber-300" />
                      {t(lang, 'Sabre de Ziad', 'Ziad’s Saber')}
                    </div>
                    <div className="mt-1 font-display text-base font-bold text-amber-200">
                      {t(lang, `Niveau ${save.nailLevel}`, `Level ${save.nailLevel}`)} ({10 + (save.nailLevel - 1) * 6} DMG)
                    </div>
                  </div>
                  <div className="p-3.5 rounded bg-slate-900/80 border border-amber-500/25">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Shield className="w-3.5 h-3.5 text-slate-200" />
                      {t(lang, 'Masques & Éclats', 'Masks & Shards')}
                    </div>
                    <div className="mt-1 font-display text-base font-bold text-slate-100">
                      {save.maxMasks} {t(lang, 'Masques', 'Masks')} ({save.maskShards}/4)
                    </div>
                  </div>
                  <div className="p-3.5 rounded bg-slate-900/80 border border-amber-500/25">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <Compass className="w-3.5 h-3.5 text-teal-300" />
                      {t(lang, 'Boss Vaincus', 'Bosses Defeated')}
                    </div>
                    <div className="mt-1 font-display text-base font-bold text-teal-300">
                      {save.defeatedBosses.length} / 26
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {(Object.keys(ABILITY_INFO) as AbilityId[]).map((ab) => {
                    const info = ABILITY_INFO[ab];
                    const unlocked = save.unlockedAbilities.includes(ab);
                    return (
                      <div
                        key={ab}
                        className={`p-3.5 rounded border ${
                          unlocked ? 'bg-slate-900/80 border-teal-500/45' : 'bg-slate-950/40 border-slate-800/50 opacity-45'
                        }`}
                      >
                        <div className="flex items-center justify-between text-sm font-medium text-slate-100">
                          <span className="font-display">{unlocked ? (lang === 'fr' ? info.nameFr : info.nameEn) : '???'}</span>
                          <span className="font-mono-num text-xs text-teal-300">
                            {unlocked ? (lang === 'fr' ? info.keyFr : info.keyEn) : t(lang, 'Verrouillé', 'Locked')}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-slate-400">
                          {unlocked ? (lang === 'fr' ? info.descFr : info.descEn) : t(lang, 'Explorez le Maghreb pour débloquer.', 'Explore the regions to unlock.')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'quests' && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-semibold text-amber-100">
                {t(lang, 'Chroniques & Quêtes', 'Chronicles & Quests')}
              </h3>
              {QUESTS.map((q) => {
                const done = q.isComplete(save);
                return (
                  <div
                    key={q.id}
                    className={`p-4 rounded-md border ${
                      done ? 'bg-emerald-950/25 border-emerald-500/40' : 'bg-slate-900/75 border-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-display text-base font-semibold text-slate-100">
                        {lang === 'fr' ? q.titleFr : q.titleEn}
                      </div>
                      <span className={`font-mono-num text-xs ${done ? 'text-emerald-300' : 'text-amber-300'}`}>
                        {q.progressText(save, lang)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {lang === 'fr' ? q.giverFr : q.giverEn}
                    </div>
                    <p className="mt-2 text-sm text-slate-300">{lang === 'fr' ? q.descFr : q.descEn}</p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'bestiary' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {BESTIARY.map((b) => {
                const seen = b.isBoss
                  ? save.defeatedBosses.includes(b.id as never)
                  : (save.killsByType[b.id] || 0) > 0;
                const portrait = b.isBoss ? BOSS_PORTRAITS[b.id] : undefined;
                return (
                  <div
                    key={b.id}
                    className={`p-4 rounded-md border flex items-start gap-3.5 ${
                      seen ? 'bg-slate-900/80 border-amber-500/30' : 'bg-slate-950/50 border-slate-800/50 opacity-50'
                    }`}
                  >
                    {portrait && (
                      <img
                        src={portrait}
                        alt={seen ? b.nameEn : 'Undiscovered'}
                        referrerPolicy="no-referrer"
                        className={`w-16 h-24 rounded object-cover object-top border border-amber-400/55 shrink-0 bg-slate-950 ${
                          seen ? '' : 'brightness-0 contrast-200 opacity-35'
                        }`}
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 font-display text-sm font-bold text-amber-100 truncate">
                          {b.isBoss && <Skull className="w-4 h-4 text-rose-400 shrink-0" />}
                          {seen ? (lang === 'fr' ? b.nameFr : b.nameEn) : '???'}
                        </div>
                        <span className="font-mono-num text-xs text-slate-400 shrink-0">
                          {seen ? `${b.hp} HP` : ''}
                        </span>
                      </div>
                      <div className="text-xs text-amber-300/80 mt-0.5">
                        {lang === 'fr' ? b.regionFr : b.regionEn}
                      </div>
                      <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                        {seen
                          ? lang === 'fr'
                            ? b.loreFr
                            : b.loreEn
                          : t(lang, 'Vainquez cet adversaire pour compléter le Bestiaire.', 'Defeat this foe to record it in the Bestiary.')}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'settings' && (
            <div className="max-w-3xl space-y-7">
              <div className="max-w-lg">
                <h3 className="font-display text-lg font-semibold text-amber-100 mb-3">
                  {t(lang, 'Audio & Langue', 'Audio & Language')}
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">{t(lang, 'Volume principal', 'Master Volume')}</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={volume}
                      onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                      className="w-44 accent-amber-400"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-300">{t(lang, 'Langue', 'Language')}</span>
                    <button
                      onClick={onToggleLang}
                      className="px-4 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 border border-slate-600 rounded cursor-pointer"
                    >
                      {lang === 'fr' ? 'Français (Switch to English)' : 'English (Passer en Français)'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Silksong Gamepad Controls & Remapping */}
              <div className="pt-5 border-t border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <Gamepad2 className="w-5 h-5 text-teal-300" />
                    <div>
                      <h3 className="font-display text-lg font-semibold text-amber-100">
                        {t(lang, 'Manette — Contrôles Silksong', 'Controller — Silksong Controls')}
                      </h3>
                      <p className="text-xs text-slate-400">
                        {gamepadConnected
                          ? t(lang, 'Manette connectée (Xbox / PlayStation / Switch Pro)', 'Controller connected (Xbox / PlayStation / Switch Pro)')
                          : t(lang, 'Branchez une manette et appuyez sur un bouton pour l’activer.', 'Connect a controller and press any button to activate.')}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2.5 py-1 text-[11px] font-medium rounded border ${
                      gamepadConnected
                        ? 'bg-teal-500/15 border-teal-400/50 text-teal-200'
                        : 'bg-slate-900 border-slate-700 text-slate-400'
                    }`}
                  >
                    {gamepadConnected ? t(lang, 'Connectée', 'Connected') : t(lang, 'En attente', 'Waiting')}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 mb-4">
                  <button
                    onClick={() =>
                      onChangeGamepadConfig({
                        ...gamepadConfig,
                        preset: 'silksong',
                        bindings: { ...SILKSONG_BINDINGS },
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      gamepadConfig.preset === 'silksong'
                        ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {t(lang, 'Profil Silksong (Défaut)', 'Silksong Preset (Default)')}
                  </button>
                  <button
                    onClick={() =>
                      onChangeGamepadConfig({
                        ...gamepadConfig,
                        preset: 'hollow_knight',
                        bindings: { ...HOLLOW_KNIGHT_BINDINGS },
                      })
                    }
                    className={`px-3 py-1.5 text-xs font-medium rounded border transition-colors cursor-pointer ${
                      gamepadConfig.preset === 'hollow_knight'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    {t(lang, 'Profil Hollow Knight Classique', 'Classic Hollow Knight Preset')}
                  </button>
                  <button
                    onClick={() => {
                      onStartRebind(null);
                      onChangeGamepadConfig({
                        preset: 'silksong',
                        bindings: { ...SILKSONG_BINDINGS },
                        vibration: true,
                        deadzone: 0.24,
                        upToInteract: true,
                      });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {t(lang, 'Réinitialiser', 'Reset')}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4 text-xs">
                  <button
                    onClick={() =>
                      onChangeGamepadConfig({
                        ...gamepadConfig,
                        vibration: !gamepadConfig.vibration,
                      })
                    }
                    className="flex items-center justify-between px-3.5 py-2.5 rounded bg-slate-900/80 border border-slate-700 hover:border-amber-500/40 cursor-pointer"
                  >
                    <span className="text-slate-200">{t(lang, 'Vibrations (Haptique)', 'Controller Rumble')}</span>
                    <span className={`font-mono-num font-semibold ${gamepadConfig.vibration ? 'text-teal-300' : 'text-slate-500'}`}>
                      {gamepadConfig.vibration ? t(lang, 'Activé', 'On') : t(lang, 'Désactivé', 'Off')}
                    </span>
                  </button>

                  <button
                    onClick={() =>
                      onChangeGamepadConfig({
                        ...gamepadConfig,
                        upToInteract: !gamepadConfig.upToInteract,
                      })
                    }
                    className="flex items-center justify-between px-3.5 py-2.5 rounded bg-slate-900/80 border border-slate-700 hover:border-amber-500/40 cursor-pointer"
                  >
                    <span className="text-slate-200">{t(lang, 'Stick ↑ / Haut pour Interagir', 'Up Direction to Interact')}</span>
                    <span className={`font-mono-num font-semibold ${gamepadConfig.upToInteract ? 'text-teal-300' : 'text-slate-500'}`}>
                      {gamepadConfig.upToInteract ? t(lang, 'Activé', 'On') : t(lang, 'Désactivé', 'Off')}
                    </span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 px-3.5 py-2.5 rounded bg-slate-900/80 border border-slate-700 mb-4 text-xs">
                  <span className="text-slate-200">
                    {t(lang, 'Zone morte du joystick', 'Stick Deadzone')} ({Math.round(gamepadConfig.deadzone * 100)}%)
                  </span>
                  <input
                    type="range"
                    min={0.12}
                    max={0.45}
                    step={0.02}
                    value={gamepadConfig.deadzone}
                    onChange={(e) =>
                      onChangeGamepadConfig({
                        ...gamepadConfig,
                        deadzone: parseFloat(e.target.value),
                      })
                    }
                    className="w-40 accent-teal-400"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {actionRows.map((row) => {
                    const isListening = rebindingAction === row.action;
                    return (
                      <button
                        key={row.action}
                        onClick={() => onStartRebind(isListening ? null : row.action)}
                        className={`flex items-center justify-between px-3.5 py-2 rounded border text-xs transition-colors cursor-pointer ${
                          isListening
                            ? 'bg-amber-500/20 border-amber-400 text-amber-100 animate-pulse'
                            : 'bg-slate-900/70 hover:bg-slate-800 border-slate-700/80 text-slate-200'
                        }`}
                      >
                        <span>{lang === 'fr' ? row.fr : row.en}</span>
                        <span className="font-mono-num font-semibold text-teal-300">
                          {isListening
                            ? t(lang, 'Appuyez…', 'Press btn…')
                            : formatGamepadButton(gamepadConfig.bindings[row.action], lang)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="max-w-lg pt-4 border-t border-slate-800 space-y-3">
                <button
                  onClick={onClose}
                  className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm rounded transition-colors cursor-pointer"
                >
                  {t(lang, 'Reprendre la partie', 'Resume Game')}
                </button>
                <button
                  onClick={onReturnTitle}
                  className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-medium text-sm rounded transition-colors cursor-pointer"
                >
                  {t(lang, 'Sauvegarder et quitter vers le Menu', 'Save & Return to Title')}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
