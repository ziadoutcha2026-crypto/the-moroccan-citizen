import { BookOpen, Coins, Map, Pause, Volume2, VolumeX } from 'lucide-react';
import React from 'react';
import { BOSS_PORTRAITS, PORTRAITS, REGION_META, t } from '../game/data/loreAndItems';
import { LiveBoss } from '../game/engine/engineTypes';
import { formatGamepadButton, GamepadConfig } from '../game/input/gamepadManager';
import { InteractiveDef, Lang, RegionId, SaveData } from '../game/types';
import { CompassStarEmblem, FantasyCornerFiligree, HealthMaskIcon, SoulVesselOrb } from './FantasyArt';

interface GameHUDProps {
  lang: Lang;
  save: SaveData;
  bonusMasks: number;
  ridingHorse: boolean;
  lionCooldown: number;
  currentRegion: RegionId;
  roomName: string;
  regionBannerTimer: number;
  boss: LiveBoss | null;
  nearInteractive: InteractiveDef | null;
  toast: { text: string; accent: string } | null;
  muted: boolean;
  activeInputDevice: 'keyboard' | 'gamepad';
  gamepadConfig: GamepadConfig;
  onToggleMute: () => void;
  onOpenTab: (tab: 'map' | 'charms' | 'quests' | 'settings') => void;
  onTriggerInteract: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  lang,
  save,
  bonusMasks,
  ridingHorse,
  lionCooldown,
  currentRegion,
  roomName,
  regionBannerTimer,
  boss,
  nearInteractive,
  toast,
  muted,
  activeInputDevice,
  gamepadConfig,
  onToggleMute,
  onOpenTab,
  onTriggerInteract,
}) => {
  const canHeal = save.soul >= 33 && save.masks < save.maxMasks;
  const reg = REGION_META[currentRegion];
  const hasLion = save.unlockedAbilities.includes('lionWhistle');
  const isPad = activeInputDevice === 'gamepad';
  const b = gamepadConfig.bindings;
  const horseGlyph = isPad ? formatGamepadButton(b.horse, lang) : 'C';
  const lionGlyph = isPad ? formatGamepadButton(b.lion, lang) : 'V';
  const mapGlyph = isPad ? formatGamepadButton(b.map, lang) : 'M';
  const journalGlyph = isPad ? formatGamepadButton(b.journal, lang) : 'I';
  const interactGlyph = isPad ? formatGamepadButton(b.interact, lang) : 'E';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
      {/* Top Bar: Hollow Knight-style Soul Vessel + Carved Masks + Ziad Emblem */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          {/* Ziad Portrait Medallion + Soul Vessel */}
          <div className="relative flex items-center">
            <img
              src={PORTRAITS.ziad}
              alt="Ziad"
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover object-top border-2 border-amber-500/80 shadow-lg -mr-3 z-10 bg-slate-950"
            />
            <SoulVesselOrb soul={save.soul} maxSoul={save.maxSoul} canHeal={canHeal} />
          </div>

          <div className="pt-1">
            <div className="flex items-center gap-1">
              {Array.from({ length: save.maxMasks }).map((_, idx) => (
                <HealthMaskIcon key={idx} filled={idx < save.masks} />
              ))}
              {Array.from({ length: bonusMasks }).map((_, idx) => (
                <HealthMaskIcon key={`b_${idx}`} filled golden />
              ))}
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-200 drop-shadow">
              <span className="flex items-center gap-1.5 font-mono-num font-semibold text-amber-300">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {save.dirhams} Dhs
              </span>
              <CompassStarEmblem className="w-4 h-4" />
              <span className="font-display text-xs tracking-wide text-slate-200 truncate max-w-[260px]">
                {roomName}
              </span>
              {save.unlockedAbilities.includes('horseMount') && (
                <span className={`inline-flex items-center gap-1 font-mono-num text-[11px] px-1.5 py-0.5 rounded border ${ridingHorse ? 'bg-sky-500/25 border-sky-400 text-sky-200' : 'bg-slate-900/75 border-slate-700 text-slate-300'}`}>
                  <img src={PORTRAITS.burak} alt="" className="w-3.5 h-3.5 rounded-full object-cover object-top" />
                  [{horseGlyph}] {t(lang, 'Cheval', 'Horse')}
                </span>
              )}
              {hasLion && (
                <span className={`inline-flex items-center gap-1 font-mono-num text-[11px] px-1.5 py-0.5 rounded border ${lionCooldown <= 0 ? 'bg-amber-500/25 border-amber-400 text-amber-200' : 'bg-slate-900/75 border-slate-700 text-slate-400'}`}>
                  <img src={PORTRAITS.asad} alt="" className="w-3.5 h-3.5 rounded-full object-cover object-top" />
                  [{lionGlyph}] {lionCooldown <= 0 ? t(lang, 'Lion Prêt', 'Lion Ready') : `${lionCooldown.toFixed(1)}s`}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Top-Right Carved Menu Actions */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={() => onOpenTab('map')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-100 bg-[#0b101d]/90 hover:bg-slate-800 border border-amber-500/40 rounded transition-colors cursor-pointer whitespace-nowrap shadow-lg"
          >
            <Map className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">{t(lang, 'Carte', 'Map')}</span>
            <span className="text-amber-300/75 font-mono-num">[{mapGlyph}]</span>
          </button>
          <button
            onClick={() => onOpenTab('charms')}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-amber-100 bg-[#0b101d]/90 hover:bg-slate-800 border border-amber-500/40 rounded transition-colors cursor-pointer whitespace-nowrap shadow-lg"
          >
            <BookOpen className="w-3.5 h-3.5 text-teal-300" />
            <span className="hidden sm:inline">{t(lang, 'Carnet', 'Journal')}</span>
            <span className="text-amber-300/75 font-mono-num">[{journalGlyph}]</span>
          </button>
          <button
            onClick={onToggleMute}
            aria-label="Toggle audio"
            className="p-2 text-amber-100 bg-[#0b101d]/90 hover:bg-slate-800 border border-amber-500/40 rounded transition-colors cursor-pointer shadow-lg"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onOpenTab('settings')}
            aria-label="Pause"
            className="p-2 text-amber-100 bg-[#0b101d]/90 hover:bg-slate-800 border border-amber-500/40 rounded transition-colors cursor-pointer shadow-lg"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Banners */}
      <div className="flex flex-col items-center justify-center gap-3">
        {regionBannerTimer > 0 && (
          <div className="text-center px-12 py-4 bg-gradient-to-r from-transparent via-[#070a12]/92 to-transparent border-y border-amber-400/45 shadow-2xl">
            <div className="font-display text-2xl sm:text-4xl font-bold text-amber-100 tracking-wider">
              {lang === 'fr' ? reg.nameFr : reg.nameEn}
            </div>
            <div className="mt-1.5 text-xs tracking-[0.22em] text-amber-300/85">
              {lang === 'fr' ? reg.subFr : reg.subEn}
            </div>
          </div>
        )}

        {toast && (
          <div
            className="relative px-6 py-2.5 rounded bg-[#0a0f1d]/95 border border-amber-400/60 text-sm font-medium shadow-2xl"
            style={{ color: toast.accent }}
          >
            {toast.text}
          </div>
        )}
      </div>

      {/* Bottom Row: Interaction Prompt & Boss Frame */}
      <div className="flex flex-col items-center gap-3">
        {nearInteractive && (
          <button
            onClick={onTriggerInteract}
            className="pointer-events-auto relative px-5 py-2.5 rounded bg-[#0a0f1d]/95 hover:bg-slate-900 border border-amber-400/70 text-xs sm:text-sm text-amber-100 shadow-2xl transition-colors cursor-pointer"
          >
            <span className="font-mono-num font-bold text-amber-300 mr-2">[{interactGlyph}]</span>
            {lang === 'fr' ? nearInteractive.labelFr : nearInteractive.labelEn}
          </button>
        )}

        {boss && boss.active && !boss.defeated && (
          <div className="relative w-full max-w-2xl bg-[#090d19]/92 border border-amber-500/55 rounded-lg px-5 py-3.5 shadow-2xl flex items-center gap-4">
            <FantasyCornerFiligree />
            {BOSS_PORTRAITS[boss.id] && (
              <img
                src={BOSS_PORTRAITS[boss.id]}
                alt={boss.nameEn}
                referrerPolicy="no-referrer"
                className="w-16 h-20 rounded-md object-cover object-top border-2 border-amber-400/75 shrink-0 shadow-lg bg-slate-950"
              />
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-display text-base font-bold text-amber-100 truncate">
                  {lang === 'fr' ? boss.nameFr : boss.nameEn}
                </span>
                <span className="font-mono-num text-amber-200/80">
                  Phase {boss.phase} · {Math.max(0, Math.round(boss.hp))}/{boss.maxHp}
                </span>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-sm overflow-hidden border border-amber-500/40 p-0.5">
                <div
                  className="h-full transition-all duration-100 rounded-xs"
                  style={{
                    width: `${Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100))}%`,
                    background:
                      boss.phase === 3
                        ? 'linear-gradient(90deg, #9333ea, #fbbf24)'
                        : boss.phase === 2
                          ? 'linear-gradient(90deg, #be123c, #fb7185)'
                          : 'linear-gradient(90deg, #b45309, #fbbf24)',
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
