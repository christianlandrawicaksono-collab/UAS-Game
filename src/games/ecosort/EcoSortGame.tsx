import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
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
  celebrateWin,
  playClick,
  playCorrect,
  playWrong
} from '../../utils/sound';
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

const BIN_TACTILE_COLORS: Record<WasteCategory, { card: string; badge: string }> = {
  organik: {
    card: 'bg-emerald-100 hover:bg-emerald-200 text-emerald-950',
    badge: 'bg-emerald-600 text-white'
  },
  anorganik: {
    card: 'bg-sky-100 hover:bg-sky-200 text-sky-950',
    badge: 'bg-blue-600 text-white'
  },
  b3: {
    card: 'bg-rose-100 hover:bg-rose-200 text-rose-950',
    badge: 'bg-rose-600 text-white'
  },
  residu: {
    card: 'bg-slate-200 hover:bg-slate-300 text-slate-900',
    badge: 'bg-slate-700 text-white'
  }
};

function pickNextItem(level: LevelNumber, lastId?: string): WasteItemDef {
  const pool = WASTE_ITEMS.filter((item) => item.minLevel <= level);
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
  const [shakeKey, setShakeKey] = useState(0);

  const config = ECO_LEVELS[currentLevel];

  const activeBins = useMemo(
    () => config.categories.map((id) => BIN_CONFIGS[id]),
    [config.categories]
  );

  const itemXRef = useRef(itemX);
  itemXRef.current = itemX;

  const activeItemRef = useRef(activeItem);
  activeItemRef.current = activeItem;

  const nextItemRef = useRef(nextItem);
  nextItemRef.current = nextItem;

  const livesRef = useRef(lives);
  livesRef.current = lives;

  const spawnNext = useCallback((lvl: LevelNumber) => {
    const incoming = nextItemRef.current;
    setActiveItem(incoming);
    setNextItem(pickNextItem(lvl, incoming.id));
    setItemX(5);
    itemXRef.current = 5;
  }, []);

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
      playWrong();
      setShakeKey((k) => k + 1);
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
          `${activeItemRef.current.name} melewati ujung konveyor.`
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
        playCorrect();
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
          celebrateWin();
          setPhase('won');
        } else {
          spawnNext(currentLevel);
        }
      } else {
        handleMissOrWrong(
          item,
          `Salah tong. ${item.name} seharusnya masuk ${BIN_CONFIGS[item.category].label}.`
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
      {/* Top Status Strip */}
      <div className="tactile-card-soft mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5" aria-label="Sisa nyawa">
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`h-5 w-5 transition ${
                  i < lives
                    ? 'fill-rose-500 text-[#16203A]'
                    : 'fill-slate-200 text-slate-400'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs font-bold text-[#16203A]">
              Terpilah {sortedCount} / {config.targetItems}
            </span>
            <div className="h-3.5 w-32 overflow-hidden rounded-full border-2 border-[#16203A] bg-slate-100 sm:w-44">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                style={{ width: `${targetProgress}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-1.5 text-xs font-semibold text-[#52607D] md:flex">
            <Keyboard className="h-4 w-4 text-emerald-600" />
            Tombol angka 1 sampai {activeBins.length} di keyboard
          </div>

          {(phase === 'playing' || phase === 'paused') && (
            <button
              type="button"
              onClick={() => {
                playClick();
                setPhase((p) => (p === 'playing' ? 'paused' : 'playing'));
              }}
              className="tactile-btn inline-flex items-center gap-1.5 rounded-xl bg-amber-200 px-3.5 py-1.5 text-xs font-bold text-[#16203A]"
            >
              {phase === 'playing' ? (
                <>
                  <Pause className="h-3.5 w-3.5" /> Jeda
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 fill-current" /> Lanjut
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {phase === 'ready' ? (
        <div className="animate-pop tactile-card rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#16203A] bg-emerald-200 text-emerald-900">
            <Leaf className="h-8 w-8" />
          </div>
          <h2 className="text-3xl font-bold text-[#16203A]">
            Level {currentLevel}: {config.title}
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-[#52607D]">
            {config.description}
          </p>

          <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {activeBins.map((bin) => (
              <div
                key={bin.id}
                className={`rounded-2xl border-2 border-[#16203A] p-3 text-center ${BIN_TACTILE_COLORS[bin.id].card}`}
              >
                <div className="text-3xl">{bin.icon}</div>
                <p className="mt-1 text-sm font-bold">{bin.label}</p>
                <p className="mt-0.5 text-xs opacity-80">{bin.shortHint}</p>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              playClick();
              setPhase('playing');
            }}
            className="tactile-btn mt-7 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white"
          >
            <Play className="h-4 w-4 fill-current" />
            Jalankan konveyor ({config.targetItems} sampah)
          </button>
        </div>
      ) : phase === 'won' ? (
        <div className="animate-pop tactile-card rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#16203A] bg-emerald-200 text-emerald-900">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h2 className="text-3xl font-bold text-[#16203A]">
            Level {currentLevel} bersih tuntas!
          </h2>
          <p className="mt-1 text-sm font-medium text-[#52607D]">
            Kamu memilah {sortedCount} item sampah dengan {wrongCount} kesalahan.
          </p>

          <div className="my-5 flex justify-center gap-2">
            {[1, 2, 3].map((s) => {
              const earnedStars =
                lives === 3 && wrongCount === 0 ? 3 : lives >= 2 ? 2 : 1;
              return (
                <Star
                  key={s}
                  className={`h-9 w-9 ${
                    s <= earnedStars
                      ? 'fill-amber-400 text-[#16203A]'
                      : 'fill-slate-200 text-slate-400'
                  }`}
                />
              );
            })}
          </div>

          <div className="mx-auto mb-6 max-w-xs rounded-2xl border-2 border-[#16203A] bg-amber-50 p-3.5">
            <p className="text-xs font-semibold text-[#52607D]">
              Total skor level
            </p>
            <p className="font-display text-3xl font-bold text-amber-700">
              {score}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                playClick();
                resetLevelState(currentLevel);
              }}
              className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-[#16203A]"
            >
              <RotateCcw className="h-4 w-4" />
              Main lagi
            </button>
            {currentLevel < 3 ? (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  resetLevelState((currentLevel + 1) as LevelNumber);
                }}
                className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Lanjut ke Level {currentLevel + 1}
              </button>
            ) : (
              <Link
                to="/"
                onClick={() => playClick()}
                className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Kembali ke portal
              </Link>
            )}
          </div>
        </div>
      ) : phase === 'lost' ? (
        <div className="animate-pop tactile-card rounded-3xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#16203A] bg-rose-200 text-rose-900">
            <Trash2 className="h-9 w-9" />
          </div>
          <h2 className="text-3xl font-bold text-[#16203A]">
            Konveyor macet
          </h2>
          <p className="mt-1 text-sm font-medium text-[#52607D]">
            Terlalu banyak sampah salah pilah atau melewati batas di Level{' '}
            {currentLevel}.
          </p>
          {feedback && (
            <div className="mx-auto mt-4 max-w-md rounded-2xl border-2 border-rose-500 bg-rose-50 p-3.5 text-xs font-semibold text-rose-900">
              {feedback.reason}
            </div>
          )}
          <button
            type="button"
            onClick={() => {
              playClick();
              resetLevelState(currentLevel);
            }}
            className="tactile-btn mt-6 inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            <RotateCcw className="h-4 w-4" />
            Ulangi Level {currentLevel}
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Conveyor Belt Stage */}
          <div
            key={shakeKey}
            className={`tactile-card overflow-hidden rounded-3xl p-5 ${
              feedback && !feedback.isCorrect ? 'animate-shake' : ''
            }`}
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-bold text-[#52607D]">
              <span>Pilah sampah sebelum mencapai garis merah di ujung kanan</span>
              <span className="rounded-xl border-2 border-[#16203A] bg-amber-100 px-3 py-1 text-[#16203A]">
                Berikutnya: {nextItem.emoji} {nextItem.name}
              </span>
            </div>

            {/* Bright Factory Conveyor Track */}
            <div className="relative h-44 overflow-hidden rounded-2xl border-2 border-[#16203A] bg-[#F4F8FF]">
              {/* Danger Red Zone */}
              <div className="absolute inset-y-0 right-0 flex w-12 items-center justify-center border-l-2 border-dashed border-rose-600 bg-rose-100">
                <span className="-rotate-90 whitespace-nowrap text-xs font-extrabold text-rose-700">
                  Batas
                </span>
              </div>

              {/* Moving Waste Card */}
              <div
                className="absolute top-[42%] -translate-y-1/2 select-none"
                style={{ left: `${Math.max(2, itemX * 0.74)}%` }}
              >
                <div className="flex w-36 flex-col items-center rounded-2xl border-2 border-[#16203A] bg-white px-3 py-3 text-center shadow-[0_5px_0_#16203A]">
                  <span className="text-4xl leading-none">
                    {activeItem.emoji}
                  </span>
                  <span className="mt-2 text-xs font-extrabold leading-tight text-[#16203A]">
                    {activeItem.name}
                  </span>
                </div>
              </div>

              {/* Animated Rolling Conveyor Belt Base */}
              <div
                className={`absolute inset-x-0 bottom-0 h-7 border-t-2 border-[#16203A] ${
                  phase === 'playing' ? 'animate-belt' : 'animate-belt-paused'
                }`}
              />

              {/* Pause Overlay */}
              {phase === 'paused' && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/85 backdrop-blur-xs">
                  <p className="font-display text-2xl font-bold text-[#16203A]">
                    Konveyor dijeda
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setPhase('playing');
                    }}
                    className="tactile-btn mt-3 inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Lanjutkan
                  </button>
                </div>
              )}
            </div>

            {/* Educational Feedback Strip */}
            <div className="mt-4 min-h-[54px]">
              {feedback ? (
                <div
                  className={`flex items-start gap-2.5 rounded-2xl border-2 px-4 py-3 text-xs font-semibold ${
                    feedback.isCorrect
                      ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                      : 'border-rose-700 bg-rose-50 text-rose-950'
                  }`}
                >
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  )}
                  <div>
                    <span className="font-extrabold">
                      {feedback.isCorrect
                        ? `Benar! ${feedback.itemName} masuk ${BIN_CONFIGS[feedback.targetCategory].label} (+${feedback.points} poin). `
                        : 'Kurang tepat. '}
                    </span>
                    <span>{feedback.reason}</span>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-xs font-semibold text-[#52607D]">
                  Pilih tong sampah di bawah untuk memilah{' '}
                  <strong className="text-[#16203A]">{activeItem.name}</strong>.
                </div>
              )}
            </div>
          </div>

          {/* 3D Tactile Sorting Bins */}
          <div
            className={`grid grid-cols-2 gap-3.5 ${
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
                className={`tactile-btn relative flex flex-col items-center rounded-3xl p-4 text-center ${BIN_TACTILE_COLORS[bin.id].card}`}
              >
                <span className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-lg border-2 border-[#16203A] bg-white text-xs font-extrabold text-[#16203A]">
                  {idx + 1}
                </span>
                <div
                  className={`mb-2 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#16203A] text-2xl ${BIN_TACTILE_COLORS[bin.id].badge}`}
                >
                  {bin.icon}
                </div>
                <span className="font-display text-base font-bold">
                  {bin.label}
                </span>
                <span className="mt-0.5 text-xs font-medium opacity-80">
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
