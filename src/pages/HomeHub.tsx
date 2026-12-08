import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Play,
  RotateCcw,
  Star,
  Target,
  Trophy,
  User
} from 'lucide-react';
import { GameArt } from '../components/GameArt';
import { SoundToggle } from '../components/SoundToggle';
import { GAMES_CATALOG, GAMES_MAP } from '../data/gamesCatalog';
import { useGamification } from '../store/gamification';
import type { GameId } from '../types/game';
import { playClick, playPop } from '../utils/sound';

const CARD_SURFACE_STYLES: Record<
  GameId,
  { surface: string; button: string; badge: string }
> = {
  cybershield: {
    surface: 'bg-blue-50',
    button: 'bg-blue-600 text-white',
    badge: 'bg-blue-200 text-blue-950'
  },
  ecosort: {
    surface: 'bg-emerald-50',
    button: 'bg-emerald-600 text-white',
    badge: 'bg-emerald-200 text-emerald-950'
  },
  algopath: {
    surface: 'bg-violet-50',
    button: 'bg-violet-600 text-white',
    badge: 'bg-violet-200 text-violet-950'
  },
  finsmart: {
    surface: 'bg-amber-50',
    button: 'bg-amber-500 text-[#16203A]',
    badge: 'bg-amber-200 text-amber-950'
  },
  nutribalance: {
    surface: 'bg-rose-50',
    button: 'bg-rose-600 text-white',
    badge: 'bg-rose-200 text-rose-950'
  }
};

