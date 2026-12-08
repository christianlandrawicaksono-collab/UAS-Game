import React, { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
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
  celebrateWin,
  playClick,
  playPop,
  playWrong
} from '../../utils/sound';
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

  const byCategory = useMemo(() => {
    const groups: Record<FoodCategory, Array<{ item: FoodItem; qty: number }>> = {
      karbo: [],
      protein: [],
      sayur_buah: [],
      minuman_snack: []
    };
    trayItems.forEach((entry) => {
      groups[entry.item.category].push(entry);
    });
    return groups;
  }, [trayItems]);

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
    if (delta > 0) {
      playPop();
    } else {
      playClick();
    }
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
      issues.push('Piring masih kosong. Pilih beberapa makanan terlebih dahulu.');
    }
    if (totals.calories < config.minCalories) {
      issues.push(
        `Kalori masih kurang (${totals.calories} < ${config.minCalories} kcal).`
      );
    } else if (totals.calories > config.maxCalories) {
      issues.push(
        `Kalori melebihi batas (${totals.calories} > ${config.maxCalories} kcal).`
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
        `Protein belum cukup (${totals.protein}g < ${config.minProtein}g).`
      );
    }

    if (totals.fiber < config.minFiber) {
      issues.push(
        `Serat masih rendah (${totals.fiber}g < ${config.minFiber}g). Tambahkan sayur atau buah.`
      );
    }

    if (totals.sugar > config.maxSugar) {
      issues.push(
        `Gula melewati batas sehat (${totals.sugar}g > ${config.maxSugar}g). Kurangi minuman atau camilan manis.`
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
      celebrateWin();
      setEvaluation({ passed: true, issues: [], score: finalScore, stars });
    } else {
      playWrong();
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
    let textColor = 'text-emerald-700';
    if (isUpperOnly) {
      if (value > min) {
        statusColor = 'bg-rose-500';
        textColor = 'text-rose-700';
      } else if (value > min * 0.75) {
        statusColor = 'bg-amber-400';
        textColor = 'text-amber-700';
      }
    } else if (max !== undefined) {
      if (value > max) {
        statusColor = 'bg-rose-500';
        textColor = 'text-rose-700';
      } else if (value < min) {
        statusColor = 'bg-amber-400';
        textColor = 'text-amber-700';
      }
    } else if (value < min) {
      statusColor = 'bg-amber-400';
      textColor = 'text-amber-700';
    }

    const targetLabel = isUpperOnly
      ? `Maks ${min}${unit}`
      : max !== undefined
        ? `${min}–${max}${unit}`
        : `Min ${min}${unit}`;

    return (
      <div>
        <div className="mb-1 flex items-center justify-between text-xs font-bold">
          <span className="text-[#16203A]">{label}</span>
          <span>
            <strong className={textColor}>
              {value}
              {unit}
            </strong>{' '}
            <span className="font-semibold text-[#52607D]">/ {targetLabel}</span>
          </span>
        </div>
        <div className="h-3 overflow-hidden rounded-full border-2 border-[#16203A] bg-slate-100">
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
      {/* Mission Header */}
      <div className="tactile-card-soft mb-5 rounded-3xl p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#16203A] bg-rose-200 px-3 py-0.5 text-xs font-bold text-rose-950">
              <HeartPulse className="h-3.5 w-3.5" />
              {config.profileLabel}
            </span>
            <h2 className="mt-2 text-2xl font-bold text-[#16203A]">
              Level {currentLevel}: {config.title}
            </h2>
            <p className="mt-1 text-xs font-medium text-[#52607D] sm:text-sm">
              {config.description}
            </p>
          </div>

          {config.maxBudget !== undefined && (
            <div className="rounded-2xl border-2 border-[#16203A] bg-amber-100 px-4 py-2 text-right">
              <p className="text-xs font-bold text-amber-900">Batas anggaran</p>
              <p className="font-display text-lg font-bold text-[#16203A]">
                Rp {totals.cost.toLocaleString('id-ID')} / Rp{' '}
                {config.maxBudget.toLocaleString('id-ID')}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Tactile Food Menu Catalog */}
        <div className="lg:col-span-7">
          <div className="tactile-card rounded-3xl p-5">
            <div className="mb-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  playClick();
                  setActiveCategory('all');
                }}
                className={`tactile-btn rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                  activeCategory === 'all'
                    ? 'bg-rose-600 text-white'
                    : 'bg-slate-100 text-[#16203A]'
                }`}
              >
                Semua menu
              </button>
              {(Object.keys(CATEGORY_LABELS) as FoodCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playClick();
                    setActiveCategory(cat);
                  }}
                  className={`tactile-btn rounded-xl px-3.5 py-1.5 text-xs font-bold ${
                    activeCategory === cat
                      ? 'bg-rose-600 text-white'
                      : 'bg-slate-100 text-[#16203A]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredFoods.map((food) => {
                const qty = tray[food.id] || 0;
                return (
                  <div
                    key={food.id}
                    className={`flex flex-col justify-between rounded-2xl border-2 p-3.5 transition ${
                      qty > 0
                        ? 'border-[#16203A] bg-rose-50 shadow-[0_3px_0_#16203A]'
                        : 'border-slate-200 bg-[#FAFCFF] hover:border-[#16203A]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#16203A] bg-white text-2xl">
                          {food.emoji}
                        </span>
                        <div>
                          <p className="text-sm font-extrabold text-[#16203A]">
                            {food.name}
                          </p>
                          <p className="text-xs font-semibold text-[#52607D]">
                            Rp {food.cost.toLocaleString('id-ID')}
                          </p>
                        </div>
                      </div>

                      <p className="mt-2 text-xs leading-snug text-[#52607D]">
                        {food.note}
                      </p>

                      <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-bold">
                        <span className="rounded-lg border border-slate-300 bg-white px-2 py-0.5 text-[#16203A]">
                          {food.calories} kcal
                        </span>
                        <span className="rounded-lg bg-sky-100 px-2 py-0.5 text-sky-900">
                          K {food.carbs}g
                        </span>
                        <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-emerald-900">
                          P {food.protein}g
                        </span>
                        <span className="rounded-lg bg-lime-100 px-2 py-0.5 text-lime-900">
                          Serat {food.fiber}g
                        </span>
                        {food.sugar > 0 && (
                          <span
                            className={`rounded-lg px-2 py-0.5 ${
                              food.sugar >= 15
                                ? 'bg-rose-200 text-rose-950'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            Gula {food.sugar}g
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-end border-t-2 border-slate-200 pt-2.5">
                      {qty === 0 ? (
                        <button
                          type="button"
                          disabled={Boolean(evaluation?.passed)}
                          onClick={() => updateItemQty(food, 1)}
                          className="tactile-btn inline-flex items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#16203A] hover:bg-rose-100"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Tambah
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={Boolean(evaluation?.passed)}
                            onClick={() => updateItemQty(food, -1)}
                            className="tactile-btn rounded-xl bg-white p-1.5 text-[#16203A]"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-[24px] text-center font-display text-base font-bold text-[#16203A]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            disabled={
                              Boolean(evaluation?.passed) ||
                              qty >= maxQtyPerItem
                            }
                            onClick={() => updateItemQty(food, 1)}
                            className="tactile-btn rounded-xl bg-rose-500 p-1.5 text-white"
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

        {/* Right: Visual "Isi Piringku" Plate + Live Gauges */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          {/* Interactive Visual Isi Piringku Diagram */}
          <div className="tactile-card rounded-3xl bg-[#FFFDF7] p-5">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-bold text-[#16203A]">
                <Utensils className="h-4 w-4 text-rose-600" />
                Visual Isi Piringku
              </h3>
              <button
                type="button"
                disabled={trayItems.length === 0 || Boolean(evaluation?.passed)}
                onClick={() => {
                  playClick();
                  setTray({});
                  setEvaluation(null);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#52607D] hover:text-rose-600 disabled:opacity-40"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Kosongkan
              </button>
            </div>

            {/* Segmented Physical Plate + Side Drink Glass */}
            <div className="flex items-center justify-center gap-3">
              <div className="grid h-44 w-44 shrink-0 grid-cols-2 grid-rows-2 overflow-hidden rounded-full border-4 border-[#16203A] bg-white shadow-[0_5px_0_#16203A]">
                {/* Left Half: Sayur & Buah */}
                <div className="row-span-2 flex flex-col items-center justify-center border-r-2 border-dashed border-slate-300 bg-emerald-50/80 p-2 text-center">
                  <span className="text-[10px] font-extrabold text-emerald-800">
                    Sayur & Buah
                  </span>
                  <div className="mt-1 flex flex-wrap justify-center gap-0.5 text-lg">
                    {byCategory.sayur_buah.length > 0 ? (
                      byCategory.sayur_buah.map(({ item, qty }) => (
                        <span key={item.id} title={`${item.name} x${qty}`}>
                          {item.emoji}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-slate-400">Kosong</span>
                    )}
                  </div>
                </div>

                {/* Top Right: Karbohidrat */}
                <div className="flex flex-col items-center justify-center border-b-2 border-dashed border-slate-300 bg-amber-50/80 p-1.5 text-center">
                  <span className="text-[10px] font-extrabold text-amber-800">
                    Karbo
                  </span>
                  <div className="mt-0.5 flex flex-wrap justify-center gap-0.5 text-base">
                    {byCategory.karbo.length > 0 ? (
                      byCategory.karbo.map(({ item, qty }) => (
                        <span key={item.id} title={`${item.name} x${qty}`}>
                          {item.emoji}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-slate-400">—</span>
                    )}
                  </div>
                </div>

                {/* Bottom Right: Protein */}
                <div className="flex flex-col items-center justify-center bg-rose-50/80 p-1.5 text-center">
                  <span className="text-[10px] font-extrabold text-rose-800">
                    Lauk Protein
                  </span>
                  <div className="mt-0.5 flex flex-wrap justify-center gap-0.5 text-base">
                    {byCategory.protein.length > 0 ? (
                      byCategory.protein.map(({ item, qty }) => (
                        <span key={item.id} title={`${item.name} x${qty}`}>
                          {item.emoji}
                        </span>
                      ))
                    ) : (
                      <span className="text-[10px] text-slate-400">—</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Side Drink & Snack Tray */}
              <div className="flex min-h-[120px] w-28 flex-col items-center justify-center rounded-2xl border-2 border-[#16203A] bg-sky-50 p-2 text-center shadow-[0_3px_0_#16203A]">
                <span className="text-[10px] font-extrabold text-sky-900">
                  Minuman & Camilan
                </span>
                <div className="mt-1.5 flex flex-wrap justify-center gap-1 text-xl">
                  {byCategory.minuman_snack.length > 0 ? (
                    byCategory.minuman_snack.map(({ item, qty }) => (
                      <span key={item.id} title={`${item.name} x${qty}`}>
                        {item.emoji}
                      </span>
                    ))
                  ) : (
                    <span className="text-[10px] text-slate-400">Belum ada</span>
                  )}
                </div>
              </div>
            </div>

            {/* Live Nutrient Gauges */}
            <div className="mt-5 space-y-3">
              {renderRangeBar(
                'Kalori total',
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
              {renderRangeBar(
                'Serat (sayur & buah)',
                totals.fiber,
                'g',
                config.minFiber
              )}
              {renderRangeBar(
                'Batas gula',
                totals.sugar,
                'g',
                config.maxSugar,
                config.maxSugar * 1.6,
                true
              )}
              {config.maxBudget !== undefined &&
                renderRangeBar(
                  'Biaya menu',
                  totals.cost,
                  '',
                  config.maxBudget,
                  config.maxBudget * 1.4,
                  true
                )}
            </div>

            {!evaluation?.passed && (
              <button
                type="button"
                onClick={handleEvaluate}
                className="tactile-btn mt-5 w-full rounded-2xl bg-rose-600 px-4 py-3 text-sm font-bold text-white"
              >
                Sajikan dan evaluasi menu
              </button>
            )}
          </div>

          {/* Evaluation Card */}
          {evaluation && (
            <div
              className={`animate-pop tactile-card rounded-3xl p-5 ${
                evaluation.passed ? 'bg-emerald-50' : 'bg-amber-50'
              }`}
            >
              {evaluation.passed ? (
                <div>
                  <div className="flex items-center gap-2 text-emerald-800">
                    <CheckCircle2 className="h-5 w-5" />
                    <h4 className="text-lg font-bold">
                      Komposisi gizi Level {currentLevel} ideal!
                    </h4>
                  </div>

                  <div className="my-3 flex items-center gap-2">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-7 w-7 ${
                          s <= evaluation.stars
                            ? 'fill-amber-400 text-[#16203A]'
                            : 'fill-slate-200 text-slate-400'
                        }`}
                      />
                    ))}
                    <span className="ml-2 font-display text-base font-bold text-amber-700">
                      +{evaluation.score} poin
                    </span>
                  </div>

                  <p className="rounded-2xl border-2 border-[#16203A]/15 bg-white p-3 text-xs font-medium leading-relaxed text-[#16203A]">
                    <strong>Info gizi:</strong> {config.eduTip}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        playClick();
                        resetLevel(currentLevel);
                      }}
                      className="tactile-btn inline-flex items-center gap-1.5 rounded-2xl bg-white px-4 py-2 text-xs font-bold text-[#16203A]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      Racik ulang
                    </button>
                    {currentLevel < 3 ? (
                      <button
                        type="button"
                        onClick={() => {
                          playClick();
                          resetLevel((currentLevel + 1) as LevelNumber);
                        }}
                        className="tactile-btn flex-1 rounded-2xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white"
                      >
                        Lanjut ke Level {currentLevel + 1}
                      </button>
                    ) : (
                      <Link
                        to="/"
                        onClick={() => playClick()}
                        className="tactile-btn flex flex-1 items-center justify-center rounded-2xl bg-blue-600 px-4 py-2 text-xs font-bold text-white"
                      >
                        Kembali ke portal
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <div className="mb-2 flex items-center gap-2 text-amber-900">
                    <AlertTriangle className="h-5 w-5 text-amber-600" />
                    <h4 className="text-base font-bold">
                      Komposisi belum seimbang
                    </h4>
                  </div>
                  <ul className="space-y-1.5 text-xs font-semibold text-[#16203A]">
                    {evaluation.issues.map((issue, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-rose-600">•</span>
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 rounded-xl border border-amber-300 bg-white p-2.5 text-xs font-medium text-[#52607D]">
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
