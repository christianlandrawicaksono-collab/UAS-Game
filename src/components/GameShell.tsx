import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  BookOpen,
  CheckCircle2,
  Flame,
  Lock,
  Sparkles,
  Star,
  Trophy,
  Unlock
} from 'lucide-react';
import { GAMES_MAP } from '../data/gamesCatalog';
import { useGamification } from '../store/gamification';
import type { GameId, LevelNumber } from '../types/game';
import { playClick } from '../utils/sound';
import { GameArt } from './GameArt';
import { GuideModal } from './GuideModal';
import { LeaderboardModal } from './LeaderboardModal';
import { SoundToggle } from './SoundToggle';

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
    <div className="min-h-screen text-[#16203A]">
      {/* Sticky Tactile Top Deck */}
      <header className="sticky top-0 z-30 border-b-2 border-[#16203A] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              onClick={() => playClick()}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-[#16203A]"
            >
              <ArrowLeft className="h-4 w-4" />
              Portal
            </Link>
            <GameArt gameId={gameId} className="hidden h-11 w-11 sm:block" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-[#16203A] sm:text-xl">
                  {game.title}
                </h1>
                <span
                  className={`hidden rounded-full border px-2.5 py-0.5 text-xs font-bold sm:inline-block ${game.accentBadge}`}
                >
                  {game.category}
                </span>
              </div>
              <p className="text-xs font-medium text-[#52607D]">
                {game.subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-3 rounded-xl border-2 border-[#16203A] bg-amber-50 px-3 py-1.5 text-xs font-bold">
              <span>
                Skor{' '}
                <strong className="text-amber-700">{liveScore}</strong>
              </span>
              {streak > 0 && (
                <span className="inline-flex items-center gap-1 border-l-2 border-[#16203A]/15 pl-2.5 text-orange-600">
                  <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-600" />
                  {streak}x
                </span>
              )}
              <span className="hidden border-l-2 border-[#16203A]/15 pl-2.5 text-[#52607D] sm:inline">
                Terbaik <strong className="text-[#16203A]">{totalBestScore}</strong>
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                playClick();
                setGuideOpen(true);
              }}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-[#16203A]"
            >
              <BookOpen className="h-4 w-4 text-blue-600" />
              Panduan
            </button>

            <button
              type="button"
              onClick={() => {
                playClick();
                setLeaderboardOpen(true);
              }}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-amber-100 px-3 py-2 text-xs font-bold text-[#16203A]"
            >
              <Trophy className="h-4 w-4 text-amber-600" />
              Peringkat ({progress.earnedBadges.length}/3)
            </button>

            <SoundToggle />
          </div>
        </div>

        {/* Level Navigation & Progress Strip */}
        <div className="border-t-2 border-slate-200 bg-[#F7FAFF]">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-2">
              {game.levels.map((lvl) => {
                const isUnlocked =
                  unlockPreview || lvl.level <= progress.unlockedLevel;
                const isCompleted = progress.completedLevels.includes(lvl.level);
                const isActive = currentLevel === lvl.level;
                const stars = progress.stars[lvl.level] || 0;

                return (
                  <button
                    key={lvl.level}
                    type="button"
                    disabled={!isUnlocked}
                    onClick={() => {
                      playClick();
                      onSelectLevel(lvl.level);
                    }}
                    className={`tactile-btn inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                      isActive
                        ? 'bg-blue-600 text-white'
                        : isUnlocked
                          ? 'bg-white text-[#16203A]'
                          : 'bg-slate-200 text-slate-500'
                    }`}
                  >
                    {!isUnlocked ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : isCompleted ? (
                      <CheckCircle2
                        className={`h-3.5 w-3.5 ${
                          isActive ? 'text-emerald-200' : 'text-emerald-600'
                        }`}
                      />
                    ) : (
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isActive ? 'bg-amber-300' : 'bg-blue-500'
                        }`}
                      />
                    )}
                    <span>
                      Level {lvl.level}: {lvl.title}
                    </span>
                    {stars > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-amber-400">
                        <Star className="h-3.5 w-3.5 fill-amber-400" />
                        <span
                          className={isActive ? 'text-white' : 'text-[#16203A]'}
                        >
                          {stars}
                        </span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setUnlockPreview((v) => !v);
                }}
                title="Buka semua level sekaligus untuk pengujian"
                className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-2.5 py-1 text-xs font-bold transition ${
                  unlockPreview
                    ? 'border-emerald-700 bg-emerald-100 text-emerald-900'
                    : 'border-slate-300 bg-white text-[#52607D] hover:border-[#16203A] hover:text-[#16203A]'
                }`}
              >
                {unlockPreview ? (
                  <>
                    <Unlock className="h-3.5 w-3.5" />
                    Semua level terbuka
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    Buka semua level
                  </>
                )}
              </button>

              <div className="flex items-center gap-2">
                <div className="h-3 w-24 overflow-hidden rounded-full border-2 border-[#16203A] bg-white">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-[#16203A]">
                  {completedCount}/3
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Badge Unlocked Celebration Toast */}
      {toastBadges.length > 0 && (
        <div className="mx-auto mt-4 max-w-6xl px-4">
          <div className="animate-pop tactile-card-soft flex items-center justify-between gap-3 rounded-2xl bg-amber-100 px-4 py-3 text-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#16203A] bg-amber-300">
                <Sparkles className="h-5 w-5 text-[#16203A]" />
              </div>
              <div>
                <p className="font-bold text-[#16203A]">Badge baru terbuka!</p>
                <p className="text-xs font-medium text-[#52607D]">
                  {toastBadges.map((b) => `${b.icon} ${b.title}`).join('  ')}
                </p>
              </div>
            </div>
            {onClearBadgeToast && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  onClearBadgeToast();
                }}
                className="tactile-btn rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#16203A]"
              >
                Tutup
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Game Stage */}
      <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>

      {/* Serious Goal Strip */}
      <footer className="mx-auto max-w-6xl px-4 pb-8">
        <div className="tactile-card-soft flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 text-xs text-[#52607D]">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 shrink-0 text-blue-600" />
            <span>
              <strong className="text-[#16203A]">Fokus materi:</strong>{' '}
              {game.seriousGoal}
            </span>
          </div>
          <span className="font-semibold text-[#16203A]">
            Mekanik: {game.mechanic}
          </span>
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
