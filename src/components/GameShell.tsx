import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Lock,
  Sparkles,
  Star,
  Trophy,
  Unlock
} from 'lucide-react';
import { GAMES_MAP } from '../data/gamesCatalog';
import { useGamification } from '../store/gamification';
import type { GameId, LevelNumber } from '../types/game';
import { GuideModal } from './GuideModal';
import { LeaderboardModal } from './LeaderboardModal';

interface GameShellProps {
  gameId: GameId;
  currentLevel: LevelNumber;
  onSelectLevel: (level: LevelNumber) => void;
  liveScore?: number;
  streak?: number;
  badgeToast?: string[];
  onClearBadgeToast?: () => void;
  children: React.ReactNode;
}

export const GameShell: React.FC<GameShellProps> = ({
  gameId,
  currentLevel,
  onSelectLevel,
  liveScore = 0,
  streak = 0,
  badgeToast = [],
  onClearBadgeToast,
  children
}) => {
  const game = GAMES_MAP[gameId];
  const { state, getGameTotalScore } = useGamification();
  const progress = state.games[gameId];

  const [guideOpen, setGuideOpen] = useState(false);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const [unlockPreview, setUnlockPreview] = useState(false);

  const completedCount = progress.completedLevels.length;
  const progressPercent = Math.round((completedCount / 3) * 100);
  const totalBestScore = getGameTotalScore(gameId);

  const toastBadges = game.badges.filter((b) => badgeToast.includes(b.id));

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-slate-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:border-slate-700 hover:bg-slate-800 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              Portal
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-bold text-white sm:text-lg">
                  {game.title}
                </h1>
                <span
                  className={`hidden rounded-full border px-2 py-0.5 text-[11px] font-medium sm:inline-block ${game.accentBadge}`}
                >
                  {game.category}
                </span>
              </div>
              <p className="text-xs text-slate-400">{game.subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Live Stats */}
            <div className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs">
              <div>
                <span className="text-slate-400">Skor: </span>
                <span className="font-mono font-bold text-amber-300">{liveScore}</span>
              </div>
              {streak > 0 && (
                <div className="border-l border-slate-700 pl-3 text-emerald-400">
                  🔥 {streak}x
                </div>
              )}
              <div className="hidden border-l border-slate-700 pl-3 sm:block">
                <span className="text-slate-400">Best: </span>
                <span className="font-mono font-bold text-white">{totalBestScore}</span>
              </div>
            </div>

            <button
              onClick={() => setGuideOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:bg-slate-700"
            >
              <BookOpen className="h-4 w-4 text-indigo-400" />
              Panduan
            </button>

            <button
              onClick={() => setLeaderboardOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:bg-slate-700"
            >
              <Trophy className="h-4 w-4 text-amber-400" />
              Rank & Badge ({progress.earnedBadges.length}/3)
            </button>
          </div>
        </div>

        {/* Level Navigation & Progress Bar */}
        <div className="border-t border-slate-900 bg-slate-900/50">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {game.levels.map((lvl) => {
                const isUnlocked = unlockPreview || lvl.level <= progress.unlockedLevel;
                const isCompleted = progress.completedLevels.includes(lvl.level);
                const isActive = currentLevel === lvl.level;
                const stars = progress.stars[lvl.level] || 0;

                return (
                  <button
                    key={lvl.level}
                    disabled={!isUnlocked}
                    onClick={() => onSelectLevel(lvl.level)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                      isActive
                        ? 'border-indigo-400 bg-indigo-600 text-white shadow-sm'
                        : isUnlocked
                          ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:bg-slate-800'
                          : 'cursor-not-allowed border-slate-800/70 bg-slate-900/40 text-slate-500'
                    }`}
                  >
                    {!isUnlocked ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : isCompleted ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-indigo-400" />
                    )}
                    <span>
                      Lv {lvl.level}: {lvl.title}
                    </span>
                    {stars > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        <Star className="h-3 w-3 fill-amber-300" />
                        {stars}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setUnlockPreview((v) => !v)}
                title="Buka semua level untuk pengujian"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
              >
                {unlockPreview ? (
                  <>
                    <Unlock className="h-3 w-3 text-emerald-400" />
                    Mode Preview Aktif
                  </>
                ) : (
                  <>
                    <Lock className="h-3 w-3" />
                    Buka Semua Level
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${game.accentGradient} transition-all duration-500`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-xs font-medium text-slate-400">
                  {completedCount}/3 Lv
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Badge Unlocked Banner */}
      {toastBadges.length > 0 && (
        <div className="mx-auto mt-4 max-w-6xl px-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm">
            <div className="flex items-center gap-3">
              <Sparkles className="h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <p className="font-bold text-emerald-200">Badge Baru Terbuka!</p>
                <p className="text-xs text-emerald-100/80">
                  {toastBadges.map((b) => `${b.icon} ${b.title}`).join(' • ')}
                </p>
              </div>
            </div>
            {onClearBadgeToast && (
              <button
                onClick={onClearBadgeToast}
                className="rounded-lg bg-emerald-500/20 px-2.5 py-1 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/30"
              >
                Tutup
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Game Area */}
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      {/* Serious Goal Footer Strip */}
      <footer className="mx-auto max-w-6xl px-4 pb-8">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800/80 bg-slate-900/40 px-4 py-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-indigo-400" />
            <span>
              <strong className="text-slate-200">Tujuan Materi:</strong>{' '}
              {game.seriousGoal}
            </span>
          </div>
          <span className="text-slate-500">Mekanik: {game.mechanic}</span>
        </div>
      </footer>

      <GuideModal
        game={game}
        isOpen={guideOpen}
        onClose={() => setGuideOpen(false)}
      />
      <LeaderboardModal
        game={game}
        isOpen={leaderboardOpen}
        onClose={() => setLeaderboardOpen(false)}
      />
    </div>
  );
};
