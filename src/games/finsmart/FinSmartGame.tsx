import React, { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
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
  celebrateWin,
  playClick,
  playCorrect,
  playWrong
} from '../../utils/sound';
import { FIN_LEVELS, formatIDR, type EventChoice } from './financeData';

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

  const needsPct = Math.round((needsAlloc / config.income) * 100);
  const savingsPct = Math.round((savingsAlloc / config.income) * 100);
  const wantsPct = Math.max(0, 100 - needsPct - savingsPct);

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
    playClick();
    setWalletCash(wantsCash);
    setSavings(savingsAlloc);
    setDebt(0);
    setWellbeing(75);
    setWeekIdx(0);
    setScore(100);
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
      playCorrect();
      setWiseCount((c) => c + 1);
      setScore((s) => s + 150);
    } else {
      playWrong();
      setScore((s) => Math.max(50, s + 25));
    }
  };

  const handleNextWeek = () => {
    playClick();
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
        celebrateWin();
      } else {
        playWrong();
      }
      setPhase('result');
    }
  };

  const tagStyle = (tag: string) => {
    if (tag === 'Godaan') return 'bg-amber-200 text-amber-950';
    if (tag === 'Darurat') return 'bg-rose-200 text-rose-950';
    if (tag === 'Peluang') return 'bg-emerald-200 text-emerald-950';
    return 'bg-sky-200 text-sky-950';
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
      {phase === 'allocate' ? (
        <div className="animate-pop tactile-card rounded-3xl p-6 sm:p-8">
          <div className="border-b-2 border-slate-200 pb-4">
            <span className="inline-block rounded-full border-2 border-[#16203A] bg-amber-200 px-3 py-0.5 text-xs font-bold text-[#16203A]">
              Tahap 1: Rancang anggaran bulan ini
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#16203A] sm:text-3xl">
              Level {currentLevel}: {config.title}
            </h2>
            <p className="mt-1 text-sm font-medium text-[#52607D]">
              {config.description}
            </p>
          </div>

          {/* Live Visual Allocation Split Bar */}
          <div className="mt-5">
            <div className="mb-1.5 flex justify-between text-xs font-bold text-[#52607D]">
              <span>Komposisi pemasukan {formatIDR(config.income)}</span>
              <span>
                Kebutuhan {needsPct}% / Tabungan {savingsPct}% / Tunai {wantsPct}%
              </span>
            </div>
            <div className="flex h-6 w-full overflow-hidden rounded-full border-2 border-[#16203A] bg-slate-100">
              <div
                className="flex items-center justify-center bg-sky-400 text-[10px] font-extrabold text-[#16203A] transition-all"
                style={{ width: `${needsPct}%` }}
              >
                {needsPct >= 18 ? 'Kebutuhan' : ''}
              </div>
              <div
                className="flex items-center justify-center border-l-2 border-[#16203A] bg-emerald-400 text-[10px] font-extrabold text-[#16203A] transition-all"
                style={{ width: `${savingsPct}%` }}
              >
                {savingsPct >= 15 ? 'Tabungan' : ''}
              </div>
              <div
                className="flex items-center justify-center border-l-2 border-[#16203A] bg-amber-300 text-[10px] font-extrabold text-[#16203A] transition-all"
                style={{ width: `${wantsPct}%` }}
              >
                {wantsPct >= 14 ? 'Tunai' : ''}
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Sliders */}
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-[#16203A] bg-sky-50 p-4">
                <div className="mb-2 flex items-center justify-between text-sm font-bold">
                  <span>1. Kebutuhan pokok</span>
                  <span className="text-blue-800">{formatIDR(needsAlloc)}</span>
                </div>
                <input
                  type="range"
                  min={config.minNeeds}
                  max={config.income}
                  step={50000}
                  value={needsAlloc}
                  onChange={(e) => handleNeedsChange(Number(e.target.value))}
                  className="w-full accent-blue-600"
                />
                <p className="mt-1 text-xs font-medium text-[#52607D]">
                  Batas minimal wajib {formatIDR(config.minNeeds)} (makan, kos,
                  transport, kuota).
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#16203A] bg-emerald-50 p-4">
                <div className="mb-2 flex items-center justify-between text-sm font-bold">
                  <span>2. Tabungan & dana darurat</span>
                  <span className="text-emerald-800">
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
                  className="w-full accent-emerald-600"
                />
                <p className="mt-1 text-xs font-medium text-[#52607D]">
                  Target akhir bulan minimal {formatIDR(config.targetSavings)}.
                </p>
              </div>

              <div className="rounded-2xl border-2 border-[#16203A] bg-amber-50 p-4">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>3. Dompet tunai fleksibel</span>
                  <span className="text-amber-800">{formatIDR(wantsCash)}</span>
                </div>
                <p className="mt-1 text-xs font-medium text-[#52607D]">
                  Dana tunai ini menopang pengeluaran mingguan tanpa mengganggu
                  tabungan utama.
                </p>
              </div>
            </div>

            {/* Target Book Card */}
            <div className="flex flex-col justify-between rounded-3xl border-2 border-[#16203A] bg-[#F7FAFF] p-5">
              <div>
                <h3 className="text-lg font-bold text-[#16203A]">
                  Syarat lulus Level {currentLevel}
                </h3>

                <div className="mt-4 space-y-2.5 text-sm font-semibold">
                  <div className="flex justify-between rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5">
                    <span className="text-[#52607D]">Pemasukan bulanan</span>
                    <span className="font-extrabold text-[#16203A]">
                      {formatIDR(config.income)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5">
                    <span className="text-[#52607D]">Target tabungan akhir</span>
                    <span className="font-extrabold text-emerald-700">
                      ≥ {formatIDR(config.targetSavings)}
                    </span>
                  </div>
                  <div className="flex justify-between rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5">
                    <span className="text-[#52607D]">Utang / Paylater</span>
                    <span className="font-extrabold text-blue-700">Rp 0</span>
                  </div>
                  <div className="flex justify-between rounded-xl border-2 border-slate-200 bg-white px-3.5 py-2.5">
                    <span className="text-[#52607D]">Kesejahteraan minimal</span>
                    <span className="font-extrabold text-amber-700">
                      {config.minWellbeing}%
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setNeedsAlloc(config.minNeeds);
                      setSavingsAlloc(
                        Math.min(
                          config.targetSavings + 100000,
                          config.income - config.minNeeds - 150000
                        )
                      );
                    }}
                    className="tactile-btn rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#16203A]"
                  >
                    Atur seimbang
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playClick();
                      setNeedsAlloc(config.minNeeds);
                      setSavingsAlloc(
                        Math.max(0, config.income - config.minNeeds - 250000)
                      );
                    }}
                    className="tactile-btn rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#16203A]"
                  >
                    Fokus tabungan
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={handleStartMonth}
                className="tactile-btn mt-6 w-full rounded-2xl bg-amber-400 px-5 py-3 text-sm font-extrabold text-[#16203A]"
              >
                Mulai simulasi 4 minggu
              </button>
            </div>
          </div>
        </div>
      ) : phase === 'playing' && currentEvent ? (
        <div className="space-y-5">
          {/* 4 Live Ledger Cards */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="tactile-card-soft rounded-2xl bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#52607D]">
                <Wallet className="h-4 w-4 text-amber-600" />
                Dompet tunai
              </div>
              <p
                className={`mt-1 font-display text-xl font-bold ${
                  walletCash < 0 ? 'text-rose-600' : 'text-[#16203A]'
                }`}
              >
                {formatIDR(walletCash)}
              </p>
            </div>

            <div className="tactile-card-soft rounded-2xl bg-emerald-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#52607D]">
                <PiggyBank className="h-4 w-4 text-emerald-600" />
                Tabungan & darurat
              </div>
              <p className="mt-1 font-display text-xl font-bold text-emerald-800">
                {formatIDR(savings)}
              </p>
              <p className="text-[11px] font-semibold text-[#52607D]">
                Target {formatIDR(config.targetSavings)}
              </p>
            </div>

            <div className="tactile-card-soft rounded-2xl bg-rose-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#52607D]">
                <CreditCard className="h-4 w-4 text-rose-600" />
                Utang / Paylater
              </div>
              <p
                className={`mt-1 font-display text-xl font-bold ${
                  debt > 0 ? 'text-rose-700' : 'text-blue-700'
                }`}
              >
                {formatIDR(debt)}
              </p>
            </div>

            <div className="tactile-card-soft rounded-2xl bg-blue-50 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#52607D]">
                <HeartPulse className="h-4 w-4 text-rose-500" />
                Kesejahteraan
              </div>
              <p
                className={`mt-1 font-display text-xl font-bold ${
                  wellbeing < config.minWellbeing
                    ? 'text-rose-600'
                    : 'text-[#16203A]'
                }`}
              >
                {wellbeing}%
              </p>
            </div>
          </div>

          {/* Weekly Event Card */}
          <div className="animate-pop tactile-card rounded-3xl p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-xl border-2 border-[#16203A] bg-blue-100 px-3 py-1 text-xs font-extrabold text-[#16203A]">
                Minggu {currentEvent.week} dari 4
              </span>
              <span
                className={`rounded-full border-2 border-[#16203A] px-3 py-0.5 text-xs font-bold ${tagStyle(
                  currentEvent.tag
                )}`}
              >
                {currentEvent.tag}
              </span>
            </div>

            <h3 className="text-2xl font-bold text-[#16203A]">
              {currentEvent.title}
            </h3>
            <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-[#52607D]">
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
                    className={`tactile-btn rounded-2xl p-4 text-left ${
                      isPicked
                        ? choice.isWise
                          ? 'bg-emerald-200 text-emerald-950'
                          : 'bg-rose-200 text-rose-950'
                        : 'bg-white text-[#16203A] hover:bg-amber-50'
                    }`}
                  >
                    <p className="text-sm font-extrabold">{choice.label}</p>
                    <p className="mt-1 text-xs font-medium text-[#52607D]">
                      {choice.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {selectedChoice && (
              <div
                className={`animate-pop mt-5 flex flex-col justify-between gap-4 rounded-2xl border-2 p-4 sm:flex-row sm:items-center ${
                  selectedChoice.isWise
                    ? 'border-emerald-700 bg-emerald-50'
                    : 'border-amber-700 bg-amber-50'
                }`}
              >
                <div className="flex items-start gap-2.5 text-xs font-semibold">
                  {selectedChoice.isWise ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                  )}
                  <div>
                    <p className="text-sm font-extrabold text-[#16203A]">
                      {selectedChoice.isWise
                        ? 'Keputusan finansial bijak (+150 poin)'
                        : 'Perlu evaluasi finansial'}
                    </p>
                    <p className="mt-0.5 leading-relaxed text-[#16203A]">
                      {selectedChoice.feedback}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleNextWeek}
                  className="tactile-btn shrink-0 rounded-2xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white"
                >
                  {weekIdx + 1 < config.events.length
                    ? 'Lanjut minggu berikutnya'
                    : 'Lihat laporan akhir bulan'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="animate-pop tactile-card rounded-3xl p-8 text-center">
          <div
            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#16203A] ${
              allPassed
                ? 'bg-emerald-200 text-emerald-900'
                : 'bg-rose-200 text-rose-900'
            }`}
          >
            {allPassed ? (
              <CheckCircle2 className="h-9 w-9" />
            ) : (
              <XCircle className="h-9 w-9" />
            )}
          </div>

          <h2 className="text-3xl font-bold text-[#16203A]">
            {allPassed
              ? `Keuangan Level ${currentLevel} sehat!`
              : `Target Level ${currentLevel} belum tercapai`}
          </h2>
          <p className="mt-1 text-sm font-medium text-[#52607D]">
            {allPassed
              ? `Kamu mengambil ${wiseCount} dari 4 keputusan finansial terbaik bulan ini.`
              : 'Periksa indikator berwarna merah di bawah lalu atur ulang anggaranmu.'}
          </p>

          {allPassed && (
            <div className="my-5 flex justify-center gap-2">
              {[1, 2, 3].map((s) => {
                const earnedStars = wiseCount === 4 ? 3 : wiseCount >= 3 ? 2 : 1;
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
          )}

          <div className="mx-auto my-6 grid max-w-xl grid-cols-1 gap-2.5 text-left sm:grid-cols-2">
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#16203A] bg-white px-4 py-3 text-xs font-bold">
              <span>Dompet tunai ≥ Rp 0</span>
              <span className={cashOk ? 'text-emerald-700' : 'text-rose-600'}>
                {formatIDR(walletCash)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#16203A] bg-white px-4 py-3 text-xs font-bold">
              <span>Tabungan ≥ {formatIDR(config.targetSavings)}</span>
              <span className={savingsOk ? 'text-emerald-700' : 'text-rose-600'}>
                {formatIDR(savings)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#16203A] bg-white px-4 py-3 text-xs font-bold">
              <span>Utang / Paylater = Rp 0</span>
              <span className={debtOk ? 'text-emerald-700' : 'text-rose-600'}>
                {formatIDR(debt)}
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl border-2 border-[#16203A] bg-white px-4 py-3 text-xs font-bold">
              <span>Kesejahteraan ≥ {config.minWellbeing}%</span>
              <span className={wellOk ? 'text-emerald-700' : 'text-rose-600'}>
                {wellbeing}%
              </span>
            </div>
          </div>

          <div className="mx-auto mb-6 max-w-xs rounded-2xl border-2 border-[#16203A] bg-amber-50 p-3.5">
            <p className="text-xs font-semibold text-[#52607D]">
              Skor kesehatan finansial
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
                resetLevel(currentLevel);
              }}
              className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-slate-100 px-5 py-2.5 text-sm font-bold text-[#16203A]"
            >
              <RotateCcw className="h-4 w-4" />
              Atur ulang Level {currentLevel}
            </button>
            {allPassed && currentLevel < 3 && (
              <button
                type="button"
                onClick={() => {
                  playClick();
                  resetLevel((currentLevel + 1) as LevelNumber);
                }}
                className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-[#16203A]"
              >
                Lanjut ke Level {currentLevel + 1}
              </button>
            )}
            {allPassed && currentLevel === 3 && (
              <Link
                to="/"
                onClick={() => playClick()}
                className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
              >
                Kembali ke portal
              </Link>
            )}
          </div>
        </div>
      )}
    </GameShell>
  );
};
