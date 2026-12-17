import React from 'react';
import { CHARMS } from '../game/data/loreAndItems';
import { CharmId } from '../game/types';

export const SoulVesselOrb: React.FC<{
  soul: number;
  maxSoul: number;
  canHeal: boolean;
}> = ({ soul, maxSoul, canHeal }) => {
  const pct = Math.max(0, Math.min(100, (soul / Math.max(1, maxSoul)) * 100));
  const fillY = 58 - (pct / 100) * 48;

  return (
    <div className="relative w-16 h-16 shrink-0">
      <svg viewBox="0 0 68 68" className="w-full h-full drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)]">
        <defs>
          <clipPath id="vesselClip">
            <circle cx="34" cy="34" r="24" />
          </clipPath>
          <linearGradient id="soulGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={canHeal ? '#99f6e4' : '#e2e8f0'} />
            <stop offset="100%" stopColor={canHeal ? '#0f766e' : '#475569'} />
          </linearGradient>
        </defs>

        {/* Obsidian inner chamber */}
        <circle cx="34" cy="34" r="25" fill="#070a12" />

        {/* Animated liquid fill */}
        <g clipPath="url(#vesselClip)">
          <rect x="8" y={fillY} width="52" height="54" fill="url(#soulGrad)" />
          <ellipse
            cx="34"
            cy={fillY}
            rx="24"
            ry="3.5"
            fill={canHeal ? '#ccfbf1' : '#f1f5f9'}
            opacity="0.7"
          />
        </g>

        {/* Carved Moroccan Brass Filigree Rim */}
        <circle
          cx="34"
          cy="34"
          r="25"
          fill="none"
          stroke={canHeal ? '#5eead4' : '#d97706'}
          strokeWidth="2.5"
        />
        <circle cx="34" cy="34" r="29" fill="none" stroke="#78350f" strokeWidth="1.5" />
        {/* Top Crescent Crown & Cardinal Studs */}
        <path d="M26 7 Q34 1 42 7 L34 11 Z" fill="#fbbf24" />
        <circle cx="34" cy="63" r="2.2" fill="#fbbf24" />
        <circle cx="5" cy="34" r="2.2" fill="#fbbf24" />
        <circle cx="63" cy="34" r="2.2" fill="#fbbf24" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="font-mono-num text-[11px] font-bold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)]">
          {Math.floor(soul)}
        </span>
      </div>
    </div>
  );
};

export const HealthMaskIcon: React.FC<{
  filled: boolean;
  golden?: boolean;
}> = ({ filled, golden }) => {
  return (
    <div
      className={`relative w-6 h-7 flex items-center justify-center transition-transform duration-150 ${
        filled
          ? golden
            ? 'scale-105 drop-shadow-[0_0_8px_rgba(251,191,36,0.75)]'
            : 'scale-100 drop-shadow-[0_2px_6px_rgba(251,191,36,0.35)]'
          : 'scale-90 opacity-65'
      }`}
    >
      <img
        src={filled ? '/assets/ui/mask_full.png' : '/assets/ui/mask_empty.png'}
        alt=""
        className={`w-full h-full object-contain ${
          golden && filled ? 'sepia saturate-200 hue-rotate-15 brightness-110' : ''
        }`}
      />
    </div>
  );
};

export const CompassStarEmblem: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <img
    src="/assets/ui/compass_star.png"
    alt=""
    className={`object-contain shrink-0 drop-shadow-[0_1px_4px_rgba(251,191,36,0.45)] ${className}`}
  />
);

export const CharmMedallion: React.FC<{
  charmId: CharmId;
  owned: boolean;
  equipped: boolean;
}> = ({ charmId, owned, equipped }) => {
  const ch = CHARMS[charmId];
  return (
    <svg viewBox="0 0 44 44" className="w-10 h-10 shrink-0">
      <circle
        cx="22"
        cy="22"
        r="19"
        fill="#070a12"
        stroke={equipped ? '#fbbf24' : owned ? ch.color : '#334155'}
        strokeWidth={equipped ? 2.4 : 1.6}
      />
      {/* 8-point Moroccan Star Filigree */}
      <rect
        x="12"
        y="12"
        width="20"
        height="20"
        fill="none"
        stroke={owned ? ch.color : '#334155'}
        strokeWidth="1.2"
        opacity="0.7"
      />
      <rect
        x="12"
        y="12"
        width="20"
        height="20"
        transform="rotate(45 22 22)"
        fill="none"
        stroke={owned ? ch.color : '#334155'}
        strokeWidth="1.2"
        opacity="0.7"
      />
      <circle cx="22" cy="22" r="6" fill={owned ? ch.color : '#1e293b'} />
      {owned && <circle cx="20.5" cy="20.5" r="2" fill="#ffffff" opacity="0.8" />}
    </svg>
  );
};

export const FantasyCornerFiligree: React.FC = () => (
  <>
    <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1.5 left-1.5 w-5 h-5 text-amber-400/55">
      <path d="M2 22 L2 2 L22 2 M2 8 L8 2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
    <svg viewBox="0 0 24 24" className="pointer-events-none absolute top-1.5 right-1.5 w-5 h-5 text-amber-400/55">
      <path d="M22 22 L22 2 L2 2 M22 8 L16 2" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
    <svg viewBox="0 0 24 24" className="pointer-events-none absolute bottom-1.5 left-1.5 w-5 h-5 text-amber-400/55">
      <path d="M2 2 L2 22 L22 22 M2 16 L8 22" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
    <svg viewBox="0 0 24 24" className="pointer-events-none absolute bottom-1.5 right-1.5 w-5 h-5 text-amber-400/55">
      <path d="M22 2 L22 22 L2 22 M22 16 L16 22" fill="none" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  </>
);
