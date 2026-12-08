import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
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
  celebrateWin,
  playClick,
  playCorrect,
  playPop,
  playWrong
} from '../../utils/sound';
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
  const [shakeKey, setShakeKey] = useState(0);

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

  useEffect(() => {
    if (currentLevel !== 3 || answerResult !== null || levelFinished !== null) {
      return;
    }

    if (timeLeft <= 0) {
      playWrong();
      setShakeKey((k) => k + 1);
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
      playPop();
      setScore((prev) => prev + 20);
    } else {
      playClick();
    }
  };

  const handleVerdict = (verdict: 'safe' | 'phishing') => {
    if (!activeScenario || answerResult !== null || levelFinished !== null) return;

    const isCorrect = activeScenario.verdict === verdict;
    let pointsGained = 0;

    if (isCorrect) {
      playCorrect();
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
      playWrong();
      setShakeKey((k) => k + 1);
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
    playClick();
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
      celebrateWin();
      setLevelFinished('won');
    }
  };

  const getChannelIcon = (channel: CyberScenario['channel']) => {
    if (channel === 'Email') return <Mail className="h-4 w-4 text-blue-600" />;
    if (channel === 'Chat / WA')
      return <MessageSquare className="h-4 w-4 text-emerald-600" />;
    return <Smartphone className="h-4 w-4 text-amber-600" />;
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
      {/* Status Strip */}
      <div className="tactile-card-soft mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3">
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
          <span className="rounded-xl border-2 border-[#16203A] bg-blue-100 px-3 py-1 text-xs font-bold text-[#16203A]">
            Kasus {Math.min(caseIndex + 1, levelScenarios.length)} dari{' '}
            {levelScenarios.length}
          </span>
        </div>

        <div className="flex items-center gap-4">
          {currentLevel === 3 && levelFinished === null && (
            <div className="flex items-center gap-2">
              <Clock
                className={`h-4 w-4 ${
                  timeLeft <= 8 ? 'animate-pulse text-rose-600' : 'text-blue-600'
                }`}
              />
              <div className="h-3 w-24 overflow-hidden rounded-full border-2 border-[#16203A] bg-slate-100">
                <div
                  className={`h-full transition-all duration-500 ${
                    timeLeft <= 8
                      ? 'bg-rose-500'
                      : timeLeft <= 15
                        ? 'bg-amber-400'
                        : 'bg-blue-500'
                  }`}
                  style={{ width: `${(timeLeft / LEVEL_3_SECONDS) * 100}%` }}
                />
              </div>
              <span className="text-xs font-extrabold text-[#16203A]">
                {timeLeft}d
              </span>
            </div>
          )}

          <div className="hidden items-center gap-1.5 text-xs font-semibold text-[#52607D] sm:flex">
            <Search className="h-4 w-4 text-blue-600" />
            Klik bagian pesan untuk mencari petunjuk (+20 poin per bukti)
          </div>
        </div>
      </div>

      {levelFinished !== null ? (
        <div className="animate-pop tactile-card rounded-3xl p-8 text-center">
          {levelFinished === 'won' ? (
            <>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#16203A] bg-emerald-200 text-emerald-900">
                <ShieldCheck className="h-9 w-9" />
              </div>
              <h2 className="text-3xl font-bold text-[#16203A]">
                Level {currentLevel} selesai!
              </h2>
              <p className="mt-1 text-sm font-medium text-[#52607D]">
                Kamu menganalisis {correctCount} dari {levelScenarios.length}{' '}
                pesan dengan tepat.
              </p>

              <div className="my-5 flex justify-center gap-2">
                {[1, 2, 3].map((s) => {
                  const accuracy = correctCount / levelScenarios.length;
                  const earnedStars =
                    accuracy === 1 && lives >= 2 ? 3 : accuracy >= 0.7 ? 2 : 1;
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

              <div className="mx-auto mb-6 grid max-w-md grid-cols-2 gap-3 text-left">
                <div className="rounded-2xl border-2 border-[#16203A] bg-amber-50 p-3.5">
                  <p className="text-xs font-semibold text-[#52607D]">
                    Skor level
                  </p>
                  <p className="font-display text-2xl font-bold text-amber-700">
                    {score}
                  </p>
                </div>
                <div className="rounded-2xl border-2 border-[#16203A] bg-emerald-50 p-3.5">
                  <p className="text-xs font-semibold text-[#52607D]">Akurasi</p>
                  <p className="font-display text-2xl font-bold text-emerald-700">
                    {Math.round((correctCount / levelScenarios.length) * 100)}%
                  </p>
                </div>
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
                    className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Lanjut ke Level {currentLevel + 1}
                  </button>
                ) : (
                  <Link
                    to="/"
                    onClick={() => playClick()}
                    className="tactile-btn inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white"
                  >
                    Kembali ke portal
                  </Link>
                )}
              </div>
            </>
          ) : (
            <>
              <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#16203A] bg-rose-200 text-rose-900">
                <ShieldAlert className="h-9 w-9" />
              </div>
              <h2 className="text-3xl font-bold text-[#16203A]">
                Pertahanan kebobolan
              </h2>
              <p className="mt-1 text-sm font-medium text-[#52607D]">
                Nyawa habis di Level {currentLevel}. Perhatikan alamat pengirim
                dan tautan sebelum mengambil keputusan.
              </p>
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
            </>
          )}
        </div>
      ) : activeScenario ? (
        <div
          key={shakeKey}
          className={`grid grid-cols-1 gap-5 lg:grid-cols-12 ${
            answerResult && !answerResult.isCorrect ? 'animate-shake' : ''
          }`}
        >
          {/* Left: Simulated Inbox / Chat Window */}
          <div className="lg:col-span-8">
            <div className="tactile-card overflow-hidden rounded-3xl">
              {/* Realistic App Title Bar */}
              <div className="flex items-center justify-between border-b-2 border-[#16203A] bg-blue-100 px-5 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex gap-1.5">
                    <span className="h-3 w-3 rounded-full border border-[#16203A] bg-rose-400" />
                    <span className="h-3 w-3 rounded-full border border-[#16203A] bg-amber-300" />
                    <span className="h-3 w-3 rounded-full border border-[#16203A] bg-emerald-400" />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl border-2 border-[#16203A] bg-white px-2.5 py-0.5 text-xs font-bold text-[#16203A]">
                    {getChannelIcon(activeScenario.channel)}
                    <span>{activeScenario.channel}</span>
                  </div>
                </div>

                {answerResult ? (
                  <span
                    className={`animate-pop rounded-xl border-2 border-[#16203A] px-3 py-0.5 text-xs font-extrabold ${
                      activeScenario.verdict === 'safe'
                        ? 'bg-emerald-300 text-emerald-950'
                        : 'bg-rose-400 text-white'
                    }`}
                  >
                    {activeScenario.verdict === 'safe'
                      ? 'Terverifikasi Aman'
                      : 'Terdeteksi Phishing'}
                  </span>
                ) : (
                  <span className="text-xs font-bold text-blue-900">
                    Klik kotak di bawah untuk inspeksi
                  </span>
                )}
              </div>

              <div className="space-y-3 bg-white p-5">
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
                      className={`w-full rounded-2xl border-2 p-4 text-left transition ${
                        showWarning
                          ? 'border-rose-600 bg-rose-50'
                          : showSafe
                            ? 'border-emerald-600 bg-emerald-50'
                            : 'border-slate-200 bg-[#F8FAFF] hover:border-blue-600 hover:bg-blue-50/70'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#52607D]">
                          {zone.label}
                        </span>
                        {showWarning && (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-rose-700 bg-rose-200 px-2 py-0.5 text-xs font-bold text-rose-950">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Bukti mencurigakan
                          </span>
                        )}
                        {showSafe && (
                          <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-700 bg-emerald-200 px-2 py-0.5 text-xs font-bold text-emerald-950">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Tampak wajar
                          </span>
                        )}
                      </div>

                      <p
                        className={`text-sm font-semibold leading-relaxed ${
                          zone.id === 'link'
                            ? 'break-all rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-blue-800'
                            : 'text-[#16203A]'
                        }`}
                      >
                        {zone.content}
                      </p>

                      {(isInspected || (revealAll && zone.isSuspicious)) && (
                        <p
                          className={`mt-2 text-xs font-semibold ${
                            zone.isSuspicious
                              ? 'text-rose-800'
                              : 'text-emerald-800'
                          }`}
                        >
                          Catatan detektif: {zone.clueNote}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Verdict Deck & Analysis */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="tactile-card rounded-3xl p-5">
              <h3 className="text-lg font-bold text-[#16203A]">
                Tentukan tindakan
              </h3>
              <p className="mt-1 text-xs font-medium text-[#52607D]">
                Periksa pengirim, isi pesan, dan tautan lalu ambil keputusanmu.
              </p>

              <div className="mt-4 space-y-3">
                <button
                  type="button"
                  disabled={answerResult !== null}
                  onClick={() => handleVerdict('safe')}
                  className={`tactile-btn flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${
                    answerResult?.chosen === 'safe'
                      ? answerResult.isCorrect
                        ? 'bg-emerald-500 text-white'
                        : 'bg-rose-500 text-white'
                      : 'bg-emerald-100 text-emerald-950 hover:bg-emerald-200'
                  }`}
                >
                  <ShieldCheck className="h-5 w-5" />
                  Tandai aman
                </button>

                <button
                  type="button"
                  disabled={answerResult !== null}
                  onClick={() => handleVerdict('phishing')}
                  className={`tactile-btn flex w-full items-center justify-center gap-2 rounded-2xl px-4 py-3 text-sm font-bold ${
                    answerResult?.chosen === 'phishing'
                      ? answerResult.isCorrect
                        ? 'bg-emerald-500 text-white'
                        : 'bg-rose-500 text-white'
                      : 'bg-rose-100 text-rose-950 hover:bg-rose-200'
                  }`}
                >
                  <ShieldAlert className="h-5 w-5" />
                  Laporkan phishing
                </button>
              </div>
            </div>

            {answerResult && (
              <div
                className={`animate-pop tactile-card rounded-3xl p-5 ${
                  answerResult.isCorrect ? 'bg-emerald-50' : 'bg-rose-50'
                }`}
              >
                <p
                  className={`text-base font-bold ${
                    answerResult.isCorrect ? 'text-emerald-900' : 'text-rose-900'
                  }`}
                >
                  {answerResult.timedOut
                    ? 'Waktu habis (-1 nyawa)'
                    : answerResult.isCorrect
                      ? `Tepat sekali! +${answerResult.pointsGained} poin`
                      : 'Keputusan kurang tepat (-1 nyawa)'}
                </p>

                <span className="mt-2 inline-block rounded-xl border-2 border-[#16203A] bg-white px-2.5 py-0.5 text-xs font-bold text-[#16203A]">
                  {activeScenario.attackType}
                </span>

                <p className="mt-3 text-xs leading-relaxed text-[#16203A]">
                  {activeScenario.explanation}
                </p>

                <div className="mt-3 rounded-2xl border-2 border-[#16203A]/20 bg-white p-3 text-xs font-medium text-[#16203A]">
                  <strong>Tips aman:</strong> {activeScenario.tip}
                </div>

                <button
                  type="button"
                  onClick={handleNextCase}
                  className="tactile-btn mt-4 w-full rounded-2xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white"
                >
                  {lives <= 0
                    ? 'Lihat hasil'
                    : caseIndex + 1 < levelScenarios.length
                      ? 'Lanjut kasus berikutnya'
                      : 'Selesaikan level'}
                </button>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </GameShell>
  );
};
