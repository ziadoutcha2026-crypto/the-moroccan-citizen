import { Gamepad2, Trash2, Volume2, VolumeX } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { computeCompletionPercent, formatPlayTime, PORTRAITS, REGION_META, t } from '../game/data/loreAndItems';
import { WORLD_ROOMS } from '../game/data/worldRooms';
import { formatGamepadButton, GamepadConfig } from '../game/input/gamepadManager';
import { SaveSlotSummary } from '../game/saveManager';
import { Lang } from '../game/types';
import { FantasyCornerFiligree } from './FantasyArt';

interface TitleScreenProps {
  lang: Lang;
  onToggleLang: () => void;
  slots: SaveSlotSummary[];
  onStartSlot: (slotId: number) => void;
  onDeleteSlot: (slotId: number) => void;
  muted: boolean;
  onToggleMute: () => void;
  gamepadConnected: boolean;
  gamepadConfig: GamepadConfig;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  lang,
  onToggleLang,
  slots,
  onStartSlot,
  onDeleteSlot,
  muted,
  onToggleMute,
  gamepadConnected,
  gamepadConfig,
}) => {
  const [showPadControls, setShowPadControls] = useState(gamepadConnected);

  useEffect(() => {
    if (gamepadConnected) setShowPadControls(true);
  }, [gamepadConnected]);

  const b = gamepadConfig.bindings;

  return (
    <div className="relative w-full h-full overflow-hidden bg-[#07090f] text-slate-100">
      {/* Hand-Painted Key Art Backdrop */}
      <img
        src="/src/assets/images/title_key_art_1797362516822.jpg"
        alt="Ziad overlooking the nocturnal Moroccan Medina and Atlas mountains"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-85"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#060810]/95 via-[#060810]/72 to-[#060810]/25" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#060810] via-transparent to-[#060810]/65" />

      {/* Top Controls Bar */}
      <div className="relative z-10 flex items-center justify-between px-8 pt-6">
        <div className="flex items-center gap-3">
          <div className="text-xs tracking-[0.2em] text-amber-200/80 font-medium">
            {t(lang, 'Édition Intégrale · Metroidvania 2D', 'Complete Edition · 2D Metroidvania')}
          </div>
          {gamepadConnected && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium text-teal-200 bg-teal-950/75 border border-teal-400/50 rounded">
              <Gamepad2 className="w-3.5 h-3.5 text-teal-300" />
              {t(lang, 'Manette Silksong prête', 'Silksong Controller Ready')}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onToggleLang}
            className="px-3.5 py-1.5 text-xs font-medium text-amber-100 bg-[#0b101d]/85 hover:bg-slate-800 border border-amber-500/40 rounded transition-colors cursor-pointer"
          >
            {lang === 'fr' ? 'FR / EN' : 'EN / FR'}
          </button>
          <button
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="p-2 text-amber-100 bg-[#0b101d]/85 hover:bg-slate-800 border border-amber-500/40 rounded transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="relative z-10 h-[calc(100%-72px)] max-w-6xl mx-auto px-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
        {/* Left: Hero Portrait + Title & Lore */}
        <div className="max-w-xl pt-4 lg:pt-0">
          <div className="flex items-center gap-4 mb-4">
            <div className="flex items-center -space-x-2.5 shrink-0">
              <img
                src={PORTRAITS.ziad}
                alt="Ziad"
                referrerPolicy="no-referrer"
                className="relative z-20 w-16 h-16 rounded-full object-cover object-top border-2 border-amber-400/85 shadow-xl bg-slate-950"
              />
              <img
                src={PORTRAITS.asad}
                alt="Ziad — Lion Form"
                referrerPolicy="no-referrer"
                className="relative z-10 w-12 h-12 rounded-full object-cover object-top border-2 border-amber-500/70 shadow-lg bg-slate-950"
              />
              <img
                src={PORTRAITS.burak}
                alt="Ziad — Horse Form"
                referrerPolicy="no-referrer"
                className="relative z-0 w-12 h-12 rounded-full object-cover object-top border-2 border-sky-400/70 shadow-lg bg-slate-950"
              />
            </div>
            <div>
              <p className="text-xs tracking-[0.24em] text-amber-400 font-semibold">
                THE MOROCCAN CITIZEN
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {t(lang, 'La Légende de Ziad & du Lion de l’Atlas', 'The Legend of Ziad & the Atlas Lion')}
              </p>
            </div>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-amber-50 leading-[1.06] text-balance drop-shadow-lg">
            Ziad — Road to Glory
          </h1>
          <p className="mt-5 text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg">
            {t(
              lang,
              'Vivez les 3 Actes de la révolte : l’Ascension du Maroc, la Capitale du Faux Président et les Terres Voisines du Maghreb jusqu’au Chemin vers la Gloire. Galopez sur votre Cheval Arabe, invoquez le Lion de l’Atlas et terrassez 26 boss.',
              'Experience all 3 Acts of the uprising: Morocco’s Ascension, the Capital of Le Faux Président, and the Neighboring Lands of the Maghreb up to the Road to Glory. Ride your Arabian Horse, summon the Atlas Lion, and conquer 26 bosses.'
            )}
          </p>

          <div className="mt-7 pt-4 border-t border-amber-500/25">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold tracking-wider text-amber-200/90 uppercase">
                {showPadControls
                  ? t(lang, 'Contrôles Manette (Style Silksong)', 'Controller Layout (Silksong Style)')
                  : t(lang, 'Contrôles Clavier & Souris', 'Keyboard & Mouse Controls')}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowPadControls(false)}
                  className={`px-2.5 py-1 text-[11px] rounded border transition-colors cursor-pointer ${
                    !showPadControls
                      ? 'bg-amber-500/25 border-amber-400 text-amber-100'
                      : 'bg-slate-900/75 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t(lang, 'Clavier', 'Keyboard')}
                </button>
                <button
                  onClick={() => setShowPadControls(true)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] rounded border transition-colors cursor-pointer ${
                    showPadControls
                      ? 'bg-teal-500/25 border-teal-400 text-teal-100'
                      : 'bg-slate-900/75 border-slate-700 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Gamepad2 className="w-3 h-3" />
                  {t(lang, 'Manette', 'Gamepad')}
                </button>
              </div>
            </div>

            {showPadControls ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-xs text-slate-300">
                <div>
                  <span className="text-teal-300 font-mono-num">Stick / D-Pad</span> · {t(lang, 'Courir', 'Move')}
                </div>
                <div>
                  <span className="text-teal-300 font-mono-num">{formatGamepadButton(b.jump, lang)}</span> · {t(lang, 'Sauter', 'Jump')}
                </div>
                <div>
                  <span className="text-teal-300 font-mono-num">{formatGamepadButton(b.attack, lang)}</span> · {t(lang, 'Sabre & Pogo', 'Slash & Pogo')}
                </div>
                <div>
                  <span className="text-teal-300 font-mono-num">{formatGamepadButton(b.dash, lang)}</span> · {t(lang, 'Dash / Sprint', 'Dash / Sprint')}
                </div>
                <div>
                  <span className="text-teal-300 font-mono-num">{formatGamepadButton(b.spell, lang)}</span> · {t(lang, 'Sorts', 'Spells')}
                </div>
                <div>
                  <span className="text-teal-300 font-mono-num">{formatGamepadButton(b.heal, lang)}</span> · {t(lang, 'Soin (Bind)', 'Focus Heal')}
                </div>
                <div>
                  <span className="text-teal-300 font-mono-num">{formatGamepadButton(b.horse, lang)}</span> · {t(lang, 'Cheval Arabe', 'Arabian Horse')}
                </div>
                <div>
                  <span className="text-teal-300 font-mono-num">{formatGamepadButton(b.lion, lang)}</span> · {t(lang, 'Sifflet du Lion', 'Summon Lion')}
                </div>
                <div>
                  <span className="text-teal-300 font-mono-num">{formatGamepadButton(b.interact, lang)}</span> · {t(lang, 'Interagir / Banc', 'Interact / Bench')}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-2.5 text-xs text-slate-300">
                <div>
                  <span className="text-amber-300 font-mono-num">A / D / ← →</span> · {t(lang, 'Courir', 'Move')}
                </div>
                <div>
                  <span className="text-amber-300 font-mono-num">Space / W / ↑</span> · {t(lang, 'Sauter', 'Jump')}
                </div>
                <div>
                  <span className="text-amber-300 font-mono-num">J / Z / Clic</span> · {t(lang, 'Sabre & Pogo', 'Slash & Pogo')}
                </div>
                <div>
                  <span className="text-amber-300 font-mono-num">Shift / K</span> · {t(lang, 'Dash', 'Dash')}
                </div>
                <div>
                  <span className="text-amber-300 font-mono-num">Q / U</span> · {t(lang, 'Sorts', 'Spells')}
                </div>
                <div>
                  <span className="text-amber-300 font-mono-num">F / H</span> · {t(lang, 'Soin (Âme)', 'Focus Heal')}
                </div>
                <div>
                  <span className="text-amber-300 font-mono-num">C</span> · {t(lang, 'Cheval Arabe', 'Arabian Horse')}
                </div>
                <div>
                  <span className="text-amber-300 font-mono-num">V</span> · {t(lang, 'Sifflet du Lion', 'Summon Lion')}
                </div>
                <div>
                  <span className="text-amber-300 font-mono-num">E</span> · {t(lang, 'Interagir / Banc', 'Interact / Bench')}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Carved Filigree Save Slots Panel */}
        <div className="relative w-full max-w-md bg-[#090d19]/92 backdrop-blur-md border border-amber-500/45 rounded-lg p-6 shadow-2xl">
          <FantasyCornerFiligree />
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-amber-100">
              {t(lang, 'Choisir une Partie', 'Select Save Slot')}
            </h2>
            <span className="text-xs text-amber-300/75">
              {t(lang, 'Sauvegarde locale', 'Local Save')}
            </span>
          </div>

          <div className="space-y-3">
            {slots.map((slot) => {
              const s = slot.data;
              const room = s ? WORLD_ROOMS[s.currentRoom] || WORLD_ROOMS.act1_z1 : null;
              const reg = room ? REGION_META[room.region] : null;
              return (
                <div
                  key={slot.slotId}
                  className="group flex items-center justify-between gap-3 p-3.5 rounded-md bg-slate-900/80 hover:bg-slate-800/95 border border-slate-700/70 hover:border-amber-400/65 transition-all"
                >
                  <button
                    onClick={() => onStartSlot(slot.slotId)}
                    className="flex-1 text-left cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-semibold text-amber-50">
                        {t(lang, `Emplacement ${slot.slotId}`, `Save Slot ${slot.slotId}`)}
                      </span>
                      {s && (
                        <span className="font-mono-num text-xs text-amber-300">
                          {computeCompletionPercent(s)}%
                        </span>
                      )}
                    </div>

                    {s && room && reg ? (
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                        <span className="text-slate-200">{lang === 'fr' ? reg.nameFr : reg.nameEn}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{s.masks}/{s.maxMasks} {t(lang, 'Masques', 'Masks')}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num text-amber-300/90">{s.dirhams} Dhs</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-num">{formatPlayTime(s.playTimeSeconds)}</span>
                      </div>
                    ) : (
                      <div className="mt-1 text-xs text-slate-400">
                        {t(lang, 'Nouvelle Aventure — Commencer dans le Quartier de Ziad', 'New Journey — Begin in Ziad’s Neighborhood')}
                      </div>
                    )}
                  </button>

                  {s && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSlot(slot.slotId);
                      }}
                      title={t(lang, 'Supprimer la sauvegarde', 'Delete save')}
                      className="p-2 text-slate-500 hover:text-rose-400 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
