import React from 'react';
import type { GameId } from '../types/game';

interface GameArtProps {
  gameId: GameId;
  className?: string;
}

export const GameArt: React.FC<GameArtProps> = ({
  gameId,
  className = 'h-24 w-24'
}) => {
  switch (gameId) {
    case 'cybershield':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="14" width="100" height="92" rx="22" fill="#DBEAFE" stroke="#16203A" strokeWidth="3.5" />
          {/* Mail Window */}
          <rect x="22" y="34" width="60" height="44" rx="10" fill="#FFFFFF" stroke="#16203A" strokeWidth="3" />
          <path d="M24 39L52 59L80 39" stroke="#16203A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Shield */}
          <path
            d="M84 44L102 51V66C102 79 93 88 84 92C75 88 66 79 66 66V51L84 44Z"
            fill="#2563EB"
            stroke="#16203A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <path
            d="M77 67L82 72L92 61"
            stroke="#FFFFFF"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Alert badge */}
          <circle cx="30" cy="34" r="10" fill="#E11D48" stroke="#16203A" strokeWidth="3" />
          <path d="M30 29.5V35" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="30" cy="39" r="1.5" fill="#FFFFFF" />
        </svg>
      );

    case 'ecosort':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="14" width="100" height="92" rx="22" fill="#DCFCE7" stroke="#16203A" strokeWidth="3.5" />
          {/* Conveyor belt */}
          <rect x="18" y="64" width="84" height="14" rx="7" fill="#CBD5E1" stroke="#16203A" strokeWidth="3" />
          <circle cx="30" cy="71" r="3.5" fill="#16203A" />
          <circle cx="60" cy="71" r="3.5" fill="#16203A" />
          <circle cx="90" cy="71" r="3.5" fill="#16203A" />
          {/* Sorting bins */}
          <rect x="24" y="82" width="22" height="16" rx="4" fill="#16A34A" stroke="#16203A" strokeWidth="2.8" />
          <rect x="49" y="82" width="22" height="16" rx="4" fill="#2563EB" stroke="#16203A" strokeWidth="2.8" />
          <rect x="74" y="82" width="22" height="16" rx="4" fill="#EAB308" stroke="#16203A" strokeWidth="2.8" />
          {/* Leaf + Box on belt */}
          <rect x="34" y="34" width="28" height="28" rx="8" fill="#FFFFFF" stroke="#16203A" strokeWidth="3" />
          <path d="M48 54C42 52 40 44 48 40C56 44 54 52 48 54Z" fill="#16A34A" stroke="#16203A" strokeWidth="2.5" />
          <rect x="68" y="38" width="22" height="24" rx="6" fill="#60A5FA" stroke="#16203A" strokeWidth="3" />
          <rect x="74" y="32" width="10" height="6" rx="2" fill="#FFFFFF" stroke="#16203A" strokeWidth="2.5" />
        </svg>
      );

    case 'algopath':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="14" width="100" height="92" rx="22" fill="#EDE9FE" stroke="#16203A" strokeWidth="3.5" />
          {/* Grid lines */}
          <rect x="22" y="26" width="76" height="68" rx="12" fill="#FFFFFF" stroke="#16203A" strokeWidth="3" />
          <path d="M48 26V94M72 26V94M22 60H98" stroke="#DDD6FE" strokeWidth="2.5" />
          {/* Path arrow */}
          <path d="M35 76H60V43H81" stroke="#7C3AED" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Robot */}
          <rect x="24" y="64" width="22" height="22" rx="6" fill="#7C3AED" stroke="#16203A" strokeWidth="3" />
          <circle cx="31" cy="74" r="2.2" fill="#FFFFFF" />
          <circle cx="39" cy="74" r="2.2" fill="#FFFFFF" />
          {/* Flag */}
          <path d="M84 52V34L95 39L84 44" fill="#16A34A" stroke="#16203A" strokeWidth="2.8" strokeLinejoin="round" />
        </svg>
      );

    case 'finsmart':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="14" width="100" height="92" rx="22" fill="#FEF3C7" stroke="#16203A" strokeWidth="3.5" />
          {/* Wallet */}
          <rect x="22" y="42" width="66" height="48" rx="12" fill="#F59E0B" stroke="#16203A" strokeWidth="3" />
          <rect x="66" y="57" width="26" height="18" rx="6" fill="#FFFFFF" stroke="#16203A" strokeWidth="3" />
          <circle cx="77" cy="66" r="3.5" fill="#16203A" />
          {/* Coins & Savings chart */}
          <circle cx="78" cy="36" r="14" fill="#FDE047" stroke="#16203A" strokeWidth="3" />
          <text x="78" y="41" textAnchor="middle" fill="#16203A" fontSize="13" fontWeight="800">Rp</text>
          <rect x="32" y="54" width="24" height="24" rx="6" fill="#FFFFFF" stroke="#16203A" strokeWidth="2.5" />
          <path d="M36 72L42 65L46 68L52 60" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'nutribalance':
      return (
        <svg viewBox="0 0 120 120" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="14" width="100" height="92" rx="22" fill="#FFE4E6" stroke="#16203A" strokeWidth="3.5" />
          {/* Plate Isi Piringku */}
          <circle cx="54" cy="62" r="32" fill="#FFFFFF" stroke="#16203A" strokeWidth="3.5" />
          <path d="M54 30V94M54 62H86" stroke="#CBD5E1" strokeWidth="2.5" />
          {/* Veggies (left half) */}
          <circle cx="39" cy="54" r="9" fill="#16A34A" stroke="#16203A" strokeWidth="2.5" />
          <circle cx="42" cy="70" r="8" fill="#84CC16" stroke="#16203A" strokeWidth="2.5" />
          {/* Carbs (top right) */}
          <circle cx="68" cy="48" r="9" fill="#FDE047" stroke="#16203A" strokeWidth="2.5" />
          {/* Protein (bottom right) */}
          <rect x="61" y="68" width="16" height="12" rx="5" fill="#FB7185" stroke="#16203A" strokeWidth="2.5" />
          {/* Water glass */}
          <rect x="88" y="42" width="14" height="32" rx="5" fill="#38BDF8" stroke="#16203A" strokeWidth="3" />
          <path d="M91 52H99" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
};
