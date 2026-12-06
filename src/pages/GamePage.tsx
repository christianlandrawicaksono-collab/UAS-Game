import React, { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { CheckCircle2, Construction } from 'lucide-react';
import { GameShell } from '../components/GameShell';
import { AlgoPathGame } from '../games/algopath/AlgoPathGame';
import { CyberShieldGame } from '../games/cybershield/CyberShieldGame';
import { EcoSortGame } from '../games/ecosort/EcoSortGame';
import { FinSmartGame } from '../games/finsmart/FinSmartGame';
import { GAMES_MAP } from '../data/gamesCatalog';
import { useGamification } from '../store/gamification';
import type { GameId, LevelNumber } from '../types/game';

export const GamePage: React.FC = () => {
  const { gameId } = useParams<{ gameId: string }>();

  if (!gameId || !(gameId in GAMES_MAP)) {
    return <Navigate to="/" replace />;
  }

  const typedId = gameId as GameId;
  if (typedId === 'cybershield') {
    return <CyberShieldGame />;
  }
  if (typedId === 'ecosort') {
    return <EcoSortGame />;
  }
  if (typedId === 'algopath') {
    return <AlgoPathGame />;
  }
  if (typedId === 'finsmart') {
    return <FinSmartGame />;
  }

  return <GameWorkspace key={typedId} gameId={typedId} />;
};

const GameWorkspace: React.FC<{ gameId: GameId }> = ({ gameId }) => {
  const game = GAMES_MAP[gameId];
  const { completeLevel } = useGamification();
  const [currentLevel, setCurrentLevel] = useState<LevelNumber>(1);
  const [liveScore, setLiveScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [badgeToast, setBadgeToast] = useState<string[]>([]);

  const activeLevelMeta =
    game.levels.find((l) => l.level === currentLevel) ?? game.levels[0];

  const handleDemoComplete = () => {
    const scoreEarned = 200 + currentLevel * 50;
    setLiveScore((prev) => prev + scoreEarned);
    setStreak((prev) => prev + 1);
    const unlocked = completeLevel(gameId, currentLevel, scoreEarned, 3);
    if (unlocked.length > 0) {
      setBadgeToast(unlocked);
    }
  };

  return (
    <GameShell
      gameId={gameId}
      currentLevel={currentLevel}
      onSelectLevel={(lvl) => setCurrentLevel(lvl)}
      liveScore={liveScore}
      streak={streak}
      badgeToast={badgeToast}
      onClearBadgeToast={() => setBadgeToast([])}
    >
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6 sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-800 pb-5 sm:flex-row sm:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/15 px-3 py-1 text-xs font-semibold text-indigo-300">
              <Construction className="h-3.5 w-3.5" />
              Scaffold Siap — Level {currentLevel}
            </span>
            <h2 className="mt-2 text-2xl font-bold text-white">
              Level {currentLevel}: {activeLevelMeta.title}
            </h2>
            <p className="mt-1 text-sm text-slate-300">
              {activeLevelMeta.description}
            </p>
          </div>

          <button
            onClick={handleDemoComplete}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-500"
          >
            <CheckCircle2 className="h-4 w-4" />
            Simulasi Selesaikan Level {currentLevel}
          </button>
        </div>

        <div className="mt-6 rounded-xl border border-dashed border-slate-700 bg-slate-950/60 p-8 text-center">
          <p className="text-sm font-medium text-slate-300">
            Area Gameplay <strong>{game.title}</strong> ({game.mechanic}) akan
            dipasang di sini.
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Sistem Gamifikasi (Skor, Progress Bar, Unlock Level 1–3, Badge, Leaderboard,
            dan Panduan Singkat) sudah aktif dan terhubung.
          </p>
        </div>
      </div>
    </GameShell>
  );
};
