import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Heart,
  Keyboard,
  Leaf,
  Pause,
  Play,
  RotateCcw,
  Star,
  Trash2
} from 'lucide-react';
import { GameShell } from '../../components/GameShell';
import { useGamification } from '../../store/gamification';
import type { LevelNumber } from '../../types/game';
import {
  BIN_CONFIGS,
  ECO_LEVELS,
  WASTE_ITEMS,
  type WasteCategory,
  type WasteItemDef
} from './wasteData';

type GamePhase = 'ready' | 'playing' | 'paused' | 'won' | 'lost';

interface FeedbackBanner {
  isCorrect: boolean;
  itemName: string;
  targetCategory: WasteCategory;
  reason: string;
  points?: number;
}

function pickNextItem(level: LevelNumber, lastId?: string): WasteItemDef {
  const pool = WASTE_ITEMS.filter((item) => item.minLevel <= level);
  // Slightly bias toward items introduced at the current level so players experience new challenges
  const weightedPool = [
    ...pool,
    ...pool.filter((item) => item.minLevel === level)
  ];
  const filtered = weightedPool.filter((i) => i.id !== lastId);
  const source = filtered.length > 0 ? filtered : pool;
  return source[Math.floor(Math.random() * source.length)];
}

export const EcoSortGame: React.FC = () => {
  const { completeLevel } = useGamification();

  const [currentLevel, setCurrentLevel] = useState<LevelNumber>(1);
  const [phase, setPhase] = useState<GamePhase>('ready');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [sortedCount, setSortedCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [itemX, setItemX] = useState(5);
  const [activeItem, setActiveItem] = useState<WasteItemDef>(() =>
    pickNextItem(1)
  );
  const [nextItem, setNextItem] = useState<WasteItemDef>(() =>
    pickNextItem(1)
  );
  const [feedback, setFeedback] = useState<FeedbackBanner | null>(null);
  const [badgeToast, setBadgeToast] = useState<string[]>([]);

  const config = ECO_LEVELS[currentLevel];

  const activeBins = useMemo(
    () => config.categories.map((id) => BIN_CONFIGS[id]),
    [config.categories]
  );

  // Refs for clean animation loop without stale closures
  const itemXRef = useRef(itemX);
  itemXRef.current = itemX;

  const activeItemRef = useRef(activeItem);
  activeItemRef.current = activeItem;

  const nextItemRef = useRef(nextItem);
  nextItemRef.current = nextItem;

  const livesRef = useRef(lives);
  livesRef.current = lives;

  const spawnNext = useCallback(
    (lvl: LevelNumber) => {
      const incoming = nextItemRef.current;
      setActiveItem(incoming);
      setNextItem(pickNextItem(lvl, incoming.id));
      setItemX(5);
      itemXRef.current = 5;
    },
    []
  );

  const resetLevelState = useCallback((lvl: LevelNumber) => {
    const first = pickNextItem(lvl);
    const second = pickNextItem(lvl, first.id);
    setCurrentLevel(lvl);
    setPhase('ready');
    setScore(0);
    setStreak(0);
    setLives(3);
    setSortedCount(0);
    setWrongCount(0);
    setItemX(5);
    itemXRef.current = 5;
    setActiveItem(first);
    setNextItem(second);
    setFeedback(null);
  }, []);

  const handleMissOrWrong = useCallback(
    (item: WasteItemDef, reasonPrefix: string) => {
      const nextLives = livesRef.current - 1;
      setLives(nextLives);
      setStreak(0);
      setWrongCount((w) => w + 1);
      setFeedback({
        isCorrect: false,
        itemName: item.name,
        targetCategory: item.category,
        reason: `${reasonPrefix} ${item.reason}`
      });

      if (nextLives <= 0) {
        setPhase('lost');
      } else {
        spawnNext(currentLevel);
      }
    },
    [currentLevel, spawnNext]
  );

  // Conveyor belt animation loop
  useEffect(() => {
    if (phase !== 'playing') return;

    let rafId = 0;
    let lastTs = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.1);
      lastTs = now;

      const nextPos = itemXRef.current + config.speedPercentPerSec * dt;
      if (nextPos >= 94) {
        handleMissOrWrong(
          activeItemRef.current,
          `${activeItemRef.current.name} terlewat dari konveyor!`
        );
      } else {
        itemXRef.current = nextPos;
        setItemX(nextPos);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, config.speedPercentPerSec, handleMissOrWrong]);

  const handleSort = useCallback(
    (binId: WasteCategory) => {
      if (phase !== 'playing') return;
      const item = activeItemRef.current;

      if (item.category === binId) {
        const nextStreak = streak + 1;
        const speedBonus = Math.max(5, Math.round((100 - itemXRef.current) * 0.4));
        const gained = 80 + (nextStreak - 1) * 15 + speedBonus;
        const nextScore = score + gained;
        const nextSorted = sortedCount + 1;

        setScore(nextScore);
        setStreak(nextStreak);
        setSortedCount(nextSorted);
        setFeedback({
          isCorrect: true,
          itemName: item.name,
          targetCategory: item.category,
          reason: item.reason,
          points: gained
        });

        if (nextSorted >= config.targetItems) {
          const stars =
            lives === 3 && wrongCount === 0 ? 3 : lives >= 2 ? 2 : 1;
          const unlocked = completeLevel(
            'ecosort',
            currentLevel,
            nextScore,
            stars
          );
          if (unlocked.length > 0) {
            setBadgeToast(unlocked);
          }
          setPhase('won');
        } else {
          spawnNext(currentLevel);
        }
      } else {
        handleMissOrWrong(
          item,
          `Salah tong! ${item.name} seharusnya masuk ${BIN_CONFIGS[item.category].label}.`
        );
      }
    },
    [
      phase,
      streak,
      score,
      sortedCount,
      config.targetItems,
      lives,
      wrongCount,
      completeLevel,
      currentLevel,
      spawnNext,
      handleMissOrWrong
    ]
  );

  // Keyboard shortcuts 1..4 for fast arcade sorting
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase !== 'playing') return;
      const idx = ['1', '2', '3', '4'].indexOf(e.key);
      if (idx !== -1 && activeBins[idx]) {
        e.preventDefault();
        handleSort(activeBins[idx].id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, activeBins, handleSort]);

  const targetProgress = Math.min(
    100,
    Math.round((sortedCount / config.targetItems) * 100)
  );

  return (
    <GameShell
      gameId="ecosort"
      currentLevel={currentLevel}
      onSelectLevel={resetLevelState}
      liveScore={score}
      streak={streak}
      badgeToast={badgeToast}
      onClearBadgeToast={() => setBadgeToast([])}
    >
      {/* Top HUD */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`h-5 w-5 transition ${
                  i < lives ? 'fill-rose-500 text-rose-500' : 'text-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-semibold text-slate-300">
              Target: {sortedCount}/{config.targetItems}
            </span>
            <div className="h-2.5 w-28 overflow-hidden rounded-full bg-slate-800 sm:w-40">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-300"
                style={{ width: `${targetProgress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 text-xs text-slate-400 md:flex">
            <Keyboard className="h-3.5 w-3.5 text-emerald-400" />
            Shortcut tombol <span className="font-mono text-slate-200">1–{activeBins.length}</span>
          </div>

          {(phase === 'playing' || phase === 'paused') && (
            <button
              type="button"
              onClick={() =>
                setPhase((p) => (p === 'playing' ? 'paused' : 'playing'))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-100 hover:bg-slate-700"
            >
              {phase === 'playing' ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Jeda
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5" /> Lanjut
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Ready / Won / Lost Overlay Cards */}
      {phase === 'ready' ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
            <Leaf className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            Level {currentLevel}: {config.title}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-300">
            {config.description}
          </p>

          <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {activeBins.map((bin) => (
              <div
                key={bin.id}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-center"
              >
                <div className="text-2xl">{bin.icon}</div>
                <p className="mt-1 text-xs font-bold text-white">{bin.label}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {bin.shortHint}
                </p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPhase('playing')}
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-emerald-500"
          >
            <Play className="h-4 w-4 fill-current" />
            Jalankan Konveyor ({config.targetItems} Sampah)
          </button>
        </div>
      ) : phase === 'won' ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            Level {currentLevel} Bersih Total!
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Berhasil memilah {sortedCount} item sampah dengan {wrongCount}{' '}
            kesalahan.
          </p>

          <div className="my-5 flex justify-center gap-2">
            {[1, 2, 3].map((s) => {
              const earnedStars =
                lives === 3 && wrongCount === 0 ? 3 : lives >= 2 ? 2 : 1;
              return (
                <Star
                  key={s}
                  className={`h-8 w-8 ${
                    s <= earnedStars
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-700'
                  }`}
                />
              );
            })}
          </div>

          <div className="mx-auto mb-6 max-w-xs rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs text-slate-400">Total Skor Level</p>
            <p className="font-mono text-2xl font-bold text-amber-300">
              {score}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => resetLevelState(currentLevel)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              Main Lagi
            </button>
            {currentLevel < 3 ? (
              <button
                type="button"
                onClick={() =>
                  resetLevelState((currentLevel + 1) as LevelNumber)
                }
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-500"
              >
                Lanjut ke Level {currentLevel + 1}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Kembali ke Portal Game
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      ) : phase === 'lost' ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
            <Trash2 className="h-9 w-9" />
          </div>
          <h2 className="text-2xl font-extrabold text-white">
            Konveyor Kewalahan!
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Terlalu banyak sampah salah pilah atau terlewat di Level{' '}
            {currentLevel}. Cek lagi kategori sampah dan coba ulang!
          </p>
          {feedback && (
            <div className="mx-auto mt-4 max-w-md rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
              {feedback.reason}
            </div>
          )}
          <button
            type="button"
            onClick={() => resetLevelState(currentLevel)}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500"
          >
            <RotateCcw className="h-4 w-4" />
            Ulangi Level {currentLevel}
          </button>
        </div>
      ) : (
        /* Active Conveyor Gameplay */
        <div className="space-y-5">
          {/* Conveyor Stage */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 p-5 shadow-xl">
            <div className="mb-3 flex items-center justify-between text-xs text-slate-400">
              <span>Jalur Konveyor — Pilih tong sebelum menyentuh batas merah!</span>
              <span className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1 text-slate-300">
                Berikutnya: {nextItem.emoji} {nextItem.name}
              </span>
            </div>

            {/* Conveyor Track */}
            <div className="relative h-40 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              {/* Belt stripes */}
              <div className="absolute inset-x-0 bottom-0 h-5 border-t border-slate-700 bg-[repeating-linear-gradient(90deg,#1e293b_0px,#1e293b_20px,#0f172a_20px,#0f172a_40px)]" />

              {/* Danger Zone on the Right */}
              <div className="absolute inset-y-0 right-0 flex w-10 items-center justify-center border-l-2 border-dashed border-rose-500/60 bg-rose-500/10">
                <span className="-rotate-90 whitespace-nowrap text-[10px] font-bold uppercase tracking-widest text-rose-400">
                  Batas
                </span>
              </div>

              {/* Moving Item Card */}
              <div
                className="absolute top-1/2 -translate-y-1/2 select-none"
                style={{ left: `${Math.max(2, itemX * 0.74)}%` }}
              >
                <div className="flex w-36 flex-col items-center rounded-2xl border border-slate-700 bg-slate-900 px-3 py-3 text-center shadow-2xl">
                  <span className="text-4xl leading-none">
                    {activeItem.emoji}
                  </span>
                  <span className="mt-2 text-xs font-bold leading-tight text-white">
                    {activeItem.name}
                  </span>
                </div>
              </div>

              {/* Pause Overlay */}
              {phase === 'paused' && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-950/80 backdrop-blur-xs">
                  <p className="text-lg font-bold text-white">Permainan Dijeda</p>
                  <button
                    type="button"
                    onClick={() => setPhase('playing')}
                    className="mt-3 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Lanjutkan
                  </button>
                </div>
              )}
            </div>

            {/* Edu Feedback Strip */}
            <div className="mt-4 min-h-[54px]">
              {feedback ? (
                <div
                  className={`flex items-start gap-2.5 rounded-xl border px-4 py-2.5 text-xs ${
                    feedback.isCorrect
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                      : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                  }`}
                >
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
                  )}
                  <div>
                    <span className="font-bold">
                      {feedback.isCorrect
                        ? `Benar! ${feedback.itemName} → ${BIN_CONFIGS[feedback.targetCategory].label} (+${feedback.points} pts)`
                        : 'Kurang Tepat!'}
                    </span>{' '}
                    <span className="text-slate-200">{feedback.reason}</span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3 text-xs text-slate-400">
                  Klik salah satu tong sampah di bawah (atau tekan angka 1–
                  {activeBins.length}) untuk memilah{' '}
                  <strong className="mx-1 text-white">{activeItem.name}</strong>.
                </div>
              )}
            </div>
          </div>

          {/* Interactive Sorting Bins */}
          <div
            className={`grid grid-cols-2 gap-3 ${
              activeBins.length === 3
                ? 'sm:grid-cols-3'
                : activeBins.length === 4
                  ? 'sm:grid-cols-4'
                  : 'sm:grid-cols-2'
            }`}
          >
            {activeBins.map((bin, idx) => (
              <button
                key={bin.id}
                type="button"
                disabled={phase !== 'playing'}
                onClick={() => handleSort(bin.id)}
                className={`group relative flex flex-col items-center rounded-2xl border bg-slate-900/90 p-4 text-center transition active:scale-[0.98] disabled:opacity-50 ${bin.borderClass}`}
              >
                <span className="absolute right-3 top-3 rounded-md border border-slate-700 bg-slate-950 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-400">
                  {idx + 1}
                </span>
                <div
                  className={`mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${bin.colorClass} text-2xl shadow-lg transition group-hover:scale-105`}
                >
                  {bin.icon}
                </div>
                <span className="text-sm font-extrabold text-white">
                  {bin.label}
                </span>
                <span className="mt-0.5 text-[11px] text-slate-400">
                  {bin.shortHint}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </GameShell>
  );
};
