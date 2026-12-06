import React, { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Minus,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Utensils
} from 'lucide-react';
import { GameShell } from '../../components/GameShell';
import { useGamification } from '../../store/gamification';
import type { LevelNumber } from '../../types/game';
import {
  CATEGORY_LABELS,
  FOOD_ITEMS,
  NUTRI_LEVELS,
  type FoodCategory,
  type FoodItem
} from './nutritionData';

interface EvaluationResult {
  passed: boolean;
  issues: string[];
  score: number;
  stars: number;
}

export const NutriBalanceGame: React.FC = () => {
  const { completeLevel } = useGamification();

  const [currentLevel, setCurrentLevel] = useState<LevelNumber>(1);
  const [activeCategory, setActiveCategory] = useState<FoodCategory | 'all'>(
    'all'
  );
  const [tray, setTray] = useState<Record<string, number>>({});
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [liveScore, setLiveScore] = useState(0);
  const [badgeToast, setBadgeToast] = useState<string[]>([]);

  const config = NUTRI_LEVELS[currentLevel];
  const maxQtyPerItem = currentLevel === 3 ? 3 : 2;

  const resetLevel = useCallback((lvl: LevelNumber) => {
    setCurrentLevel(lvl);
    setActiveCategory('all');
    setTray({});
    setEvaluation(null);
    setLiveScore(0);
  }, []);

  const trayItems = useMemo(() => {
    return Object.entries(tray)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({
        item: FOOD_ITEMS.find((f) => f.id === id)!,
        qty
      }))
      .filter((entry) => Boolean(entry.item));
  }, [tray]);

  const totals = useMemo(() => {
    return trayItems.reduce(
      (acc, { item, qty }) => ({
        calories: acc.calories + item.calories * qty,
        carbs: acc.carbs + item.carbs * qty,
        protein: acc.protein + item.protein * qty,
        fiber: acc.fiber + item.fiber * qty,
        sugar: acc.sugar + item.sugar * qty,
        cost: acc.cost + item.cost * qty
      }),
      { calories: 0, carbs: 0, protein: 0, fiber: 0, sugar: 0, cost: 0 }
    );
  }, [trayItems]);

  const filteredFoods = useMemo(() => {
    if (activeCategory === 'all') return FOOD_ITEMS;
    return FOOD_ITEMS.filter((f) => f.category === activeCategory);
  }, [activeCategory]);

  const updateItemQty = (item: FoodItem, delta: number) => {
    if (evaluation?.passed) return;
    setEvaluation(null);
    setTray((prev) => {
      const current = prev[item.id] || 0;
      const next = Math.max(0, Math.min(maxQtyPerItem, current + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      }
      return { ...prev, [item.id]: next };
    });
  };

  const handleEvaluate = () => {
    const issues: string[] = [];

    if (trayItems.length === 0) {
      issues.push('Piring masih kosong! Pilih minimal beberapa menu makanan.');
    }
    if (totals.calories < config.minCalories) {
      issues.push(
        `Kalori masih kurang (${totals.calories} < ${config.minCalories} kcal).`
      );
    } else if (totals.calories > config.maxCalories) {
      issues.push(
        `Kalori berlebih (${totals.calories} > ${config.maxCalories} kcal).`
      );
    }

    if (totals.carbs < config.minCarbs) {
      issues.push(
        `Karbohidrat kurang (${totals.carbs}g < ${config.minCarbs}g).`
      );
    } else if (totals.carbs > config.maxCarbs) {
      issues.push(
        `Karbohidrat terlalu tinggi (${totals.carbs}g > ${config.maxCarbs}g).`
      );
    }

    if (totals.protein < config.minProtein) {
      issues.push(
        `Protein belum mencukupi (${totals.protein}g < ${config.minProtein}g).`
      );
    }

    if (totals.fiber < config.minFiber) {
      issues.push(
        `Serat masih rendah (${totals.fiber}g < ${config.minFiber}g). Tambahkan sayur atau buah!`
      );
    }

    if (totals.sugar > config.maxSugar) {
      issues.push(
        `Gula melebihi batas sehat (${totals.sugar}g > ${config.maxSugar}g). Kurangi minuman/camilan manis!`
      );
    }

    if (config.maxBudget !== undefined && totals.cost > config.maxBudget) {
      issues.push(
        `Total biaya melebihi anggaran (Rp ${totals.cost.toLocaleString(
          'id-ID'
        )} > Rp ${config.maxBudget.toLocaleString('id-ID')}).`
      );
    }

    const passed = issues.length === 0;
    if (passed) {
      const sugarRatio = totals.sugar / config.maxSugar;
      const sugarBonus = Math.max(0, (config.maxSugar - totals.sugar) * 10);
      const fiberBonus = Math.min(80, (totals.fiber - config.minFiber) * 10);
      const budgetBonus =
        config.maxBudget !== undefined
          ? Math.max(0, Math.round((config.maxBudget - totals.cost) / 500))
          : 0;
      const finalScore = 250 + sugarBonus + fiberBonus + budgetBonus;
      const stars = sugarRatio <= 0.45 ? 3 : sugarRatio <= 0.75 ? 2 : 1;

      setLiveScore(finalScore);
      const unlocked = completeLevel(
        'nutribalance',
        currentLevel,
        finalScore,
        stars
      );
      if (unlocked.length > 0) {
        setBadgeToast(unlocked);
      }
      setEvaluation({ passed: true, issues: [], score: finalScore, stars });
    } else {
      setEvaluation({ passed: false, issues, score: 0, stars: 0 });
    }
  };

  const renderRangeBar = (
    label: string,
    value: number,
    unit: string,
    min: number,
    max?: number,
    isUpperOnly = false
  ) => {
    const referenceMax = max ?? min * 1.5;
    const pct = Math.min(100, Math.round((value / referenceMax) * 100));

    let statusColor = 'bg-emerald-500';
    let textColor = 'text-emerald-300';
    if (isUpperOnly) {
      if (value > min) {
        statusColor = 'bg-rose-500';
        textColor = 'text-rose-300';
      } else if (value > min * 0.75) {
        statusColor = 'bg-amber-400';
        textColor = 'text-amber-300';
      }
    } else if (max !== undefined) {
      if (value > max) {
        statusColor = 'bg-rose-500';
        textColor = 'text-rose-300';
      } else if (value < min) {
        statusColor = 'bg-amber-400';
        textColor = 'text-amber-300';
      }
    } else if (value < min) {
      statusColor = 'bg-amber-400';
      textColor = 'text-amber-300';
    }

    const targetLabel = isUpperOnly
      ? `Maks ${min}${unit}`
      : max !== undefined
        ? `${min}–${max}${unit}`
        : `Min ${min}${unit}`;

    return (
      <div>
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="font-medium text-slate-300">{label}</span>
          <span>
            <strong className={`font-mono ${textColor}`}>
              {value}
              {unit}
            </strong>{' '}
            <span className="text-slate-500">/ {targetLabel}</span>
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-slate-800">
          <div
            className={`h-full rounded-full transition-all duration-300 ${statusColor}`}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  };

  return (
    <GameShell
      gameId="nutribalance"
      currentLevel={currentLevel}
      onSelectLevel={resetLevel}
      liveScore={liveScore}
      badgeToast={badgeToast}
      onClearBadgeToast={() => setBadgeToast([])}
    >
      {/* Mission Banner */}
      <div className="mb-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-3 py-0.5 text-xs font-semibold text-rose-300">
              <HeartPulse className="h-3.5 w-3.5" />
              {config.profileLabel}
            </span>
            <h2 className="mt-2 text-xl font-extrabold text-white">
              Level {currentLevel}: {config.title}
            </h2>
            <p className="mt-1 text-xs text-slate-300 sm:text-sm">
              {config.description}
            </p>
          </div>

          {config.maxBudget !== undefined && (
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-right">
              <p className="text-[11px] uppercase tracking-wider text-amber-300">
                Batas Anggaran
              </p>
              <p className="font-mono text-base font-bold text-white">
                Rp {totals.cost.toLocaleString('id-ID')} / Rp{' '}
                {config.maxBudget.toLocaleString('id-ID')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Food Catalog */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
            {/* Category Tabs */}
            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveCategory('all')}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  activeCategory === 'all'
                    ? 'bg-rose-600 text-white'
                    : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                }`}
              >
                Semua Menu
              </button>
              {(Object.keys(CATEGORY_LABELS) as FoodCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                    activeCategory === cat
                      ? 'bg-rose-600 text-white'
                      : 'border border-slate-800 bg-slate-950 text-slate-400 hover:text-white'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            {/* Menu Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredFoods.map((food) => {
                const qty = tray[food.id] || 0;
                return (
                  <div
                    key={food.id}
                    className={`flex flex-col justify-between rounded-xl border p-3.5 transition ${
                      qty > 0
                        ? 'border-rose-500/50 bg-rose-500/10'
                        : 'border-slate-800 bg-slate-950/70 hover:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-2xl">{food.emoji}</span>
                          <div>
                            <p className="text-sm font-bold text-white">
                              {food.name}
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Rp {food.cost.toLocaleString('id-ID')}
                            </p>
                          </div>
                        </div>
                      </div>

                      <p className="mt-2 text-[11px] leading-snug text-slate-400">
                        {food.note}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-slate-200">
                          {food.calories} kcal
                        </span>
                        <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-sky-300">
                          K: {food.carbs}g
                        </span>
                        <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">
                          P: {food.protein}g
                        </span>
                        <span className="rounded bg-teal-500/15 px-1.5 py-0.5 text-teal-300">
                          Serat: {food.fiber}g
                        </span>
                        {food.sugar > 0 && (
                          <span
                            className={`rounded px-1.5 py-0.5 ${
                              food.sugar >= 15
                                ? 'bg-rose-500/20 text-rose-300'
                                : 'bg-amber-500/15 text-amber-300'
                            }`}
                          >
                            Gula: {food.sugar}g
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-end border-t border-slate-800/80 pt-2.5">
                      {qty === 0 ? (
                        <button
                          type="button"
                          disabled={Boolean(evaluation?.passed)}
                          onClick={() => updateItemQty(food, 1)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-600 disabled:opacity-40"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Tambah ke Piring
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={Boolean(evaluation?.passed)}
                            onClick={() => updateItemQty(food, -1)}
                            className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-200 hover:bg-slate-800"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center font-mono text-sm font-bold text-white">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={
                              Boolean(evaluation?.passed) ||
                              qty >= maxQtyPerItem
                            }
                            onClick={() => updateItemQty(food, 1)}
                            className="rounded-lg border border-slate-700 bg-slate-900 p-1.5 text-slate-200 hover:bg-slate-800 disabled:opacity-40"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Tray & Live Nutrient Gauges */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Nutrient Bars */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-200">
                <Utensils className="h-4 w-4 text-rose-400" />
                Indikator Nutrisi Real-Time
              </h3>
              <button
                type="button"
                disabled={trayItems.length === 0 || Boolean(evaluation?.passed)}
                onClick={() => {
                  setTray({});
                  setEvaluation(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-rose-300 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Kosongkan
              </button>
            </div>

            <div className="space-y-3">
              {renderRangeBar(
                'Kalori Total',
                totals.calories,
                ' kcal',
                config.minCalories,
                config.maxCalories
              )}
              {renderRangeBar(
                'Karbohidrat',
                totals.carbs,
                'g',
                config.minCarbs,
                config.maxCarbs
              )}
              {renderRangeBar('Protein', totals.protein, 'g', config.minProtein)}
              {renderRangeBar('Serat (Sayur/Buah)', totals.fiber, 'g', config.minFiber)}
              {renderRangeBar(
                'Batas Gula',
                totals.sugar,
                'g',
                config.maxSugar,
                config.maxSugar * 1.6,
                true
              )}
              {config.maxBudget !== undefined &&
                renderRangeBar(
                  'Biaya Menu',
                  totals.cost,
                  '',
                  config.maxBudget,
                  config.maxBudget * 1.4,
                  true
                )}
            </div>

            {/* Tray List */}
            <div className="mt-5 border-t border-slate-800 pt-4">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Isi Piring Saat Ini ({trayItems.length} jenis)
              </p>
              {trayItems.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-800 bg-slate-950/60 p-4 text-center text-xs text-slate-500">
                  Belum ada makanan dipilih.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {trayItems.map(({ item, qty }) => (
                    <span
                      key={item.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-200"
                    >
                      <span>{item.emoji}</span>
                      <span>{item.name}</span>
                      <strong className="text-rose-300">×{qty}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>

            {!evaluation?.passed && (
              <button
                type="button"
                onClick={handleEvaluate}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-rose-500"
              >
                Sajikan & Evaluasi Menu
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>

          {/* Evaluation Feedback */}
          {evaluation && (
            <div
              className={`rounded-2xl border p-5 ${
                evaluation.passed
                  ? 'border-emerald-500/40 bg-emerald-500/10'
                  : 'border-amber-500/40 bg-amber-500/10'
              }`}
            >
              {evaluation.passed ? (
                <div>
                  <div className="flex items-center gap-2 text-emerald-300">
                    <CheckCircle2 className="h-5 w-5" />
                    <h4 className="text-base font-extrabold">
                      Komposisi Gizi Level {currentLevel} Ideal!
                    </h4>
                  </div>

                  <div className="my-3 flex items-center gap-2">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-6 w-6 ${
                          s <= evaluation.stars
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-700'
                        }`}
                      />
                    ))}
                    <span className="ml-2 font-mono text-sm font-bold text-amber-300">
                      +{evaluation.score} pts
                    </span>
                  </div>

                  <p className="rounded-xl bg-slate-950/60 p-3 text-xs leading-relaxed text-slate-200">
                    <strong>Info Gizi:</strong> {config.eduTip}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => resetLevel(currentLevel)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Racik Ulang
                    </button>
                    {currentLevel < 3 ? (
                      <button
                        type="button"
                        onClick={() =>
                          resetLevel((currentLevel + 1) as LevelNumber)
                        }
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        Lanjut ke Level {currentLevel + 1}
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    ) : (
                      <Link
                        to="/"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-500"
                      >
                        Kembali ke Portal Game
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-2 flex items-center gap-2 text-amber-300">
                    <AlertTriangle className="h-5 w-5" />
                    <h4 className="text-sm font-extrabold">
                      Komposisi Belum Seimbang
                    </h4>
                  </div>
                  <ul className="space-y-1.5 text-xs text-slate-200">
                    {evaluation.issues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-amber-400">•</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 rounded-lg bg-slate-950/60 p-2.5 text-[11px] text-slate-300">
                    <strong>Tips:</strong> {config.eduTip}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </GameShell>
  );
};