export const HomeHub: React.FC = () => {
  const {
    state,
    setPlayerName,
    getGameTotalScore,
    getGlobalStats,
    resetAllProgress
  } = useGamification();

  const [selectedId, setSelectedId] = useState<GameId>('cybershield');
  const [nameInput, setNameInput] = useState(state.playerName);
  const [savedNotice, setSavedNotice] = useState(false);

  const stats = getGlobalStats();
  const overallProgressPercent = Math.round(
    (stats.completedLevelsCount / stats.totalLevelsCount) * 100
  );

  const featuredGame = GAMES_MAP[selectedId];
  const featuredProgress = state.games[selectedId];
  const featuredTheme = CARD_SURFACE_STYLES[selectedId];

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setPlayerName(nameInput);
    playPop();
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="min-h-screen text-[#16203A]">
      {/* Compact Top Navigation Bar */}
      <nav className="sticky top-0 z-30 border-b-2 border-[#16203A] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#16203A] bg-blue-600 font-display text-lg font-bold text-white shadow-[0_3px_0_#16203A]">
              M
            </div>
            <div>
              <span className="font-display text-xl font-bold text-[#16203A]">
                MainSerius
              </span>
              <span className="ml-2 hidden rounded-full border-2 border-[#16203A] bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-[#16203A] sm:inline-block">
                5 game edukatif
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-3 rounded-xl border-2 border-[#16203A] bg-[#F7FAFF] px-3 py-1.5 text-xs font-bold">
              <span className="inline-flex items-center gap-1">
                <Trophy className="h-4 w-4 text-amber-500" />
                {stats.totalScore} poin
              </span>
              <span className="inline-flex items-center gap-1 border-l-2 border-slate-300 pl-2.5">
                <Target className="h-4 w-4 text-blue-600" />
                {stats.completedLevelsCount}/{stats.totalLevelsCount} level
              </span>
              <span className="hidden items-center gap-1 border-l-2 border-slate-300 pl-2.5 sm:inline-flex">
                <Award className="h-4 w-4 text-emerald-600" />
                {stats.earnedBadgesCount}/{stats.totalBadgesCount} badge
              </span>
            </div>
            <SoundToggle />
          </div>
        </div>
      </nav>

      {/* Hero Section with Interactive Toybox Live Preview */}
      <section className="mx-auto max-w-6xl px-4 pb-6 pt-8">
        <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
          {/* Left Hero Copy + Player Profile */}
          <div className="flex flex-col justify-between lg:col-span-6">
            <div>
              <h1 className="text-4xl font-bold leading-tight text-[#16203A] sm:text-5xl">
                Belajar keterampilan nyata lewat lima game interaktif.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-[#52607D]">
                Setiap game memiliki tiga tingkat kesulitan, sistem skor, badge,
                peringkat lokal, dan panduan singkat. Sorot kartu game untuk
                melihat pratinjau misinya atau langsung mulai bermain.
              </p>

              {/* Overall Progress Bar */}
              <div className="tactile-card-soft mt-6 rounded-2xl p-4">
                <div className="mb-2 flex items-center justify-between text-sm font-bold">
                  <span>Progres seluruh portal</span>
                  <span className="text-blue-700">
                    {stats.completedGamesCount} dari 5 game tamat ({overallProgressPercent}%)
                  </span>
                </div>
                <div className="h-4 w-full overflow-hidden rounded-full border-2 border-[#16203A] bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${overallProgressPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Inline Player Name Editor */}
            <form
              onSubmit={handleSaveName}
              className="mt-5 flex flex-wrap items-center gap-2.5"
            >
              <div className="flex min-w-[220px] flex-1 items-center gap-2 rounded-2xl border-2 border-[#16203A] bg-white px-3.5 py-2 shadow-[0_3px_0_#16203A]">
                <User className="h-4 w-4 shrink-0 text-blue-600" />
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  maxLength={24}
                  aria-label="Nama pemain"
                  placeholder="Nama untuk leaderboard"
                  className="w-full bg-transparent text-sm font-bold text-[#16203A] outline-none placeholder:font-medium placeholder:text-slate-400"
                />
              </div>
              <button
                type="submit"
                className="tactile-btn rounded-2xl bg-amber-300 px-4 py-2.5 text-sm font-bold text-[#16203A]"
              >
                {savedNotice ? 'Nama disimpan' : 'Simpan nama'}
              </button>
              <button
                type="button"
                onClick={() => {
                  playClick();
                  if (
                    window.confirm(
                      'Reset semua skor, level terbuka, dan badge yang sudah dikumpulkan?'
                    )
                  ) {
                    resetAllProgress();
                  }
                }}
                title="Reset semua progres"
                className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2.5 text-sm font-bold text-[#52607D]"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </button>
            </form>
          </div>

          {/* Right Centerpiece: Interactive Live Game Preview Stage */}
          <div className="lg:col-span-6">
            <div
              key={featuredGame.id}
              className={`animate-pop tactile-card flex h-full flex-col justify-between rounded-3xl p-6 ${featuredTheme.surface}`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full border-2 border-[#16203A] px-3 py-1 text-xs font-bold ${featuredTheme.badge}`}
                  >
                    Sorotan: {featuredGame.category}
                  </span>
                  <span className="text-xs font-bold text-[#52607D]">
                    Mekanik: {featuredGame.mechanic}
                  </span>
                </div>

                <div className="mt-4 flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <GameArt
                    gameId={featuredGame.id}
                    className="h-28 w-28 shrink-0"
                  />
                  <div>
                    <h2 className="text-3xl font-bold text-[#16203A]">
                      {featuredGame.title}
                    </h2>
                    <p className="mt-1 text-sm font-medium text-[#52607D]">
                      {featuredGame.seriousGoal}
                    </p>
                  </div>
                </div>

                {/* Preview 3 Levels */}
                <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {featuredGame.levels.map((lvl) => {
                    const done = featuredProgress.completedLevels.includes(
                      lvl.level
                    );
                    const stars = featuredProgress.stars[lvl.level] || 0;
                    return (
                      <div
                        key={lvl.level}
                        className={`rounded-2xl border-2 p-3 ${
                          done
                            ? 'border-[#16203A] bg-white'
                            : 'border-[#16203A]/20 bg-white/75'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-[#16203A]">
                            Level {lvl.level}
                          </span>
                          {done ? (
                            <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
                              {stars}
                            </span>
                          ) : (
                            <span className="text-[11px] font-semibold text-[#52607D]">
                              Siap
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs font-bold text-[#16203A]">
                          {lvl.title}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t-2 border-[#16203A]/15 pt-4">
                <div className="flex items-center gap-4 text-xs font-bold text-[#16203A]">
                  <span>
                    Skor terbaik:{' '}
                    <strong className="text-blue-700">
                      {getGameTotalScore(featuredGame.id)}
                    </strong>
                  </span>
                  <span>
                    Badge: {featuredProgress.earnedBadges.length}/3
                  </span>
                </div>

                <Link
                  to={`/game/${featuredGame.id}`}
                  onClick={() => playClick()}
                  className={`tactile-btn inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 text-sm font-bold ${featuredTheme.button}`}
                >
                  <Play className="h-4 w-4 fill-current" />
                  Mainkan {featuredGame.title}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento 2+3 Game Cartridges Section (Zero Empty Slot!) */}
      <main className="mx-auto max-w-6xl px-4 pb-12 pt-4">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[#16203A]">
              Pilih cartridge game
            </h2>
            <p className="text-sm text-[#52607D]">
              Klik kartu untuk pratinjau atau langsung tekan tombol main.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {GAMES_CATALOG.map((game, index) => {
            const prog = state.games[game.id];
            const bestScore = getGameTotalScore(game.id);
            const theme = CARD_SURFACE_STYLES[game.id];
            const isSelected = selectedId === game.id;
            const spanClass = index < 2 ? 'lg:col-span-3' : 'lg:col-span-2';

            return (
              <div
                key={game.id}
                onMouseEnter={() => setSelectedId(game.id)}
                onClick={() => setSelectedId(game.id)}
                className={`tactile-card flex cursor-pointer flex-col justify-between rounded-3xl p-5 transition ${spanClass} ${
                  isSelected
                    ? `${theme.surface} ring-4 ring-blue-500/25`
                    : 'bg-white hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <GameArt
                      gameId={game.id}
                      className={index < 2 ? 'h-20 w-20' : 'h-16 w-16'}
                    />
                    <span
                      className={`rounded-full border-2 border-[#16203A] px-2.5 py-0.5 text-xs font-bold ${theme.badge}`}
                    >
                      {game.category}
                    </span>
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-[#16203A]">
                    {game.title}
                  </h3>
                  <p className="text-xs font-semibold text-[#52607D]">
                    {game.subtitle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#16203A]/85">
                    {game.seriousGoal}
                  </p>

                  {/* Level Chips */}
                  <div className="mt-4 flex gap-1.5">
                    {([1, 2, 3] as const).map((lvl) => {
                      const done = prog.completedLevels.includes(lvl);
                      return (
                        <div
                          key={lvl}
                          className={`flex flex-1 items-center justify-center gap-1 rounded-xl border-2 px-2 py-1 text-xs font-bold ${
                            done
                              ? 'border-[#16203A] bg-emerald-200 text-emerald-950'
                              : 'border-slate-200 bg-white text-[#52607D]'
                          }`}
                        >
                          {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                          <span>Lv {lvl}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-slate-200 pt-4">
                  <div className="text-xs font-bold text-[#52607D]">
                    Skor <strong className="text-[#16203A]">{bestScore}</strong>{' '}
                    / Badge{' '}
                    <strong className="text-[#16203A]">
                      {prog.earnedBadges.length}/3
                    </strong>
                  </div>

                  <Link
                    to={`/game/${game.id}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      playClick();
                    }}
                    className={`tactile-btn inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold ${theme.button}`}
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    Mainkan
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
};
