import React, { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  HeartPulse,
  PiggyBank,
  RotateCcw,
  Star,
  Wallet,
  XCircle
} from 'lucide-react';
import { GameShell } from '../../components/GameShell';
import { useGamification } from '../../store/gamification';
import type { LevelNumber } from '../../types/game';
import {
  FIN_LEVELS,
  formatIDR,
  type EventChoice
} from './financeData';

type FinPhase = 'allocate' | 'playing' | 'result';

export const FinSmartGame: React.FC = () => {
  const { completeLevel } = useGamification();

  const [currentLevel, setCurrentLevel] = useState<LevelNumber>(1);
  const config = FIN_LEVELS[currentLevel];

  const [phase, setPhase] = useState<FinPhase>('allocate');
  const [needsAlloc, setNeedsAlloc] = useState(config.minNeeds);
  const [savingsAlloc, setSavingsAlloc] = useState(config.targetSavings);

  const [weekIdx, setWeekIdx] = useState(0);
  const [walletCash, setWalletCash] = useState(0);
  const [savings, setSavings] = useState(0);
  const [debt, setDebt] = useState(0);
  const [wellbeing, setWellbeing] = useState(75);
  const [score, setScore] = useState(0);
  const [wiseCount, setWiseCount] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<EventChoice | null>(
    null
  );
  const [badgeToast, setBadgeToast] = useState<string[]>([]);

  const wantsCash = Math.max(0, config.income - needsAlloc - savingsAlloc);

  const resetLevel = useCallback((lvl: LevelNumber) => {
    const nextCfg = FIN_LEVELS[lvl];
    setCurrentLevel(lvl);
    setPhase('allocate');
    setNeedsAlloc(nextCfg.minNeeds);
    setSavingsAlloc(
      Math.min(nextCfg.targetSavings, nextCfg.income - nextCfg.minNeeds)
    );
    setWeekIdx(0);
    setWalletCash(0);
    setSavings(0);
    setDebt(0);
    setWellbeing(75);
    setScore(0);
    setWiseCount(0);
    setSelectedChoice(null);
  }, []);

  const handleNeedsChange = (val: number) => {
    const clamped = Math.max(config.minNeeds, Math.min(config.income, val));
    setNeedsAlloc(clamped);
    if (clamped + savingsAlloc > config.income) {
      setSavingsAlloc(Math.max(0, config.income - clamped));
    }
  };

  const handleSavingsChange = (val: number) => {
    const maxAllowed = config.income - needsAlloc;
    setSavingsAlloc(Math.max(0, Math.min(maxAllowed, val)));
  };

  const handleStartMonth = () => {
    setWalletCash(wantsCash);
    setSavings(savingsAlloc);
    setDebt(0);
    setWellbeing(75);
    setWeekIdx(0);
    setScore(100); // initial discipline baseline
    setWiseCount(0);
    setSelectedChoice(null);
    setPhase('playing');
  };

  const currentEvent = config.events[weekIdx];

  const handleSelectChoice = (choice: EventChoice) => {
    if (selectedChoice !== null) return;

    const nextCash = walletCash + choice.cashDelta;
    const nextSavings = savings + choice.savingsDelta;
    const nextDebt = Math.max(0, debt + choice.debtDelta);
    const nextWell = Math.max(0, Math.min(100, wellbeing + choice.wellbeingDelta));

    setWalletCash(nextCash);
    setSavings(nextSavings);
    setDebt(nextDebt);
    setWellbeing(nextWell);
    setSelectedChoice(choice);

    if (choice.isWise) {
      setWiseCount((c) => c + 1);
      setScore((s) => s + 150);
    } else {
      setScore((s) => Math.max(50, s + 25));
    }
  };

  const handleNextWeek = () => {
    if (weekIdx + 1 < config.events.length) {
      setWeekIdx((w) => w + 1);
      setSelectedChoice(null);
    } else {
      const cashOk = walletCash >= 0;
      const savingsOk = savings >= config.targetSavings;
      const debtOk = debt === 0;
      const wellOk = wellbeing >= config.minWellbeing;
      const allPassed = cashOk && savingsOk && debtOk && wellOk;

      const surplusBonus = Math.max(
        0,
        Math.round((savings - config.targetSavings) / 5000)
      );
      const finalScore = allPassed ? score + 150 + surplusBonus : score;
      setScore(finalScore);

      if (allPassed) {
        const stars = wiseCount === 4 ? 3 : wiseCount >= 3 ? 2 : 1;
        const unlocked = completeLevel(
          'finsmart',
          currentLevel,
          finalScore,
          stars
        );
        if (unlocked.length > 0) {
          setBadgeToast(unlocked);
        }
      }
      setPhase('result');
    }
  };

  const tagStyle = (tag: string) => {
    if (tag === 'Godaan')
      return 'bg-amber-500/15 text-amber-300 border-amber-500/30';
    if (tag === 'Darurat')
      return 'bg-rose-500/15 text-rose-300 border-rose-500/30';
    if (tag === 'Peluang')
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30';
    return 'bg-sky-500/15 text-sky-300 border-sky-500/30';
  };

  const cashOk = walletCash >= 0;
  const savingsOk = savings >= config.targetSavings;
  const debtOk = debt === 0;
  const wellOk = wellbeing >= config.minWellbeing;
  const allPassed = cashOk && savingsOk && debtOk && wellOk;

  return (
    <GameShell
      gameId="finsmart"
      currentLevel={currentLevel}
      onSelectLevel={resetLevel}
      liveScore={score}
      streak={wiseCount}
      badgeToast={badgeToast}
      onClearBadgeToast={() => setBadgeToast([])}
    >
      {/* Allocate Budget Phase */}
      {phase === 'allocate' ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 sm:p-8">
          <div className="border-b border-slate-800 pb-4">
            <span className="rounded-full border border-amber-500/30 bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-300">
              Tahap 1: Rancang Anggaran Bulanan
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-white">
              Level {currentLevel}: {config.title}
            </h2>
            <p className="mt-1 text-sm text-slate-300">{config.description}</p>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Sliders */}
            <div className="space-y-5">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-200">
                    1. Kebutuhan Pokok (Wajib)
                  </span>
                  <span className="font-mono font-bold text-sky-300">
                    {formatIDR(needsAlloc)}
                  </span>
                </div>
                <input
                  type="range"
                  min={config.minNeeds}
                  max={config.income}
                  step={50000}
                  value={needsAlloc}
                  onChange={(e) => handleNeedsChange(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Minimal wajib: {formatIDR(config.minNeeds)} (makan, kos,
                  transport, kuota).
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-200">
                    2. Tabungan & Dana Darurat
                  </span>
                  <span className="font-mono font-bold text-emerald-300">
                    {formatIDR(savingsAlloc)}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={config.income - needsAlloc}
                  step={50000}
                  value={savingsAlloc}
                  onChange={(e) => handleSavingsChange(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
                <p className="mt-1 text-xs text-slate-400">
                  Target akhir bulan: {formatIDR(config.targetSavings)}.
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-slate-200">
                    3. Dompet Tunai Fleksibel (Keinginan & Cadangan)
                  </span>
                  <span className="font-mono font-bold text-amber-300">
                    {formatIDR(wantsCash)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Sisa dana tunai ini dipakai menghadapi kejadian mingguan tanpa
                  menyentuh tabungan.
                </p>
              </div>
            </div>

            {/* Summary & Quick Presets */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950/70 p-5">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                  Ringkasan Target Level {currentLevel}
                </h3>

                <div className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between rounded-lg bg-slate-900 px-3 py-2">
                    <span className="text-slate-400">Pemasukan Bulanan</span>
                    <span className="font-mono font-bold text-white">
                      {formatIDR(config.income)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-slate-900 px-3 py-2">
                    <span className="text-slate-400">Target Tabungan Akhir</span>
                    <span className="font-mono font-bold text-emerald-400">
                      ≥ {formatIDR(config.targetSavings)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-slate-900 px-3 py-2">
                    <span className="text-slate-400">Batas Utang / Paylater</span>
                    <span className="font-mono font-bold text-cyan-300">
                      Rp 0
                    </span>
                  </div>
                  <div className="flex justify-between rounded-lg bg-slate-900 px-3 py-2">
                    <span className="text-slate-400">Kesejahteraan Minimal</span>
                    <span className="font-mono font-bold text-amber-300">
                      {config.minWellbeing}%
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNeedsAlloc(config.minNeeds);
                      setSavingsAlloc(
                        Math.min(
                          config.targetSavings + 100000,
                          config.income - config.minNeeds - 150000
                        )
                      );
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Preset: Seimbang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNeedsAlloc(config.minNeeds);
                      setSavingsAlloc(
                        Math.max(0, config.income - config.minNeeds - 250000)
                      );
                    }}
                    className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-slate-800"
                  >
                    Preset: Hemat Maksimal
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartMonth}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-amber-500"
              >
                Mulai Simulasi 4 Minggu
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : phase === 'playing' && currentEvent ? (
        <div className="space-y-5">
          {/* Financial Dashboard Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Wallet className="h-4 w-4 text-amber-400" />
                Dompet Tunai
              </div>
              <p
                className={`mt-1 font-mono text-lg font-bold ${
                  walletCash < 0 ? 'text-rose-400' : 'text-white'
                }`}
              >
                {formatIDR(walletCash)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <PiggyBank className="h-4 w-4 text-emerald-400" />
                Tabungan & Darurat
              </div>
              <p className="mt-1 font-mono text-lg font-bold text-emerald-300">
                {formatIDR(savings)}
              </p>
              <p className="text-[11px] text-slate-500">
                Target: {formatIDR(config.targetSavings)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <CreditCard className="h-4 w-4 text-rose-400" />
                Utang / Paylater
              </div>
              <p
                className={`mt-1 font-mono text-lg font-bold ${
                  debt > 0 ? 'text-rose-400' : 'text-cyan-300'
                }`}
              >
                {formatIDR(debt)}
              </p>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4">
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <HeartPulse className="h-4 w-4 text-pink-400" />
                Kesejahteraan
              </div>
              <p
                className={`mt-1 font-mono text-lg font-bold ${
                  wellbeing < config.minWellbeing
                    ? 'text-rose-400'
                    : 'text-white'
                }`}
              >
                {wellbeing}%
              </p>
            </div>
          </div>

          {/* Weekly Event Card */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-bold text-white">
                  Minggu {currentEvent.week} / 4
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${tagStyle(
                    currentEvent.tag
                  )}`}
                >
                  {currentEvent.tag}
                </span>
              </div>
            </div>

            <h3 className="text-xl font-bold text-white">
              {currentEvent.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              {currentEvent.story}
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
              {currentEvent.choices.map((choice) => {
                const isPicked = selectedChoice?.id === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={selectedChoice !== null}
                    onClick={() => handleSelectChoice(choice)}
                    className={`rounded-xl border p-4 text-left transition ${
                      isPicked
                        ? choice.isWise
                          ? 'border-emerald-400 bg-emerald-500/15'
                          : 'border-rose-400 bg-rose-500/15'
                        : 'border-slate-700 bg-slate-950/70 hover:border-amber-500/50 hover:bg-slate-950 disabled:opacity-50'
                    }`}
                  >
                    <p className="text-sm font-bold text-white">
                      {choice.label}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {choice.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedChoice && (
              <div
                className={`mt-5 flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center ${
                  selectedChoice.isWise
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-amber-500/40 bg-amber-500/10'
                }`}
              >
                <div className="flex items-start gap-2.5 text-xs">
                  {selectedChoice.isWise ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  )}
                  <div>
                    <p className="font-bold text-white">
                      {selectedChoice.isWise
                        ? 'Keputusan Finansial Bijak! (+150 pts)'
                        : 'Perlu Evaluasi Finansial'}
                    </p>
                    <p className="mt-0.5 leading-relaxed text-slate-200">
                      {selectedChoice.feedback}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextWeek}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-500"
                >
                  {weekIdx + 1 < config.events.length
                    ? 'Minggu Berikutnya'
                    : 'Lihat Evaluasi Bulan Ini'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Month End Result Screen */
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center">
          <div
            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl ${
              allPassed
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-rose-500/20 text-rose-400'
            }`}
          >
            {allPassed ? (
              <CheckCircle2 className="h-9 w-9" />
            ) : (
              <XCircle className="h-9 w-9" />
            )}
          </div>

          <h2 className="text-2xl font-extrabold text-white">
            {allPassed
              ? `Keuangan Level ${currentLevel} Sehat!`
              : `Target Level ${currentLevel} Belum Tercapai`}
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            {allPassed
              ? `Kamu membuat ${wiseCount} dari 4 keputusan finansial terbaik bulan ini.`
              : 'Beberapa indikator kesehatan finansial masih belum terpenuhi. Atur ulang strategi anggaranmu!'}
          </p>

          {allPassed && (
            <div className="my-5 flex justify-center gap-2">
              {[1, 2, 3].map((s) => {
                const earnedStars = wiseCount === 4 ? 3 : wiseCount >= 3 ? 2 : 1;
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
          )}

          {/* 4-Metric Checklist */}
          <div className="mx-auto my-6 grid max-w-xl grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs">
              <span className="text-slate-300">Dompet Tunai ≥ Rp 0</span>
              <span
                className={`font-mono font-bold ${
                  cashOk ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatIDR(walletCash)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs">
              <span className="text-slate-300">
                Tabungan ≥ {formatIDR(config.targetSavings)}
              </span>
              <span
                className={`font-mono font-bold ${
                  savingsOk ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatIDR(savings)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs">
              <span className="text-slate-300">Utang / Paylater = Rp 0</span>
              <span
                className={`font-mono font-bold ${
                  debtOk ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {formatIDR(debt)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-xs">
              <span className="text-slate-300">
                Kesejahteraan ≥ {config.minWellbeing}%
              </span>
              <span
                className={`font-mono font-bold ${
                  wellOk ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {wellbeing}%
              </span>
            </div>
          </div>

          <div className="mx-auto mb-6 max-w-xs rounded-xl border border-slate-800 bg-slate-950/70 p-3">
            <p className="text-xs text-slate-400">Skor Kesehatan Finansial</p>
            <p className="font-mono text-2xl font-bold text-amber-300">
              {score}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => resetLevel(currentLevel)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
            >
              <RotateCcw className="h-4 w-4" />
              Main Ulang Level {currentLevel}
            </button>
            {allPassed && currentLevel < 3 && (
              <button
                type="button"
                onClick={() => resetLevel((currentLevel + 1) as LevelNumber)}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-500"
              >
                Lanjut ke Level {currentLevel + 1}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
            {allPassed && currentLevel === 3 && (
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
      )}
    </GameShell>
  );
};
