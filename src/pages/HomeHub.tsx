import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Cpu,
  Gamepad2,
  HeartPulse,
  Leaf,
  Play,
  RotateCcw,
  Shield,
  Target,
  Trophy,
  User,
  Wallet
} from 'lucide-react';
import { GAMES_CATALOG } from '../data/gamesCatalog';
import { useGamification } from '../store/gamification';
import type { GameId } from '../types/game';

const GAME_ICONS: Record<GameId, React.ReactNode> = {
  cybershield: <Shield className="h-6 w-6" />,
  ecosort: <Leaf className="h-6 w-6" />,
  algopath: <Cpu className="h-6 w-6" />,
  finsmart: <Wallet className="h-6 w-6" />,
  nutribalance: <HeartPulse className="h-6 w-6" />
};

export const HomeHub: React.FC = () => {
  const {
    state,
    setPlayerName,
    getGameTotalScore,
    getGlobalStats,
    resetAllProgress
  } = useGamification();
  const [nameInput, setNameInput] = useState(state.playerName);
  const [savedNotice, setSavedNotice] = useState(false);

  const stats = getGlobalStats();
  const overallProgressPercent = Math.round(
    (stats.completedLevelsCount / stats.totalLevelsCount) * 100
  );

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setPlayerName(nameInput);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Hero Header */}
      <header className="border-b border-slate-800/80 bg-gradient-to-b from-slate-900 to-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-10">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">
                <Gamepad2 className="h-4 w-4" />
                Proyek UAS Pengembangan Game • 5 Serious Game × 3 Level
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                Serious Game Hub
              </h1>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
                Portal pembelajaran interaktif berbasis web dengan 5 topik edukasi nyata,
                progresi 3 level bertingkat, sistem poin, badge, leaderboard lokal, dan
                panduan bermain di setiap game.
              </p>
            </div>

            {/* Player Name Card */}
            <div className="w-full rounded-2xl border border-slate-800 bg-slate-900/80 p-4 lg:w-80">
              <form onSubmit={handleSaveName} className="space-y-2.5">
                <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <User className="h-3.5 w-3.5 text-indigo-400" />
                  Nama Pemain (Leaderboard)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    maxLength={24}
                    className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                    placeholder="Masukkan nama..."
                  />
                  <button
                    type="submit"
                    className="rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500"
                  >
                    Simpan
                  </button>
                </div>
                {savedNotice && (
                  <p className="text-xs font-medium text-emerald-400">
                    Nama pemain disimpan!
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Global Gamification Stats */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <Trophy className="h-4 w-4 text-amber-400" />
                Total Skor
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-white">
                {stats.totalScore}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <Target className="h-4 w-4 text-indigo-400" />
                Progres Level
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-white">
                {stats.completedLevelsCount}
                <span className="text-sm font-normal text-slate-400">
                  /{stats.totalLevelsCount}
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <Award className="h-4 w-4 text-emerald-400" />
                Badge Terkumpul
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-white">
                {stats.earnedBadgesCount}
                <span className="text-sm font-normal text-slate-400">
                  /{stats.totalBadgesCount}
                </span>
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                <CheckCircle2 className="h-4 w-4 text-cyan-400" />
                Game Tamat
              </div>
              <p className="mt-1 font-mono text-2xl font-bold text-white">
                {stats.completedGamesCount}
                <span className="text-sm font-normal text-slate-400">/5</span>
              </p>
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="mt-4 flex items-center gap-3">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-cyan-400 to-emerald-400 transition-all duration-500"
                style={{ width: `${overallProgressPercent}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-slate-300">
              {overallProgressPercent}% Selesai
            </span>
          </div>
        </div>
      </header>

      {/* 5 Games Grid */}
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-bold text-white">Pilih Serious Game</h2>
          <button
            onClick={() => {
              if (window.confirm('Reset semua progres, skor, dan badge?')) {
                resetAllProgress();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:border-rose-500/40 hover:text-rose-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Progres
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {GAMES_CATALOG.map((game, index) => {
            const prog = state.games[game.id];
            const bestScore = getGameTotalScore(game.id);
            const completedLevels = prog.completedLevels.length;

            return (
              <div
                key={game.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5 transition hover:border-slate-700 hover:bg-slate-900"
              >
                <div>
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${game.accentGradient} text-white shadow-lg`}
                    >
                      {GAME_ICONS[game.id]}
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${game.accentBadge}`}
                    >
                      Game {index + 1} • {game.category}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{game.title}</h3>
                  <p className="text-xs font-medium text-slate-400">{game.subtitle}</p>
                  <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {game.seriousGoal}
                  </p>

                  {/* 3 Level Pills */}
                  <div className="mt-4 flex items-center gap-1.5">
                    {[1, 2, 3].map((lvl) => {
                      const done = prog.completedLevels.includes(lvl as 1 | 2 | 3);
                      return (
                        <div
                          key={lvl}
                          className={`flex-1 rounded-lg border px-2 py-1 text-center text-[11px] font-semibold ${
                            done
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                              : 'border-slate-800 bg-slate-950/60 text-slate-400'
                          }`}
                        >
                          Lv {lvl} {done ? '✓' : ''}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5 border-t border-slate-800/80 pt-4">
                  <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Skor: <strong className="text-amber-300">{bestScore}</strong>
                    </span>
                    <span>
                      Badge:{' '}
                      <strong className="text-white">
                        {prog.earnedBadges.length}/{game.badges.length}
                      </strong>
                    </span>
                    <span>
                      Level: <strong className="text-white">{completedLevels}/3</strong>
                    </span>
                  </div>

                  <Link
                    to={`/game/${game.id}`}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r ${game.accentGradient} px-4 py-2.5 text-sm font-bold text-white shadow-md transition hover:brightness-110`}
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Mainkan Sekarang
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
