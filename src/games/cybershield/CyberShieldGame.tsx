import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Heart,
  Mail,
  MessageSquare,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Star
} from 'lucide-react';
import { GameShell } from '../../components/GameShell';
import { useGamification } from '../../store/gamification';
import type { LevelNumber } from '../../types/game';
import {
  CYBER_SCENARIOS,
  type CyberScenario,
  type InspectZoneId
} from './scenarios';

const LEVEL_3_SECONDS = 30;

export const CyberShieldGame: React.FC = () => {
  const { completeLevel } = useGamification();

  const [currentLevel, setCurrentLevel] = useState<LevelNumber>(1);
  const [caseIndex, setCaseIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [correctCount, setCorrectCount] = useState(0);
  const [inspectedZones, setInspectedZones] = useState<InspectZoneId[]>([]);
  const [answerResult, setAnswerResult] = useState<{
    isCorrect: boolean;
    timedOut?: boolean;
    chosen: 'safe' | 'phishing' | null;
    pointsGained: number;
  } | null>(null);
  const [timeLeft, setTimeLeft] = useState(LEVEL_3_SECONDS);
  const [levelFinished, setLevelFinished] = useState<'won' | 'lost' | null>(null);
  const [badgeToast, setBadgeToast] = useState<string[]>([]);

  const levelScenarios = useMemo(
    () => CYBER_SCENARIOS.filter((s) => s.level === currentLevel),
    [currentLevel]
  );

  const activeScenario: CyberScenario | undefined = levelScenarios[caseIndex];

  const resetLevelState = useCallback((lvl: LevelNumber) => {
    setCurrentLevel(lvl);
    setCaseIndex(0);
    setScore(0);
    setStreak(0);
    setLives(3);
    setCorrectCount(0);
    setInspectedZones([]);
    setAnswerResult(null);
    setTimeLeft(LEVEL_3_SECONDS);
    setLevelFinished(null);
  }, []);

  // Timer specifically for Level 3
  useEffect(() => {
    if (currentLevel !== 3 || answerResult !== null || levelFinished !== null) {
      return;
    }

    if (timeLeft <= 0) {
      setLives((prev) => prev - 1);
      setStreak(0);
      setAnswerResult({
        isCorrect: false,
        timedOut: true,
        chosen: null,
        pointsGained: 0
      });
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((t) => Math.max(0, t - 1));
    }, 1000);

    return () => window.clearInterval(timer);
  }, [currentLevel, timeLeft, answerResult, levelFinished]);

  const handleInspectZone = (zoneId: InspectZoneId) => {
    if (!activeScenario || answerResult !== null || levelFinished !== null) return;
    if (inspectedZones.includes(zoneId)) return;

    setInspectedZones((prev) => [...prev, zoneId]);
    const zone = activeScenario.zones.find((z) => z.id === zoneId);
    if (zone?.isSuspicious) {
      setScore((prev) => prev + 20);
    }
  };

  const handleVerdict = (verdict: 'safe' | 'phishing') => {
    if (!activeScenario || answerResult !== null || levelFinished !== null) return;

    const isCorrect = activeScenario.verdict === verdict;
    let pointsGained = 0;

    if (isCorrect) {
      const nextStreak = streak + 1;
      const clueBonus =
        activeScenario.verdict === 'phishing'
          ? inspectedZones.filter(
              (id) => activeScenario.zones.find((z) => z.id === id)?.isSuspicious
            ).length * 10
          : 0;
      const timeBonus = currentLevel === 3 ? timeLeft * 2 : 0;
      pointsGained = 100 + (nextStreak - 1) * 25 + clueBonus + timeBonus;

      setScore((prev) => prev + pointsGained);
      setStreak(nextStreak);
      setCorrectCount((prev) => prev + 1);
    } else {
      setStreak(0);
      setLives((prev) => prev - 1);
    }

    setAnswerResult({
      isCorrect,
      chosen: verdict,
      pointsGained
    });
  };

  const handleNextCase = () => {
    if (lives <= 0) {
      setLevelFinished('lost');
      return;
    }

    if (caseIndex + 1 < levelScenarios.length) {
      setCaseIndex((prev) => prev + 1);
      setInspectedZones([]);
      setAnswerResult(null);
      setTimeLeft(LEVEL_3_SECONDS);
    } else {
      const accuracy = correctCount / levelScenarios.length;
      const stars = accuracy === 1 && lives >= 2 ? 3 : accuracy >= 0.7 ? 2 : 1;
      const unlocked = completeLevel('cybershield', currentLevel, score, stars);
      if (unlocked.length > 0) {
        setBadgeToast(unlocked);
      }
      setLevelFinished('won');
    }
  };

  const getChannelIcon = (channel: CyberScenario['channel']) => {
    if (channel === 'Email') return <Mail className="h-4 w-4 text-cyan-400" />;
    if (channel === 'Chat / WA')
      return <MessageSquare className="h-4 w-4 text-emerald-400" />;
    return <Smartphone className="h-4 w-4 text-amber-400" />;
  };

  return (
    <GameShell
      gameId="cybershield"
      currentLevel={currentLevel}
      onSelectLevel={resetLevelState}
      liveScore={score}
      streak={streak}
      badgeToast={badgeToast}
      onClearBadgeToast={() => setBadgeToast([])}
    >
      {/* Status Bar */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900/70 px-4 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            {Array.from({ length: 3 }).map((_, i) => (
              <Heart
                key={i}
                className={`h-5 w-5 transition ${
                  i < lives
                    ? 'fill-rose-500 text-rose-500'
                    : 'text-slate-700'
                }`}
              />
            ))}
          </div>
          <div className="text-xs font-semibold text-slate-300">
            Kasus {Math.min(caseIndex + 1, levelScenarios.length)} /{' '}
            {levelScenarios.length}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {currentLevel === 3 && levelFinished === null && (
            <div className="flex items-center gap-2">
              <Clock
                className={`h-4 w-4 ${
                  timeLeft <= 8 ? 'animate-pulse text-rose-400' : 'text-cyan-400'
                }`}
              />
              <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full transition-all duration-500 ${
                    timeLeft <= 8
                      ? 'bg-rose-500'
                      : timeLeft <= 15
                        ? 'bg-amber-400'
                        : 'bg-cyan-400'
                  }`}
                  style={{ width: `${(timeLeft / LEVEL_3_SECONDS) * 100}%` }}
                />
              </div>
              <span className="font-mono text-xs font-bold text-white">
                {timeLeft}s
              </span>
            </div>
          )}

          <div className="hidden items-center gap-1.5 text-xs text-slate-400 sm:flex">
            <Search className="h-3.5 w-3.5 text-cyan-400" />
            Klik area pesan untuk memeriksa petunjuk (+20 pts/bukti)
          </div>
        </div>
      </div>

      {/* Finished Screen (Won / Lost) */}
      {levelFinished !== null ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-8 text-center">
          {levelFinished === 'won' ? (
            <>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                <ShieldCheck className="h-9 w-9" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">
                Level {currentLevel} Selesai!
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Kamu berhasil menganalisis {correctCount} dari{' '}
                {levelScenarios.length} pesan dengan tepat.
              </p>

              <div className="my-5 flex justify-center gap-2">
                {[1, 2, 3].map((s) => {
                  const accuracy = correctCount / levelScenarios.length;
                  const earnedStars =
                    accuracy === 1 && lives >= 2 ? 3 : accuracy >= 0.7 ? 2 : 1;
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

              <div className="mx-auto mb-6 grid max-w-md grid-cols-2 gap-3 text-left">
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <p className="text-xs text-slate-400">Skor Level</p>
                  <p className="font-mono text-xl font-bold text-amber-300">
                    {score}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
                  <p className="text-xs text-slate-400">Akurasi</p>
                  <p className="font-mono text-xl font-bold text-emerald-400">
                    {Math.round((correctCount / levelScenarios.length) * 100)}%
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => resetLevelState(currentLevel)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-800 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  Main Lagi
                </button>
                {currentLevel < 3 ? (
                  <button
                    onClick={() =>
                      resetLevelState((currentLevel + 1) as LevelNumber)
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500"
                  >
                    Lanjut ke Level {currentLevel + 1}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <Link
                    to="/"
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
                  >
                    Kembali ke Portal Game
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                <ShieldAlert className="h-9 w-9" />
              </div>
              <h2 className="text-2xl font-extrabold text-white">
                Sistem Terbobol!
              </h2>
              <p className="mt-1 text-sm text-slate-300">
                Nyawamu habis di Level {currentLevel}. Pelajari tanda phishing
                dari penjelasan setiap kasus dan coba lagi!
              </p>
              <button
                onClick={() => resetLevelState(currentLevel)}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-500"
              >
                <RotateCcw className="h-4 w-4" />
                Ulangi Level {currentLevel}
              </button>
            </>
          )}
        </div>
      ) : activeScenario ? (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {/* Left: Simulated Message Inspector */}
          <div className="lg:col-span-2">
            <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/70 px-5 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                  {getChannelIcon(activeScenario.channel)}
                  <span>Kanal: {activeScenario.channel}</span>
                </div>
                <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                  Klik area untuk inspeksi bukti
                </span>
              </div>

              <div className="space-y-3 p-5">
                {activeScenario.zones.map((zone) => {
                  const isInspected = inspectedZones.includes(zone.id);
                  const revealAll = answerResult !== null;
                  const showWarning =
                    (isInspected || revealAll) && zone.isSuspicious;
                  const showSafe = isInspected && !zone.isSuspicious;

                  return (
                    <button
                      key={zone.id}
                      type="button"
                      onClick={() => handleInspectZone(zone.id)}
                      disabled={answerResult !== null}
                      className={`w-full rounded-xl border p-3.5 text-left transition ${
                        showWarning
                          ? 'border-rose-500/60 bg-rose-500/10'
                          : showSafe
                            ? 'border-emerald-500/40 bg-emerald-500/10'
                            : 'border-slate-800 bg-slate-950/70 hover:border-cyan-500/50 hover:bg-slate-950'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                          {zone.label}
                        </span>
                        {showWarning && (
                          <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                            <AlertTriangle className="h-3 w-3" />
                            Indikasi Mencurigakan
                          </span>
                        )}
                        {showSafe && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            Terlihat Wajar
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-sm ${
                          zone.id === 'link'
                            ? 'break-all font-mono text-cyan-300'
                            : 'text-slate-100'
                        }`}
                      >
                        {zone.content}
                      </p>
                      {(isInspected || (revealAll && zone.isSuspicious)) && (
                        <p
                          className={`mt-2 text-xs ${
                            zone.isSuspicious
                              ? 'text-rose-200'
                              : 'text-emerald-200/80'
                          }`}
                        >
                          Catatan Inspector: {zone.clueNote}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Action & Educational Feedback Panel */}
          <div className="flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Keputusan Keamanan
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Setelah memeriksa pengirim, isi pesan, dan tautan, tentukan status
                pesan ini:
              </p>

              <div className="mt-4 space-y-2.5">
                <button
                  type="button"
                  disabled={answerResult !== null}
                  onClick={() => handleVerdict('safe')}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                    answerResult?.chosen === 'safe'
                      ? answerResult.isCorrect
                        ? 'border-emerald-400 bg-emerald-600 text-white'
                        : 'border-rose-400 bg-rose-600 text-white'
                      : 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-50'
                  }`}
                >
                  <ShieldCheck className="h-5 w-5" />
                  Tandai Aman (Terpercaya)
                </button>

                <button
                  type="button"
                  disabled={answerResult !== null}
                  onClick={() => handleVerdict('phishing')}
                  className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold transition ${
                    answerResult?.chosen === 'phishing'
                      ? answerResult.isCorrect
                        ? 'border-emerald-400 bg-emerald-600 text-white'
                        : 'border-rose-400 bg-rose-600 text-white'
                      : 'border-rose-500/40 bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 disabled:opacity-50'
                  }`}
                >
                  <ShieldAlert className="h-5 w-5" />
                  Laporkan Phishing / Scam
                </button>
              </div>
            </div>

            {answerResult && (
              <div
                className={`rounded-2xl border p-5 ${
                  answerResult.isCorrect
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-rose-500/40 bg-rose-500/10'
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span
                    className={`text-sm font-extrabold ${
                      answerResult.isCorrect
                        ? 'text-emerald-300'
                        : 'text-rose-300'
                    }`}
                  >
                    {answerResult.timedOut
                      ? 'Waktu Habis! (-1 Nyawa)'
                      : answerResult.isCorrect
                        ? `Analisis Tepat! (+${answerResult.pointsGained} pts)`
                        : 'Keputusan Kurang Tepat! (-1 Nyawa)'}
                  </span>
                </div>

                <p className="mb-2 inline-block rounded bg-slate-950/60 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                  Kategori: {activeScenario.attackType}
                </p>

                <p className="text-xs leading-relaxed text-slate-200">
                  {activeScenario.explanation}
                </p>

                <div className="mt-3 rounded-xl bg-slate-950/60 p-3 text-xs text-cyan-200">
                  <strong>Tips Keamanan:</strong> {activeScenario.tip}
                </div>

                <button
                  type="button"
                  onClick={handleNextCase}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500"
                >
                  {lives <= 0
                    ? 'Lihat Hasil'
                    : caseIndex + 1 < levelScenarios.length
                      ? 'Kasus Berikutnya'
                      : 'Selesaikan Level'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </GameShell>
  );
};
