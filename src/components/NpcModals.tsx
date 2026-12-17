import { Coins, Compass, Crown, Hammer, ShoppingBag, Sparkles, X } from 'lucide-react';
import React from 'react';
import {
  computeCompletionPercent,
  formatPlayTime,
  PORTRAITS,
  REGION_META,
  SHOP_ITEMS,
  t,
} from '../game/data/loreAndItems';
import { WORLD_ROOMS } from '../game/data/worldRooms';
import { DialogueState, EndingId, Lang, SaveData, ShopItemDef } from '../game/types';
import { CharmMedallion, FantasyCornerFiligree } from './FantasyArt';

interface DialogueModalProps {
  lang: Lang;
  dialogue: DialogueState;
  onAdvance: () => void;
  onClose: () => void;
}

export const DialogueModal: React.FC<DialogueModalProps> = ({ lang, dialogue, onAdvance, onClose }) => {
  const lines = lang === 'fr' ? dialogue.linesFr : dialogue.linesEn;
  const currentLine = lines[dialogue.lineIndex] || '';
  const isLast = dialogue.lineIndex >= lines.length - 1;

  return (
    <div className="fixed inset-x-0 bottom-6 z-40 px-4 flex justify-center">
      <div className="relative w-full max-w-3xl bg-[#090d19]/95 backdrop-blur-md border border-amber-500/55 rounded-lg p-6 shadow-2xl">
        <FantasyCornerFiligree />
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            {dialogue.portraitUrl ? (
              <img
                src={dialogue.portraitUrl}
                alt={dialogue.speakerEn}
                referrerPolicy="no-referrer"
                className="w-16 h-20 rounded-md object-cover object-top border-2 border-amber-400/75 shadow-lg shrink-0 bg-slate-950"
              />
            ) : (
              <div
                className="w-3 h-10 rounded-sm shrink-0"
                style={{ backgroundColor: dialogue.portraitColor }}
              />
            )}
            <div>
              <div className="font-display text-lg font-bold text-amber-100">
                {lang === 'fr' ? dialogue.speakerFr : dialogue.speakerEn}
              </div>
              <div className="text-xs tracking-wider text-amber-300/75">
                {lang === 'fr' ? dialogue.roleFr : dialogue.roleEn}
              </div>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm sm:text-base text-slate-100 leading-relaxed min-h-[56px]">
          {currentLine}
        </p>

        <div className="mt-4 flex justify-end">
          <button
            onClick={onAdvance}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs rounded transition-colors cursor-pointer"
          >
            {isLast ? t(lang, 'Continuer', 'Continue') : t(lang, 'Suivant', 'Next')}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ShopModalProps {
  lang: Lang;
  save: SaveData;
  onBuy: (item: ShopItemDef) => void;
  onClose: () => void;
}

export const ShopModal: React.FC<ShopModalProps> = ({ lang, save, onBuy, onClose }) => {
  const stage = save.currentRoom.startsWith('act1') ? 1 : 2;
  const visibleItems = SHOP_ITEMS.filter((it) => (it.stageRequired || 1) <= stage);

  return (
    <div className="fixed inset-0 z-40 bg-[#05070d]/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-2xl bg-[#090d19] border border-amber-500/45 rounded-lg shadow-2xl overflow-hidden">
        <FantasyCornerFiligree />
        <div className="flex items-center justify-between px-6 py-4 border-b border-amber-500/20 bg-slate-950/60">
          <div className="flex items-center gap-3">
            <img
              src="/assets/characters/npcs/merchant.jpg"
              alt="Traveling Merchant"
              referrerPolicy="no-referrer"
              className="w-10 h-12 rounded object-cover object-top border border-amber-400/70 bg-slate-950"
            />
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <h3 className="font-display text-lg font-bold text-amber-100">
              {t(lang, 'Échoppe du Marchand Ambulant', 'Traveling Merchant’s Stall')}
            </h3>
          </div>
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-mono-num text-sm text-amber-300 font-semibold">
              <Coins className="w-4 h-4" />
              {save.dirhams} Dhs
            </span>
            <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-3 max-h-[65vh] overflow-y-auto custom-scroll">
          {visibleItems.map((item) => {
            const bought = Boolean(save.flags[item.flagKey]);
            const canAfford = save.dirhams >= item.price;
            return (
              <div
                key={item.id}
                className={`p-4 rounded-md border flex items-center justify-between gap-4 ${
                  bought ? 'bg-slate-950/50 border-slate-800 opacity-50' : 'bg-slate-900/80 border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3.5">
                  {item.charmId && (
                    <CharmMedallion charmId={item.charmId} owned={!bought} equipped={false} />
                  )}
                  <div>
                    <div className="font-display font-semibold text-sm text-slate-100">
                      {lang === 'fr' ? item.nameFr : item.nameEn}
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      {lang === 'fr' ? item.descFr : item.descEn}
                    </div>
                  </div>
                </div>
                <button
                  disabled={bought || !canAfford}
                  onClick={() => onBuy(item)}
                  className={`px-4 py-2 rounded text-xs font-semibold font-mono-num whitespace-nowrap transition-colors ${
                    bought
                      ? 'bg-slate-800 text-slate-500 cursor-default'
                      : canAfford
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                        : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {bought ? t(lang, 'Acquis', 'Owned') : `${item.price} Dhs`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface ForgeModalProps {
  lang: Lang;
  save: SaveData;
  onUpgradeNail: (cost: number) => void;
  onClose: () => void;
}

export const ForgeModal: React.FC<ForgeModalProps> = ({ lang, save, onUpgradeNail, onClose }) => {
  const costs = [0, 180, 340, 560];
  const nextLv = save.nailLevel + 1;
  const maxed = save.nailLevel >= 4;
  const cost = maxed ? 0 : costs[save.nailLevel];
  const canAfford = !maxed && save.dirhams >= cost;

  return (
    <div className="fixed inset-0 z-40 bg-[#05070d]/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-[#090d19] border border-amber-500/45 rounded-lg shadow-2xl p-6">
        <FantasyCornerFiligree />
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img
              src="/assets/characters/npcs/blacksmith.jpg"
              alt="Master Blacksmith"
              referrerPolicy="no-referrer"
              className="w-10 h-12 rounded object-cover object-top border border-rose-400/70 bg-slate-950"
            />
            <Hammer className="w-4 h-4 text-rose-400" />
            <h3 className="font-display text-lg font-bold text-amber-100">
              {t(lang, 'Forge de Maître Haddad', 'Master Haddad’s Forge')}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-sm text-slate-300 leading-relaxed">
          {t(
            lang,
            '« Ta lame porte la colère des citoyens, Ziad. Laisse-moi tremper son acier dans le feu de l’Atlas. »',
            '"Your blade carries the resolve of the citizens, Ziad. Let me temper its steel in Atlas fire."'
          )}
        </p>

        <div className="mt-5 p-4 rounded bg-slate-900/80 border border-slate-700 flex items-center justify-between">
          <div>
            <div className="font-display text-sm font-semibold text-slate-100">
              {t(lang, `Sabre de Ziad · Niveau ${save.nailLevel}`, `Ziad’s Saber · Level ${save.nailLevel}`)}
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {t(lang, 'Dégâts actuels', 'Current Damage')}: {10 + (save.nailLevel - 1) * 6}{' '}
              {!maxed && `→ ${10 + (nextLv - 1) * 6}`}
            </div>
          </div>
          <div className="font-mono-num text-sm text-amber-300">{save.dirhams} Dhs</div>
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-300 bg-slate-900 hover:bg-slate-800 border border-slate-700 rounded cursor-pointer"
          >
            {t(lang, 'Fermer', 'Close')}
          </button>
          <button
            disabled={maxed || !canAfford}
            onClick={() => onUpgradeNail(cost)}
            className={`px-5 py-2 text-xs font-semibold rounded transition-colors ${
              maxed
                ? 'bg-emerald-900/40 text-emerald-300 cursor-default'
                : canAfford
                  ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
            }`}
          >
            {maxed
              ? t(lang, 'Lame Légendaire (Max)', 'Legendary Blade (Max)')
              : t(lang, `Forger (${cost} Dhs)`, `Temper Blade (${cost} Dhs)`)}
          </button>
        </div>
      </div>
    </div>
  );
};

interface FastTravelModalProps {
  lang: Lang;
  save: SaveData;
  onTravel: (roomId: string) => void;
  onClose: () => void;
}

export const FastTravelModal: React.FC<FastTravelModalProps> = ({ lang, save, onTravel, onClose }) => {
  return (
    <div className="fixed inset-0 z-40 bg-[#05070d]/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-[#090d19] border border-amber-500/45 rounded-lg shadow-2xl p-6">
        <FantasyCornerFiligree />
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <img
              src={PORTRAITS.burak}
              alt="Arabian Horse"
              referrerPolicy="no-referrer"
              className="w-12 h-14 rounded-md object-cover object-top border border-amber-400/65 bg-slate-950"
            />
            <div>
              <h3 className="font-display text-lg font-bold text-amber-100">
                {t(lang, 'Relais du Cheval Arabe — Voyage Rapide', 'Arabian Horse — Fast Travel')}
              </h3>
              <p className="text-xs text-slate-400">
                {t(lang, 'Choisissez une destination découverte', 'Select a discovered destination')}
              </p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 mt-4">
          {save.unlockedFastTravel.map((roomId) => {
            const room = WORLD_ROOMS[roomId];
            if (!room) return null;
            const reg = REGION_META[room.region];
            const isHere = save.currentRoom === roomId;
            return (
              <button
                key={roomId}
                disabled={isHere}
                onClick={() => onTravel(roomId)}
                className={`w-full text-left p-3.5 rounded border flex items-center justify-between transition-colors ${
                  isHere
                    ? 'bg-sky-950/35 border-sky-500/50 cursor-default'
                    : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700 hover:border-amber-400/50 cursor-pointer'
                }`}
              >
                <div>
                  <div className="font-display text-sm font-semibold text-slate-100">
                    {lang === 'fr' ? room.nameFr : room.nameEn}
                  </div>
                  <div className="text-xs text-slate-400">{lang === 'fr' ? reg.nameFr : reg.nameEn}</div>
                </div>
                <span className="flex items-center gap-1.5 text-xs font-medium text-sky-300">
                  <Compass className="w-3.5 h-3.5" />
                  {isHere ? t(lang, 'Position actuelle', 'Current') : t(lang, 'Galoper →', 'Ride →')}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface EndingModalProps {
  lang: Lang;
  endingId: EndingId;
  save: SaveData;
  onContinueBeforeBoss: () => void;
  onReturnTitle: () => void;
}

export const EndingModal: React.FC<EndingModalProps> = ({
  lang,
  endingId,
  save,
  onContinueBeforeBoss,
  onReturnTitle,
}) => {
  const endings: Record<EndingId, { titleFr: string; titleEn: string; textFr: string; textEn: string; color: string }> = {
    dawn: {
      titleFr: 'Fin I : L’Aube du Maghreb',
      titleEn: 'Ending I: Dawn of the Maghreb',
      textFr:
        'L’Ombre éternelle se brise au bout du Chemin vers la Gloire. Du quartier de Ziad jusqu’aux confins du Maghreb, le premier rayon de soleil embrase des terres enfin libérées.',
      textEn:
        'The Eternal Shadow shatters at the end of the Road to Glory. From Ziad’s neighborhood to the borders of the Maghreb, a new dawn illuminates the liberated lands.',
      color: '#38bdf8',
    },
    lion_crown: {
      titleFr: 'Vraie Fin II : La Couronne du Lion & Road to Glory',
      titleEn: 'True Ending II: Crown of the Lion & Road to Glory',
      textFr:
        'Portant le rugissement du Lion de l’Atlas et la victoire sur le Gouverneur cramoisi et le Faux Président, Ziad triomphe de L’Ombre éternelle. Son Cheval Arabe galope à travers un Maghreb libre et uni.',
      textEn:
        'Bearing the roar of the Atlas Lion and victory over the Crimson Governor and Le Faux Président, Ziad conquers The Eternal Shadow. His Arabian Horse gallops across a free and united Maghreb.',
      color: '#fbbf24',
    },
    crimson_eclipse: {
      titleFr: 'Fin Secrète III : L’Éclipse Écarlate',
      titleEn: 'Secret Ending III: The Crimson Eclipse',
      textFr:
        'En absorbant la Relique Écarlate Interdite des Souterrains, Ziad terrasse L’Ombre éternelle mais devient lui-même le souverain immortel de la nuit maghrébine.',
      textEn:
        'By absorbing the Forbidden Crimson Relic of the Undergrounds, Ziad slays The Eternal Shadow yet ascends as the immortal sovereign of the Maghrebi night.',
      color: '#f43f5e',
    },
  };

  const e = endings[endingId];

  return (
    <div className="fixed inset-0 z-50 bg-[#05070d]/95 backdrop-blur-md flex items-center justify-center p-6">
      <div className="relative w-full max-w-2xl bg-[#090d19] border border-amber-500/50 rounded-lg p-8 text-center shadow-2xl">
        <FantasyCornerFiligree />
        <div className="flex justify-center mb-4">
          {endingId === 'lion_crown' ? (
            <img
              src={PORTRAITS.asad}
              alt="Atlas Lion"
              referrerPolicy="no-referrer"
              className="w-24 h-24 rounded-full object-cover object-top border-2 border-amber-400 shadow-xl bg-slate-950"
            />
          ) : endingId === 'crimson_eclipse' ? (
            <Crown className="w-12 h-12 text-rose-400" />
          ) : (
            <Sparkles className="w-12 h-12" style={{ color: e.color }} />
          )}
        </div>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-100">
          {lang === 'fr' ? e.titleFr : e.titleEn}
        </h2>
        <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
          {lang === 'fr' ? e.textFr : e.textEn}
        </p>

        <div className="mt-7 py-4 border-y border-slate-800 grid grid-cols-3 gap-4 text-xs">
          <div>
            <div className="text-slate-400">{t(lang, 'Complétion', 'Completion')}</div>
            <div className="mt-1 font-mono-num text-lg font-bold text-amber-300">
              {computeCompletionPercent(save)}%
            </div>
          </div>
          <div>
            <div className="text-slate-400">{t(lang, 'Temps de jeu', 'Play Time')}</div>
            <div className="mt-1 font-mono-num text-lg font-bold text-slate-100">
              {formatPlayTime(save.playTimeSeconds)}
            </div>
          </div>
          <div>
            <div className="text-slate-400">{t(lang, 'Boss Vaincus', 'Bosses Defeated')}</div>
            <div className="mt-1 font-mono-num text-lg font-bold text-teal-300">
              {save.defeatedBosses.length} / 26
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row justify-center gap-3">
          <button
            onClick={onContinueBeforeBoss}
            className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm rounded transition-colors cursor-pointer"
          >
            {t(lang, 'Continuer l’exploration (100%+)', 'Continue Exploring (100%+)')}
          </button>
          <button
            onClick={onReturnTitle}
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-medium text-sm rounded transition-colors cursor-pointer"
          >
            {t(lang, 'Menu Principal', 'Main Menu')}
          </button>
        </div>
      </div>
    </div>
  );
};
